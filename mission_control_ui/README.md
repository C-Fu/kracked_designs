# Mission Control Room

A single-page, interactive NASA-style flight control room: a mission phase banner, a Teko mission clock with MET, T-minus, GMT and a next-event countdown on a hold/resume two-step, a front-screen ground track with a travelling vehicle marker and comm stations, telemetry tiles with a fuel caution, a GO/NO-GO poll state machine across six controllers, a caution and warning annunciator bank with acknowledge, voice loop keys with a push-to-talk toggle, a paged procedure checklist, a live event log and a flight controller position map, all drawn on graph paper with a warm paper plot strip and a CRT glass overlay.

---

## Original Prompt

> "Generate a 1960s NASA mission control room as one self-contained HTML page: a front-screen ground track, a mission clock with MET and T-minus, a GO/NO-GO poll table, telemetry tiles, a caution and warning annunciator block, voice loop keys, a procedure checklist and an event log on graph paper, with clear separation between UI components for AI reference."

> ⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.

---

## Design Language & System

The page is a flight control room floor: a graph-paper ground under every panel, instrument bezels squared off at a hard zero radius, blue live values against warm paper notes and red-orange cautions, and a thin CRT scanline and vignette glass over the whole room. Each major region is a bordered console with a stencilled title and a matching accessible name, so the page reads as one room assembled from ten separable stations rather than a web app. All state lives in page memory; the mockup never reaches outside its own document.

### Colour Tokens

| Token | Hex | Role |
| :--- | :--- | :--- |
| `background` | `#0A0E14` | Room ground, graph-paper base, map well, readout wells. |
| `surface` | `#1B2733` | Console panels, poll rows, log rows, block housing. |
| `border` | `#4A6B82` | Panel rules, graph-paper heavy lines, table rules, bezel edges. |
| `text` | `#EAF2F8` | Values, headings, log text, poll names. |
| `textMuted` | `#9FB3C4` | Secondary labels, timestamps, axis text, station captions. |
| `accent` | `#4FC3F7` | Live values, selected poll state, ground-track path and marker, primary call-to-action. |
| `accentAlt` | `#FF5A36` | NO-GO and caution red, focus rings, armed states, the master alarm lens. |
| `radius` | `0` | Sharp graph-paper corners everywhere. |
| `fontSans` | `Space Grotesk, "Segoe UI", sans-serif` | Labels, headings, prose. |
| `fontMono` | `"Chivo Mono", Consolas, monospace` | Tables, telemetry, poll keys, log text. |

In-page non-token colours (documented, never theme tokens): warm paper plot strip `#E8E2CE` with pencil ink `#26221A` (11.6:1), GO green `#5CE08A`, and the graph-paper line `rgba(120, 150, 175, 0.10)`. The Teko display face is used for clock digits only.

### Type

Space Grotesk carries the human voice of the interface (headings, labels, prose) in two weights only: 400 and 600. Chivo Mono carries every table, telemetry value, poll key and log line in 400 and 600 with tabular numerals so columns do not jitter; Teko carries the clock digits in 400 and 700. Exactly four sizes ship: a 10px uppercase micro-label with `0.08em` letter-spacing, 12px data, 16px panel titles and status values, and a 48px clock display that scales to 28px below 640px. Line heights are 1.1 for the clock, 1.3 for tables and 1.5 for prose. Nothing goes below 10px.

### Density & Materials

Enterprise density: ten instruments packed into one room, separated by hairlines and 8-12px gutters rather than whitespace. The materials are flat instrument glass and paper: matte navy panels, one-pixel blue-grey rules, a warm manila plot strip for the next-event note, a faint blue glow only on live clock digits, and a pointer-transparent scanline and vignette layer that reads as the room glass without blocking a single control. The graph-paper grid is painted on the room ground itself, so panels sit on the paper like instrument housings.

---

## Visual & Material Translation

