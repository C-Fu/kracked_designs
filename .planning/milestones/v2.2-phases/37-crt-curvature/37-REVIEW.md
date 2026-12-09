---
phase: 37-crt-curvature
reviewed: 2026-12-09T13:27:42Z
depth: standard
files_reviewed: 8
files_reviewed_list:
  - themes.json
  - scripts/lib/themes.mjs
  - scripts/lib/theme-preview.mjs
  - scripts/lib/themes.test.mjs
  - scripts/lib/effects.data.test.mjs
  - scripts/lib/effects.safety.test.mjs
  - scripts/lib/theme-preview.test.mjs
  - scripts/lib/page-effects.test.mjs
findings:
  critical: 0
  warning: 1
  info: 3
  total: 4
status: findings
---

# Phase 37: Code Review Report

**Reviewed:** 2026-12-09T13:27:42Z
**Depth:** standard
**Files Reviewed:** 8
**Status:** findings

## Summary

Reviewed the Phase 37 source changes (`themes.mjs`, `theme-preview.mjs`, their tests and `themes.json`) against the phase contract, independently re-running the gates: the five effect suites are 172/172 green, every other `scripts/lib` suite is green (603 pass, 1 skip) except the accepted byte-baseline, `catalog.mjs generate --check` reports 26/26 and `validate --strict` 0 errors / 0 warnings.

The core design is sound and I could not find a functional or security defect: `curvaturePaint` is a genuinely single derivation shared by the CSS renderer and the contrast model; the strength path goes through the existing closed-set validation unchanged; the CSS text is composed only from engine constants and `round2`; `html::after` is a static, `pointer-events:none`, `z-index:1` overlay consuming only `--kdfx-*` variables, suppressed in print/forced-colors and dimmed by the reduce group; the caption updater is `textContent`-only and the baked `KD_CURVATURE` map is verified against the engine for all 21 themes.

The remaining findings are test-robustness and maintainability issues around the new paint: nothing pins the curvature-specific declarations or the media-list membership, and the derived variable names and cap-key display order are hand-mirrored literals with no cross-check against the engine.

## Critical Issues

None.

## Warnings

### WR-01: The curvature paint itself (and its print/forced-colors suppression) is not pinned by any test

**File:** `scripts/lib/themes.mjs:770-775`, `scripts/lib/themes.mjs:805-810` (rule); `scripts/lib/themes.test.mjs:1423-1438`, `scripts/lib/theme-preview.test.mjs:485-491` (tests)

**Issue:** The test named "the four overlay rules carry the shared declarations" only asserts the declarations every overlay shares (`content`, `position`, `inset`, `z-index`, `pointer-events`). None of the three declarations that actually paint curvature is asserted anywhere: `border-radius: 3% / 4%`, the radial-gradient `background-image` reading `--kdfx-curvature-shade`, and the inset `box-shadow` reading `--kdfx-curvature-highlight`. The same gap exists for the demo panel `.kit-fx-curve`, whose test only checks `position:relative`, `isolation:isolate` and `z-index:2`. Because the self-containment checks only require *referenced* variables to be *defined* (never the reverse), deleting lines 772-774 of `themes.mjs` (or the curvature declarations of `.kit-fx-curve`) leaves all 172 effect tests green - the curvature variables would simply become defined-but-unreferenced. Additionally, `html::after`'s membership in the `@media print` and `@media (forced-colors: active)` suppression lists (`themes.mjs:806,809`) has no assertion at all, although `37-RESEARCH.md` Pitfall 4 names these hand-written lists as the exact risk; a later edit could drop it and nothing would fail.

**Fix:** Extend the overlay table with a per-selector declaration list and assert the media bodies:

