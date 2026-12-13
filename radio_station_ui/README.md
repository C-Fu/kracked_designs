# KBRD 88.3 FM Studio Floor

A single-page broadcast studio: a station header with the KBRD wordmark, a live studio clock, the show name and an ON AIR status chip; a six-channel mixing desk (host mic, guest mic, music, cart, phone, spare) where each strip has a range fader, a mute toggle and a level meter whose height follows the fader; a playlist log of played and queued tracks with a "Play next" action that advances the queue; an eight-pad cart wall whose pads flash and write a transmission-log entry when fired; a caller queue with hold/resume and put-through actions that move a caller on air; a mic panel with a level meter, a mute toggle and a cough button; a program clock that shows the show rundown as a vertical timeline with the current segment marked and a next-segment control; a master VU meter with left and right needles driven by the average of the unmuted faders and dashed peak-hold marks; a transmission log of timestamped events with an empty state and a clear action; and a big ON AIR / OFF AIR lamp that dims the cart wall and changes the header status. Every control is a real HTML control with keyboard semantics, and all state lives in page memory. This is a simulated console with no audio output.

---

## Original Prompt

> "Generate a radio broadcast studio as one self-contained HTML page: an ON AIR lamp, a mixing desk with channel faders and VU meters, a playlist log, a cart wall of jingles, caller lines on hold, a mic panel, a program clock, a transmission log and a master meter driven by the faders, on studio charcoal with on-air red and monitor-blue accents, with clear separation between UI components for AI reference."

> ⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.

---

## Design Language & System

The page is a studio console at night, rendered on studio charcoal: panels are brushed dark metal plates with a bevel edge (a light top-left inset and a dark bottom-right inset), tight 4px corners, and faint green-grey seams between sections. On-air red is the live voice - the ON AIR lamp, the status chip, the cart flash, the right VU needle, the mute state - while monitor blue is the technical voice: the left needle, the timestamps in the log, the clock readout, the frequency mark and the queue action. Barlow Condensed keeps the studio's spoken-word voice for panel titles and channel names; DM Mono is the measured voice for levels, times, counts and every readout, so numbers line up like a real console. Meaning is never carried by colour alone: the status chip prints "On air" or "Off air" in words, mute buttons carry `aria-pressed`, the lamp prints its state, and empty states say what is missing. All state is page memory: the page never reaches outside its own document.

### Colour Tokens

| Token | Hex | Role |
| :--- | :--- | :--- |
| `background` | `#0b0d0c` | Studio charcoal: page ground and inset wells. |
| `surface` | `#141816` | Console plate: every panel, header and strip. |
| `border` | `#5c6f63` | Seam green-grey: panel outlines, control borders and fader tracks. |
| `text` | `#eef4ec` | Studio white: headings, values and active labels. |
| `textMuted` | `#9fb0a4` | Meter grey: metadata, counts, notes and inactive labels. |
| `accent` | `#ff4d3d` | On-air red: the lamp, status chip, cart flash, right needle and mute state. |
| `accentAlt` | `#7fd1ff` | Monitor blue: left needle, timestamps, clock accent and queue action. |
| `radius` | `4px` | Tight console corners. |
| `fontSans` | `"Barlow Condensed", "Segoe UI", sans-serif` | Spoken voice: panel titles, channel names and prose. |
| `fontMono` | `"DM Mono", Consolas, monospace` | Measured voice: levels, times, counts and readouts. |

In-page non-token colours: a deeper plate `#0f1210` for wells and strip bodies, a well `#1b211d` for fader tracks and buttons, faint border alphas for seams, red and blue alphas for live and selection fills, and a black shadow alpha for the console depth. These are local CSS details, not theme tokens.

### Type

Two families: Barlow Condensed at 400-700 carries the spoken voice - panel headings, channel names, the wordmark, the show name and body prose - while DM Mono at 400-500 carries the measured voice: the studio clock, fader readouts, VU numbers, timestamps, counts, status words and button labels. Sizes run 9-11px for tags and timestamps, 10-14px for controls and data, 16px for panel titles and 30px for the wordmark; nothing is smaller than 9px.

### Density & Materials

Enterprise density with a control room's operational discipline: a twelve-column board of instruments, strips that stay compact in a two- or three-across grid, a log that scrolls rather than grows, and a header that wraps cleanly down to 320px, where the board stacks to one column, the desk becomes a single strip column, the cart wall drops to two pads across and the caller rows collapse their action column. The materials are brushed metal plates, fader caps, VU glass, cart labels and a lamp lens. The theme's effect vector is `box { style: bevel, corner: rounded }`, `crt { scanlines: 0.15, glow: 0.3 }` and `motion { kind: pulse, intensity: 0.1 }`; the page's own cart flash, cough flash and needle transitions are disabled under `prefers-reduced-motion`.

