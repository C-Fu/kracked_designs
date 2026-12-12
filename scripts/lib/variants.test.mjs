import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import { renderVariantsPage, VARIANTS_CSS } from './variants.mjs';
import { renderCatalogue, GENERATED_MARK, esc } from './render.mjs';
import { renderCatalogueJson } from './catalogue.mjs';
import { loadReferenceAssets } from './references.mjs';
import { expectedArtifacts, checkArtifacts, ROOT_GENERATED_NAMES } from './artifacts.mjs';
import { buildComponentIndex } from './components.mjs';
import { loadThemes, liveThemeFolders } from './themes.mjs';
import { READER_CORE_JS, README_ROUTE_JS, inlineScript } from './reader.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const realManifest = JSON.parse(readFileSync(join(root, 'mockups.json'), 'utf8'));
const realThemes = await loadThemes(root);

const temps = [];

after(async () => {
  for (const t of temps) await rm(t, { recursive: true, force: true });
});

async function tempRoot() {
  const dir = await mkdtemp(join(tmpdir(), 'kracked-variants-'));
  temps.push(dir);
  return dir;
}

async function write(rootDir, rel, content) {
  const full = join(rootDir, rel);
  await mkdir(dirname(full), { recursive: true });
  await writeFile(full, content);
}

/** Minimal valid entry (full manifest shape incl. page variant), overridable. */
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

const manifestOf = (...mockups) => ({ schemaVersion: 1, mockups });
const hrefsOf = (html) => [...html.matchAll(/href="([^"]*)"/g)].map((m) => m[1]);
const countOf = (haystack, needle) => haystack.split(needle).length - 1;
const matchesOf = (haystack, re) => haystack.match(re) ?? [];
/** The ten pre-migration token names: none may survive in a shipped stylesheet. */
const LEGACY_NAMES = ['bg', 'panel', 'line', 'text', 'dim', 'accent', 'accent-2', 'radius', 'mono', 'sans'];

test('real-manifest live set: every root artifact plus the variants in manifest order, seed none (D-10, D-11)', () => {
  const fixtureIndex = buildComponentIndex(realManifest, { readmeTexts: {}, pageTexts: {} });
  const artifacts = expectedArtifacts(realManifest, fixtureIndex, {}, realThemes);
  const expectedThemes = realManifest.mockups
    .filter((e) => e.status !== 'seed' && e.pages.length > 0)
    .sort((a, b) => a.order - b.order)
    .map((e) => `${e.folder}/variants.html`);
  assert.equal(artifacts.length, ROOT_GENERATED_NAMES.size + expectedThemes.length);
  assert.equal(expectedThemes.length, liveThemeFolders(realManifest).length);
  assert.deepEqual(artifacts.map((a) => a.path), [
    'index.html',
    'catalogue.json',
    'components.json',
    'components.html',
    'theme-preview.html',
    'upcoming.html',
    'atlas.html',
    ...expectedThemes,
  ]);
  assert.ok(artifacts.map((a) => a.path).includes('abstract_brutalist_ui/variants.html'));
  for (const artifact of artifacts) {
    const out = artifact.render(realManifest);
    assert.equal(typeof out, 'string');
    assert.ok(out.length > 0);
  }
  for (const path of expectedThemes) {
    const artifact = artifacts.find((a) => a.path === path);
    const out = artifact.render(realManifest);
    assert.ok(out.includes(GENERATED_MARK), `${path} carries GENERATED_MARK`);
    assert.equal(matchesOf(out, /<h1\b/g).length, 1, `${path} has exactly one h1`);
  }
});

test('single-page theme renders the full normal page with one default row (D-11, D-05, D-06)', () => {
  const gundam = realManifest.mockups.find((e) => e.folder === 'gundam_ui');
  assert.ok(gundam);
  assert.equal(gundam.pages.length, 1);
  const html = renderVariantsPage(realManifest, gundam);
  assert.ok(html.includes(`<h1>${esc(gundam.title)}</h1>`));
  assert.ok(html.includes(esc(gundam.subtitle)));
  assert.ok(html.includes(esc(gundam.prompt)));
  assert.ok(html.includes(esc(gundam.density)));
  assert.equal(matchesOf(html, /<article class="row">/g).length, 1);
  assert.equal(countOf(html, '>Default<'), 1);
  assert.ok(hrefsOf(html).includes('../index.html#/gundam_ui/index.html'));
  assert.ok(hrefsOf(html).includes('../index.html'));
  assert.ok(hrefsOf(html).includes('README.md'));
});

