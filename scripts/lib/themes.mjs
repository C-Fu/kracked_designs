/**
 * Theme engine and token contract for kracked_designs.
 *
 * Owns the 10-token theme contract (7 colours + radius + 2 font stacks), the
 * per-token grammars that make CSS injection impossible, the WCAG contrast gate
 * over the preview kit's usage matrix, manifest-ordered theme listing and
 * deterministic `--kd-*` CSS rendering.
 *
 * Pure leaf: no writes on import, no CLI, node: builtins only. `loadThemes` is
 * the single function that touches disk.
 */

import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/** The fixed token contract, in canonical iteration order. */
export const TOKEN_KEYS = Object.freeze([
  'background',
  'surface',
  'border',
  'text',
  'textMuted',
  'accent',
  'accentAlt',
  'radius',
  'fontSans',
  'fontMono',
]);

/** Per-token grammar kind, keyed by token name. */
export const TOKEN_SPEC = Object.freeze({
  background: Object.freeze({ kind: 'color' }),
  surface: Object.freeze({ kind: 'color' }),
  border: Object.freeze({ kind: 'color' }),
  text: Object.freeze({ kind: 'color' }),
  textMuted: Object.freeze({ kind: 'color' }),
  accent: Object.freeze({ kind: 'color' }),
  accentAlt: Object.freeze({ kind: 'color' }),
  radius: Object.freeze({ kind: 'length' }),
  fontSans: Object.freeze({ kind: 'font' }),
  fontMono: Object.freeze({ kind: 'font' }),
});

/** Token name -> CSS custom property name (`--kd-*`). */
export const CSS_VARS = Object.freeze({
  background: '--kd-background',
  surface: '--kd-surface',
  border: '--kd-border',
  text: '--kd-text',
  textMuted: '--kd-text-muted',
  accent: '--kd-accent',
  accentAlt: '--kd-accent-alt',
  radius: '--kd-radius',
  fontSans: '--kd-font-sans',
  fontMono: '--kd-font-mono',
});

/**
 * The token grammar as data: the single literal home of every pattern source,
 * cap and family list the checker reads. Kinds are derived from TOKEN_SPEC so
 * the token contract stays the only source of which kind each token is.
 */
export const GRAMMAR = Object.freeze({
  kinds: Object.freeze(Object.fromEntries(TOKEN_KEYS.map((token) => [token, TOKEN_SPEC[token].kind]))),
  banned: Object.freeze({
    char: '[\\u0000-\\u001f\\u007f;{}<>\\\\@!]',
    sequences: Object.freeze(['url(', 'var(', 'expression(']),
  }),
  colour: Object.freeze({ hex: '^#[0-9a-fA-F]{6}$' }),
  length: Object.freeze({
    pattern: '^(?:[1-9][0-9]*(?:\\.[0-9]+)?|0\\.[0-9]+)(px|rem)$',
    caps: Object.freeze({ px: 128, rem: 8 }),
  }),
  font: Object.freeze({
    quotedFamily: '^"[A-Za-z0-9 _-]+"$',
    bareFamily: '^[A-Za-z][A-Za-z0-9 _-]*$',
    genericFamilies: Object.freeze([
      'serif',
      'sans-serif',
      'monospace',
      'cursive',
      'fantasy',
      'system-ui',
      'ui-sans-serif',
      'ui-serif',
      'ui-monospace',
      'ui-rounded',
      'math',
      'emoji',
      'fangsong',
    ]),
    maxStackLength: 200,
    maxFamilies: 8,
    maxFamilyLength: 60,
  }),
});

/** Radius ceilings per unit, quoted by the page's error copy. */
export const RADIUS_CAPS = GRAMMAR.length.caps;

/** Closed set of generic families a font stack may end with. */
export const GENERIC_FAMILIES = GRAMMAR.font.genericFamilies;

/** The tokens whose canonical form is lowercased, in TOKEN_KEYS order. */
const COLOR_TOKEN_KEYS = Object.freeze(TOKEN_KEYS.filter((token) => TOKEN_SPEC[token].kind === 'color'));

/**
 * Check one raw token value against the grammar data.
 * Pure over its parameters and locals, so its own source text is exactly what
 * the browser runs (THEME_GRAMMAR_JS). Returns the canonical value on success.
 * @returns {{ ok: true, value: string } | { ok: false, code: string, detail: string | { type: string, value: string } }}
 */
function checkToken(token, raw, grammar) {
  const kind = grammar.kinds[token];
  if (typeof raw === 'string') {
    const charMatch = new RegExp(grammar.banned.char).exec(raw);
    if (charMatch) {
      return { ok: false, code: 'theme-banned-character', detail: { type: 'character', value: charMatch[0] } };
    }
    const lower = raw.toLowerCase();
    for (const sequence of grammar.banned.sequences) {
      const index = lower.indexOf(sequence);
      if (index !== -1) {
        return {
          ok: false,
          code: 'theme-banned-character',
          detail: { type: 'sequence', value: raw.slice(index, index + sequence.length) },
        };
      }
    }
  }
  if (kind === 'color') {
    if (typeof raw !== 'string' || !new RegExp(grammar.colour.hex).test(raw.trim())) {
      return { ok: false, code: 'theme-invalid-hex', detail: 'a 6-digit hex colour' };
    }
    return { ok: true, value: raw.trim().toLowerCase() };
  }
  if (kind === 'length') {
    if (typeof raw !== 'string') {
      return { ok: false, code: 'theme-invalid-radius', detail: '0 or a px/rem length' };
    }
    const value = raw.trim();
    if (value === '0') {
      return { ok: true, value };
    }
    const match = new RegExp(grammar.length.pattern).exec(value);
    if (!match) {
      return { ok: false, code: 'theme-invalid-radius', detail: '0 or a px/rem length' };
    }
    const unit = match[1];
    if (Number.parseFloat(value) > grammar.length.caps[unit]) {
      return {
        ok: false,
        code: 'theme-invalid-radius',
        detail: 'a length of at most ' + grammar.length.caps[unit] + unit,
      };
    }
    return { ok: true, value };
  }
  if (typeof raw !== 'string') {
    return { ok: false, code: 'theme-invalid-font', detail: 'a font stack ending in a generic family' };
  }
  const value = raw.trim();
  if (value.length === 0 || value.length > grammar.font.maxStackLength) {
    return {
      ok: false,
      code: 'theme-invalid-font',
      detail: 'a non-empty stack of at most ' + grammar.font.maxStackLength + ' characters',
    };
  }
  const families = value.split(',').map((family) => family.trim());
  if (families.length > grammar.font.maxFamilies) {
    return { ok: false, code: 'theme-invalid-font', detail: 'at most ' + grammar.font.maxFamilies + ' families' };
  }
  for (const family of families) {
    if (
      family.length === 0 ||
      family.length > grammar.font.maxFamilyLength ||
      (!new RegExp(grammar.font.quotedFamily).test(family) && !new RegExp(grammar.font.bareFamily).test(family))
    ) {
      return {
        ok: false,
        code: 'theme-invalid-font',
        detail: 'a valid family name (got ' + JSON.stringify(family) + ')',
      };
    }
  }
  const last = families[families.length - 1];
  if (!grammar.font.genericFamilies.includes(last)) {
    return { ok: false, code: 'theme-invalid-font', detail: 'a final generic family (got ' + JSON.stringify(last) + ')' };
  }
  return { ok: true, value };
}

