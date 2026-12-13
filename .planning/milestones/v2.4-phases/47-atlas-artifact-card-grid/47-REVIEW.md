---
phase: 47-atlas-artifact-card-grid
reviewed: 2026-12-13T03:11:16Z
depth: standard
files_reviewed: 6
files_reviewed_list:
  - scripts/lib/artifacts.mjs
  - scripts/lib/artifacts.test.mjs
  - scripts/lib/atlas.mjs
  - scripts/lib/atlas.test.mjs
  - scripts/lib/page-effects.test.mjs
  - scripts/lib/variants.test.mjs
findings:
  critical: 0
  warning: 1
  info: 8
  total: 9
status: issues_found
---

# Phase 47: Code Review Report

**Reviewed:** 2026-12-13T03:11:16Z
**Depth:** standard
**Files Reviewed:** 6
**Status:** issues_found

## Summary

Reviewed the atlas renderer, its registration in the artifact map, the new contract suite and the three swept test files. The implementation is faithful to the 47-UI-SPEC: `ATLAS_CSS` matches the Reference Stylesheet declaration for declaration; every data string reaches the HTML through `esc()`; the chip ink is the engine's rounded max-contrast choice with background on a tie (verified against the UI-SPEC's measured `imperial_ui` table in the committed `atlas.html`); the effect caption delegates to `resolveEffects → effectSignature → signatureText`; and card order comes from `themeEntries()`/`liveThemeMockups()`, never object-key iteration. I probed the suspected CSS-injection path with a hostile token value and it is closed: `contrastRatio()` validates both operands as 6-digit hex before anything is interpolated into `style="--chip:…"`.

Gates re-run: `validate --strict` passes (38 entries / 42 pages / 38 folders, 0 errors, 0 warnings); `generate --check` reports all 45 artifacts up to date; the full lib suite has exactly one failure, the documented byte-baseline successor pin (44 vs 45), which the phase context says is expected until Phase 50 and is not flagged here.

