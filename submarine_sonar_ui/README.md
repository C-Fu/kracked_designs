# Submarine Sonar Console

A single-page, interactive submarine sonar room console: a phosphor-green bearing scope with a rotating sweep, a scrolling time-versus-bearing waterfall, an amber contact track table, a narrowband analyzer, an annunciator lamp bank, a fictional fire-control panel and a manual station console, all on a near-black void with a CRT scanline overlay.

---

## Original Prompt

> "Generate a submarine sonar room console as one self-contained HTML page: a phosphor-green bearing scope and scrolling waterfall, an amber contact track table, annunciator lamps and a fictional fire-control panel on a near-black void, with clear separation between UI components for AI reference."

> ⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.

---

## Design Language & System

The page is a dark instrument room: a near-black void ground, hairline phosphor-green rules, monospaced numerals and amber warnings, with a faint CRT scanline and vignette layer over everything. Every region is a bordered bezel with a small stencilled tag naming the instrument, so the page reads like a rack of naval display panels rather than a web app. All state lives in page memory; the mockup never reaches outside its own document.

### Colour Tokens

| Token | Hex | Role |
| :--- | :--- | :--- |
| `background` | `#050708` | Void ground, scope and waterfall wells, page background. |
| `surface` | `#0E1A16` | Instrument bezels, panel fills, table rows, control housings. |
| `border` | `#46806A` | Panel outlines, table rules, scope rings and control borders. |
| `text` | `#E6FFF2` | Primary readouts, labels and headings. |
| `textMuted` | `#8FB3A3` | Secondary labels, axis ticks, timestamps and captions. |
| `accent` | `#35FF9E` | Sweep line, live values, selected contact, primary call-to-action. |
| `accentAlt` | `#FFB000` | Warnings, the bearing readout, focus rings, armed states. |
| `radius` | `2px` | Instrument bezel corner rounding. |
| `fontSans` | `Rajdhani, "Segoe UI", sans-serif` | Labels, headings and prose. |
| `fontMono` | `"Share Tech Mono", Consolas, monospace` | All numeric data, tables and the event log. |

In-page alert red (`#FF5A5A`) marks critical status only and is not a theme token.

### Type

Rajdhani carries the human voice of the interface (panel titles, labels, the single page heading) in two weights only: 400 and 700. Share Tech Mono carries every number that can change - bearings, ranges, depths, table cells, lamp states and the event log - with tabular numerals so columns do not jitter as values update. Labels are uppercase with `0.08em` letter-spacing; the smallest type on the page is 10px and nothing goes below it.

### Density & Materials

Enterprise density: many small instruments packed into one screen, separated by hairlines rather than whitespace. The materials are flat phosphor-on-black glass: no gradients beyond faint radial scope glow, no rounded cards, no shadows except the soft glow of lit lamps and the sweep wedge. The CRT scanline overlay and corner vignette are pointer-transparent fixed layers, so they read as glass over the instruments without blocking any control.

---

## Visual & Material Translation

| Naval sonar display element | Visual attribute | UI translation |
| :--- | :--- | :--- |
| Plan-position bearing scope | Polar rose, range rings, rotating sweep | Inline SVG scope: range-ring labels that rescale with the selected range, a reduced-motion-aware sweep, focusable contact markers. |
| Waterfall / gram display | Bearing across, time down, intensity by brightness | Canvas waterfall that scrolls one row at a time; clicking it pins a new contact to the track table. |
| Contact classification board | Track id, bearing, range, speed, class, confidence | Selectable table rows with status badges and an inline drop-track confirmation. |
| Annunciator lamp matrix | Amber lamp cells with engraved captions | Three pressable lamps with accessible names and `aria-pressed`, plus a single acknowledge control. |
| Fire-control panel | Two-step mechanical arming | Arm/confirm two-step control, explicitly labelled fictional and simulated. |
| Boat's control console | Key bank, rotary selector, intercom | Manual station keys, a channel selector and an intercom toggle feeding one live readout. |
| Narrowband analyzer | Spectrum bars with peaks and a cursor | Clickable spectrum with peak markers and a movable frequency cursor readout. |
| Vessel status strip | Depth, heading, speed, trim, clock | Telemetry header that wraps to two rows on narrow screens. |

This is a design study, not a reproduction: the naval terminology is used for atmosphere and no real-world accuracy is claimed.

---

## Key Features & Isolated UI Components

Every major region carries an explicit hook and a matching accessible name, so the page can be parsed section by section:

1. **`CMP-01 // VESSEL_TELEMETRY` (Vessel telemetry)**
   - Header strip with depth, heading, speed, trim, a UTC clock and own-ship status.
   - Wraps to two rows at narrow widths; the page's single `h1` lives here.

2. **`CMP-02 // ACTIVE_PASSIVE_MODE` (Active passive mode)**
   - Passive/active mode switch, a 2/4/8/16 km range selector and the ping control.
   - Ping enters a four-second cooldown with a countdown label; the row scrolls rather than wrapping at 320px.

3. **`CMP-03 // BEARING_SCOPE` (Bearing scope)**
   - SVG polar scope with range rings, cardinal ticks, a rotating sweep wedge and contact markers.
   - Markers are keyboard-focusable buttons: selecting one scrolls its table row into view.

4. **`CMP-04 // SONAR_WATERFALL` (Sonar waterfall)**
   - Canvas time-versus-bearing history with an intensity legend and the active range label.
   - Clicking the canvas creates a contact from the bearing/range under the pointer.

5. **`CMP-05 // CONTACT_TRACK_TABLE` (Contact track table)**
   - Selectable rows with id, bearing, range, speed, class, confidence and status.
   - The selected row exposes the two-step drop-track action; dropping the last track shows the documented empty state.

6. **`CMP-06 // NARROWBAND_ANALYZER` (Narrowband analyzer)**
   - Forty-eight spectrum bars with amber peak markers.
   - Clicking the spectrum moves the frequency cursor and updates the hertz readout.

7. **`CMP-07 // ALERT_ANNUNCIATOR` (Alert annunciator)**
   - Three lamps (contact, inbound, cavitation) that toggle individually.
   - Acknowledge clears every lit lamp while the event log keeps its entries.

8. **`CMP-08 // FIRE_CONTROL_PANEL` (Fire control panel)**
   - Tube status, target assignment and a solution readout.
   - Two-step arm/confirm interaction, clearly labelled fictional and simulated.

9. **`CMP-09 // STATION_CONTROL_CONSOLE` (Station control console)**
   - Gain keys, towed-array, classify, comms and hold keys, a channel selector and an intercom toggle.
   - Every control feeds one live station readout; hold pauses the sweep.

---

## Reference Material

There is no reference material for this theme: it was authored from the planned concept row and the phase UI-SPEC brief, with no image or media reference on disk.

---

## Files

- `index.html` — the complete single-file sonar console: markup, instrument CSS and the inline state/rendering script.

---

## Notes

- `TRANSMIT PING` is the single primary call-to-action; every other control is a secondary instrument control.
- The fire-control panel is fictional and simulated - it demonstrates a two-step confirmation pattern and has no real-world function.
- The empty state is reachable: drop every track in the contact table and `NO CONTACTS ON SCOPE` appears with its body copy.
- The sweep pauses when the document is hidden, under `prefers-reduced-motion` (a static sweep line remains) and when the station hold key is engaged.
- All state is page memory only: no storage, no history writes and no parent-frame access, so the page is safe inside the catalogue viewer iframe.