/**
 * Canonical emitted form: trimmed; colour tokens lowercased.
 * Pure over (token, value, colorTokens), so the page runs the same text.
 */
function canonicalizeToken(token, value, colorTokens) {
  const trimmed = value.trim();
  return colorTokens.includes(token) ? trimmed.toLowerCase() : trimmed;
}

/**
 * The grammar checker as self-contained page source: the GRAMMAR data, the
 * colour-token list and the same checkToken/canonicalizeToken text Node runs.
 * Composed by concatenation, never a template that also interpolates source.
 */
export const THEME_GRAMMAR_JS =
  '(function () {\n' +
  'var GRAMMAR = ' + JSON.stringify(GRAMMAR) + ';\n' +
  'var COLOR_TOKENS = ' + JSON.stringify(COLOR_TOKEN_KEYS) + ';\n' +
  canonicalizeToken.toString() + '\n' +
  checkToken.toString() + '\n' +
  'return { check: function (token, raw) { return checkToken(token, raw, GRAMMAR); },' +
  ' canonical: function (token, value) { return canonicalizeToken(token, value, COLOR_TOKENS); } };\n' +
  '})()';

/** Named failure for every theme-contract violation. */
export class ThemeError extends Error {
  /**
   * @param {string} code  Machine-readable failure code.
   * @param {string} message  Human-readable message naming theme + token.
   * @param {{ theme?: string, token?: string, path?: string, reason?: string }} [detail]
   */
  constructor(code, message, detail = {}) {
    super(message);
    this.name = 'ThemeError';
    this.code = code;
    this.theme = detail.theme ?? null;
    this.token = detail.token ?? null;
    this.path = detail.path ?? null;
    this.reason = detail.reason ?? null;
  }
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function invalidToken(themeKey, token, code, expected, raw) {
  return new ThemeError(
    code,
    `theme "${themeKey}" token "${token}": expected ${expected} (got ${JSON.stringify(raw)})`,
    { theme: themeKey, token },
  );
}

/**
 * Validate one token value and throw the engine's named error on failure.
 * The verdict is checkToken's - the same code text the page runs.
 */
function validateTokenValue(themeKey, token, raw) {
  const result = checkToken(token, raw, GRAMMAR);
  if (result.ok) return;
  if (result.code === 'theme-banned-character') {
    throw new ThemeError(
      result.code,
      `theme "${themeKey}" token "${token}": banned ${result.detail.type} ${JSON.stringify(result.detail.value)}`,
      { theme: themeKey, token },
    );
  }
  throw invalidToken(themeKey, token, result.code, result.detail, raw);
}

/**
 * Validate one theme's token set against the fixed contract.
 * Exact-set first (missing and extra together), then each token's grammar.
 * Returns true on success; throws ThemeError on failure.
 */
export function validateTheme(themeKey, tokens) {
  if (!isPlainObject(tokens)) {
    throw new ThemeError('theme-token-set', `theme "${themeKey}": expected a token object`, {
      theme: themeKey,
    });
  }
  const missing = TOKEN_KEYS.filter((k) => !Object.prototype.hasOwnProperty.call(tokens, k));
  const extra = Object.keys(tokens)
    .filter((k) => !TOKEN_KEYS.includes(k) && k !== 'effects')
    .sort();
  if (missing.length > 0 || extra.length > 0) {
    throw new ThemeError(
      'theme-token-set',
      `theme "${themeKey}": missing [${missing.join(', ')}] extra [${extra.join(', ')}]`,
      { theme: themeKey },
    );
  }
  for (const token of TOKEN_KEYS) validateTokenValue(themeKey, token, tokens[token]);
  if (Object.prototype.hasOwnProperty.call(tokens, 'effects')) validateEffects(themeKey, tokens.effects);
  return true;
}

/** WCAG 2.2 contrast thresholds by usage role (D-02). */
export const ROLE_THRESHOLDS = Object.freeze({
  'body-text': 4.5,
  'large-text': 3,
  'ui-component': 3,
  'focus-indicator': 3,
});

/**
 * The preview kit's token-pair usage matrix (D-01): exactly the pairs the kit
 * renders, each with its usage role. `minRatio` is the role threshold, so the
 * threshold is data rather than a guess.
 */
export const MATRIX = Object.freeze([
  Object.freeze({ id: 'text-on-background', fg: 'text', bg: 'background', role: 'body-text', minRatio: ROLE_THRESHOLDS['body-text'] }),
  Object.freeze({ id: 'text-on-surface', fg: 'text', bg: 'surface', role: 'body-text', minRatio: ROLE_THRESHOLDS['body-text'] }),
  Object.freeze({ id: 'muted-on-background', fg: 'textMuted', bg: 'background', role: 'body-text', minRatio: ROLE_THRESHOLDS['body-text'] }),
  Object.freeze({ id: 'muted-on-surface', fg: 'textMuted', bg: 'surface', role: 'body-text', minRatio: ROLE_THRESHOLDS['body-text'] }),
  Object.freeze({ id: 'accent-on-background', fg: 'accent', bg: 'background', role: 'body-text', minRatio: ROLE_THRESHOLDS['body-text'] }),
  Object.freeze({ id: 'label-on-accent', fg: 'background', bg: 'accent', role: 'body-text', minRatio: ROLE_THRESHOLDS['body-text'] }),
  Object.freeze({ id: 'border-on-background', fg: 'border', bg: 'background', role: 'ui-component', minRatio: ROLE_THRESHOLDS['ui-component'] }),
  Object.freeze({ id: 'focus-on-background', fg: 'accentAlt', bg: 'background', role: 'focus-indicator', minRatio: ROLE_THRESHOLDS['focus-indicator'] }),
]);

/**
 * Named, measured contrast exemptions (D-03): a shrinking budget.
 * Each `{ theme, pair, reason, ratio }` entry is honoured only on an exact
 * theme+pair match while the pair still fails at the recorded 2-decimal ratio;
 * a stale entry (the pair now passes) is itself an error.
 */
export const CONTRAST_EXEMPTIONS = Object.freeze([]);

/** The ten preview-kit sections (Phase 18 roadmap): the kit side of the contract. */
export const KIT_SECTIONS = Object.freeze([
  'type-scale',
  'buttons',
  'form-controls',
  'cards',
  'badges-tags',
  'data-table',
  'header-nav',
  'alert',
  'empty-state',
  'prompt-block',
]);

/**
 * Token-pair usage per kit section: the bridge between the Phase 18 kit and
 * MATRIX until the kit CSS exists. Every MATRIX pair appears at least once and
 * every section uses at least one pair; the bidirectional test enforces both.
 */
export const KIT_USAGE = Object.freeze([
  Object.freeze({ section: 'type-scale', pair: 'text-on-background' }),
  Object.freeze({ section: 'type-scale', pair: 'muted-on-background' }),
  Object.freeze({ section: 'buttons', pair: 'label-on-accent' }),
  Object.freeze({ section: 'buttons', pair: 'focus-on-background' }),
  Object.freeze({ section: 'form-controls', pair: 'text-on-surface' }),
  Object.freeze({ section: 'form-controls', pair: 'border-on-background' }),
  Object.freeze({ section: 'form-controls', pair: 'focus-on-background' }),
  Object.freeze({ section: 'cards', pair: 'text-on-surface' }),
  Object.freeze({ section: 'cards', pair: 'muted-on-surface' }),
  Object.freeze({ section: 'cards', pair: 'border-on-background' }),
  Object.freeze({ section: 'badges-tags', pair: 'accent-on-background' }),
  Object.freeze({ section: 'badges-tags', pair: 'label-on-accent' }),
  Object.freeze({ section: 'data-table', pair: 'text-on-surface' }),
  Object.freeze({ section: 'data-table', pair: 'muted-on-surface' }),
  Object.freeze({ section: 'data-table', pair: 'border-on-background' }),
  Object.freeze({ section: 'header-nav', pair: 'text-on-background' }),
  Object.freeze({ section: 'header-nav', pair: 'accent-on-background' }),
  Object.freeze({ section: 'alert', pair: 'accent-on-background' }),
  Object.freeze({ section: 'alert', pair: 'label-on-accent' }),
  Object.freeze({ section: 'empty-state', pair: 'muted-on-background' }),
  Object.freeze({ section: 'empty-state', pair: 'text-on-background' }),
  Object.freeze({ section: 'prompt-block', pair: 'text-on-surface' }),
  Object.freeze({ section: 'prompt-block', pair: 'border-on-background' }),
]);

/** The engine's single 2-decimal ratio serialisation, shared by the gate and the preview. */
export const round2 = (value) => Math.round(value * 100) / 100;

// ─── Effect contract ─────────────────────────────────────────────────────────
// The single literal home of the effect vocabulary: families, fields, kinds,
// closed enum allowlists, neutral defaults and safety caps. Every derived table
// below and every consumer (validation, resolution, later CSS emission) iterates
// EFFECT_PATHS - never Object.keys() of authored data - so the schema cannot
// drift between consumers.

function deepFreeze(value) {
  if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const child of Object.values(value)) deepFreeze(child);
  }
  return value;
}