test('rows are default-first then manifest order, Default badge on default row only (D-09, D-03)', () => {
  const e = entry({
    pages: [
      { path: 'a.html', label: 'Alpha', variant: 'a-var', default: false },
      { path: 'index.html', label: 'Main', variant: 'default', default: true },
      { path: 'b.html', label: 'Beta', variant: 'b-var', default: false },
    ],
  });
  const html = renderVariantsPage(manifestOf(e), e);
  const posDefault = html.indexOf('href="index.html"');
  const posA = html.indexOf('href="a.html"');
  const posB = html.indexOf('href="b.html"');
  assert.ok(posDefault >= 0 && posA >= 0 && posB >= 0);
  assert.ok(posDefault < posA, 'default row first');
  assert.ok(posA < posB, 'remaining rows keep manifest order');
  assert.equal(countOf(html, '>Default<'), 1);
  const badgePos = html.indexOf('>Default<');
  const secondRowPos = html.indexOf('href="a.html"');
  assert.ok(badgePos < secondRowPos, 'badge sits in the first (default) row');
});

test('row contents: label, variant, palette swatches and static tag spans on every row (D-03)', () => {
  const e = entry({
    palette: ['#123456', '#ABCDEF'],
    tags: ['alpha', 'beta'],
    pages: [
      { path: 'index.html', label: 'Main', variant: 'default', default: true },
      { path: 'dark.html', label: 'Dark', variant: 'dark-var', default: false },
    ],
  });
  const html = renderVariantsPage(manifestOf(e), e);
  const rows = html.split('<article class="row">').slice(1);
  assert.equal(rows.length, 2);
  for (const row of rows) {
    assert.ok(row.includes('#123456'));
    assert.ok(row.includes('#ABCDEF'));
    assert.equal(matchesOf(row, /class="sw"/g).length, 2, 'one swatch per palette hex');
    assert.ok(row.includes('title="#123456"'));
    assert.ok(row.includes('title="#ABCDEF"'));
    assert.ok(row.includes('aria-hidden="true"'));
    assert.ok(row.includes('<span class="tag">alpha</span>'));
    assert.ok(row.includes('<span class="tag">beta</span>'));
    assert.ok(!row.includes('<button'), 'tags are static spans, never buttons');
  }
  assert.ok(html.includes('Main'));
  assert.ok(html.includes('default'));
  assert.ok(html.includes('Dark'));
  assert.ok(html.includes('dark-var'));
});

test('theme prompt appears exactly once and CSS has no line-clamp (D-04)', () => {
  const wipeout = realManifest.mockups.find((e) => e.folder === 'wipeout_ui');
  const realHtml = renderVariantsPage(realManifest, wipeout);
  assert.equal(countOf(realHtml, esc(wipeout.prompt)), 1);
  const e = entry({ prompt: 'A unique synthetic prompt string.' });
  const html = renderVariantsPage(manifestOf(e), e);
  assert.equal(countOf(html, esc(e.prompt)), 1);
  assert.ok(!VARIANTS_CSS.toLowerCase().includes('line-clamp'));
});

