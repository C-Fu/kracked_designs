---
phase: 43-hardware-instruments-batch-3
reviewed: 2026-12-10T16:51:40Z
depth: standard
files_reviewed: 15
files_reviewed_list:
  - synth_hardware_ui/README.md
  - synth_hardware_ui/index.html
  - drum_machine_ui/README.md
  - drum_machine_ui/index.html
  - watchmaker_ui/README.md
  - watchmaker_ui/index.html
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
  critical: 2
  warning: 7
  info: 4
  total: 13
status: issues_found
---

# Phase 43: Code Review Report

**Reviewed:** 2026-12-10T16:51:40Z
**Depth:** standard
**Files Reviewed:** 15
**Status:** issues_found

## Summary

Reviewed the three new hardware-instrument mockups (`synth_hardware_ui`, `drum_machine_ui`, `watchmaker_ui`), their house READMEs, the manifest/theme/planned data changes and the six test files whose pins moved during the batch.

Gate evidence at review time: `node scripts/catalog.mjs validate --strict` passes (31 entries, 35 pages, 31 folders, 0 errors/0 warnings), `node scripts/catalog.mjs generate --check` reports all 37 artifacts up to date, and `node --test "scripts/lib/**/*.test.mjs"` runs 682 tests with 678 passing, 2 skipped and only the two expected byte-baseline reds (`catalogue.json` baseline drift and the `index.html` hero-hunk reconstruction). Those baseline reds are deliberately expected until Phase 46 and are not counted as findings below.

Data consistency is sound: `mockups.json` orders 29–31 are unique and contiguous, `themes.json` covers all 31 live folders with 10 tokens each (zero-exemption contrast passes), `planned-themes.json` holds exactly the 7 remaining concepts at orders 10–16, and each README's CMP list reconciles 1:1 by token with its page's `data-component` hooks (10/9/9). No iframe-unsafe APIs, storage, history writes, inline event handlers, `innerHTML`/`eval` sinks or relative assets were found in the three pages; tag balance and id references are clean.

The findings below are defects in interaction wiring, accessibility naming and one CSS/`hidden` collision that the gates do not cover.

## Critical Issues

### CR-01 [BLOCKER]: `CLEAR TICKET` confirmation row is permanently visible

**File:** `watchmaker_ui/index.html:588-596` (CSS), `:1234-1245` (markup)

**Issue:** `.confirm-row` declares `display: flex`, an author rule that beats the user-agent `[hidden] { display: none }` rule. `#clear-row` therefore renders on page load even though it carries the `hidden` attribute, so `CONFIRM RESET` and `KEEP DRAFT` are exposed (and tabbable) without the user ever pressing `CLEAR TICKET`. The documented two-step destructive flow is bypassed: one click on `CONFIRM RESET` resets the draft. The other two mockups ship the missing guard (`.confirm-row[hidden] { display: none; }` in `synth_hardware_ui/index.html:564` and `drum_machine_ui/index.html:622`); this page has no `[hidden]` rule at all.

**Fix:** add the guard after the `.confirm-row` rule (or toggle a class instead of the attribute):
```css
.confirm-row[hidden] { display: none; }
```

### CR-02 [BLOCKER]: Drum-machine knobs cannot be turned with a pointer

**File:** `drum_machine_ui/index.html:355-372` (knob CSS), `:714-721` (swing knob), `:784-816` (sound-editor knobs)

**Issue:** `.knob input` is styled `opacity: 0; pointer-events: none;`, and the script attaches no pointer handlers to `.knob` (the only `pointerdown` listener is on the pads at line 1234). Dragging the cap does nothing; the five knobs (`Swing`, `Tone`, `Decay`, `Tuning`, `Snappy`) can only be changed with Tab + arrow keys. The same primitive in `synth_hardware_ui/index.html:1391-1411` implements vertical pointer drag, so this is an omission rather than a design choice; the phase brief calls for knobs that rotate.

**Fix:** port the synth handler (the script already has `clamp` and `rotateKnob`):
```js
for (const knob of document.querySelectorAll('.knob')) {
  const input = knob.querySelector('input[type="range"]');
  if (!input) continue;
  let drag = null;
  knob.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.preventDefault();
    input.focus();
    drag = { y: event.clientY, value: Number(input.value) };
    if (knob.setPointerCapture) knob.setPointerCapture(event.pointerId);
  });
  knob.addEventListener('pointermove', (event) => {
    if (!drag) return;
    const delta = Math.round((drag.y - event.clientY) / 2);
    input.value = String(clamp(drag.value + delta, Number(input.min), Number(input.max)));
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  const endDrag = () => { drag = null; };
  knob.addEventListener('pointerup', endDrag);
  knob.addEventListener('pointercancel', endDrag);
}
```

