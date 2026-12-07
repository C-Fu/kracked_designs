---
phase: 16-theme-engine-token-contract
reviewed: 2026-12-08T00:40:00Z
depth: standard
files_reviewed: 2
files_reviewed_list:
  - scripts/lib/themes.mjs
  - scripts/lib/themes.test.mjs
findings:
  critical: 0
  warning: 0
  info: 3
  total: 3
  necessity: 0
status: issues_found
---

# Phase 16: Code Review Report

**Reviewed:** 2026-12-08
**Depth:** standard
**Files Reviewed:** 2
**Status:** issues_found (Info only)

## Summary

The phase adds one pure leaf module (`scripts/lib/themes.mjs`, 601 lines) and its
table-driven suite (`scripts/lib/themes.test.mjs`). Adversarial review found no
Critical or Warning issues: token values are banned before any grammar, every grammar
is anchored and full-match, theme keys are re-validated before selector interpolation,
rendering iterates fixed arrays rather than JSON key order, and the only disk access is
`loadThemes`. Three Info-level notes below concern exported-helper preconditions rather
than defects on any shipped path.

## Info

### IN-01: Exported declaration helpers assume already-validated string tokens

**File:** `scripts/lib/themes.mjs:546-558`
**Issue:** `canonicalTokenValue` and `renderDeclarations` call `value.trim()` directly.
Called with a missing or non-string token they throw a bare `TypeError`, not a named
`ThemeError`. The shipped path is safe because `renderThemeCss` validates every theme
immediately before rendering, but the exports are public surface for Phase 18.
**Fix:** Document the precondition in the JSDoc, or assert it:

```js
if (typeof value !== 'string') {
  throw new ThemeError('theme-invalid-value', `token "${token}": expected a string`, { token });
}
```

### IN-02: themeEntries degrades a malformed themeFile to a generic missing-theme error

**File:** `scripts/lib/themes.mjs:530-538`
**Issue:** A non-object `themeFile` or absent `themes` map is treated as `{}`, so the
first failure a caller sees is `theme-missing` for the first live folder rather than a
shape error. `validateThemeFile` reports the shape correctly; this only affects direct
callers that skipped it.
**Fix:** Either document that `validateThemeFile` must run first, or throw
`theme-schema` when `themeFile.themes` is not a plain object.

### IN-03: Selector key grammar is enforced only in renderThemeCss

**File:** `scripts/lib/themes.mjs:542, 587`
**Issue:** `THEME_KEY_RE` guards interpolation in `renderThemeCss`, which is the only
interpolation site today. `themeEntries` and `validateThemeFile` accept any manifest
folder string, so a future consumer that builds a selector or attribute from
`themeEntries` output would bypass the grammar.
**Fix:** Consider validating the key in `themeEntries` as well (it is manifest-derived,
so this is defence in depth), or keep the single site and note the invariant in the
module header.
