import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  SCHEMA_VERSION,
  normalisePath,
  validateManifestShape,
  loadManifest,
} from './manifest.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const realManifest = JSON.parse(readFileSync(join(root, 'mockups.json'), 'utf8'));

/** Minimal valid entry, overridable per test. */
function entry(overrides = {}) {
  return {
    id: 'demo_ui',
    folder: 'demo_ui',
    title: 'Demo',
    subtitle: 'Demo subtitle',
    density: 'consumer',
    tags: ['demo'],
    palette: ['#FFFFFF'],
    prompt: 'prompt text',
    prompt_reconstructed: false,
    pages: [{ path: 'index.html', label: 'Main', variant: 'default', default: true }],
    references: [],
    order: 1,
    status: 'live',
    ...overrides,
  };
}

function manifestWith(...entries) {
  return { schemaVersion: SCHEMA_VERSION, mockups: entries };
}

test('normalisePath converts backslashes and strips ./', () => {
  assert.equal(normalisePath('a\\b/index.html'), 'a/b/index.html');
  assert.equal(normalisePath('./foo/bar'), 'foo/bar');
  assert.equal(normalisePath('plain.html'), 'plain.html');
});

test('normalisePath rejects traversal and absolute paths', () => {
  assert.throws(() => normalisePath('../x'), /\.\./);
  assert.throws(() => normalisePath('a/../../x'), /\.\./);
  assert.throws(() => normalisePath('/abs/x'), /absolute/);
  assert.throws(() => normalisePath('C:\\x'), /absolute/);
  assert.throws(() => normalisePath(''), TypeError);
  assert.throws(() => normalisePath(null), TypeError);
});

test('the real mockups.json passes shape validation', () => {
  assert.equal(validateManifestShape(realManifest), true);
  assert.equal(realManifest.mockups.length, 22); // Phase 2: 21 built themes + 1 seed
});

test('rejects an entry with a missing density', () => {
  const m = manifestWith(entry({ id: 'metro_ui', folder: 'metro_ui', density: undefined }));
  assert.throws(() => validateManifestShape(m), /metro_ui/);
});

test('rejects an out-of-enum density', () => {
  const m = manifestWith(entry({ density: 'weird' }));
  assert.throws(() => validateManifestShape(m), /density/);
});

test('rejects palette values without a leading #', () => {
  const m = manifestWith(entry({ palette: ['FFFFFF'] }));
  assert.throws(() => validateManifestShape(m), /palette\[0\]/);
});

test('rejects a pages array with zero defaults', () => {
  const m = manifestWith(
    entry({ pages: [{ path: 'index.html', label: 'Main', variant: 'default', default: false }] }),
  );
  assert.throws(() => validateManifestShape(m), /0 defaults/);
});

test('rejects a pages array with two defaults', () => {
  const m = manifestWith(
    entry({
      pages: [
        { path: 'a.html', label: 'A', variant: 'a', default: true },
        { path: 'b.html', label: 'B', variant: 'b', default: true },
      ],
    }),
  );
  assert.throws(() => validateManifestShape(m), /2 defaults/);
});

test('rejects duplicate ids', () => {
  const m = manifestWith(entry(), entry({ id: 'demo_ui' }));
  assert.throws(() => validateManifestShape(m), /duplicate id/);
});

test('rejects folders not ending in _ui', () => {
  const m = manifestWith(entry({ folder: 'demo' }));
  assert.throws(() => validateManifestShape(m), /_ui/);
});

test('rejects a title on an entry identified by id in the message', () => {
  const m = manifestWith(entry({ id: 'metro_ui', folder: 'metro_ui', title: '' }));
  assert.throws(() => validateManifestShape(m), /metro_ui/);
});

test('rejects non-POSIX paths in pages and references', () => {
  const m1 = manifestWith(
    entry({ pages: [{ path: 'sub\\index.html', label: 'Main', variant: 'default', default: true }] }),
  );
  assert.throws(() => validateManifestShape(m1), /POSIX/);
  const m2 = manifestWith(entry({ references: ['demo_ui\\ref.png'] }));
  assert.throws(() => validateManifestShape(m2), /POSIX/);
});

test('loadManifest reads and validates mockups.json from the repo root', async () => {
  const m = await loadManifest(root);
  assert.equal(m.mockups.length, realManifest.mockups.length); // the loader agrees with the in-file parse
  assert.ok(m.mockups.every((e) => e.folder.endsWith('_ui')));
});

test('a seed entry may have no pages', () => {
  const m = manifestWith(entry({ status: 'seed', pages: [] }));
  assert.equal(validateManifestShape(m), true);
});

test('a live entry must have at least one page', () => {
  const m = manifestWith(entry({ status: 'live', pages: [] }));
  assert.throws(() => validateManifestShape(m), /non-empty array/);
});
