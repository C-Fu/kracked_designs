/**
 * Safety-proof suite for the v2.1 effect layer (Phase 35, EFFECT-05).
 *
 * Proves, over the shipped engine and the real 21-theme data:
 * - D-01: the worst-case overlay composite cannot silently defeat the
 *   contrast gate (every MATRIX pair, every theme), with a sensitivity drill
 *   that shows the validator can fail.
 * - D-03: the emitted effect CSS is flash-safe (opacity-only keyframes, swing
 *   <= 0.05, cycle >= 2 s, thin text-free animated layers, no saturated red)
 *   and the deliberate absence of a prefers-reduced-motion guard is pinned as
 *   the recorded, accepted deviation.
 * - Determinism: the effect derivation is byte-identical under double render
 *   and fully reversed key order.
 *
 * Every table and every number is imported from ./themes.mjs (the shipped
 * engine) - the vocabulary is never re-declared here.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  MATRIX,
  EFFECT_CAPS,
  EFFECT_PATHS,
  EFFECT_SPEC,
  EFFECTS_CSS,
  EFFECT_MOTION_NAMES,
  hexToRgb,
  resolveEffects,
  renderEffectDeclarations,
  renderPageEffectCss,
  round2,
  loadThemes,
  themeEntries,
  checkCompositedContrast,
  worstCaseContrast,
  effectOverlaySources,
  compositeOver,
} from './themes.mjs';
import { EFFECT_DEMO_CSS, renderThemePreview } from './theme-preview.mjs';
import { READER_CSS } from './reader.mjs';

const root = fileURLToPath(new URL('../..', import.meta.url));
const manifest = JSON.parse(await readFile(join(root, 'mockups.json'), 'utf8'));
const themesFile = await loadThemes(root);
const themeKeys = themeEntries(manifest, themesFile).map((entry) => entry.key);

test('D-01 tracer: imperial_ui keeps AA under the worst-case overlay composite', () => {
  assert.deepEqual(checkCompositedContrast('imperial_ui', themesFile.themes['imperial_ui']), []);
});

test('compositeOver: source-over unit table (a=0 identity, a=1 overlay, half-and-half rounding)', () => {
  assert.equal(compositeOver({ r: 0, g: 0, b: 0, a: 0 }, '#abcdef'), '#abcdef');
  assert.equal(compositeOver({ r: 255, g: 255, b: 255, a: 1 }, '#123456'), '#ffffff');
  assert.equal(compositeOver({ r: 255, g: 255, b: 255, a: 0.5 }, '#000000'), '#808080');
  assert.equal(compositeOver({ r: 0, g: 0, b: 0, a: 0.5 }, '#ffffff'), '#808080');
});

test('effectOverlaySources: six named sources in paint order, alpha = round2(strength x cap)', () => {
  const tokens = themesFile.themes['imperial_ui'];
  const sources = effectOverlaySources(tokens);
  assert.deepEqual(
    sources.map((source) => source.name),
    ['scanlines', 'bloom', 'grain', 'vignette', 'curvature-shade', 'curvature-highlight'],
  );
  const resolved = resolveEffects('imperial_ui', tokens.effects);
  const expected = [
    ['scanlines', resolved.crt.scanlines, EFFECT_CAPS['crt.scanlines'].alpha],
    ['bloom', resolved.crt.bloom, EFFECT_CAPS['crt.bloom'].alpha],
    ['grain', resolved.grain.noise, EFFECT_CAPS['grain.noise'].alpha],
    ['vignette', resolved.grain.vignette, EFFECT_CAPS['grain.vignette'].alpha],
    ['curvature-shade', resolved.crt.curvature, EFFECT_CAPS['crt.curvature'].shadeAlpha],
    ['curvature-highlight', resolved.crt.curvature, EFFECT_CAPS['crt.curvature'].highlightAlpha],
  ];
  for (const [index, [name, strength, cap]] of expected.entries()) {
    assert.equal(sources[index].name, name);
    assert.equal(sources[index].a, round2(strength * cap), `${name} alpha`);
  }
  assert.ok(
    sources.some((source) => source.a > 0),
    'imperial_ui has at least one non-zero overlay alpha, so the composite is not the identity',
  );
  const pair = MATRIX[0];
  assert.notEqual(
    worstCaseContrast(tokens, pair).background,
    tokens[pair.bg],
    'the worst-case composite differs from the raw pair background',
  );
});

/**
 * The recorded D-01 residual: the exact shipped theme/pair combinations the
 * literal worst-case composite leaves below their role threshold, measured at
 * the plan head. Recorded, never hidden - no cap, threshold, theme or pair was
 * changed to produce it. Pinning the exact set keeps the proof an alarm in
 * both directions: a NEW failure fails this test, and a change to the recorded
 * one fails until this record is refreshed with fresh measurements.
 */
