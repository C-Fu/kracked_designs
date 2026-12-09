/**
 * Data-acceptance suite for the authored per-theme effects in themes.json.
 *
 * Pins the Phase 34 authoring contract (D-01..D-03) against the shipped engine:
 * strength bands, one strictly-greatest signature family, at most three active
 * families, at least three flat themes including metro_ui, pairwise-distinct
 * themed vectors, at least three distinct signature families, no clamping
 * between resolve and render, and neutral exactly when flat.
 *
 * Every gate iterates EFFECT_PATHS (or the manifest order) and imports the
 * engine tables from ./themes.mjs - the vocabulary is never re-declared here.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  EFFECT_PATHS,
  EFFECT_SPEC,
  EFFECT_DEFAULTS,
  EFFECT_CAPS,
  EFFECT_VARS,
  resolveEffects,
  renderEffectDeclarations,
  isNeutralEffects,
  round2,
  loadThemes,
  themeEntries,
} from './themes.mjs';

const root = fileURLToPath(new URL('../..', import.meta.url));
const manifest = JSON.parse(await readFile(join(root, 'mockups.json'), 'utf8'));
const themesFile = await loadThemes(root);
const themeKeys = themeEntries(manifest, themesFile).map((entry) => entry.key);

const FAMILIES = Object.freeze([...new Set(EFFECT_PATHS.map((path) => path.split('.')[0]))]);

const specAt = (path) => {
  const [family, field] = path.split('.');
  return EFFECT_SPEC[family][field];
};

const familyPaths = (family) => EFFECT_PATHS.filter((path) => path.split('.')[0] === family);

const resolvedOf = (key) => resolveEffects(key, themesFile.themes[key].effects);

/** The maximum of one family's numeric paths (0 for enum-only families). */
function familyStrength(resolved, family) {
  return Math.max(
    0,
    ...familyPaths(family)
      .filter((path) => specAt(path).kind === 'strength')
      .map((path) => {
        const [owner, field] = path.split('.');
        return resolved[owner][field];
      }),
  );
}

/** A family is active when any strength is > 0 or any enum differs from its default. */
function activeFamilies(resolved) {
  return FAMILIES.filter((family) =>
    familyPaths(family).some((path) => {
      const [owner, field] = path.split('.');
      const spec = specAt(path);
      const value = resolved[owner][field];
      return spec.kind === 'strength' ? value > 0 : value !== spec.default;
    }),
  );
}

/** The signature family: the strictly greatest positive strength, else the first active. */
function signatureOf(resolved) {
  const active = activeFamilies(resolved);
  if (active.length === 0) return 'none';
  const positive = active
    .map((family) => [family, familyStrength(resolved, family)])
    .filter(([, strength]) => strength > 0);
  if (positive.length === 0) return active[0];
  return positive.reduce((best, row) => (row[1] > best[1] ? row : best))[0];
}

test('G1 band: every numeric strength is in [0, 0.60] and every non-zero is at least 0.05', () => {
  for (const key of themeKeys) {
    const resolved = resolvedOf(key);
    for (const path of EFFECT_PATHS) {
      if (specAt(path).kind !== 'strength') continue;
      const [family, field] = path.split('.');
      const value = resolved[family][field];
      assert.ok(value >= 0 && value <= 0.6, `${key}.${path}=${value} is outside [0, 0.60]`);
      assert.ok(value === 0 || value >= 0.05, `${key}.${path}=${value} is below the perceptible 0.05 floor`);
    }
  }
});

test('G2 signature: every non-flat theme has exactly one strictly greatest signature family', () => {
  for (const key of themeKeys) {
    const resolved = resolvedOf(key);
    const active = activeFamilies(resolved);
    if (active.length === 0) continue;
    const positive = active
      .map((family) => [family, familyStrength(resolved, family)])
      .filter(([, strength]) => strength > 0)
      .sort((a, b) => b[1] - a[1]);
    if (positive.length > 1) {
      assert.ok(
        positive[0][1] > positive[1][1],
        `${key}: tie between ${positive[0][0]} and ${positive[1][0]} at ${positive[0][1]}`,
      );
    }
  }
});

