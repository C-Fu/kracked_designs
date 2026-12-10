#!/usr/bin/env node
/**
 * kracked_designs catalogue tooling.
 *
 *   node scripts/catalog.mjs validate   # structural checks for the whole repo
 *   node scripts/catalog.mjs generate   # regenerates every artifact (index.html, catalogue.json, components.json, components.html, theme-preview.html and per-theme variants.html)
 *   node scripts/catalog.mjs add        # record a new theme or variant page in mockups.json (sources only, never generates)
 *   node scripts/catalog.mjs scaffold   # write a house-format README skeleton for a theme folder (sources only, never generates)
 *
 * Exit codes
 *   0 — no errors (warnings allowed)
 *   1 — at least one error, or a warning under --strict
 *   2 — bad usage
 */

import { parseArgs } from 'node:util';
import { stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { collectFindings, FOLDER_RE, PENDING_CODES } from './lib/validate.mjs';
import { loadManifest } from './lib/manifest.mjs';
import { checkArtifacts, expectedArtifacts, writeArtifacts } from './lib/artifacts.mjs';
import { buildComponentIndex, loadComponentCorpus } from './lib/components.mjs';
import { loadReadmeCorpus } from './lib/reader.mjs';
import { loadThemes } from './lib/themes.mjs';
import { loadPlanned, validatePlannedFile } from './lib/planned.mjs';
import { loadReferenceAssets } from './lib/references.mjs';
import {
  UsageError,
  ValidationError,
  scanThemeFolder,
  buildThemeEntry,
  applyVariantAdd,
  renderScaffold,
  writeManifestAtomic,
  resolvePromptInput,
  parseListValues,
} from './lib/authoring.mjs';

const USAGE = `kracked_designs catalogue tooling

Usage:
  node scripts/catalog.mjs validate [--json] [--strict]
  node scripts/catalog.mjs generate [--check]
  node scripts/catalog.mjs add --folder <subject>_ui --title "..." (--reconstructed|--verbatim) (--prompt-file <path> | --prompt "...") --palette "#RRGGBB,..." [options]
  node scripts/catalog.mjs scaffold --folder <subject>_ui --title "..." (--reconstructed|--verbatim) (--prompt-file <path> | --prompt "...") [--force] [--dry-run] [--json]
  node scripts/catalog.mjs help

Commands:
  validate   Check folder conventions, manifest/disk parity, self-containment,
             README links, house-format READMEs and UTF-8 encoding.
  generate   Write every generated artifact from mockups.json (index.html,
             catalogue.json, components.json, components.html,
             theme-preview.html and per-theme variants.html). With --check,
             write nothing and exit 1, naming each stale, missing or orphaned
             artifact.
  add        Record a new theme (or a variant page of an existing theme) in
             mockups.json from flags, validated before an atomic write.
             Writes sources only: never generates artifacts, never commits.
  scaffold   Write a house-format README skeleton for a theme folder from
             disk-derived data, with TODO(author): holes to fill. Refuses
             to overwrite an existing README unless --force. Writes sources
             only: never generates artifacts, never commits.

Options:
  --json     Machine-readable output only
  --check    (generate) fail instead of writing when any artifact has drifted
  --strict   Treat warnings as errors
  --dry-run  (add/scaffold) run full validation and print the would-be
             result, writing nothing
  --force    (scaffold) replace an existing README.md with a fresh skeleton

Exit: 0 ok, 1 errors (or warnings with --strict), 2 bad usage`;

function printHuman(result, { strict }) {
  const { findings, summary } = result;
  const errors = findings.filter((f) => f.level === 'error');
  const warnings = findings.filter((f) => f.level === 'warn');
  const failed = errors.length > 0 || (strict && warnings.length > 0);

  console.log('');
  console.log(`  folders            ${summary.folders}`);
  console.log(`  manifest entries   ${summary.manifestEntries}`);
  console.log(`  pages              ${summary.pages}`);
  console.log(`  themes             ${summary.themesChecked} checked`);
  console.log(`  planned themes     ${summary.plannedThemes} checked`);
  console.log(`  loose root html    ${summary.looseRootHtml}`);
  console.log(`  self-contained     ${summary.selfContained.checked} checked, ${summary.selfContained.relativeAssets} relative-asset issues`);
  console.log(`  readme links       ${summary.readmeLinksChecked} checked`);
  console.log(`  house readmes      ${summary.readmesChecked} checked`);
  console.log(`  utf-8 files        ${summary.filesEncodingChecked} checked`);
  console.log('');

  if (errors.length) {
    console.log(`  ERRORS (${errors.length})`);
    for (const f of errors) console.log(`    ✗ ${f.code}  ${f.message}`);
    console.log('');
  }

  if (warnings.length) {
    const byCode = new Map();
    for (const f of warnings) {
      byCode.set(f.code, (byCode.get(f.code) ?? 0) + 1);
    }
    console.log(`  WARNINGS (${warnings.length})`);
    for (const [code, count] of byCode) {
      const pending = PENDING_CODES.has(code) ? '' : ' (!)';
      console.log(`    · ${code}  ×${count}${pending}`);
    }
    const sample = warnings.slice(0, 3);
    for (const f of sample) console.log(`        e.g. ${f.message}`);
    if (warnings.length > sample.length) {
      console.log(`        … ${warnings.length - sample.length} more (use --json for the full list)`);
    }
    console.log('');
  }

  if (failed) {
    console.log(`  ✗ validate failed — ${errors.length} errors, ${warnings.length} warnings${strict ? ' (strict)' : ''}`);
  } else {
    console.log(
      `  ✓ validate passed — ${summary.manifestEntries} entries, ${summary.pages} pages, ${summary.folders} folders (${errors.length} errors, ${warnings.length} warnings)`,
    );
  }
}

/** Refuse option names that are present (defined and not false) for a mode. */
function refuseIf(values, names, mode) {
  for (const name of names) {
    const value = values[name];
    if (value !== undefined && value !== false) {
      throw new UsageError(`flag --${name} is not valid for ${mode} mode`);
    }
  }
}

function requireProvenance(values) {
  if (values.reconstructed === values.verbatim) {
    throw new UsageError('pass exactly one of --reconstructed / --verbatim');
  }
}

async function pathExists(p) {
  try {
    await stat(p);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  let parsed;
  try {
    parsed = parseArgs({
      allowPositionals: true,
      strict: true,
      options: {
        json: { type: 'boolean', default: false },
        check: { type: 'boolean', default: false },
        strict: { type: 'boolean', default: false },
        help: { type: 'boolean', short: 'h', default: false },
        folder: { type: 'string' },
        title: { type: 'string' },
        prompt: { type: 'string' },
        'prompt-file': { type: 'string' },
        reconstructed: { type: 'boolean', default: false },
        verbatim: { type: 'boolean', default: false },
        subtitle: { type: 'string' },
        tags: { type: 'string', multiple: true },
        density: { type: 'string' },
        palette: { type: 'string', multiple: true },
        order: { type: 'string' },
        status: { type: 'string' },
        page: { type: 'string' },
        label: { type: 'string' },
        variant: { type: 'string' },
        default: { type: 'boolean', default: false },
        'dry-run': { type: 'boolean', default: false },
        force: { type: 'boolean', default: false },
      },
    });
  } catch (err) {
    console.error(`error: ${err.message}\n`);
    console.error(USAGE);
    process.exitCode = 2;
    return;
  }

  const { values, positionals } = parsed;
  const command = positionals[0] ?? 'validate';

  if (values.help || command === 'help') {
    console.log(USAGE);
    return;
  }

  if (command === 'generate') {
    const root = process.cwd();
    const manifest = await loadManifest(root);
    const corpus = await loadComponentCorpus(root, manifest);
    const componentsIndex = buildComponentIndex(manifest, corpus);
    const readmes = await loadReadmeCorpus(root, manifest, corpus.readmeTexts);
    const themeFile = await loadThemes(root);
    const plannedFile = await loadPlanned(root);
    validatePlannedFile(plannedFile, manifest);
    const referenceAssets = await loadReferenceAssets(root, manifest);
    const artifacts = expectedArtifacts(manifest, componentsIndex, readmes, themeFile, referenceAssets, plannedFile);

    if (values.check) {
      const findings = await checkArtifacts(root, artifacts, manifest);
      if (findings.length === 0) {
        console.log(`  ✓ ${artifacts.map((a) => a.path).join(', ')} are up to date`);
        return;
      }
      for (const finding of findings) {
        console.error(`  ✗ ${finding.kind}: ${finding.path}`);
      }
      console.error(`  ✗ generate --check found ${findings.length} stale, missing or orphaned artifact(s) — run: node scripts/catalog.mjs generate`);
      process.exitCode = 1;
      return;
    }

    const written = await writeArtifacts(root, artifacts, manifest);
    for (const path of written) {
      console.log(`  ✓ wrote ${path}`);
    }
    return;
  }

  if (command === 'add') {
    try {
      const root = process.cwd();
      if (values.folder === undefined) {
        throw new UsageError('--folder is required (name the <subject>_ui theme folder)');
      }
      if (!FOLDER_RE.test(values.folder)) {
        throw new UsageError(`--folder "${values.folder}" does not match the theme folder rule ${FOLDER_RE}`);
      }
      let manifest;
      try {
        manifest = await loadManifest(root);
      } catch (err) {
        throw new ValidationError(err.message);
      }
      const existing = manifest.mockups.find((m) => m.folder === values.folder);
      const mode = existing ? 'variant' : 'theme';

      if (mode === 'variant') {
        refuseIf(values, ['prompt', 'prompt-file', 'reconstructed', 'verbatim'], 'variant');
        refuseIf(values, ['title', 'subtitle', 'tags', 'density', 'palette', 'order', 'status'], 'variant');
        if (values.page === undefined) {
          throw new UsageError('--page is required in variant mode (name the new page file inside the folder)');
        }
        const scan = await scanThemeFolder(root, values.folder);
        const { entry: updated, page, manifest: merged } = applyVariantAdd(manifest, scan, {
          folder: values.folder,
          page: values.page,
          label: values.label,
          variant: values.variant,
          makeDefault: values.default === true,
        });
        const result = {
          command: 'add',
          mode: 'variant',
          dryRun: values['dry-run'] === true,
          written: false,
          folder: values.folder,
          id: existing.id,
          page,
          pages: updated.pages.map((p) => p.path),
        };
        if (values['dry-run'] !== true) {
          await writeManifestAtomic(root, merged);
          result.written = true;
        }
        if (values.json || values['dry-run']) {
          console.log(JSON.stringify(result, null, 2));
        } else {
          console.log(`  ✓ added page "${page.path}" to theme "${values.folder}" in mockups.json`);
        }
        return;
      }

      // theme mode
      if (values.page !== undefined) {
        throw new UsageError('flag --page is not valid for theme mode');
      }
      if (values.default === true) {
        throw new UsageError('--default only applies to variant add');
      }
      if (values.title === undefined) {
        throw new UsageError('--title is required for a new theme');
      }
      if (values.palette === undefined) {
        throw new UsageError('--palette is required (pass 1-6 hex colors, comma-separated and/or repeated)');
      }
      requireProvenance(values);
      const prompt = await resolvePromptInput(
        { prompt: values.prompt, promptFile: values['prompt-file'] },
        root,
      );
      const scan = await scanThemeFolder(root, values.folder);
      const { entry, manifest: merged } = buildThemeEntry(manifest, scan, {
        folder: values.folder,
        title: values.title,
        subtitle: values.subtitle,
        density: values.density,
        tags: values.tags ? parseListValues(values.tags) : [],
        palette: parseListValues(values.palette),
        order: values.order,
        status: values.status,
        prompt,
        reconstructed: values.reconstructed === true,
        label: values.label,
        variant: values.variant,
      });
      const result = {
        command: 'add',
        mode: 'theme',
        dryRun: values['dry-run'] === true,
        written: false,
        folder: values.folder,
        id: entry.id,
        order: entry.order,
        status: entry.status,
        entry,
      };
      if (values['dry-run'] !== true) {
        await writeManifestAtomic(root, merged);
        result.written = true;
      }
      if (values.json || values['dry-run']) {
        console.log(JSON.stringify(result, null, 2));
      } else {
        console.log(`  ✓ added theme "${values.folder}" to mockups.json (order ${entry.order}, status ${entry.status})`);
      }
      return;
    } catch (err) {
      if (err instanceof UsageError) {
        console.error(`error: ${err.message}`);
        process.exitCode = 2;
        return;
      }
      if (err instanceof ValidationError) {
        console.error(`error: ${err.message}`);
        process.exitCode = 1;
        return;
      }
      throw err;
    }
  }

  if (command === 'scaffold') {
    try {
      const root = process.cwd();
      if (values.folder === undefined) {
        throw new UsageError('--folder is required (name the <subject>_ui theme folder)');
      }
      if (!FOLDER_RE.test(values.folder)) {
        throw new UsageError(`--folder "${values.folder}" does not match the theme folder rule ${FOLDER_RE}`);
      }
      if (values.title === undefined || values.title.trim() === '') {
        throw new UsageError('--title is required for scaffold');
      }
      if (values.title.includes('\n') || values.title.includes('\r')) {
        throw new UsageError('--title must be a non-empty single-line string');
      }
      refuseIf(
        values,
        ['subtitle', 'tags', 'density', 'palette', 'order', 'status', 'page', 'label', 'variant', 'default'],
        'scaffold',
      );
      requireProvenance(values);
      const prompt = await resolvePromptInput(
        { prompt: values.prompt, promptFile: values['prompt-file'] },
        root,
      );
      const scan = await scanThemeFolder(root, values.folder);
      const readmeRel = `${values.folder}/README.md`;
      const readmePath = join(root, values.folder, 'README.md');
      if ((await pathExists(readmePath)) && values.force !== true) {
        throw new ValidationError(
          `refusing to overwrite existing ${readmeRel} — pass --force to replace it with a fresh skeleton`,
        );
      }
      const text = renderScaffold({
        title: values.title,
        folder: values.folder,
        prompt,
        reconstructed: values.reconstructed === true,
        scan,
      });
      const result = {
        command: 'scaffold',
        dryRun: values['dry-run'] === true,
        written: false,
        forced: values.force === true,
        path: readmeRel,
      };
      if (values['dry-run'] !== true) {
        await writeFile(readmePath, text, 'utf8');
        result.written = true;
      }
      if (values.json) {
        console.log(JSON.stringify(result, null, 2));
      } else if (values['dry-run']) {
        console.log(text);
      } else {
        console.log(`  ✓ wrote ${readmeRel} (skeleton — fill the TODO(author): holes, then validate --strict)`);
      }
      return;
    } catch (err) {
      if (err instanceof UsageError) {
        console.error(`error: ${err.message}`);
        process.exitCode = 2;
        return;
      }
      if (err instanceof ValidationError) {
        console.error(`error: ${err.message}`);
        process.exitCode = 1;
        return;
      }
      throw err;
    }
  }

  if (command !== 'validate') {
    console.error(`error: unknown command "${command}"\n`);
    console.error(USAGE);
    process.exitCode = 2;
    return;
  }

  const result = await collectFindings(process.cwd());
  const errors = result.findings.filter((f) => f.level === 'error').length;
  const warnings = result.findings.filter((f) => f.level === 'warn').length;
  const failed = errors > 0 || (values.strict && warnings > 0);

  if (values.json) {
    console.log(JSON.stringify({ ok: !failed, summary: result.summary, findings: result.findings }, null, 2));
  } else {
    printHuman(result, { strict: values.strict });
  }

  process.exitCode = failed ? 1 : 0;
}

main().catch((err) => {
  console.error(`error: ${err.stack || err.message}`);
  process.exitCode = 1;
});
