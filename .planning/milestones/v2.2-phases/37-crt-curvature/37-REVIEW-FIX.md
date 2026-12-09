---
phase: 37-crt-curvature
fixed_at: 2026-12-09T13:38:54Z
review_path: .planning/phases/37-crt-curvature/37-REVIEW.md
iteration: 1
findings_in_scope: 4
fixed: 3
skipped: 1
status: partial
---

# Phase 37: Code Review Fix Report

**Fixed at:** 2026-12-09T13:38:54Z
**Source review:** .planning/phases/37-crt-curvature/37-REVIEW.md
**Iteration:** 1

**Summary:**
- Findings in scope: 4
- Fixed: 3
- Skipped: 1

Final gate: the five effect suites (`themes`, `theme-preview`, `effects.data`, `effects.safety`, `page-effects`) are 173/173 green. No generator or production source was changed, so no artifact regeneration was required.

## Fixed Issues

### WR-01: The curvature paint itself (and its print/forced-colors suppression) is not pinned by any test

**Files modified:** `scripts/lib/themes.test.mjs`, `scripts/lib/theme-preview.test.mjs`
**Commit:** f0ad722
**Applied fix:** Extended the overlay-declaration test with per-selector extra pins: `html::after` now asserts `border-radius: 3% / 4%;`, the radial-gradient shade background and the inset highlight box-shadow, and both the `@media print` and `@media (forced-colors: active)` bodies are asserted to still list `html::after`. The `.kit-fx-curve` specimen now pins its curvature radius, shade background and inset highlight too. Mutation-checked one pin at a time (each declaration removed, and `html::after` dropped from either media list): every mutation turns the suite red.

### IN-01: The derived curvature variable names are hand-mirrored across four modules

**Files modified:** `scripts/lib/theme-preview.test.mjs`
**Commit:** cf9710a
**Applied fix:** Took the cross-check-assertion option: a new test extracts the `--kdfx-curvature-*` names the rendered strip row advertises and asserts they deep-equal the names emitted by `renderEffectDeclarations()`. The engine's own emitted names are already pinned by name in `themes.test.mjs` (full-strength and zero-strength tests), so the preview table can no longer drift from the engine silently. Mutation-checked by renaming one table entry: red.

### IN-02: `capLabel` silently drops any cap key it does not know

**Files modified:** `scripts/lib/theme-preview.test.mjs`
**Commit:** 60646df
**Applied fix:** The strip test now asserts the number of displayed cap parts equals `Object.keys(EFFECT_CAPS[path]).length` and that each cap value appears in the cap text, for every strength path. Mutation-checked by adding a cap key to `EFFECT_SPEC`: `crt.curvature: every cap key is displayed` fails (both mirrored formatters omit the new key, so only the completeness assertion catches it).

## Skipped Issues

### IN-03: `border-radius: 3% / 4%` is taller than wide on portrait viewports, opposite the documented intent

**File:** `scripts/lib/themes.mjs:772`
**Reason:** Deferred to Phase 38 UAT by instruction. The radius recipe is a shipped visual decision and must not change without a user decision; no code change was made. At 320x568 the vertical radius (4% of height) exceeds the horizontal one (3% of width), so the documented "wider than tall" ellipse inverts at the narrow breakpoint. Verify the portrait look in the Phase 38 UAT at 320px; if it is unwanted, swap the pair under a narrow-viewport media query (e.g. `4% / 3%`) or derive both radii with `min()` so the horizontal radius stays the larger one.
**Original issue:** Percentage border radii resolve horizontally against the border-box width and vertically against its height; the documented "elliptical: wider than tall" silhouette only holds while `width / height > 4 / 3`, which fails on the UI-SPEC's own 320px backstop.

---

_Fixed: 2026-12-09T13:38:54Z_
_Fixer: OpenCode (gsd-code-fixer)_
_Iteration: 1_
