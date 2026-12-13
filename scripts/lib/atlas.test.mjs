/**
 * The atlas renderer contract (Phase 47, ATLAS-01/02/04; Phase 48 extends it
 * with ATLAS-03/05: the contrast mini-matrix, both payloads and the guarded
 * copy script).
 *
 * Every expectation is derived from the engine or the fixture - manifest
 * order from liveThemeFolders, chip order from TOKEN_KEYS, ink from
 * contrastRatio/round2, the effect caption from resolveEffects ->
 * effectSignature -> signatureText, matrix order from MATRIX, payloads from
 * renderDeclarations/canonicalTokenValue - so no test pins a pasted page of
 * atlas output and a renderer drift cannot rubber-stamp itself.
 *
 * Phase 49 (ATLAS-07) adds the renderer contract pin: a committed fixture of
 * per-theme card digests (`fixtures/atlas-contract.json`), written only under
 * KD_RECORD_ATLAS_CONTRACT=1, plus the pin test that fails by theme name and a
 * distinctness guard against a degenerate card split. The phase's success
 * criteria map to this file: criterion 2 (renderer contract) to the contract
 * pin, criterion 3 (determinism) to the determinism test, criterion 4 (engine
 * parity) to the matrix ratio-parity test and criterion 5 (no-JS completeness)
 * to the no-JS completeness test.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { ATLAS_COPY_SCRIPT, ATLAS_CSS, renderAtlasPage } from './atlas.mjs';
import {
  TOKEN_KEYS,
  TOKEN_SPEC,
  canonicalTokenValue,
  contrastRatio,
  EFFECT_DEFAULTS,
  EFFECT_PATHS,
  liveThemeFolders,
  loadThemes,
  MATRIX,
  renderDeclarations,
  renderPageThemeCss,
  resolveEffects,
  round2,
  themeEntries,
} from './themes.mjs';
import { effectSignature, signatureText } from './theme-preview.mjs';
import { esc, GENERATED_MARK } from './html.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const countOf = (haystack, needle) => haystack.split(needle).length - 1;
const matchesOf = (haystack, re) => [...haystack.matchAll(re)];

// The real inputs, read once: the atlas is a data-driven page, so the shell
// and grid tests run against the shipped manifest and theme file.
const realManifest = JSON.parse(readFileSync(join(root, 'mockups.json'), 'utf8'));
const realThemeFile = await loadThemes(root);

/** Complete valid token set, overridable per case (mirrors themes.test.mjs). */
function tokens(overrides = {}) {
  return {
    background: '#0b0b0f',
    surface: '#16161d',
    border: '#6b6b78',
    text: '#f2f2f5',
    textMuted: '#a0a0ab',
    accent: '#ff5c00',
    accentAlt: '#00d4ff',
    radius: '8px',
    fontSans: 'Inter, sans-serif',
    fontMono: '"JetBrains Mono", monospace',
    ...overrides,
  };
}

/** Minimal manifest entry: live with one page by default. */
function entry(overrides = {}) {
  return {
    id: 'demo_ui',
    folder: 'demo_ui',
    title: 'Demo',
    subtitle: '',
    density: 'consumer',
    tags: [],
    palette: ['#FFFFFF'],
    pages: [{ path: 'index.html', label: 'Main', variant: 'default', default: true }],
    order: 1,
    status: 'live',
    ...overrides,
  };
}

const manifestWith = (...mockups) => ({ schemaVersion: 1, mockups });

/** A one-theme theme file carrying the fixture token set. */
function themeWith(themeTokens = tokens()) {
  return { defaultTheme: 'demo_ui', themes: { demo_ui: themeTokens } };
}

/** The first card's markup, from its opening tag to its closing tag. */
function cardOf(html) {
  const start = html.indexOf('<li class="atlas-card"');
  assert.ok(start >= 0, 'a card is rendered');
  const end = html.indexOf('</li>', start);
  assert.ok(end > start, 'the card closes');
  return html.slice(start, end);
}

