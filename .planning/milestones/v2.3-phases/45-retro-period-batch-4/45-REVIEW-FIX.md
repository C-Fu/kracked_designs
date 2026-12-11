---
phase: 45-retro-period-batch-4
fixed_at: 2026-12-11T00:12:42Z
review_path: .planning/phases/45-retro-period-batch-4/45-REVIEW.md
iteration: 1
findings_in_scope: 9
fixed: 8
skipped: 1
status: partial
---

# Phase 45: Code Review Fix Report

**Fixed at:** 2026-12-11T00:12:42Z
**Source review:** `.planning/phases/45-retro-period-batch-4/45-REVIEW.md`
**Iteration:** 1

**Summary:**
- Findings in scope: 9 (CR-01 + WR-01..WR-08)
- Fixed: 8
- Skipped: 1 (WR-08, rolled back)

Every fixed behaviour was re-verified in headless Chromium via Playwright (served over a local static server, real layout at 320px and 1280px), not only re-read.

## Fixed Issues

### CR-01: `system7_ui` menu dropdown overflows the 320px viewport

**Files modified:** `system7_ui/index.html`
**Commit:** bcb0a0a
**Applied fix:** `openMenuFor()` now measures the dropdown after unhiding and clamps `left` to `window.innerWidth - width - 8`. Verified at 320px: Window menu dropdown right edge 312 (was 431), `document.documentElement.scrollWidth` stays 320.
**Status:** fixed (browser-verified)

### WR-01: `system7_ui` marks every visible window inactive on load and after closing the top window

**Files modified:** `system7_ui/index.html`
**Commit:** f7ca3cb
**Applied fix:** `applyWindow()` derives the active class from `frontWindowId()` (highest z among open windows) instead of the monotonic `zTop` counter. Verified: on load About is active and Finder inactive; after closing About, Finder becomes active.
**Status:** fixed (browser-verified)

### WR-02: `system7_ui` fires row/icon actions twice on a real double click

**Files modified:** `system7_ui/index.html`
**Commit:** 93bfbd6
**Applied fix:** the native `dblclick` handlers for desktop icons and Finder rows skip the activation when the 450ms click detector already fired for the same target. Verified: double-activating the damaged archive row opens the dialog once and focus returns to the row, not the hidden Continue button.
**Status:** fixed (browser-verified)

### WR-03: `evangelion_ui` can still launch after an abort because the launch confirm stays open

**Files modified:** `evangelion_ui/index.html`
**Commit:** 86cfa5e
**Applied fix:** `openLaunchConfirm()`/`openAbortConfirm()` now close each other, `renderLaunch()` hides both confirms on every stage change, and the launch CONFIRM handler re-checks `state.launchStage === 'arm'`. Verified: arm → launch → abort → abort-confirm leaves the launch confirm hidden and a stale CONFIRM LAUNCH click keeps `STAGE: STANDBY`.
**Status:** fixed (browser-verified)

### WR-04: `art_deco_ui` gallery dots beyond the visible window can never become current

**Files modified:** `art_deco_ui/index.html`
**Commit:** bd902a1
**Applied fix:** `updateCarouselIndex()` computes `maxIndex` from the real maximum scroll, clamps the current index to it, disables dots beyond it (with a disabled dot style), disables Prev/Next at the ends, and re-runs on window resize. Verified at 1280px: at track end the last reachable dot is current, unreachable dots are disabled, Next is disabled, and Prev steps back to the previous page.
**Status:** fixed (browser-verified)

### WR-05: `art_deco_ui` hides the archive panel while its button has focus, dropping focus to `<body>`

**Files modified:** `art_deco_ui/index.html`
**Commit:** 8bd83da
**Applied fix:** the "Read this issue" handler calls `selectTab(editorial, true)` so focus moves to the editorial tab instead of being lost. Verified: `document.activeElement` is `tab-editorial` after the click.
**Status:** fixed (browser-verified)

### WR-06: `steampunk_ui` clock hands animate backwards at every rollover

**Files modified:** `steampunk_ui/index.html`
**Commit:** 2936123
**Applied fix:** removed the `transition: transform 200ms` from `.hand` (the review's simplest acceptable fix), so hands jump numerically and never interpolate 354° → 0° backwards. Verified: computed `transition-duration` is `0s` on all hands.
**Status:** fixed (browser-verified)

### WR-07: `steampunk_ui` gear train spins at load with all levers at rest

**Files modified:** `steampunk_ui/index.html`
**Commit:** 8f99792
**Applied fix:** `readings().rpm` is now `min(400, sum * 40)` (levers only); the valve still drives the pressure gauge. Verified: at load the label reads "At rest" and the train is not spinning; one lever step gives 40 rpm and spinning; levers back down rest it again.
**Status:** fixed (browser-verified)

## Skipped Issues

### WR-08: `system7_ui` theme declares a `grain` effect that the UI-SPEC forbids and the mockup never paints

**File:** `themes.json:743, 759-760`
**Reason:** fix caused a gate error, rolled back. Removing the `grain` block makes the `system7_ui` effect vector (`hard|sharp|…`) identical to `gundam_ui`'s, and G5 in `scripts/lib/effects.data.test.mjs` requires pairwise-distinct canonical vectors among non-flat themes. Resolving it needs either a deliberate test-contract change or a change to another theme's effects, both outside this finding's scope, so the change was reverted (commit fd1ac52 reverts a653af5). Gates are back to baseline. Revisit together with the Phase 34 effect-uniqueness contract.
**Original issue:** `themes.json` ships `"box": {"style":"hard","corner":"sharp"}, "grain": {"noise":0.05}` for a design documented as "`box {hard, sharp}` only — no painted overlay", and the mockup paints no grain layer, so the generated theme-preview decorates it with an overlay the design excluded.

---

_Fixed: 2026-12-11T00:12:42Z_
_Fixer: OpenCode (gsd-code-fixer)_
_Iteration: 1_