## Warnings

### WR-01 [WARNING]: Synth knobs and ADSR faders have no accessible name

**File:** `synth_hardware_ui/index.html:744-795, 809-842, 942-958, 1131-1139` (11 knobs), `:859-926` (8 faders)

**Issue:** each knob is a `<label class="knob">` containing only the input and an `aria-hidden` cap, so the label's text alternative is empty; the faders have no label at all (their A/D/S/R captions are `aria-hidden` siblings). `aria-valuetext` provides the value, not the name, so assistive tech announces an unnamed slider. Every one of these inputs already carries the intended name in `data-label` (`Oscillator A tune`, `Amp attack`, …) except `tempoKnob`.

**Fix:** set the name from the existing data at boot, and add `data-label="Tempo"` to `tempoKnob`:
```js
for (const input of document.querySelectorAll('input[data-group]')) {
  input.setAttribute('aria-label', input.dataset.label || input.id);
}
```

### WR-02 [WARNING]: Drum-machine knobs have no accessible name

**File:** `drum_machine_ui/index.html:715-716, 786-812`

**Issue:** same empty-`<label>` pattern for `Swing`, `Tone`, `Decay`, `Tuning` and `Snappy`; only `aria-valuetext` is present.

**Fix:** add `aria-label` (or a visually hidden span inside each label), e.g. `aria-label="Swing"`, `aria-label="Tone"`.

### WR-03 [WARNING]: Half the synth panel's controls are wired to nothing

**File:** `synth_hardware_ui/index.html:754-760, 787-793, 826-841, 936-964, 1456-1464`; consumer `drawScope` at `:1266-1317`, `currentFrequency` at `:1250-1254`

**Issue:** `drawScope()` never reads `state.osc.a.pw`, `state.osc.b.pw`, `state.filter.envAmount`, `state.filter.keyTrack`, `state.lfo.shape`, `state.lfo.dest.pitch` or `state.lfo.dest.amp`, and `currentFrequency()` never reads `state.osc.*.octave`. The pulse-width knobs, filter env-amount/key-track knobs, LFO shape buttons, PITCH/AMP destination toggles and both octave steppers therefore only change their own pressed state or readout while the scope – the page's only live output – ignores them. This contradicts the README ("Drives the scope brightness, ripple and shape", "Drives scope shape") and the UI-SPEC's intent for those controls.

**Fix:** wire them into the scope (or remove them). For example: use `pw` in the square/phase term, include `octave` in the phase multiplier, select the LFO waveform from a shape table, and let the pitch/amp destinations scale frequency/amplitude:
```js
const lfoWaves = { sine: Math.sin, tri: (x) => 1 - 4 * Math.abs((x / (2 * Math.PI)) % 1 - 0.5), square: (x) => (Math.sin(x) >= 0 ? 1 : -1), ramp: (x) => ((x / (2 * Math.PI)) % 1) * 2 - 1 };
const wobble = lfoWaves[state.lfo.shape](p * Math.PI * 2 * (1 + state.lfo.rate / 50)) * lfoDepth * 0.35 * ...
```

### WR-04 [WARNING]: Watch hands spin the long way at every wrap

**File:** `watchmaker_ui/index.html:248` (`transition: transform 200ms`), `:1362-1372` (`renderHands`)

**Issue:** the transform is a bare angle. When the minute hand goes from 354° to 0° (once a minute-hand revolution) or the hour hand wraps at 12 h, the CSS transition interpolates backwards through a full turn, so the hand visibly spins counter-clockwise instead of stepping forward.

**Fix:** keep a continuous angle per hand and normalise each new angle to the shortest path:
```js
function setHand(hand, angle) {
  let last = Number(hand.dataset.angle || 0);
  let next = angle;
  while (next - last > 180) next -= 360;
  while (next - last < -180) next += 360;
  hand.dataset.angle = String(next);
  hand.style.transform = 'rotate(' + next.toFixed(2) + 'deg)';
}
```

### WR-05 [WARNING]: Drum swing is applied one step late (phase-inverted)

**File:** `drum_machine_ui/index.html:1376-1383`