const D01_RECORDED_RESIDUAL = Object.freeze([
  Object.freeze({
    theme: 'first_order_ui',
    pair: 'label-on-accent',
    ratio: 4.43,
    minRatio: 4.5,
    overlays: Object.freeze(['scanlines']),
  }),
]);

test('D-01 over the real data: every MATRIX pair on every live theme meets AA except the recorded residual', () => {
  const failures = [];
  let minimum = null;
  for (const entry of themeEntries(manifest, themesFile)) {
    for (const finding of checkCompositedContrast(entry.key, themesFile.themes[entry.key])) {
      failures.push({
        theme: finding.theme,
        pair: finding.pair,
        ratio: finding.ratio,
        minRatio: finding.minRatio,
        overlays: finding.overlays,
      });
    }
    for (const pair of MATRIX) {
      const worst = worstCaseContrast(themesFile.themes[entry.key], pair);
      assert.ok(Number.isFinite(worst.ratio), `${entry.key}/${pair.id}: a finite ratio`);
      assert.ok(worst.overlays.length > 0, `${entry.key}/${pair.id}: the worst case is never the empty subset`);
      if (minimum === null || worst.ratio < minimum.ratio) {
        minimum = { theme: entry.key, ...worst };
      }
    }
  }
  assert.deepEqual(
    failures,
    D01_RECORDED_RESIDUAL.map((record) => ({ ...record, overlays: [...record.overlays] })),
    'the shipped D-01 findings are exactly the recorded residual',
  );
  assert.ok(minimum !== null, 'the matrix and the theme list are non-empty');
  // Measured, never asserted from memory: the SUMMARY records this exact value.
  console.log(
    `D-01 minimum worst-case: ${minimum.ratio}:1 on ${minimum.theme}/${minimum.pair} (threshold ${minimum.minRatio}:1, overlays ${minimum.overlays.join('+')})`,
  );
});

test('D-01 sensitivity: a text colour shifted to the worst composite is caught at ratio 1', () => {
  const tokens = themesFile.themes['gundam_ui'];
  const pair = MATRIX[0];
  const worst = worstCaseContrast(tokens, pair);
  const shifted = { ...tokens, text: worst.background };
  const findings = checkCompositedContrast('gundam_ui', shifted);
  const hit = findings.find((finding) => finding.pair === pair.id);
  assert.ok(hit, `expected a finding on "${pair.id}", got ${JSON.stringify(findings)}`);
  assert.equal(hit.ratio, 1, 'text equal to the composited background is the 1:1 floor');
});

test('D-01 recorded limit: at absolute cap the overlay stack does not hold AA (the shipped data does)', () => {
  const capWorst = new Map();
  for (const entry of themeEntries(manifest, themesFile)) {
    const tokens = themesFile.themes[entry.key];
    const resolved = resolveEffects(entry.key, tokens.effects);
    const capEffects = {};
    for (const path of EFFECT_PATHS) {
      const [family, field] = path.split('.');
      const spec = EFFECT_SPEC[family][field];
      capEffects[family] ??= {};
      capEffects[family][field] = spec.kind === 'strength' ? 1 : resolved[family][field];
    }
    const capTokens = { ...tokens, effects: capEffects };
    for (const pair of MATRIX) {
      const worst = worstCaseContrast(capTokens, pair);
      const margin = round2(worst.ratio - worst.minRatio);
      const row = { ...worst, margin };
      // The worst pair is the one with the smallest margin, never the smallest
      // ratio: a low ratio can pass a low threshold while a higher one fails.
      if (!capWorst.has(entry.key) || margin < capWorst.get(entry.key).margin) {
        capWorst.set(entry.key, row);
      }
    }
  }
  const failing = [...capWorst.values()].filter((worst) => worst.margin < 0);
  const minimum = [...capWorst.entries()].reduce(
    (best, [theme, worst]) => (worst.margin < best.worst.margin ? { theme, worst } : best),
    { theme: null, worst: { margin: Infinity, ratio: Infinity, pair: null, minRatio: null } },
  );
  // The limit is the recorded fact: the guarantee is over the shipped cap-mapped
  // alphas, never over arbitrary future data. These numbers go to the SUMMARY.
  console.log(
    `D-01 cap-max limit: ${failing.length}/${capWorst.size} themes fail some pair; tightest ${minimum.worst.ratio}:1 on ${minimum.theme}/${minimum.worst.pair} against ${minimum.worst.minRatio}:1 (margin ${minimum.worst.margin})`,
  );
  assert.ok(failing.length > 0, 'the cap-max limit exists (AA does not hold at absolute cap)');
});

