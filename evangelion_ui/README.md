# NERV Command Console

A NERV MAGI command console built as one self-contained page: a hazard alert banner with an emergency-mode signature, a three-unit MAGI vote triad, a sync-ratio gauge, an EVA-01 status panel, an umbilical power countdown, a geofront target map, a staged launch sequence with confirm dialogs, a timestamped event log and a command terminal. The visual language is the anime command bridge of the mid-1990s - black ground, NERV-orange hazard bands and data, warm-white mono readouts, technical Japanese annotations paired with English labels - rebuilt with CSS gradients and inline SVG so every line is authored, not sampled.

---

## Original Prompt

> "Generate a NERV MAGI command console as one self-contained HTML page: a hazard alert banner with an emergency toggle, a MAGI triad vote panel, a sync-ratio gauge, an EVA status panel, an umbilical power countdown, a target map with Angel blips, a staged launch sequence with confirm dialog, an event log and a command terminal, in black and NERV orange with technical mono annotations and clear separation between UI components for AI reference."

> ⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.

---

## Design Language & System

The page is a fictional control room, not a dashboard in costume: a full-width hazard banner sits over a three-rail grid of bordered instrument bays, and every bay is a framed panel with corner ticks, a mono label and a live readout. Two ideas carry the whole system - the **hazard band** (a 45° orange/black repeating gradient that turns red in emergency mode) and the **technical annotation** (uppercase mono micro labels, tabular numerals, Japanese flavour text always paired with its English meaning). Tailwind's Play CDN is loaded for the house convention, while the console itself is styled by one hand-written CSS block of NERV primitives.

All state is page memory: the MAGI votes, the sync ratio, the umbilical charge, the launch stage, the selected target and the terminal lines live in one small state object and repaint from it. Nothing is persisted, nothing talks to a server and the launch flow is explicitly a simulation.

### Colour Tokens

| Token | Hex | Used for |
| :--- | :--- | :--- |
| Background | `#000000` | The command ground behind every bay, the map well and the terminal output. |
| Surface | `#0E0E0E` | Panel slabs, the banner body and the confirm boxes. |
| Border | `#7A7A7A` | Every 1px frame, table rule, dashed divider and the border of the meter wells. |
| Text | `#F5F1E8` | Headings, readouts, body copy and button labels. |
| Text Muted | `#A3A3A3` | Secondary annotations, units, timestamps, the Japanese pair labels and hints. |
| Accent | `#FF6E1E` | NERV orange: hazard stripes, panel corner ticks, primary CTA fill, MAGI hold bar, gauge arc, target marker and the banner pattern line. |
| Accent Alt | `#41BB42` | Data green: focus ring, nominal status text, MAGI approve bar, consensus line, terminal prompt and the intercept dot. |
| Radius | `0` | Sharp command edges - nothing on the page is rounded except circular blips and indicators. |
| Font Sans | `Oswald, "Arial Narrow", sans-serif` | Display voice: the banner title, panel titles and big numeric readouts. |
| Font Mono | `"Share Tech Mono", monospace` | Data voice: labels, table cells, log lines, terminal and buttons. |

The alert red `#FF4B3E` is a **documented non-token** used only for emergency text and hazard stripes: 6.33:1 on the background and 5.82:1 on the surface, both above the 4.5 body-text minimum. It replaces the accent inside `body.is-emergency`; it never appears as a normal-state token.

### Type

Exactly four sizes and two weights. **12px Share Tech Mono 400** is the micro label voice (panel annotations, units, timestamps, table heads, button labels); **14px Share Tech Mono 400** is the data voice (readouts, log lines, terminal, prose); **20px Oswald 600** is the panel title voice (section headings and the mission clock); **32px Oswald 600** is the display voice, used only for the banner `h1` and the sync/umbilical numbers. Line heights are 1.3 / 1.5 / 1.2 / 1.05 by role. Nothing is below 12px, and the only exception above the scale is the 16px terminal input on mobile (the iOS zoom guard the UI-SPEC requires).

### Density & Materials

Enterprise density: a 16px grid gap, 16px panel padding, compact 8px rows inside bays and a 44px minimum hit area on every control even where the drawn box is smaller. Materials are CSS only - `repeating-linear-gradient` for hazard stripes, hatching and the CRT scanline texture, `conic-gradient` for the target-map hex field, one framed panel with 2px corner ticks, and inline SVG for the sync arc, the geofront rings, the intercept path and the warning glyph. No images, no blur, no rounded panels.

---

## Visual & Material Translation

