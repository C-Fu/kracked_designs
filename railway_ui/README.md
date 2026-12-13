# Northgate Junction

A single-page railway station operations surface: a station header with a live clock chip, weather and a service-status summary; a split-flap departure board with All / On time / Delayed / Cancelled filters and briefly flipping cells when a service changes; an inline SVG platform map of four platforms and approach tracks with clickable train blocks; a train detail panel with operator, formation, calling points, occupancy and delay reason; a ticket office that prices origin-to-destination journeys by type and class and issues a ticket; an issued stub with a reference code and a generated barcode; a disruption feed whose alerts can be acknowledged; per-platform next-service displays that mirror the board; a journey planner with a planned itinerary; and an analog station clock ticking once per second. Every control is a real HTML control with keyboard semantics; all services are fictional and all state lives in page memory.

---

## Original Prompt

> "Generate a railway station operations page as one self-contained HTML page: a split-flap departure board with live filters, an SVG platform map with train positions, a train detail panel, a ticket office with fare calculation and an issued ticket stub, a disruption feed, per-platform displays, a journey planner and a ticking station clock, on cream enamel with signal-red and railway-blue accents, with clear separation between UI components for AI reference."

> ⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.

---

## Design Language & System

The page is a station concourse notice wall: cream enamel ground with a faint ruling, warm card stock for each panel, near-square corners and a hard offset shadow so every panel reads as a bolted plate rather than an app card. Signal red marks the live and critical voice - the primary action, selected train blocks, major alerts, the second hand - while railway blue carries the operational voice: platform blocks, the station mark, info notices and the digital clock. The departure board is the visual anchor: a black split-flap field of amber mono type with hairline row rules, mirrored below by the per-platform strips. Meaning is never carried by colour alone: every status is written out, cancelled rows are struck through and labelled, alerts carry a severity word, occupancy has a percentage, and filters are `aria-pressed` buttons. All state lives in page memory: the mockup never reaches outside its own document.

### Colour Tokens

| Token | Hex | Role |
| :--- | :--- | :--- |
| `background` | `#ece8dd` | Cream enamel: page ground, input wells and the platform-edge fill. |
| `surface` | `#f8f5ec` | Card stock: every panel, the header, ticket and alert paper. |
| `border` | `#5b5546` | Ink rule: panel outlines, table rules, control borders, track lines. |
| `text` | `#1c1a14` | Station ink: headings, prose, values and the pressed filter state. |
| `textMuted` | `#4f4a3e` | Faded ink: captions, metadata, labels and secondary copy. |
| `accent` | `#9e2a2b` | Signal red: primary action, selected train, major alerts, terminus dots, the second hand. |
| `accentAlt` | `#1d4e89` | Railway blue: station mark, train blocks, info alerts, the digital clock, focus rings. |
| `radius` | `2px` | Near-square plate corners on every panel, table and control. |
| `fontSans` | `"Archivo Narrow", "Segoe UI", sans-serif` | Signage voice: station name, panel headings, prose. |
| `fontMono` | `"JetBrains Mono", Consolas, monospace` | Times, codes, board cells, fares, labels and ticket data, with tabular numerals. |

In-page non-token colours: a deeper enamel `#e2ddce` for card heads, a board black `#14120d` with board amber `#e8c56a` for the departure board and platform strips, a signal green `#2f6b3f` and signal amber `#9a6a12` for status dots and occupancy gradients, a rule alpha for hairlines and a plate-shadow alpha for the hard panel shadows. These are local CSS details, not theme tokens.

### Type

Two Google Fonts families: Archivo Narrow at 400/500/600/700 - plus an italic 400 - carries the station name, panel headings and prose; JetBrains Mono at 400/500/700 carries every time, code, board cell, fare, table figure and micro-label, with tabular numerals so the clock and board do not jitter. Sizes run 8-10px for mono labels, 11-15px for data and body, 17-26px for times and the station name and 22px for the fare amount; nothing is smaller than 8px.

### Density & Materials

Enterprise density with a station's plate discipline: a twelve-column grid of compact panels, tight board rows, and a header that wraps cleanly down to 320px. The materials are cream enamel, black split-flap board, signal-red paint, railway-blue plate, paper tickets and ink rules. The theme's effect vector is `box { style: hard, corner: sharp }` and `grain { noise: 0.04, vignette: 0.06 }` with no motion family; the in-page micro-motion (flap turns, meter easing, button states) is disabled under `prefers-reduced-motion`.

---

## Visual & Material Translation

