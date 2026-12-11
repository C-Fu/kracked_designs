---
phase: 41-pilot-pair-seed-first-planned-promotion
fixed_at: 2026-12-10T04:49:38Z
review_path: .planning/phases/41-pilot-pair-seed-first-planned-promotion/41-REVIEW.md
iteration: 1
findings_in_scope: 9
fixed: 9
skipped: 0
status: all_fixed
---

# Phase 41: Code Review Fix Report

**Fixed at:** 2026-12-10T04:49:38Z
**Source review:** `.planning/phases/41-pilot-pair-seed-first-planned-promotion/41-REVIEW.md`
**Iteration:** 1

**Summary:**
- Findings in scope: 9 (the nine warnings; the six info findings were optional)
- Fixed: 9 warnings, plus 5 of the 6 info findings that were trivially safe
- Skipped: 0 in scope; 2 info findings left out (IN-02, IN-03) with reasons below

## Fixed Issues

### WR-01: Palette swatch never repaints the variant ring

**Files modified:** `abstract_brutalist_ui/index.html`
**Commit:** 724b84f
**Applied fix:** The swatch handler now writes `--accent` on `document.documentElement` instead of `#posterStage`, so both the active variant ring (control bar) and the poster accent strip resolve the same variable, matching the palette note, the README CMP-05 row and UI-SPEC interaction 4.

### WR-02: Paper/tint/coral/flush swatches break accent-strip text contrast

**Files modified:** `abstract_brutalist_ui/index.html`
**Commit:** fda9e6d
**Applied fix:** Added a WCAG relative-luminance helper and an `onAccentFor()` chooser that writes `--on-accent` alongside `--accent`. `.accent-strip` and the pressed `.variant-btn` now consume `var(--on-accent, var(--paper))`. The chooser prefers paper, falls back to ink for light tints, and to surface only where paper misses 4.5:1 (accent coral lands at 4.49 with paper, 4.80 with surface). Every one of the six swatches now renders its label at >= 4.5:1 (paper 15.20, teal tint 7.47, coral tint 6.79, accent teal 5.57, accent coral 4.80, ink 15.20).
**Status:** fixed: requires human verification (derivation logic is not gate-checkable)

### WR-03: XL stays active when the viewport shrinks below 480px

**Files modified:** `abstract_brutalist_ui/index.html`
**Commit:** 05fcefb
**Applied fix:** `setScale` now records `currentScale`; `syncXlState` clamps to `L` (and announces it) when XL becomes disallowed while active, so the XL button is never simultaneously pressed and disabled.
**Status:** fixed: requires human verification (resize behaviour)

### WR-04: Row keydown handler cancels keyboard activation of DROP TRACK

**Files modified:** `submarine_sonar_ui/index.html`
**Commit:** 1dcc1c4
**Applied fix:** The row keydown handler returns early when `event.target !== row`, so Enter/Space on the nested DROP TRACK button performs the button's native click instead of re-selecting the row.

### WR-05: Solution readout stays "NO TARGETS ON SCOPE" after contacts repopulate

**Files modified:** `submarine_sonar_ui/index.html`
**Commit:** ef5adec
**Applied fix:** `updateFireControl` restores the readout to `AWAITING TARGET` when contacts exist and the previous text was the empty-state string.
**Status:** fixed: requires human verification (state readout)

### WR-06: UTC clock freezes under prefers-reduced-motion and on sweep HOLD

**Files modified:** `submarine_sonar_ui/index.html`
**Commit:** 363058a
**Applied fix:** The clock now ticks from its own `setInterval(updateClock, 1000)`; the `lastClock` block was removed from the rAF `frame`, so reduced motion and HOLD no longer freeze the time readout.

### WR-07: `<svg role="img">` contains focusable `role="button"` markers

**Files modified:** `submarine_sonar_ui/index.html`
**Commit:** 8ce964f
**Applied fix:** The bearing-scope SVG is now `role="group"` with its `aria-label` kept as the group name, so the five focusable contact markers keep their own `role="button"`, `aria-label` and `aria-pressed` exposure.

### WR-08: Primary CTA is 34px tall against the 44px minimum

**Files modified:** `submarine_sonar_ui/index.html`
**Commit:** 762a92f
**Applied fix:** `.btn-primary`, `.seg-btn` and `.key` now use `min-height: 44px` (the primary CTA plus the segmented/station keys the finding named).

### WR-09: Waterfall pin and analyzer cursor are pointer-only

**Files modified:** `submarine_sonar_ui/index.html`
**Commit:** 8c9e62a
**Applied fix:** The waterfall canvas is focusable (`tabindex="0"`, `role="application"` with instructions); arrow keys move a bearing/range cursor (visible crosshair overlay, shift for a wider step), Enter/Space pins a contact, and the cursor position is announced through the polite legend line. The analyzer is now a focusable `role="slider"` with `aria-valuemin/max/now/valuetext`; Left/Right/Up/Down, Home and End move the frequency cursor and update the readout.
**Status:** fixed: requires human verification (keyboard interaction)

## Optional Info Findings

- **IN-01 - fixed** (`acaa9e6`): the mangled box-drawing byte in the scope comment was replaced with plain ASCII dashes.
- **IN-02 - skipped:** `scripts/lib/variants.test.mjs` is not otherwise touched by this fix round; the titles are documentation drift and the assertions are derived and pass.
- **IN-03 - skipped:** the README note is embedded in baseline-pinned generated artifacts (`index.html`, `components.html`, `abstract_brutalist_ui/variants.html`); regenerating would widen the Phase 46 baseline re-record for an info-only copy fix.
- **IN-04 - fixed** in the WR-09 commit (`8c9e62a`): cursor start, peak markers and readout now derive from `PEAK_BARS`/`FREQ_MAX`, seeded at 1240 Hz (31%) with PEAK 917 HZ.
- **IN-05 - fixed** (`c304bac`): `state.tubeState` (READY/ARMED/SAFE) and `state.lastSolution` drive the tube and solution readouts, and the target `change` handler refreshes the armed line and clears a stale accepted solution.
- **IN-06 - fixed** (`6cf355e`): `selectContact` passes `canLog` only when the selected id actually changes.

## Gate Status

Re-run after every fix and at HEAD (`c304bac`):
- `node scripts/catalog.mjs validate --strict` - passed, 0 errors / 0 warnings (23 entries, 27 pages, 23 folders)
- `node scripts/catalog.mjs generate --check` - all 29 artifacts up to date (no generated artifact changed by these fixes)
- `node --test "scripts/lib/**/*.test.mjs"` - 682 tests, 678 pass, 2 fail, 2 skipped; the only reds are the two expected byte-baseline tests Phase 46 owns (never re-recorded)
- Inline `<script>` blocks in both mockups parse via `new Function` after every edit

---

_Fixed: 2026-12-10T04:49:38Z_
_Fixer: OpenCode (gsd-code-fixer)_
_Iteration: 1_