test('rendered output has exactly one composed reader script and no iframe, handlers or javascript: in chrome (CATL-10, D-05, D-07)', () => {
  const wipeout = realManifest.mockups.find((e2) => e2.folder === 'wipeout_ui');
  const gundam = realManifest.mockups.find((e2) => e2.folder === 'gundam_ui');
  const corpusFor = (folder) => ({ [folder]: readFileSync(join(root, folder, 'README.md'), 'utf8') });
  const renders = [
    renderVariantsPage(realManifest, wipeout, corpusFor('wipeout_ui')),
    renderVariantsPage(realManifest, gundam, corpusFor('gundam_ui')),
  ];
  for (const html of renders) {
    const scriptTags = [...html.matchAll(/<script\b[^>]*>/gi)].map((m) => m[0]);
    assert.equal(scriptTags.length, 1, 'exactly one script element');
    assert.ok(!/\ssrc=/i.test(scriptTags[0]), 'script has no src');
    assert.ok(!/type="module"/i.test(scriptTags[0]), 'script is classic');
    assert.equal(countOf(html, inlineScript(READER_CORE_JS, README_ROUTE_JS)), 1, 'composed reader once');
    assert.doesNotThrow(() => new Function(READER_CORE_JS), 'core parses');
    assert.doesNotThrow(() => new Function(README_ROUTE_JS), 'route parses');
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
      assert.ok(!html.includes(`id="${id}"`), `no filter id ${id}`);
    }
    const chrome = html.split('<template data-readme=')[0];
    assert.ok(!/<iframe[\s>]/i.test(chrome), 'no iframe element');
    assert.ok(!/javascript:/i.test(chrome), 'no javascript: URL');
    assert.ok(!/(?:href|src)\s*=\s*"https?:\/\//i.test(chrome), 'no http(s) href/src');
    assert.ok(!/\son\w+\s*=/i.test(chrome), 'no on* handler attributes');
    assert.ok(!/<button\b/i.test(chrome), 'no button elements');
  }
  // The gated branch: no corpus means no template, no dialog and no script.
  const e = entry();
  const bare = renderVariantsPage(manifestOf(e), e);
  assert.ok(!/<script[\s>]/i.test(bare), 'no script without a baked README');
  assert.ok(!/<template[\s>]/i.test(bare), 'no template without a baked README');
  assert.ok(!/<dialog[\s>]/i.test(bare), 'no drawer shell without a baked README');
});

