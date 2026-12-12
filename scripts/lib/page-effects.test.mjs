/**
 * Page application wiring proofs (Phase 33, EFFECT-03).
 *
 * The effect layer reaches every generated page through one pageTheme seam;
 * these tests prove the wiring is complete and isolated, and - with the real
 * (neutral) theme file - that it moves no byte. A themed fixture (every theme
 * authors a complete effect set) exercises the open gate; the real file is the
 * inert baseline. Mockup documents are frozen sources: no effect CSS may ever
 * appear in them.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { expectedArtifacts } from './artifacts.mjs';
import { buildComponentIndex, loadComponentCorpus } from './components.mjs';
import { loadManifest } from './manifest.mjs';
import { loadReadmeCorpus } from './reader.mjs';
import { loadReferenceAssets } from './references.mjs';
import { renderThemePreview } from './theme-preview.mjs';
import { renderVariantsPage } from './variants.mjs';
import { renderLightModeCss, THEME_TOGGLE_HTML } from './render.mjs';
import {
  EFFECTS_CSS,
  EFFECT_FLAG_VARS,
  EFFECT_PATHS,
  EFFECT_READER_RESET_CSS,
  EFFECT_VARS,
  loadThemes,
  pageTheme,
  renderPageEffectCss,
  renderPageThemeCss,
  themeEntries,
} from './themes.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');

/** Every family authored at a non-neutral strength - one themed fixture. */
const FULL_EFFECTS = {
  box: { style: 'bevel', corner: 'rounded' },
  crt: { scanlines: 0.5, glow: 0.5, bloom: 0.5 },
  grain: { noise: 0.5, vignette: 0.5 },
  motion: { kind: 'roll', intensity: 0.5 },
};

let cached;
/** The real artifact inputs, built exactly as `generate` builds them. */
async function context() {
  if (!cached) {
    const manifest = await loadManifest(root);
    const corpus = await loadComponentCorpus(root, manifest);
    const componentsIndex = buildComponentIndex(manifest, corpus);
    const readmes = await loadReadmeCorpus(root, manifest, corpus.readmeTexts);
    const themeFile = await loadThemes(root);
    const referenceAssets = await loadReferenceAssets(root, manifest);
    cached = { manifest, componentsIndex, readmes, themeFile, referenceAssets };
  }
  return cached;
}

/** The real theme file with every authored effects object deleted - the neutral gate's subject. */
function neutralThemeFile(file) {
  const neutral = structuredClone(file);
  for (const key of Object.keys(neutral.themes)) delete neutral.themes[key].effects;
  return neutral;
}

/** The real theme file with every theme authoring a complete effect set. */
async function themedContext() {
  const ctx = await context();
  const themedFile = structuredClone(ctx.themeFile);
  for (const key of Object.keys(themedFile.themes)) {
    themedFile.themes[key].effects = structuredClone(FULL_EFFECTS);
  }
  return { ...ctx, themedFile };
}

function artifactsFor(ctx, themeFile) {
  return expectedArtifacts(ctx.manifest, ctx.componentsIndex, ctx.readmes, themeFile, ctx.referenceAssets);
}

/** Artifact path -> rendered HTML for one theme file. */
function renderAll(ctx, themeFile) {
  return new Map(artifactsFor(ctx, themeFile).map((artifact) => [artifact.path, artifact.render(ctx.manifest)]));
}

/** The page-theme key a generated path resolves: the folder for variants, else none. */
function pageKeyFor(path) {
  const match = /^(.+_ui)\/variants\.html$/.exec(path);
  return match ? match[1] : undefined;
}