| Reference Element | Visual / Material Attribute | UI System Translation |
| :--- | :--- | :--- |
| **Hazard warning band** | Orange/black diagonal stripes framing an alert strip | The banner's top and bottom `.hazard` bars: a 45° repeating gradient that swaps to alert red under `body.is-emergency`. |
| **Command-bridge multi-screen wall** | Several framed monitors, each with its own readout | The three-rail grid: a left rail (MAGI, log), a centre rail (sync, EVA status, target map) and a right rail (umbilical, launch, terminal). |
| **Technical stencil labels** | Small uppercase annotations with units around every number | 12px mono labels with letter-spacing, Japanese flavour text always paired with English, tabular numerals on every readout. |
| **MAGI supercomputer triad** | Three named units deliberating in parallel | `CMP-02`: three unit rows with a vote state (`保留 // HOLD`, `承認 // APPROVE`, `否定 // DENY`), animated consensus bars and a live consensus line. |
| **Sync-ratio plot** | An arc gauge with a percentage at its centre | `CMP-03`: an SVG arc whose dash length follows the value, a 32px readout and a `role="meter"` with a live `aria-valuenow`. |
| **Angel target plot** | Concentric geofront rings with hostile markers | `CMP-06`: conic-gradient hex field, ring/grid SVG, three `aria-pressed` blips and an intercept polyline that redraws per selection. |
| **Umbilical power cable** | A countdown that drains when the cable is cut | `CMP-05`: a 05:00 countdown with a power bar, disconnect (2× drain), recharge and pause, cleared on page hide. |
| **Launch pad sequence** | Staged arming before deployment | `CMP-07`: PREP → ARM → LAUNCH EVA-01 with disabled stages, a launch confirm and a text-led abort confirm. |
| **Bridge operator terminal** | A prompt line with typed commands | `CMP-09`: an input plus output region (`aria-live="polite"`), a command table (STATUS, SYNC, LAUNCH, HELP) and an unknown-command error. |

No claim of forensic accuracy to the series: it is an homage assembled from primary shapes, not a screenshot.

---

## Key Features & Isolated UI Components

Each entry is individually addressable - the identifier names a region of the page, not just a style.

1. **`CMP-01 // ALERT_BANNER` (Alert banner)**
   The only `h1`, hazard bands top and bottom, the pattern line with an icon that changes shape in emergency mode, the mission clock and the `aria-pressed` emergency toggle.
2. **`CMP-02 // MAGI_TRIAD` (MAGI triad)**
   Melchior, Balthasar and Casper with Japanese names, per-unit re-vote buttons cycling HOLD → APPROVE → DENY, 300ms animated bars and a `role="status"` consensus line.
3. **`CMP-03 // SYNC_RATIO_GAUGE` (Sync-ratio gauge)**
   An SVG arc plus 32px percentage, a `role="meter"` with `aria-valuenow`, ±5 nudge buttons and the below-threshold warning with its reconnect copy.
4. **`CMP-04 // EVA_STATUS_PANEL` (EVA status panel)**
   Power, armour, AT-field and weapon vitals as labelled rows with bars; the AT field is a second `role="meter"`.
5. **`CMP-05 // UMBILICAL_POWER_TIMER` (Umbilical power timer)**
   `role="timer"` with `aria-live="off"`, a 05:00 countdown, a power bar, DISCONNECT (2× drain), RECONNECT (recharge) and PAUSE controls; the single interval is cleared on pause and on page hide.
6. **`CMP-06 // TARGET_MAP` (Target map)**
   A conic-gradient hex field under an SVG ring grid, three selectable blips with `aria-pressed`, and an intercept polyline plus coordinate readout that redraw on selection.
7. **`CMP-07 // LAUNCH_SEQUENCE` (Launch sequence)**
   PREP → ARM → LAUNCH EVA-01 stages with disabled states, a launch confirm, and a text-led ABORT confirmation carrying its verb, a 2px accent-alt outline, a diagonal hatch and a warning glyph; Escape = HOLD and focus returns to the trigger.
8. **`CMP-08 // EVENT_LOG` (Event log)**
   A timestamped, newest-first log built with `createElement` and `textContent`, capped at 12 entries, with the empty state "NO EVENTS LOGGED // ALL SYSTEMS NOMINAL".
9. **`CMP-09 // COMMAND_TERMINAL` (Command terminal)**
   A labelled input and an `aria-live="polite"` output capped at 12 lines; STATUS, SYNC, LAUNCH and HELP are understood, anything else prints `ERR: UNKNOWN COMMAND`.

Seven stateful behaviours ship: emergency mode (the signature - pattern swap, red data, faster scan roll, MAGI drop), MAGI re-vote, the umbilical timer, the launch sequence, the sync ratio, the target map and the command terminal.

---

## Reference Material

Built from the prompt alone; no external reference images or files are archived for this theme. The visual research is the anime command-bridge language as described in the planned concept row and the phase UI-SPEC brief.

---

## Files

- `index.html` — The full console: Tailwind Play CDN + Oswald and Share Tech Mono from Google Fonts, the hand-written NERV CSS block, the nine hooked regions, the SVG map and gauge, and the in-memory MAGI/timer/launch/terminal engines in vanilla JS.

---

## Notes

- The command flow is a **simulation**: there is no backend, no network call and no real launch. Sync ratios, timer values and launch stages are fiction held in page memory and reset on reload.
- Reachable empty states: the event log's initial "NO EVENTS LOGGED // ALL SYSTEMS NOMINAL" line, and the terminal's ready prompt before any command.
- The launch is confirmed before it fires, and aborting is confirmed again: ABORT LAUNCH opens the inline "Staging resets to STANDBY. Abort?" prompt with HOLD and ABORT; Escape picks HOLD and focus returns to the trigger.
- The umbilical timer pauses when PAUSE is pressed or the page is hidden - the one interval is cleared, never left running - and the interval restarts on RESUME or when the page becomes visible again.
- Iframe-safe: the page never reads `window.parent`/`window.top`/`frameElement`, never touches storage, never writes history and makes no network calls beyond the Tailwind CDN and Google Fonts links. All state is page memory.
- Colour is never the only state carrier: emergency mode changes the pattern text and icon shape, MAGI votes change their words, and the launch and sync states change their text as well as their colour.
