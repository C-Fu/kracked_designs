import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import { SHELF_CSS, renderShelf, renderUpcomingPage, shelfModel } from './upcoming.mjs';
import { EMPTY_PLANNED_FILE, loadPlanned } from './planned.mjs';
import { loadThemes } from './themes.mjs';
import { GENERATED_MARK } from './html.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const countOf = (haystack, needle) => haystack.split(needle).length - 1;

// The real shelf surfaces and the real default theme, read once.
const realManifest = JSON.parse(readFileSync(join(root, 'mockups.json'), 'utf8'));
const realPlanned = await loadPlanned(root);
const realThemeFile = await loadThemes(root);

/** Minimal valid planned row, overridable per test. */
function row(overrides = {}) {
  return {
    id: 'demo_ui',
    title: 'Demo',
    subtitle: 'Demo subtitle',
    density: 'consumer',
    tags: ['demo'],
    palette: ['#FFFFFF'],
    order: 1,
    ...overrides,
  };
}

function plannedFile(...rows) {
  return { schemaVersion: 1, planned: rows };
}

/** Minimal manifest entry: live with a page by default. */
function entry(overrides = {}) {
  return {
    id: 'live_ui',
    folder: 'live_ui',
    title: 'Live',
    subtitle: 'Live subtitle',
    density: 'consumer',
    tags: ['live'],
    palette: ['#111111', '#222222'],
    order: 1,
    status: 'live',
    pages: ['index.html'],
    ...overrides,
  };
}

function manifestWith(...entries) {
  return { schemaVersion: 1, mockups: entries };
}

/** Base fixture: two live, one seed, two planned rows (one with components). */
const MANIFEST = manifestWith(
  entry({ id: 'live_a_ui', folder: 'live_a_ui', title: 'Live A', order: 30, palette: ['#A1A1A1', '#B2B2B2', '#C3C3C3', '#D4D4D4'] }),
  entry({ id: 'seed_ui', folder: 'seed_ui', title: 'Seed', order: 20, status: 'seed', pages: [], palette: ['#000001'] }),
  entry({ id: 'live_b_ui', folder: 'live_b_ui', title: 'Live B', order: 10, palette: ['#B1B1B1'] }),
);
const PLANNED = plannedFile(
  row({ id: 'planned_a_ui', title: 'Planned A', order: 5, tags: ['one', 'two'], palette: ['#0A0B0C', '#0D0E0F'], components: ['A_B', 'C_D'] }),
  row({ id: 'planned_b_ui', title: 'Planned B', order: 6, palette: ['#101112'] }),
);