/** Every `<style>` block's content plus inline style attribute values, joined. */
function styleContent(html) {
  return [
    ...[...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((match) => match[1]),
    ...[...html.matchAll(/style="([^"]*)"/g)].map((match) => match[1]),
  ].join('\n');
}

/** Split a stylesheet into top-level rules ({ selector, body }) by brace depth. */
function cssRules(css) {
  const rules = [];
  let depth = 0;
  let selector = '';
  let body = '';
  let inRule = false;
  for (const char of css) {
    if (!inRule) {
      if (char === '{') {
        inRule = true;
        body = '';
      } else {
        selector += char;
      }
    } else if (char === '{') {
      depth += 1;
      body += char;
    } else if (char === '}') {
      if (depth === 0) {
        rules.push({ selector: selector.trim(), body });
        selector = '';
        inRule = false;
      } else {
        depth -= 1;
        body += char;
      }
    } else {
      body += char;
    }
  }
  return rules;
}

/** The selectors that are ancestors of the fixed viewer/reader chrome. */
const FIXED_UI_ANCESTORS = new Set([
  'html',
  'body',
  ':root',
  '.page',
  '.theme-bar',
  '.theme-bar-inner',
  '.theme-control',
]);

/**
 * The subject compound of one selector part - the element the rule actually
 * styles. `:root[data-mode="light"] .console` styles `.console`; the ban
 * below is about the styled element, never every ancestor named on the way
 * there, so a palette block on :root is checked but its descendants are not.
 */
function selectorSubject(part) {
  return part.trim().split(/[\s>+~]+/).filter(Boolean).pop() || '';
}

/**
 * The containing-block makers a page ancestor must never declare. mask and
 * clip-path belong here because either one on html/body would clip the fixed
 * chrome silently (and mask also makes a containing block).
 */
const CONTAINING_BLOCK_MAKER =
  /(?:^|[;{\s])(?:filter|backdrop-filter|transform|will-change|contain|perspective|rotate|scale|translate|mask|mask-image|clip-path)\s*:/;

/**
 * The clipping makers a page ancestor must never declare. Applied only to the
 * ancestor loop, never to the slice: overflow clips descendants (fixed chrome
 * included) without making a containing block.
 */
const ANCESTOR_CLIP_MAKER = /(?:^|[;{\s])(?:overflow|overflow-x|overflow-y)\s*:/;

/** Assert one CSS text defines every --kdfx-* it references and the whole vocabulary. */
function assertSelfContained(css, label = '') {
  const defined = new Set([...css.matchAll(/(--kdfx-[\w-]+)\s*:/g)].map((match) => match[1]));
  const referenced = new Set([...css.matchAll(/var\((--kdfx-[\w-]+)/g)].map((match) => match[1]));
  assert.ok(defined.size > 0, `${label}: no definitions`);
  for (const name of referenced) assert.ok(defined.has(name), `${label}: ${name} referenced but not defined`);
  for (const path of EFFECT_PATHS) assert.ok(defined.has(EFFECT_VARS[path]), `${label}: ${path}`);
  for (const flags of Object.values(EFFECT_FLAG_VARS)) {
    for (const name of Object.values(flags)) assert.ok(defined.has(name), `${label}: ${name}`);
  }
}

test('variants wiring: the neutral themeFile adds exactly the page token block, themed carries data-theme and exactly its own slice', async () => {
  const ctx = await context();
  const entry = ctx.manifest.mockups.find((candidate) => candidate.folder === 'gundam_ui');
  assert.ok(entry, 'gundam_ui is a live theme');

  // Successor of "neutral is byte-equal": since M1 the neutral themeFile still
  // ships its complete --kd-* block, so the pin narrows to "the block and
  // nothing else" - no effect slice, no other byte.
  const withoutTheme = renderVariantsPage(ctx.manifest, entry, ctx.readmes, ctx.referenceAssets);
  const neutralFile = neutralThemeFile(ctx.themeFile);
  const neutralHtml = renderVariantsPage(ctx.manifest, entry, ctx.readmes, ctx.referenceAssets, neutralFile);
  const pageBlock = renderPageThemeCss(neutralFile, 'gundam_ui');
  assert.ok(pageBlock !== '', 'the neutral file still emits its token block');
  assert.equal(neutralHtml.split(pageBlock).length - 1, 1, 'exactly one page token block');
  assert.equal(
    neutralHtml.replace(pageBlock + '\n', '').replace(' data-theme="gundam_ui"', ''),
    withoutTheme,
    'the neutral file adds the token block and nothing else',
  );
  assert.ok(!neutralHtml.includes('kdfx'));

  const { themedFile } = await themedContext();
  const html = renderVariantsPage(ctx.manifest, entry, ctx.readmes, ctx.referenceAssets, themedFile);
  assert.equal(html.split('<html lang="en" data-theme="gundam_ui">').length - 1, 1);
  // Successor of "exactly one :root[data-theme] block": the engine emits two
  // under that selector for a themed page (token block + effect slice), so the
  // pin is that the page carries no data-theme block beyond the engine's own.
  assert.equal(
    html.split(':root[data-theme="').length - 1,
    renderPageThemeCss(themedFile, 'gundam_ui').split(':root[data-theme="').length - 1,
  );
  assert.ok(html.includes(':root[data-theme="gundam_ui"] {'));
  const slice = renderPageEffectCss(themedFile, 'gundam_ui');
  assert.equal(html.split(slice).length - 1, 1);
  assert.ok(!html.split(slice).join('').includes('kdfx'));
  assertSelfContained(slice, 'gundam_ui');
});

test('root and components wiring: :root default block, no data-theme, preview untouched', async () => {
  const ctx = await context();
  const { themedFile } = await themedContext();
  const themed = renderAll(ctx, themedFile);
  const neutralFile = neutralThemeFile(ctx.themeFile);
  const neutral = renderAll(ctx, neutralFile);
  const withoutTheme = new Map(
    artifactsFor(ctx, undefined)
      // Both renderers require a theme file: the preview composes the full kit
      // from it and the atlas calls themeEntries(), which throws theme-missing
      // without one (asserted by name in artifacts.test.mjs).
      .filter((artifact) => artifact.path !== 'theme-preview.html' && artifact.path !== 'atlas.html')
      .map((artifact) => [artifact.path, artifact.render(ctx.manifest)]),
  );
  // Successor of "neutral is byte-inert": since M1 the neutral themeFile still
  // ships its complete --kd-* block (and variants its data-theme attribute), so
  // the pin narrows to "the block and nothing else".
  for (const [path, html] of withoutTheme) {
    if (!path.endsWith('.html')) {
      assert.equal(neutral.get(path), html, `${path}: neutral themeFile is byte-inert`);
      continue;
    }
    const key = pageKeyFor(path);
    const block = renderPageThemeCss(neutralFile, key);
    assert.ok(block !== '', path);
    // The root catalogue is the one page with a mode switch: its second
    // engine block is the WipEout light re-declaration and its control ships
    // beside it, both stripped here so the pin stays "the theme file adds the
    // engine blocks and the mode control, and nothing else".
    const modeBlock = path === 'index.html' ? renderLightModeCss(neutralFile) : '';
    const modeControl = path === 'index.html' ? THEME_TOGGLE_HTML : '';
    const neutralHtml = neutral.get(path);
    assert.equal(neutralHtml.split(block).length - 1, 1, `${path}: exactly one page token block`);
    if (modeBlock) assert.equal(neutralHtml.split(modeBlock).length - 1, 1, `${path}: exactly one light block`);
    if (modeControl) assert.equal(neutralHtml.split(modeControl).length - 1, 1, `${path}: exactly one mode control`);
    assert.equal(
      neutralHtml
        .replace(block + '\n', '')
        .replace(modeBlock, '')
        .replace(modeControl, '')
        .replace(key === undefined ? '' : ` data-theme="${key}"`, ''),
      html,
      `${path}: the neutral file adds the token block and nothing else`,
    );
  }

  const slice = renderPageEffectCss(themedFile);
  assert.ok(slice.startsWith(':root {\n'));
  for (const path of ['index.html', 'components.html']) {
    const html = themed.get(path);
    assert.equal(html.split(slice).length - 1, 1, path);
    // Successor of "single :root per page": every :root block on the page is
    // the engine's own (token block + effect slice) - no legacy palette block.
    assert.equal(
      html.split(':root {').length - 1,
      renderPageThemeCss(themedFile).split(':root {').length - 1,
      `${path}: every :root block comes from the engine`,
    );
    assert.ok(!html.includes(':root{'), `${path}: no private palette block`);
    assert.ok(html.includes('<html lang="en">'), path);
    assert.ok(!html.includes('<html lang="en" data-theme'), path);
    assert.ok(!html.split(slice).join('').includes('kdfx'), path);
    assertSelfContained(slice, path);
  }

  // The committed-preview byte identity is succeeded by `node scripts/catalog.mjs generate --check`
  // (the GEN-01 artifact drift gate), executed by plan 04's single byte-moving event.
  const preview = renderThemePreview(ctx.manifest, ctx.themeFile);
  assert.equal(renderThemePreview(ctx.manifest, ctx.themeFile), preview, 'theme preview renders deterministically');
  assert.equal(
    preview.split(':root[data-theme="').length - 1,
    themeEntries(ctx.manifest, ctx.themeFile).length,
    'the preview keeps one block per live theme',
  );
});

test('isolation matrix: every page ships one exact self-contained slice, or none', async () => {
  const ctx = await context();
  const { themedFile } = await themedContext();
  const themed = renderAll(ctx, themedFile);

  for (const [path, html] of themed) {
    if (!path.endsWith('.html') || path === 'theme-preview.html') continue;
    const slice = renderPageEffectCss(themedFile, pageKeyFor(path));
    assert.ok(slice !== '', path);
    assert.equal(html.split(slice).length - 1, 1, `${path}: slice exactly once`);
    assert.ok(!html.split(slice).join('').includes('kdfx'), `${path}: no residue`);
    assertSelfContained(slice, path);
    assert.equal(slice.match(/{\s*}/g), null, `${path}: no empty rule`);
    assert.ok(!slice.includes('\n\n'), `${path}: no double newline`);
    assert.ok(!slice.endsWith('\n'), `${path}: no trailing newline`);
    assert.equal(html.split(EFFECT_READER_RESET_CSS).length - 1, 1, `${path}: reader reset once`);
    assert.ok(
      html.indexOf(EFFECT_READER_RESET_CSS) > html.indexOf(EFFECTS_CSS) + EFFECTS_CSS.length - 1,
      `${path}: reset after the base layer`,
    );
  }

  const preview = themed.get('theme-preview.html');
  assertSelfContained(styleContent(preview), 'theme-preview.html');
  assert.equal(
    preview.split(':root[data-theme="').length - 1,
    themeEntries(ctx.manifest, ctx.themeFile).length,
    'preview keeps one block per live theme',
  );
});

test('vocabulary: every declared custom property is engine-owned or a documented data alias', async () => {
  const ctx = await context();
  const { themedFile } = await themedContext();
  for (const [path, html] of renderAll(ctx, themedFile)) {
    if (!path.endsWith('.html')) continue;
    for (const [, name] of styleContent(html).matchAll(/(--[\w-]+)\s*:/g)) {
      // --chip/--chip-ink are inline data carriers on atlas colour chips, like
      // .shelf-sw's --c (47-UI-SPEC Chip Label Contrast Strategy): not a palette.
      assert.ok(
        /^--(kd|kdfx)-/.test(name) ||
          name === '--c' ||
          name === '--cell-color' ||
          name === '--chip' ||
          name === '--chip-ink',
        `${path}: unexpected custom property ${name}`,
      );
    }
  }
});

test('containing-block ban: never on an ancestor of the fixed UI', async () => {
  const ctx = await context();
  const { themedFile } = await themedContext();
  for (const [path, html] of renderAll(ctx, themedFile)) {
    if (path === 'theme-preview.html') continue;
    const slice = renderPageEffectCss(themedFile, pageKeyFor(path));
    assert.ok(!CONTAINING_BLOCK_MAKER.test(slice), `${path}: slice declares a containing-block maker`);
    for (const rule of cssRules(styleContent(html))) {
      const targetsAncestor = rule.selector
        .split(',')
        .map(selectorSubject)
        .some((subject) => FIXED_UI_ANCESTORS.has(subject) || subject.startsWith(':root['));
      if (!targetsAncestor) continue;
      assert.ok(!CONTAINING_BLOCK_MAKER.test(rule.body), `${path}: ${rule.selector}`);
      assert.ok(!ANCESTOR_CLIP_MAKER.test(rule.body), `${path}: ${rule.selector} clips fixed chrome`);
    }
  }
});

test('iframe isolation: no effect CSS or data-theme reaches a mockup document', async () => {
  const ctx = await context();
  const { themedFile } = await themedContext();
  const slice = renderPageEffectCss(themedFile, 'gundam_ui');
  for (const rule of cssRules(slice)) {
    assert.ok(!/\b(iframe|img|video)\b/.test(rule.selector), rule.selector);
  }
  for (const entry of ctx.manifest.mockups) {
    for (const page of entry.pages) {
      const text = await readFile(join(root, entry.folder, page.path), 'utf8');
      assert.ok(!text.includes('kdfx'), `${entry.folder}/${page.path}: kdfx leaked into a mockup`);
      assert.ok(!text.includes('data-theme'), `${entry.folder}/${page.path}: data-theme leaked into a mockup`);
    }
  }
});

test('determinism: double render, reversed theme key order, and the neutral no-residue set', async () => {
  const ctx = await context();
  const { themedFile } = await themedContext();
  const baseline = renderAll(ctx, themedFile);
  assert.deepEqual([...renderAll(ctx, themedFile)], [...baseline]);

  const reversed = { ...themedFile, themes: Object.fromEntries(Object.entries(themedFile.themes).reverse()) };
  assert.deepEqual([...renderAll(ctx, reversed)], [...baseline]);

  const neutral = renderAll(ctx, neutralThemeFile(ctx.themeFile));
  for (const [path, html] of neutral) {
    // theme-preview.html composes the EFFECTS_CSS base layer unconditionally
    // (Phase 32, unchanged here); the seam's no-residue claim is about the
    // three page renderers it wires.
    if (!path.endsWith('.html') || path === 'theme-preview.html') continue;
    assert.ok(!html.includes('kdfx'), `${path}: neutral page ships no effect CSS`);
  }
  assert.equal(pageTheme(ctx.themeFile), ctx.themeFile.defaultTheme);
});

test('reduce control isolation: one control across the real artifacts, only in theme-preview.html', async () => {
  const ctx = await context();
  const rendered = renderAll(ctx, ctx.themeFile);
  assert.equal(rendered.size, artifactsFor(ctx, ctx.themeFile).length, 'the real artifact set');
  for (const [path, html] of rendered) {
    const count = html.split('id="reduce-effects"').length - 1;
    if (path === 'theme-preview.html') {
      assert.equal(count, 1, `${path}: exactly one control`);
      assert.equal(html.split('<input type="checkbox" id="reduce-effects">').length - 1, 1, 'one native checkbox');
      assert.equal(html.split('effectsControl.hidden = false').length - 1, 1, 'one reveal');
      assert.ok(!/<input[^>]*id="reduce-effects"[^>]*checked/.test(html), 'no checked attribute is baked');
      assert.ok(!/<html[^>]*data-reduce-effects/.test(html), 'no attribute is baked on <html>');
    } else {
      assert.equal(count, 0, `${path}: no reduce control`);
      assert.equal(html.split('effectsControl.hidden = false').length - 1, 0, path);
    }
  }
});
