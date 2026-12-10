# TR-Style Drum Machine

A single-page, interactive TR-style rhythm composer: a 12-voice by 16-step sequencer grid with a moving playhead, a transport with tempo, tap and swing, a per-voice mixer with mute and solo, a sound editor, a 16-step accent track, eight pattern slots and twelve playable rubber pads - all on a dark charcoal worked panel with cream legends and orange-red and yellow step keys. Every control is a real HTML control with keyboard semantics; the sequencer is simulated and produces no audio.

---

## Original Prompt

> "Generate a TR-style drum machine as one self-contained HTML page: a 12-voice by 16-step sequencer grid with a moving playhead, transport with tempo, tap and swing, a per-voice mixer with mute and solo, a sound editor, an accent track, eight pattern slots and twelve playable rubber pads on a dark charcoal panel, with clear separation between UI components for AI reference."

> ⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.

---

## Design Language & System

The page is one instrument face, read like hardware: a machine header with the pattern display and tempo readout, a transport bar, then a grid-dominant working area where the step matrix is the hero, flanked by the voice mixer on the left and the sound editor and pattern bank on the right; the voice pads and the master section close the panel. Step cells are physical keys with a lamp each, the accent row is a second tier of keys locked to the same columns, and the rubber pads are moulded buttons. All state lives in page memory - the mockup never reaches outside its own document.

### Colour Tokens

| Token | Hex | Role |
| :--- | :--- | :--- |
| `background` | `#141414` | Charcoal panel and page ground; also the glyph on a lit step. |
| `surface` | `#222222` | Voice rows, transport wells, editor bay, accent cells. |
| `border` | `#6E675D` | Panel rules, step-cell outlines, slider tracks, bezel seams. |
| `text` | `#F2EBDD` | Cream legend, voice names, headings. |
| `textMuted` | `#A39C8F` | Secondary legends, bar counts, captions, micro-labels. |
| `accent` | `#FF5A36` | Active step, `PLAY PATTERN` action, primary CTA, mute lamps. |
| `accentAlt` | `#F7C948` | Playhead column, accent-row hits, tempo LED, focus ring. |
| `radius` | `10px` | Rubber pad and panel corner. |
| `fontSans` | `"Barlow Condensed", "Segoe UI", sans-serif` | Legends, voice names, prose. |
| `fontMono` | `"DM Mono", Consolas, monospace` | Tempo, counters, step numbers, micro-labels. |

In-page non-token colours: rubber pad `#2C2925` (cream legend sits on it), step off `#3A3631`, active step glyph `#141414`, and record LED `#FF3B30` (always labelled `REC` - colour is never the sole carrier of meaning).

### Type

Barlow Condensed carries the human voice in two weights only (400 and 600): region titles, voice names, pad legends and prose. DM Mono carries every number that can change - tempo, BPM, swing, counters, accent levels, step readouts - with tabular numerals so columns do not jitter as values update. Exactly four sizes are used: a 10px uppercase micro-label at `0.1em` letter-spacing, a 12px voice legend and data size, a 16px pattern name and a 32px tempo readout. Headers run at line-height 1.2, legends at 1.4; nothing is smaller than 10px.

### Density & Materials

Enterprise density: twelve voice rows, 192 step keys, an accent tier, eight pattern slots and twelve pads packed into one screen, separated by engraved hairlines rather than whitespace. The materials are a dark charcoal worked panel, cream silkscreen legends, orange-red and yellow key caps, and matte rubber pads. The theme's effect vector is `box { style: "hard", corner: "sharp" }` plus `crt { scanlines: 0.15, glow: 0.2 }` and `motion { kind: "pulse", intensity: 0.08 }`: the scanlines read as the small LCD window, the glow as the lamp bloom and the pulse as the tempo LED. Every animated region honours `prefers-reduced-motion`.

---

## Visual & Material Translation

