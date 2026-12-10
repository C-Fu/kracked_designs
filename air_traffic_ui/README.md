# En-Route ATC Radar Scope

A single-page, interactive en-route air traffic control workstation: a phosphor-green radar scope with aircraft targets and leader lines, a stack of paper flight strips, an amber conflict alert panel, a data-block detail card, a VHF comms panel, departure and arrival lists, a weather overlay toggle, a ticking Zulu clock and a clearance command line. The whole console is one self-contained HTML file on a near-black scope ground with a faint CRT scanline layer.

---

## Original Prompt

> "Generate an en-route air traffic control radar scope as one self-contained HTML page: a phosphor-green sweeping scope with aircraft targets and leader lines, paper flight strips, an amber conflict alert panel, departure and arrival lists, a weather overlay toggle and a Zulu clock, with clear separation between UI components for AI reference."

> ⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.

---

## Design Language & System

The page is a dark controller workstation: a near-black scope ground, hairline phosphor-green rules, monospaced data, warm paper strips as the one light material and amber reserved for conflict, armed and focus states. Every region is a bordered bezel with a small stencilled tag naming the instrument, so the page reads as a rack of ATC displays rather than a web app. All state lives in page memory; the mockup never reaches outside its own document.

### Colour Tokens

| Token | Hex | Role |
| :--- | :--- | :--- |
| `background` | `#04090B` | Scope ground, wells and the page background. |
| `surface` | `#0A1A14` | Console bezels, strip bay, panel fills and table rows. |
| `border` | `#2E6B52` | Panel outlines, scope rings, table rules, input borders. |
| `text` | `#E6FFF2` | Data blocks, headings and primary labels. |
| `textMuted` | `#8FB3A3` | Axis ticks, timestamps, captions and secondary labels. |
| `accent` | `#59FFA0` | Target glyphs, sweep, selected strip edge and live values. |
| `accentAlt` | `#FFC24B` | Conflict warning, armed TX state and the focus ring. |
| `radius` | `2px` | Instrument bezel corner rounding. |
| `fontSans` | `Inter, "Segoe UI", sans-serif` | Labels, strips, prose and the sector bar. |
| `fontMono` | `"Share Tech Mono", Consolas, monospace` | Scope tags, tables, clock and all numeric data. |

In-page non-token colours: paper strip `#E8E4D8` with ink `#1B1B16` (13.9:1), and conflict red `#FF6B6B` on `background` (7.0:1). Neither is a theme token; both are documented here because they carry meaning on the page.

### Type

Inter carries the human voice of the interface (the single page heading, prose, strip titles) in two weights only: 400 and 600. Share Tech Mono carries every number that can change - clock, altitudes, speeds, headings, squawks, table cells - with tabular numerals so columns do not jitter as values update. Exactly four sizes ship: 10px micro-labels (uppercase, `0.08em` tracking), 12px data and table text, 16px strip titles and the 28px Zulu clock. Nothing renders below 10px.

### Density & Materials

Enterprise density: many small instruments packed into one screen and separated by hairlines rather than whitespace. Materials are flat phosphor-on-glass: no gradients beyond a faint radial scope glow, no rounded cards and no drop shadows except the glow of live targets, the sweep wedge and the paper strips' implicit ink-on-stock contrast. The CRT scanline layer is pointer-transparent, so it reads as glass over the instruments without blocking any control.

---

## Visual & Material Translation

