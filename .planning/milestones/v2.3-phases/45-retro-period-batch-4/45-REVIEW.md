---
phase: 45-retro-period-batch-4
reviewed: 2026-12-11T00:01:40Z
depth: standard
files_reviewed: 19
files_reviewed_list:
  - system7_ui/index.html
  - system7_ui/README.md
  - evangelion_ui/index.html
  - evangelion_ui/README.md
  - steampunk_ui/index.html
  - steampunk_ui/README.md
  - art_deco_ui/index.html
  - art_deco_ui/README.md
  - mockups.json
  - planned-themes.json
  - themes.json
  - scripts/lib/byte-baseline.test.mjs
  - scripts/lib/components.test.mjs
  - scripts/lib/manifest.test.mjs
  - scripts/lib/markdown-corpus.test.mjs
  - scripts/lib/planned.test.mjs
  - scripts/lib/promotion.test.mjs
  - scripts/lib/themes.data.test.mjs
  - scripts/lib/upcoming.test.mjs
findings:
  critical: 1
  warning: 8
  info: 12
  total: 21
status: issues_found
---

# Phase 45: Code Review Report

**Reviewed:** 2026-12-11T00:01:40Z
**Depth:** standard
**Files Reviewed:** 19
**Status:** issues_found

## Summary

I reviewed the four promoted single-file mockups (`system7_ui`, `evangelion_ui`, `steampunk_ui`, `art_deco_ui`), their house READMEs, the manifest/planned/theme data, and the eight changed test files. The gates pass today: `validate --strict` reports 0 errors/0 warnings (38 entries, 42 pages), `generate --check` reports all 44 artifacts current, and the suite is 678 pass / 2 fail / 2 skip with the two failures being exactly the documented byte-baseline expected-reds.

Security and escaping are clean: no `innerHTML`/`outerHTML`/`eval`/`new Function` in any mockup, all dynamic copy goes through `textContent`, and none of the four pages touches `window.parent`/`top`, storage or history. The defects below are behavioral: a house-floor menu overflow at 320px, several window/menu state bugs, a launch flow that can fire after an abort, a carousel whose dots cannot all become current, a focus loss on tab change, a clock animation that runs backwards at every rollover, and a gear train that never rests.

Evidence for the confirmed items was measured in headless Chrome over CDP (stock Node driver, `file://` load, real Tailwind/font settle), not inferred only from source.

## Critical Issues

### CR-01: `system7_ui` menu dropdown overflows the 320px viewport

**File:** `system7_ui/index.html:1005-1015` (positioning), CSS `112-123`

**Issue:** `openMenuFor()` places the dropdown at `titleEl.offsetLeft` and never clamps it to the viewport. The dropdown has `min-width: 190px`, so any menu title right of ~130px pushes it off-screen. Measured at a true 320px viewport (desktop metrics, `innerWidth` 320): opening the Window menu puts the dropdown at left 241 / right 431, i.e. **111px clipped**, and `document.documentElement.scrollWidth` grows from 320 to 431. Under mobile emulation Chrome expands the layout viewport from 320 to 431, which is the same overflow seen from the other side. The Window menu is the documented keyboard fallback for moving/raising windows ("drag is never the only path"), so at the required 320px floor it is the most clipped menu. The `320px usable` house-floor truth was measured with menus closed and does not hold with a menu open.

**Fix:** clamp after unhiding, e.g. in `openMenuFor()`:

```js
dropdown.hidden = false;
const width = dropdown.offsetWidth;
const maxLeft = Math.max(0, window.innerWidth - width - 8);
dropdown.style.left = Math.min(Math.max(0, titleEl.offsetLeft), maxLeft) + 'px';
dropdown.style.top = (titleEl.offsetTop + titleEl.offsetHeight) + 'px';
```

## Warnings

### WR-01: `system7_ui` marks every visible window inactive on load and after closing the top window

**File:** `system7_ui/index.html:696-701, 724, 754-759`

**Issue:** `applyWindow()` decides activity with `s.z !== zTop`, where `zTop` is the highest z **ever** assigned, not the highest z among open windows. On load the hidden Control Panel owns z=3, so both visible windows render inactive (measured: finder z=1 inactive, about z=2 inactive, control hidden z=3 "active"). After closing the topmost window the same happens: the remaining Finder window stays `inactive`. `raiseWindow()` only repairs it when the user clicks.

**Fix:** derive the active id from open windows (there is already a `frontWindowId()`), e.g. in `applyAll()` compute `const front = frontWindowId();` and in `applyWindow()` use `el.classList.toggle('inactive', id !== front)`; alternatively recompute `zTop` as the max z of open windows whenever a window closes.

### WR-02: `system7_ui` fires row/icon actions twice on a real double click

**File:** `system7_ui/index.html:1086-1106` (desktop icons), `1262-1296` (Finder rows)

**Issue:** both a manual double-tap detector (two `click`s within 450ms) and a native `dblclick` listener call the same action, so a double click runs it twice. For the damaged archive row this opens the error dialog twice; the second `showDialog()` captures the already-focused Continue button as `dialogReturnFocus`, so closing the dialog focuses a hidden button (measured: after the sequence and closing, `document.activeElement` is the hidden "Continue" button). Double-clicking Trash likewise opens the alert twice and breaks its focus restore.

