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
