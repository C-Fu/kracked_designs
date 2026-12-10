import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  PUBLIC_SCHEMA_VERSION,
  COMPONENTS_SCHEMA_VERSION,
  CATALOGUE_SCHEMA_VERSION,
  BASE_URL,
  buildCatalogue,
  renderCatalogueJson,
} from './catalogue.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const realManifest = JSON.parse(readFileSync(join(root, 'mockups.json'), 'utf8'));
// Real-corpus count source (CATL-21): the committed components.json total,
// so no component-total literal is hard-coded in this suite.
const realComponents = JSON.parse(readFileSync(join(root, 'components.json'), 'utf8'));
const realComponentCount = realComponents.counts.components;
// The committed catalogue.json is the frozen expected envelope for the real
// corpus - the same artifact-pin source as components.json above.
const realCatalogue = JSON.parse(readFileSync(join(root, 'catalogue.json'), 'utf8'));

/** Minimal valid entry, overridable per test (full manifest shape incl. page variant). */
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
  return { schemaVersion: 1, mockups: entries };
}

function collectKeys(value, into = []) {
  if (Array.isArray(value)) {
    for (const item of value) collectKeys(item, into);
  } else if (value !== null && typeof value === 'object') {
    for (const [key, v] of Object.entries(value)) {
      into.push(key);
      collectKeys(v, into);
    }
  }
  return into;
}

const ENTRY_KEYS = [
  'id', 'folder', 'title', 'subtitle', 'density', 'tags', 'palette',
  'prompt', 'prompt_reconstructed', 'status', 'url', 'previewUrl',
  'readme', 'themePage', 'pages',
];
const PAGE_KEYS = ['path', 'label', 'variant', 'default', 'url', 'previewUrl'];

test('envelope shape, values and key order (D-01..D-04, D-14)', () => {
  const out = buildCatalogue(realManifest, realComponentCount);
  assert.deepEqual(Object.keys(out), ['schemaVersion', 'baseUrl', 'counts', 'componentsUrl', 'entries']);
  assert.equal(PUBLIC_SCHEMA_VERSION, '1.0');
  assert.equal(COMPONENTS_SCHEMA_VERSION, '1.0');
  assert.equal(PUBLIC_SCHEMA_VERSION, COMPONENTS_SCHEMA_VERSION);
  assert.equal(CATALOGUE_SCHEMA_VERSION, '1.1');
  assert.equal(out.schemaVersion, '1.1');
  assert.equal(out.schemaVersion, CATALOGUE_SCHEMA_VERSION);
  assert.equal(typeof out.schemaVersion, 'string');
  assert.equal(BASE_URL, 'https://c-fu.github.io/kracked_designs/');
  assert.equal(out.baseUrl, BASE_URL);
  assert.equal(out.componentsUrl, 'components.json');
  assert.deepEqual(Object.keys(out.counts), ['entries', 'live', 'seeds', 'pages', 'componentCount']);
});

test('counts on the real manifest and for a synthetic draft (D-02, A1)', () => {
  const out = buildCatalogue(realManifest, realComponentCount);
  // Compare against the committed artifact, never a re-encoding of the
  // definitions under test: a mirrored expression (e.g. "catalogue-visible"
  // instead of status === 'live') would be a tautology that can only fail
  // spuriously on a draft. The synthetic draft below is the behavioural pin.
  assert.deepEqual(out.counts, realCatalogue.counts);

  const withDraft = buildCatalogue(manifestWith(
    entry({ id: 'live_ui', folder: 'live_ui', order: 1 }),
    entry({
      id: 'draft_ui',
      folder: 'draft_ui',
      order: 2,
      status: 'draft',
      pages: [
        { path: 'index.html', label: 'Main', variant: 'default', default: true },
        { path: 'alt.html', label: 'Alt', variant: 'alt', default: false },
      ],
    }),
  ), 7);
  // A draft increments entries and pages only; live + seeds < entries by design.
  // The injected componentCount (7) is corpus-derived and independent of the
  // manifest shape, so adjacency/draft entries never shift it.
  assert.deepEqual(withDraft.counts, { entries: 2, live: 1, seeds: 0, pages: 3, componentCount: 7 });
  assert.notEqual(withDraft.counts.live + withDraft.counts.seeds, withDraft.counts.entries);
});

