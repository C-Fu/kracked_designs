/**
 * Data-acceptance suite for the authored root themes.json.
 *
 * Pins the shipped data against the Phase 16 engine: real-manifest validation,
 * exact coverage in manifest order, an explicit defaultTheme, the D-04 spread
 * minima as frozen data, zero-exemption contrast, corruption drills that must
 * fail with a named finding, and canonical deterministic bytes.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  TOKEN_KEYS,
  TOKEN_SPEC,
  loadThemes,
  validateThemeFile,
  themeEntries,
  checkContrast,
  colorSchemeFor,
} from './themes.mjs';

const root = fileURLToPath(new URL('../..', import.meta.url));
const manifest = JSON.parse(await readFile(join(root, 'mockups.json'), 'utf8'));
const themesFile = await loadThemes(root);

test('the shipped themes.json validates against the real manifest', () => {
  assert.doesNotThrow(() => validateThemeFile(themesFile, manifest));
  assert.equal(Object.keys(themesFile.themes).length, 21);
});

test('covers exactly the 21 live folders in manifest order', () => {
  const liveFolders = manifest.mockups
    .filter((entry) => entry.status !== 'seed' && Array.isArray(entry.pages) && entry.pages.length > 0)
    .sort((a, b) => a.order - b.order)
    .map((entry) => entry.folder);
  const entries = themeEntries(manifest, themesFile);
  assert.deepEqual(entries.map((entry) => entry.key), liveFolders);
  assert.equal(entries.some((entry) => entry.key === 'abstract_brutalist_ui'), false);
  for (const entry of entries) {
    assert.ok(typeof entry.title === 'string' && entry.title.length > 0, entry.key);
    assert.ok(entry.tokens !== null && typeof entry.tokens === 'object', entry.key);
  }
});

test('defaultTheme is an explicit existing key', () => {
  assert.equal(typeof themesFile.defaultTheme, 'string');
  assert.ok(themesFile.defaultTheme.trim().length > 0);
  assert.ok(Object.keys(themesFile.themes).includes(themesFile.defaultTheme));
});