| Flight control room element | Visual attribute | UI translation |
| :--- | :--- | :--- |
| Front-screen world map | Simplified continents on a graticule with a sinusoidal ground track | Inline SVG projection with a pattern-drawn graticule, an orbit path and a dash-offset marker that travels the path. |
| Mission elapsed-time clock | Large segmented digits beside a T-minus countdown | Teko display digits updated by one 1-second interval that touches text nodes only, with a two-step hold and a resume. |
| Go/no-go board | Rows of controller positions with colored voice states | One button group per controller; each position sets GO, HOLD or NO-GO and the tally and banner recompute. |
| Telemetry wall | Small labeled instrument tiles with live numbers | Five tiles including a fuel meter that turns caution below 25% and lights the fuel annunciator. |
| Caution and warning panel | A master alarm lens over a bank of engraved annunciators | Blinking master alarm lens that reflects any unacked lamp, six annunciator cells and one acknowledge. |
| Voice loop keys | Talk/listen selector keys for each communications loop | Single-select loop keys with a push-to-talk toggle, mirrored by the controller map seats. |
| Procedure checklist | A clipped page of sequential steps | Ordered-list steps with done/current/future states, two pages of four, and advance/back controls. |
| Event log | A paper roll of timestamped loop entries | An empty-state-first log list that accumulates poll, acknowledge, checklist and clock entries. |

This is a design study, not a reproduction: the spaceflight terminology is used for atmosphere and no real-world accuracy is claimed. All mission data is simulated.

---

## Key Features & Isolated UI Components

Every major region carries an explicit hook and a matching accessible name, so the page can be parsed section by section:

1. **`CMP-01 // MISSION_PHASE_BANNER` (Mission phase banner)**
   - Full-width status banner with the page heading, the master flight status (GO FOR LAUNCH or HOLD), the phase chip (PRE-LAUNCH, HOLD or ASCENT) and the mission identity; it is a polite live region.

2. **`CMP-02 // MISSION_CLOCK` (Mission clock)**
   - MET, T-minus, GMT and a paper next-event countdown in Teko digits; HOLD COUNT opens the two-step confirmation and RESUME COUNT restarts the count.

3. **`CMP-03 // GROUND_TRACK_DISPLAY` (Ground track display)**
   - Inline SVG world map with a graticule, simplified landmasses, four comm stations and a sinusoidal orbit path whose marker advances by stroke-dashoffset; station labels hide below 480px while the dots remain.

4. **`CMP-04 // TELEMETRY_STRIP` (Telemetry strip)**
   - Five instrument tiles (velocity, altitude, fuel, thrust, delta-v) that scroll horizontally on narrow screens; fuel below 25% flips its tile to caution styling and lights the FUEL LOW lamp.

5. **`CMP-05 // GO_NO_GO_POLL` (Go no-go poll)**
   - Six controller rows (FD, CAPCOM, FDO, EECOM, GUIDO, SURGEON), each a labelled group of GO/HOLD/NO-GO buttons with `aria-pressed`; the tally recomputes, the banner follows, and the status line names the offending position.

6. **`CMP-06 // CAUTION_WARNING_PANEL` (Caution warning panel)**
   - A master alarm lens with `role="alert"`, six annunciator cells and ACKNOWLEDGE, which clears lit lamps while the event log keeps its entries.

7. **`CMP-07 // VOICE_LOOP_PANEL` (Voice loop panel)**
   - Six single-select voice loops plus a push-to-talk TX toggle; the selected loop is reflected in the readout and on the controller map.

8. **`CMP-08 // PROCEDURE_CHECKLIST` (Procedure checklist)**
   - An ordered list of eight steps across two pages with done/current/future states, `aria-current="step"` and advance/back controls; below 640px only the current step is shown beside the step counter.

9. **`CMP-09 // EVENT_LOG` (Event log)**
   - A `role="log"` list that starts with the documented `NO EVENT LOG ENTRIES` empty state and then accumulates timestamped, severity-tagged entries from poll changes, acknowledgements, checklist moves and clock holds.

10. **`CMP-10 // FLIGHT_CONTROLLER_MAP` (Flight controller map)**
    - Eight console seats with role, operator and loop state; the seat for the selected voice loop is highlighted and shows TX when transmitting.

---

## Reference Material

There is no reference material for this theme: it was authored from the planned concept row and the phase UI-SPEC brief, with no image or media reference on disk.

---

## Files

- `index.html` — the complete single-file mission control room: markup, instrument CSS and the inline state/rendering script.

---

## Notes

- `RESUME COUNT` is the single primary call-to-action; every other control is a secondary instrument control.
- All mission data is simulated and deterministic: the ground track, telemetry, poll and clock are fiction for demonstration, and the page is a design study with no real mission claim.
- The empty state is reachable: the event log opens with `NO EVENT LOG ENTRIES` and its body copy until the first poll, acknowledge, checklist or clock action.
- The clock keeps ticking under `prefers-reduced-motion` because it is information; the ground-track marker and the master alarm blink both stop (the marker stays put and the lens stays steady but lit).
- All state is page memory only: no storage, no history writes and no parent-frame access, so the page is safe inside the catalogue viewer iframe.