**Fix:** keep one activation path. Either drop the `dblclick` listeners (the 450ms click detector already covers mouse and touch), or ignore the second `click` when a `dblclick` will follow. A simple guard is to record the last activation time per row and skip a `dblclick` that arrives within the same 450ms window.

### WR-03: `evangelion_ui` can still launch after an abort because the launch confirm stays open

**File:** `evangelion_ui/index.html:952-980` (confirm helpers), `1116-1150` (launch/abort handlers), `930-950` (`renderLaunch`)

**Issue:** with the launch confirm open (stage `arm`), the ABORT button is still enabled. Confirming the abort resets the stage to `standby` and closes only the abort confirm; `launchConfirm` remains visible. Its CONFIRM LAUNCH button is not stage-guarded, so clicking it deploys EVA-01 from `standby`. Measured sequence: prep → arm → launch → abort → abort-confirm yields `confirmAfterAbort: true`, `STAGE: STANDBY`, and then clicking the stale confirm yields `STAGE: EVA-01 DEPLOYED`.

**Fix:** make the two confirms mutually exclusive and re-check the stage in the handler:

```js
function openLaunchConfirm() {
  closeAbortConfirm();               // and closeLaunchConfirm() inside openAbortConfirm
  ...
}
launchGo.addEventListener('click', () => {
  if (state.launchStage !== 'arm') { closeLaunchConfirm(); return; }
  ...
});
```

Also have `renderLaunch()` hide both confirms whenever the stage changes.

### WR-04: `art_deco_ui` gallery dots beyond the visible window can never become current

**File:** `art_deco_ui/index.html:1065-1106` (step/scroll/index), CSS `374-386`, `555-566`

**Issue:** `updateCarouselIndex()` derives the index from `scrollLeft / step`, but the track can only scroll to `count - visible` steps. At ≥1024 three plates are visible, so the maximum index is 3 while six dots exist: plates V and VI can be shown but never selected. Measured at 1280 with the track at max scroll: `counter: "PLATE IV / VI"`, `currentDot: 4`. Clicking dot 6 scrolls to the end and then highlights dot 4 (measured: clicked 6 → current 4, counter `PLATE IV / VI`). The same happens with two visible plates at 640–1023.

**Fix:** treat the index as the last reachable one at the end of the track (or render only reachable dots). E.g. after computing `index`, if `scrollLeft >= maxScroll - 1` set `index = count - 1` for the dot/counter state, or switch the dots to represent "first visible plate" and disable dots greater than `count - visible`. Also disable Prev/Next at the ends.

### WR-05: `art_deco_ui` hides the archive panel while its button has focus, dropping focus to `<body>`

**File:** `art_deco_ui/index.html:1145-1153` (archive handler), `1121-1133` (`selectTab`)

**Issue:** "Read this issue" calls `setIssue(i)` and then `selectTab(editorial, false)`. `selectTab` hides the archive panel but does not move focus, so the focused button becomes hidden. Measured: after the click, `document.activeElement` is `BODY`, archive hidden, editorial shown. Keyboard users lose their place.

**Fix:** `selectTab(editorial, true)` (focus the selected tab) or focus the feature heading/panel after the switch; the function already supports `focus`.

### WR-06: `steampunk_ui` clock hands animate backwards at every rollover

**File:** `steampunk_ui/index.html:345-348` (`.hand` transition), `1194-1207` (`tick`)

**Issue:** each hand has `transition: transform 200ms` and is set to `rotate(degrees)` where the second hand goes 354° → 0°, the minute hand ~359.94° → 0° at each hour, and the hour hand 359.5° → 0° every 12 hours. CSS interpolates numerically, so the hand sweeps almost a full turn backwards each rollover. Measured: setting the second hand from 354° to 0° and reading 80ms later gives a matrix at ~144° (i.e. it travelled backwards through 360°), not ~357°.

**Fix:** remove the transition for the second hand (`.hand-second { transition: none; }`) or accumulate continuous degrees (keep a running total and never reset to 0):

```js
let secondTurns = 0;
function tick() {
  const now = new Date();
  const s = now.getSeconds();
  secondTurns += ((s - (secondTurns % 60)) + 60) % 60; // monotonic
  setHand(handSecond, secondTurns * 6);
  ...
}
```

Simplest acceptable fix: no transition on any of the three hands.

### WR-07: `steampunk_ui` gear train spins at load with all levers at rest

**File:** `steampunk_ui/index.html:959` (`rpm`), `986-996` (`renderGears`), `steampunk_ui/README.md:54`

**Issue:** `rpm = sum * 40 + state.valve` includes the valve, which starts at 20. Measured at load: `gear-spinning = true`, label `20 rpm`, with every lever at 0. The README says the gear train "rests when the levers are down" and the HTML labels it "At rest"; the page immediately contradicts both. `Pressure` legitimately depends on the valve, but RPM should express the lever-driven train.

