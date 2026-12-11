---
phase: 42-enterprise-consoles-batch-5
reviewed: 2026-12-10T09:36:06Z
depth: standard
files_reviewed: 19
files_reviewed_list:
  - air_traffic_ui/index.html
  - air_traffic_ui/README.md
  - icu_monitor_ui/index.html
  - icu_monitor_ui/README.md
  - mission_control_ui/index.html
  - mission_control_ui/README.md
  - nuclear_control_ui/index.html
  - nuclear_control_ui/README.md
  - trading_terminal_ui/index.html
  - trading_terminal_ui/README.md
  - mockups.json
  - planned-themes.json
  - themes.json
  - scripts/lib/byte-baseline.test.mjs
  - scripts/lib/components.test.mjs
  - scripts/lib/manifest.test.mjs
  - scripts/lib/markdown-corpus.test.mjs
  - scripts/lib/planned.test.mjs
  - scripts/lib/themes.data.test.mjs
findings:
  critical: 1
  warning: 8
  info: 7
  total: 16
status: issues_found
---

# Phase 42: Code Review Report

**Reviewed:** 2026-12-10T09:36:06Z
**Depth:** standard
**Files Reviewed:** 19
**Status:** issues_found

## Summary

The five enterprise-console mockups are genuinely different instruments - a scope split, a bedside column, a hero-over-grid room, a light mimic board and a 12-column mosaic - and the promotion data is clean: `mockups.json` (orders 24-28, four-hex palettes matching `themes.json`), the drained `planned-themes.json` (10 rows, orders 7-16, no renumbering) and `themes.json` (28 sets, effect vectors exactly as the UI-SPEC contract) all reconcile. All 40 data-component hooks reconcile 1:1 with their README CMP lists, every dynamic string is written with `textContent` (no `innerHTML`/`eval`), and none of the five pages touches storage, history or a parent frame, so the iframe-safety constraint holds. `node scripts/catalog.mjs validate --strict` (28 entries, 0 errors/0 warnings) and `generate --check` (34 artifacts) pass; the five non-baseline test files pass 109/109 and `byte-baseline.test.mjs` is exactly 2 expected-red + 1 skipped, as documented.

The defects below are the ones I could prove: one wrong position-accounting result in the trading blotter, one destructive confirmation in the ATC scope that can act on a different target than it names, two stuck-state bugs, two re-render focus bugs, an incomplete reduced-motion frame in the ICU waveform engine, and two house-floor gaps shared by the ATC and ICU pages (no `<main>` landmark, no favicon guard).

## Critical Issues

### CR-01: Position average cost and P&L are wrong when a position is reduced or flipped

**File:** `trading_terminal_ui/index.html:1368-1375`
**Issue:** The average-cost update assumes every fill is an acquisition:

```js
const totalQty = existing.qty + signed;
...
existing.avgCost = (existing.avgCost * existing.qty + price * signed) / totalQty;
```

When `signed` opposes `existing.qty` this averages the realised sale price into the remaining basis. Example: 10 shares at avg cost 100, sell 5 at 110 → `(100*10 + 110*-5) / 5 = 90`; the remaining basis must stay 100 (realised P&L is booked in cash). The blotter then prints a P&L of `(last-90)*5` instead of `(last-100)*5` - e.g. +100 at a last of 110 instead of the correct +50 - and a flip through zero (sell 15) produces a nonsense basis of 130 for the new short. NAV happens to stay correct because it marks positions to the last price, so only the blotter's AVG COST and P&L columns lie, which is exactly the panel's whole job.

**Fix:** Distinguish add / reduce / flip:

```js
const totalQty = existing.qty + signed;
if (totalQty === 0) {
  state.positions = state.positions.filter((p) => p !== existing);
} else if (Math.sign(totalQty) !== Math.sign(existing.qty)) {
  existing.avgCost = price;          // flipped through zero: new basis
  existing.qty = totalQty;
} else if (Math.abs(totalQty) > Math.abs(existing.qty)) {
  existing.avgCost = (existing.avgCost * existing.qty + price * signed) / totalQty; // scaled in
  existing.qty = totalQty;
} else {
  existing.qty = totalQty;            // partial close keeps the basis
}
```

## Warnings

### WR-01: No `<main>` landmark in the ATC or ICU page

**File:** `air_traffic_ui/index.html:679-892`, `icu_monitor_ui/index.html:614-908`
**Issue:** The house floor in the phase UI-SPEC requires a `<header>/<main>/<section aria-label>` structure, and 20 of the existing mockups (including the other three in this batch) have a `<main>`. These two pages put every section in a plain `<div class="console-shell">` / `<div class="monitor-shell">`, so screen-reader users get no main landmark and the skip-link pattern used elsewhere has nothing to target.
**Fix:** Wrap the content sections (and the command form / alarm footer) in `<main id="main">` and optionally add the same skip link the mission, nuclear and trading pages use.

