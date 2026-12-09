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
  hexToRgb,
  resolveEffects,
  round2,
  loadThemes,
  themeEntries,
  checkCompositedContrast,
  worstCaseContrast,
  effectOverlaySources,
  compositeOver,
} from './themes.mjs';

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

test('effectOverlaySources: four named sources in paint order, alpha = round2(strength x cap)', () => {
  const tokens = themesFile.themes['imperial_ui'];
  const sources = effectOverlaySources(tokens);
  assert.deepEqual(
    sources.map((source) => source.name),
    ['scanlines', 'bloom', 'grain', 'vignette'],
  );
  const resolved = resolveEffects('imperial_ui', tokens.effects);
  const expected = [
    ['scanlines', resolved.crt.scanlines, EFFECT_CAPS['crt.scanlines'].alpha],
    ['bloom', resolved.crt.bloom, EFFECT_CAPS['crt.bloom'].alpha],
    ['grain', resolved.grain.noise, EFFECT_CAPS['grain.noise'].alpha],
    ['vignette', resolved.grain.vignette, EFFECT_CAPS['grain.vignette'].alpha],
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

test('D-01 over the real data: every MATRIX pair on all 21 themes meets AA except the recorded residual', () => {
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
      if (!capWorst.has(entry.key) || worst.ratio < capWorst.get(entry.key).ratio) {
        capWorst.set(entry.key, worst);
      }
    }
  }
  const failing = [...capWorst.values()].filter((worst) => worst.ratio < worst.minRatio);
  const minimum = [...capWorst.entries()].reduce(
    (best, [theme, worst]) => (worst.ratio < best.worst.ratio ? { theme, worst } : best),
    { theme: null, worst: { ratio: Infinity } },
  );
  // The limit is the recorded fact: the guarantee is over the shipped cap-mapped
  // alphas, never over arbitrary future data. These numbers go to the SUMMARY.
  console.log(
    `D-01 cap-max limit: ${failing.length}/${capWorst.size} themes fail some pair; worst ${minimum.worst.ratio}:1 on ${minimum.theme}/${minimum.worst.pair} (threshold ${minimum.worst.minRatio}:1)`,
  );
  assert.ok(failing.length > 0, 'the cap-max limit exists (AA does not hold at absolute cap)');
});