/** The token chip list inside one card (never the metadata footer). */
function chipListOf(card) {
  const start = card.indexOf('<dl class="atlas-tokens"');
  assert.ok(start >= 0, 'the chip grid is rendered');
  return card.slice(start, card.indexOf('</dl>', start));
}

/** The metadata footer inside one card. */
function metaOf(card) {
  const start = card.indexOf('<dl class="atlas-meta"');
  assert.ok(start >= 0, 'the metadata footer is rendered');
  return card.slice(start, card.indexOf('</dl>', start));
}

/** Unescape the five entities esc() emits (amp last, so `&amp;lt;` stays literal). */
const unescapeHtml = (s) =>
  s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

/** Every card's markup, from just after its opening tag to before its closing tag. */
function cardsOf(html) {
  return html
    .split('<li class="atlas-card" ')
    .slice(1)
    .map((chunk) => chunk.slice(0, chunk.indexOf('</li>')));
}

/** The contrast mini-matrix inside one card (never the chip or meta lists). */
function matrixOf(card) {
  const start = card.indexOf('<dl class="atlas-matrix"');
  assert.ok(start >= 0, 'the matrix is rendered');
  return card.slice(start, card.indexOf('</dl>', start));
}

/** One matrix pair row, from its data-pair attribute to the row's close. */
function pairRowOf(card, pairId) {
  const start = card.indexOf(`data-pair="${pairId}"`);
  assert.ok(start >= 0, `${pairId} row`);
  return card.slice(start, card.indexOf('</div>', start));
}

/** One hidden payload's unescaped text content for a card. */
function payloadOf(card, kind) {
  const match = new RegExp(`<code class="atlas-payload" data-payload="${kind}" hidden>([\\s\\S]*?)</code>`).exec(card);
  assert.ok(match, `${kind} payload`);
  return unescapeHtml(match[1]);
}

/** The shipped token set per live theme key, read once from the real inputs. */
const tokensByKey = new Map(themeEntries(realManifest, realThemeFile).map((entry) => [entry.key, entry.tokens]));

/** The colour tokens, in TOKEN_KEYS order, from the token contract itself. */
const COLOR_TOKENS = TOKEN_KEYS.filter((token) => TOKEN_SPEC[token].kind === 'color');

/**
 * The engine's ink choice for one colour chip: the better rounded contrast of
 * the theme's text or background, background on a tie (strict `>`).
 */
function inkFor(themeTokens, token) {
  const chip = canonicalTokenValue(token, themeTokens[token]);
  const text = canonicalTokenValue('text', themeTokens.text);
  const background = canonicalTokenValue('background', themeTokens.background);
  return round2(contrastRatio(text, chip)) > round2(contrastRatio(background, chip)) ? text : background;
}

/** The engine's own effect caption for one theme's authored effects. */
function captionFor(key, effects) {
  const resolved = resolveEffects(key, effects);
  const byPath = {};
  for (const path of EFFECT_PATHS) {
    const [family, field] = path.split('.');
    byPath[path] = resolved[family][field];
  }
  const { signature, active } = effectSignature(byPath, EFFECT_PATHS, EFFECT_DEFAULTS);
  return signatureText(signature, active);
}

const CONTRACT = join(root, 'scripts', 'lib', 'fixtures', 'atlas-contract.json');
const sha256 = (value) => createHash('sha256').update(value).digest('hex');
/** The ordered per-theme card digest map for one rendered atlas. */
function cardDigests(html) {
  const keys = matchesOf(html, /<li class="atlas-card" id="([^"]+)"/g).map((match) => match[1]);
  const cards = cardsOf(html);
  assert.equal(cards.length, keys.length, 'one card per key');
  assert.ok(keys.length > 0, 'the atlas has cards');
  const content = cards.map((card) => card.slice(card.indexOf('>') + 1));
  return Object.fromEntries(keys.map((key, index) => [key, sha256(content[index])]));
}

