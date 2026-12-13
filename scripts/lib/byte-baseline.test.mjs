/**
 * Milestone acceptance: byte regression and determinism (Phase 20, D-05..D-07;
 * re-pinned for v2.0 in Phase 21, re-pinned again after the Phase 23 reader
 * TOC/search regeneration, components.html re-pinned for the Phase 26
 * URL-synced components filter, every reader page re-pinned in Phase 29
 * after the shared link rule moved the back-link and chrome-link targets into
 * SHARED_LINK_CSS, and re-recorded once more in Phase 30 at the v2.0
 * acceptance head - hashes unchanged, sourceCommit advanced). Phase 35
 * re-recorded it at the v2.1 acceptance head: sourceCommit advanced, every
 * artifact hash unchanged (the only moved artifact, theme-preview.html, is
 * excluded as a new artifact). Phase 38 re-recorded it at the v2.2 acceptance
 * head under the written attribution rule: exactly the 22 HTML artifacts moved
 * by the Phases 36-37 unified-vocabulary migration and CRT curvature work
 * changed (components.html + the 21 variants.html), catalogue.json and
 * components.json are byte-identical, the index.html exception baseline is
 * updated and re-verified, and sourceCommit advanced. One run only.
 *
 * Phase 46 re-recorded it once at the v2.3 acceptance head and retired the
 * index exception: index.html is hashed in full like every other artifact;
 * theme-preview.html and upcoming.html stay expected-but-unrecorded; the
 * record set is 42 paths (4 root + 38 variants); the 21 pre-existing
 * variants are byte-identical. One run only.
 *
 * The committed fixture `fixtures/artifact-baseline.json` records the
 * SHA-256 of every recorded generated artifact as last re-pinned (index.html
 * included in full since Phase 46 retired the single-hunk exception). It is
 * written only when KD_RECORD_BASELINE=1; a normal run never touches it.
 *
 * Bytes are hashed exactly as read from disk (readFile), never through
 * `git hash-object`, whose clean filter would normalise line endings and turn
 * a byte regression into a false pass.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { expectedArtifacts } from './artifacts.mjs';
import { buildComponentIndex, loadComponentCorpus } from './components.mjs';
import { loadManifest } from './manifest.mjs';
import { loadReadmeCorpus } from './reader.mjs';
import { loadThemes } from './themes.mjs';
import { loadReferenceAssets } from './references.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const FIXTURE = join(root, 'scripts', 'lib', 'fixtures', 'artifact-baseline.json');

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
    const referenceAssets = await loadReferenceAssets(root, manifest);
    const artifacts = expectedArtifacts(manifest, componentsIndex, readmes, themeFile, referenceAssets);
    cached = { manifest, artifacts, componentsIndex, readmes, themeFile, referenceAssets };
  }
  return cached;
}

test('record the artifact baseline (KD_RECORD_BASELINE=1 only)', { skip: process.env.KD_RECORD_BASELINE !== '1' }, async () => {
  const { manifest, artifacts } = await context();
  // Every recorded generated artifact: the paths that must stay
  // byte-identical. theme-preview.html, upcoming.html and atlas.html are
  // deliberately unrecorded: the atlas ships its own contract pin, so recording
  // it would force a re-record whenever the atlas content changes.
  const baseline = artifacts.filter(
    (artifact) =>
      artifact.path !== 'theme-preview.html' &&
      artifact.path !== 'upcoming.html' &&
      artifact.path !== 'atlas.html',
  );
  assert.equal(baseline.length, 42, 'the expected record set, checked before anything is written');

  const sourceCommit = execFileSync('git', ['rev-parse', '--short', 'HEAD'], {
    cwd: root,
    encoding: 'utf8',
  }).trim();
  const fixture = {
    sourceCommit,
    algorithm: 'sha256',
    recordedFrom:
      'The Phase 23 working tree after the reader TOC/search regeneration (READ-04/READ-05): every reader page re-rendered from the updated scripts/lib/reader.mjs. The tree is shared with concurrent sessions, so index.html also carries an uncommitted README paragraph from another phase and the variants pages were regenerated on top of the Phase 21 reference sections; indexHtml.baselineSha256 is index.html minus the single hero hunk. A later consolidated regeneration may re-pin this fixture. Phase 28 re-pinned index.html after the root forward link (D-01) and the README index line (D-02) were baked into it; every other artifact hash is unchanged. Phase 29 re-pinned every reader page after SHARED_LINK_CSS moved the back-link and chrome-link targets into one shared rule (D-01/D-02): components.html and the 21 variants.html hashes plus the index.html exception changed; catalogue.json and components.json are byte-identical. Phase 30 re-recorded the baseline at the v2.0 acceptance head: every artifact hash is unchanged from the Phase 29 pin (no deliberate regeneration in this phase); sourceCommit advanced. Phase 34 authored effects for all 21 themes and added the preview signature caption: exactly the 24 HTML artifacts changed (index.html, components.html, theme-preview.html and the 21 variants.html), catalogue.json and components.json are byte-identical, and the index.html exception hunk is unchanged. Phase 46 retired the index.html exception and re-recorded at the v2.3 acceptance head: 42 paths (index.html, catalogue.json, components.json, components.html and all 38 variants.html); the 21 pre-existing variants.html are byte-identical, the three changed root artifacts and index.html were moved by the v2.3 phases, and theme-preview.html plus upcoming.html remain expected-but-unrecorded. Root catalogue front-page redesign (map-sheet composition, faceted legend, course strip, specimen plates): only index.html was re-pinned; every other artifact hash is unchanged. Light-mode switch (the WipEout paper console plus a persisted dark/light toggle): only index.html was re-pinned again; every other artifact hash is unchanged. The light/dark toggle label now names the mode you will switch to: only index.html was re-pinned once more. v2.4 acceptance: only index.html was re-pinned (the Phase 49 hero-nav Design atlas link, 8773c9c); atlas.html joined the artifact set in Phase 47 and stays expected-but-unrecorded, like theme-preview.html and upcoming.html; every other recorded hash is unchanged; sourceCommit advanced.',
    refresh:
      'KD_RECORD_BASELINE=1 node --test scripts/lib/byte-baseline.test.mjs (PowerShell: $env:KD_RECORD_BASELINE=1; node --test scripts/lib/byte-baseline.test.mjs). Review the diff before committing: a deliberate artifact change is a reviewed refresh, never a weakened test.',
    artifacts: {},
    newArtifacts: ['theme-preview.html', 'upcoming.html', 'atlas.html'],
  };
  for (const artifact of baseline) {
    // Prove the tree matches the renderer BEFORE pinning anything: a stale
    // working tree must fail here, not after the fixture has been overwritten
    // (under the one-run-only record policy that mistake cannot be re-run).
    const rendered = artifact.render(manifest);
    const committed = await readFile(join(root, artifact.path), 'utf8');
    assert.equal(rendered, committed, `${artifact.path}: regenerate before recording`);
    fixture.artifacts[artifact.path] = sha256(rendered);
  }

  await mkdir(dirname(FIXTURE), { recursive: true });
  await writeFile(FIXTURE, `${JSON.stringify(fixture, null, 2)}\n`, 'utf8');
});

test('successor pins: 45 artifacts, 43 HTML pages, atlas, theme-preview and upcoming are expected-but-unrecorded', async () => {
  const { artifacts } = await context();
  const fixture = JSON.parse(await readFile(FIXTURE, 'utf8'));

  // KEPT literal: the one artifact milestone fact for this surface.
  assert.equal(artifacts.length, 45, 'the real artifact set at this milestone');
  const htmlArtifacts = artifacts.filter((artifact) => artifact.path.endsWith('.html'));
  assert.equal(htmlArtifacts.length, artifacts.length - 2, 'every artifact except the two JSON envelopes is an HTML page');

  const paths = new Set(artifacts.map((artifact) => artifact.path));
  assert.ok(paths.has('atlas.html'));
  assert.ok(paths.has('theme-preview.html'));
  assert.ok(paths.has('upcoming.html'));
  for (const path of Object.keys(fixture.artifacts)) assert.ok(paths.has(path), `${path} is not an expected artifact`);
  assert.equal(Object.keys(fixture.artifacts).length, 42, '4 root artifacts + 38 variants pages');
  assert.ok(!Object.prototype.hasOwnProperty.call(fixture.artifacts, 'atlas.html'));
  assert.ok(!Object.prototype.hasOwnProperty.call(fixture.artifacts, 'theme-preview.html'));
  assert.ok(!Object.prototype.hasOwnProperty.call(fixture.artifacts, 'upcoming.html'));
  assert.ok(Object.prototype.hasOwnProperty.call(fixture.artifacts, 'index.html'), 'index.html is recorded in full');
  assert.deepEqual(fixture.newArtifacts, ['theme-preview.html', 'upcoming.html', 'atlas.html']);
});

test('the 42 recorded artifacts are byte-identical to the recorded baseline', async () => {
  const { manifest, artifacts } = await context();
  const fixture = JSON.parse(await readFile(FIXTURE, 'utf8'));

  for (const [path, hash] of Object.entries(fixture.artifacts)) {
    const committed = await readFile(join(root, path));
    assert.equal(sha256(committed), hash, `${path} drifted from the recorded baseline`);
    const artifact = artifacts.find((candidate) => candidate.path === path);
    assert.ok(artifact, `${path} is an expected artifact`);
    const rendered = artifact.render(manifest);
    assert.equal(rendered, committed.toString('utf8'), `${path}: rendered bytes equal the committed file`);
  }
});

test('determinism: double render, shuffled key order and LF-only output', async () => {
  const { manifest, artifacts, componentsIndex, readmes, themeFile, referenceAssets } = await context();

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
  const shuffled = expectedArtifacts(manifest, componentsIndex, readmes, shuffledThemeFile, referenceAssets);
  assert.deepEqual(shuffled.map((artifact) => artifact.path), artifacts.map((artifact) => artifact.path));
  for (const artifact of shuffled) {
    assert.equal(artifact.render(manifest), baseline.get(artifact.path), `${artifact.path}: shuffled key order`);
  }

  // Reversed manifest array and reversed entry key order: expectedArtifacts
  // sorts by order, so the path list and every render must still be identical.
  const shuffledManifest = {
    ...manifest,
    mockups: [...manifest.mockups].reverse().map((entry) => Object.fromEntries(Object.entries(entry).reverse())),
  };
  const shuffledManifestArtifacts = expectedArtifacts(shuffledManifest, componentsIndex, readmes, themeFile, referenceAssets);
  assert.deepEqual(shuffledManifestArtifacts.map((artifact) => artifact.path), artifacts.map((artifact) => artifact.path));
  for (const artifact of shuffledManifestArtifacts) {
    assert.equal(artifact.render(shuffledManifest), baseline.get(artifact.path), `${artifact.path}: shuffled manifest key order`);
  }

  for (const [path, text] of baseline) assert.ok(!text.includes('\r'), `${path}: no carriage return`);
});

// Phase 46 retired the exception: index.html is hashed in full like every
// other artifact, so this test asserts the fixture carries its full hash and
// no exception block.
test('index.html is recorded like every other artifact (no exception)', async () => {
  const fixture = JSON.parse(await readFile(FIXTURE, 'utf8'));

  assert.ok(!('indexHtml' in fixture), 'the exception fixture block is retired');
  assert.equal(
    sha256(await readFile(join(root, 'index.html'))),
    fixture.artifacts['index.html'],
    'index.html matches its recorded full hash',
  );
});