**Issue:** `advance()` increments the playhead and then chooses the delay from the step that was just played (`state.playIndex % 2 === 1`). That stretches the interval *after* an odd step, so the following even step arrives late while the odd steps themselves are never offset. The README says "swing offsets odd-step timing", which this does not do.

**Fix:** base the delay on the next step:
```js
const nextIndex = (state.playIndex + 1) % state.length;
const swingDelay = nextIndex % 2 === 1 ? base * (state.swing / 100) * 0.5 : 0;
state.timer = setTimeout(advance, base + swingDelay);
```

### WR-06 [WARNING]: Eight parts-catalogue buttons share the name "View"

**File:** `watchmaker_ui/index.html:1149-1180`

**Issue:** every row-select button's text is `View`; `data-detail` is not part of the accessible name. A screen-reader user listing buttons hears "View" eight times with no way to tell which part each one selects.

**Fix:** name each button after its part, e.g. `aria-label="View Mainspring barrel"` (or include a visually hidden part name in the button).

### WR-07 [WARNING]: Pattern-bank confirmation can act on a different pattern than its copy names

**File:** `drum_machine_ui/index.html:1509-1521` (`openConfirm`), `:1553-1567` (confirm handler)

**Issue:** `openConfirm()` bakes `state.pattern` into the message at open time, but the confirm handler re-reads `state.pattern` when clicked. Bank tabs stay clickable while the row is open, so a user who opens `CLEAR PATTERN` on A, switches to B and confirms clears B – while the message still said "pattern A".

**Fix:** capture the slot with the action and apply it:
```js
state.pendingAction = { kind: 'clear', slot: state.pattern };
// ...
const { kind, slot } = state.pendingAction;
if (kind === 'clear') patterns[slot] = emptyPattern();
```
(or close the confirmation in `selectPattern`).

## Info

### IN-01 [INFO]: `planned.test.mjs` seed assertion is vacuous

**File:** `scripts/lib/planned.test.mjs:470-475`

**Issue:** the test filters the shelf for `abstract_brutalist_ui` and asserts it is absent, but that theme is live and `plannedEntries` never returns live entries, so the assertion cannot fail – it no longer guards "a promoted theme leaves the shelf".

**Fix:** drop it, or exercise the seed path with a synthetic manifest (already covered by the unit test at line 330).

### IN-02 [INFO]: Byte-baseline metadata is stale

**File:** `scripts/lib/byte-baseline.test.mjs:76-79, 94, 127-129, 183-185`

**Issue:** not the expected reds themselves – the metadata around them. (a) The record test excludes both `theme-preview.html` and `upcoming.html` and the test title calls both "expected-but-unrecorded", but the fixture's `newArtifacts` lists only `theme-preview.html` and line 129 pins that. (b) The comment at 183-185 calls the hero-hunk test "the SINGLE expected-red test", while the `catalogue.json` baseline test also fails this phase.

**Fix:** add `upcoming.html` to `newArtifacts` (and the pin) if that field is meant to list every deliberately unrecorded artifact, and refresh the "SINGLE expected-red" comment when the baseline is next touched.

### IN-03 [INFO]: Dead state in the drum-machine script

**File:** `drum_machine_ui/index.html:1203, 971, 976-977, 1133-1139, 1368-1373, 1574-1580`

**Issue:** `mixerParts.push({ led, pad: null })` stores a `pad` field nothing ever reads (`renderMixer` uses `padButtons[voiceIndex]`), and `state.rec`, `state.accentLevel` and `state.master` are written but never consumed – the REC lamp, accent-level slider and master volume only display their own values.

**Fix:** drop the unused `pad` field and either consume the three state values (e.g. dim accent cells by level) or document them as display-only hardware affordances.

### IN-04 [INFO]: Synth grain-noise strength drifted from the UI-SPEC

**File:** `themes.json:620-622`, `synth_hardware_ui/README.md:42` vs `.planning/phases/43-hardware-instruments-batch-3/43-UI-SPEC.md:159, 349-351`

**Issue:** the UI-SPEC declares `grain { noise: 0.04 }` for the synth; the shipped theme (and its README) use `0.05`. The value is legal (engine cap 0.08) and README/manifest agree with each other – this is contract drift only.

**Fix:** lower the theme to 0.04, or record the 0.05 decision in the UI-SPEC so the contract and data agree.

---

_Reviewed: 2026-12-10T16:51:40Z_
_Reviewer: OpenCode (gsd-code-reviewer)_
_Depth: standard_
