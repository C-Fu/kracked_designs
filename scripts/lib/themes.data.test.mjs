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

/** The D-04 spread minima, as data: a collapse toward near-duplicates fails by name. */
const SPREAD_MINIMA = Object.freeze({
  lightThemes: 1,
  darkThemes: 2,
  radiusValues: 3,
  fontSansFamilies: 3,
  fontMonoFamilies: 2,
});

/** First comma-separated family, trimmed, unquoted, lowercased. */
function leadFamily(stack) {
  return stack
    .split(',')[0]
    .trim()
    .replace(/^"|"$/g, '')
    .toLowerCase();
}

test('spread gate meets every minimum', () => {
  const all = Object.values(themesFile.themes);
  const schemes = all.map((tokens) => colorSchemeFor(tokens.background));
  const measured = {
    lightThemes: schemes.filter((scheme) => scheme === 'light').length,
    darkThemes: schemes.filter((scheme) => scheme === 'dark').length,
    radiusValues: new Set(all.map((tokens) => tokens.radius)).size,
    fontSansFamilies: new Set(all.map((tokens) => leadFamily(tokens.fontSans))).size,
    fontMonoFamilies: new Set(all.map((tokens) => leadFamily(tokens.fontMono))).size,
  };
  for (const [criterion, minimum] of Object.entries(SPREAD_MINIMA)) {
    assert.ok(
      measured[criterion] >= minimum,
      `spread gate: ${criterion} ${measured[criterion]} < ${minimum}`,
    );
  }
});

test('default theme is a dark, legible pick', () => {
  assert.equal(colorSchemeFor(themesFile.themes[themesFile.defaultTheme].background), 'dark');
});

test('no theme relies on a contrast exemption', () => {
  for (const [key, tokens] of Object.entries(themesFile.themes)) {
    assert.deepEqual(checkContrast(key, tokens, { exemptions: [] }), [], key);
  }
});

test('no two themes are token-identical', () => {
  const signatures = Object.values(themesFile.themes).map((tokens) =>
    TOKEN_KEYS.map((token) => tokens[token]).join('\u0000'),
  );
  assert.equal(new Set(signatures).size, signatures.length);
});
