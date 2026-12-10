# Nuclear Plant Control Room

A single-page, interactive nuclear reactor control room rendered as a warm beige instrument cabinet: a reactor core mimic with control-rod banks, a needle power gauge with a range selector, an annunciator lamp matrix with acknowledge, reset and lamp test, a two-step SCRAM panel, a radiation monitor with a trend sparkline, a synoptic primary-loop mimic with valve toggles, and a strip-chart recorder drawing temperature, pressure and flux on paper grid - all in graphite ink on a light cabinet face with engraved hairlines and beveled bezels.

---

## Original Prompt

> "Generate a nuclear plant control room as one self-contained HTML page: a warm beige instrument cabinet with a reactor core mimic, control rod sliders, a needle power gauge, an annunciator lamp matrix, a two-step SCRAM panel, a radiation monitor, a synoptic mimic and strip-chart trends in graphite ink, with clear separation between UI components for AI reference."

> ⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.

---

## Design Language & System

The page is a light instrument cabinet: a warm beige ground, cream bezels with engraved rules and corner screws, graphite ink and dark-green/amber instrument accents. Every region is a beveled bezel with a stencilled placard title, so the page reads as a rack of analogue panel instruments upgraded with a modern HMI layer rather than a web app. Reactor readings come from one small deterministic in-page model - rod depth feeds reactivity, power, coolant temperature and alarm thresholds - and every animated region has a reduced-motion branch. All state lives in page memory; the mockup never reaches outside its own document.

### Colour Tokens

| Token | Hex | Role |
| :--- | :--- | :--- |
| `background` | `#E8E2D2` | Cabinet face, page ground, gauge and core wells. |
| `surface` | `#F4EFE3` | Instrument bezels, lamp faces at rest, table rows, control housings. |
| `border` | `#7F735C` | Bezel edges, engraved rules, grid lines, slider tracks. |
| `text` | `#1E211D` | Graphite ink: labels, values, headings. |
| `textMuted` | `#4E5348` | Secondary labels, scale ticks, timestamps, event log. |
| `accent` | `#1F6B2E` | Safe green: normal state, selected bank, primary call-to-action, open valves. |
| `accentAlt` | `#B45309` | Caution amber: warning borders, armed state, focus ring. Never used as small text. |
| `radius` | `6px` | Instrument bezel corner rounding. |
| `fontSans` | `Archivo Narrow, "Segoe UI", sans-serif` | Placards, labels and prose. |
| `fontMono` | `"JetBrains Mono", Consolas, monospace` | All numerics, gauge captions, lamps and the chart. |

In-page non-token colours: alarm lamp face `#B91C1C` with white ink (6.4:1), caution lamp face `#D97706` with graphite ink (4.9:1), and the strip-chart paper `#EFE9DA`. The hot-spot heat ramp is drawn as outline styles plus LOW/MED/HIGH labels - never colour alone.

### Type

Archivo Narrow carries the human voice of the cabinet (placard titles, engraved labels, prose) in two weights only: 400 and 600. JetBrains Mono carries every number that can change - power, temperature, pressure, RPM, dose rate, lamp states and the event log - with tabular numerals so columns do not jitter as values update. Exactly four sizes are used: 10px engraved uppercase labels with `0.1em` letter-spacing, 12px data, 16px section placards and a 28px gauge/radiation display. Nothing is smaller than 10px.

### Density & Materials

Enterprise density: many small instruments packed into one board, separated by hairlines rather than whitespace. The materials are flat enamel: cream bezel faces, a warm beige cabinet, inset bevel shadows (light top-left, dark bottom-right), engraved text shadows and four corner screws per bezel. There are no gradients beyond the subtle cabinet lighting and no rounded cards beyond the 6px bezel radius - the effect signature is a bevel box with a fine grain.

---

## Visual & Material Translation

| Reactor control room element | Visual attribute | UI translation |
| :--- | :--- | :--- |
| Control-room mimic board | Large flat panel with labelled regions | A grid of beveled bezels whose visual order rearranges per breakpoint while the document order stays fixed. |
| Core map with fuel assemblies | Square cells, rod positions, hot spots | An 8x6 assembly grid; each cell is a button reporting local power, with rod banks marked and a hover/tap detail line. |
| Needle power gauge | Half-round dial, needle, scale | Inline SVG gauge with a 400ms needle transition and a 100%/125% range selector that redraws the ticks. |
| Rod-bank controls | Vertical sliders with withdraw/insert | Range sliders with live depth readouts, per-bank worth and a bank-C interlock that refuses an unsafe withdraw. |
| Annunciator lamp matrix | A grid of labelled lamp windows | Twelve pressable lamps with engraved names and state text, plus acknowledge, reset and a 1.5s lamp test. |
| SCRAM button | Covered two-step switch | Arm then confirm within 5 s; the result state is announced and the trip can be reset. |
| Radiation monitor | Digital counter and pen trace | A 28px dose-rate display with an area-status word and an SVG sparkline of recent samples. |
| Synoptic pipe diagram | Pipes, valves and pumps | Inline SVG loop schematic whose legs go dashed when a valve closes, with pump indicators and toggle buttons. |
| Strip-chart recorder | Paper roll with pen traces | A scrolling paper grid with three shape-coded lanes (square, circle, triangle) and pause/resume. |