/** The effect schema as data: 4 families, 10 fields, in contract order. */
export const EFFECT_SPEC = deepFreeze({
  box: {
    style: { kind: 'enum', values: ['hard', 'soft', 'bevel'], default: 'soft' },
    corner: { kind: 'enum', values: ['sharp', 'rounded'], default: 'sharp' },
  },
  crt: {
    scanlines: { kind: 'strength', default: 0, cap: { alpha: 0.15 } },
    glow: { kind: 'strength', default: 0, cap: { blurPx: 10 } },
    bloom: { kind: 'strength', default: 0, cap: { alpha: 0.1 } },
    curvature: { kind: 'strength', default: 0, cap: { radiusPx: 32, shadeAlpha: 0.1, highlightAlpha: 0.04 } },
  },
  grain: {
    noise: { kind: 'strength', default: 0, cap: { alpha: 0.08 } },
    vignette: { kind: 'strength', default: 0, cap: { alpha: 0.25 } },
  },
  motion: {
    kind: { kind: 'enum', values: ['flicker', 'roll', 'pulse'], default: 'pulse' },
    intensity: { kind: 'strength', default: 0, cap: { opacitySwing: 0.05, maxHz: 0.5 } },
  },
});

/** The spec entry for one dotted effect path. */
function effectSpecAt(path) {
  const [family, field] = path.split('.');
  return EFFECT_SPEC[family][field];
}

/** The ordered flatten of EFFECT_SPEC: the one enumeration every consumer uses. */
export const EFFECT_PATHS = Object.freeze(
  Object.keys(EFFECT_SPEC).flatMap((family) =>
    Object.keys(EFFECT_SPEC[family]).map((field) => `${family}.${field}`),
  ),
);

/** The complete neutral shape: every field at its EFFECT_SPEC default, in spec order. */
export const EFFECT_DEFAULTS = deepFreeze(
  Object.fromEntries(
    Object.keys(EFFECT_SPEC).map((family) => [
      family,
      Object.fromEntries(
        Object.keys(EFFECT_SPEC[family]).map((field) => [field, EFFECT_SPEC[family][field].default]),
      ),
    ]),
  ),
);

/** Dotted effect path -> its base CSS custom property (`--kdfx-*`). */
export const EFFECT_VARS = deepFreeze(
  Object.fromEntries(EFFECT_PATHS.map((path) => [path, `--kdfx-${path.replaceAll('.', '-')}`])),
);

/** Enum path -> enum value -> its flag CSS custom property (`--kdfx-*-<value>`). */
export const EFFECT_FLAG_VARS = deepFreeze(
  Object.fromEntries(
    EFFECT_PATHS.filter((path) => effectSpecAt(path).kind === 'enum').map((path) => [
      path,
      Object.fromEntries(
        effectSpecAt(path).values.map((value) => [value, `--kdfx-${path.replaceAll('.', '-')}-${value}`]),
      ),
    ]),
  ),
);

/** Strength path -> its safety cap object (exactly the strength paths). */
export const EFFECT_CAPS = deepFreeze(
  Object.fromEntries(
    EFFECT_PATHS.filter((path) => effectSpecAt(path).kind === 'strength').map((path) => [
      path,
      effectSpecAt(path).cap,
    ]),
  ),
);

/** The engine code every effect-contract failure carries. */
export const EFFECT_ERROR_CODE = 'theme-invalid-effect';

/** The reserved pause contract: a root attribute set by the Phase 32/35 control. */
export const REDUCE_EFFECTS_ATTRIBUTE = 'data-reduce-effects';

/** The selector later phases honour to pause every effect. */
export const REDUCE_EFFECTS_SELECTOR = `:root[${REDUCE_EFFECTS_ATTRIBUTE}="true"]`;

/** The single tone-down factor for the reduced effect layer (D-02). */
export const REDUCE_EFFECTS_FACTOR = 0.35;

/** One named effect failure: the message is the human form of { path, reason }. */
function effectError(themeKey, path, reason) {
  return new ThemeError(EFFECT_ERROR_CODE, `${themeKey}.${path}: ${reason}`, {
    theme: themeKey,
    path,
    reason,
  });
}

/** Fresh deep copy of plain effect data (the resolver never returns frozen defaults). */
function cloneEffectValue(value) {
  if (Array.isArray(value)) return value.map(cloneEffectValue);
  if (value !== null && typeof value === 'object') {
    const out = {};
    for (const [key, child] of Object.entries(value)) out[key] = cloneEffectValue(child);
    return out;
  }
  return value;
}

/** Honest rendering of an authored value inside an error reason. */
function describeValue(raw) {
  if (typeof raw === 'string') return JSON.stringify(raw);
  if (typeof raw === 'number') return String(raw);
  if (raw === undefined) return 'undefined';
  try {
    const json = JSON.stringify(raw);
    return json === undefined ? String(raw) : json;
  } catch {
    return String(raw);
  }
}

/**
 * Check one raw strength against the effect contract: a finite number in
 * [0,1] that is exactly its own 2-decimal form. Returns a verdict; never a
 * rewritten value - invalid input is rejected, never rounded or clamped.
 */
function checkStrength(raw) {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) {
    return { ok: false, reason: `expected a number in [0,1], got ${describeValue(raw)}` };
  }
  if (Object.is(raw, -0)) {
    return { ok: false, reason: 'expected a canonical number in [0,1], got -0' };
  }
  if (raw < 0 || raw > 1) {
    return { ok: false, reason: `expected a number in [0,1], got ${describeValue(raw)}` };
  }
  if (raw !== round2(raw)) {
    return { ok: false, reason: `expected at most 2 decimals, got ${describeValue(raw)}` };
  }
  return { ok: true, value: round2(raw) };
}