test('page shell: GENERATED_MARK, one h1, the default theme block and one guarded script', () => {
  const html = renderAtlasPage(realManifest, realThemeFile);
  assert.ok(html.startsWith('<!doctype html>'));
  assert.ok(html.includes(GENERATED_MARK), 'the generated mark is in the head');
  assert.equal(matchesOf(html, /<h1\b/g).length, 1, 'exactly one h1');
  assert.equal(countOf(html, renderPageThemeCss(realThemeFile)), 1, 'exactly one default theme block');
  assert.equal(countOf(html, '<script>'), 1, 'exactly one copy script');
  assert.ok(!html.includes('<noscript'), 'no noscript either');
  assert.ok(!html.includes('\r'), 'LF only');
});

test('card grid: one card per live theme in manifest order', () => {
  const html = renderAtlasPage(realManifest, realThemeFile);
  const ids = matchesOf(html, /<li class="atlas-card" id="([^"]+)">/g).map((match) => match[1]);
  assert.deepEqual(ids, liveThemeFolders(realManifest), 'cards follow manifest order');
  assert.equal(countOf(html, '<h2 class="atlas-card-title">'), ids.length, 'one title per card');
});

test('card anatomy: ten chips in TOKEN_KEYS order with the fixed role labels', () => {
  const card = cardOf(renderAtlasPage(manifestWith(entry()), themeWith()));
  const chips = chipListOf(card);
  assert.deepEqual(
    matchesOf(chips, /data-token="([^"]+)"/g).map((match) => match[1]),
    [...TOKEN_KEYS],
    'chips iterate the token contract',
  );
  assert.deepEqual(matchesOf(chips, /<dt>([^<]+)<\/dt>/g).map((match) => match[1]), [
    'Background',
    'Surface',
    'Border',
    'Text',
    'Text muted',
    'Accent',
    'Accent alt',
    'Radius',
    'Font sans',
    'Font mono',
  ]);
});

test('colour chip ink is the engine\'s max-contrast choice, background on a tie', () => {
  const themeTokens = tokens();
  const card = cardOf(renderAtlasPage(manifestWith(entry()), themeWith(themeTokens)));
  for (const token of COLOR_TOKENS) {
    const chip = canonicalTokenValue(token, themeTokens[token]);
    assert.ok(
      card.includes(`--chip:${chip};--chip-ink:${inkFor(themeTokens, token)}`),
      `${token}: the inline pair is the engine's derivation`,
    );
  }
  const winners = COLOR_TOKENS.map((token) =>
    inkFor(themeTokens, token) === canonicalTokenValue('text', themeTokens.text) ? 'text' : 'background',
  );
  assert.ok(winners.includes('text') && winners.includes('background'), 'the fixture exercises both branches');
});

test('palette strip mirrors the manifest palette in order, decorative and titled', () => {
  const palette = ['#FFEE00', '#B026FF', '#8B85A1', '#332D47'];
  const card = cardOf(renderAtlasPage(manifestWith(entry({ palette })), themeWith()));
  const pairs = matchesOf(card, /<span style="--c:([^"]+)" title="([^"]+)"><\/span>/g).map((match) => [match[1], match[2]]);
  assert.deepEqual(pairs, palette.map((hex) => [hex, hex]), 'manifest order, hex as both carrier and title');
  const stripStart = card.indexOf('<div class="atlas-palette"');
  assert.ok(stripStart >= 0);
  assert.ok(card.slice(stripStart, card.indexOf('</div>', stripStart)).includes('aria-hidden="true"'), 'decorative strip');
});

test('density badge is the manifest word, verbatim', () => {
  const consumer = cardOf(renderAtlasPage(manifestWith(entry()), themeWith()));
  assert.ok(consumer.includes('<span class="atlas-badge">consumer</span>'));
  const enterprise = cardOf(renderAtlasPage(manifestWith(entry({ density: 'enterprise' })), themeWith()));
  assert.ok(enterprise.includes('<span class="atlas-badge">enterprise</span>'));
});

