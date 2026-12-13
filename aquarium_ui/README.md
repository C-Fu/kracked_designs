# Tidal Room

A single-page aquarium husbandry dashboard across three tanks: a tank selector whose choice re-renders every panel from that tank's inline data; a tank header with the current tank, a temperature chip and a health chip derived from the readings; a livestock grid of species cards that opens a species sheet with origin, size, diet, temperament and care level; water-chemistry gauges for pH, ammonia, nitrite, nitrate, salinity and temperature, each with a marked safe band and a pass or watch label; a feeding schedule with checkboxes, a fed/total progress ring and an honest all-fed state; a feeding countdown with start, pause, reset and a visible due-now state; a maintenance log with dated entries plus a form that appends new ones; a plant list with light need and growth notes; and an alert panel of parameter-derived warnings that can be dismissed and that recomputes on every tank switch. Every control is a real HTML control with keyboard semantics; this is a simulated planner with no sensors or backend, and all state lives in page memory.

---

## Original Prompt

> "Generate an aquarium husbandry app as one self-contained HTML page: a tank selector, a livestock grid with species cards, water-chemistry gauges with safe bands, a feeding schedule with a countdown timer, a maintenance log, a plant list and an alert panel, on deep-reef teal with fish-orange and aqua accents, with clear separation between UI components for AI reference."

> ⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.

---

## Design Language & System

The page is a dimly lit reef room: a deep-reef teal ground with faint caustic rings and a soft aqua glow from the top, panel surfaces one step lighter like illuminated glass, rounded corners, and hairline rules in desaturated teal. Aqua is the measured voice - chemistry values, plant light needs, the countdown, healthy dots - while fish-orange carries the selected state, the temperature and anything that wants attention. Nothing relies on colour alone: gauges print their numeric reading plus an OK or Watch word, care levels are written out beside their dots, feeds are struck through when checked, the timer writes "Due now" and the alert panel names the parameter and the direction it left its band. All state is page memory: the page never reaches outside its own document.

### Colour Tokens

| Token | Hex | Role |
| :--- | :--- | :--- |
| `background` | `#04121a` | Deep-reef water: page ground and input wells. |
| `surface` | `#0a2230` | Lit glass: every panel, header and card face. |
| `border` | `#3f7d92` | Desaturated teal rule: panel outlines, control borders, gauge tracks. |
| `text` | `#e6f7f5` | Foam white: headings, prose and values. |
| `textMuted` | `#8fb8b5` | Drifting silt: captions, metadata, labels and secondary copy. |
| `accent` | `#ffb454` | Fish orange: selected tank, temperature, primary action, warnings. |
| `accentAlt` | `#7ce8d5` | Aqua: chemistry readings, focus rings, plant light, the timer. |
| `radius` | `12px` | Soft glass corners on every panel and control. |
| `fontSans` | `"Nunito Sans", system-ui, sans-serif` | Rounded UI voice: names, prose, headings. |
| `fontMono` | `"IBM Plex Mono", Consolas, monospace` | Parameter values, times, labels and micro-copy. |

In-page non-token colours: a deeper abyss `#021018` for wells and inset tracks, a panel-deep `#061a25` for chips, soft coral and aqua alphas for selected and safe states, a caustic alpha for the background rings, a state green `#7ce8d5`, warn amber `#ffb454` and care coral `#ff8f7a` for the three health tones, plus rule and shadow alphas. These are local CSS details, not theme tokens.

### Type

Two Google Fonts families: Nunito Sans at 300-800 plus an italic 400 for the UI voice - headings, names, prose and buttons - and IBM Plex Mono at 400-600 for every measured value, time, parameter label, tank meta and micro-label. Sizes run 8-10px for mono labels, 11-15px for data and body, 17-24px for the brand and species name and 40px for the countdown; nothing is smaller than 8px.

### Density & Materials

Consumer density with a hobbyist's bench discipline: a twelve-column grid of compact panels, tight gauge rows and a header that wraps cleanly down to 320px, where every panel stacks full width. The materials are aquarium glass, lit water, test-kit colour charts, a feeding chart and a maintenance notebook. The theme's effect vector is `crt { glow: 0.4, bloom: 0.1, curvature: 0.15 }`, `grain { noise: 0.03, vignette: 0.12 }` and `motion { kind: roll, intensity: 0.12 }`; the in-page micro-motion (ring easing, timer bar, button states) is disabled under `prefers-reduced-motion`.

---

## Visual & Material Translation