/**
 * Validate one theme's `effects` object against the closed effect schema.
 * Shape first (plain object, known families, known fields), then each family's
 * values in EFFECT_SPEC order; unknown names are sorted so the first error is
 * independent of the input's key order. Throws ThemeError on the first failure.
 */
export function validateEffects(themeKey, effects) {
  if (!isPlainObject(effects)) {
    throw effectError(themeKey, 'effects', 'expected an object');
  }
  const unknownFamily = Object.keys(effects)
    .filter((family) => !Object.prototype.hasOwnProperty.call(EFFECT_SPEC, family))
    .sort()[0];
  if (unknownFamily !== undefined) {
    throw effectError(
      themeKey,
      `effects.${unknownFamily}`,
      `unknown family, expected one of ${Object.keys(EFFECT_SPEC).join(', ')}`,
    );
  }
  for (const family of Object.keys(EFFECT_SPEC)) {
    if (!Object.prototype.hasOwnProperty.call(effects, family)) continue;
    const fields = effects[family];
    if (!isPlainObject(fields)) {
      throw effectError(themeKey, `effects.${family}`, 'expected an object');
    }
    const unknownField = Object.keys(fields)
      .filter((field) => !Object.prototype.hasOwnProperty.call(EFFECT_SPEC[family], field))
      .sort()[0];
    if (unknownField !== undefined) {
      throw effectError(
        themeKey,
        `effects.${family}.${unknownField}`,
        `unknown field, expected one of ${Object.keys(EFFECT_SPEC[family]).join(', ')}`,
      );
    }
    for (const field of Object.keys(EFFECT_SPEC[family])) {
      if (!Object.prototype.hasOwnProperty.call(fields, field)) continue;
      const spec = EFFECT_SPEC[family][field];
      const raw = fields[field];
      const path = `effects.${family}.${field}`;
      if (spec.kind === 'enum') {
        if (typeof raw !== 'string' || !spec.values.includes(raw)) {
          throw effectError(
            themeKey,
            path,
            `expected one of ${spec.values.map((value) => JSON.stringify(value)).join(', ')}, got ${describeValue(raw)}`,
          );
        }
      } else {
        const verdict = checkStrength(raw);
        if (!verdict.ok) throw effectError(themeKey, path, verdict.reason);
      }
    }
  }
  return true;
}

/**
 * Resolve one theme's `effects` to the complete shape, in EFFECT_PATHS order.
 * `undefined` resolves to a fresh neutral shape; anything else is validated
 * first, then merged per path by reading authored values through
 * hasOwnProperty - never a spread of authored keys.
 */
export function resolveEffects(themeKey, effects) {
  if (effects === undefined) return cloneEffectValue(EFFECT_DEFAULTS);
  validateEffects(themeKey, effects);
  const resolved = {};
  for (const family of Object.keys(EFFECT_SPEC)) {
    const authored = Object.prototype.hasOwnProperty.call(effects, family) ? effects[family] : {};
    const out = {};
    for (const field of Object.keys(EFFECT_SPEC[family])) {
      const spec = EFFECT_SPEC[family][field];
      out[field] = Object.prototype.hasOwnProperty.call(authored, field)
        ? spec.kind === 'strength'
          ? round2(authored[field])
          : authored[field]
        : spec.default;
    }
    resolved[family] = out;
  }
  return resolved;
}

/**
 * True when every field of the resolved shape equals its neutral default -
 * the theme emits no visual effect. Malformed input throws (via resolveEffects).
 */
export function isNeutralEffects(themeKey, effects) {
  const resolved = resolveEffects(themeKey, effects);
  return EFFECT_PATHS.every((path) => {
    const [family, field] = path.split('.');
    return resolved[family][field] === EFFECT_DEFAULTS[family][field];
  });
}

// ─── Effect CSS ─────────────────────────────────────────────────────────────
// The rendering half of the effect contract: per-theme `--kdfx-*` declarations
// (base path values, enum flags, rebaked tokens, cap-mapped paint/motion) and
// one static `EFFECTS_CSS` layer that consumes only those variables. Every
// name and magnitude comes from the EFFECT_* tables above - no authored string
// is ever interpolated into CSS.

/** Enum motion kind -> its frozen keyframe literal (never a selector from data). */
export const EFFECT_MOTION_NAMES = deepFreeze({
  flicker: 'kdfx-flicker',
  roll: 'kdfx-roll',
  pulse: 'kdfx-pulse',
});

/** The theme tokens the base layer consumes, rebaked under the effect namespace. */
const EFFECT_REBAKED_TOKENS = Object.freeze([
  'background',
  'border',
  'text',
  'accent',
  'accentAlt',
  'radius',
]);

/**
 * The fraction toward black applied to the theme background for the curvature
 * shade - never the raw background, which would be invisible on light themes.
 */
export const CURVATURE_DARKEN = 0.5;

/**
 * The one curvature paint derivation: both renderEffectDeclarations (the CSS
 * text) and effectOverlaySources (the contrast model) read this result, so the
 * painted values and the modelled maximum alphas cannot drift. `strength` is an
 * already-resolved, validated crt.curvature value.
 */
export function curvaturePaint(tokens, strength) {
  const cap = EFFECT_CAPS['crt.curvature'];
  const background = hexToRgb(tokens.background);
  return {
    radiusPx: round2(strength * cap.radiusPx),
    shade: {
      r: Math.round(background.r * (1 - CURVATURE_DARKEN)),
      g: Math.round(background.g * (1 - CURVATURE_DARKEN)),
      b: Math.round(background.b * (1 - CURVATURE_DARKEN)),
      a: round2(strength * cap.shadeAlpha),
    },
    highlight: { r: 255, g: 255, b: 255, a: round2(strength * cap.highlightAlpha) },
  };
}

/**
 * Render one theme's `--kdfx-*` declarations, in EFFECT_PATHS order.
 * Pure over its parameters: values come from resolveEffects and the frozen
 * EFFECT_* tables, never from Object.keys of authored data.
 */
