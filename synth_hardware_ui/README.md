# Analog Polysynth Panel

A single-page, interactive hardware analogue polysynth front panel: two oscillators, a resonant ladder filter, amp and filter ADSR envelopes with live curve previews, an LFO, a four-channel mixer, a patch bay with draggable cables, a live oscilloscope, a preset browser and a playable 25-key keyboard with arpeggiator - all in cream-and-walnut hardware styling on a brushed-aluminium chassis. Every control is a real HTML control with keyboard semantics; the synth is simulated and produces no audio.

---

## Original Prompt

> "Generate an analog polysynth front panel as one self-contained HTML page: two oscillators with waveform and tuning controls, a resonant filter, envelope faders with live curve previews, an LFO, a mixer, a patch bay with draggable cables, a live oscilloscope, a preset browser and a playable 25-key keyboard with arpeggiator, all in cream-and-walnut hardware styling with clear separation between UI components for AI reference."

> ⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.

---

## Design Language & System

The page is one instrument faceplate, read top to bottom like real hardware: a brand header with the preset display, a control deck of six bays laid out in signal-flow order, a full-width patch bay, a preset strip and a keyboard footer. Walnut cheeks flank the panel on wide screens. Bays are mustard-cream wells engraved with hairline rules; every control is a labelled physical affordance (knob cap, fader slot, jack ring, key) rather than a web form. All state lives in page memory - the mockup never reaches outside its own document.

### Colour Tokens

| Token | Hex | Role |
| :--- | :--- | :--- |
| `background` | `#F2EDE3` | Cream faceplate and page ground. |
| `surface` | `#E9E1D3` | Control bays, inset wells, fader slots, preset display. |
| `border` | `#7A7060` | Engraved rules, jack rings, panel seams, control outlines. |
| `text` | `#1A1A1A` | Legend ink, parameter values, headings; also the scope glass. |
| `textMuted` | `#5C5650` | Secondary legends, scale ticks, captions, micro-labels. |
| `accent` | `#A63A1C` | Burnt orange: the primary CTA, active waveform, selected jack ring, cable A, focus-adjacent states. |
| `accentAlt` | `#8A5A00` | Deep amber: the focus ring, armed jack ring, cable B, the destructive-confirm outline. |
| `radius` | `2px` | Machined panel corner. |
| `fontSans` | `"Space Grotesk", "Segoe UI", sans-serif` | Section titles, legends, prose. |
| `fontMono` | `"Chivo Mono", Consolas, monospace` | Parameter values, scope readout, preset names, micro-labels. |

In-page non-token colours: walnut cheek `#4A2E1E` (cream text sits on it), LED amber `#F5A623` (always with an ink label or a shape label), brushed-aluminium gradient `#D8D2C6 → #B8B2A6` (decorative chassis shading only) and cable teal `#1F5C63` (patch cables are orange, amber and teal, each also carrying a numbered end-label - colour is never the sole carrier of meaning).

### Type

Space Grotesk carries the human voice in two weights only (400 and 600): bay titles, legends and prose. Chivo Mono carries every number that can change - knob readouts, scope frequency and amplitude, preset names, jack names - with tabular numerals so columns do not jitter as values update. Exactly four sizes are used: a 10px uppercase micro-label at `0.12em` letter-spacing, a 12px parameter legend, a 16px section title and a 28px preset/model display. Titles run at line-height 1.2, labels at 1.4; nothing is smaller than 10px.

### Density & Materials

Enterprise density: eight bays and a jack field packed into one screen, separated by engraved hairlines rather than whitespace. The materials are physical - cream enamel faceplate, brushed aluminium chassis edge, walnut cheeks, machined aluminium knob caps, black bakelite jack holes, vinyl patch cables and amber LED lenses. The theme's effect vector is `box { style: "bevel", corner: "rounded" }` plus `grain { noise: 0.05 }`: the bevel reads as machined metal edges and the grain as panel dust and aging. The scope well inverts to ink glass with an amber phosphor trace so it reads as a lit instrument window, not a card.

---

## Visual & Material Translation