test('metadata footer: full type stack, full radius and the engine signature', () => {
  const themed = tokens({ effects: { crt: { scanlines: 0.5 } } });
  for (const [themeTokens, effects] of [
    [themed, themed.effects],
    [tokens(), undefined],
  ]) {
    const meta = metaOf(cardOf(renderAtlasPage(manifestWith(entry()), themeWith(themeTokens))));
    assert.ok(meta.includes(`<code>${esc(themeTokens.fontSans)}</code>`), 'the full type stack');
    assert.ok(meta.includes(`<code>${esc(themeTokens.radius)}</code>`), 'the full radius');
    const caption = captionFor('demo_ui', effects);
    assert.ok(meta.includes(esc(caption)), `the engine signature: ${caption}`);
  }
  const crtMeta = metaOf(cardOf(renderAtlasPage(manifestWith(entry()), themeWith(themed))));
  assert.ok(crtMeta.includes('Signature: CRT \u00b7 active: CRT'));
  const flatMeta = metaOf(cardOf(renderAtlasPage(manifestWith(entry()), themeWith())));
  assert.ok(flatMeta.includes('Signature: none \u00b7 flat by design'));
});

test('value chips: radius full value, font chips first family with the full stack in title', () => {
  const fontSans = '"Arial Narrow", Bahnschrift, sans-serif';
  const fontMono = '"Fira Code", Consolas, monospace';
  const themeTokens = tokens({ radius: '12px', fontSans, fontMono });
  const chips = chipListOf(cardOf(renderAtlasPage(manifestWith(entry()), themeWith(themeTokens))));
  assert.ok(chips.includes('<dt>Radius</dt><dd><code>12px</code></dd>'), 'radius is the full value');
  for (const [token, stack] of [
    ['fontSans', fontSans],
    ['fontMono', fontMono],
  ]) {
    const firstFamily = stack.split(',')[0].trim();
    assert.ok(
      chips.includes(`<code title="${esc(stack)}">${esc(firstFamily)}</code>`),
      `${token}: first family shown, full stack titled`,
    );
  }
});

test('empty manifest keeps the page and shows the permanent empty state', () => {
  const html = renderAtlasPage(manifestWith(), themeWith());
  assert.ok(html.includes('No themes to compare yet'));
  assert.ok(html.includes('Browse the catalogue'));
  assert.ok(html.includes('Upcoming shelf'));
  assert.equal(matchesOf(html, /<h1\b/g).length, 1, 'the heading survives');
  assert.ok(html.includes('<p class="subtitle">'), 'the subtitle survives');
  assert.ok(!html.includes('<ul class="atlas-grid">'), 'no grid without themes');
  assert.ok(html.includes('<span class="atlas-count">0 themes</span>'), 'the count line drops the per-theme token claim');
});

test('determinism: double render, reversed theme map and reversed manifest are byte-identical', () => {
  const manifest = manifestWith(
    entry({ palette: ['#111111', '#222222'] }),
    entry({ id: 'second_ui', folder: 'second_ui', title: 'Second', order: 2, density: 'enterprise' }),
  );
  const themeFile = { defaultTheme: 'demo_ui', themes: { demo_ui: tokens(), second_ui: tokens({ background: '#101010' }) } };
  const first = renderAtlasPage(manifest, themeFile);
  assert.equal(renderAtlasPage(manifest, themeFile), first, 'double render');

  const reversedThemes = {
    defaultTheme: themeFile.defaultTheme,
    themes: Object.fromEntries(
      Object.entries(themeFile.themes)
        .reverse()
        .map(([key, value]) => [key, Object.fromEntries(Object.entries(value).reverse())]),
    ),
  };
  assert.equal(renderAtlasPage(manifest, reversedThemes), first, 'reversed theme map and token key order');

  const reversedManifest = {
    ...manifest,
    mockups: [...manifest.mockups].reverse().map((mockup) => Object.fromEntries(Object.entries(mockup).reverse())),
  };
  assert.equal(renderAtlasPage(reversedManifest, themeFile), first, 'reversed manifest array and entry key order');
});