No blockers found. One robustness warning (unvalidated theme tokens produce a raw `TypeError` instead of the engine's named error) and eight info-level items (test coverage gaps, a latent branch assumption, copy in the empty state, small duplication).

## Warnings

### WR-01: Non-default theme tokens are used without validation, so a malformed theme crashes with a raw `TypeError`

**File:** `scripts/lib/atlas.mjs:120-134` (also `160-167`)
**Issue:** `renderChip` calls `canonicalTokenValue(token, tokens[token])` and `tokens[token].split(',')` directly on theme values. Only the *default* theme is validated, indirectly, by `renderPageThemeCss(themeFile)` at `atlas.mjs:182`. A malformed token in any other theme produces a bare `TypeError` with no theme or token name:
- missing `fontSans` → `Cannot read properties of undefined (reading 'split')`
- missing `background` → `Cannot read properties of undefined (reading 'trim')`

(confirmed by direct probe of `renderAtlasPage`). This breaks the engine's stated discipline ("fails by name instead of a raw TypeError", `themes.mjs:1368-1371`) and the sibling `theme-preview` renderer, which validates every entry via `renderThemeCss` (`themes.mjs:1261`). In the CLI `generate` path the failure is currently masked because `theme-preview.html` renders before `atlas.html` and throws the named error first, but `renderAtlasPage` is an exported library function with its own contract, and the new `atlas.test.mjs` only covers the missing-theme-file case.
**Fix:** Validate each entry before rendering it, e.g. in `renderCard` (or once over `entries` in `renderAtlasPage`):
```js
import { validateTheme } from './themes.mjs';
// renderCard(entry, mockup)
const tokens = entry.tokens;
validateTheme(entry.key, tokens); // named ThemeError: theme key + token
```
and add a test asserting `err.code === 'theme-token-set'` (or `theme-invalid-hex`) for a malformed non-default theme, mirroring `artifacts.test.mjs`'s `theme-missing` assertion.

## Info

### IN-01: Empty state still prints "0 themes · 10 tokens each"

**File:** `scripts/lib/atlas.mjs:213`
**Issue:** When there are no live themes the count line reads `0 themes · 10 tokens each`, which contradicts itself in the one state where the grid is replaced by the empty block.
**Fix:** Render the count line only when `entries.length > 0`, or use a count-only form (`${entries.length} themes`) and keep the "10 tokens each" suffix for the non-empty case.

### IN-02: The rounded-tie branch of the ink choice is never exercised

**File:** `scripts/lib/atlas.test.mjs:173-187`
**Issue:** The test is named "background on a tie" but the fixture contains no token where `round2(contrast(text, chip)) === round2(contrast(background, chip))`; `winners.includes(...)` only proves both non-tie branches occur. A future flip of the strict `>` to `>=` (the UI-SPEC formula line literally shows `>=`, while its prose says background wins) would pass every test.
**Fix:** Add a case with `text: '#ffffff'`, `background: '#000000'` and a mid-grey chip chosen so the rounded ratios are equal, then assert `--chip-ink` equals the background ink.

### IN-03: The CLI "generate twice is byte-identical" pin does not read `atlas.html`

**File:** `scripts/lib/artifacts.test.mjs:270-291`
**Issue:** `atlas.html` was added to the stdout and readdir expectations, but it is not read before/after the second `generate`, so the byte-identity assertions in this CLI-level test exclude the newest artifact (a nondeterministic atlas would slip through here; the renderer-level determinism test is the only guard).
**Fix:** Read `atlas.html` in both passes and add `assert.ok(atlas1.equals(atlas2))`, like the other artifacts.

### IN-04: Anatomy tests are single-card only; nothing binds a card to its own manifest entry

**File:** `scripts/lib/atlas.test.mjs:144-149`, `199-204`
**Issue:** Every anatomy test (density, palette, metadata, chips) renders a one-entry manifest. A bug such as `renderCard(entry, byKey.get(entries[0].key))` would show the first theme's density/palette on every card and still pass all tests, including the determinism test (which only compares bytes).
**Fix:** Render a two-entry manifest once and assert each card slice carries its own density badge/palette/title, keyed by the card `id`.

### IN-05: No escaping test for hostile manifest or theme strings

**File:** `scripts/lib/atlas.test.mjs:151-171`
**Issue:** The UI-SPEC's implementation note 4 requires escaping everything, and the renderer does it, but nothing proves it. Unlike `variants.test.mjs` (`T-06-02/03`), the atlas suite has no case with e.g. a `title` containing `</li><script>` or a font stack containing quotes.
**Fix:** Add one test rendering `entry({ title: '<img src=x onerror=alert(1)>' })` and asserting the raw payload is absent while the escaped form is present.

### IN-06: `renderChip` falls through to the font branch for any unknown token kind

**File:** `scripts/lib/atlas.mjs:129-133`
**Issue:** After the colour and radius cases, the remaining branch assumes a font and calls `.split(',')`. If the token contract ever gains another kind, it is silently treated as a font instead of failing loudly.
**Fix:** Guard the branch with `if (TOKEN_SPEC[token].kind === 'font')` and throw a named error otherwise.

### IN-07: The resolved-effects flattening loop is duplicated from `theme-preview.mjs`

**File:** `scripts/lib/atlas.mjs:142-151`
**Issue:** The `byPath[path] = resolved[family][field]` loop exists here and again in `theme-preview.mjs:1273-1275` (and is mirrored in the test). The comment claims a single derivation, but only the signature/text functions are shared.
**Fix:** Export a `flattenResolvedEffects(resolved)` helper from `themes.mjs` and use it in both call sites.

### IN-08: `ATLAS_CSS` has a vocabulary lock but no value lock

**File:** `scripts/lib/atlas.test.mjs:278-286`
**Issue:** The CSS test only asserts no literal hex and no non-`--kd-*` custom properties. The UI-SPEC says the executor "may not change a declared value, add a size/weight", but nothing pins the four sizes (12/14/16/32), two weights (400/600) or the spacing multiples the way `variants.test.mjs:356-415` does for `VARIANTS_CSS`.
**Fix:** Port the size/weight/spacing-multiple assertions from the variants CSS lock to `ATLAS_CSS`.

---

_Reviewed: 2026-12-13T03:11:16Z_
_Reviewer: OpenCode (gsd-code-reviewer)_
_Depth: standard_