test('the promoted abstract theme is a live entry with real URLs (D-05, D-09)', () => {
  const out = buildCatalogue(realManifest, realComponentCount);
  const entry = out.entries.find((e) => e.id === 'abstract_brutalist_ui');
  assert.ok(entry, 'promoted entry present');
  assert.equal(entry.status, 'live');
  assert.deepEqual(entry.pages.map((p) => p.path), ['index.html']);
  assert.equal(entry.url, 'abstract_brutalist_ui/index.html');
  assert.equal(entry.previewUrl, 'index.html#/abstract_brutalist_ui/index.html');
  assert.equal(entry.readme, 'abstract_brutalist_ui/README.md');
  assert.equal(entry.themePage, 'abstract_brutalist_ui/variants.html');
  for (const key of ['url', 'previewUrl', 'readme', 'themePage']) {
    assert.ok(Object.keys(entry).includes(key), `${key} key present`);
    assert.notEqual(entry[key], null);
  }
});

test('no internal note, order or references keys anywhere (D-05)', () => {
  const out = buildCatalogue(realManifest, realComponentCount);
  const keys = collectKeys(out);
  for (const banned of ['note', 'order', 'references']) {
    assert.ok(!keys.includes(banned), `no "${banned}" key at any depth`);
  }
  const rendered = renderCatalogueJson(realManifest, realComponentCount);
  assert.ok(!rendered.includes('"note":'), 'rendered JSON has no note key');
  // Meaningful check: the source manifest really carries internal fields.
  assert.ok(realManifest.mockups.some((e) => 'note' in e), 'real manifest has note fields to drop');
});

test('all entry URLs are repo-relative; previewUrl uses the exact D-08 form', () => {
  const out = buildCatalogue(realManifest, realComponentCount);
  for (const e of out.entries) {
    if (e.status === 'seed') continue;
    const def = e.pages.find((p) => p.default);
    assert.ok(def, `${e.id} has a default page`);
    for (const value of [e.url, e.previewUrl, e.readme, e.themePage]) {
      assert.equal(typeof value, 'string', `${e.id} link is a string`);
      assert.ok(!value.startsWith('/'), `${value} has no leading slash`);
      assert.ok(!value.includes('\\'), `${value} has no backslash`);
      assert.ok(!value.includes('://'), `${value} is not absolute`);
    }
    assert.equal(e.url, `${e.folder}/${def.path}`);
    assert.equal(e.previewUrl, `index.html#/${e.folder}/${def.path}`);
    assert.equal(e.readme, `${e.folder}/README.md`);
    assert.equal(e.themePage, `${e.folder}/variants.html`);
    for (const p of e.pages) {
      assert.equal(p.url, `${e.folder}/${p.path}`);
      assert.equal(p.previewUrl, `index.html#/${e.folder}/${p.path}`);
    }
  }
  const gundam = out.entries.find((e) => e.id === 'gundam_ui');
  assert.equal(gundam.previewUrl, 'index.html#/gundam_ui/index.html');
  const rendered = renderCatalogueJson(realManifest, realComponentCount);
  assert.equal(rendered.split('://').length - 1, 1, 'exactly one absolute URL (baseUrl)');
});

test('entry and page key order on real data; variant survives (D-05, D-06)', () => {
  const out = buildCatalogue(realManifest, realComponentCount);
  for (const e of out.entries) {
    assert.deepEqual(Object.keys(e), ENTRY_KEYS, `${e.id} entry key order`);
    for (const p of e.pages) {
      assert.deepEqual(Object.keys(p), PAGE_KEYS, `${e.id}/${p.path} page key order`);
      assert.equal(typeof p.variant, 'string');
    }
  }
  const wipeout = out.entries.find((e) => e.id === 'wipeout_ui');
  assert.ok(wipeout.pages.length > 1, 'wipeout_ui is multi-page');
  assert.ok(wipeout.pages.every((p) => typeof p.variant === 'string' && p.variant.length > 0));
});

test('ordering: manifest order for entries, default-first for pages (D-15)', () => {
  const out = buildCatalogue(realManifest, realComponentCount);
  const expectedIds = [...realManifest.mockups]
    .sort((a, b) => a.order - b.order)
    .map((e) => e.id);
  assert.deepEqual(out.entries.map((e) => e.id), expectedIds);

  const shuffled = buildCatalogue(manifestWith(entry({
    pages: [
      { path: 'alt-a.html', label: 'Alt A', variant: 'alt', default: false },
      { path: 'index.html', label: 'Main', variant: 'default', default: true },
      { path: 'alt-b.html', label: 'Alt B', variant: 'alt', default: false },
    ],
  })), 0);
  const built = shuffled.entries[0];
  assert.deepEqual(built.pages.map((p) => p.path), ['index.html', 'alt-a.html', 'alt-b.html']);
  assert.equal(built.url, 'demo_ui/index.html');
  assert.equal(built.previewUrl, 'index.html#/demo_ui/index.html');
});