### WR-02: Favicon 404 breaks the zero-console-errors contract

**File:** `air_traffic_ui/index.html:4-11`, `icu_monitor_ui/index.html:4-11`
**Issue:** Both pages omit the favicon guard that the other three themes in this batch carry (`<link rel="icon" href="data:," />`, added to mission in 42-03 and to nuclear/trading from authoring). Chromium requests `/favicon.ico` and logs a 404, which is exactly the console error the house floor forbids. The phase audit already records this as an open item for both themes.
**Fix:** Add `<link rel="icon" href="data:," />` to the head of both files (a data URI, so the no-relative-assets rule is untouched).

### WR-03: Target drift never resumes after reduced motion is turned back off

**File:** `air_traffic_ui/index.html:1354-1366`
**Issue:** The `change` handler for `prefers-reduced-motion` stops the loop and renders the static peak when motion is reduced, but the `else` branch only updates the status text - it never calls `startDrift()`. Once a user toggles reduced motion on and off (OS setting or devtools emulation), the conflict drift and the separation monitor are dead for the rest of the session.
**Fix:** Call `startDrift()` in the `else` branch (and keep the status update):

```js
} else {
  if (scopeStatus) scopeStatus.textContent = 'SWEEP // ACTIVE';
  startDrift();
}
```

### WR-04: DROP TRACK confirmation can drop a different track than the one it names

**File:** `air_traffic_ui/index.html:1260-1288`
**Issue:** `armDrop()` hides the DROP button and opens the confirmation, but nothing binds the confirmation to the armed callsign: `confirmDrop()` drops whatever `state.selected` is at confirm time. Selecting another strip or scope target while the confirmation is open silently re-targets it, so the destructive two-step guard confirms a track the user never armed (the prompt only says "select the strip, then confirm DROP").
**Fix:** Capture the callsign in `armDrop()` (`state.armedDrop = state.selected`) and drop that callsign in `confirmDrop()`, or cancel the confirmation whenever the selection changes:

```js
function selectTarget(cs, origin) {
  ...
  if (state.armedDrop && cs !== armedCallsign) cancelDrop();
}
```

### WR-05: Dropping one target of a latched conflict leaves the other permanently blinking with no way to resolve

**File:** `air_traffic_ui/index.html:1034-1036`, `air_traffic_ui/index.html:1273-1288`
**Issue:** `isConflictTarget()` only checks pair membership plus `conflictLatched && !resolved`, while `renderConflict()` additionally requires both pair targets to exist. Drop `AA123` after the conflict latches and `UA84` keeps the `.conflict` blink forever, `RESOLVE CONFLICT` is disabled, `state.conflictLatched` stays true and the drift loop never restarts.
**Fix:** Clear the latch when a pair member is dropped, and make the class predicate agree with the panel:

```js
// in confirmDrop(), before renderAll()
if (PAIR.includes(cs)) { state.conflictLatched = false; state.resolved = true; }
// and/or
function isConflictTarget(cs) {
  return PAIR.indexOf(cs) !== -1 && state.conflictLatched && !state.resolved
    && !!findTarget(PAIR[0]) && !!findTarget(PAIR[1]);
}
```

### WR-06: Full re-render on selection destroys keyboard focus in the ATC target/strip lists and the trading order book

**File:** `air_traffic_ui/index.html:1038-1068`, `air_traffic_ui/index.html:1092-1128`, `trading_terminal_ui/index.html:1236-1258`
**Issue:** In the ATC page every selection calls `renderTargets()` and `renderStrips()`, which do `textContent = ''` and rebuild every button. Activating a target or strip from the keyboard (Enter/Space or a screen-reader click) removes the focused element, so focus falls to `<body>` and the next Tab restarts from the top of the page. The trading order-book rows are rebuilt by `renderBook()` on every tick for the selected symbol, so any keyboard focus inside the ladder is destroyed within ~11 s.
**Fix:** Update the existing nodes in place (aria-pressed/classes/text) instead of rebuilding, or restore focus after a rebuild by looking the element up again (`targetLayer.querySelector('[data-callsign="..."]').focus()`), and skip the book re-render while a book row owns focus.

### WR-07: ICU traces are only half drawn in the reduced-motion static frame

**File:** `icu_monitor_ui/index.html:1040-1056`, `icu_monitor_ui/index.html:1065-1079`
**Issue:** `refreshWave()` sets `ws.dash = len / 2` and `stroke-dasharray: dash len`, then the loop slides `stroke-dashoffset` and wraps it at `-dash`. Because the ON window is half the path and the gap is the full path, only the first half of each trace is ever painted. That is the marquee mechanism, but with reduced motion the loop never runs, so the "static frame" freezes at offset 0 with roughly the left 46% of the ECG drawn and the rest blank - contradicting the UI-SPEC ("traces render fully drawn and static") and the README's "the traces stay fully drawn as a static frame".
**Fix:** When motion is reduced, drop the dash window so the full path paints:

```js
if (reduceMotion.matches) {
  path.removeAttribute('stroke-dasharray');
  path.removeAttribute('stroke-dashoffset');
  return;
}
```

(or keep the attributes but set `stroke-dasharray: len`).

### WR-08: ICU waveform marquee has a visible phase jump for odd beat counts (the default ECG view)

**File:** `icu_monitor_ui/index.html:1011-1038`, `icu_monitor_ui/index.html:1051-1054`
**Issue:** The offset wrap is seamless only when the path is two identical halves. `buildWavePath()` lays one waveform across W with `beats = Math.round(W / period)` cycles and stretches each beat to `unit = W / beats`; at the default 72 bpm / 25 mm/s that is 7 beats. I replicated the path math: half the path length lands at beat phase 0.22, so every 6 s the dash window wraps from the second half of the path to the first and the trace visibly jumps by about a fifth of a beat. AFIB already forces an even beat count for the same class of mismatch; NORMAL does not.
**Fix:** Force the beat count even before building (then clamp):

```js
beats = Math.max(2, Math.round(W / period));
if (beats % 2) beats += 1;
if (beats > 30) beats -= 2;
```

## Info

### IN-01: `SILENCE EXPIRED` sticks forever after the first silence

**File:** `icu_monitor_ui/index.html:1172-1191`
**Issue:** Once the 120 s countdown expires, `state.silencePhase` becomes `'expired'` and the label is never hidden again - it stays in the alarm bar for the rest of the session, even after the alarm clears and long after it is meaningful.
**Fix:** Reset `silencePhase` to `''` (and hide the label) when the alarm set empties or a new silence starts.

### IN-02: ICU README describes a four-column pump table that has five columns

**File:** `icu_monitor_ui/README.md:56`
**Issue:** The translation table says "Four-column pump table with rate steppers"; the markup (`icu_monitor_ui/index.html:859`) has PUMP, DRUG, RATE, VOL LEFT and STATUS - five columns.
**Fix:** Change "Four-column" to "Five-column".

### IN-03: MET counts before liftoff

**File:** `mission_control_ui/index.html:1005-1025`
**Issue:** `tick()` increments `state.met` alongside `state.tminus` even while the phase is PRE-LAUNCH, so mission elapsed time reaches 00:04:12 exactly when T reaches zero. MET is conventionally zero at liftoff; the two clocks should not be the same number offset by their start value.
**Fix:** Only advance `met` once `state.phase !== 'PRE-LAUNCH'` (or reset it to 0 at the T-0 transition).

### IN-04: Checklist log names the step you left, not the one you moved to

**File:** `mission_control_ui/index.html:1204-1211`
**Issue:** `moveChecklist()` reads the current step's text before changing `state.step`, then logs `CHECKLIST ADVANCED - <old step>`. After advancing, the log claims the step that is now done was the one advanced.
**Fix:** Read the new step after the assignment (`steps[state.step].querySelector('.step-text')`).

### IN-05: Rod interlock message survives SCRAM and RESET TRIP

**File:** `nuclear_control_ui/index.html:1303-1336`, `nuclear_control_ui/index.html:1531-1569`
**Issue:** `interlockMessage` is only cleared by inserting bank A above zero. A SCRAM (which disables all rod controls) leaves the ROD BLOCK lamp lit and the message displayed through the trip; after RESET TRIP it is still shown until bank A is moved again, even though the blocked condition no longer applies.
**Fix:** Call `clearInterlock()` from `confirmScram()` and `resetTrip()` (and re-render).

### IN-06: Help dialog is `aria-modal` without a focus trap

**File:** `trading_terminal_ui/index.html:1523-1534`
**Issue:** `openHelp()` focuses CLOSE and `closeHelp()` restores focus, and Escape and the close button both work, but Tab can leave the dialog and reach the terminal behind it while it is declared modal.
**Fix:** Add a keydown handler on the overlay that cycles Tab within the dialog, or use the native `<dialog>` element with `showModal()`.

### IN-07: Ticker marquee loops with an 8 px jump

**File:** `trading_terminal_ui/index.html:163-179`
**Issue:** The track duplicates its cells but carries 8 px horizontal padding; `translateX(-50%)` therefore travels one copy plus 8 px, so the loop restarts 8 px out of register every 30 s.
**Fix:** Move the padding to the cells (e.g. `.tape-cell { padding-left: 20px }`) so the track width is exactly two copies, or animate to `calc(-50% + 8px)`.

---

_Reviewed: 2026-12-10T09:36:06Z_
_Reviewer: OpenCode (gsd-code-reviewer)_
_Depth: standard_