test('G3 active families: at most three per theme', () => {
  for (const key of themeKeys) {
    const active = activeFamilies(resolvedOf(key));
    assert.ok(active.length <= 3, `${key}: ${active.join(', ')}`);
  }
});

test('G4 flat themes: at least three, and metro_ui is one of them', () => {
  const flat = themeKeys.filter((key) => activeFamilies(resolvedOf(key)).length === 0);
  assert.ok(flat.length >= 3, `only ${flat.length} flat themes: ${flat.join(', ')}`);
  assert.ok(flat.includes('metro_ui'), `metro_ui is not flat: ${flat.join(', ')}`);
});

test('G5 pairwise-distinct canonical vectors among non-flat themes (the neutral vector is exempt)', () => {
  const seen = new Map();
  for (const key of themeKeys) {
    const resolved = resolvedOf(key);
    if (activeFamilies(resolved).length === 0) continue;
    const vector = EFFECT_PATHS.map((path) => {
      const [family, field] = path.split('.');
      const value = resolved[family][field];
      return specAt(path).kind === 'strength' ? String(round2(value)) : value;
    }).join('|');
    if (seen.has(vector)) assert.fail(`${key} and ${seen.get(vector)} share the vector ${vector}`);
    seen.set(vector, key);
  }
});

test('G6 at least three distinct signature families across non-flat themes', () => {
  const distribution = {};
  for (const key of themeKeys) {
    const resolved = resolvedOf(key);
    if (activeFamilies(resolved).length === 0) continue;
    const signature = signatureOf(resolved);
    distribution[signature] = (distribution[signature] ?? 0) + 1;
  }
  assert.ok(
    Object.keys(distribution).length >= 3,
    `signature distribution: ${JSON.stringify(distribution)}`,
  );
});

