/**
 * Authoring core for kracked_designs (Phase 8): disk scan, entry/page
 * builders, scaffold renderer, and the atomic manifest writer behind
 * `node scripts/catalog.mjs add` / `scaffold`.
 *
 * Pure builders + one scan + one atomic writer: builders never touch
 * disk and never mutate the loaded manifest. `add`/`scaffold` write
 * sources only (mockups.json / a README skeleton) — they never
 * generate artifacts and never invoke git (D-12).
 *
 * Stock Node builtins only; code-unit compares only (never localeCompare).
 */

import { readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { isAbsolute, join } from 'node:path';
import { randomBytes } from 'node:crypto';

import { GENERATED_MARK } from './render.mjs';
import { DENSITIES, STATUSES, normalisePath, validateManifestShape } from './manifest.mjs';
import { FOLDER_RE, RECONSTRUCTED_MARKER } from './validate.mjs';

/** Bad flags / bad values: the CLI maps this to exit 2. */
export class UsageError extends Error {
  constructor(message) {
    super(message);
    this.name = 'UsageError';
    this.exitCode = 2;
  }
}

/** Validation / IO / state failures: the CLI maps this to exit 1. */
export class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ValidationError';
    this.exitCode = 1;
  }
}

function compareCodeUnit(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

function assertSingleLineString(value, flagName) {
  if (typeof value !== 'string' || value.includes('\n') || value.includes('\r')) {
    throw new UsageError(`${flagName} must be a single-line string`);
  }
  return value;
}

/** label/variant overrides must be non-empty when passed (RESEARCH flags freeze). */
function assertNonEmptySingleLine(value, flagName) {
  assertSingleLineString(value, flagName);
  if (value.trim() === '') {
    throw new UsageError(`${flagName} must be a non-empty single-line string when passed`);
  }
  return value;
}

function stemOf(filename) {
  return filename.toLowerCase().endsWith('.html') ? filename.slice(0, -5) : filename;
}

function titleCaseStem(stem) {
  const words = stem.split(/[-_]+/).filter(Boolean);
  if (words.length === 0) return stem;
  return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

/** Flat-map repeatable/comma-separated flag values: split, trim, drop empties. */
export function parseListValues(rawValues) {
  if (rawValues === undefined || rawValues === null) return [];
  const values = Array.isArray(rawValues) ? rawValues : [rawValues];
  const out = [];
  for (const raw of values) {
    for (const piece of String(raw).split(',')) {
      const trimmed = piece.trim();
      if (trimmed) out.push(trimmed);
    }
  }
  return out;
}

/**
 * Resolve the exactly-one prompt source (D-05). Prompt-file text is read
 * as UTF-8 with one leading BOM stripped and trailing CR/LF trimmed;
 * inline prompts get the trailing trim only. Empty, multi-line, or
 * TODO(author):-carrying prompts are refused.
 */
export async function resolvePromptInput({ prompt, promptFile } = {}, rootDir) {
  const hasPrompt = prompt !== undefined;
  const hasFile = promptFile !== undefined;
  if (hasPrompt && hasFile) {
    throw new UsageError('pass exactly one of --prompt / --prompt-file (both were given)');
  }
  if (!hasPrompt && !hasFile) {
    throw new UsageError('pass exactly one of --prompt / --prompt-file (a prompt is required for a new theme)');
  }

  let text;
  if (hasFile) {
    const filePath = isAbsolute(promptFile) ? promptFile : join(rootDir, promptFile);
    try {
      text = await readFile(filePath, 'utf8');
    } catch (err) {
      throw new ValidationError(`cannot read --prompt-file "${promptFile}": ${err.message}`);
    }
    if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  } else {
    if (typeof prompt !== 'string') {
      throw new UsageError('--prompt must be a single-line string');
    }
    text = prompt;
  }
  text = text.replace(/[\r\n]+$/, '');

  if (text.trim() === '') {
    throw new UsageError('prompt must not be empty');
  }
  if (text.includes('\n') || text.includes('\r')) {
    throw new UsageError('prompt must be a single line');
  }
  if (text.includes('TODO(author):')) {
    throw new UsageError('prompt must not contain a TODO(author): marker (it would trip the scaffold gate)');
  }
  return text;
}

async function walkReferences(dirAbs, prefix) {
  let entries;
  try {
    entries = await readdir(dirAbs, { withFileTypes: true });
  } catch {
    return [];
  }
  const out = [];
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    if (entry.isDirectory()) {
      out.push(...(await walkReferences(join(dirAbs, entry.name), `${prefix}/${entry.name}`)));
    } else if (entry.isFile()) {
      out.push(`${prefix}/${entry.name}`);
    }
  }
  return out;
}

/**
 * Derive a theme folder's pages and references from disk (D-12).
 *
 * Pages are top-level .html files excluding dotfiles, variants.html,
 * and any file whose first 2048 chars contain GENERATED_MARK (the
 * generated variants listing sits in every live folder). References
 * are recursive files under references/ as folder-prefixed POSIX
 * paths sorted code-unit ascending. Symlinks are not Dirent files,
 * so they are excluded from both scans.
 */
export async function scanThemeFolder(rootDir, folder) {
  if (typeof folder !== 'string' || !FOLDER_RE.test(folder)) {
    throw new UsageError(`folder "${folder}" does not match the theme folder rule ${FOLDER_RE}`);
  }
  const folderAbs = join(rootDir, folder);
  let entries;
  try {
    entries = await readdir(folderAbs, { withFileTypes: true });
  } catch {
    throw new UsageError(
      `folder "${folder}" does not exist or is not readable — create the theme folder and add its mockup pages/references first`,
    );
  }

  const candidates = entries
    .filter(
      (e) =>
        e.isFile() &&
        !e.name.startsWith('.') &&
        e.name.toLowerCase().endsWith('.html') &&
        e.name !== 'variants.html',
    )
    .map((e) => e.name)
    .sort(compareCodeUnit);

  const pages = [];
  for (const name of candidates) {
    try {
      const text = await readFile(join(folderAbs, name), 'utf8');
      if (text.slice(0, 2048).includes(GENERATED_MARK)) continue;
    } catch {
      continue;
    }
    pages.push(name);
  }

  const rawRefs = await walkReferences(join(folderAbs, 'references'), `${folder}/references`);
  const references = rawRefs.map((ref) => normalisePath(ref)).sort(compareCodeUnit);

  return { pages, references };
}

function validateMerged(merged) {
  try {
    validateManifestShape(merged);
  } catch (err) {
    throw new ValidationError(err.message);
  }
}

function parseOrder(rawOrder, manifest) {
  if (rawOrder !== undefined) {
    const text = String(rawOrder);
    if (!/^\d+$/.test(text) || Number.parseInt(text, 10) < 1) {
      throw new UsageError(`--order must be a positive integer (got ${JSON.stringify(rawOrder)})`);
    }
    return Number.parseInt(text, 10);
  }
  return manifest.mockups.reduce((max, m) => Math.max(max, typeof m.order === 'number' ? m.order : 0), 0) + 1;
}

/**
 * Build a new-theme entry (and the merged manifest) from a scan.
 * Validates every flag value and the complete merged manifest before
 * anything is written; never mutates the loaded manifest.
 */
export function buildThemeEntry(manifest, scan, opts) {
  const folder = opts.folder;
  if (typeof folder !== 'string' || !FOLDER_RE.test(folder)) {
    throw new UsageError(`--folder "${folder}" does not match the theme folder rule ${FOLDER_RE}`);
  }

  const title = opts.title;
  if (typeof title !== 'string' || title.trim() === '' || title.includes('\n') || title.includes('\r')) {
    throw new UsageError('--title is required and must be a non-empty single-line string');
  }
  const subtitle = opts.subtitle ?? '';
  assertSingleLineString(subtitle, '--subtitle');
  const tags = opts.tags ?? [];
  if (!Array.isArray(tags)) throw new UsageError('--tags must be a list of single-line strings');
  for (const tag of tags) assertSingleLineString(tag, '--tags value');
  if (opts.label !== undefined) assertNonEmptySingleLine(opts.label, '--label');
  if (opts.variant !== undefined) assertNonEmptySingleLine(opts.variant, '--variant');

  const density = opts.density ?? 'enterprise';
  if (!DENSITIES.includes(density)) {
    throw new UsageError(`--density must be one of ${DENSITIES.join('|')} (got ${JSON.stringify(opts.density)})`);
  }

  const palette = opts.palette;
  if (!Array.isArray(palette) || palette.length < 1 || palette.length > 6) {
    throw new UsageError(`--palette must be 1-6 hex colors (got ${Array.isArray(palette) ? palette.length : 'none'})`);
  }
  const seenPalette = new Set();
  for (const hex of palette) {
    if (typeof hex !== 'string' || !/^#[0-9A-Fa-f]{6}$/.test(hex)) {
      throw new UsageError(`--palette value "${hex}" must match #RRGGBB`);
    }
    if (seenPalette.has(hex)) {
      throw new UsageError(`--palette value "${hex}" is duplicated`);
    }
    seenPalette.add(hex);
  }

  if (opts.status !== undefined && !STATUSES.includes(opts.status)) {
    throw new UsageError(`--status must be one of ${STATUSES.join('|')} (got ${JSON.stringify(opts.status)})`);
  }

  const existingIndex = manifest.mockups.findIndex((m) => m.folder === folder || m.id === folder);
  if (existingIndex !== -1) {
    const existing = manifest.mockups[existingIndex];
    const orderLabel = typeof existing.order === 'number' ? existing.order : existingIndex + 1;
    throw new ValidationError(
      `duplicate folder/id "${folder}" already in mockups.json (entry order ${orderLabel})`,
    );
  }

  if (scan.pages.length === 0 && opts.status !== 'seed') {
    throw new UsageError(`no HTML pages found in folder "${folder}" — add a mockup page first or pass --status seed`);
  }
  if (opts.status === 'seed' && scan.pages.length > 0) {
    throw new UsageError(
      `--status seed conflicts with ${scan.pages.length} page(s) on disk: ${scan.pages.join(', ')}`,
    );
  }

  const status = opts.status ?? 'live';
  if (status === 'seed' && scan.references.length === 0) {
    throw new ValidationError(
      `seed theme "${folder}" holds no reference material on disk; a seed must carry at least one reference (CHK-03 parity)`,
    );
  }

  let pages = [];
  if (scan.pages.length > 0) {
    let defaultPath;
    if (scan.pages.includes('index.html')) {
      defaultPath = 'index.html';
    } else if (scan.pages.length === 1) {
      defaultPath = scan.pages[0];
    } else {
      throw new UsageError(
        `cannot derive the default page: folder has ${scan.pages.length} pages and no index.html (found: ${scan.pages.join(', ')}); provide index.html or a single page`,
      );
    }
    const makePage = (path) => {
      const stem = stemOf(path);
      const isDefault = path === defaultPath;
      return {
        path,
        label: isDefault
          ? (opts.label ?? (path === 'index.html' ? title : titleCaseStem(stem)))
          : titleCaseStem(stem),
        variant: isDefault
          ? (opts.variant ?? (stem === 'index' ? 'default' : stem))
          : (stem === 'index' ? 'default' : stem),
        default: isDefault,
      };
    };
    const rest = scan.pages.filter((p) => p !== defaultPath).sort(compareCodeUnit);
    pages = [makePage(defaultPath), ...rest.map(makePage)];
  }

  const order = parseOrder(opts.order, manifest);

  const entry = {
    id: folder,
    folder,
    title,
    subtitle,
    density,
    tags,
    palette,
    prompt: opts.prompt,
    prompt_reconstructed: opts.reconstructed === true,
    pages,
    references: scan.references,
    order,
    status,
  };

  const merged = { schemaVersion: manifest.schemaVersion, mockups: [...manifest.mockups, entry] };
  validateMerged(merged);
  return { entry, manifest: merged };
}

/**
 * Append exactly one disk-verified page to an existing entry (variant
 * mode). Existing references order is preserved (append-only, D-12);
 * prompt/provenance are theme-level and untouched here (the CLI
 * refuses those flags in variant mode).
 */
export function applyVariantAdd(manifest, scan, opts) {
  const folder = opts.folder;
  const entry = manifest.mockups.find((m) => m.folder === folder);
  if (!entry) {
    throw new UsageError(`folder "${folder}" is not in mockups.json (variant add needs an existing theme)`);
  }
  if (opts.label !== undefined) assertNonEmptySingleLine(opts.label, '--label');
  if (opts.variant !== undefined) assertNonEmptySingleLine(opts.variant, '--variant');

  const page = opts.page;
  if (
    typeof page !== 'string' ||
    page.includes('/') ||
    page.includes('\\') ||
    !page.toLowerCase().endsWith('.html')
  ) {
    throw new UsageError(`--page "${page}" must be a bare .html filename inside the theme folder`);
  }
  if (!scan.pages.includes(page)) {
    throw new UsageError(
      `page "${page}" not found in folder "${folder}" on disk (found: ${scan.pages.join(', ') || 'no pages'})`,
    );
  }
  if (entry.pages.some((p) => p.path === page)) {
    throw new ValidationError(`duplicate page "${page}" already in theme "${entry.id}" in mockups.json`);
  }

  const defaults = entry.pages.filter((p) => p.default);
  if (opts.makeDefault === true && defaults.length > 0) {
    throw new UsageError(
      `--default refused: theme "${folder}" already has default page "${defaults[0].path}" (D-06: defaults are never reassigned)`,
    );
  }

  const cloned = structuredClone(entry);
  const stem = stemOf(page);
  let label;
  if (opts.label !== undefined) {
    label = opts.label;
  } else if (stem === 'index') {
    throw new UsageError('--label is required when adding index.html as a variant page');
  } else {
    label = titleCaseStem(stem);
  }
  const newPage = {
    path: page,
    label,
    variant: opts.variant ?? (stem === 'index' ? 'default' : stem),
    default: opts.makeDefault === true || entry.pages.length === 0,
  };

  if (entry.pages.length === 0 && entry.status === 'seed') {
    cloned.status = 'live';
  }

  const pages = [...cloned.pages, newPage].sort((a, b) => {
    if (a.default !== b.default) return a.default ? -1 : 1;
    return compareCodeUnit(a.path, b.path);
  });
  cloned.pages = pages;

  for (const ref of scan.references) {
    if (!cloned.references.includes(ref)) cloned.references.push(ref);
  }

  const merged = {
    schemaVersion: manifest.schemaVersion,
    mockups: manifest.mockups.map((m) => (m.folder === folder ? cloned : m)),
  };
  validateMerged(merged);
  return { entry: cloned, page: newPage, manifest: merged };
}

function orderedListingPages(pages) {
  if (pages.includes('index.html')) {
    return ['index.html', ...pages.filter((p) => p !== 'index.html').sort(compareCodeUnit)];
  }
  return [...pages].sort(compareCodeUnit);
}

/**
 * Render the house README skeleton (D-08..D-11): dominant template,
 * exact quoted prompt line, reconstructed marker iff reconstructed,
 * TODO(author): holes for author content, zero CMP candidates, and
 * scan-derived listings only.
 */
export function renderScaffold({ title, folder, prompt, reconstructed, scan }) {
  const lines = [];

  lines.push(`# ${title}`);
  lines.push('');
  lines.push('TODO(author): one-paragraph summary of this theme — what it is, where its visual language comes from, and what ships in the folder.');
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push('## Original Prompt');
  lines.push('');
  lines.push(`> "${prompt}"`);
  if (reconstructed === true) {
    lines.push('');
    lines.push(`> ${RECONSTRUCTED_MARKER} — written from the mockup's code and palette. Replace it with the original if you have it.`);
  }
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push('## Design Language & System');
  lines.push('');
  lines.push('TODO(author): describe the overall visual language of this theme and the system the pages are built from.');
  lines.push('');
  lines.push('### Colour Tokens');
  lines.push('');
  lines.push('TODO(author): name each colour token with its hex from the manifest palette and say what it is used for.');
  lines.push('');
  lines.push('### Type');
  lines.push('');
  lines.push('TODO(author): describe the typefaces, weights, and roles used across the pages.');
  lines.push('');
  lines.push('### Density & Materials');
  lines.push('');
  lines.push('TODO(author): describe the density and the materials the surfaces are made from.');
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push('## Visual & Material Translation');
  lines.push('');
  lines.push('TODO(author): describe how each reference element was translated into the UI system of this theme.');
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push('## Key Features & Isolated UI Components');
  lines.push('');
  lines.push('TODO(author): document each isolated component as its own entry with its token row.');
  lines.push('');
  lines.push('TODO(author): describe the component hooks present on the pages.');
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push('## Reference Material');
  lines.push('');
  if (scan.references.length === 0) {
    lines.push('TODO(author): list the reference material this theme was built from.');
  } else {
    for (const ref of scan.references) {
      lines.push(`- \`${ref}\` — TODO(author): describe this reference.`);
    }
  }
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push('## Files');
  lines.push('');
  if (scan.pages.length === 0 && scan.references.length === 0) {
    lines.push('TODO(author): list the pages and files that ship in this folder.');
  } else {
    for (const page of orderedListingPages(scan.pages)) {
      lines.push(`- \`${page}\` — TODO(author): describe this page.`);
    }
    const prefix = `${folder}/references/`;
    for (const ref of scan.references) {
      const relative = ref.startsWith(prefix) ? ref.slice(prefix.length) : ref;
      lines.push(`- \`references/${relative}\` — TODO(author): describe this file.`);
    }
  }
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push('## Notes');
  lines.push('');
  lines.push('- TODO(author): add any notes about this theme that do not belong in the sections above.');

  return lines.join('\n') + '\n';
}

/**
 * Persist the merged manifest atomically (D-12): serialize as
 * JSON.stringify(manifest, null, 2) + one trailing LF (the current
 * mockups.json round-trips byte-identically through this), write to
 * a unique temp file in the repo root, then rename over mockups.json.
 * On failure the temp file is removed and a ValidationError thrown.
 */
export async function writeManifestAtomic(rootDir, manifest) {
  const bytes = JSON.stringify(manifest, null, 2) + '\n';
  const tempName = `.mockups.json.tmp-${process.pid}-${randomBytes(6).toString('hex')}`;
  const tempPath = join(rootDir, tempName);
  try {
    await writeFile(tempPath, bytes, 'utf8');
    await rename(tempPath, join(rootDir, 'mockups.json'));
  } catch (err) {
    await rm(tempPath, { force: true }).catch(() => {});
    throw new ValidationError(`failed to write mockups.json atomically: ${err.message}`);
  }
}
