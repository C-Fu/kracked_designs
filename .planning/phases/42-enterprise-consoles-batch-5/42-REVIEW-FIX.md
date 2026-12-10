---
phase: 42-enterprise-consoles-batch-5
fixed_at: 2026-12-10T17:53:33+08:00
review_path: .planning/phases/42-enterprise-consoles-batch-5/42-REVIEW.md
iteration: 1
findings_in_scope: 9
fixed: 9
skipped: 0
status: all_fixed
---

# Phase 42: Code Review Fix Report

**Fixed at:** 2026-12-10T17:53:33+08:00
**Source review:** `.planning/phases/42-enterprise-consoles-batch-5/42-REVIEW.md`
**Iteration:** 1

**Summary:**
- Findings in scope: 9 (1 critical + 8 warnings)
- Fixed: 9
- Skipped: 0
- Out of scope: the 7 Info findings (none was trivially safe in a file already edited)

## Fixed Issues

### CR-01: Position average cost and P&L are wrong when a position is reduced or flipped

**Files modified:** `trading_terminal_ui/index.html`
**Commit:** 740b77c
**Status:** fixed: requires human verification (logic change)
**Applied fix:** Split the position update into add / reduce / flip cases: a flip through zero resets the basis to the fill price; scaling in on the same side keeps the weighted average; a partial close only reduces `qty` and preserves the remaining basis. This keeps the blotter's AVG COST and P&L columns honest while leaving NAV (mark-to-last) unchanged.

### WR-01: No `<main>` landmark in the ATC or ICU page

**Files modified:** `air_traffic_ui/index.html`, `icu_monitor_ui/index.html`
**Commit:** 26ffcc5
**Applied fix:** Wrapped each page's content sections (including the ATC command form and the ICU alarm footer) in `<main id="main">`, added the same skip link the mission/nuclear/trading pages use, and added `.{console,monitor}-shell > main` flex rules so spacing is pixel-identical to the previous flat shell layout.

### WR-02: Favicon 404 breaks the zero-console-errors contract

**Files modified:** `air_traffic_ui/index.html`, `icu_monitor_ui/index.html`
**Commit:** 811bd7d
**Applied fix:** Added `<link rel="icon" href="data:," />` after the description meta in both heads (a data URI, so the no-relative-assets rule is untouched).

### WR-03: Target drift never resumes after reduced motion is turned back off

**Files modified:** `air_traffic_ui/index.html`
**Commit:** 9a1b465
**Applied fix:** The `change` handler's `else` branch now calls `startDrift()` in addition to updating the status text, so the conflict drift and separation monitor come back when the OS setting is toggled off.

### WR-04: DROP TRACK confirmation can drop a different track than the one it names

**Files modified:** `air_traffic_ui/index.html`
**Commit:** ddfd325
**Applied fix:** `armDrop()` now stores the armed callsign in `state.armedDrop` (instead of a boolean) and `confirmDrop()` drops exactly that callsign. Additionally, `selectTarget()` cancels an open confirmation when the selection changes to a different target.

### WR-05: Dropping one target of a latched conflict leaves the other permanently blinking with no way to resolve

**Files modified:** `air_traffic_ui/index.html`
**Commit:** 6ac74dc
**Applied fix:** `isConflictTarget()` now also requires both pair targets to exist (agreeing with `renderConflict()`), and `confirmDrop()` clears the latch (`conflictLatched = false; resolved = true`) when a pair member is dropped, so the `.conflict` blink stops and the panel/button state is coherent.

### WR-06: Full re-render on selection destroys keyboard focus in the ATC target/strip lists and the trading order book

**Files modified:** `air_traffic_ui/index.html`, `trading_terminal_ui/index.html`
**Commit:** 72f1dc9
**Applied fix:** `renderTargets()` and `renderStrips()` capture the focused element's callsign before rebuilding and re-focus the equivalent node afterwards. `renderBook()` skips a rebuild while a ladder row owns focus, so the 1.8 s tick can no longer destroy keyboard focus.

### WR-07: ICU traces are only half drawn in the reduced-motion static frame

**Files modified:** `icu_monitor_ui/index.html`
**Commit:** c6099f0
**Applied fix:** `refreshWave()` now removes `stroke-dasharray`/`stroke-dashoffset` when motion is reduced (the full path paints), and the reduce-motion `change` handler re-runs `refreshAllWaves()` in both directions so toggling the setting mid-session switches between the static full trace and the marquee cleanly.

### WR-08: ICU waveform marquee has a visible phase jump for odd beat counts (the default ECG view)

**Files modified:** `icu_monitor_ui/index.html`
**Commit:** 7473bac
**Applied fix:** The beat count is forced even after clamping (`beats = beats < 30 ? beats + 1 : beats - 1`), generalising the previous AFIB-only adjustment so half the path always holds a whole number of beats and the marquee wrap is seamless. (The reviewer's snippet could leave counts above 30 at very low sweep speeds; this variant cannot.)

## Skipped Issues

None. All 9 in-scope findings were fixed.

## Gate Status (after all fixes)

- `node scripts/catalog.mjs validate --strict` → **passed**, 28 entries, 32 pages, 28 folders, 0 errors / 0 warnings
- `node scripts/catalog.mjs generate --check` → **passed**, all 34 artifacts up to date (no regeneration needed; no generated input changed)
- `node --test "scripts/lib/**/*.test.mjs"` → 682 tests, 678 pass, **2 fail (expected byte-baseline reds: tests 44 & 46)**, 2 skipped (1 documented skip + 1 platform-conditional) — no new failures, baseline not re-recorded
- Inline-script syntax (`node --check` on the extracted last `<script>` of each edited page) → OK for all three edited files

---

_Fixed: 2026-12-10T17:53:33+08:00_
_Fixer: OpenCode (gsd-code-fixer)_
_Iteration: 1_