| Drum machine element | Visual attribute | UI translation |
| :--- | :--- | :--- |
| Step key row | Lamplit square keys in a lattice | A `role="grid"` of real buttons, each with `aria-pressed` and an accessible name, grouped every fourth step. |
| Playhead | A moving column of light | The current column gets a yellow inset ring; motion is 80ms and never faster than 1 Hz. |
| Accent tier | A second row of shorter keys | Sixteen accent toggles that share the grid's column template so they stay aligned while scrolling. |
| Transport bar | Chunky keys and a tempo counter | Play/stop toggle, BPM stepper and field, tap, swing knob and a 16/12 length switch. |
| Voice mixer | A channel strip per drum | Twelve rows of name button, lamp, level slider, mute and solo; solo overrides mute. |
| Pattern bank | Eight numbered slots | A-H memory slots, a copy action and two-step randomize/clear confirmations. |
| Rubber pads | Moulded grey-black buttons | Twelve buttons that light on press and follow the playhead while the sequencer runs. |
| Master strip | Volume, tempo and counters | Master volume, swing display, tempo readout and the live active-voice count. |

This is a design study, not a reproduction: the drum-machine vocabulary is used for atmosphere and no real-world accuracy is claimed.

---

## Key Features & Isolated UI Components

Every major region carries an explicit hook and a matching accessible name, so the page can be parsed section by section:

1. **`CMP-01 // MACHINE_HEADER` (Machine header)**
   - Wordmark (the page's single `h1`), model and serial plate, power lamp, the pattern name display and the 32px tempo readout with its pulsing LED.

2. **`CMP-02 // TRANSPORT_BAR` (Transport bar)**
   - The single primary CTA `PLAY PATTERN` (toggling to `STOP`), a `REC` lamp toggle, `TAP`, a BPM stepper and field clamped to 40-240 with an error line, the swing knob and the 16/12 step-length switch.

3. **`CMP-03 // INSTRUMENT_MIXER` (Instrument mixer)**
   - Twelve voice rows, each with a selectable name, a level lamp, a level slider, mute and solo; solo overrides mutes and the level dims the matching pad and lamp. It collapses to an accordion below 720px.

4. **`CMP-04 // STEP_SEQUENCER_GRID` (Step sequencer grid)**
   - Twelve rows of sixteen step buttons with a roving tabindex, arrow-key movement and Space/Enter toggling through one delegated listener; the playhead column advances from a single transport timer.

5. **`CMP-05 // SOUND_EDITOR` (Sound editor)**
   - Tone, decay, tuning and snappy knobs (real range inputs with `aria-valuetext`) editing the selected voice, with its name shown in the bay head.

6. **`CMP-06 // PATTERN_BANK` (Pattern bank)**
   - Eight memory-only pattern slots A-H, `COPY` to the next slot, and `RANDOMIZE` / `CLEAR PATTERN` behind one shared two-step confirmation with a hatched, outlined text button; Escape cancels.

7. **`CMP-07 // ACCENT_TRACK` (Accent track)**
   - Sixteen accent toggles plus an accent-level slider, laid on the same column template as the step grid so the tiers stay aligned in the horizontal scroller.

8. **`CMP-08 // VOICE_PADS` (Voice pads)**
   - Twelve rubber pads named by voice; each lights on press and while its voice hits at the playhead, and pressing one also loads that voice into the sound editor.

9. **`CMP-09 // MASTER_SECTION` (Master section)**
   - Master volume, swing display, tempo readout and the active-voice count that follows the transport.

---

## Reference Material

There is no reference material for this theme: it was authored from the planned concept row and the phase UI-SPEC brief, with no image or media reference on disk.

---

## Files

- `index.html` — the complete single-file drum machine: markup, instrument CSS and the inline state/playback script.

---

## Notes

- `PLAY PATTERN` is the single primary call-to-action; every other control is a secondary instrument control.
- The sequencer is simulated and silent - no audio is produced anywhere; the playhead, pads and lamps are visual only.
- The empty state is reachable: clear the current pattern and `PATTERN CLEAR` appears with its body copy.
- `CLEAR PATTERN` and `RANDOMIZE` both go through a two-step confirmation: the confirm button is identified by its words, a 2px accent-yellow outline, a diagonal hatch and a warning triangle, and Escape cancels.
- All state is page memory only: no storage, no history writes and no parent-frame access, so the page is safe inside the catalogue viewer iframe.