test('ATLAS_CSS is token-only', () => {
  assert.doesNotMatch(ATLAS_CSS, /#[0-9A-Fa-f]{6}\b/, 'no literal hex colour');
  const nonToken = [...new Set(matchesOf(ATLAS_CSS, /--[\w-]+/g).map((match) => match[0]))].filter(
    (name) => !name.startsWith('--kd-'),
  );
  // Exactly the three documented inline data carriers: colour-chip ink/paint
  // and the palette swatch (the .shelf-sw --c precedent), never a palette.
  assert.deepEqual(nonToken.sort(), ['--c', '--chip', '--chip-ink']);
});

test('theme file required: no themes.json is the engine\'s named theme-missing error', () => {
  const manifest = manifestWith(entry());
  const isThemeMissing = (err) => err.code === 'theme-missing';
  assert.throws(() => renderAtlasPage(manifest, undefined), isThemeMissing, 'undefined theme file');
  assert.throws(() => renderAtlasPage(manifest, {}), isThemeMissing, 'empty theme file');
  assert.throws(() => renderAtlasPage(manifest, { defaultTheme: 'demo_ui' }), isThemeMissing, 'no theme map');
});

test('a dead defaultTheme fails by name, never renders an unstyled page', () => {
  const manifest = manifestWith(entry());
  assert.throws(
    () => renderAtlasPage(manifest, { defaultTheme: 'ghost_ui', themes: { demo_ui: tokens() } }),
    (err) =>
      err.name === 'ThemeError' &&
      err.code === 'theme-default' &&
      err.theme === 'ghost_ui' &&
      err.message.includes('defaultTheme "ghost_ui" is not a theme entry'),
    'defaultTheme outside the theme map',
  );
});

test('malformed non-default theme fails by name, never a raw TypeError', () => {
  const manifest = manifestWith(entry(), entry({ id: 'second_ui', folder: 'second_ui', title: 'Second', order: 2 }));
  const named = (code) => (err) => err.name === 'ThemeError' && err.code === code && err.theme === 'second_ui';
  const missingToken = tokens();
  delete missingToken.fontSans;
  assert.throws(
    () => renderAtlasPage(manifest, { defaultTheme: 'demo_ui', themes: { demo_ui: tokens(), second_ui: missingToken } }),
    named('theme-token-set'),
    'a missing token in a non-default theme',
  );
  assert.throws(
    () => renderAtlasPage(manifest, { defaultTheme: 'demo_ui', themes: { demo_ui: tokens(), second_ui: tokens({ background: 'not-a-hex' }) } }),
    named('theme-invalid-hex'),
    'a malformed hex in a non-default theme',
  );
});

test('matrix: eight pairs per card in MATRIX order with the fixed pair labels', () => {
  const html = renderAtlasPage(realManifest, realThemeFile);
  const cards = cardsOf(html);
  assert.equal(cards.length, liveThemeFolders(realManifest).length, 'one card per live theme');
  for (const card of cards) {
    const matrix = matrixOf(card);
    assert.deepEqual(
      matchesOf(matrix, /data-pair="([^"]+)"/g).map((match) => match[1]),
      MATRIX.map((pair) => pair.id),
      'rows iterate MATRIX',
    );
    assert.equal(countOf(matrix, '<div class="atlas-pair"'), 8, 'eight pair rows');
    // The one pinned copy contract: the dt texts scoped to the matrix - a card
    // has 21 dt elements across chips, matrix and meta.
    assert.deepEqual(matchesOf(matrix, /<dt>([^<]+)<\/dt>/g).map((match) => match[1]), [
      'Text on Background',
      'Text on Surface',
      'Text muted on Background',
      'Text muted on Surface',
      'Accent on Background',
      'Background on Accent',
      'Border on Background',
      'Accent alt on Background',
    ]);
  }
});