test('SHELF_CSS carries the shelf rules and no page-local shell', () => {
  assert.match(SHELF_CSS, /\.shelf-card\{/);
  assert.match(SHELF_CSS, /\.shelf-strip-swatch span\{display:block;width:6px;height:10px;background:var\(--c\)\}/);
  assert.doesNotMatch(SHELF_CSS, /\.shelf-root/);
  assert.doesNotMatch(SHELF_CSS, /\.page\{/);
  assert.doesNotMatch(SHELF_CSS, /#[0-9A-Fa-f]{6}\b/); // tokens only, never a literal hex
});

test('status is derived from the manifest: Planned, Seeded, Building, and live drains', () => {
  const manifest = manifestWith(
    entry({ id: 'seed_ui', folder: 'seed_ui', status: 'seed', pages: [], order: 2 }),
    // A draft in progress has pages - it must still be Building only, never live.
    entry({ id: 'draft_ui', folder: 'draft_ui', status: 'draft', pages: ['index.html'], order: 3 }),
    entry({ id: 'live_ui', folder: 'live_ui', status: 'live', order: 4 }),
  );
  const model = shelfModel(
    manifest,
    plannedFile(row({ id: 'planned_ui', order: 1 }), row({ id: 'live_ui', order: 5 })),
  );
  assert.deepEqual(
    model.items.map((item) => [item.id, item.status]),
    [
      ['planned_ui', 'Planned'],
      ['seed_ui', 'Seeded'],
      ['draft_ui', 'Building'],
    ],
  );
  assert.ok(!model.items.some((item) => item.id === 'live_ui'), 'a live theme must drain out of the shelf');
  assert.equal(model.live, 1);
  // The draft is one Building card and nothing else: live (1) + shelf (3), never 5.
  assert.equal(model.total, 4);
  assert.equal(model.percent, 25);
  assert.deepEqual(model.recentlyShipped.map((entry) => entry.folder), ['live_ui']);
});

test('the merge holds the seed exactly once and sorts by order then id for reversed input', () => {
  const manifest = manifestWith(
    entry({ id: 'seed_ui', folder: 'seed_ui', status: 'seed', pages: [], order: 7 }),
    entry({ id: 'other_ui', folder: 'other_ui', status: 'seed', pages: [], order: 3 }),
  );
  const file = plannedFile(
    row({ id: 'b_ui', order: 5 }),
    row({ id: 'a_ui', order: 1 }),
    row({ id: 'seed_ui', order: 9 }), // drained by the manifest seed
  );
  const model = shelfModel(manifest, file);
  assert.deepEqual(model.items.map((item) => item.id), ['a_ui', 'other_ui', 'b_ui', 'seed_ui']);
  assert.equal(model.items.filter((item) => item.id === 'seed_ui').length, 1);
  assert.equal(model.items.find((item) => item.id === 'seed_ui').source, 'manifest');
});

test('compact anatomy: index cards linking to the page anchor, no chips, no card/folder hooks', () => {
  const model = shelfModel(MANIFEST, PLANNED);
  const html = renderShelf(model);
  assert.equal(model.items.length, 3);
  for (const item of model.items) {
    assert.ok(html.includes(`<li class="shelf-card shelf-card-compact" id="${item.id}">`), item.id);
  }
  assert.equal((html.match(/<h3 class="shelf-card-title">/g) || []).length, 3);
  assert.equal((html.match(/<h2 class="shelf-card-title">/g) || []).length, 0);
  assert.ok(html.includes('href="upcoming.html#planned_a_ui"'));
  assert.ok(html.includes('href="upcoming.html#seed_ui"'));
  assert.ok(html.includes('href="upcoming.html#planned_b_ui"'));
  assert.ok(!html.includes('shelf-chips'), 'compact cards never render component chips');
  assert.ok(!html.includes('shelf-ref'), 'compact cards never render the reference link');
  assert.ok(!html.includes('tabindex'), 'compact cards are not deep-link targets');
  assert.ok(!/class="card[\s"]/.test(html));
  assert.ok(!html.includes('data-folder'));
  assert.ok(!html.includes('data-density'));
  assert.ok(!html.includes('<button'));
  assert.ok(!html.includes('<script'));
  assert.ok(!html.includes('pushState') && !html.includes('replaceState') && !html.includes('location.hash'));
  assert.ok(html.includes('<h2 class="shelf-heading" id="upcoming-heading">Upcoming themes</h2>'));
  assert.ok(html.includes('class="shelf-page-link" href="upcoming.html"'));
});

test('detailed anatomy: h2 titles, deep-link targets, chips only where declared, seed reference only', () => {
  const model = shelfModel(MANIFEST, PLANNED);
  const html = renderShelf(model, { detailed: true });
  assert.equal((html.match(/<h2 class="shelf-card-title">/g) || []).length, 3);
  assert.equal((html.match(/<h3 class="shelf-card-title">/g) || []).length, 0);
  assert.equal((html.match(/ tabindex="-1"/g) || []).length, 3);
  assert.ok(html.includes('<ul class="shelf-grid shelf-grid-detailed">'));
  assert.equal((html.match(/class="shelf-chips"/g) || []).length, 1);
  assert.ok(html.includes('aria-label="Planned components"'));
  assert.ok(html.includes('<li class="shelf-chip">A_B</li>'));
  assert.ok(html.includes('<li class="shelf-chip">C_D</li>'));
  assert.equal((html.match(/class="shelf-ref"/g) || []).length, 1);
  assert.ok(html.includes('<a class="shelf-ref" href="references/INDEX.md">Reference index'));
  assert.ok(!html.includes('<h2 class="shelf-heading"'), 'the page owns the h1');
  assert.ok(!html.includes('shelf-page-link'));
});

test('the seeded reference link carries referenceAttrs verbatim, and only when passed', () => {
  const model = shelfModel(MANIFEST, PLANNED);
  const plain = renderShelf(model, { detailed: true });
  assert.ok(!plain.includes('data-readme'));
  const aware = renderShelf(model, {
    detailed: true,
    referenceAttrs: ' data-readme="references" data-readme-anchor="index"',
  });
  assert.ok(aware.includes('<a class="shelf-ref" href="references/INDEX.md" data-readme="references" data-readme-anchor="index">'));
});

test('swatches render 1-6 spans per card in data order with hex title text', () => {
  const model = shelfModel(MANIFEST, PLANNED);
  const html = renderShelf(model);
  const card = (id) => html.split(`id="${id}"`)[1].split('</li>')[0];
  const swatches = (block) => [...block.matchAll(/<span class="shelf-sw" style="--c:(#[0-9A-Fa-f]{6})" title="(#[0-9A-Fa-f]{6})"><\/span>/g)].map((m) => m[1]);
  assert.deepEqual(swatches(card('planned_a_ui')), ['#0A0B0C', '#0D0E0F']);
  assert.deepEqual(swatches(card('planned_b_ui')), ['#101112']);
  assert.deepEqual(swatches(card('seed_ui')), ['#000001']);
  assert.equal((html.match(/class="shelf-sw"/g) || []).length, 4);
  for (const match of html.matchAll(/style="--c:(#[0-9A-Fa-f]{6})" title="(#[0-9A-Fa-f]{6})"/g)) {
    assert.equal(match[1], match[2], 'the title must repeat the swatch hex');
  }
});

test('the meter rounds the live share and exposes exact progressbar semantics', () => {
  const manyLive = Array.from({ length: 21 }, (_, i) => entry({ id: `live${i}_ui`, folder: `live${i}_ui`, order: 100 + i }));
  const manyPlanned = Array.from({ length: 17 }, (_, i) => row({ id: `planned${i}_ui`, order: i + 1 }));
  const model = shelfModel(manifestWith(...manyLive), plannedFile(...manyPlanned));
  assert.equal(model.live, 21);
  assert.equal(model.shelf, 17);
  assert.equal(model.total, 38);
  assert.equal(model.percent, 55);
  const html = renderShelf(model);
  assert.ok(html.includes('role="progressbar" aria-label="Themes live" aria-valuemin="0" aria-valuemax="38" aria-valuenow="21" aria-valuetext="21 of 38 themes live"'));
  assert.ok(html.includes('<span class="shelf-meter-fill" style="width:55%"></span>'));
  assert.ok(html.includes('<span>Themes live</span><span>21 / 38</span>'));
});

test('the meter is omitted only when there is nothing at all', () => {
  const model = shelfModel(manifestWith(), EMPTY_PLANNED_FILE);
  assert.equal(model.total, 0);
  assert.equal(model.percent, 0);
  const html = renderShelf(model);
  assert.ok(!html.includes('shelf-meter'));
  assert.ok(!html.includes('shelf-strip'));
});

test('the strip shows the three newest live themes, descending with a folder tie-break', () => {
  const manifest = manifestWith(
    entry({ id: 'low_ui', folder: 'low_ui', title: 'Low', order: 1, palette: ['#111111'] }),
    entry({ id: 'zz_ui', folder: 'zz_ui', title: 'Zed', order: 2, palette: ['#222222'] }),
    entry({ id: 'aa_ui', folder: 'aa_ui', title: 'Aye', order: 2, palette: ['#333333'] }),
    entry({ id: 'top_ui', folder: 'top_ui', title: 'Top', order: 4, palette: ['#444444', '#555555', '#666666', '#777777'] }),
  );
  const model = shelfModel(manifest, EMPTY_PLANNED_FILE);
  assert.deepEqual(model.recentlyShipped.map((e) => e.folder), ['top_ui', 'aa_ui', 'zz_ui']);
  const html = renderShelf(model);
  const hrefs = [...html.matchAll(/<a href="([a-z_]+)\/" target="_blank" rel="noopener">/g)].map((m) => m[1]);
  assert.deepEqual(hrefs, ['top_ui', 'aa_ui', 'zz_ui']);
  // each item carries a mini strip capped at three colours
  const top = html.split('href="top_ui/"')[1].split('</a>')[0];
  assert.equal((top.match(/<span style="--c:#[0-9A-Fa-f]{6}"><\/span>/g) || []).length, 3);
  assert.equal((html.match(/class="shelf-strip-sep"/g) || []).length, 2);
});

test('the strip degrades honestly: two themes render two, zero render none', () => {
  const two = manifestWith(entry({ id: 'a_ui', folder: 'a_ui', order: 1 }), entry({ id: 'b_ui', folder: 'b_ui', order: 2 }));
  const htmlTwo = renderShelf(shelfModel(two, EMPTY_PLANNED_FILE));
  assert.equal((htmlTwo.match(/target="_blank"/g) || []).length, 2);
  assert.equal((htmlTwo.match(/class="shelf-strip-sep"/g) || []).length, 1);
  const htmlZero = renderShelf(shelfModel(manifestWith(), EMPTY_PLANNED_FILE));
  assert.ok(!htmlZero.includes('shelf-strip'));
  assert.ok(!htmlZero.includes('Latest in the catalogue:'));
});

test('the count summary keeps the fixed bucket order and drops zero buckets', () => {
  const manifest = manifestWith(
    entry({ id: 'seed_ui', folder: 'seed_ui', status: 'seed', pages: [], order: 2 }),
    entry({ id: 'draft_ui', folder: 'draft_ui', status: 'draft', pages: [], order: 3 }),
  );
  const model = shelfModel(manifest, plannedFile(row({ id: 'planned_ui', order: 1 })));
  assert.deepEqual(model.counts, { planned: 1, seeded: 1, building: 1 });
  assert.equal(model.countSummary, '1 planned · 1 seeded · 1 building');
  const seeded = shelfModel(manifestWith(entry({ folder: 'seed_ui', status: 'seed', pages: [] })), plannedFile(row({ id: 'other', order: 2 })));
  assert.equal(seeded.countSummary, '1 planned · 1 seeded');
  assert.equal(shelfModel(manifestWith(), EMPTY_PLANNED_FILE).countSummary, '');
});

test('the legend lists all three statuses only while the shelf is non-empty', () => {
  const full = renderShelf(shelfModel(MANIFEST, PLANNED));
  assert.ok(full.includes('<ul class="shelf-legend">'));
  const meanings = ['concept only', 'reference material exists', 'mockup in progress'];
  let cursor = -1;
  for (const meaning of meanings) {
    const at = full.indexOf(meaning);
    assert.ok(at > cursor, `${meaning} out of order`);
    cursor = at;
  }
  assert.ok(full.includes('shelf-badge-planned">Planned</span> concept only'));
  assert.ok(full.includes('shelf-badge-seeded">Seeded</span> reference material exists'));
  assert.ok(full.includes('shelf-badge-building">Building</span> mockup in progress'));
  const empty = renderShelf(shelfModel(manifestWith(), EMPTY_PLANNED_FILE));
  assert.ok(!empty.includes('shelf-legend'));
});

test('the empty state is permanent, exact and differs per tier, never an empty string', () => {
  const emptyModel = shelfModel(manifestWith(), EMPTY_PLANNED_FILE);
  const compact = renderShelf(emptyModel);
  assert.notEqual(compact, '');
  assert.ok(compact.includes('<h3 class="shelf-empty-heading">Every planned theme is live</h3>'));
  assert.ok(compact.includes('Nothing is waiting in the pipeline. <a href="#grid">Browse the catalogue grid</a>'));
  assert.ok(!compact.includes('shelf-grid'));
  const detailed = renderShelf(emptyModel, { detailed: true });
  assert.notEqual(detailed, '');
  assert.ok(detailed.includes('<h2 class="shelf-empty-heading">No themes are planned right now</h2>'));
  assert.ok(detailed.includes('Every concept in the pipeline has shipped. <a href="index.html">Browse the catalogue</a> or the <a href="components.html">component index</a>.'));
  assert.ok(!detailed.includes('shelf-grid'));
});

test('every data value is escaped, never markup', () => {
  const hostile = '<img src=x onerror=1>';
  const manifest = manifestWith(
    entry({
      id: 'seed_ui',
      folder: 'seed_ui',
      title: `Seed ${hostile}`,
      subtitle: 'He said "hi" & left',
      tags: [`<b>${hostile}</b>`],
      palette: ['#000000'],
      status: 'seed',
      pages: [],
      order: 2,
    }),
  );
  const file = plannedFile(
    row({
      id: 'planned_ui',
      title: `Planned ${hostile}`,
      subtitle: `Sub ${hostile} "quoted"`,
      tags: [`${hostile}`],
      components: [`${hostile}"`],
      order: 1,
    }),
  );
  for (const html of [renderShelf(shelfModel(manifest, file)), renderShelf(shelfModel(manifest, file), { detailed: true })]) {
    assert.ok(!html.includes('<img'), 'hostile markup must never survive');
    assert.ok(!html.includes('<b>'));
    assert.ok(html.includes('&lt;img src=x onerror=1&gt;'));
    assert.ok(html.includes('&quot;'));
    assert.ok(html.includes('&amp;'));
  }
  const detailed = renderShelf(shelfModel(manifest, file), { detailed: true });
  assert.ok(detailed.includes('&lt;img src=x onerror=1&gt;&quot;</li>'), 'component chip escaped');
});

test('rendering is deterministic and LF-only', () => {
  const model = shelfModel(MANIFEST, PLANNED);
  const first = renderShelf(model, { detailed: true, referenceAttrs: ' data-readme="references"' });
  const second = renderShelf(model, { detailed: true, referenceAttrs: ' data-readme="references"' });
  assert.equal(first, second);
  assert.ok(!first.includes('\r'));
});

/* --------------------------------------------------------------------------
 * The upcoming.html page shell.
 * ------------------------------------------------------------------------ */

const CORPUS = { references: '# Reference index\n\nSome documentation.\n' };

test('upcoming page: generated mark in the head, keyless theme block, one h1 and the exact subtitle', () => {
  const html = renderUpcomingPage(MANIFEST, PLANNED, realThemeFile, {});
  const mark = html.indexOf(GENERATED_MARK);
  assert.ok(mark >= 0 && mark < 2048, 'GENERATED_MARK inside the first 2048 chars');
  assert.ok(html.includes(':root {'), 'the keyless default theme block');
  assert.ok(!html.includes('data-theme'), 'never a keyed theme selector');
  assert.equal(countOf(html, '<h1'), 1, 'exactly one h1');
  assert.ok(html.includes('<h1 id="upcoming-heading">Upcoming themes</h1>'));
  assert.ok(
    html.includes(
      '<p class="subtitle">Every concept queued for the catalogue, with its palette, tags and planned components. Status follows the manifest - there are no dates here.</p>',
    ),
    'exact subtitle',
  );
});

test('upcoming page: the empty shelf renders its permanent empty state with no cards', () => {
  const html = renderUpcomingPage(realManifest, realPlanned, realThemeFile, {});
  const model = shelfModel(realManifest, realPlanned);
  assert.equal(model.items.length, 0, 'the shelf is fully drained');
  for (const item of model.items) {
    assert.equal(countOf(html, `id="${item.id}"`), 1, `one anchor target per item: ${item.id}`);
  }
  assert.equal(countOf(html, 'class="shelf-card shelf-card-detailed"'), model.items.length);
  assert.ok(html.includes('No themes are planned right now'), 'the permanent empty state is rendered');
});

test('upcoming page: the reader is composed only when a Seeded card exists', () => {
  const withSeed = renderUpcomingPage(MANIFEST, PLANNED, realThemeFile, CORPUS);
  assert.equal(countOf(withSeed, '<template data-readme='), 1, 'one baked template');
  assert.equal(countOf(withSeed, '<script>'), 1, 'one classic script');
  assert.ok(withSeed.includes('data-readme="references"'));

  const noSeed = renderUpcomingPage(manifestWith(entry()), EMPTY_PLANNED_FILE, realThemeFile, CORPUS);
  assert.equal(countOf(noSeed, '<template data-readme='), 0, 'no Seeded card, no template');
  assert.equal(countOf(noSeed, '<script>'), 0, 'no Seeded card, no script');
  assert.ok(!noSeed.includes('<dialog'));
});

test('upcoming page: the Seeded reference link points at the real file without a corpus', () => {
  const html = renderUpcomingPage(MANIFEST, PLANNED, realThemeFile);
  assert.ok(html.includes('<a class="shelf-ref" href="references/INDEX.md">Reference index'));
  assert.ok(!html.includes('data-readme="references"'), 'no reader attributes without a baked corpus');
});

test('upcoming page: no grid hooks, no bare card token, LF only, deterministic', () => {
  const first = renderUpcomingPage(MANIFEST, PLANNED, realThemeFile, CORPUS);
  const second = renderUpcomingPage(MANIFEST, PLANNED, realThemeFile, CORPUS);
  assert.equal(first, second);
  assert.ok(!first.includes('\r'), 'LF only');
  assert.ok(!first.includes('class="card"'), 'never the root card token');
  assert.ok(!first.includes('data-folder'));
  assert.ok(!first.includes('data-density'));
});
