/**
 * Milestone acceptance: byte regression and determinism (Phase 20, D-05..D-07).
 *
 * The committed fixture `fixtures/v13-artifact-baseline.json` records the
 * SHA-256 of every pre-existing generated artifact as measured at the v1.3
 * close, plus the single deliberate index.html exception. It is written only
 * when KD_RECORD_BASELINE=1; a normal run never touches it.
 *
 * Bytes are hashed exactly as read from disk (readFile), never through
 * `git hash-object`, whose clean filter would normalise line endings and turn
 * a byte regression into a false pass.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { expectedArtifacts } from './artifacts.mjs';
import { buildComponentIndex, loadComponentCorpus } from './components.mjs';
import { loadManifest } from './manifest.mjs';
import { loadReadmeCorpus } from './reader.mjs';
import { loadThemes } from './themes.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const FIXTURE = join(root, 'scripts', 'lib', 'fixtures', 'v13-artifact-baseline.json');

/** The one hero-nav line index.html gained after v1.3. */
const INDEX_HUNK = '    <a href="theme-preview.html">Theme preview</a>\n';

function sha256(value) {
  return createHash('sha256').update(value).digest('hex');
}

let cached;
/** The real artifact set, built exactly as `generate` builds it. */
async function context() {
  if (!cached) {
    const manifest = await loadManifest(root);
    const corpus = await loadComponentCorpus(root, manifest);
    const componentsIndex = buildComponentIndex(manifest, corpus);
    const readmes = await loadReadmeCorpus(root, manifest, corpus.readmeTexts);
    const themeFile = await loadThemes(root);
    const artifacts = expectedArtifacts(manifest, componentsIndex, readmes, themeFile);
    cached = { manifest, artifacts, componentsIndex, readmes, themeFile };
  }
  return cached;
}

test('record the v1.3 baseline (KD_RECORD_BASELINE=1 only)', { skip: process.env.KD_RECORD_BASELINE !== '1' }, async () => {
  const { artifacts } = await context();
  const paths = artifacts.map((artifact) => artifact.path);
  // Every pre-existing generated artifact: the 24 paths that must stay
  // byte-identical. index.html is the exception; theme-preview.html is new.
  const baselinePaths = paths.filter((path) => path !== 'index.html' && path !== 'theme-preview.html');
  assert.equal(baselinePaths.length, 24);

  const fixture = {
    sourceCommit: 'a837cda',
    algorithm: 'sha256',
    recordedFrom:
      'The Phase 20 working tree, byte-identical to the v1.3 archive commit a837cda for every path in artifacts (git diff --name-only a837cda HEAD over those paths is empty).',
    refresh:
      'KD_RECORD_BASELINE=1 node --test scripts/lib/byte-baseline.test.mjs (PowerShell: $env:KD_RECORD_BASELINE=1; node --test scripts/lib/byte-baseline.test.mjs). Review the diff before committing: a deliberate artifact change is a reviewed refresh, never a weakened test.',
    artifacts: {},
    indexHtml: {},
    newArtifacts: ['theme-preview.html'],
  };
  for (const path of baselinePaths) {
    fixture.artifacts[path] = sha256(await readFile(join(root, path)));
  }

  const index = await readFile(join(root, 'index.html'), 'utf8');
  assert.equal(index.split(INDEX_HUNK).length - 1, 1, 'the hero hunk occurs exactly once');
  fixture.indexHtml = {
    path: 'index.html',
    exceptionHunk: INDEX_HUNK,
    baselineSha256: sha256(index.replace(INDEX_HUNK, '')),
  };

  await mkdir(dirname(FIXTURE), { recursive: true });
  await writeFile(FIXTURE, `${JSON.stringify(fixture, null, 2)}\n`, 'utf8');
});

test('successor pins: 26 artifacts, 24 HTML pages, theme-preview is the only new artifact', async () => {
  const { artifacts } = await context();
  const fixture = JSON.parse(await readFile(FIXTURE, 'utf8'));

  assert.equal(artifacts.length, 26, '25 v1.3 artifacts + theme-preview.html');
  assert.equal(artifacts.filter((artifact) => artifact.path.endsWith('.html')).length, 24, '23 v1.3 pages + theme-preview.html');

  const paths = new Set(artifacts.map((artifact) => artifact.path));
  assert.ok(paths.has('theme-preview.html'));
  for (const path of Object.keys(fixture.artifacts)) assert.ok(paths.has(path), `${path} is not an expected artifact`);
  assert.equal(Object.keys(fixture.artifacts).length, 24, '3 root artifacts + 21 variants pages');
  assert.ok(!Object.prototype.hasOwnProperty.call(fixture.artifacts, 'theme-preview.html'));
  assert.ok(!Object.prototype.hasOwnProperty.call(fixture.artifacts, 'index.html'));
  assert.deepEqual(fixture.newArtifacts, ['theme-preview.html']);
});

test('the 24 pre-existing artifacts are byte-identical to the v1.3 baseline', async () => {
  const { manifest, artifacts } = await context();
  const fixture = JSON.parse(await readFile(FIXTURE, 'utf8'));

  for (const [path, hash] of Object.entries(fixture.artifacts)) {
    const committed = await readFile(join(root, path));
    assert.equal(sha256(committed), hash, `${path} drifted from the v1.3 baseline`);
    const rendered = artifacts.find((artifact) => artifact.path === path).render(manifest);
    assert.equal(rendered, committed.toString('utf8'), `${path}: rendered bytes equal the committed file`);
  }
});

test('determinism: double render, shuffled key order and LF-only output', async () => {
  const { manifest, artifacts, componentsIndex, readmes, themeFile } = await context();

  const baseline = new Map(artifacts.map((artifact) => [artifact.path, artifact.render(manifest)]));
  for (const artifact of artifacts) {
    assert.equal(artifact.render(manifest), baseline.get(artifact.path), `${artifact.path}: double render`);
  }

  // Fully reversed input key order: top-level envelope, theme map and every
  // token object. The renderers iterate schema order, never input order.
  const shuffledThemeFile = {
    themes: Object.fromEntries(
      Object.entries(themeFile.themes)
        .reverse()
        .map(([key, tokens]) => [key, Object.fromEntries(Object.entries(tokens).reverse())]),
    ),
    defaultTheme: themeFile.defaultTheme,
  };
  const shuffled = expectedArtifacts(manifest, componentsIndex, readmes, shuffledThemeFile);
  assert.deepEqual(shuffled.map((artifact) => artifact.path), artifacts.map((artifact) => artifact.path));
  for (const artifact of shuffled) {
    assert.equal(artifact.render(manifest), baseline.get(artifact.path), `${artifact.path}: shuffled key order`);
  }

  for (const [path, text] of baseline) assert.ok(!text.includes('\r'), `${path}: no carriage return`);
});

test('index.html differs only by the hero hunk', async () => {
  const fixture = JSON.parse(await readFile(FIXTURE, 'utf8'));
  const hunk = fixture.indexHtml.exceptionHunk;
  const index = await readFile(join(root, 'index.html'), 'utf8');

  assert.equal(index.split(hunk).length - 1, 1, 'exactly one occurrence of the hero hunk');
  assert.equal(sha256(index.replace(hunk, '')), fixture.indexHtml.baselineSha256, 'v1.3 index bytes reconstructed');
  assert.notEqual(sha256(index), fixture.indexHtml.baselineSha256, 'index.html really differs from v1.3');
});