test("matrix: every ratio equals the engine's rounded contrast for every theme and pair", () => {
  const html = renderAtlasPage(realManifest, realThemeFile);
  const keys = matchesOf(html, /<li class="atlas-card" id="([^"]+)">/g).map((match) => match[1]);
  const cards = cardsOf(html);
  assert.deepEqual(keys, liveThemeFolders(realManifest), 'cards follow manifest order');
  let comparisons = 0;
  keys.forEach((key, index) => {
    const themeTokens = tokensByKey.get(key);
    assert.ok(themeTokens, `${key} has shipped tokens`);
    for (const pair of MATRIX) {
      const row = pairRowOf(cards[index], pair.id);
      const expected = `${round2(contrastRatio(themeTokens[pair.fg], themeTokens[pair.bg])).toFixed(2)}:1`;
      assert.ok(row.includes(`<span class="atlas-ratio">${expected}</span>`), `${key} ${pair.id}: ${expected}`);
      assert.ok(row.includes(`data-fg="${pair.fg}"`), `${key} ${pair.id}: data-fg`);
      assert.ok(row.includes(`data-bg="${pair.bg}"`), `${key} ${pair.id}: data-bg`);
      assert.ok(row.includes(`data-threshold="${String(pair.minRatio)}"`), `${key} ${pair.id}: data-threshold`);
      comparisons += 1;
    }
  });
  assert.equal(comparisons, liveThemeFolders(realManifest).length * MATRIX.length, 'every theme x pair is compared');
});

test('matrix: the below marker appears exactly when the rounded ratio is under the pair minimum', () => {
  const below = (themeTokens, pair) => round2(contrastRatio(themeTokens[pair.fg], themeTokens[pair.bg])) < pair.minRatio;
  const markerOf = (pair) => `<span class="atlas-below">Below ${pair.minRatio}</span>`;
  // Dark-on-dark fixture: the failing set is derived, never a literal count.
  const fixtureTokens = tokens({ background: '#000000', text: '#101010' });
  const fixtureCard = cardOf(renderAtlasPage(manifestWith(entry()), themeWith(fixtureTokens)));
  let failing = 0;
  for (const pair of MATRIX) {
    const isBelow = below(fixtureTokens, pair);
    if (isBelow) failing += 1;
    assert.equal(pairRowOf(fixtureCard, pair.id).includes(markerOf(pair)), isBelow, `${pair.id}: marker iff derived`);
  }
  assert.ok(failing > 0, 'the fixture exercises the below branch');
  const html = renderAtlasPage(realManifest, realThemeFile);
  const keys = matchesOf(html, /<li class="atlas-card" id="([^"]+)">/g).map((match) => match[1]);
  cardsOf(html).forEach((card, index) => {
    const themeTokens = tokensByKey.get(keys[index]);
    for (const pair of MATRIX) {
      assert.equal(
        pairRowOf(card, pair.id).includes(markerOf(pair)),
        below(themeTokens, pair),
        `${keys[index]} ${pair.id}: marker iff derived`,
      );
    }
  });
  assert.doesNotMatch(html, /<span class="atlas-below"[^>]*title=/, 'the marker never carries a title attribute');
});

test('copy affordances: hidden in the bytes with exactly one script, last in body', () => {
  const html = renderAtlasPage(realManifest, realThemeFile);
  for (const card of cardsOf(html)) {
    assert.equal(countOf(card, '<div class="atlas-actions" hidden>'), 1, 'one hidden action row');
    assert.equal(matchesOf(card, /class="atlas-copy"[^>]*hidden>/g).length, 2, 'two hidden copy buttons');
    assert.equal(matchesOf(card, /<code class="atlas-payload" data-payload="(css|tokens)" hidden>/g).length, 2, 'two hidden payloads');
  }
  assert.equal(countOf(html, '<script>'), 1, 'exactly one script');
  const scriptStart = html.indexOf('<script>');
  assert.ok(scriptStart > html.indexOf('</main>'), 'the script follows the grid');
  assert.match(html.slice(scriptStart), /^<script>[\s\S]*<\/script>\s*<\/body>\s*<\/html>\s*$/, 'last in body');
});