// ─── D-03: flash-caps static analysis ──────────────────────────────────────

/**
 * Split a stylesheet into top-level rules ({ selector, body }) by brace depth.
 * Nested blocks (media guards, keyframe steps) stay inside their parent body.
 * The same helper shape as themes.test.mjs.
 */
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

const countOccurrences = (haystack, needle) => haystack.split(needle).length - 1;

test('D-03 keyframes: exactly the shared motion names, opacity only, values 1 or calc(1 - swing)', () => {
  const keyframes = cssRules(EFFECTS_CSS).filter((rule) => rule.selector.startsWith('@keyframes '));
  assert.deepEqual(
    keyframes.map((rule) => rule.selector.slice('@keyframes '.length)),
    Object.values(EFFECT_MOTION_NAMES),
  );
  for (const rule of keyframes) {
    const declarations = [...rule.body.matchAll(/([a-z-]+)\s*:\s*([^;}]+)/g)].map((match) => ({
      name: match[1],
      value: match[2].trim(),
    }));
    assert.ok(declarations.length > 0, rule.selector);
    for (const { name, value } of declarations) {
      assert.equal(name, 'opacity', `${rule.selector} ${name}`);
      assert.ok(
        value === '1' || value === 'calc(1 - var(--kdfx-motion-swing))',
        `${rule.selector} value ${value}`,
      );
    }
  }
});

test('D-03 motion caps: swing <= 0.05 and cycle >= 2 s (<= 0.5 Hz) for every theme', () => {
  const motionCap = EFFECT_CAPS['motion.intensity'];
  assert.ok(motionCap.opacitySwing <= 0.05, `swing cap ${motionCap.opacitySwing}`);
  assert.equal(motionCap.maxHz, 0.5);
  for (const key of themeKeys) {
    const tokens = themesFile.themes[key];
    const declared = new Map();
    for (const line of renderEffectDeclarations(key, tokens.effects, tokens).split('\n')) {
      const match = /^\s*(--kdfx-[\w-]+):\s*(.+);$/.exec(line);
      if (match) declared.set(match[1], match[2]);
    }
    const swing = Number(declared.get('--kdfx-motion-swing'));
    assert.ok(swing <= 0.05, `${key}: swing ${swing}`);
    const duration = declared.get('--kdfx-motion-duration');
    if (duration !== '0s') {
      const seconds = Number.parseFloat(duration);
      assert.ok(Number.isFinite(seconds) && seconds >= 2, `${key}: duration ${duration}`);
      assert.ok(1 / seconds <= 0.5, `${key}: ${1 / seconds} Hz`);
    }
  }
});

test('D-03 animated layers: only the fixed pointer-events:none overlay and the aria-hidden 16px band', () => {
  const animates = (rule) => {
    if (/animation-name\s*:/.test(rule.body)) return true;
    for (const match of rule.body.matchAll(/animation\s*:\s*([^;}]+)/g)) {
      if (!/^\s*none\b/.test(match[1])) return true;
    }
    return false;
  };
  const animated = [...cssRules(EFFECTS_CSS), ...cssRules(EFFECT_DEMO_CSS)].filter(animates);
  assert.deepEqual(
    [...new Set(animated.map((rule) => rule.selector))].sort(),
    ['.kit-fx-motion-band', 'body::before'],
  );
  for (const rule of animated) {
    assert.notEqual(rule.selector, 'html');
    assert.notEqual(rule.selector, 'body');
    assert.ok(!/^(h1|h2|h3|h4|p|span|a|code|pre|button|label|li|td|th)\b/.test(rule.selector), rule.selector);
  }
  const overlay = cssRules(EFFECTS_CSS).find((rule) => rule.selector === 'body::before');
  assert.ok(overlay.body.includes('pointer-events: none;'), 'the animated overlay cannot take input');
  const band = cssRules(EFFECT_DEMO_CSS).find((rule) => rule.selector === '.kit-fx-motion-band');
  assert.ok(band.body.includes('height:16px'), 'the motion band is a thin 16px strip');
  const pauseHook = cssRules(EFFECTS_CSS).find((rule) => rule.selector.includes('data-reduce-effects'));
  assert.ok(pauseHook.body.includes('animation: none;'), 'the base pause hook is not an animated layer');
  const html = renderThemePreview(manifest, themesFile);
  assert.equal(
    countOccurrences(html, '<span class="kit-fx-motion-band" aria-hidden="true"></span>'),
    1,
    'the motion band is aria-hidden and carries no text',
  );
});