test('real variants page: one manifest-ordered template, anchor/template set equality, scoped chrome counts (D-03, D-04, D-07)', () => {
  for (const folder of ['gundam_ui', 'wipeout_ui']) {
    const theme = realManifest.mockups.find((m) => m.folder === folder);
    const readme = readFileSync(join(root, folder, 'README.md'), 'utf8');
    const html = renderVariantsPage(realManifest, theme, { [folder]: readme });

    const templates = [...html.matchAll(/<template data-readme="([^"]+)"/g)];
    assert.equal(templates.length, 1, 'exactly one template');
    assert.equal(templates[0][1], folder, 'template key is the folder');
    assert.ok(html.includes('data-readme-raw="README.md"'));

    const storeStart = html.indexOf('<template data-readme=');
    const storeEnd = html.indexOf('</template>') + '</template>'.length;
    const dialogStart = html.indexOf('<dialog');
    assert.ok(storeStart > html.lastIndexOf('</div>', storeStart), 'store sits after the page content');
    assert.equal(html.slice(storeEnd, dialogStart), '\n', 'templates are separated from the shell by whitespace only');
    assert.ok(dialogStart < html.indexOf('<script'), 'shell precedes the script');

    const anchorKeys = new Set([...html.matchAll(/[ ]data-readme="([^"]+)"/g)].map((m) => m[1]));
    assert.deepEqual([...anchorKeys], [folder], 'anchor set equals the template key set');
    const anchorTags = [...html.matchAll(/<a [^>]*data-readme="[^"]+"[^>]*>/g)].map((m) => m[0]);
    assert.equal(anchorTags.length, 1 + theme.pages.length, 'header link plus one per row');
    for (const tag of anchorTags) assert.ok(/\shref="README\.md"/.test(tag), 'every anchor keeps its raw href');

    const chrome = html.slice(0, storeStart);
    assert.equal(matchesOf(chrome, /<h1\b/g).length, 1, 'chrome has exactly one h1');
    assert.equal(countOf(chrome, esc(theme.prompt)), 1, 'theme prompt once in chrome (templates legitimately repeat it)');
  }
});

test('variants link base is the page depth: README links render unprefixed inside the folder (PITFALLS 5)', () => {
  const e = entry();
  const readme = '# Demo\n\n[ref](references/a.jpg)\n\n![img](references/b.jpg)\n';
  const html = renderVariantsPage(manifestOf(e), e, { demo_ui: readme });
  const store = html.slice(html.indexOf('<template data-readme='), html.indexOf('</template>'));
  assert.ok(store.includes('href="references/a.jpg"'), 'relative link stays page-relative');
  assert.ok(store.includes('class="md-img" href="references/b.jpg"'), 'image link stays page-relative');
  assert.ok(!store.includes('demo_ui/references/'), 'never re-prefixed from inside the folder');
});

test('variants determinism and escape: stable bytes, order-independent corpus, no template breakout (D-04)', () => {
  const gundam = realManifest.mockups.find((m) => m.folder === 'gundam_ui');
  const wipeout = realManifest.mockups.find((m) => m.folder === 'wipeout_ui');
  const gundamText = readFileSync(join(root, 'gundam_ui', 'README.md'), 'utf8');
  const wipeoutText = readFileSync(join(root, 'wipeout_ui', 'README.md'), 'utf8');
  const first = renderVariantsPage(realManifest, gundam, { gundam_ui: gundamText, wipeout_ui: wipeoutText });
  assert.equal(
    renderVariantsPage(realManifest, gundam, { gundam_ui: gundamText, wipeout_ui: wipeoutText }),
    first,
    'two renders are byte-identical',
  );
  assert.equal(
    renderVariantsPage(realManifest, gundam, { wipeout_ui: wipeoutText, gundam_ui: gundamText }),
    first,
    'corpus insertion order does not change bytes',
  );

  const hostile = '# Evil\n\n</template><script>alert(1)</script>\n';
  const e = entry();
  const html = renderVariantsPage(manifestOf(e), e, { demo_ui: hostile });
  const store = html.slice(html.indexOf('<template data-readme='), html.indexOf('</template>') + 11);
  assert.equal(countOf(store, '</template>'), 1, 'exactly one closing template tag');
  assert.ok(!/<script/i.test(store), 'no raw script inside the store');
});

test('link strings are exact: Preview ../index.html#/, Open bare, README, back (D-05..D-07)', () => {
  const e = entry({
    pages: [
      { path: 'index.html', label: 'Main', variant: 'default', default: true },
      { path: 'dark.html', label: 'Dark', variant: 'dark-var', default: false },
    ],
  });
  const html = renderVariantsPage(manifestOf(e), e);
  assert.deepEqual(hrefsOf(html), [
    '../index.html',
    'README.md',
    '../index.html#/demo_ui/index.html',
    'index.html',
    'README.md',
    '../index.html#/demo_ui/dark.html',
    'dark.html',
    'README.md',
  ]);
  for (const href of hrefsOf(html)) {
    assert.ok(!href.startsWith('#/'), `no bare fragment href: ${href}`);
    assert.ok(!href.startsWith('/'), `no leading-slash href: ${href}`);
    assert.ok(!href.includes('\\'), `no backslash href: ${href}`);
  }
});

test('every link resolves from inside the folder to a real file (D-07)', async () => {
  const dir = await tempRoot();
  await write(dir, 'index.html', '<p>root</p>\n');
  await write(dir, 'demo_ui/index.html', '<p>main</p>\n');
  await write(dir, 'demo_ui/dark.html', '<p>dark</p>\n');
  await write(dir, 'demo_ui/README.md', '# Demo\n');
  const e = entry({
    pages: [
      { path: 'index.html', label: 'Main', variant: 'default', default: true },
      { path: 'dark.html', label: 'Dark', variant: 'dark-var', default: false },
    ],
  });
  const html = renderVariantsPage(manifestOf(e), e);
  const base = 'https://x.test/demo_ui/variants.html';
  const hrefs = hrefsOf(html);
  assert.ok(hrefs.length > 0);
  for (const href of hrefs) {
    const resolved = new URL(href, base);
    const rel = decodeURIComponent(resolved.pathname).replace(/^\//, '');
    assert.ok(existsSync(join(dir, rel)), `${href} resolves to ${rel} on disk`);
  }
});

test('registry names orphaned variants.html and live variants missing (D-11)', async () => {
  const dir = await tempRoot();
  await write(dir, 'seed_ui/variants.html', '<p>x</p>\n');
  const artifacts = expectedArtifacts(realManifest, undefined, {}, realThemes);
  const findings = await checkArtifacts(dir, artifacts, realManifest);
  assert.ok(
    findings.some((f) => f.path === 'seed_ui/variants.html' && f.kind === 'orphaned'),
    'unregistered variants file is orphaned',
  );
  assert.ok(
    findings.some((f) => f.path === 'abstract_brutalist_ui/variants.html' && f.kind === 'missing') === true,
    'the promoted theme is now an expected artifact, so it is named missing here',
  );
  assert.ok(
    findings.some((f) => f.path === 'gundam_ui/variants.html' && f.kind === 'missing'),
    'live variants file is named missing',
  );
  assert.ok(
    findings.some((f) => f.path === 'wipeout_ui/variants.html' && f.kind === 'missing'),
  );
});

test('CSS locks: engine vocabulary only, sizes/weights/spacing bounded, accent confined (D-01, UI-SPEC)', () => {
  // Successor of the old "tokens verbatim" pin: the private palette is gone and
  // every colour reference is a theme token (or the --c per-item data alias).
  assert.ok(!VARIANTS_CSS.includes(':root{'), 'no private :root palette');
  assert.ok(!VARIANTS_CSS.includes('color-scheme'), 'color-scheme stays engine-owned');
  for (const name of LEGACY_NAMES) {
    assert.ok(!new RegExp(`var\\(--${name}\\)`).test(VARIANTS_CSS), `no legacy var(--${name})`);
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
    assert.ok(VARIANTS_CSS.includes(token), `${token} referenced`);
  }
  assert.ok(VARIANTS_CSS.includes('var(--c)'), 'the per-item data alias survives');
  const sizes = [...VARIANTS_CSS.matchAll(/font-size:\s*([^;]+);/g)].map((m) => m[1].trim());
  assert.ok(sizes.length > 0);
  for (const size of sizes) assert.ok(['32px', '16px', '14px', '12px'].includes(size), `size ${size}`);
  const weights = [...VARIANTS_CSS.matchAll(/font-weight:\s*([^;]+);/g)].map((m) => m[1].trim());
  assert.ok(weights.length > 0);
  for (const weight of weights) assert.ok(['400', '600'].includes(weight), `weight ${weight}`);
  const spacingDecls = [...VARIANTS_CSS.matchAll(/(?:padding|margin|gap)\s*:\s*([^;}]+)/g)].map(
    (m) => m[1],
  );
  assert.ok(spacingDecls.length > 0);
  for (const decl of spacingDecls) {
    for (const num of decl.match(/(\d+)px/g) ?? []) {
      const value = Number.parseInt(num, 10);
      assert.equal(value % 4, 0, `spacing ${num} is a multiple of 4`);
    }
  }
  const rules = [...VARIANTS_CSS.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
  const accentRules = rules.filter((r) => /var\(--kd-accent\)/.test(r[2]));
  assert.ok(accentRules.length >= 1, 'need at least the link rule');
  for (const rule of accentRules) {
    assert.ok(
      ['a', '::selection'].includes(rule[1].trim()),
      `--kd-accent confined to link/selection rules, saw: ${rule[1].trim()}`,
    );
  }
  assert.match(VARIANTS_CSS, /:focus-visible\{[^}]*var\(--kd-accent-alt\)/);
  assert.match(VARIANTS_CSS, /::selection\{background:var\(--kd-accent\);color:var\(--kd-background\)\}/);
  const e = entry({
    pages: [
      { path: 'index.html', label: 'Main', variant: 'default', default: true },
      { path: 'dark.html', label: 'Dark', variant: 'dark-var', default: false },
    ],
  });
  const html = renderVariantsPage(manifestOf(e), e);
  assert.equal(matchesOf(html, /<h1\b/g).length, 1);
  assert.equal(matchesOf(html, /<h2\b/g).length, 2);
});

test('escaping: heap payload title is escaped and internal fields never render (T-06-02, T-06-03)', () => {
  const e = entry({
    title: '<img src=x onerror=alert(1)>',
    note: 'SENTINEL_INTERNAL_NOTE',
  });
  const html = renderVariantsPage(manifestOf(e), e);
  assert.ok(html.includes('&lt;img'));
  assert.ok(!html.includes('<img src=x onerror=alert(1)>'), 'no raw payload');
  assert.ok(!html.includes('SENTINEL_INTERNAL_NOTE'), 'internal note field absent');
});

test('empty and partial branches: empty-state copy, header back link, omitted containers', () => {
  const empty = entry({ pages: [] });
  const emptyHtml = renderVariantsPage(manifestOf(empty), empty);
  assert.ok(emptyHtml.includes('This theme has no catalogued variants'));
  assert.ok(
    emptyHtml.includes(
      'Live themes always list at least one variant on this page. Browse every theme from the catalogue instead.',
    ),
  );
  assert.ok(hrefsOf(emptyHtml).includes('../index.html'));
  assert.equal(matchesOf(emptyHtml, /<article class="row">/g).length, 0);

  const partial = entry({ palette: [], tags: [] });
  const partialHtml = renderVariantsPage(manifestOf(partial), partial);
  assert.ok(!partialHtml.includes('class="sw"'), 'no swatch spans for empty palette');
  assert.ok(!partialHtml.includes('class="tag"'), 'no tag chips for empty tags');
  assert.ok(partialHtml.includes('class="swatches"') === false);
  assert.ok(partialHtml.includes('class="tags"') === false);
});

test('per-card variants anchor is outside .card-main with unchanged copy (CATL-20)', () => {
  const e = entry({
    pages: [
      { path: 'index.html', label: 'Main', variant: 'default', default: true },
      { path: 'dark.html', label: 'Dark', variant: 'dark-var', default: false },
      { path: 'third.html', label: 'Third', variant: 'third-var', default: false },
    ],
  });
  const html = renderCatalogue(manifestOf(e));
  const cardStart = html.indexOf('data-folder="demo_ui"');
  assert.ok(cardStart >= 0);
  const from = html.slice(cardStart);
  const mainOpen = from.indexOf('<a class="card-main"');
  assert.ok(mainOpen >= 0);
  const mainClose = from.indexOf('</a>', mainOpen);
  assert.ok(mainClose > mainOpen);
  const mainSlice = from.slice(mainOpen, mainClose);
  assert.ok(!mainSlice.includes('variants.html'), 'badge is not nested inside .card-main');
  const badgePos = from.indexOf('<a class="variants" href="demo_ui/variants.html" aria-label="Open Demo variants — 3 pages">3 pages</a>');
  assert.ok(badgePos > mainClose, 'badge anchor appears after the .card-main close');
});

test('single-page themes render exactly one variants anchor with singular copy, never "1 pages" (CATL-20)', () => {
  const html = renderCatalogue(manifestOf(entry()));
  const cardStart = html.indexOf('data-folder="demo_ui"');
  assert.ok(cardStart >= 0);
  const cardEnd = html.indexOf('</article>', cardStart);
  assert.ok(cardEnd > cardStart);
  const cardSlice = html.slice(cardStart, cardEnd);
  assert.equal(countOf(cardSlice, 'href="demo_ui/variants.html"'), 1, 'exactly one card variants anchor');
  assert.ok(
    cardSlice.includes('<a class="variants" href="demo_ui/variants.html" aria-label="Open Demo variants — 1 page">1 page</a>'),
    'singular visible label and aria-label',
  );
  const noscript = html.match(/<noscript>[\s\S]*?<\/noscript>/)[0];
  assert.equal(countOf(noscript, 'href="demo_ui/variants.html"'), 1, 'exactly one noscript Variants link');
  assert.ok(!html.includes('1 pages'));
  assert.ok(html.includes('href="#/demo_ui/index.html"') || html.includes('href="#/demo_ui"'));
});

test('real-manifest card and noscript variants hrefs set-equal the 22 generated targets, no seed left (CATL-20)', () => {
  const html = renderCatalogue(realManifest);
  const fixtureIndex = buildComponentIndex(realManifest, { readmeTexts: {}, pageTexts: {} });
  const expectedVariants = expectedArtifacts(realManifest, fixtureIndex, {}, realThemes)
    .map((a) => a.path)
    .filter((p) => p.endsWith('/variants.html'))
    .sort();
  assert.equal(expectedVariants.length, liveThemeFolders(realManifest).length);

  const gridStart = html.indexOf('<main class="grid" id="grid">');
  assert.ok(gridStart >= 0);
  const gridEnd = html.indexOf('</main>', gridStart);
  assert.ok(gridEnd > gridStart);
  const cardSlice = html.slice(gridStart, gridEnd);
  const cardHrefs = [...cardSlice.matchAll(/href="([^"]*\/variants\.html)"/g)].map((m) => m[1]).sort();
  assert.deepEqual(cardHrefs, expectedVariants, 'card-region variants hrefs equal the generated targets');
  assert.equal(countOf(cardSlice, 'href="gundam_ui/variants.html"'), 1, 'gundam card anchor present exactly once');

  const noscript = html.match(/<noscript>[\s\S]*?<\/noscript>/)[0];
  const noscriptHrefs = [...noscript.matchAll(/href="([^"]*\/variants\.html)"/g)].map((m) => m[1]).sort();
  assert.deepEqual(noscriptHrefs, expectedVariants, 'noscript variants hrefs equal the generated targets');
  assert.equal(countOf(noscript, '>Variants</a>'), expectedVariants.length, 'one visible Variants link per live theme in noscript');
  assert.equal(matchesOf(noscript, /aria-label="Open [^"]* variants"/g).length, expectedVariants.length, 'theme-named aria-labels in noscript');

  const seeds = realManifest.mockups.filter((e) => e.status === 'seed');
  assert.equal(seeds.length, 0, 'no seed entry survives the promotion');
  assert.ok(cardSlice.includes('abstract_brutalist_ui/variants.html'), 'promoted theme in card slice');
  assert.ok(noscript.includes('abstract_brutalist_ui/variants.html'), 'promoted theme in noscript slice');
  assert.ok(!html.includes('1 pages'));
});

// --- reference section: page-level locks (21-02) ----------------------------

const realAssets = await loadReferenceAssets(root, realManifest);

test('reference section placement: between </header> and the listing, one h2, preview href equals the first row Preview', () => {
  for (const folder of ['gundam_ui', 'wipeout_ui']) {
    const theme = realManifest.mockups.find((m) => m.folder === folder);
    const html = renderVariantsPage(realManifest, theme, {}, realAssets);
    const headerEnd = html.indexOf('</header>');
    const sectionStart = html.indexOf('<section class="refs"');
    const listingStart = html.indexOf('<main class="rows">');
    assert.ok(headerEnd >= 0 && sectionStart > headerEnd && listingStart > sectionStart, `${folder}: placement`);
    assert.equal(countOf(html, '<h2 id="refs-heading">'), 1, `${folder}: one refs h2`);
    const refsHref = html.match(/class="refs-preview" href="([^"]*)"/)[1];
    const firstRowPreview = html.slice(listingStart).match(/<a href="([^"]+)" aria-label="Preview /)[1];
    assert.equal(refsHref, firstRowPreview, `${folder}: preview href equals the first row's`);
    assert.ok(refsHref.startsWith(`../index.html#/${folder}/`), `${folder}: folder-relative preview`);
  }
});

test('reference absence: no-reference themes keep their bytes; the section appears iff references exist', () => {
  const firstOrder = realManifest.mockups.find((m) => m.folder === 'first_order_ui');
  assert.equal(firstOrder.references.length, 0);
  assert.equal(
    renderVariantsPage(realManifest, firstOrder, {}, realAssets),
    renderVariantsPage(realManifest, firstOrder, {}, {}),
    'first_order_ui renders identically with and without assets',
  );
  assert.ok(!renderVariantsPage(realManifest, firstOrder, {}, realAssets).includes('class="refs"'));

  for (const theme of realManifest.mockups.filter((m) => m.status !== 'seed')) {
    const withRefs = renderVariantsPage(null, theme, {}, realAssets);
    const withoutRefs = renderVariantsPage(null, { ...theme, references: [] }, {}, realAssets);
    assert.equal(
      withRefs !== withoutRefs,
      (theme.references ?? []).length > 0,
      `${theme.folder}: section gated exactly on references`,
    );
  }
});

test('reference CSS: UI-SPEC declarations present, no declared custom property, --kd-accent absent from .ref rules', () => {
  for (const fragment of [
    '.refs{',
    '.ref-list{',
    '.ref-type{',
    '.ref-source{',
    '.ref-clip{',
    '.ref-open:hover .ref-img{',
    '.ref-meta,.ref-source{flex-basis:100%}',
  ]) {
    assert.ok(VARIANTS_CSS.includes(fragment), `CSS carries ${fragment}`);
  }
  const declared = new Set([...VARIANTS_CSS.matchAll(/(?:^|[{;])\s*(--[a-z0-9-]+)\s*:/g)].map((m) => m[1]));
  assert.deepEqual(
    [...declared].sort(),
    [],
    'the stylesheet declares no custom property: every token is inherited from the page block',
  );
  for (const rule of VARIANTS_CSS.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (rule[1].includes('.ref')) assert.ok(!rule[2].includes('var(--kd-accent)'), `no --kd-accent in ${rule[1].trim()}`);
  }
  const noRefHtml = renderVariantsPage(realManifest, realManifest.mockups.find((m) => m.folder === 'first_order_ui'), {}, realAssets);
  assert.ok(!noRefHtml.includes('.refs{margin'), 'reference-less page omits the .refs CSS');
  const refHtml = renderVariantsPage(realManifest, realManifest.mockups.find((m) => m.folder === 'gundam_ui'), {}, realAssets);
  assert.ok(refHtml.includes('.refs{margin'), 'reference-bearing page carries the .refs CSS');
});

test('reference accessibility: labelledby resolves, alt/lazy/async, paired dimensions, safe chrome', () => {
  const clipTheme = realManifest.mockups.find((m) => m.folder === 'cyberpunk_ui');
  const gundamHtml = renderVariantsPage(realManifest, realManifest.mockups.find((m) => m.folder === 'gundam_ui'), {}, realAssets);
  const clipHtml = renderVariantsPage(realManifest, clipTheme, {}, realAssets);
  for (const html of [gundamHtml, clipHtml]) {
    assert.ok(html.includes('aria-labelledby="refs-heading"'));
    assert.ok(html.includes('<h2 id="refs-heading">'));
    assert.equal(matchesOf(html, /<h1\b/g).length, 1);
    const section = html.slice(html.indexOf('<section class="refs"'), html.indexOf('</section>', html.indexOf('<section class="refs"')));
    for (const img of section.matchAll(/<img\b[^>]*>/g)) {
      const tag = img[0];
      assert.ok(/alt="[^"]+"/.test(tag), 'img has a non-empty alt');
      assert.ok(/loading="lazy"/.test(tag));
      assert.ok(/decoding="async"/.test(tag));
      assert.equal(/width="/.test(tag), /height="/.test(tag), 'width and height are paired');
    }
    for (const label of section.matchAll(/class="ref-open ref-clip"[^>]*aria-label="([^"]*)"/g)) {
      assert.ok(label[1].endsWith(' video)'), `clip label names the type: ${label[1]}`);
      assert.ok(section.includes('<span class="ref-play" aria-hidden="true">'));
    }
    const between = html.slice(html.indexOf('</header>'), html.indexOf('<main class="rows">'));
    assert.ok(!/<script\b|<button\b|\son\w+\s*=|javascript:/i.test(between), 'static markup only');
  }
});

test('reference links resolve on disk after decoding, spaces and parentheses included', () => {
  for (const folder of ['gundam_ui', 'cyberpunk_ui']) {
    const theme = realManifest.mockups.find((m) => m.folder === folder);
    const html = renderVariantsPage(realManifest, theme, {}, realAssets);
    const start = html.indexOf('<section class="refs"');
    const section = html.slice(start, html.indexOf('</section>', start));
    const base = `https://x.test/${folder}/variants.html`;
    const urls = [...section.matchAll(/(?:href|src)="([^"]*)"/g)].map((m) => m[1]);
    assert.ok(urls.length > 0);
    for (const url of urls) {
      const rel = decodeURIComponent(new URL(url, base).pathname).replace(/^\//, '');
      assert.ok(existsSync(join(root, rel)), `${folder}: ${url} resolves to ${rel}`);
    }
  }
});

test('reference determinism: same assets byte-identical, reversed Map order identical', () => {
  const theme = realManifest.mockups.find((m) => m.folder === 'wipeout_ui');
  const first = renderVariantsPage(realManifest, theme, {}, realAssets);
  assert.equal(renderVariantsPage(realManifest, theme, {}, realAssets), first);
  const reversed = {
    notes: new Map([...realAssets.notes.entries()].reverse()),
    sizes: new Map([...realAssets.sizes.entries()].reverse()),
  };
  assert.equal(renderVariantsPage(realManifest, theme, {}, reversed), first);
});

test('reference data never leaks into the catalogue: no basename, no references key, anchors unchanged', () => {
  const index = buildComponentIndex(realManifest, { readmeTexts: {}, pageTexts: {} });
  const html = renderCatalogue(realManifest);
  const json = renderCatalogueJson(realManifest, index.counts.components);
  for (const theme of realManifest.mockups) {
    for (const refPath of theme.references ?? []) {
      const base = refPath.slice(refPath.lastIndexOf('/') + 1);
      assert.ok(!html.includes(base), `index.html has no ${base}`);
      assert.ok(!json.includes(base), `catalogue.json has no ${base}`);
    }
  }
  assert.ok(!json.includes('"references"'), 'no references key in catalogue.json');
  const grid = html.slice(html.indexOf('<main class="grid" id="grid">'), html.indexOf('</main>'));
  assert.equal([...grid.matchAll(/href="[^"]*\/variants\.html"/g)].length, liveThemeFolders(realManifest).length, 'one card variants anchor per live theme');
});

test('the back link is owned by the shared rule, not VARIANTS_CSS (Phase 29)', () => {
  assert.ok(!VARIANTS_CSS.includes('.back{'));
});