test('copy script: guarded ES5 with no forbidden APIs and no interpolated data', () => {
  assert.ok(ATLAS_COPY_SCRIPT.startsWith('(function () {'), 'an IIFE');
  assert.ok(ATLAS_COPY_SCRIPT.includes('try {') && ATLAS_COPY_SCRIPT.includes('catch (e) {}'), 'guarded');
  assert.doesNotMatch(
    ATLAS_COPY_SCRIPT,
    /innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\(|new Function|fetch\(|XMLHttpRequest|localStorage|sessionStorage|history\.|location\./,
    'no forbidden API',
  );
  assert.doesNotMatch(ATLAS_COPY_SCRIPT, /=>|\bconst\b|\blet\b|`/, 'ES5 only');
  for (const fragment of [
    'kind !== "css" && kind !== "tokens"',
    'payload.textContent',
    'data-wired',
    'document.activeElement',
    'mine !== generation',
    '"Copied"',
    '"Copy failed, try again"',
    '1400',
  ]) {
    assert.ok(ATLAS_COPY_SCRIPT.includes(fragment), fragment);
  }
  for (const key of liveThemeFolders(realManifest)) {
    assert.ok(!ATLAS_COPY_SCRIPT.includes(key), `${key} is not interpolated`);
  }
  assert.ok(!ATLAS_COPY_SCRIPT.includes('--kd-'), 'no token name is interpolated');
});

test("CSS payload equals the engine's :root declaration block", () => {
  const fixtureCard = cardOf(renderAtlasPage(manifestWith(entry()), themeWith()));
  assert.equal(payloadOf(fixtureCard, 'css'), `:root {\n${renderDeclarations(tokens())}\n}`);
  const html = renderAtlasPage(realManifest, realThemeFile);
  const keys = matchesOf(html, /<li class="atlas-card" id="([^"]+)">/g).map((match) => match[1]);
  cardsOf(html).forEach((card, index) => {
    const payload = payloadOf(card, 'css');
    assert.equal(payload, `:root {\n${renderDeclarations(tokensByKey.get(keys[index]))}\n}`, `${keys[index]}: the engine block`);
    assert.ok(!payload.includes('--kdfx'), `${keys[index]}: no effect slice`);
  });
});

test('tokens payload is W3C DTCG shape with engine-canonical values for every theme', () => {
  const groupOf = { color: 'color', length: 'dimension', font: 'fontFamily' };
  const html = renderAtlasPage(realManifest, realThemeFile);
  const keys = matchesOf(html, /<li class="atlas-card" id="([^"]+)">/g).map((match) => match[1]);
  cardsOf(html).forEach((card, index) => {
    const themeTokens = tokensByKey.get(keys[index]);
    const expected = {};
    for (const token of TOKEN_KEYS) {
      const group = groupOf[TOKEN_SPEC[token].kind];
      if (!expected[group]) expected[group] = {};
      expected[group][token] = { $value: canonicalTokenValue(token, themeTokens[token]), $type: group };
    }
    const raw = payloadOf(card, 'tokens');
    const parsed = JSON.parse(raw);
    assert.deepEqual(parsed, expected, `${keys[index]}: the DTCG tree`);
    assert.deepEqual(Object.keys(parsed), ['color', 'dimension', 'fontFamily'], 'group order');
    for (const group of Object.keys(expected)) {
      assert.deepEqual(Object.keys(parsed[group]), Object.keys(expected[group]), `${group}: leaves in TOKEN_KEYS order`);
      for (const token of Object.keys(expected[group])) {
        assert.deepEqual(Object.keys(parsed[group][token]), ['$value', '$type'], `${token}: $value then $type`);
      }
    }
    assert.equal(raw, JSON.stringify(expected, null, 2), `${keys[index]}: byte-equal serialisation`);
  });
});

test('no-JS completeness: with the script removed every card keeps its content', () => {
  const html = renderAtlasPage(realManifest, realThemeFile);
  const noScript = html.replace(/<script>[\s\S]*?<\/script>/, '');
  assert.equal(countOf(noScript, '<script'), 0, 'the script is gone');
  const keys = matchesOf(noScript, /<li class="atlas-card" id="([^"]+)">/g).map((match) => match[1]);
  assert.deepEqual(keys, liveThemeFolders(realManifest), 'every card survives');
  cardsOf(noScript).forEach((card, index) => {
    assert.equal(countOf(card, 'data-token="'), 10, `${keys[index]}: ten chips`);
    assert.equal(countOf(card, 'data-pair="'), 8, `${keys[index]}: eight matrix rows`);
    assert.equal(countOf(card, 'class="atlas-ratio"'), 8, `${keys[index]}: eight ratios`);
    assert.equal(countOf(card, 'data-payload="'), 2, `${keys[index]}: both payloads`);
    assert.equal(countOf(card, '<dl class="atlas-meta">'), 1, `${keys[index]}: the metadata footer`);
    assert.ok(card.includes('<h2 class="atlas-card-title">'), `${keys[index]}: the title`);
    assert.ok(card.startsWith(`id="${keys[index]}"`), `${keys[index]}: the id`);
    assert.equal(matchesOf(card, /class="atlas-payload"[^>]*hidden>/g).length, 2, `${keys[index]}: payloads stay hidden`);
  });
});

test('record the atlas card contract (KD_RECORD_ATLAS_CONTRACT=1 only)', { skip: process.env.KD_RECORD_ATLAS_CONTRACT !== '1' }, () => {
  const fixture = {
    algorithm: 'sha256',
    recordedFrom: 'Each live theme card of atlas.html at the Phase 49 contract pin: the card markup after its opening <li class="atlas-card" id="..."> tag (the id itself is pinned separately by the ordered key list) to before its closing tag, in manifest order. A deliberate card change re-pins under Phase 50 attribution.',
    refresh: 'KD_RECORD_ATLAS_CONTRACT=1 node --test scripts/lib/atlas.test.mjs (PowerShell: $env:KD_RECORD_ATLAS_CONTRACT=1; node --test scripts/lib/atlas.test.mjs). Review the diff before committing: a deliberate card change is a reviewed refresh, never a weakened test.',
    cards: cardDigests(renderAtlasPage(realManifest, realThemeFile)),
  };
  writeFileSync(CONTRACT, `${JSON.stringify(fixture, null, 2)}\n`);
});

test('contract pin: every atlas card matches its recorded digest, by theme name', () => {
  const fixture = JSON.parse(readFileSync(CONTRACT, 'utf8'));
  assert.equal(fixture.algorithm, 'sha256', 'the pin is sha256');
  assert.equal(typeof fixture.recordedFrom, 'string', 'the pin records its provenance');
  const digests = cardDigests(renderAtlasPage(realManifest, realThemeFile));
  assert.deepEqual(Object.keys(fixture.cards), Object.keys(digests), 'the pin covers exactly the live themes in manifest order');
  for (const [key, digest] of Object.entries(digests)) {
    assert.equal(fixture.cards[key], digest, `card content changed for ${key} - if deliberate, re-pin with KD_RECORD_ATLAS_CONTRACT=1`);
  }
});

test('contract digests are distinct per theme, so the pin cannot pass on a degenerate split', () => {
  const digests = Object.values(cardDigests(renderAtlasPage(realManifest, realThemeFile)));
  assert.ok(digests.length > 1);
  assert.equal(new Set(digests).size, digests.length);
});