test('G7 no clamp: resolve is the authored value and every emitted declaration is the linear cap formula', () => {
  /** Strength path -> the custom property whose magnitude the renderer cap-maps. */
  const CAP_VAR = Object.freeze({
    'crt.scanlines': '--kdfx-scanline-color',
    'crt.glow': '--kdfx-glow-blur',
    'crt.bloom': '--kdfx-bloom-color',
    'grain.noise': '--kdfx-grain-color',
    'grain.vignette': '--kdfx-vignette-color',
    'motion.intensity': '--kdfx-motion-swing',
  });
  /** The multi-key crt.curvature cap: one emitted var per magnitude, each pinned once. */
  const CURVATURE_CAP_VARS = Object.freeze([
    { varName: '--kdfx-curvature-radius', capKey: 'radiusPx', unit: 'px' },
    { varName: '--kdfx-curvature-shade', capKey: 'shadeAlpha', unit: 'alpha' },
    { varName: '--kdfx-curvature-highlight', capKey: 'highlightAlpha', unit: 'alpha' },
  ]);
  for (const key of themeKeys) {
    const tokens = themesFile.themes[key];
    const effects = tokens.effects;
    const resolved = resolveEffects(key, effects);
    for (const path of EFFECT_PATHS) {
      const [family, field] = path.split('.');
      const authored = effects?.[family]?.[field];
      if (authored === undefined) continue;
      const expected = specAt(path).kind === 'strength' ? round2(authored) : authored;
      assert.equal(resolved[family][field], expected, `${key}.${path}: resolved ${resolved[family][field]} != authored ${expected}`);
    }
    const declared = new Map();
    for (const line of renderEffectDeclarations(key, effects, tokens).split('\n')) {
      const match = /^\s*(--kdfx-[\w-]+):\s*(.+);$/.exec(line);
      if (match) declared.set(match[1], match[2]);
    }
    for (const path of EFFECT_PATHS) {
      const [family, field] = path.split('.');
      const value = resolved[family][field];
      const expected = specAt(path).kind === 'enum' ? value : String(round2(value));
      assert.equal(declared.get(EFFECT_VARS[path]), expected, `${key}.${path}: emitted base declaration`);
    }
    for (const [path, varName] of Object.entries(CAP_VAR)) {
      const [family, field] = path.split('.');
      const strength = resolved[family][field];
      const cap = EFFECT_CAPS[path];
      const emitted = declared.get(varName);
      assert.ok(typeof emitted === 'string', `${key}.${path}: ${varName} is emitted`);
      if (cap.alpha !== undefined) {
        const alpha = Number(emitted.slice(emitted.lastIndexOf(',') + 1, -1));
        const expected = round2(strength * cap.alpha);
        assert.equal(alpha, expected, `${key}.${path}: alpha ${alpha} != ${expected}`);
        assert.ok(alpha <= cap.alpha, `${key}.${path}: alpha ${alpha} exceeds cap ${cap.alpha}`);
      }
      if (cap.blurPx !== undefined) {
        const blur = Number.parseFloat(emitted);
        const expected = round2(strength * cap.blurPx);
        assert.equal(blur, expected, `${key}.${path}: blur ${blur} != ${expected}`);
        assert.ok(blur <= cap.blurPx, `${key}.${path}: blur ${blur} exceeds cap ${cap.blurPx}`);
      }
      if (cap.opacitySwing !== undefined) {
        const swing = Number(emitted);
        const expected = round2(strength * cap.opacitySwing);
        assert.equal(swing, expected, `${key}.${path}: swing ${swing} != ${expected}`);
        assert.ok(swing <= cap.opacitySwing, `${key}.${path}: swing ${swing} exceeds cap ${cap.opacitySwing}`);
        const duration = declared.get('--kdfx-motion-duration');
        const expectedDuration =
          strength === 0 ? '0s' : `${round2(Math.max(1 / cap.maxHz, 1 / (strength * cap.maxHz)))}s`;
        assert.equal(duration, expectedDuration, `${key}.${path}: duration ${duration} != ${expectedDuration}`);
        if (strength > 0) {
          assert.ok(1 / Number.parseFloat(duration) <= cap.maxHz, `${key}.${path}: frequency above ${cap.maxHz} Hz`);
        }
      }
    }
    for (const { varName, capKey, unit } of CURVATURE_CAP_VARS) {
      const cap = EFFECT_CAPS['crt.curvature'][capKey];
      assert.ok(Number.isFinite(cap), `crt.curvature.${capKey}: the cap key exists`);
      const emitted = declared.get(varName);
      assert.ok(typeof emitted === 'string', `${key}.crt.curvature: ${varName} is emitted`);
      const magnitude =
        unit === 'px'
          ? Number.parseFloat(emitted)
          : Number(emitted.slice(emitted.lastIndexOf(',') + 1, -1));
      const expected = round2(resolved.crt.curvature * cap);
      assert.equal(magnitude, expected, `${key}.crt.curvature: ${capKey} ${magnitude} != ${expected}`);
      assert.ok(magnitude <= cap, `${key}.crt.curvature: ${capKey} ${magnitude} exceeds cap ${cap}`);
    }
  }
});

test('G8 neutral iff flat: isNeutralEffects agrees with the active-family definition for every theme', () => {
  for (const key of themeKeys) {
    assert.ok(
      Object.prototype.hasOwnProperty.call(themesFile.themes[key], 'effects'),
      `${key} has no effects key`,
    );
    const flat = activeFamilies(resolvedOf(key)).length === 0;
    assert.equal(
      isNeutralEffects(key, themesFile.themes[key].effects),
      flat,
      `${key}: isNeutralEffects and the active-family definition disagree`,
    );
  }
});
