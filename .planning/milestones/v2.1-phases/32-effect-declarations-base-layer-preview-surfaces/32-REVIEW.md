---
phase: 32-effect-declarations-base-layer-preview-surfaces
reviewed: 2026-12-08T20:37:16Z
depth: standard
files_reviewed: 4
files_reviewed_list:
  - scripts/lib/themes.mjs
  - scripts/lib/themes.test.mjs
  - scripts/lib/theme-preview.mjs
  - scripts/lib/theme-preview.test.mjs
findings:
  critical: 0
  warning: 1
  info: 4
  total: 5
  necessity: 0
status: issues_found
---

# Phase 32: Code Review Report

**Reviewed:** 2026-12-08T20:37:16Z
**Depth:** standard
**Files Reviewed:** 4
**Status:** issues_found (1 warning fixed, 4 info)

## Summary

Reviewed the Phase 32 source changes: `renderEffectDeclarations`, `EFFECT_MOTION_NAMES` and `EFFECTS_CSS` plus the completeness gate in `themes.mjs`; the twelve new engine pins in `themes.test.mjs`; the 20-section preview with the effects strip, `EFFECT_DEMO_CSS`, `formatEffectValue`, `capLabel`, `KD_EFFECTS` and `updateEffects` in `theme-preview.mjs`; and the new strip/readout/purity pins in `theme-preview.test.mjs`. The generated `theme-preview.html` and the baseline fixture are governed by the byte gate rather than this source review, and were reviewed separately in 32-02.

The security-critical paths hold: every emitted name comes from `EFFECT_VARS`/`EFFECT_FLAG_VARS`/`EFFECT_MOTION_NAMES` and every value from `resolveEffects` over the frozen `EFFECT_*` tables or from a validated token, so no authored string reaches CSS; `EFFECTS_CSS` declares no custom property, uses no colour literal, asset, filter/transform/will-change or blend mode, and its only `*` characters are `calc()` multiplication; the readout updater reads a `data-effect-value` attribute and writes `textContent` from a baked map with a per-path fallback, adding no listener, history call or markup writer; and the baseline re-record was accepted only after a sourceCommit-only fixture diff.

One Warning was found and fixed in the same pass. Four Info observations remain, none requiring a change.

## Warning

### W-01: The motion duration clamp repeated the cap as a literal `2`

**File:** `scripts/lib/themes.mjs` (renderEffectDeclarations)
**Issue:** `Math.max(2, 1 / (s * maxHz))` hard-coded the minimum period. The UI-SPEC states the clamp is the cap itself (2s is the period at 0.5 Hz), so a future cap change would silently leave the clamp behind - a second constant next to the single-source cap table.
**Fix:** `minDuration = 1 / swingCap.maxHz` is derived once from `EFFECT_CAPS['motion.intensity']`; the test re-derives the same formula from the cap table instead of the literal.
**Verification:** `node --test "scripts/lib/themes.test.mjs"` 63 pass, `theme-preview.test.mjs` 50 pass, `generate --check` 26/26.
**Committed in:** `c828690`

## Info

### IN-01: The corner flag is demonstrated by the sample, not retrofitted onto the kit

**File:** `scripts/lib/theme-preview.mjs` (EFFECT_DEMO_CSS) / `.kit-fx-box-corner`
**Issue:** `KIT_CSS`'s explicit per-component radii outrank the base layer's zero-specificity `:where()` `border-radius: calc(var(--kdfx-radius) * var(--kdfx-box-corner-rounded))`, so switching `box.corner` changes the corner specimen but not most kit controls. This matches the UI-SPEC (the sample is the contract; `:where()` is intentionally weak), but it means the flag's visible reach is the demo.
**Fix:** None - the bounded list and the sample are the approved contract.

### IN-02: The pause hook pauses the only animated overlay

**File:** `scripts/lib/themes.mjs` (EFFECTS_CSS)
**Issue:** `${REDUCE_EFFECTS_SELECTOR} body::before { animation: none; }` pauses the single overlay that carries animation; the other two overlays have none to pause. The hook is inert today (no control sets the attribute) and is pinned exactly once, which is what keeps Phase 35 honest.
**Fix:** None now; Phase 35 owns the control and may widen the rule against this pin.

### IN-03: The atmosphere overlays tint in-flow content at z-index 1 by design

**File:** `scripts/lib/themes.mjs` (EFFECTS_CSS)
**Issue:** The fixed overlays paint above unpositioned content and below the chrome (sticky 10, viewer 50, toast 60, top-layer dialog). With authored effects the whole page is tinted at capped alpha; the contrast proof for composited worst-case is Phase 35's legibility validator, not this phase.
**Fix:** None - `pointer-events:none`, caps and the accepted-deviation record are the current mitigations.

### IN-04: KD_EFFECTS embeds a full display map per theme

**File:** `scripts/lib/theme-preview.mjs` (renderThemeRouteScript)
**Issue:** `KD_EFFECTS` is `{ theme: { path: value } }` for all 21 themes and 9 paths - roughly 9 KB of repeated strings in the artifact. Growth is linear in themes × paths and acceptable at this scale; it is also what keeps updates to one `textContent` assignment per element with no engine math in the browser.
**Fix:** None now; if the theme count grew by orders of magnitude, a compact encoding could be considered.

---

_Reviewed: 2026-12-08T20:37:16Z_
_Reviewer: SubQ Savant (gsd-code-reviewer equivalent, inline - no Agent tool in this runtime)_
_Depth: standard_