| Analogue synth element | Visual attribute | UI translation |
| :--- | :--- | :--- |
| Front panel stack | Signal flows top to bottom | Document flow: header, control deck, patch bay, presets, keyboard - in that order. |
| Rotary knob | Aluminium cap, pointer line, engraved scale | A real `<input type="range">` styled as a rotating cap (vertical pointer drag, native arrow keys, `aria-valuetext`). |
| Fader bank | Slotted track, sliding cap | Vertical range inputs in a snap-scroll strip at narrow widths. |
| Patch bay | Rows of jack holes, vinyl cables | Two columns of named jack buttons with an SVG bezier cable layer between them; press source then destination, Escape cancels. |
| Oscilloscope | Dark glass, phosphor trace, graticule | Inline SVG grid over the text token with an amber trace redrawn in one rAF pass from the simulated synth state. |
| Piano keyboard | White and black keys | A chromatic strip of buttons labelled by note, horizontally scrollable at 320px. |
| Walnut side cheeks | Wood grain, brass screws | CSS gradient columns shown only at ≥1200px. |
| Brushed aluminium chassis | Directional metal sheen | Gradient frame around the cream faceplate. |
| Preset memory | Patch cards and a name plate | Bank A-H tabs, memory-only chips and a LOAD/SAVE strip with the preset display in the header. |

This is a design study, not a reproduction: the analogue-synth vocabulary is used for atmosphere and no real-world accuracy is claimed.

---

## Key Features & Isolated UI Components

Every major region carries an explicit hook and a matching accessible name, so the page can be parsed section by section:

1. **`CMP-01 // BRAND_HEADER` (Brand header)**
   - Header plate with the wordmark (the page's single `h1`), the `KD-8 POLYPHONIC` model line, a serial plate, the power LED and the preset name display that follows the browser.

2. **`CMP-02 // OSCILLATOR_BANK` (Oscillator bank)**
   - Two oscillators (A/B), each with sine/triangle/saw/square segmented waveform buttons, an octave stepper, a tune knob and a pulse-width knob.
   - Waveform and tuning changes drive the scope shape.

3. **`CMP-03 // FILTER_SECTION` (Filter section)**
   - Cutoff, resonance, envelope-amount and key-track knobs plus LP/HP/BP type buttons.
   - Drives the scope brightness, ripple and shape.

4. **`CMP-04 // ADSR_ENVELOPES` (ADSR envelopes)**
   - Amp and filter envelopes, four vertical faders each, with a live SVG curve preview per envelope rebuilt on every fader move.

5. **`CMP-05 // LFO_SECTION` (LFO section)**
   - Rate and depth knobs, sine/triangle/square/ramp shape buttons, pitch/filter/amp destination toggles and a rate LED whose blink speed follows the rate knob (never above 3 Hz).

6. **`CMP-06 // MIXER` (Mixer)**
   - Four channel sliders (OSC A, OSC B, noise, external input) with level meters; the levels scale the scope amplitude.

7. **`CMP-07 // PATCH_BAY` (Patch bay)**
   - Eight output jacks, eight input jacks, an SVG cable layer and a numbered connection status list.
   - Press a source jack then a destination jack to connect; clicking a patched jack removes the cable; the two-step `CLEAR PATCH BAY` confirmation is text-labelled, hatched and outlined - never colour-only.

8. **`CMP-08 // OUTPUT_SCOPE` (Output scope)**
   - SVG graticule with a phosphor trace, a frequency/amplitude/shape readout, a changing `aria-label` and a HOLD toggle that freezes redraws.

9. **`CMP-09 // PRESET_BROWSER` (Preset browser)**
   - Bank A-H tabs, patch chips, a name field, `LOAD` and the single primary CTA `SAVE PATCH`.
   - Banks are memory-only; an empty bank shows the `NO PATCHES IN BANK` state, and an invalid name shows the error line.

10. **`CMP-10 // KEYBOARD` (Keyboard)**
    - 25 keys C4-C6, an octave switch, a velocity strip and the arpeggiator toggle with a tempo knob.
    - Pointer-down lights a key and sets the scope frequency; the arp steps through held notes at the tempo BPM, and under reduced motion it steps only on key press.

Knob, fader, toggle, LED and jack are shared CSS+JS primitives documented above rather than separate page regions.

---

## Reference Material

There is no reference material for this theme: it was authored from the planned concept row and the phase UI-SPEC brief, with no image or media reference on disk.

---

## Files

- `index.html` — the complete single-file polysynth panel: markup, instrument CSS and the inline state/rendering script.

---

## Notes

- `SAVE PATCH` is the single primary call-to-action; every other control is a secondary instrument control.
- The synth is simulated - no audio is produced anywhere; keys and the arpeggiator are visual only.
- The empty state is reachable: select bank B-H (or any bank without patches) and `NO PATCHES IN BANK` appears with its body copy.
- `CLEAR PATCH BAY` is a two-step confirmation: the confirm button is identified by its words, a 2px accent outline, a diagonal hatch and a warning triangle, and Escape cancels.
- All state is page memory only: no storage, no history writes and no parent-frame access, so the page is safe inside the catalogue viewer iframe.
