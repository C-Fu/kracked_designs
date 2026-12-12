---
phase: 47-atlas-artifact-card-grid
fixed_at: 2026-12-13T03:16:59+08:00
review_path: .planning/phases/47-atlas-artifact-card-grid/47-REVIEW.md
iteration: 1
findings_in_scope: 2
fixed: 2
skipped: 0
status: all_fixed
---

# Phase 47: Code Review Fix Report

**Fixed at:** 2026-12-13T03:16:59+08:00
**Source review:** .planning/phases/47-atlas-artifact-card-grid/47-REVIEW.md
**Iteration:** 1

**Summary:**
- Findings in scope: 2 (WR-01 required; IN-01 the sanctioned trivial extra)
- Fixed: 2
- Skipped: 0

## Fixed Issues

### WR-01: Non-default theme tokens are used without validation, so a malformed theme crashes with a raw `TypeError`

**Files modified:** `scripts/lib/atlas.mjs`, `scripts/lib/atlas.test.mjs`
**Commit:** 741be84
**Applied fix:** `renderAtlasPage` now runs `validateTheme(entry.key, entry.tokens)` over every entry immediately after `themeEntries()` - the same discipline as `renderThemeCss` - so a malformed non-default theme throws the engine's named `ThemeError` (carrying theme and token) instead of a raw `TypeError` from `renderChip`'s `.split`/`.trim` on the missing value. Added a contract test that renders a two-theme manifest and asserts `err.name === 'ThemeError'`, `err.code === 'theme-token-set'` (missing `fontSans`) and `err.code === 'theme-invalid-hex'` (background `not-a-hex`), both with `err.theme === 'second_ui'`.

### IN-01: Empty state still prints "0 themes · 10 tokens each"

**Files modified:** `scripts/lib/atlas.mjs`, `scripts/lib/atlas.test.mjs`
**Commit:** 5ff04c8
**Applied fix:** The count line is now `${entries.length} themes` with the ` · 10 tokens each` suffix only when at least one theme is rendered; the empty-state test pins the bare `0 themes` form.

## Skipped Issues

None.

## Gate status

- `node scripts/catalog.mjs validate --strict` → 38 entries / 42 pages / 38 folders, 0 errors, 0 warnings
- `node scripts/catalog.mjs generate --check` → all 45 artifacts up to date (`atlas.html` unchanged: both fixes are behaviour-only for the shipped 38-theme data)
- `node --test "scripts/lib/**/*.test.mjs"` → 698 tests, 695 pass, 1 fail: the documented byte-baseline successor pin (45 vs 44), expected and not re-recorded

---

_Fixed: 2026-12-13T03:16:59+08:00_
_Fixer: OpenCode (gsd-code-fixer)_
_Iteration: 1_