| Station element | Visual attribute | UI translation |
| :--- | :--- | :--- |
| Station nameboard | Painted lettering on enamel | The header: the station name in condensed caps, a station mark, weather and the status chips. |
| Departure board | Amber split-flap cells on black | The departures table: time, destination, platform, status and operator, with a brief flip on changed cells and filter buttons. |
| Platform indicator | Numbered tracks with a train alongside | The platform map: four SVG platform tracks, sleepers, labelled edges and focusable train blocks that select a service. |
| Train shed card | Formation diagram and stock notes | The train detail panel: operator, line, coach blocks, occupancy meter, calling points and delay reason. |
| Ticket window | A glass grille and a fare card | The ticket office: origin/destination selects, date, single/return, standard/first, a computed fare and Issue ticket. |
| Printed ticket | Card stock, code and barcode | The ticket stub: reference code, route, type, class, fare and a generated barcode, with an empty state before issue. |
| Alterations board | Pinned notices by severity | The disruption feed: severity chips, affected lines and an acknowledge action per alert. |
| Platform displays | A small black strip per platform | Next-service strips for platforms 1-4 that mirror the board statuses. |
| Station map stand | A folded route plan | The journey planner: from/to selects and an itinerary of depart, change and arrive times. |
| Concourse clock | A white dial with bold hands | The analog SVG clock ticking each second beside the board, with a digital readout in the header. |

This is a design study, not a reproduction: the station vocabulary is used for atmosphere and no real-world accuracy is claimed - every service, fare and delay is fictional.

---

## Key Features & Isolated UI Components

Every major region carries an explicit hook and a matching accessible name, so the page can be parsed section by section:

1. **`CMP-01 // STATION_HEADER` (Station header)**
   - The station name, an inline station mark, a live digital clock chip with the date, a weather chip and a service-status summary that recounts on-time, delayed, cancelled and open alerts.

2. **`CMP-02 // DEPARTURE_BOARD` (Departure board)**
   - Split-flap style rows of time, destination, platform, status and operator where changed cells animate a brief flip; All / On time / Delayed / Cancelled filter buttons (`aria-pressed`) re-render the rows, and a simulated update changes a status every few seconds.

3. **`CMP-03 // PLATFORM_MAP` (Platform map)**
   - An inline SVG of four platform tracks with sleepers and labels; each in-service train is a focusable block (Enter or Space selects it) positioned on its platform, highlighted when selected.

4. **`CMP-04 // TRAIN_DETAIL` (Train detail)**
   - The selected service's time, destination, operator, line, platform, formation as coach blocks, an occupancy meter with its percentage, the calling points in order and the delay reason or an on-schedule note.

5. **`CMP-05 // TICKET_OFFICE` (Ticket office)**
   - Origin and destination selects, a travel date, single/return and standard/first radios, a fare computed from mileage and class, an inline note, and Issue ticket (disabled until the stations differ).

6. **`CMP-06 // TICKET_STUB` (Ticket stub)**
   - The issued ticket: reference code, route, type, class, fare paid, issuing station and a barcode generated from the code; an honest empty state before anything is issued.

7. **`CMP-07 // DISRUPTION_FEED` (Disruption feed)**
   - Alerts with a severity chip (Major / Minor / Info), affected lines and an Acknowledge action that marks the alert and updates the open count and status summary.

8. **`CMP-08 // PLATFORM_DISPLAYS` (Platform displays)**
   - Four black next-service strips (platform, time, destination, status) recomputed from the same service data as the board.

9. **`CMP-09 // JOURNEY_PLANNER` (Journey planner)**
   - From/to selects that recompute an itinerary on change: depart, change (when neither end is Northgate Junction) and arrive rows with a direct-versus-change note.

10. **`CMP-10 // STATION_CLOCK` (Station clock)**
    - An analog inline SVG clock with tick marks and hour, minute and second hands, updated once per second alongside the digital readout.

---

## Reference Material

There is no reference material for this theme: it was authored from the planned concept row, with no image or media reference on disk.

---

## Files

- `index.html` — the complete single-file station: markup, inline SVG map and clock, enamel CSS, the inline service dataset and the inline operations script.

---

## Notes

- All state is page memory only: no storage, no history writes and no parent-frame access, so the page is safe inside the catalogue viewer iframe.
- Every service, operator, delay, fare and station in the dataset is fictional; the board's periodic status change is a simulation, not a live feed.
- Fares are a simple mileage model (a base plus pence per mile, multiplied for return and first class), rounded to ten pence - a demonstration of pricing logic, not a real tariff.
- The platform map, station clock and journey planner share the same page-memory dataset; the planner's times are derived from the current clock plus a deterministic per-route offset.
- Empty states are reachable: the stub asks for a ticket, a filtered board can read "No departures match this filter.", and a platform with no expected service says so.
- The 320px layout (stacked panels, wrapping chips, scrollable board and map) and keyboard semantics are implemented here.
