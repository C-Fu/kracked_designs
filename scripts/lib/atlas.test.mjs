/**
 * The atlas renderer contract (Phase 47, ATLAS-01/02/04).
 *
 * Every expectation is derived from the engine or the fixture - manifest
 * order from liveThemeFolders, chip order from TOKEN_KEYS, ink from
 * contrastRatio/round2, the effect caption from resolveEffects ->
 * effectSignature -> signatureText - so no test pins a pasted page of atlas
 * output and a renderer drift cannot rubber-stamp itself.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { ATLAS_CSS, renderAtlasPage } from './atlas.mjs';
import {
  TOKEN_KEYS,
  TOKEN_SPEC,
  canonicalTokenValue,
  contrastRatio,
  EFFECT_DEFAULTS,
  EFFECT_PATHS,
  liveThemeFolders,
  loadThemes,
  renderPageThemeCss,
  resolveEffects,
  round2,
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