export function renderEffectDeclarations(themeKey, effects, tokens) {
  const resolved = resolveEffects(themeKey, effects);
  const { crt, grain, motion } = resolved;
  const lines = EFFECT_PATHS.map((path) => {
    const [family, field] = path.split('.');
    const value = resolved[family][field];
    const rendered = EFFECT_SPEC[family][field].kind === 'enum' ? value : String(round2(value));
    return `  ${EFFECT_VARS[path]}: ${rendered};`;
  });
  const paint = (token, alpha) => {
    const { r, g, b } = hexToRgb(tokens[token]);
    return `rgba(${r},${g},${b},${round2(alpha)})`;
  };
  lines.push(`  --kdfx-scanline-color: ${paint('background', crt.scanlines * EFFECT_CAPS['crt.scanlines'].alpha)};`);
  for (const path of EFFECT_PATHS) {
    const [family, field] = path.split('.');
    const spec = EFFECT_SPEC[family][field];
    if (spec.kind !== 'enum') continue;
    for (const value of spec.values) {
      lines.push(`  ${EFFECT_FLAG_VARS[path][value]}: ${resolved[family][field] === value ? 1 : 0};`);
    }
  }
  for (const token of EFFECT_REBAKED_TOKENS) {
    const name = CSS_VARS[token].replace(/^--kd-/, '--kdfx-');
    lines.push(`  ${name}: ${canonicalTokenValue(token, tokens[token])};`);
  }
  const swingCap = EFFECT_CAPS['motion.intensity'];
  const minDuration = 1 / swingCap.maxHz; // the period at the cap - the clamp is the cap itself
  lines.push(`  --kdfx-glow-color: ${paint('text', crt.glow * 0.35)};`);
  lines.push(`  --kdfx-glow-blur: ${round2(crt.glow * EFFECT_CAPS['crt.glow'].blurPx)}px;`);
  lines.push(`  --kdfx-bloom-color: ${paint('accent', crt.bloom * EFFECT_CAPS['crt.bloom'].alpha)};`);
  lines.push(`  --kdfx-grain-color: ${paint('text', grain.noise * EFFECT_CAPS['grain.noise'].alpha)};`);
  lines.push(`  --kdfx-vignette-color: ${paint('background', grain.vignette * EFFECT_CAPS['grain.vignette'].alpha)};`);
  lines.push(`  --kdfx-motion-swing: ${round2(motion.intensity * swingCap.opacitySwing)};`);
  lines.push(
    `  --kdfx-motion-duration: ${
      motion.intensity === 0 ? '0s' : `${round2(Math.max(minDuration, 1 / (motion.intensity * swingCap.maxHz)))}s`
    };`,
  );
  lines.push(`  --kdfx-motion-name: ${motion.intensity === 0 ? 'none' : EFFECT_MOTION_NAMES[motion.kind]};`);
  const curve = curvaturePaint(tokens, crt.curvature);
  lines.push(`  --kdfx-curvature-radius: ${curve.radiusPx}px;`);
  lines.push(`  --kdfx-curvature-shade: rgba(${curve.shade.r},${curve.shade.g},${curve.shade.b},${curve.shade.a});`);
  lines.push(
    `  --kdfx-curvature-highlight: rgba(${curve.highlight.r},${curve.highlight.g},${curve.highlight.b},${curve.highlight.a});`,
  );
  return lines.join('\n');
}

/** The shared overlay declarations every atmosphere pseudo-element carries. */
function overlayDeclarations(inset) {
  return [
    '  content: "";',
    '  position: fixed;',
    `  inset: ${inset};`,
    '  z-index: 1;',
    '  pointer-events: none;',
    '  user-select: none;',
  ].join('\n');
}

/**
 * The static base layer: four fixed pointer-events:none atmosphere overlays
 * that consume only `--kdfx-*` variables, three shared opacity-only keyframes,
 * bounded leaf treatments and the inert pause hook. Declares no custom
 * property, uses no colour literal, asset, filter/transform/will-change or
 * blend mode, and never references `--kd-*`.
 */
export const EFFECTS_CSS = [
  'html::before {',
  overlayDeclarations('0'),
  '  background-image: repeating-linear-gradient(to bottom, transparent 0 3px, var(--kdfx-scanline-color) 3px 4px);',
  '}',
  'body::before {',
  overlayDeclarations('0'),
  '  background-image: radial-gradient(ellipse at 50% 30%, var(--kdfx-bloom-color), transparent 70%);',
  '  animation-name: var(--kdfx-motion-name);',
  '  animation-duration: var(--kdfx-motion-duration);',
  '  animation-timing-function: ease-in-out;',
  '  animation-iteration-count: infinite;',
  '}',
  'body::after {',
  overlayDeclarations('0'),
  '  background-image:',
  '    radial-gradient(var(--kdfx-grain-color) 1px, transparent 1px),',
  '    radial-gradient(var(--kdfx-grain-color) 1px, transparent 1px),',
  '    radial-gradient(var(--kdfx-grain-color) 1px, transparent 1px),',
  '    radial-gradient(ellipse at center, transparent 55%, var(--kdfx-vignette-color) 100%);',
  '  background-size: 4px 4px, 6px 6px, 8px 8px, 100% 100%;',
  '}',
  'html::after {',
  overlayDeclarations('-24px'),
  '  border-radius: 3% / 4%;',
  '  background-image: radial-gradient(ellipse at center, transparent calc(100% - var(--kdfx-curvature-radius)), var(--kdfx-curvature-shade) 100%);',
  '  box-shadow: inset 2px 2px var(--kdfx-curvature-radius) var(--kdfx-curvature-highlight);',
  '}',
  '@keyframes kdfx-flicker {',
  '  0%, 100% { opacity: 1; }',
  '  46% { opacity: 1; }',
  '  48% { opacity: calc(1 - var(--kdfx-motion-swing)); }',
  '  52% { opacity: 1; }',
  '  71% { opacity: 1; }',
  '  73% { opacity: calc(1 - var(--kdfx-motion-swing)); }',
  '  77% { opacity: 1; }',
  '}',
  '@keyframes kdfx-roll {',
  '  0% { opacity: 1; }',
  '  50% { opacity: calc(1 - var(--kdfx-motion-swing)); }',
  '  100% { opacity: 1; }',
  '}',
  '@keyframes kdfx-pulse {',
  '  0%, 100% { opacity: 1; }',
  '  50% { opacity: calc(1 - var(--kdfx-motion-swing)); }',
  '}',
  ':where(h1, h2, h3, code, .kit-mono, .kit-token-name, .kit-effect-name, .kit-effect-var) {',
  '  text-shadow: 0 0 var(--kdfx-glow-blur) var(--kdfx-glow-color);',
  '}',
  ':where(.kit-card, .kit-table-wrap, .kit-prompt, .kit-alert, .kit-empty, .kit-appbar, .kit-btn, button, input, select, textarea, .kit-badge, .kit-tag, .kit-kbd, .kit-chip, .kit-fx-box, .kit-fx-crt, .kit-fx-grain) {',
  '  box-shadow:',
  '    4px 4px 0 0 color-mix(in srgb, var(--kdfx-border) calc(60% * var(--kdfx-box-style-hard)), transparent),',
  '    0 2px 8px 0 color-mix(in srgb, var(--kdfx-border) calc(40% * var(--kdfx-box-style-soft)), transparent),',
  '    inset 2px 2px 0 0 color-mix(in srgb, var(--kdfx-text) calc(30% * var(--kdfx-box-style-bevel)), transparent),',
  '    inset -2px -2px 0 0 color-mix(in srgb, var(--kdfx-border) calc(30% * var(--kdfx-box-style-bevel)), transparent);',
  '  border-radius: calc(var(--kdfx-radius) * var(--kdfx-box-corner-rounded));',
  '}',
  '@media print {',
  '  html::before, html::after, body::before, body::after { display: none; }',
  '}',
  '@media (forced-colors: active) {',
  '  html::before, html::after, body::before, body::after { display: none; }',
  '}',
  `${REDUCE_EFFECTS_SELECTOR} body::before {`,
  '  animation: none;',
  '}',
].join('\n');

/**
 * Parse a 6-digit hex colour into sRGB channels, or return null.
 * Pure over its parameter: the page runs this same source (THEME_CONTRAST_JS).
 * Rejects by length and by the hex alphabet via indexOf - no regex, so the
 * grammar's hex pattern stays the only hex literal in the module.
 */
function parseHex6(hex) {
  if (typeof hex !== 'string') {
    return null;
  }
  var value = hex.trim();
  if (value.charAt(0) !== '#') {
    return null;
  }
  value = value.slice(1);
  if (value.length !== 6) {
    return null;
  }
  var alphabet = '0123456789abcdefABCDEF';
  for (var i = 0; i < value.length; i++) {
    if (alphabet.indexOf(value.charAt(i)) === -1) {
      return null;
    }
  }
  var r = Number.parseInt(value.slice(0, 2), 16);
  var g = Number.parseInt(value.slice(2, 4), 16);
  var b = Number.parseInt(value.slice(4, 6), 16);
  if (!Number.isFinite(r) || !Number.isFinite(g) || !Number.isFinite(b)) {
    return null;
  }
  return { r: r, g: g, b: b };
}