---

## Visual & Material Translation

| Studio element | Visual attribute | UI translation |
| :--- | :--- | :--- |
| Channel strip | A vertical lane with a fader cap, a mute button and a glowing meter | The mixing desk: six strips whose meter height follows the fader and whose mute removes them from the master average. |
| Fader | A slotted track with a metal cap | The range inputs: real keyboard-operable sliders with a numeric readout. |
| VU meter | A glass face with two needles and a peak mark | The master meter: an SVG arc with L/R needles and dashed peak-hold marks. |
| Cart machine | A wall of labelled pads that flash when fired | The cart wall: eight buttons that flash and append a log entry. |
| Phone hybrid | Caller lines lit while on hold | The caller queue: hold/resume and put-through actions with an on-air highlight. |
| ON AIR light | A lamp lens over the studio door | The on-air lamp: a large toggle that changes the header status and dims the cart wall. |
| Program log | A paper rundown with the current item marked | The program clock: a vertical timeline with a NOW chip and a next-segment control. |
| Transmission log | A printer roll of timestamped lines | The log: newest-first entries with an empty state and a clear action. |

This is a design study, not a working broadcast console: the studio vocabulary is used for atmosphere, no real-world accuracy is claimed, and every caller, track, jingle and segment is fictional.

---

## Key Features & Isolated UI Components

Every major region carries an explicit hook and a matching accessible name, so the page can be parsed section by section:

1. **`CMP-01 // STUDIO_HEADER` (Studio header)**
   - The KBRD wordmark with the 88.3 FM frequency, the show name, a live studio clock updating every second and the ON AIR / OFF AIR status chip.

2. **`CMP-02 // MIXING_DESK` (Mixing desk)**
   - Six channel strips (host mic, guest mic, music, cart, phone, spare), each with a range fader, a mute toggle carrying `aria-pressed` and a level meter bar whose height follows the fader value.

3. **`CMP-03 // PLAYLIST_LOG` (Playlist log)**
   - Played tracks with times and queued tracks with their position; "Play next" promotes the first queued track to played, writes the time and logs it, and an honest empty state appears when the queue runs dry.

4. **`CMP-04 // CART_WALL` (Cart wall)**
   - Eight jingle and effect pads; firing one flashes the pad and appends a transmission-log entry, marked "(off air)" when the lamp is off.

5. **`CMP-05 // CALLER_LINES` (Caller lines)**
   - A caller queue with topics and wait times; Hold / Resume toggles a caller and "Put through" moves one caller on air, holds any previous caller and appends a log entry.

6. **`CMP-06 // MIC_PANEL` (Mic panel)**
   - A host-mic level meter that follows the host fader, a mute toggle (`aria-pressed`) that zeroes the meter and logs the change, and a cough button that flashes the panel and logs the moment.

7. **`CMP-07 // PROGRAM_CLOCK` (Program clock)**
   - The show rundown as a vertical timeline: past segments dim, the current segment carries a NOW chip, and "Next segment" advances the mark and logs the move.

8. **`CMP-08 // MASTER_METER` (Master meter)**
   - A two-needle VU (L/R) driven by the average of the unmuted faders, with dashed peak-hold marks that decay when the level falls and a numeric readout per side.

9. **`CMP-09 // TRANSMISSION_LOG` (Transmission log)**
   - A running newest-first list of events (cart fired, caller through, mic muted, program moved, lamp changed) with timestamps, a count, a clear action and an empty state.

10. **`CMP-10 // ON_AIR_LAMP` (On-air lamp)**
    - A large ON AIR / OFF AIR lamp toggle that changes the header status chip, dims the cart wall when off air and records the change in the transmission log.

---

## Reference Material

There is no reference material for this theme: it was authored from the planned concept row, with no image or media reference on disk.

---

## Files

- `index.html` — the complete single-file studio: markup, inline SVG VU face, the console CSS, the inline track, caller, cart and rundown data and the inline studio script.

---

## Notes

- All state is page memory only: no storage, no history writes and no parent-frame access, so the page is safe inside the catalogue viewer iframe.
- No audio is played: the meters, flashes and logs are simulated in page memory, and the README says so on the page itself.
- Every track, caller, cart label, segment and station detail is fictional; KBRD 88.3 FM and the show are invented.
- The master meter is honest arithmetic: each needle is the average of the unmuted faders with a small L/R spread, and the peak marks hold the maximum seen before decaying.
- The cart wall stays clickable while off air but its log entries are marked "(off air)", so the state is visible rather than silently ignored.
- The 320px layout (stacked board, single-column desk, two-across cart wall, collapsed caller actions) and keyboard semantics are implemented here.
