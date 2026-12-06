#!/usr/bin/env node
/**
 * kracked_designs catalogue tooling.
 *
 *   node scripts/catalog.mjs validate   # structural checks for the whole repo
 *   node scripts/catalog.mjs generate   # regenerates every artifact (index.html, catalogue.json, components.json, components.html and per-theme variants.html)
 *
 * Exit codes
 *   0 — no errors (warnings allowed)
 *   1 — at least one error, or a warning under --strict
 *   2 — bad usage
 */

import { parseArgs } from 'node:util';
import { collectFindings, PENDING_CODES } from './lib/validate.mjs';
import { loadManifest } from './lib/manifest.mjs';
import { checkArtifacts, expectedArtifacts, writeArtifacts } from './lib/artifacts.mjs';
import { buildComponentIndex, loadComponentCorpus } from './lib/components.mjs';

const USAGE = `kracked_designs catalogue tooling

Usage:
  node scripts/catalog.mjs validate [--json] [--strict]
  node scripts/catalog.mjs generate [--check]
  node scripts/catalog.mjs help

Commands:
  validate   Check folder conventions, manifest/disk parity, self-containment,
             README links, house-format READMEs and UTF-8 encoding.
  generate   Write every generated artifact from mockups.json (index.html,
             catalogue.json, components.json, components.html and per-theme
             variants.html). With --check, write nothing and exit 1, naming
             each stale, missing or orphaned artifact.

Options:
  --json     Machine-readable output only
  --check    (generate) fail instead of writing when any artifact has drifted
  --strict   Treat warnings as errors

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
    const artifacts = expectedArtifacts(manifest, componentsIndex);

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