```js
const overlays = [
  ['html::before', 'inset: 0;', []],
  ['body::before', 'inset: 0;', []],
  ['body::after', 'inset: 0;', []],
  ['html::after', 'inset: -24px;', [
    'border-radius: 3% / 4%;',
    'background-image: radial-gradient(ellipse at center, transparent calc(100% - var(--kdfx-curvature-radius)), var(--kdfx-curvature-shade) 100%);',
    'box-shadow: inset 2px 2px var(--kdfx-curvature-radius) var(--kdfx-curvature-highlight);',
  ]],
];
for (const [selector, inset, extra] of overlays) {
  // ...existing shared pins...
  for (const pin of extra) assert.ok(matching[0].body.includes(pin), `${selector} ${pin}`);
}
for (const media of ['@media print', '@media (forced-colors: active)']) {
  const rule = rules.find((r) => r.selector === media);
  assert.ok(rule && rule.body.includes('html::after'), `${media} suppresses html::after`);
}
```

and pin the curvature declarations of `.kit-fx-curve` in `theme-preview.test.mjs` the same way.

## Info

### IN-01: The derived curvature variable names are hand-mirrored across four modules

**File:** `scripts/lib/themes.mjs:721-725` vs `scripts/lib/theme-preview.mjs:507-513` (also `scripts/lib/theme-preview.test.mjs:328` and `scripts/lib/effects.data.test.mjs:171-173`)

**Issue:** `--kdfx-curvature-radius|shade|highlight` exist as literals in the renderer, in the preview's `EFFECT_DERIVED_VARS` table, and in two test literals. The preview test checks the rendered row against the same literals it repeats, and the engine-side emitted-name pin is count-based only (`themes.test.mjs:1326-1330`). If the engine renames one of the three variables (and the G7 pin is updated with it), the preview strip would keep advertising the old name and its test would still pass.

**Fix:** Export the list once from the engine and consume it downstream:

```js
// themes.mjs, beside EFFECT_VARS
export const CURVATURE_DERIVED_VARS = Object.freeze([
  '--kdfx-curvature-radius',
  '--kdfx-curvature-shade',
  '--kdfx-curvature-highlight',
]);
```

Alternatively (or additionally) add a test asserting every name of the table appears in `renderEffectDeclarations(...)` output, so the two lists cannot drift silently.

### IN-02: `capLabel` silently drops any cap key it does not know

**File:** `scripts/lib/theme-preview.mjs:472-481` (mirrored by `scripts/lib/theme-preview.test.mjs:292-304`)

**Issue:** Both the formatter and its "independent" test mirror enumerate a fixed key order. A future cap key added to `EFFECT_SPEC` (the contract is explicitly designed to grow) would be omitted from the strip with both tests still green - the strip would under-report the cap. The current curvature cap happens to be complete, so this is a latent robustness gap, not a present wrong value.

**Fix:** Keep the independent formatter, but add a completeness assertion in the strip test:

```js
for (const [key, value] of Object.entries(EFFECT_CAPS[path])) {
  assert.ok(cap[1].includes(String(value)), `${path}: cap key ${key} is displayed`);
}
```

### IN-03: `border-radius: 3% / 4%` is taller than wide on portrait viewports, opposite the documented intent

**File:** `scripts/lib/themes.mjs:772` (intent recorded in `.planning/phases/37-crt-curvature/37-UI-SPEC.md:20`)

**Issue:** Percentage border radii resolve horizontally against the border-box width and vertically against its height. The documented "elliptical: wider than tall" silhouette therefore holds only while `width / height > 4 / 3`; on a 320x568 phone (the UI-SPEC's own 320px backstop) the vertical radius (4% of ~616px = ~24.6px) is more than twice the horizontal radius (3% of ~368px = ~11px), i.e. the ellipse is taller than wide. This is not a contract violation - the implemented values are exactly the UI-SPEC's - but the intended shape inverts on the exact breakpoint that still needs browser UAT.

**Fix:** No code change is required if the portrait look is acceptable; verify it in the Phase 38 UAT at 320px. If the inverted ellipse is unwanted, swap the pair under a narrow-viewport media query (e.g. `border-radius: 4% / 3%`) or derive both radii with `min()` so the horizontal radius stays the larger one.

---

_Reviewed: 2026-12-09T13:27:42Z_
_Reviewer: OpenCode (gsd-code-reviewer)_
_Depth: standard_
