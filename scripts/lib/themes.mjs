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

/** Closed set of generic families a font stack may end with. */
export const GENERIC_FAMILIES = Object.freeze([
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
]);

const HEX6_RE = /^#[0-9a-fA-F]{6}$/;
const RADIUS_RE = /^(?:[1-9][0-9]*(?:\.[0-9]+)?|0\.[0-9]+)(px|rem)$/;
const RADIUS_CAPS = Object.freeze({ px: 128, rem: 8 });
const QUOTED_FAMILY_RE = /^"[A-Za-z0-9 _-]+"$/;
const BARE_FAMILY_RE = /^[A-Za-z][A-Za-z0-9 _-]*$/;
/** Control characters plus the CSS-structural characters no token may carry. */
const BANNED_CHAR_RE = /[\u0000-\u001f\u007f;{}<>\\@!]/;
const BANNED_SEQUENCES = Object.freeze(['url(', 'var(', 'expression(']);

/** Named failure for every theme-contract violation. */
export class ThemeError extends Error {
  /**
   * @param {string} code  Machine-readable failure code.
   * @param {string} message  Human-readable message naming theme + token.
   * @param {{ theme?: string, token?: string }} [detail]
   */
  constructor(code, message, detail = {}) {
    super(message);
    this.name = 'ThemeError';
    this.code = code;
    this.theme = detail.theme ?? null;
    this.token = detail.token ?? null;
  }
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/**
 * Shared character ban, applied to every string token before its grammar.
 * Rejects control characters, CSS-structural characters and the sequences
 * that could express an external fetch or a nested value. Reject, never
 * sanitise: a value that fails this ban never reaches a grammar check.
 */
function assertNotBanned(themeKey, token, raw) {
  if (typeof raw !== 'string') return; // the per-token grammar reports the type
  const charMatch = BANNED_CHAR_RE.exec(raw);
  if (charMatch) {
    throw new ThemeError(
      'theme-banned-character',
      `theme "${themeKey}" token "${token}": banned character ${JSON.stringify(charMatch[0])}`,
      { theme: themeKey, token },
    );
  }
  const lower = raw.toLowerCase();
  for (const seq of BANNED_SEQUENCES) {
    const index = lower.indexOf(seq);
    if (index !== -1) {
      throw new ThemeError(
        'theme-banned-character',
        `theme "${themeKey}" token "${token}": banned sequence ${JSON.stringify(raw.slice(index, index + seq.length))}`,
        { theme: themeKey, token },
      );
    }
  }
}

function invalidToken(themeKey, token, code, expected, raw) {
  return new ThemeError(
    code,
    `theme "${themeKey}" token "${token}": expected ${expected} (got ${JSON.stringify(raw)})`,
    { theme: themeKey, token },
  );
}

function validateRadius(themeKey, token, raw) {
  if (typeof raw !== 'string') {
    throw invalidToken(themeKey, token, 'theme-invalid-radius', '0 or a px/rem length', raw);
  }
  const value = raw.trim();
  if (value === '0') return;
  const match = RADIUS_RE.exec(value);
  if (!match) {
    throw invalidToken(themeKey, token, 'theme-invalid-radius', '0 or a px/rem length', raw);
  }
  const unit = match[1];
  if (Number.parseFloat(value) > RADIUS_CAPS[unit]) {
    throw invalidToken(themeKey, token, 'theme-invalid-radius', `a length of at most ${RADIUS_CAPS[unit]}${unit}`, raw);
  }
}

function validateFont(themeKey, token, raw) {
  if (typeof raw !== 'string') {
    throw invalidToken(themeKey, token, 'theme-invalid-font', 'a font stack ending in a generic family', raw);
  }
  const value = raw.trim();
  if (value.length === 0 || value.length > 200) {
    throw invalidToken(themeKey, token, 'theme-invalid-font', 'a non-empty stack of at most 200 characters', raw);
  }
  const families = value.split(',').map((family) => family.trim());
  if (families.length > 8) {
    throw invalidToken(themeKey, token, 'theme-invalid-font', 'at most 8 families', raw);
  }
  for (const family of families) {
    if (family.length === 0 || family.length > 60 || (!QUOTED_FAMILY_RE.test(family) && !BARE_FAMILY_RE.test(family))) {
      throw invalidToken(themeKey, token, 'theme-invalid-font', `a valid family name (got ${JSON.stringify(family)})`, raw);
    }
  }
  const last = families[families.length - 1];
  if (!GENERIC_FAMILIES.includes(last)) {
    throw invalidToken(themeKey, token, 'theme-invalid-font', `a final generic family (got ${JSON.stringify(last)})`, raw);
  }
}

function validateTokenValue(themeKey, token, raw) {
  assertNotBanned(themeKey, token, raw);
  const { kind } = TOKEN_SPEC[token];
  if (kind === 'color') {
    if (typeof raw !== 'string' || !HEX6_RE.test(raw.trim())) {
      throw invalidToken(themeKey, token, 'theme-invalid-hex', 'a 6-digit hex colour', raw);
    }
    return;
  }
  if (kind === 'length') {
    validateRadius(themeKey, token, raw);
    return;
  }
  validateFont(themeKey, token, raw);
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
    .filter((k) => !TOKEN_KEYS.includes(k))
    .sort();
  if (missing.length > 0 || extra.length > 0) {
    throw new ThemeError(
      'theme-token-set',
      `theme "${themeKey}": missing [${missing.join(', ')}] extra [${extra.join(', ')}]`,
      { theme: themeKey },
    );
  }
  for (const token of TOKEN_KEYS) validateTokenValue(themeKey, token, tokens[token]);
  return true;
}
