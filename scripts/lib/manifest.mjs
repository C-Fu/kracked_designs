/**
 * Manifest contract for kracked_designs.
 *
 * Single source of truth: `mockups.json` at the repo root. Every downstream
 * consumer (validator, catalogue generator, docs checks) imports this module
 * so the schema is defined exactly once.
 *
 * Pure module: no writes, no side effects on import, no CLI, node: builtins only.
 */

import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

export const SCHEMA_VERSION = 1;

export const DENSITIES = ['consumer', 'enterprise'];
/**
 * `live` and `draft` are built themes; `seed` is a theme that holds reference
 * material but has no mockup yet, so its `pages` array is legitimately empty.
 */
export const STATUSES = ['live', 'draft', 'seed'];

export const ID_RE = /^[a-z0-9][a-z0-9_-]*$/;
export const HEX_RE = /^#[0-9A-Fa-f]{6}$/;
export const FOLDER_RE = /^[a-z0-9]+(_[a-z0-9]+)*_ui$/;

/**
 * Normalise a repo-relative path to POSIX form.
 * Throws on anything that could escape the repo root.
 */
export function normalisePath(p) {
  if (typeof p !== 'string' || p.length === 0) {
    throw new TypeError(`normalisePath: expected a non-empty string, got ${JSON.stringify(p)}`);
  }
  let out = p.replace(/\\/g, '/');
  while (out.startsWith('./')) out = out.slice(2);
  if (/^[A-Za-z]:\//.test(out) || out.startsWith('/')) {
    throw new TypeError(`normalisePath: absolute paths are not allowed: ${p}`);
  }
  if (out.split('/').some((seg) => seg === '..')) {
    throw new TypeError(`normalisePath: ".." segments are not allowed: ${p}`);
  }
  return out;
}

function fail(message) {
  throw new Error(message);
}

function isStringArray(v) {
  return Array.isArray(v) && v.every((x) => typeof x === 'string');
}

/**
 * Structural validation only — never touches disk.
 * Returns true on success; throws Error naming the offending entry on failure.
 */
export function validateManifestShape(manifest) {
  if (manifest === null || typeof manifest !== 'object' || Array.isArray(manifest)) {
    fail('manifest: expected a JSON object at the top level');
  }
  if (typeof manifest.schemaVersion !== 'number') {
    fail('manifest: missing numeric "schemaVersion"');
  }
  if (!Array.isArray(manifest.mockups)) {
    fail('manifest: missing array "mockups"');
  }

  const seenIds = new Set();

  manifest.mockups.forEach((entry, index) => {
    const label = entry && typeof entry === 'object' && entry.id
      ? `mockups[${index}] (id="${entry.id}")`
      : `mockups[${index}]`;

    if (entry === null || typeof entry !== 'object' || Array.isArray(entry)) {
      fail(`${label}: expected an object`);
    }
    if (typeof entry.id !== 'string' || !ID_RE.test(entry.id)) {
      fail(`${label}: "id" must match ${ID_RE} (got ${JSON.stringify(entry.id)})`);
    }
    if (seenIds.has(entry.id)) {
      fail(`${label}: duplicate id "${entry.id}"`);
    }
    seenIds.add(entry.id);

    if (typeof entry.folder !== 'string' || !entry.folder.endsWith('_ui')) {
      fail(`${label}: "folder" must be a string ending in "_ui" (got ${JSON.stringify(entry.folder)})`);
    }
    if (typeof entry.title !== 'string' || entry.title.length === 0) {
      fail(`${label}: "title" must be a non-empty string`);
    }
    if (typeof entry.subtitle !== 'string') {
      fail(`${label}: "subtitle" must be a string`);
    }
    if (!DENSITIES.includes(entry.density)) {
      fail(`${label}: "density" must be one of ${DENSITIES.join('|')} (got ${JSON.stringify(entry.density)})`);
    }
    if (!isStringArray(entry.tags)) {
      fail(`${label}: "tags" must be an array of strings`);
    }
    if (!Array.isArray(entry.palette) || entry.palette.length < 1 || entry.palette.length > 6) {
      fail(`${label}: "palette" must be an array of 1-6 hex strings`);
    }
    entry.palette.forEach((hex, i) => {
      if (typeof hex !== 'string' || !HEX_RE.test(hex)) {
        fail(`${label}: palette[${i}] must match ${HEX_RE} (got ${JSON.stringify(hex)})`);
      }
    });
    if (typeof entry.prompt !== 'string') {
      fail(`${label}: "prompt" must be a string`);
    }
    if (typeof entry.prompt_reconstructed !== 'boolean') {
      fail(`${label}: "prompt_reconstructed" must be a boolean`);
    }
    if (!isStringArray(entry.references)) {
      fail(`${label}: "references" must be an array of strings`);
    }
    if (typeof entry.order !== 'number' || Number.isNaN(entry.order)) {
      fail(`${label}: "order" must be a number`);
    }
    if (!STATUSES.includes(entry.status)) {
      fail(`${label}: "status" must be one of ${STATUSES.join('|')} (got ${JSON.stringify(entry.status)})`);
    }

    if (!Array.isArray(entry.pages)) {
      fail(`${label}: "pages" must be an array`);
    }
    if (entry.pages.length === 0 && entry.status !== 'seed') {
      fail(`${label}: "pages" must be a non-empty array`);
    }
    let defaults = 0;
    entry.pages.forEach((page, pi) => {
      const plabel = `${label}: pages[${pi}]`;
      if (page === null || typeof page !== 'object') fail(`${plabel}: expected an object`);
      if (typeof page.path !== 'string' || page.path.length === 0) fail(`${plabel}: "path" must be a non-empty string`);
      if (typeof page.label !== 'string') fail(`${plabel}: "label" must be a string`);
      if (typeof page.variant !== 'string') fail(`${plabel}: "variant" must be a string`);
      if (typeof page.default !== 'boolean') fail(`${plabel}: "default" must be a boolean`);
      if (page.default) defaults++;
    });
    if (defaults !== 1 && !(entry.status === 'seed' && entry.pages.length === 0)) {
      fail(`${label}: pages has ${defaults} defaults, expected exactly 1`);
    }

    // POSIX-only paths
    if (entry.folder !== normalisePath(entry.folder)) {
      fail(`${label}: folder is not POSIX-normalised: ${entry.folder}`);
    }
    entry.pages.forEach((page, pi) => {
      if (page.path !== normalisePath(page.path)) {
        fail(`${label}: pages[${pi}].path is not POSIX-normalised: ${page.path}`);
      }
    });
    entry.references.forEach((ref, ri) => {
      if (ref !== normalisePath(ref)) {
        fail(`${label}: references[${ri}] is not POSIX-normalised: ${ref}`);
      }
    });
  });

  return true;
}

/** Read, parse and shape-validate `<rootDir>/mockups.json`. */
export async function loadManifest(rootDir) {
  const file = join(rootDir, 'mockups.json');
  let raw;
  try {
    raw = await readFile(file, 'utf8');
  } catch (err) {
    throw new Error(`manifest: cannot read ${file}: ${err.message}`);
  }
  let manifest;
  try {
    manifest = JSON.parse(raw);
  } catch (err) {
    throw new Error(`manifest: ${file} is not valid JSON: ${err.message}`);
  }
  validateManifestShape(manifest);
  return manifest;
}