This is a design study, not a reproduction: the nuclear terminology is used for atmosphere, every reading is simulated, and no real-world accuracy or operational guidance is claimed.

---

## Key Features & Isolated UI Components

Every major region carries an explicit hook and a matching accessible name, so the page can be parsed section by section:

1. **`CMP-01 // PLANT_PLACARD` (Plant placard)**
   - Full-width header with the plant name, the reactor state chip, the live power percentage and the SCRAM lamp.
   - The page's single `h1` lives here; the chip reads NORMAL, CAUTION, ALARM, ARMED or SCRAM.

2. **`CMP-02 // REACTOR_CORE_MAP` (Reactor core map)**
   - 8x6 fuel-assembly grid of focusable cells; each reports its local power share from the reactor model.
   - Hot-spot classes use outline styles plus a LOW/MED/HIGH legend; hovering, focusing or tapping a cell fills the detail line with its assembly id, local power and rod-bank depth.

3. **`CMP-03 // POWER_OUTPUT_GAUGE` (Power output gauge)**
   - Inline SVG half-round needle gauge with a 28px digital readout and a MW figure.
   - A 100%/125% range selector redraws the tick labels; the needle animates over 400ms and snaps under reduced motion.

4. **`CMP-04 // CONTROL_ROD_BANKS` (Control rod banks)**
   - Three rod banks (worth 40/35/25) with range sliders, withdraw and insert keys and live depth readouts.
   - Withdrawing bank C while bank A sits at zero depth is refused with the interlock message; inserting bank A clears it.

5. **`CMP-05 // PRIMARY_COOLANT_LOOP` (Primary coolant loop)**
   - Temperature, pressure, loop A/B flow and pump A/B status readouts fed by the model.
   - Temperature and pressure turn to their warn styling at the same thresholds that light the annunciators; a bar tracks temperature.

6. **`CMP-06 // TURBINE_GENERATOR` (Turbine generator)**
   - RPM, MW output, sync lamp and breaker state, all following reactor power.
   - The sync lamp is marked out of sync away from 3000 RPM.

7. **`CMP-07 // SCRAM_PANEL` (SCRAM panel)**
   - Two-step emergency action on its own bezel: ARM lights the button and starts a 5 s confirm window with a countdown.
   - Confirming drops all rods, forces power to zero, lights the annunciator board and sets the placard to SCRAM; the result state is a `role="alert"` and RESET TRIP restores the rods to 70%.

8. **`CMP-08 // ANNUNCIATOR_MATRIX` (Annunciator matrix)**
   - Twelve lamp tiles with engraved names and state text (NORMAL, CAUTION, ALARM, ACK, TEST), each a button with `aria-pressed`.
   - ACK ALL clears lit tiles while the event log keeps its lines; RESET relights standing alarms; LAMP TEST lights every tile for 1.5 s; the documented empty state appears when nothing is lit.

9. **`CMP-09 // RADIATION_MONITOR` (Radiation monitor)**
   - 28px dose-rate display with an area-status word (NORMAL / ELEVATED / HIGH).
   - An SVG sparkline tracks the recent sample history.

10. **`CMP-10 // SYNOPTIC_MIMIC` (Synoptic mimic)**
    - Inline SVG primary loop: core and turbine blocks, hot and cold legs, a bypass branch, three valves and two pumps.
    - Valve buttons toggle OPEN/CLOSED; closed legs turn dashed and muted and the matching pump indicator goes dark.

11. **`CMP-11 // STRIP_CHART_RECORDER` (Strip chart recorder)**
    - Scrolling paper grid with three shape-coded lanes: temperature (square), pressure (circle) and flux (triangle).
    - New rows append on a low-rate timer; PAUSE/RESUME controls the scroll and the chart starts paused under reduced motion.

---

## Reference Material

There is no reference material for this theme: it was authored from the planned concept row and the phase UI-SPEC brief, with no image or media reference on disk.

---

## Files

- `index.html` — the complete single-file reactor board: markup, instrument CSS and the inline model/rendering script.

---

## Notes

- `CONFIRM SCRAM` (after `ARM SCRAM`) is the single primary call-to-action; every other control is a secondary instrument control.
- The reactor model is simulated and deterministic: rod depth feeds a capped power figure, and the page states that it is fiction with no operational guidance.
- The empty state is reachable: acknowledge every lit annunciator and `NO ACTIVE ANNUNCIATORS` appears with its body copy.
- The strip chart starts paused under `prefers-reduced-motion` (a RESUME control remains) and the gauge needle snaps instead of easing.
- All state is page memory only: no storage, no history writes and no parent-frame access, so the page is safe inside the catalogue viewer iframe.