| Aquarium element | Visual attribute | UI translation |
| :--- | :--- | :--- |
| Tank card at the shop | A labelled glass box with its volume | The tank selector: three selectable cards with name, litres, animal count, temperature and health flag. |
| Test-kit colour chart | A row of swatches with safe ranges printed | The chemistry gauges: each parameter as a track with a shaded safe band, a reading marker and an OK or Watch label. |
| Feeding chart | Times and portions ticked off | The feeding schedule: timed feeds with checkboxes, a progress ring and an all-fed note. |
| Kitchen timer | A dial and a countdown | The feeding timer: a large countdown, a progress bar, start/pause/reset and a due-now state. |
| Species care sheet | A printed card in a binder | The species card: latin name, origin, size, diet, temperament and care level for the selected animal. |
| Maintenance notebook | Dated handwritten entries | The maintenance log: dated entries with type and note, a delete action and a form that appends new entries. |
| Plant label | A plastic tag with light needs | The plant list: each plant with its light need and a growth note. |
| Controller alarm | A blinking panel with a cause | The alert panel: parameter-derived warnings with a severity word, a dismiss action and an all-clear state. |

This is a design study, not a reproduction: no real-world accuracy is claimed and every reading, species note and maintenance entry is fictional.

---

## Key Features & Isolated UI Components

Every major region carries an explicit hook and a matching accessible name, so the page can be parsed section by section:

1. **`CMP-01 // TANK_HEADER` (Tank header)**
   - The brand mark and name, the current tank chip, a temperature chip and a tank-health chip whose tone (stable, watch, care) is derived from the chemistry alerts.

2. **`CMP-02 // TANK_SELECTOR` (Tank selector)**
   - Three tank cards (Reef 120L, Planted 60L, Quarantine 20L) as `aria-pressed` buttons; switching tank re-renders the header, livestock, chemistry, feeds, timer labels, species selection, maintenance, plants and alerts from that tank's inline data.

3. **`CMP-03 // LIVESTOCK_GRID` (Livestock grid)**
   - Animal cards with species name, a count and a care dot with its written care level; clicking a card selects it and fills the species card.

4. **`CMP-04 // WATER_CHEMISTRY` (Water chemistry)**
   - Six gauges - pH, ammonia, nitrite, nitrate, salinity and temperature - each a `role="meter"` track with a shaded safe band, a reading marker, the numeric value and an OK or Watch state, with a count of parameters out of band.

5. **`CMP-05 // FEEDING_SCHEDULE` (Feeding schedule)**
   - Today's feeds with real checkboxes, a fed/total progress ring that updates on each check, and an all-fed message when every feed is done.

6. **`CMP-06 // FEEDING_TIMER` (Feeding timer)**
   - A countdown to the next feed with start, pause, reset and a feed-now action; at zero the display turns to "Due now" and the feed-now button marks the next feed done and resets the timer.

7. **`CMP-07 // SPECIES_CARD` (Species card)**
   - The selected species' latin name, origin, size, diet, temperament and care level plus a keeper note.

8. **`CMP-08 // MAINTENANCE_LOG` (Maintenance log)**
   - Dated entries with type and note, a per-entry delete, a clear-log action, an empty state when cleared, and a form (date, type, note) that appends a new entry.

9. **`CMP-09 // PLANT_LIST` (Plant list)**
   - Plants with their light need and a growth note, per tank.

10. **`CMP-10 // ALERT_PANEL` (Alert panel)**
    - Parameter-derived warnings (for example nitrate above its safe band) with a severity word and a dismiss action; the list recomputes on every tank switch and shows an all-clear state when nothing is open.

---

## Reference Material

There is no reference material for this theme: it was authored from the planned concept row, with no image or media reference on disk.

---

## Files

- `index.html` — the complete single-file aquarium: markup, inline SVG brand mark and feeding ring, the reef CSS, the inline tank dataset and the inline husbandry script.

---

## Notes

- All state is page memory only: no storage, no history writes and no parent-frame access, so the page is safe inside the catalogue viewer iframe.
- Every reading, species fact, feed and maintenance entry is fictional; the gauges are a simulated test kit, not a sensor feed.
- The feeding countdown is a short simulated window (90 seconds) for the next feed, not wall-clock scheduling; it marks the next feed done and resets when it reaches zero.
- The safe bands are illustrative hobbyist ranges, not veterinary advice.
- Empty states are reachable: the maintenance log says so after clearing, and the alert panel shows an all-clear state when every warning is dismissed or in band.
- The 320px layout (stacked panels, single-column tank cards, compact log rows) and keyboard semantics are implemented here.