test('D-03 no saturated red: no colour literal in effect CSS, every emitted alpha within its cap', () => {
  const literal = /#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/i;
  assert.ok(!literal.test(EFFECTS_CSS), 'no colour literal in EFFECTS_CSS');
  assert.ok(!literal.test(EFFECT_DEMO_CSS), 'no colour literal in EFFECT_DEMO_CSS');
  const ALPHA_CAP = {
    '--kdfx-scanline-color': EFFECT_CAPS['crt.scanlines'].alpha,
    '--kdfx-bloom-color': EFFECT_CAPS['crt.bloom'].alpha,
    '--kdfx-grain-color': EFFECT_CAPS['grain.noise'].alpha,
    '--kdfx-vignette-color': EFFECT_CAPS['grain.vignette'].alpha,
    '--kdfx-curvature-shade': EFFECT_CAPS['crt.curvature'].shadeAlpha,
    '--kdfx-curvature-highlight': EFFECT_CAPS['crt.curvature'].highlightAlpha,
  };
  for (const key of themeKeys) {
    const tokens = themesFile.themes[key];
    const declarations = renderEffectDeclarations(key, tokens.effects, tokens);
    assert.ok(!declarations.includes('#ff0000'), `${key}: no saturated red hex`);
    assert.ok(!declarations.includes('rgb(255,0,0'), `${key}: no saturated red rgb`);
    for (const [name, cap] of Object.entries(ALPHA_CAP)) {
      const match = new RegExp(`${name}:\\s*rgba\\(([^)]*)\\)`).exec(declarations);
      assert.ok(match, `${key}: ${name} is emitted`);
      const alpha = Number(match[1].slice(match[1].lastIndexOf(',') + 1));
      assert.ok(alpha <= cap, `${key}: ${name} alpha ${alpha} exceeds cap ${cap}`);
    }
  }
});

test('D-03 reduced-motion: zero guards in the effects layer - the absence is the recorded deviation', () => {
  // reader.test.mjs:136 pins the reader's own guard:
  //   assert.ok(READER_CSS.includes('@media (prefers-reduced-motion: no-preference)'));
  // That guard governs the drawer's transition and lives outside the effects layer.
  assert.equal(countOccurrences(EFFECTS_CSS, 'prefers-reduced-motion'), 0);
  assert.equal(countOccurrences(EFFECT_DEMO_CSS, 'prefers-reduced-motion'), 0);
  for (const key of [...themeKeys, undefined]) {
    assert.equal(
      countOccurrences(renderPageEffectCss(themesFile, key), 'prefers-reduced-motion'),
      0,
      `page effect slice ${String(key)}`,
    );
  }
  const html = renderThemePreview(manifest, themesFile);
  const start = html.indexOf('<style>');
  const end = html.indexOf('</style>');
  assert.ok(start !== -1 && end > start, 'the preview carries one style element');
  assert.equal(countOccurrences(html.slice(start, end), 'prefers-reduced-motion'), 0, 'the emitted preview stylesheet');
  assert.ok(
    READER_CSS.includes('@media (prefers-reduced-motion: no-preference)'),
    'the reader guard exists outside the effects layer',
  );
});

// ─── Determinism ───────────────────────────────────────────────────────────

/** The authored effects with families and fields in fully reversed order, built from EFFECT_PATHS. */
function reversedEffects(effects) {
  if (effects === undefined) return undefined;
  const reversed = {};
  for (const path of [...EFFECT_PATHS].reverse()) {
    const [family, field] = path.split('.');
    if (!Object.prototype.hasOwnProperty.call(effects, family)) continue;
    if (!Object.prototype.hasOwnProperty.call(effects[family], field)) continue;
    reversed[family] ??= {};
    reversed[family][field] = effects[family][field];
  }
  return reversed;
}

test('determinism: declarations and page slices are byte-identical under double render and reversed key order', () => {
  const reversedThemeFile = {
    defaultTheme: themesFile.defaultTheme,
    themes: Object.fromEntries(Object.entries(themesFile.themes).reverse()),
  };
  for (const key of themeKeys) {
    const tokens = themesFile.themes[key];
    const once = renderEffectDeclarations(key, tokens.effects, tokens);
    assert.equal(renderEffectDeclarations(key, tokens.effects, tokens), once, `${key}: double render`);
    assert.equal(
      renderEffectDeclarations(key, reversedEffects(tokens.effects), tokens),
      once,
      `${key}: reversed effects key order`,
    );
    const slice = renderPageEffectCss(themesFile, key);
    assert.equal(renderPageEffectCss(themesFile, key), slice, `${key}: page slice double render`);
    assert.equal(renderPageEffectCss(reversedThemeFile, key), slice, `${key}: reversed theme map`);
  }
});