| ATC display element | Visual attribute | UI translation |
| :--- | :--- | :--- |
| Plan-position radar scope | Polar rose, range rings, sweeping wedge | Inline SVG scope with four range rings (labels reduce to two at narrow widths), a rotating sweep, a static bearing line under reduced motion and focusable target buttons positioned over the well. |
| Aircraft data block | Callsign, altitude, speed beside a leader line | Target buttons carry a leader line and a compact callsign / flight-level / speed block; the block flips to the left half of the scope near the right edge. |
| Flight progress strips | Paper stock, typed fields, bay columns | Paper-toned strip cards grouped into arrival and overflight bays, each a pressable button with `aria-pressed`; the selected strip is edged in phosphor. |
| Conflict alert | Amber warning, separation readout, resolution action | An `aria-live` panel that lists the predicted pair with a separation figure, enables the single primary action and logs each event line. |
| VHF radio panel | Frequency keys, transmit state | Frequency buttons with pressed state, a TX toggle and the selected track's squawk readout. |
| Departure / arrival boards | Queued rows with status | Two tables whose callsign cells are buttons that select the matching track; the first column is sticky on horizontal scroll. |
| Weather overlay | Hatched precipitation cells | A toggle in the scope header that shows and hides an SVG weather group. |
| Zulu clock | UTC wall clock | A ticking monospaced clock, hidden from assistive tech, with a static UTC date line beside it. |
| Clearance line | Read-back shorthand | A command input parsing `AA123 FL350` into a strip altitude update with an OK echo, and the documented error copy otherwise. |

This is a design study, not a reproduction: the ATC terminology is used for atmosphere, the traffic and separation figures are simulated, and no real-world accuracy or operational use is claimed.

---

## Key Features & Isolated UI Components

Every major region carries an explicit hook and a matching accessible name, so the page can be parsed section by section:

1. **`CMP-01 // SECTOR_INFO_BAR` (Sector info bar)**
   - Full-width header strip: the ticking Zulu clock and static date line, sector id and the traffic / runway / flight-level chips.

2. **`CMP-02 // RADAR_SCOPE` (Radar scope)**
   - SVG scope well with range rings, sector boundary, waypoints, a coastline hint, a rotating sweep and focusable target buttons with leader lines and data blocks.
   - Targets and strips share one selection; the sweep and drift pause when the document is hidden or motion is reduced.

3. **`CMP-03 // DATA_BLOCK_TAGS` (Data block tags)**
   - Detail card for the selected track: callsign, type, altitude, ground speed, heading and squawk.

4. **`CMP-04 // FLIGHT_STRIP_BAY` (Flight strip bay)**
   - Paper strip cards in arrival and overflight bays, each selectable with `aria-pressed`; a two-step drop-track control with inline confirmation sits below the bay.

5. **`CMP-05 // CONFLICT_ALERT_PANEL` (Conflict alert panel)**
   - Predicted pair with a computed separation readout, the single primary `RESOLVE CONFLICT` action and a running event log.

6. **`CMP-06 // FREQUENCY_PANEL` (Frequency panel)**
   - VHF frequency keys with pressed state, a transmit toggle and the selected track's squawk.

7. **`CMP-07 // DEPARTURE_ARRIVAL_LISTS` (Departure arrival lists)**
   - Departures and arrivals tables; a callsign button links the row back to its strip and scope target.

8. **`CMP-08 // WEATHER_OVERLAY_TOGGLE` (Weather overlay toggle)**
   - Scope-header toggle that shows and hides the hatched weather cells.

9. **`CMP-09 // COMMAND_INPUT` (Command input)**
   - Clearance command line (`AA123 FL350`) with an OK / error echo, a labelled input and `aria-describedby` feedback text.

---

## Reference Material

There is no reference material for this theme: it was authored from the planned concept row and the phase UI-SPEC brief, with no image or media reference on disk.

---

## Files

- `index.html` — the complete single-file ATC scope console: markup, instrument CSS and the inline traffic / conflict / clearance script.

---

## Notes

- `RESOLVE CONFLICT` is the single primary call-to-action; every other control is a secondary instrument control.
- The traffic model is simulated and deterministic - a design study with no operational ATC claim.
- The empty state is reachable: drop every track and `NO TRAFFIC IN SECTOR` appears with its body copy.
- The sweep and target drift pause when the document is hidden, under `prefers-reduced-motion` (a static bearing line remains) and after a conflict has been latched.
- All state is page memory only: no storage, no history writes and no parent-frame access, so the page is safe inside the catalogue viewer iframe.