**Fix:** derive RPM from the levers only (`rpm: Math.min(400, sum * 40)`) so the train rests with the levers, or keep the current formula and correct the README/label to say the gear speed follows the combined pressure setting.

### WR-08: `system7_ui` theme declares a `grain` effect that the UI-SPEC forbids and the mockup never paints

**File:** `themes.json:743, 759-760`; contract `45-UI-SPEC.md:51, 303`

**Issue:** the system7 effect vector is documented as "`box {hard, sharp}` only — no painted overlay", but `themes.json` ships `"box": {"style":"hard","corner":"sharp"}, "grain": {"noise":0.05}`. The mockup contains no grain/noise/vignette layer at all (grep confirms), so the manifest describes an effect that is neither specified nor implemented. The generated theme-preview surface will decorate this theme with an overlay the design explicitly excluded.

**Fix:** remove the `grain` block from the `system7_ui` entry in `themes.json` (then regenerate artifacts and re-run `validate --strict`).

## Info

### IN-01: `system7_ui` clock never restarts after a bfcache restore

**File:** `system7_ui/index.html:682-684`

`pagehide` clears the clock interval but there is no `pageshow`/`visibilitychange` restart, so after going Back to the page the clock is frozen. Add a restart on `pageshow` when `event.persisted`.

### IN-02: `steampunk_ui` chronometer never restarts after a bfcache restore

**File:** `steampunk_ui/index.html:1225`

`window.addEventListener('pagehide', stopClock)` has no counterpart, and `state.frozen` stays `false`, so the button still reads "Stop pendulum" while the clock is stopped. Restart on `pageshow`/`visibilitychange` when not frozen.

### IN-03: `steampunk_ui` steam burst timer can cut a later burst short

**File:** `steampunk_ui/index.html:1063-1070`

Each `burst()` schedules a 1600ms removal without cancelling the previous timeout. Triggering a second burst within 1600ms removes the class early. Store the timer id and `clearTimeout` it first.

### IN-04: `steampunk_ui` telegraph key edge cases

**File:** `steampunk_ui/index.html:1146-1169`

`startKey` does not check `event.button`, so right/middle pointerdown begins a hold and records a dot on release; `pointerleave` also ends a hold that was started from the keyboard (mouse resting on the button while pressing Enter records a premature dot). Guard `event.button === 0` for pointer events and track the input source.

### IN-05: `steampunk_ui` static placeholders disagree with the rendered initial state

**File:** `steampunk_ui/index.html:675, 772, 821`

Before the script runs the HTML says `Pressure: 0 psi`, `At rest` and `Pressure: 22 psi`; with the initial state (`valve: 20`) the page renders `4 psi`, `20 rpm` and `4 psi`. JS overwrites them immediately, but the static markup is internally inconsistent (and misleading if the CDN/JS fails). Align the placeholders with the initial state or leave them blank until rendered.

### IN-06: `system7_ui` README describes the window state as "one array"

**File:** `system7_ui/README.md:19`

`winState` is an object map keyed by window id (each entry has an extra `saved` slot), not an array. Reword to "one state map".

### IN-07: `evangelion_ui` PAUSE also freezes the mission clock

**File:** `evangelion_ui/index.html:1077-1085`, `759-784`

Mission clock and umbilical drain share one interval, so pressing the umbilical PAUSE stops the banner countdown too. The README documents a single interval, but the control is labelled for the umbilical; consider ticking the mission clock while paused or labelling the shared pause.

### IN-08: `evangelion_ui` drops focus when a focused button becomes disabled after a confirm

**File:** `evangelion_ui/index.html:1116-1124, 1142-1150`

`launchGo`/`abortGo` call `close*Confirm()` (which focuses the trigger) and then `renderLaunch()` disables that trigger, so focus falls to `<body>`. Move focus to the next meaningful control after the state change instead.

### IN-09: `art_deco_ui` rapid issue-switcher clicks silently drop a step

**File:** `art_deco_ui/index.html:925-937`

`state.issue` is not updated until the 200ms crossfade finishes, so a second click computes the same target and only one issue advances. Update a pending index immediately or base `wrapped` on the last requested index.

### IN-10: `art_deco_ui` newsletter success loses focus and announces twice

**File:** `art_deco_ui/index.html:1218-1239`

On success the form (containing the focused submit button) is hidden without moving focus, and the message is announced both by `#newsletter-success[aria-live]` and by `announce()` into `#page-status`. Move focus to the success line and use one live region.

### IN-11: `system7_ui` closing a window hides the focused control

**File:** `system7_ui/index.html:754-759, 1088-1094`

Closing via the close box (or Delete on a title bar) hides the window without restoring focus to an icon or the front window. Focus falls to `<body>`; return it to the desktop icon that reopens the window.

### IN-12: `evangelion_ui` `themes.json` grain noise differs from the UI-SPEC value

**File:** `themes.json:782-783`; contract `45-UI-SPEC.md:365`

The UI-SPEC declares `grain {noise:0.04, vignette:0.15}`; the shipped entry is `noise: 0.05`. It is inside the effect cap, but the recorded contract and the data disagree. Reconcile one of the two.
