import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { existsSync, readFileSync as readSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  slugifyComponentName,
  parseReadmeComponents,
  parseHtmlHooks,
  buildComponentIndex,
  loadComponentCorpus,
  renderComponentsJson,
  renderComponentsHtml,
  COMPONENTS_CSS,
  COMPONENTS_FILTER_JS,
  FILTER_QUERY_MAX,
  serialiseFilterSearch,
  parseFilterSearch,
} from './components.mjs';
import { expectedArtifacts, ROOT_GENERATED_NAMES } from './artifacts.mjs';
import { loadManifest } from './manifest.mjs';
import { liveThemeFolders } from './themes.mjs';
import { collectFindings } from './validate.mjs';
import { GENERATED_MARK } from './render.mjs';
import { READER_CORE_JS, READER_CORE_JS_MERGED, README_ROUTE_JS, inlineScript } from './reader.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

const temps = [];
after(async () => {
  for (const t of temps) await rm(t, { recursive: true, force: true });
});

/** Minimal valid entry (full manifest shape), overridable. */
function entry(overrides = {}) {
  return {
    id: 'demo_ui',
    folder: 'demo_ui',
    title: 'Demo Theme',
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

const manifestOf = (...mockups) => ({ schemaVersion: 1, mockups });
const recordByKey = (index, key) => index.components.find((c) => c.key === key);
const countOf = (haystack, needle) => haystack.split(needle).length - 1;

/** One two-space-indented function body from an inline script string. */
function functionBlock(source, name) {
  const start = source.indexOf(`function ${name}(`);
  assert.ok(start >= 0, `${name} exists`);
  const end = source.indexOf('\n  }', start);
  assert.ok(end >= 0, `${name} closes at the two-space indent`);
  return source.slice(start, end + 4);
}

/**
 * Phase 26 pins (successor of the Phase 11 "no history use" pin): the filter
 * owns exactly one popstate listener, never hashchange, and every history
 * call lives inside the try/catch-guarded writeUrl helper.
 */
function assertFilterUrlPins(script) {
  assert.ok(!/localStorage|sessionStorage/.test(script), 'no storage');
  assert.ok(!/location\.(hash|search|href)\s*=/.test(script), 'no navigation writes');
  assert.ok(!/location\.reload/.test(script), 'no reload');
  const writeUrl = functionBlock(script, 'writeUrl');
  assert.ok(!/history\./.test(script.replace(writeUrl, '')), 'all history use lives in writeUrl');
  assert.ok(writeUrl.includes('Object.assign({}, history.state'), 'writer merges history.state');
  assert.ok(writeUrl.includes('{ kdFilter: currentState() }'), 'writer namespaces its key');
  assert.ok(writeUrl.includes('if (canonical === location.search) return;'), 'duplicate URLs never push');
  assert.ok(writeUrl.includes('history.pushState('), 'writer pushes');
  assert.ok(writeUrl.includes('history.replaceState('), 'writer replaces');
  assert.ok(writeUrl.includes('try {') && writeUrl.includes('} catch'), 'writer is guarded');
  assert.ok(functionBlock(script, 'commitUrl').includes('clearTimeout(urlTimer)'), 'immediate commits cancel the text timer');
  assert.equal(countOf(script, 'addEventListener("popstate"'), 1, 'exactly one filter popstate');
  assert.equal(countOf(script, 'hashchange'), 0, 'zero hashchange listeners');
  const popAt = script.indexOf('window.addEventListener("popstate"');
  assert.ok(popAt >= 0, 'popstate is registered on window');
  const popBlock = script.slice(popAt, script.indexOf('\n  });', popAt) + 5);
  assert.ok(!/pushState|replaceState/.test(popBlock), 'never writes during popstate');
  assert.ok(popBlock.includes('clearTimeout(urlTimer)'), 'popstate cancels the pending text timer');
  assert.ok(popBlock.includes('restore(true)'), 'popstate re-applies from the URL');
  assert.ok(functionBlock(script, 'scheduleUrl').includes('}, 250);'), 'text debounce is 250 ms');
}

const unescapeAttr = (s) =>
  String(s)
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&gt;/g, '>')
    .replace(/&lt;/g, '<')
    .replace(/&amp;/g, '&');

const TABLE_HEADER = '| ID | Component | What it is |\n| :--- | :--- | :--- |\n';

test('table format: verbatim tokens, trimmed names, pipes-in-description kept to the last pipe (D-12)', () => {
  const text =
    TABLE_HEADER +
    '| `CMP-01` | **Studio Header Bar** | First description. |\n' +
    '| `CMP-02` | **Holo Flip Phone (UI-01)** | Second |, ||, ||| pipes inside. |\n' +
    '| CMP-03 | **Operator Deployment [PARAM 01]** | Third description. |\n';
  const parsed = parseReadmeComponents(text);
  assert.equal(parsed.candidateCount, 3);
  assert.deepEqual(parsed.failures, []);
  assert.deepEqual(
    parsed.entries.map((e) => [e.token, e.name, e.description, e.format]),
    [
      ['CMP-01', 'Studio Header Bar', 'First description.', 'table'],
      ['CMP-02', 'Holo Flip Phone (UI-01)', 'Second |, ||, ||| pipes inside.', 'table'],
      ['CMP-03', 'Operator Deployment [PARAM 01]', 'Third description.', 'table'],
    ],
  );
});

test('table format: a CMP token only in the third cell is a prose trap, not a candidate (Pitfall 2)', () => {
  const text =
    TABLE_HEADER +
    '| **Not A Component** | Some prose | Mentions `CMP-01` and `CMP-99` here. |\n';
  const parsed = parseReadmeComponents(text);
  assert.equal(parsed.candidateCount, 0);
  assert.deepEqual(parsed.entries, []);
  assert.deepEqual(parsed.failures, []);
});

test('numbered-list format: tokens, parenthetical names, slug-only fallback, bullet-joined descriptions (D-12)', () => {
  const text = [
    '1. **`CMP-01 // TOP_NAV_BAR` (Household Header & Search)**',
    '   - Bullet one.',
    '   - Bullet two.',
    '',
    '2. **`CMP-02 // KPI_STRIP` (Live Readouts)**',
    '   - Only bullet.',
    '',
    '3. **`CMP-03 // PLAIN_SLUG`**',
    '   - Slug-only name bullet.',
    '',
  ].join('\n');
  const parsed = parseReadmeComponents(text);
  assert.equal(parsed.candidateCount, 3);
  assert.deepEqual(parsed.failures, []);
  assert.deepEqual(
    parsed.entries.map((e) => [e.token, e.name, e.description, e.format]),
    [
      ['CMP-01', 'Household Header & Search', 'Bullet one. Bullet two.', 'list'],
      ['CMP-02', 'Live Readouts', 'Only bullet.', 'list'],
      ['CMP-03', 'PLAIN_SLUG', 'Slug-only name bullet.', 'list'],
    ],
  );
});

test('numbered-list format: a prose CMP strip without a list marker is not a candidate (Pitfall 2)', () => {
  const parsed = parseReadmeComponents(
    'Every section is announced by a strip like `CMP-04 // ITEM_SPEC_CARD_GRID`.\n',
  );
  assert.equal(parsed.candidateCount, 0);
  assert.deepEqual(parsed.entries, []);
});

test('candidates that fail their format regex land in failures with 1-based line numbers (D-11)', () => {
  const text = [
    '# Demo',
    '',
    '| `CMP-05` | Plain Name Without Bold | Missing bold name. |',
    '',
    '1. **`CMP-06 // BROKEN` (Broken Name)',
  ].join('\n');
  const parsed = parseReadmeComponents(text);
  assert.equal(parsed.candidateCount, 2);
  assert.deepEqual(parsed.entries, []);
  assert.deepEqual(parsed.failures, [
    { line: 3, text: '| `CMP-05` | Plain Name Without Bold | Missing bold name. |' },
    { line: 5, text: '1. **`CMP-06 // BROKEN` (Broken Name)' },
  ]);
});

test('slugify: exact frozen table including parenthetical stripping (A1)', () => {
  assert.equal(slugifyComponentName('Studio Header Bar'), 'studio-header-bar');
  assert.equal(slugifyComponentName('CRT Sleep Cycles Monitor (UI-03)'), 'crt-sleep-cycles-monitor');
  assert.equal(slugifyComponentName('Horizontal Dock (VAR 01)'), 'horizontal-dock');
  assert.equal(slugifyComponentName('Sensor Card Grid (.sensor-card)'), 'sensor-card-grid');
  assert.equal(slugifyComponentName('Manga Card & Neon Sticker'), 'manga-card-neon-sticker');
  assert.equal(slugifyComponentName('  Spaced   Out  '), 'spaced-out');
  assert.equal(slugifyComponentName('--Already--Slugs--'), 'already-slugs');
  assert.equal(slugifyComponentName(''), '');
});

test('hook parsing: anchored attribute regex excludes decoys, selectors, and prose (Pitfalls 3-4)', () => {
  const html = [
    '<div data-component="CMP-01 // X"></div>',
    "<div data-ui-component='some-slug'></div>",
    '<div data-component-id="UI-01"></div>',
    '<div data-component-role="banner"></div>',
    '<style>[data-ui-component]{color:red}</style>',
    '<p>data-component prose mentioning hooks</p>',
    '<div data-component="COMP-02: Y"></div>',
  ].join('\n');
  assert.deepEqual(parseHtmlHooks(html), ['CMP-01 // X', 'some-slug', 'COMP-02: Y']);
});

function demoIndex({ readme = null, pages = {} } = {}) {
  const manifest = manifestOf(
    entry({
      pages: [
        { path: 'index.html', label: 'Main', variant: 'default', default: true },
        { path: 'full.html', label: 'Full', variant: 'alt', default: false },
      ],
    }),
  );
  const corpus = {
    readmeTexts: { demo_ui: readme },
    pageTexts: {
      'demo_ui/index.html': pages.index ?? null,
      'demo_ui/full.html': pages.full ?? null,
    },
  };
  return buildComponentIndex(manifest, corpus);
}

test('join (a): CMP token match is case-insensitive, hook value verbatim (D-04)', () => {
  const index = demoIndex({
    readme: TABLE_HEADER + '| `CMP-02` | **Beta Widget** | Beta desc. |\n',
    pages: { index: '<div data-component="cmp-02 // ANYTHING"></div>\n' },
  });
  const record = recordByKey(index, 'demo_ui#CMP-02');
  assert.equal(record.status, 'matched');
  assert.equal(record.rawIds.html, 'cmp-02 // ANYTHING');
  assert.equal(record.rawIds.readme, 'CMP-02');
});

test('join (b): slug match with the parenthetical stripped (D-04, A1)', () => {
  const index = demoIndex({
    readme: TABLE_HEADER + '| `CMP-04` | **CRT Sleep Cycles Monitor (UI-03)** | CRT desc. |\n',
    pages: { index: '<div data-ui-component="crt-sleep-cycles-monitor"></div>\n' },
  });
  const record = recordByKey(index, 'demo_ui#CMP-04');
  assert.equal(record.status, 'matched');
  assert.equal(record.name, 'CRT Sleep Cycles Monitor (UI-03)');
});

test('join (c): COMP- hooks never token-match CMP- entries (D-04 refusal)', () => {
  const index = demoIndex({
    readme: TABLE_HEADER + '| `CMP-02` | **Beta Widget** | Beta desc. |\n',
    pages: { index: '<div data-component="COMP-02: Y"></div>\n' },
  });
  const comp = recordByKey(index, 'demo_ui#COMP-02');
  assert.equal(comp.status, 'html-only');
  assert.equal(comp.sourceId, 'COMP-02');
  assert.equal(comp.rawIds.html, 'COMP-02: Y');
  assert.equal(comp.rawIds.readme, null);
  assert.equal(comp.name, null);
  assert.equal(recordByKey(index, 'demo_ui#CMP-02').status, 'readme-only');
});

test('join (d): near-miss slugs stay separate records (adjacency)', () => {
  const index = demoIndex({
    readme: TABLE_HEADER + '| `CMP-03` | **Environment Controls (UI-02)** | Env desc. |\n',
    pages: { index: '<div data-ui-component="environment-controls-panel"></div>\n' },
  });
  assert.equal(recordByKey(index, 'demo_ui#CMP-03').status, 'readme-only');
  const hook = recordByKey(index, 'demo_ui#environment-controls-panel');
  assert.equal(hook.status, 'html-only');
  assert.equal(index.counts.matched, 0);
});

test('join (e): numeric UI annotations are irrelevant to the slug path (offset refusal)', () => {
  const index = demoIndex({
    readme: TABLE_HEADER + '| `CMP-03` | **Environment Controls (UI-02)** | Env desc. |\n',
    pages: {
      index:
        '<div data-component-id="UI-06"></div><div data-ui-component="environment-controls"></div>\n',
    },
  });
  assert.equal(index.counts.htmlHooks, 1);
  assert.equal(recordByKey(index, 'demo_ui#CMP-03').status, 'matched');
});

test('ambiguity (a): token path and slug path pointing at different entries (D-05)', () => {
  const index = demoIndex({
    readme:
      TABLE_HEADER +
      '| `CMP-01` | **Alpha Widget** | Alpha desc. |\n' +
      '| `CMP-03` | **Beta Widget** | Beta desc. |\n',
    pages: { index: '<div data-component="CMP-01 // beta-widget"></div>\n' },
  });
  assert.equal(index.components.length, 1);
  const record = index.components[0];
  assert.equal(record.status, 'ambiguous');
  assert.equal(record.key, 'demo_ui#CMP-01');
  assert.equal(record.rawIds.readme, 'CMP-01');
  assert.equal(record.rawIds.html, 'CMP-01 // beta-widget');
  assert.equal(record.name, 'Alpha Widget');
  assert.deepEqual(index.counts, {
    themes: 1,
    components: 1,
    readmeEntries: 2,
    htmlHooks: 1,
    matched: 0,
    readmeOnly: 0,
    htmlOnly: 0,
    ambiguous: 1,
  });
});

test('ambiguity (b): one slug matching 2+ README names (D-05)', () => {
  const index = demoIndex({
    readme:
      TABLE_HEADER +
      '| `CMP-01` | **Foo Bar** | First. |\n' +
      '| `CMP-02` | **Foo-Bar** | Second. |\n',
    pages: { index: '<div data-ui-component="foo-bar"></div>\n' },
  });
  assert.equal(index.components.length, 1);
  const record = index.components[0];
  assert.equal(record.status, 'ambiguous');
  assert.equal(record.rawIds.readme, 'CMP-01');
  assert.equal(record.rawIds.html, 'foo-bar');
  assert.equal(record.name, 'Foo Bar');
});

test('dedupe: identical hooks on two pages collapse to one record with both sources (D-06)', () => {
  const index = demoIndex({
    readme: TABLE_HEADER + '| `CMP-04` | **CRT Sleep Cycles Monitor (UI-03)** | CRT desc. |\n',
    pages: {
      index: '<div data-ui-component="crt-sleep-cycles-monitor"></div>\n',
      full: '<span data-ui-component="crt-sleep-cycles-monitor"></span>\n',
    },
  });
  assert.equal(index.components.length, 1);
  const record = index.components[0];
  assert.equal(record.status, 'matched');
  assert.deepEqual(
    record.sources.map((s) => s.file),
    ['demo_ui/README.md', 'demo_ui/index.html', 'demo_ui/full.html'],
  );
});

test('ordering: CMP-2 before CMP-10 numerically, slug-keyed records after the token group (D-10)', () => {
  const numeric = demoIndex({
    readme:
      TABLE_HEADER +
      '| `CMP-10` | **Ten Widget** | Ten. |\n' +
      '| `CMP-2` | **Two Widget** | Two. |\n',
  });
  assert.deepEqual(
    numeric.components.map((c) => c.sourceId),
    ['CMP-2', 'CMP-10'],
  );

  const mixed = demoIndex({
    readme: TABLE_HEADER + '| `CMP-01` | **Alpha Widget** | Alpha. |\n',
    pages: {
      index:
        '<div data-ui-component="zeta-slug"></div><div data-ui-component="alpha-slug"></div>\n',
    },
  });
  assert.deepEqual(
    mixed.components.map((c) => c.sourceId),
    ['CMP-01', 'alpha-slug', 'zeta-slug'],
  );
});

test('duplicate normalized README tokens: parser returns both, builder keeps the first (A6)', () => {
  const readme =
    TABLE_HEADER +
    '| `CMP-01` | **First Widget** | First. |\n' +
    '| `cmp-01` | **Second Widget** | Second. |\n';
  const parsed = parseReadmeComponents(readme);
  assert.equal(parsed.entries.length, 2);
  const index = demoIndex({ readme });
  assert.equal(index.counts.readmeEntries, 1);
  assert.equal(index.components.length, 1);
  assert.equal(index.components[0].name, 'First Widget');
  assert.equal(index.components[0].rawIds.readme, 'CMP-01');
});

test('seed: zero coverage row, no records, no parsed rows even with corpus texts present (D-09)', () => {
  const manifest = manifestOf(
    entry(),
    entry({ id: 'seed_ui', folder: 'seed_ui', title: 'Seed Theme', status: 'seed', pages: [], order: 2 }),
  );
  const corpus = {
    readmeTexts: {
      demo_ui: TABLE_HEADER + '| `CMP-01` | **Alpha Widget** | Alpha. |\n',
      seed_ui: TABLE_HEADER + '| `CMP-01` | **Seed Widget** | Seed. |\n',
    },
    pageTexts: {
      'demo_ui/index.html': null,
      'seed_ui/index.html': '<div data-component="CMP-01 // SEED"></div>\n',
    },
  };
  const index = buildComponentIndex(manifest, corpus);
  assert.deepEqual(index.coverage.themes.seed_ui, {
    readmeEntries: 0,
    htmlHooks: 0,
    matched: 0,
    readmeOnly: 0,
    htmlOnly: 0,
    ambiguous: 0,
  });
  assert.ok(index.components.every((c) => c.folder === 'demo_ui'));
  assert.ok(index.coverage.cmpLessThemes.includes('seed_ui'));
  assert.equal(index.readmePresent.seed_ui, false);
});

test('envelope shape: exact top-level key order and counts arithmetic (D-01)', () => {
  const index = demoIndex({
    readme:
      TABLE_HEADER +
      '| `CMP-01` | **Alpha Widget** | Alpha. |\n' +
      '| `CMP-02` | **Beta Widget** | Beta. |\n',
    pages: {
      index: '<div data-component="CMP-01 // ALPHA"></div><div data-ui-component="loose-slug"></div>\n',
    },
  });
  const parsed = JSON.parse(renderComponentsJson(index));
  assert.deepEqual(Object.keys(parsed), ['schemaVersion', 'baseUrl', 'counts', 'coverage', 'components']);
  assert.equal(parsed.schemaVersion, '1.0');
  assert.equal(parsed.baseUrl, 'https://c-fu.github.io/kracked_designs/');
  const { counts, coverage } = parsed;
  assert.equal(
    counts.components,
    counts.matched + counts.readmeOnly + counts.htmlOnly + counts.ambiguous,
  );
  const perTheme = Object.values(coverage.themes);
  for (const key of ['matched', 'readmeOnly', 'htmlOnly', 'ambiguous', 'readmeEntries', 'htmlHooks']) {
    assert.equal(
      perTheme.reduce((n, t) => n + t[key], 0),
      counts[key],
      `theme sums match counts for ${key}`,
    );
  }
});

test('real corpus: frozen envelope counts, coverage lists, and spot-checked records (CATL-12)', async () => {
  const manifest = await loadManifest(root);
  const corpus = await loadComponentCorpus(root, manifest);
  const index = buildComponentIndex(manifest, corpus);

  assert.deepEqual(index.counts, {
    themes: 48, // KEEP: one milestone fact - 48 live folders after the 261213-g5r ten-theme batch
    components: 501, // the one literal component milestone fact
    readmeEntries: 491,
    htmlHooks: 278,
    matched: 268,
    readmeOnly: 223,
    htmlOnly: 10,
    ambiguous: 0,
  });
  assert.deepEqual(index.coverage.cmpLessThemes, []);
  assert.equal(index.coverage.unmatchedHooks.length, 10);
  assert.ok(index.coverage.unmatchedHooks.includes('yumeroom_ui#bedroom-header-bar'));
  assert.ok(index.coverage.unmatchedHooks.includes('wipeout_ui#COMP-07'));
  assert.deepEqual(index.coverage.themes.abstract_brutalist_ui, {
    readmeEntries: 7,
    htmlHooks: 7,
    matched: 7,
    readmeOnly: 0,
    htmlOnly: 0,
    ambiguous: 0,
  });

  const gundamReadme = parseReadmeComponents(
    readSync(join(root, 'gundam_ui', 'README.md'), 'utf8'),
  );
  const gundam01 = recordByKey(index, 'gundam_ui#CMP-01');
  assert.deepEqual(
    {
      key: gundam01.key,
      folder: gundam01.folder,
      sourceId: gundam01.sourceId,
      rawIds: gundam01.rawIds,
      status: gundam01.status,
    },
    {
      key: 'gundam_ui#CMP-01',
      folder: 'gundam_ui',
      sourceId: 'CMP-01',
      rawIds: { readme: 'CMP-01', html: 'CMP-01 // TOP_NAV_BAR' },
      status: 'matched',
    },
  );
  assert.equal(gundam01.name, gundamReadme.entries[0].name);
  assert.equal(gundam01.description, gundamReadme.entries[0].description);
  assert.equal(
    index.components.filter((c) => c.folder === 'gundam_ui' && c.status === 'matched').length,
    7,
  );

  const yumeroom04 = recordByKey(index, 'yumeroom_ui#CMP-04');
  assert.equal(yumeroom04.status, 'matched');
  assert.deepEqual(
    yumeroom04.sources.map((s) => s.file),
    ['yumeroom_ui/README.md', 'yumeroom_ui/index.html', 'yumeroom_ui/full-mockup.html'],
  );
  assert.equal(
    index.components.filter((c) => c.folder === 'yumeroom_ui' && c.status === 'matched').length,
    4,
  );
  assert.equal(
    index.components.filter((c) => c.folder === 'yumeroom_ui' && c.status === 'html-only').length,
    3,
  );
  assert.equal(
    index.components.filter((c) => c.folder === 'wipeout_ui' && c.status === 'html-only').length,
    7,
  );

  const keys = index.components.map((c) => c.key);
  assert.equal(new Set(keys).size, keys.length);
  for (const record of index.components) {
    assert.equal(record.key, `${record.folder}#${record.sourceId}`);
    for (const source of record.sources) {
      assert.ok(existsSync(join(root, source.file)), `${source.file} exists`);
    }
  }
});

function sectionSlice(html, folder) {
  const start = html.indexOf(`<section id="${folder}"`);
  assert.ok(start >= 0, `section for ${folder} exists`);
  const next = html.indexOf('<section id="', start + 1);
  return html.slice(start, next === -1 ? undefined : next);
}

test('renderer contract on the real index: structure, badges, links, CSS locks (D-07, P13 successor)', async () => {
  const manifest = await loadManifest(root);
  const corpus = await loadComponentCorpus(root, manifest);
  const index = buildComponentIndex(manifest, corpus);
  const readmes = {};
  for (const theme of manifest.mockups) {
    if (theme.status === 'seed') continue;
    try {
      readmes[theme.folder] = readSync(join(root, theme.folder, 'README.md'), 'utf8');
    } catch {
      readmes[theme.folder] = null;
    }
  }
  const html = renderComponentsHtml(index, readmes);
  /** Everything before the inert template store - the page chrome. */
  const chromeOf = (doc) => doc.slice(0, doc.indexOf('<template data-readme='));
  const chrome = chromeOf(html);
  assert.ok(chrome.length > 0 && chrome.length < html.length, 'template store exists and splits the document');
  const store = html.slice(chrome.length);

  assert.equal(countOf(chrome, '<h1>'), 1);
  const sectionIds = [...html.matchAll(/<section id="([^"]+)"/g)].map((m) => m[1]);
  const manifestOrder = [...manifest.mockups]
    .sort((a, b) => a.order - b.order)
    .map((e) => e.folder);
  assert.deepEqual(sectionIds, manifestOrder);
  assert.ok(html.includes(`<!-- ${GENERATED_MARK} from the theme READMEs and mockup hooks.`));

  const abstractTitle = manifest.mockups.find((e) => e.folder === 'abstract_brutalist_ui').title;
  const abstractSection = sectionSlice(html, 'abstract_brutalist_ui');
  assert.ok(
    !abstractSection.includes(`No components are indexed for ${abstractTitle}`),
    'the promoted theme renders records, not the empty-state line',
  );
  assert.ok(abstractSection.includes('7 README entries · 7 HTML hooks · 7 matched'), 'promoted coverage line');
  assert.ok(chrome.includes('abstract_brutalist_ui/README.md'), 'promoted theme has a README link');

  assert.equal(countOf(sectionSlice(html, 'wipeout_ui'), '>html-only</span>'), 7);

  const statusCounts = {
    matched: index.counts.matched,
    'readme-only': index.counts.readmeOnly,
    'html-only': index.counts.htmlOnly,
    ambiguous: index.counts.ambiguous,
  };
  for (const [status, expected] of Object.entries(statusCounts)) {
    assert.equal(countOf(chrome, `>${status}</span>`), expected, `badge count for ${status}`);
  }

  const scriptTags = [...html.matchAll(/<script\b[^>]*>/gi)].map((m) => m[0]);
  assert.equal(scriptTags.length, 2, 'exactly two scripts');
  for (const tag of scriptTags) {
    assert.ok(!/\ssrc=/i.test(tag), 'script has no src');
    assert.ok(!/type="module"/i.test(tag), 'script is classic');
  }
  const lastSectionEnd = html.lastIndexOf('</section>');
  const scriptStart = html.search(/<script\b/i);
  assert.ok(scriptStart > lastSectionEnd, 'scripts start after the last section');
  assert.ok(html.indexOf('</script>') < html.indexOf('</body>'), 'scripts end before </body>');
  const scriptBodies = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  assert.equal(scriptBodies.length, 2);
  const readerBody = [READER_CORE_JS_MERGED, README_ROUTE_JS].join('\n');
  assert.equal(scriptBodies[0].trim(), readerBody.trim());
  assert.ok(scriptBodies[0].includes(READER_CORE_JS_MERGED));
  assert.ok(scriptBodies[0].includes(README_ROUTE_JS));
  assert.equal(scriptBodies[1].trim(), COMPONENTS_FILTER_JS.trim());
  assert.equal(countOf(READER_CORE_JS_MERGED, 'Object.assign({}, history.state, state)'), 2, 'components reader merges kd');
  assert.equal(countOf(READER_CORE_JS, 'Object.assign({}, history.state, state)'), 0, 'plain core is unmerged');
  assert.doesNotThrow(() => new Function(READER_CORE_JS));
  assert.doesNotThrow(() => new Function(READER_CORE_JS_MERGED));
  assert.doesNotThrow(() => new Function(README_ROUTE_JS));
  assert.doesNotThrow(() => new Function(COMPONENTS_FILTER_JS));
  assert.ok(!/fetch\s*\(/.test(COMPONENTS_FILTER_JS), 'no fetch');
  assert.ok(!/innerHTML/.test(COMPONENTS_FILTER_JS), 'no innerHTML');
  assertFilterUrlPins(COMPONENTS_FILTER_JS);
  assert.ok(!/fetch\s*\(/.test(READER_CORE_JS + README_ROUTE_JS), 'reader has no fetch');
  assert.ok(!/innerHTML/.test(READER_CORE_JS + README_ROUTE_JS), 'reader has no innerHTML');
  assert.ok(!/history\./.test(README_ROUTE_JS), 'route glue writes no history');
  assert.equal(countOf(READER_CORE_JS, 'history.pushState('), 1, 'one push, in the click path');
  assert.equal(countOf(READER_CORE_JS, 'history.replaceState('), 1, 'one replace');
  assert.equal(countOf(READER_CORE_JS, 'history.back('), 1, 'one guarded back');
  assert.ok(READER_CORE_JS.includes('data-closing'), 'the dismiss marker is DOM-only state');
  assert.equal(countOf(chrome, '<li class="row"'), index.components.length, 'full list intact');
  assert.ok(!/<iframe/i.test(html));
  assert.ok(!/\son[a-zA-Z]+\s*=/i.test(chrome));
  assert.ok(!/href="javascript:/i.test(html), 'no javascript: href anywhere');

  // Template / anchor contract: the baked set is exactly the linked README set.
  const templateKeys = [...html.matchAll(/<template data-readme="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(templateKeys.length, liveThemeFolders(manifest).length);
  const expectedKeys = Object.keys(index.coverage.themes).filter((folder) => index.readmePresent[folder]);
  assert.deepEqual(templateKeys, expectedKeys, 'manifest order, exactly the README-bearing live themes');
  const anchorTags = [...html.matchAll(/<a [^>]*data-readme="([^"]+)"[^>]*>/g)];
  // One header anchor per linked theme plus one anchor per README component row.
  assert.equal(anchorTags.length, templateKeys.length + index.counts.readmeEntries, 'every README link is enhanced');
  const anchorKeys = new Set(anchorTags.map((m) => m[1]));
  assert.deepEqual([...anchorKeys].sort(), [...templateKeys].sort(), 'anchor set equals template set');
  for (const m of anchorTags) assert.ok(m[0].includes(`href="${m[1]}/README.md"`), `anchor ${m[1]} keeps its raw href`);
  const recordBearing = expectedKeys.filter((folder) => index.components.some((r) => r.folder === folder));
  assert.deepEqual(recordBearing, expectedKeys, 'every linked theme is record-bearing');
  assert.ok(recordBearing.every((folder) => templateKeys.includes(folder)), 'record-bearing folders are a subset');
  // Header-only (zero-record) but still linked themes: none after the backfill.
  assert.deepEqual(
    expectedKeys.filter((folder) => !recordBearing.includes(folder)),
    [],
  );
  for (const m of store.matchAll(/href="([^"]*)"/g)) {
    const href = m[1];
    const allowlisted =
      /^(https?:|mailto:)/.test(href) ||
      href.startsWith('#readme/') ||
      (!href.startsWith('/') && !href.includes('\\') && !/^[a-z][a-z0-9+.-]*:/i.test(href));
    assert.ok(allowlisted, `template href is relative, #readme/ or http(s)/mailto: ${href}`);
  }

  const rowTags = [
    ...html.matchAll(/<li class="row" data-folder="([^"]*)" data-status="([^"]*)" data-search="([^"]*)">/g),
  ];
  assert.equal(rowTags.length, index.components.length);
  const recordStatuses = new Set(['matched', 'readme-only', 'html-only', 'ambiguous']);
  rowTags.forEach((m, i) => {
    const record = index.components[i];
    assert.equal(m[1], record.folder, `row ${i} folder`);
    assert.equal(m[2], record.status, `row ${i} status`);
    assert.ok(recordStatuses.has(m[2]), `row ${i} status is a literal record status`);
    const search = unescapeAttr(m[3]);
    const identity = record.name !== null && record.name !== undefined ? record.name : record.sourceId;
    assert.ok(search.includes(identity), `row ${i} search carries identity`);
    assert.ok(search.includes(record.key), `row ${i} search carries key`);
  });
  for (const folder of sectionIds) {
    const slice = sectionSlice(html, folder);
    const folders = [...slice.matchAll(/data-folder="([^"]*)"/g)].map((m) => unescapeAttr(m[1]));
    for (const value of folders) assert.equal(value, folder, `section ${folder} rows stay in their section`);
  }

  assert.ok(html.includes('<div class="filter-bar" id="filter-bar" hidden>'));
  assert.ok(html.includes('<div class="filter-empty" id="filter-empty" hidden>'));
  for (const id of [
    'filter-bar',
    'component-search',
    'component-theme',
    'component-status',
    'filter-clear',
    'filter-count',
    'filter-live',
    'filter-empty',
    'filter-empty-echo',
    'filter-empty-clear',
  ]) {
    assert.equal(countOf(chrome, `id="${id}"`), 1, `id ${id} appears once`);
  }
  const shell = html.slice(html.indexOf('</template>') + '</template>'.length);
  for (const id of ['reader', 'reader-title', 'reader-badge', 'reader-close', 'reader-body']) {
    assert.equal(countOf(shell, `id="${id}"`), 1, `reader id ${id} appears once in the shell`);
  }
  assert.ok(/<label class="visually-hidden" for="component-search">/.test(html));
  const initialCount = `${index.counts.components} of ${index.counts.components} ${index.counts.components === 1 ? 'component' : 'components'} shown`;
  assert.ok(html.includes(`id="filter-count">${initialCount}</span>`));
  assert.ok(html.includes('<span class="visually-hidden" role="status" id="filter-live"></span>'));

  const themeSelect = html.slice(
    html.indexOf('<select id="component-theme">'),
    html.indexOf('</select>', html.indexOf('<select id="component-theme">')),
  );
  const bearingFolders = sectionIds.filter((folder) =>
    index.components.some((record) => record.folder === folder),
  );
  const themeOptions = [...themeSelect.matchAll(/<option value="([^"]*)"(?: data-title="([^"]*)")?>([^<]*)<\/option>/g)];
  assert.deepEqual(
    themeOptions.map((m) => m[1]),
    ['', ...bearingFolders],
  );
  assert.equal(themeOptions[0][3], `All themes (${bearingFolders.length})`);
  themeOptions.slice(1).forEach((m, i) => {
    const folder = bearingFolders[i];
    const title = index.themeTitles[folder] ?? folder;
    const n = index.components.filter((record) => record.folder === folder).length;
    assert.equal(unescapeAttr(m[2]), title);
    assert.equal(unescapeAttr(m[3]), `${title} (${n})`);
  });

  const statusSelect = html.slice(
    html.indexOf('<select id="component-status">'),
    html.indexOf('</select>', html.indexOf('<select id="component-status">')),
  );
  const statusOptions = [...statusSelect.matchAll(/<option value="([^"]*)">([^<]*)<\/option>/g)];
  assert.deepEqual(
    statusOptions.map((m) => m[1]),
    ['', 'matched', 'readme-only', 'html-only', 'ambiguous'],
  );
  assert.deepEqual(
    statusOptions.map((m) => unescapeAttr(m[2])),
    [
      `All statuses (${index.counts.components})`,
      `Matched (${index.counts.matched})`,
      `README-only (${index.counts.readmeOnly})`,
      `HTML-only (${index.counts.htmlOnly})`,
      `Ambiguous (${index.counts.ambiguous})`,
    ],
  );

  for (const rule of [
    '.row[hidden]{display:none}',
    '.theme[hidden]{display:none}',
    '.filter-bar[hidden]{display:none}',
    '.filter-empty[hidden]{display:none}',
    '.visually-hidden{',
    '.filter-field{display:flex;align-items:center;gap:8px;min-width:0}',
    '.filter-count{margin-left:0;flex-basis:100%}',
  ]) {
    assert.ok(COMPONENTS_CSS.includes(rule), `CSS carries ${rule}`);
  }

  const hrefs = [...chrome.matchAll(/href="([^"]*)"/g)].map((m) => m[1]);
  assert.ok(hrefs.length > 0);
  for (const href of hrefs) {
    assert.ok(!/^https?:\/\//i.test(href), `href is repo-relative: ${href}`);
    assert.ok(existsSync(join(root, href)), `href resolves: ${href}`);
  }

  assert.ok(
    html.includes(
      `${index.counts.components} components indexed · ${index.counts.matched} matched · ${index.counts.readmeOnly} README-only · ${index.counts.htmlOnly} HTML-only · ${index.counts.ambiguous} ambiguous`,
    ),
  );
  assert.ok(
    html.includes('7 HTML hooks · 4 matched · 8 README-only · 3 HTML-only · 0 ambiguous'),
  );

  // Successor of the old "tokens verbatim" pin: the private palette is gone and
  // every colour reference is a theme token (or the --c per-item data alias).
  assert.ok(!COMPONENTS_CSS.includes(':root{'), 'no private :root palette');
  assert.ok(!COMPONENTS_CSS.includes('color-scheme'), 'color-scheme stays engine-owned');
  for (const name of ['bg', 'panel', 'line', 'text', 'dim', 'accent', 'accent-2', 'radius', 'mono', 'sans']) {
    assert.ok(!new RegExp(`var\\(--${name}\\)`).test(COMPONENTS_CSS), `no legacy var(--${name})`);
  }
  for (const token of [
    'var(--kd-background)',
    'var(--kd-surface)',
    'var(--kd-border)',
    'var(--kd-text)',
    'var(--kd-text-muted)',
    'var(--kd-accent)',
    'var(--kd-accent-alt)',
    'var(--kd-radius)',
    'var(--kd-font-mono)',
    'var(--kd-font-sans)',
  ]) {
    assert.ok(COMPONENTS_CSS.includes(token), `${token} referenced`);
  }
  const sizes = [...COMPONENTS_CSS.matchAll(/font-size:\s*([^;]+);/g)].map((m) => m[1].trim());
  assert.ok(sizes.length > 0);
  for (const size of sizes) assert.ok(['32px', '16px', '14px', '12px'].includes(size), `size ${size}`);
  const weights = [...COMPONENTS_CSS.matchAll(/font-weight:\s*([^;]+);/g)].map((m) => m[1].trim());
  assert.ok(weights.length > 0);
  for (const weight of weights) assert.ok(['400', '600'].includes(weight), `weight ${weight}`);
  assert.ok(!COMPONENTS_CSS.includes('line-clamp'));

  const rules = [...COMPONENTS_CSS.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({
    selector: m[1].trim(),
    body: m[2],
  }));
  const accentRules = rules.filter((r) => r.body.includes('var(--kd-accent)'));
  assert.ok(accentRules.length >= 1);
  for (const rule of accentRules) {
    assert.ok(
      ['a', '::selection'].includes(rule.selector),
      `--kd-accent confined to link/selection rules, saw ${rule.selector}`,
    );
  }
  for (const rule of rules.filter((r) => r.body.includes('var(--kd-accent-alt)'))) {
    assert.ok(rule.selector.includes(':focus-visible'), `--kd-accent-alt confined to focus rules, saw ${rule.selector}`);
  }

  const badgeRules = rules.filter((r) => r.selector.startsWith('.badge'));
  assert.ok(badgeRules.length >= 4);
  for (const rule of badgeRules) {
    assert.ok(!rule.body.includes('color-mix'), `${rule.selector}: no theme-hued badge mix`);
  }
});

test('Phase 26 grammar: serialiseFilterSearch emits the fixed order, omits empties, encodes (D-01)', () => {
  assert.equal(
    serialiseFilterSearch({ q: 'read me', theme: 'gundam_ui', status: 'matched' }),
    '?q=read%20me&theme=gundam_ui&status=matched',
  );
  assert.equal(serialiseFilterSearch({ q: 'a+b' }), '?q=a%2Bb');
  assert.equal(serialiseFilterSearch({ q: '  a   b\tc  ' }), '?q=a%20b%20c');
  assert.equal(serialiseFilterSearch({ q: '   ', theme: '', status: '' }), '');
  assert.equal(serialiseFilterSearch({}), '');
  assert.equal(
    serialiseFilterSearch({ status: 'matched', theme: 'x_ui', q: 'q' }),
    '?q=q&theme=x_ui&status=matched',
    'order is q, theme, status regardless of object key order',
  );
});

test('Phase 26 grammar: parseFilterSearch splits before decoding, first-wins, guarded (D-01, D-02)', () => {
  const themes = ['gundam_ui', 'metro_ui'];
  const statuses = ['matched', 'readme-only', 'html-only', 'ambiguous'];
  const roundTrip = serialiseFilterSearch({ q: 'read me & x=1', theme: 'gundam_ui', status: 'matched' });
  assert.deepEqual(parseFilterSearch(roundTrip, themes, statuses), {
    q: 'read me & x=1',
    theme: 'gundam_ui',
    status: 'matched',
  });
  assert.deepEqual(parseFilterSearch('?q=read+me', themes, statuses), { q: 'read me', theme: '', status: '' });
  assert.deepEqual(parseFilterSearch('?q=a&q=b', themes, statuses), { q: 'a', theme: '', status: '' }, 'first occurrence wins');
  assert.deepEqual(
    parseFilterSearch('?utm=x&q=a&&=b', themes, statuses),
    { q: 'a', theme: '', status: '' },
    'unknown names and empty pairs ignored',
  );
  assert.deepEqual(
    parseFilterSearch('?q=%E0%A4%A&status=matched', themes, statuses),
    { q: '', theme: '', status: 'matched' },
    'a malformed pair is dropped, the rest applies',
  );
  assert.deepEqual(
    parseFilterSearch('?theme=NOPE&status=Matched', themes, statuses),
    { q: '', theme: '', status: '' },
    'allowlist rejects',
  );
  assert.equal(parseFilterSearch(`?q=${'a'.repeat(201)}`, themes, statuses).q, '', '201 chars dropped, never truncated');
  assert.equal(parseFilterSearch(`?q=${'a'.repeat(200)}`, themes, statuses).q.length, 200);
  assert.deepEqual(parseFilterSearch('', themes, statuses), { q: '', theme: '', status: '' });
  assert.deepEqual(parseFilterSearch(undefined, themes, statuses), { q: '', theme: '', status: '' });
});

test('Phase 26 script: cap, helper sources, restore-before-unveil, maxlength (D-01, D-02, D-06)', () => {
  assert.equal(FILTER_QUERY_MAX, 200);
  const index = demoIndex({ readme: TABLE_HEADER + '| `CMP-01` | **Alpha Widget** | Alpha. |\n' });
  const html = renderComponentsHtml(index);
  assert.ok(html.includes('id="component-search" type="search" autocomplete="off" maxlength="200"'));
  assert.ok(COMPONENTS_FILTER_JS.includes('var FILTER_QUERY_MAX = 200;'));
  assert.ok(COMPONENTS_FILTER_JS.includes(serialiseFilterSearch.toString()));
  assert.ok(COMPONENTS_FILTER_JS.includes(parseFilterSearch.toString()));
  assert.ok(COMPONENTS_FILTER_JS.indexOf('restore(false)') < COMPONENTS_FILTER_JS.indexOf('bar.hidden = false'));
  assert.ok(functionBlock(COMPONENTS_FILTER_JS, 'writeUrl').includes('location.pathname + canonical + location.hash'));
});

test('renderer synthetic branches: whole-page empty, single row, html-only identity, singular labels', () => {
  const emptyIndex = demoIndex({});
  const emptyHtml = renderComponentsHtml(emptyIndex);
  assert.ok(emptyHtml.includes('<h2>No components are indexed yet</h2>'));
  assert.ok(
    emptyHtml.includes(
      'No README CMP entries or mockup HTML hooks were found in any theme. Browse every theme from the catalogue instead.',
    ),
  );
  assert.ok(emptyHtml.includes('href="index.html"'));
  assert.equal(countOf(emptyHtml, '<section id="'), 0);
  assert.ok(!/<script/i.test(emptyHtml));
  assert.ok(!/<template data-readme/.test(emptyHtml), 'empty branch bakes nothing');
  assert.ok(!emptyHtml.includes('id="filter-bar"'));
  assert.ok(!emptyHtml.includes('id="filter-empty"'));
  assert.ok(!emptyHtml.includes('id="component-search"'));

  const single = demoIndex({
    readme: TABLE_HEADER + '| `CMP-01` | **Alpha Widget** | Alpha desc. |\n',
  });
  const singleHtml = renderComponentsHtml(single, { demo_ui: '# Demo\n\nA paragraph.\n' });
  assert.equal(countOf(singleHtml, '<li class="row"'), 1);
  assert.equal(countOf(singleHtml, '<template data-readme="demo_ui"'), 1);
  assert.equal([...singleHtml.matchAll(/<script\b/g)].length, 2, 'reader + filter');
  assert.ok(singleHtml.includes('1 of 1 component shown'));
  assert.ok(singleHtml.includes('All themes (1)'));
  assert.ok(singleHtml.includes('Demo Theme (1)'));
  assert.ok(singleHtml.includes('README-only (1)'));

  const hostile = '# Evil\n\n</template><script>alert(1)</script>\n';
  const hostileHtml = renderComponentsHtml(single, { demo_ui: hostile });
  const hostileStore = hostileHtml.slice(
    hostileHtml.indexOf('<template data-readme='),
    hostileHtml.indexOf('</template>') + 11,
  );
  assert.equal(countOf(hostileStore, '</template>'), 1, 'exactly one closing template tag');
  assert.ok(!/<script/i.test(hostileStore), 'no raw script inside the store');

  const linkBaseReadme = '# Demo\n\n[ref](references/a.jpg)\n';
  const linkBaseHtml = renderComponentsHtml(single, { demo_ui: linkBaseReadme });
  assert.ok(linkBaseHtml.includes('href="demo_ui/references/a.jpg"'), 'linkBase=<folder> on this page');
  assert.equal(
    renderComponentsHtml(single, { demo_ui: linkBaseReadme }),
    linkBaseHtml,
    'two renders are byte-identical',
  );

  const htmlOnly = demoIndex({
    pages: { index: '<div data-ui-component="some-slug"></div>\n' },
  });
  const htmlOnlyHtml = renderComponentsHtml(htmlOnly);
  assert.ok(htmlOnlyHtml.includes('<span>some-slug</span>'));
  assert.ok(!htmlOnlyHtml.includes('class="description"'));
  assert.ok(htmlOnlyHtml.includes('data-status="html-only"'));
  assert.ok(/data-search="[^"]*some-slug/.test(htmlOnlyHtml));

  const singular = demoIndex({
    readme: TABLE_HEADER + '| `CMP-01` | **Alpha Widget** | Alpha desc. |\n',
    pages: { index: '<div data-ui-component="unrelated-zeta"></div>\n' },
  });
  const singularHtml = renderComponentsHtml(singular);
  assert.ok(singularHtml.includes('1 README entry'));
  assert.ok(singularHtml.includes('1 HTML hook'));
});

async function makeTree(files = {}) {
  const treeRoot = await mkdtemp(join(tmpdir(), 'kracked-cmp-'));
  temps.push(treeRoot);
  const allFiles = {
    'demo_ui/index.html': '<!doctype html><title>x</title><p>ok</p>\n',
    ...files,
  };
  for (const [rel, content] of Object.entries(allFiles)) {
    const full = join(treeRoot, rel);
    await mkdir(dirname(full), { recursive: true });
    await writeFile(full, content);
  }
  const manifest = manifestOf(entry());
  await writeFile(join(treeRoot, 'mockups.json'), JSON.stringify(manifest, null, 2));
  return treeRoot;
}

const componentFindings = (findings) => findings.filter((f) => f.code.startsWith('COMPONENT-'));

test('corruption (a): duplicate normalized token fires COMPONENT-01 only (D-11)', async () => {
  const tree = await makeTree({
    'demo_ui/README.md':
      TABLE_HEADER +
      '| `CMP-01` | **Alpha Widget** | Alpha. |\n' +
      '| `cmp-01` | **Alpha Again** | Again. |\n',
  });
  const { findings } = await collectFindings(tree);
  const component = componentFindings(findings);
  assert.equal(component.length, 1);
  assert.equal(component[0].code, 'COMPONENT-01-duplicate-token');
  assert.equal(component[0].level, 'error');
  assert.equal(component[0].path, 'demo_ui/README.md');
  assert.match(component[0].message, /CMP-01/);
});

test('corruption (b): unparseable candidate fires COMPONENT-02 with its line, plus COMPONENT-03 alone (D-11)', async () => {
  const tree = await makeTree({
    'demo_ui/README.md': '# Demo\n\n| `CMP-05` | Plain Name | Broken. |\n',
  });
  const { findings } = await collectFindings(tree);
  const component = componentFindings(findings);
  assert.deepEqual(
    component.map((f) => f.code).sort(),
    ['COMPONENT-02-unparseable-row', 'COMPONENT-03-zero-records'],
  );
  const unparseable = component.find((f) => f.code === 'COMPONENT-02-unparseable-row');
  assert.equal(unparseable.level, 'error');
  assert.equal(unparseable.path, 'demo_ui/README.md');
  assert.match(unparseable.message, /line 3/);
});

test('corruption boundary: a gaps-only tree yields zero COMPONENT findings (D-11)', async () => {
  const tree = await makeTree({
    'demo_ui/README.md': '# Demo\n\nNo CMP rows here at all.\n',
    'demo_ui/index.html':
      '<!doctype html><title>x</title><div data-ui-component="unmatched-thing"></div>\n',
  });
  const { findings } = await collectFindings(tree);
  assert.deepEqual(componentFindings(findings), []);
});

test('loose root: marker-carrying components.html is exempt, markerless one is pending-move (Pattern 3)', async () => {
  const marked = await makeTree({
    'demo_ui/README.md': '# Demo\n\nNo CMP rows.\n',
    'components.html':
      '<!-- Generated by `node scripts/catalog.mjs generate` from the theme READMEs and mockup hooks. -->\n',
  });
  const markedResult = await collectFindings(marked);
  assert.ok(
    !markedResult.findings.some(
      (f) => f.code === 'CHK-03-pending-move' && f.path === 'components.html',
    ),
  );

  const unmarked = await makeTree({
    'demo_ui/README.md': '# Demo\n\nNo CMP rows.\n',
    'components.html': '<!doctype html><title>mine</title>\n',
  });
  const unmarkedResult = await collectFindings(unmarked);
  const hit = unmarkedResult.findings.find((f) => f.code === 'CHK-03-pending-move');
  assert.ok(hit, 'expected CHK-03-pending-move');
  assert.equal(hit.level, 'error');
  assert.match(hit.message, /components\.html/);
});

test('loader: seed files are never read; missing files yield nulls without throwing (D-09)', async () => {
  const treeRoot = await mkdtemp(join(tmpdir(), 'kracked-cmp-load-'));
  temps.push(treeRoot);
  await mkdir(join(treeRoot, 'seed_ui'), { recursive: true });
  await writeFile(
    join(treeRoot, 'seed_ui', 'README.md'),
    TABLE_HEADER + '| `CMP-01` | **Seed Widget** | Seed. |\n',
  );
  await writeFile(
    join(treeRoot, 'seed_ui', 'index.html'),
    '<div data-component="CMP-01 // SEED"></div>\n',
  );
  const manifest = manifestOf(
    entry(),
    entry({ id: 'seed_ui', folder: 'seed_ui', title: 'Seed Theme', status: 'seed', pages: [], order: 2 }),
  );
  const corpus = await loadComponentCorpus(treeRoot, manifest);
  assert.ok(!('seed_ui' in corpus.readmeTexts));
  assert.ok(!Object.keys(corpus.pageTexts).some((k) => k.startsWith('seed_ui/')));
  assert.equal(corpus.readmeTexts.demo_ui, null);
  assert.equal(corpus.pageTexts['demo_ui/index.html'], null);

  const index = buildComponentIndex(manifest, corpus);
  assert.deepEqual(index.coverage.themes.seed_ui, {
    readmeEntries: 0,
    htmlHooks: 0,
    matched: 0,
    readmeOnly: 0,
    htmlOnly: 0,
    ambiguous: 0,
  });
  assert.equal(index.components.length, 0);
});

test('registry seam: every root artifact plus the variants in order on the real manifest; missing index throws (Pattern 2)', async () => {
  const manifest = await loadManifest(root);
  const corpus = await loadComponentCorpus(root, manifest);
  const realIndex = buildComponentIndex(manifest, corpus);
  const expectedVariants = [...manifest.mockups]
    .filter((e) => e.status !== 'seed' && e.pages.length > 0)
    .sort((a, b) => a.order - b.order)
    .map((e) => `${e.folder}/variants.html`);
  const artifacts = expectedArtifacts(manifest, realIndex);
  assert.deepEqual(artifacts.map((a) => a.path), [...ROOT_GENERATED_NAMES, ...expectedVariants]);

  const withoutIndex = expectedArtifacts(manifest);
  assert.deepEqual(withoutIndex.map((a) => a.path), artifacts.map((a) => a.path));
  for (const path of ['catalogue.json', 'components.json', 'components.html']) {
    const artifact = withoutIndex.find((a) => a.path === path);
    assert.throws(() => artifact.render(manifest), /components index/);
  }
});

test('sentinel leak: internal manifest fields never reach either render (T-07-03)', () => {
  const sentinels = ['SENTINEL-NOTE-XYZ', 'SENTINEL-REF-XYZ', 'SENTINEL-PROMPT-XYZ'];
  const manifest = manifestOf(
    entry({ note: sentinels[0], references: [sentinels[1]], prompt: sentinels[2] }),
  );
  const corpus = {
    readmeTexts: {
      demo_ui: TABLE_HEADER + '| `CMP-01` | **Alpha Widget** | Alpha desc. |\n',
    },
    pageTexts: {
      'demo_ui/index.html': '<div data-ui-component="alpha-widget"></div>\n',
    },
  };
  const index = buildComponentIndex(manifest, corpus);
  const json = renderComponentsJson(index);
  const html = renderComponentsHtml(index);
  for (const sentinel of sentinels) {
    assert.ok(!json.includes(sentinel), `JSON free of ${sentinel}`);
    assert.ok(!html.includes(sentinel), `HTML free of ${sentinel}`);
  }
});

test('escaping: heap payloads in corpus text are escaped in the HTML render (T-07-01)', () => {
  const index = demoIndex({
    readme:
      TABLE_HEADER +
      '| `CMP-01` | **<img src=x onerror=alert(1)> Widget** | Desc with <b>tags</b> & "quotes". |\n' +
      '| `CMP-02` | **Alpha "Quoted" Widget** | Quote desc. |\n',
  });
  const html = renderComponentsHtml(index);
  assert.ok(!html.includes('<img src=x'));
  assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt; Widget'));
  assert.ok(html.includes('&lt;b&gt;tags&lt;/b&gt;'));
  assert.ok(html.includes('Alpha &quot;Quoted&quot; Widget'));
  assert.equal(countOf(html, 'data-search="'), countOf(html, '<li class="row"'));
});

test('the back link is owned by the shared rule, not COMPONENTS_CSS (Phase 29)', () => {
  assert.ok(!COMPONENTS_CSS.includes('.back{'));
});