/** sRGB channel (0-255) to linear light. A function declaration so its source ships. */
function channelLuminance(channel) {
  var s = channel / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

/** WCAG relative luminance of parsed sRGB channels. */
function luminanceOfRgb(rgb) {
  return 0.2126 * channelLuminance(rgb.r) + 0.7152 * channelLuminance(rgb.g) + 0.0722 * channelLuminance(rgb.b);
}

/** WCAG contrast ratio between two hex strings, or null when either cannot parse. */
function contrastOfHex(a, b) {
  var rgbA = parseHex6(a);
  var rgbB = parseHex6(b);
  if (rgbA === null || rgbB === null) {
    return null;
  }
  var la = luminanceOfRgb(rgbA);
  var lb = luminanceOfRgb(rgbB);
  var hi = la >= lb ? la : lb;
  var lo = la >= lb ? lb : la;
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * The contrast core as self-contained page source: the same parse, luminance,
 * ratio and rounding text Node runs. Composed by concatenation.
 */
export const THEME_CONTRAST_JS =
  '(function () {\n' +
  parseHex6.toString() + '\n' +
  channelLuminance.toString() + '\n' +
  luminanceOfRgb.toString() + '\n' +
  contrastOfHex.toString() + '\n' +
  'var round2 = ' + round2.toString() + ';\n' +
  'return { contrast: contrastOfHex, round2: round2 };\n' +
  '})()';

/** Parse a validated 6-digit hex colour into sRGB channels. */
export function hexToRgb(hex) {
  const rgb = parseHex6(hex);
  if (rgb === null) {
    throw new ThemeError('theme-invalid-hex', `expected a 6-digit hex colour (got ${JSON.stringify(hex)})`);
  }
  return rgb;
}

/** WCAG relative luminance of a 6-digit hex colour. */
export function relativeLuminance(hex) {
  return luminanceOfRgb(hexToRgb(hex));
}

/** WCAG contrast ratio between two 6-digit hex colours (>= 1, order-free). */
export function contrastRatio(a, b) {
  hexToRgb(a);
  hexToRgb(b);
  return contrastOfHex(a, b);
}

/**
 * The six painted overlay sources in fixed paint order - html::before
 * scanlines, body::before bloom, body::after grain, body::after vignette,
 * html::after curvature shade, html::after curvature highlight - each
 * `{ name, r, g, b, a }` where `a` is the resolved strength times its
 * EFFECT_CAPS alpha: the exact cap-mapped formula renderEffectDeclarations
 * paints (the curvature pair shares curvaturePaint). Inactive families
 * contribute alpha 0.
 */
export function effectOverlaySources(tokens) {
  const resolved = resolveEffects('overlay', tokens.effects);
  const source = (name, token, strength, cap) => {
    const { r, g, b } = hexToRgb(tokens[token]);
    return { name, r, g, b, a: round2(strength * cap) };
  };
  const curve = curvaturePaint(tokens, resolved.crt.curvature);
  return [
    source('scanlines', 'background', resolved.crt.scanlines, EFFECT_CAPS['crt.scanlines'].alpha),
    source('bloom', 'accent', resolved.crt.bloom, EFFECT_CAPS['crt.bloom'].alpha),
    source('grain', 'text', resolved.grain.noise, EFFECT_CAPS['grain.noise'].alpha),
    source('vignette', 'background', resolved.grain.vignette, EFFECT_CAPS['grain.vignette'].alpha),
    { name: 'curvature-shade', ...curve.shade },
    { name: 'curvature-highlight', ...curve.highlight },
  ];
}

/**
 * Composite one overlay source over an opaque background with sRGB source-over
 * (per-channel 8-bit rounding, matching the browser) and re-serialise it as a
 * lowercase 6-digit hex string. Throws on a malformed background.
 */
export function compositeOver(overlay, backgroundHex) {
  const background = hexToRgb(backgroundHex);
  const mix = (fg, bg) => Math.round(fg * overlay.a + bg * (1 - overlay.a));
  const channels = [mix(overlay.r, background.r), mix(overlay.g, background.g), mix(overlay.b, background.b)];
  return `#${channels.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;
}

/**
 * The worst non-empty subset of the overlay stack over one MATRIX pair's
 * background: every subset composited in paint order, the minimum of
 * `round2(contrastRatio(text, composited))` returned with the subset that
 * produced it.
 */
export function worstCaseContrast(tokens, pair) {
  const sources = effectOverlaySources(tokens);
  let worst = null;
  for (let mask = 1; mask < 1 << sources.length; mask++) {
    const selected = sources.filter((source, index) => mask & (1 << index));
    let composited = tokens[pair.bg];
    for (const overlay of selected) composited = compositeOver(overlay, composited);
    const ratio = round2(contrastRatio(tokens[pair.fg], composited));
    if (worst === null || ratio < worst.ratio) {
      worst = {
        pair: pair.id,
        ratio,
        minRatio: pair.minRatio,
        overlays: selected.map((source) => source.name),
        background: composited,
      };
    }
  }
  return worst;
}

/**
 * Check one theme's tokens against MATRIX under the worst-case overlay
 * composite. Findings in MATRIX order; `[]` means every pair still meets its
 * own minRatio (the gate's `round2(ratio) < minRatio` discipline).
 */
export function checkCompositedContrast(themeKey, tokens, options = {}) {
  const matrix = options.matrix ?? MATRIX;
  const findings = [];
  for (const pair of matrix) {
    const worst = worstCaseContrast(tokens, pair);
    if (worst.ratio < pair.minRatio) {
      findings.push({
        code: 'composited-contrast-fail',
        theme: themeKey,
        pair: worst.pair,
        role: pair.role,
        ratio: worst.ratio,
        minRatio: pair.minRatio,
        overlays: worst.overlays,
        message: `theme "${themeKey}" pair "${worst.pair}" (${pair.role}): worst-case overlay ${worst.overlays.join('+')} gives ${worst.ratio}:1, below ${pair.minRatio}:1`,
      });
    }
  }
  return findings;
}

/**
 * Check one theme's tokens against the contrast matrix.
 * Returns findings in MATRIX order followed by exemption findings in
 * exemption order; `[]` means every pair passes or is exactly exempted.
 */
export function checkContrast(themeKey, tokens, options = {}) {
  const matrix = options.matrix ?? MATRIX;
  const exemptions = options.exemptions ?? CONTRAST_EXEMPTIONS;
  const findings = [];
  for (const pair of matrix) {
    const ratio = round2(contrastRatio(tokens[pair.fg], tokens[pair.bg]));
    if (ratio < pair.minRatio) {
      findings.push({
        code: 'contrast-fail',
        theme: themeKey,
        pair: pair.id,
        role: pair.role,
        ratio,
        minRatio: pair.minRatio,
        message: `theme "${themeKey}" pair "${pair.id}" (${pair.role}): ${ratio}:1 is below ${pair.minRatio}:1`,
      });
    }
  }
  const byPair = new Map(matrix.map((pair) => [pair.id, pair]));
  const seen = new Set();
  for (const exemption of exemptions) {
    if (exemption.theme !== themeKey) continue;
    const key = `${exemption.theme}\u0000${exemption.pair}`;
    if (seen.has(key)) {
      findings.push({
        code: 'exemption-duplicate',
        theme: themeKey,
        pair: exemption.pair,
        message: `theme "${themeKey}" pair "${exemption.pair}": duplicate exemption`,
      });
      continue;
    }
    seen.add(key);
    const pair = byPair.get(exemption.pair);
    if (!pair) {
      findings.push({
        code: 'exemption-unknown-pair',
        theme: themeKey,
        pair: exemption.pair,
        message: `theme "${themeKey}" pair "${exemption.pair}": exemption for a pair outside the matrix`,
      });
      continue;
    }
    if (!Number.isFinite(exemption.ratio) || round2(exemption.ratio) !== exemption.ratio) {
      findings.push({
        code: 'exemption-invalid',
        theme: themeKey,
        pair: exemption.pair,
        message: `theme "${themeKey}" pair "${exemption.pair}": exemption ratio ${JSON.stringify(exemption.ratio)} is not a finite 2-decimal number`,
      });
      continue;
    }
    const measured = round2(contrastRatio(tokens[pair.fg], tokens[pair.bg]));
    if (measured !== exemption.ratio) {
      findings.push({
        code: 'exemption-ratio',
        theme: themeKey,
        pair: exemption.pair,
        ratio: measured,
        minRatio: pair.minRatio,
        message: `theme "${themeKey}" pair "${exemption.pair}": recorded ratio ${exemption.ratio} does not match measured ${measured}`,
      });
      continue;
    }
    if (measured >= pair.minRatio) {
      findings.push({
        code: 'exemption-stale',
        theme: themeKey,
        pair: exemption.pair,
        ratio: measured,
        minRatio: pair.minRatio,
        message: `theme "${themeKey}" pair "${exemption.pair}": exemption is stale, the pair now passes at ${measured}:1`,
      });
      continue;
    }
    const index = findings.findIndex((f) => f.code === 'contrast-fail' && f.pair === pair.id);
    if (index !== -1) findings.splice(index, 1);
  }
  return findings;
}

/** Catalogue-visible mockups in manifest order (total order, never locale). */
export function liveThemeMockups(manifest) {
  return [...manifest.mockups]
    .filter((entry) => entry.status !== 'seed' && Array.isArray(entry.pages) && entry.pages.length > 0)
    .sort((a, b) => a.order - b.order || (a.folder < b.folder ? -1 : a.folder > b.folder ? 1 : 0));
}

/** Catalogue-visible theme folders in manifest order. */
export function liveThemeFolders(manifest) {
  return liveThemeMockups(manifest).map((entry) => entry.folder);
}

const THEME_FILE_KEYS = Object.freeze(['defaultTheme', 'themes']);

/**
 * Validate the themes.json envelope shape: exactly `defaultTheme` and `themes`,
 * a non-empty theme map and a non-empty default key. Never touches disk.
 */
export function validateThemeShape(themeFile) {
  if (!isPlainObject(themeFile)) {
    throw new ThemeError('theme-schema', 'themes.json: expected a JSON object at the top level');
  }
  const missing = THEME_FILE_KEYS.filter((k) => !Object.prototype.hasOwnProperty.call(themeFile, k));
  const extra = Object.keys(themeFile)
    .filter((k) => !THEME_FILE_KEYS.includes(k))
    .sort();
  if (missing.length > 0 || extra.length > 0) {
    throw new ThemeError(
      'theme-schema',
      `themes.json: missing [${missing.join(', ')}] extra [${extra.join(', ')}]`,
    );
  }
  if (!isPlainObject(themeFile.themes) || Object.keys(themeFile.themes).length === 0) {
    throw new ThemeError('theme-schema', 'themes.json: "themes" must be a non-empty object');
  }
  if (typeof themeFile.defaultTheme !== 'string' || themeFile.defaultTheme.trim() === '') {
    throw new ThemeError('theme-default', 'themes.json: "defaultTheme" must be a non-empty string');
  }
  return true;
}

/**
 * Validate themes.json against the manifest: exact coverage of the
 * catalogue-visible set, a live defaultTheme, then every theme's tokens in
 * manifest order.
 */
export function validateThemeFile(themeFile, manifest) {
  validateThemeShape(themeFile);
  if (!isPlainObject(manifest) || !Array.isArray(manifest.mockups)) {
    throw new ThemeError('theme-coverage', 'themes.json: expected a mockups.json manifest');
  }
  const liveKeys = liveThemeFolders(manifest);
  const liveSet = new Set(liveKeys);
  const actualKeys = Object.keys(themeFile.themes);
  const actualSet = new Set(actualKeys);
  const missing = liveKeys.filter((key) => !actualSet.has(key));
  const extra = actualKeys.filter((key) => !liveSet.has(key)).sort();
  if (missing.length > 0 || extra.length > 0) {
    throw new ThemeError(
      'theme-coverage',
      `themes.json: missing [${missing.join(', ')}] extra [${extra.join(', ')}]`,
    );
  }
  if (!liveSet.has(themeFile.defaultTheme)) {
    throw new ThemeError(
      'theme-default',
      `themes.json: defaultTheme "${themeFile.defaultTheme}" is not a catalogue-visible theme`,
      { theme: themeFile.defaultTheme },
    );
  }
  for (const key of liveKeys) validateTheme(key, themeFile.themes[key]);
  const contrastFindings = [];
  for (const key of liveKeys) {
    contrastFindings.push(...checkContrast(key, themeFile.themes[key]));
  }
  if (contrastFindings.length > 0) {
    throw new ThemeError(
      'theme-contrast',
      `themes.json: contrast gate failed:\n${contrastFindings.map((f) => `  [${f.code}] ${f.message}`).join('\n')}`,
    );
  }
  return true;
}

/**
 * Read, parse and shape-validate `<rootDir>/themes.json`.
 * The module's only disk access.
 */
export async function loadThemes(rootDir) {
  const file = join(rootDir, 'themes.json');
  let raw;
  try {
    raw = await readFile(file, 'utf8');
  } catch (err) {
    throw new ThemeError('theme-load', `themes.json: cannot read ${file}: ${err.message}`);
  }
  // Only the file-leading BOM is normalised (the markdown.mjs convention);
  // an interior U+FEFF stays and is rejected by the token grammars.
  const text = raw.charCodeAt(0) === 0xfeff ? raw.slice(1) : raw;
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch (err) {
    throw new ThemeError('theme-load', `themes.json: ${file} is not valid JSON: ${err.message}`);
  }
  validateThemeShape(parsed);
  return parsed;
}

/**
 * The catalogue-visible themes in manifest order as `{ key, title, tokens }`.
 * Never mutates the manifest; throws `theme-missing` when a live folder has no
 * theme entry.
 */
export function themeEntries(manifest, themeFile) {
  const themes = themeFile && isPlainObject(themeFile.themes) ? themeFile.themes : {};
  return liveThemeMockups(manifest).map((entry) => {
    if (!Object.prototype.hasOwnProperty.call(themes, entry.folder)) {
      throw new ThemeError('theme-missing', `themes.json: no theme entry for "${entry.folder}"`, {
        theme: entry.folder,
      });
    }
    return { key: entry.folder, title: entry.title, tokens: themes[entry.folder] };
  });
}

const THEME_KEY_RE = /^[a-z0-9][a-z0-9_-]*$/;

/** Canonical emitted form: trimmed; colour tokens lowercased. */
export function canonicalTokenValue(token, value) {
  return canonicalizeToken(token, value, COLOR_TOKEN_KEYS);
}

/** Luminance-derived native colour scheme for a background. */
export function colorSchemeFor(backgroundHex) {
  return relativeLuminance(backgroundHex) >= 0.5 ? 'light' : 'dark';
}

/** The ten `--kd-*` declarations for one theme, in TOKEN_KEYS order. */
export function renderDeclarations(tokens) {
  return TOKEN_KEYS.map((token) => `  ${CSS_VARS[token]}: ${canonicalTokenValue(token, tokens[token])};`).join('\n');
}

function renderThemeBlock(selector, entry, anyEffects) {
  const lines = [`${selector} {`, renderDeclarations(entry.tokens)];
  if (anyEffects) lines.push(renderEffectDeclarations(entry.key, entry.tokens.effects, entry.tokens));
  lines.push(`  color-scheme: ${colorSchemeFor(entry.tokens.background)};`, '}');
  return lines.join('\n');
}

/**
 * Render the full theme stylesheet: a `:root` fallback from the default theme,
 * then one `:root[data-theme="<key>"]` block per theme in manifest order.
 * Every key and token is validated before anything is emitted; output is
 * LF-only, comment-free and ends with a single newline.
 */
export function renderThemeCss(manifest, themeFile) {
  const entries = themeEntries(manifest, themeFile);
  const defaultEntry = entries.find((entry) => entry.key === themeFile.defaultTheme);
  if (!defaultEntry) {
    throw new ThemeError(
      'theme-default',
      `themes.json: defaultTheme "${themeFile.defaultTheme}" is not a catalogue-visible theme`,
      { theme: themeFile.defaultTheme },
    );
  }
  for (const entry of entries) {
    if (!THEME_KEY_RE.test(entry.key)) {
      throw new ThemeError(
        'theme-key',
        `theme key ${JSON.stringify(entry.key)} is not a valid selector key`,
        { theme: entry.key },
      );
    }
  }
  for (const entry of entries) validateTheme(entry.key, entry.tokens);
  // The one completeness decision: any theme with effects makes every block
  // complete (the :root fallback included), so nothing bleeds across switches.
  const anyEffects = entries.some((entry) => !isNeutralEffects(entry.key, entry.tokens.effects));
  const blocks = [renderThemeBlock(':root', defaultEntry, anyEffects)];
  for (const entry of entries) {
    blocks.push(renderThemeBlock(`:root[data-theme="${entry.key}"]`, entry, anyEffects));
  }
  return `${blocks.join('\n')}\n`;
}

// ─── Page theme application ────────────────────────────────────────────────
// The distribution seam: one page-theme rule, one complete per-page token
// block, one complete per-page effect slice and the reader treatment reset.
// A renderer calls pageTheme to resolve its page's theme and
// renderPageThemeCss to ship that theme's full `--kd-*` block plus the
// `--kdfx-*` slice - or nothing without a theme file, so an unwired page keeps
// exactly today's bytes.

/**
 * Resolve one page's theme: its own key when the theme file owns it, else the
 * default theme. An absent (or malformed) theme file resolves to undefined so
 * every existing renderer call without the trailing themeFile argument keeps
 * today's bytes.
 */
export function pageTheme(themeFile, key) {
  if (!themeFile || !isPlainObject(themeFile.themes)) return undefined;
  if (key !== undefined && Object.prototype.hasOwnProperty.call(themeFile.themes, key)) return key;
  return themeFile.defaultTheme;
}

/**
 * The reader treatment reset: README content and the drawer's own controls keep
 * their shipped design under inherited effect treatments. It ships only with
 * the conditional page slice (never inside EFFECTS_CSS or READER_CSS, which
 * every page carries unconditionally), and it is the slice's last rule so its
 * `.reader *` selector outranks the `:where(...)` leaf treatments.
 */
export const EFFECT_READER_RESET_CSS =
  '.reader, .reader * { text-shadow: none; box-shadow: none; animation: none; }';

/**
 * Render one page's effect slice. The gate is one global completeness
 * decision - "does any theme have effects?" - never the page's own
 * neutrality: while every theme is neutral the slice is '' (zero residue on
 * every page), and once any theme has effects the page theme's block is
 * complete (a neutral page theme emits its defaults). The selector is `:root`
 * for a keyless page (root/components) and `:root[data-theme="<resolved>"]`
 * for a keyed one (variants); the block is followed by the static EFFECTS_CSS
 * base layer and the reader reset, newline-joined with no trailing newline.
 */
export function renderPageEffectCss(themeFile, key) {
  if (!themeFile || !isPlainObject(themeFile.themes)) return '';
  const themeKeys = Object.keys(themeFile.themes);
  const anyEffects = themeKeys.some(
    (themeKey) => !isNeutralEffects(themeKey, themeFile.themes[themeKey].effects),
  );
  if (!anyEffects) return '';
  const resolvedKey = pageTheme(themeFile, key);
  if (resolvedKey === undefined || !Object.prototype.hasOwnProperty.call(themeFile.themes, resolvedKey)) {
    return '';
  }
  const tokens = themeFile.themes[resolvedKey];
  // Exactly renderThemeCss's discipline: generate does not run the coverage
  // validation that would otherwise reject a hostile themes.json key, and this
  // key is interpolated into a selector.
  if (!THEME_KEY_RE.test(resolvedKey)) {
    throw new ThemeError(
      'theme-key',
      `theme key ${JSON.stringify(resolvedKey)} is not a valid selector key`,
      { theme: resolvedKey },
    );
  }
  const selector = key === undefined ? ':root' : `:root[data-theme="${resolvedKey}"]`;
  return [
    `${selector} {`,
    renderEffectDeclarations(resolvedKey, tokens.effects, tokens),
    '}',
    EFFECTS_CSS,
    EFFECT_READER_RESET_CSS,
  ].join('\n');
}

/**
 * Render one page's complete theme CSS: the page theme's full `--kd-*` token
 * block under the page selector - `:root` for a keyless page (root/components)
 * or `:root[data-theme="<resolved>"]` for a keyed one (variants) - followed by
 * the existing effect slice, so callers get one string. Pure and
 * byte-deterministic; '' without a theme file, exactly like the slice.
 */
export function renderPageThemeCss(themeFile, key) {
  if (!themeFile || !isPlainObject(themeFile.themes)) return '';
  const resolvedKey = pageTheme(themeFile, key);
  if (resolvedKey === undefined || !Object.prototype.hasOwnProperty.call(themeFile.themes, resolvedKey)) {
    return '';
  }
  // Same discipline as the effect slice: the resolved key is interpolated
  // into a selector, so it must be a valid selector key.
  if (!THEME_KEY_RE.test(resolvedKey)) {
    throw new ThemeError(
      'theme-key',
      `theme key ${JSON.stringify(resolvedKey)} is not a valid selector key`,
      { theme: resolvedKey },
    );
  }
  const selector = key === undefined ? ':root' : `:root[data-theme="${resolvedKey}"]`;
  const tokens = themeFile.themes[resolvedKey];
  // Exactly renderThemeCss's discipline: validate before emitting, so a
  // malformed themes.json entry fails by name instead of a raw TypeError
  // from canonicalizeToken.
  validateTheme(resolvedKey, tokens);
  const block = [`${selector} {`, renderDeclarations(tokens), '}'].join('\n');
  const effectSlice = renderPageEffectCss(themeFile, key);
  return effectSlice === '' ? block : `${block}\n${effectSlice}`;
}