test('adjacency and empty edges (seed between lives; empty manifest)', () => {
  const out = buildCatalogue(manifestWith(
    entry({ id: 'one_ui', folder: 'one_ui', order: 1 }),
    entry({ id: 'seed_ui', folder: 'seed_ui', order: 2, status: 'seed', pages: [], note: 'internal' }),
    entry({ id: 'three_ui', folder: 'three_ui', order: 3 }),
  ), 0);
  assert.deepEqual(out.entries.map((e) => e.id), ['one_ui', 'seed_ui', 'three_ui']);
  for (const id of ['one_ui', 'three_ui']) {
    const live = out.entries.find((e) => e.id === id);
    assert.equal(live.url, `${id}/index.html`);
    assert.equal(live.previewUrl, `index.html#/${id}/index.html`);
    assert.equal(live.readme, `${id}/README.md`);
    assert.equal(live.themePage, `${id}/variants.html`);
  }

  const empty = buildCatalogue({ schemaVersion: 1, mockups: [] }, 0);
  assert.deepEqual(empty.entries, []);
  assert.deepEqual(empty.counts, { entries: 0, live: 0, seeds: 0, pages: 0, componentCount: 0 });
  assert.ok('componentCount' in empty.counts, 'componentCount key present on an empty corpus (D-05)');
});

test('serialisation is deterministic, LF-only and timestamp-free (D-14, A4, A5)', () => {
  const first = renderCatalogueJson(realManifest, realComponentCount);
  const second = renderCatalogueJson(realManifest, realComponentCount);
  assert.equal(first, second);
  assert.ok(first.endsWith('\n') && !first.endsWith('\n\n'), 'exactly one trailing LF');
  assert.ok(!first.includes('\r'), 'no CR byte');
  assert.deepEqual(JSON.parse(first), buildCatalogue(realManifest, realComponentCount));

  const keyRe = /date|time|generatedat|timestamp/i;
  for (const key of collectKeys(buildCatalogue(realManifest, realComponentCount))) {
    assert.ok(!keyRe.test(key), `key "${key}" is not timestamp-like`);
  }

  const orderBefore = realManifest.mockups.map((e) => e.id);
  buildCatalogue(realManifest, realComponentCount);
  assert.deepEqual(realManifest.mockups.map((e) => e.id), orderBefore, 'input manifest order unmutated');
});

test('fail-fast: missing or invalid componentCount throws TypeError (D-03)', () => {
  const badCounts = [undefined, null, -1, 1.5, '203'];
  for (const bad of badCounts) {
    assert.throws(
      () => buildCatalogue(realManifest, bad),
      { name: 'TypeError', message: /componentCount/ },
      `buildCatalogue rejects ${String(bad)}`,
    );
    assert.throws(
      () => renderCatalogueJson(realManifest, bad),
      { name: 'TypeError', message: /componentCount/ },
      `renderCatalogueJson rejects ${String(bad)}`,
    );
  }
  // Missing argument entirely (the JSON.stringify-silent-drop trap, P10).
  assert.throws(() => buildCatalogue(realManifest), { name: 'TypeError', message: /componentCount/ });
  assert.throws(() => renderCatalogueJson(realManifest), { name: 'TypeError', message: /componentCount/ });
});

test('cross-artifact equality: committed catalogue count pins the components index (CATL-21)', () => {
  const catalogue = JSON.parse(readFileSync(join(root, 'catalogue.json'), 'utf8'));
  const components = JSON.parse(readFileSync(join(root, 'components.json'), 'utf8'));
  assert.equal(catalogue.schemaVersion, '1.1');
  assert.equal(components.schemaVersion, '1.0');
  assert.equal(catalogue.counts.componentCount, components.counts.components);
  assert.equal(
    components.counts.components,
    components.counts.matched + components.counts.readmeOnly + components.counts.htmlOnly + components.counts.ambiguous,
  );
  const countsKeys = Object.keys(catalogue.counts);
  assert.equal(countsKeys[countsKeys.length - 1], 'componentCount');
});
