# Meridian Hill Observatory

A single-page astronomy observatory control room: a station header with a ticking local-sidereal clock, cloud cover and dome state; a clickable sky chart with constellation lines and named target stars; a target card; a telescope panel with Alt/Az readouts, N/S/E/W slew buttons, a tracking toggle, a focus slider and a Park control; a six-position filter wheel; an exposure planner with a live queue and progress bar; four instrument telemetry gauges; an observation log fed by completed frames; a moon-phase readout; and an almanac with tonight's computed dark window. Every control is a real HTML control with keyboard semantics; the instrument is simulated with no backend.

---

## Original Prompt

> "Generate an observatory control room as one self-contained HTML page: a clickable sky chart with constellation lines, a telescope slew and tracking panel, a filter wheel, an exposure planner with a live queue, sensor telemetry gauges, a moon-phase readout, an observation log and an almanac, on a midnight-blue instrument surface with amber and star-blue accents, with clear separation between UI components for AI reference."

> ⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.

---

## Design Language & System

The page is one midnight-blue instrument console: a near-black void ground, slate-blue panel borders, and dense mono micro-labels around amber readouts and star-blue values. Every region is a bordered panel with a compact uppercase header, so the console reads like a rack of labelled instruments rather than an app. Amber is the active/selected voice (selected star, mounted filter, running queue, dark-window accent); star-blue is the informational voice (pointing values, constellation lines, focus ring). Meaning is never carried by colour alone: the filter carries `aria-pressed`, tracking carries `aria-pressed` plus a written tag, gauge status is a word, and the queue items carry written states. A faint scanline overlay and a radial sky glow supply atmosphere without touching text contrast. All state lives in page memory: the mockup never reaches outside its own document.

### Colour Tokens

| Token | Hex | Role |
| :--- | :--- | :--- |
| `background` | `#050810` | Midnight void: page ground, input wells, table head, gauge faces. |
| `surface` | `#0d1420` | Instrument panels: every console region, header and footer. |
| `border` | `#5c7595` | Slate instrument rules: panel outlines, control borders, gauge tracks. |
| `text` | `#e8eef7` | Starlight ink: headings, values, active states. |
| `textMuted` | `#93a4bb` | Haze: labels, captions, secondary copy, inactive controls. |
| `accent` | `#ffb454` | Amber: selected star, active filter/toggle, integration total, running queue, dark-window frame. |
| `accentAlt` | `#7dd3fc` | Star blue: pointing readouts, constellation lines, focus ring, hover. |
| `radius` | `2px` | Crisp instrument corners on every panel and control. |
| `fontSans` | `"Space Grotesk", "Segoe UI", sans-serif` | UI voice: headings, prose, target name. |
| `fontMono` | `"IBM Plex Mono", Consolas, monospace` | Coordinates, readouts, labels, tables and every numeric value. |

In-page non-token colours: `--sky-line` (a translucent star-blue for constellation polylines), `--star-dim` (dim background stars), `--ok` green `#6ee7a8`, `--warn` amber-yellow `#ffd166`, `--danger` red `#ff6b6b` for gauge and queue states, and a 2.8% scanline alpha. These are local CSS details, not theme tokens.

### Type

Two Google Fonts families: Space Grotesk at 400/500/600 carries the station name, the target name and prose; IBM Plex Mono at 400/500 carries every coordinate, readout, label, table cell, clock digit and status word, with tabular numerals so the sidereal clock and Alt/Az values do not jitter. The scale is small and instrument-like: 10-11px mono micro-labels, 13-15px values, 20px clock, 26px target name; nothing is smaller than 9px.

### Density & Materials

Enterprise density: tight panels, one concern per region, and a twelve-column console grid that fills a 1320px rack on desktop and stacks cleanly to 320px. The materials are midnight-blue instrument faces, slate rules, amber LEDs, star-blue light and faint scanlines. The theme's effect vector is `crt { scanlines: 0.2, glow: 0.4, bloom: 0.1, curvature: 0.2 }`, `grain { noise: 0.04, vignette: 0.15 }` and `motion { kind: pulse, intensity: 0.06 }`; the in-page micro-motion (needle drift, queue states, star hover) is disabled under `prefers-reduced-motion`.

---

## Visual & Material Translation

