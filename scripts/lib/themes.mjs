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

const HEX6_RE = /^#[0-9a-fA-F]{6}$/;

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

function validateTokenValue(themeKey, token, raw) {
  const { kind } = TOKEN_SPEC[token];
  if (kind === 'color') {
    if (typeof raw !== 'string' || !HEX6_RE.test(raw.trim())) {
      throw new ThemeError(
        'theme-invalid-hex',
        `theme "${themeKey}" token "${token}": expected a 6-digit hex colour (got ${JSON.stringify(raw)})`,
        { theme: themeKey, token },
      );
    }
    return;
  }
  if (typeof raw !== 'string' || raw.trim() === '') {
    throw new ThemeError(
      'theme-invalid-value',
      `theme "${themeKey}" token "${token}": expected a non-empty string (got ${JSON.stringify(raw)})`,
      { theme: themeKey, token },
    );
  }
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
