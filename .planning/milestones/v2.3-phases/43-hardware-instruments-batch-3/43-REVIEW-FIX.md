---
phase: 43-hardware-instruments-batch-3
fixed_at: 2026-12-10T17:16:25Z
review_path: .planning/phases/43-hardware-instruments-batch-3/43-REVIEW.md
iteration: 1
findings_in_scope: 9
fixed: 9
skipped: 0
status: all_fixed
---

# Phase 43: Code Review Fix Report

**Fixed at:** 2026-12-10T17:16:25Z
**Source review:** .planning/phases/43-hardware-instruments-batch-3/43-REVIEW.md
**Iteration:** 1

**Summary:**
- Findings in scope: 9
- Fixed: 9
- Skipped: 0

## Fixed Issues

### CR-01: `CLEAR TICKET` confirmation row is permanently visible

**Files modified:** `watchmaker_ui/index.html`
**Commit:** 2c7faad
**Applied fix:** Added `.confirm-row[hidden] { display: none; }` immediately after the `.confirm-row` rule so the author `display: flex` no longer defeats the `hidden` attribute; the two-step destructive flow is the only way to reach `CONFIRM RESET`.

### CR-02: Drum-machine knobs cannot be turned with a pointer

**Files modified:** `drum_machine_ui/index.html`
**Commit:** 36ddd71
**Applied fix:** Ported the synth's vertical pointer-drag handler to every `.knob` (pointerdown captures the pointer and focuses the range input, pointermove maps vertical delta to the value and dispatches a bubbling `input` event, pointerup/pointercancel end the drag). All five knobs now respond to dragging as well as keyboard input.

### WR-01: Synth knobs and ADSR faders have no accessible name

**Files modified:** `synth_hardware_ui/index.html`
**Commit:** d9e44ad
**Applied fix:** At boot every `input[data-label]` gets `aria-label` from its existing `data-label`, and `tempoKnob` gained `data-label="Tempo"`. All 23 range inputs (11 knobs, 8 faders, 4 mixer sliders, tempo) now have a name.

### WR-02: Drum-machine knobs have no accessible name

**Files modified:** `drum_machine_ui/index.html`
**Commit:** 23ca21f
**Applied fix:** Added `aria-label` to the Swing knob and the Tone/Decay/Tuning/Snappy sound-editor knobs.

### WR-03: Half the synth panel's controls are wired to nothing

**Files modified:** `synth_hardware_ui/index.html`
**Commit:** 39dd6fc
**Applied fix:** `drawScope()` now consumes pulse width for both oscillators (duty cycle for square plus a small phase offset for other shapes), filter env amount and key track (cutoff sweep), the LFO shape table (`sine`/`tri`/`square`/`ramp`), and the PITCH/AMP destination toggles (phase and amplitude depth); `currentFrequency()` and the oscillator-B phase multiplier consume the octave steppers. Verified with a stub-DOM harness that all 13 control paths change the rendered path or frequency (baseline 440 Hz; A octave up reports 880 Hz).

### WR-04: Watch hands spin the long way at every wrap

**Files modified:** `watchmaker_ui/index.html`
**Commit:** d05dd3f
**Applied fix:** Added `setHand()`, which keeps the last rendered angle in `data-angle` and normalises each new angle to the shortest path (±180°) before writing the transform. Verified across wrap sequences (354° → 0°, 359° → 1°) that every step moves ≤ 180°.

### WR-05: Drum swing is applied one step late (phase-inverted)

**Files modified:** `drum_machine_ui/index.html`
**Commit:** 4bb0dd1
**Applied fix:** The swing delay is now derived from the upcoming step (`nextIndex % 2 === 1`) instead of the step just played, so odd steps are the offset ones, matching the README.

### WR-06: Eight parts-catalogue buttons share the name "View"

**Files modified:** `watchmaker_ui/index.html`
**Commit:** 398aad7
**Applied fix:** Each row-select button now has a part-specific `aria-label` (`View Mainspring barrel`, `View Crown & stem`, …), all eight unique.

### WR-07: Pattern-bank confirmation can act on a different pattern than its copy names

**Files modified:** `drum_machine_ui/index.html`
**Commit:** 30e141d
**Applied fix:** `pendingAction` now stores `{ kind, slot }` captured when the confirmation opens; the confirm handler and `closeConfirm()` use the captured slot/kind, so switching bank tabs while the row is open can no longer clear or randomize a different pattern than the message names.

---

_Fixed: 2026-12-10T17:16:25Z_
_Fixer: OpenCode (gsd-code-fixer)_
_Iteration: 1_