| Observatory element | Visual attribute | UI translation |
| :--- | :--- | :--- |
| Dome slit and finder scope | An open aperture against the night | The header: station identity, a live local-sidereal clock, cloud-cover and dome-state chips, and a dome open/close control. |
| Star atlas page | Constellation lines on dark paper | The sky chart: polylines, named stars and compass ticks; selecting a star rings it and repoints the instrument. |
| Telescope hand paddle | Directional buttons around a readout | The telescope panel: Alt/Az readouts, a four-way slew pad, tracking toggle, focus slider and Park. |
| Filter carousel | A wheel of labelled glass | Six single-select filter buttons with the mounted filter written out. |
| Exposure logbook | Ruled columns and running totals | The exposure planner: seconds, frames, binning, computed total integration, a start/abort queue with progress, and the observation log table it fills. |
| Instrument rack meters | Needle gauges behind glass | Four telemetry gauges (sensor temperature, humidity, wind, seeing) with written safe/caution states. |
| Lunar calendar card | A phase disc and dates | The moon panel: an SVG disc, illumination percentage, phase name, rise/set and next new/full dates. |
| Almanac tables | Twilight bands and a dark window | The almanac: twilight bar, fixed local timestamps and tonight's dark window computed in the page. |

This is a design study, not a reproduction: the observatory vocabulary is used for atmosphere and no real-world accuracy is claimed.

---

## Key Features & Isolated UI Components

Every major region carries an explicit hook and a matching accessible name, so the page can be parsed section by section:

1. **`CMP-01 // OBSERVATORY_HEADER` (Observatory header)**
   - The station name and instrument line, a ticking local-sidereal clock (`HH:MM:SS`, `role="timer"`), cloud-cover and dome-state chips, and a dome open/close toggle carrying `aria-pressed`.

2. **`CMP-02 // SKY_CHART` (Sky chart)**
   - An inline SVG chart with grid, constellation polylines, dim background stars, compass ticks and six named target stars. Each star is a keyboard-focusable `role="button"` group: click or Enter/Space selects it, rings it and repoints the telescope.

3. **`CMP-03 // TELESCOPE_CONTROL` (Telescope control)**
   - Alt/Az readouts, a four-way N/S/E/W slew pad that changes the pointing, a tracking toggle (`aria-pressed`, with a written tag) that drifts azimuth with sidereal time, a focus range slider with a live output, and a Park button that resets pointing, tracking and focus to the home position.

4. **`CMP-04 // FILTER_WHEEL` (Filter wheel)**
   - Six single-select filter buttons (U, B, V, R, H-alpha, OIII) in a labelled group; the mounted filter is written below and is recorded on every exposure frame.

5. **`CMP-05 // EXPOSURE_PLANNER` (Exposure planner)**
   - Exposure seconds, frame count and binning inputs with a computed total-integration readout, a Start/Abort queue, a progress bar and a per-frame queue list; each completed frame appends a row to the observation log.

6. **`CMP-06 // TARGET_CARD` (Target card)**
   - The selected object's name, designation, RA/Dec, magnitude, altitude and rise/set, plus a "Queue target" button that retargets the exposure planner.

7. **`CMP-07 // INSTRUMENT_TELEMETRY` (Instrument telemetry)**
   - Four SVG needle gauges (sensor temperature, humidity, wind, seeing) that drift within the operating band, each with a numeric value and a written Safe/Caution state; meaning is never colour-only.

8. **`CMP-08 // OBSERVATION_LOG` (Observation log)**
   - A table of completed frames (frame number, target, filter, exposure, status) fed by the planner, with an honest empty state before the first frame.

9. **`CMP-09 // MOON_PHASE` (Moon phase)**
   - An inline SVG moon disc with illumination percentage, phase name, moonrise/moonset and the next new/full dates.

10. **`CMP-10 // ALMANAC` (Almanac)**
    - A twilight band bar, sunset/sunrise and civil, nautical and astronomical twilight times, plus tonight's dark window computed in the page from the fixed local values.

---

## Reference Material

There is no reference material for this theme: it was authored from the planned concept row, with no image or media reference on disk.

---

## Files

- `index.html` — the complete single-file observatory console: markup, inline SVG (chart, gauges, moon, crest), instrument CSS and the inline state script.

---

## Notes

- All state is page memory only: no storage, no history writes and no parent-frame access, so the page is safe inside the catalogue viewer iframe.
- The sky data is fictional: star coordinates, magnitudes and rise/set times are demo values, not an ephemeris.
- Empty states are reachable: the observation log reads "No frames yet" and the queue reads "No frames queued." before the first run.
- The queue is a simulation: frames complete on a timer so the log, progress bar and status pills can be exercised without hardware.
- Tracking and telemetry drift are intentionally low-frequency so the console stays calm; every transition is disabled under `prefers-reduced-motion`.
- The 320px layout (stacked panels, two-column gauges, single-column fields below 360px) and keyboard semantics are implemented here.
