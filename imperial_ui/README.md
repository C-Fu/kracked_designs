# Imperial Bridge Tactical Console // First Order Command

A galley-bridge console built as an object: chamfered gunmetal housing, crimson vector readouts on a scanlined CRT, and enough switchbanks, gauges and tickers to fly a Star Destroyer.

---

## Original Prompt

> Generate a one page html mockup for a Star Wars Imperial bridge tactical console, crimson CRT phosphor and teal vector readouts on a dark gunmetal chassis, packed with switchbanks and telemetry, with clear separation between UI components for AI reference.

> ⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.

No reference images are archived. The layout echoes the Return-of-the-Jedi / Star Wars tactical-display language: an asymmetric dashboard with a tapered 28-segment power gauge, a wedge-shaped ship schematic, a 3x4 targeting keypad and chevron glyph rails.

---

## Design Language & System

This is not a dashboard that happens to be dark - it is a piece of set dressing treated as a product. The outer `.console-chassis` is a chamfered polygon with a visible 3px lip, inset specular highlight along its top-left and a deep drop shadow, so the whole console reads as a housing mounted in a bridge. Inside, the surface is near-black gunmetal with a faint RGB-tinted scanline overlay (`.crt-overlay::before`) that never leaves the frame.

Colour is treated like phosphor and indicator lamps, not branding. Crimson `#ff1e38` is the page's native ink for vectors, ticks and rules; teal `#3fe0d0` is a secondary indicator (audio, deflectors, navigation); amber `#ff9f1c` is an advisory state; white is reserved for the few labels that must read instantly. Every glowing element uses a double `drop-shadow` in `.vector-glow`, which is what gives the lines the slight bloom of an old vector terminal.

Rhythm comes from a 12-column grid split 3 / 6 / 3: a gauge wing, a centre tactical display, and an auxiliary pod. Each wing is a separate bordered module inside the chassis, so a reader can lift any one of them as a component. Micro-copy is almost all Share Tech Mono at 9-11px with wide tracking - serial numbers, tickers, coordinates - while Orbitron is used only for button faces and short bold labels.

### Colour Tokens

| Token | Hex | Used for |
| :--- | :--- | :--- |
| Bridge Void | `#040507` | `body` background outside the housing; the empty space the console floats in. |
| Console Bezel | `#12141A` | Base of every wing and pod, header alert group, keypad block and toast. |
| Console Edge | `#222632` | The 1-2px module borders, radio bezel rails and footer rules. |
| Imperial Crimson | `#FF1E38` | All vector readouts, radar sweeps, tick marks, chevron rails, active `.emp-button` fill, crest, and the `red-alert` strobe. |
| Indicator Teal | `#3FE0D0` | Secondary instrument colour: deflector tel-emetry, nav reticle, audio dot, ENT key, clearest 'good' state. |
| Advisory Amber | `#FF9F1C` | Defense-alert button label, CLR key, hangar hardpoint, `DEFENSE LEVEL` footer figure. |
| Gunmetal Muted | `#7D859B` | Micro-label text for units, channels, coordinate strings and secondary log lines. |
| Imperial White | `#E6EBF0` | Primary labels that must read without glow: device label text, fleet line, command protocol. |

### Type

Three faces, three roles. `Orbitron` (500-900, mapped to `.font-display`) is used for compact uppercase button faces and the console's primary identity - wide, geometric and machine-etched. `Rajdhani` (500-700) is the body face: a condensed technical sans used for the longer descriptive strings and log lines. `Share Tech Mono` (`.font-mono-tech`) carries all numeric telemetry, serial stamps (`[DEVICE_ID: 00147.01]`), ticker bars, coordinate strings and the log stream.

Labels are almost always uppercase at 9-11px with 1-2px letter-spacing; they never exceed two words before a colon or a number. Numeric emphasis is done through letter-spacing and glow rather than size, which keeps the console's overall density intact at 1024px.

### Density & Materials

The chassis material is the signature: a 135-degree `linear-gradient(#181b22, #0d0f14, #151820)` behind a 3px `#282d3c` border and a `clip-path` polygon that cuts 40px off the top-left and 25px off the bottom-right. Two inset shadows (light top-left, black bottom-right) plus a 40px drop shadow fake a heavy metal plate without a single image.

Instruments are built from primitives rather than icons: `.pill-indicator` LEDs are small rectangles with an inset specular and a `currentColor` halo; `.hardpoint-node` rings expand and brighten on hover; `.radar-sweep` is an SVG group rotated 360 degrees every 6s around a fixed origin `(250,175)`. The ship schematic is ~20 hand-authored SVG paths with no external assets.

Motion is reserved for state changes. `.red-alert-active` pulses a crimson inset glow at 1.2s and the klaxon loop repeats at 1.3s; the barcode ticker regenerates 28 random `|`/`:` glyphs every 380ms; toasts slide up 12px and fade. The audio engine synthesises everything (beep, click, target, klaxon) through a single oscillator, so the console has no sound files.

---

## Visual & Material Translation

| Reference Element | Visual / Material Attribute | UI System Translation |
| :--- | :--- | :--- |
| **Bridge console housing** | Chamfered gunmetal plate with light-catching top edge | `.console-chassis` with `clip-path` polygon corners, inset light/dark shadows, a 3px `#282d3c` lip and the `#040507` body margin around it. |
| **CRT phosphor display** | Faint RGB-tinted scanlines over every screen | `.crt-overlay::before` - a 3px dark-repeat plus a 6px RGB gradient at 75% opacity, toggled by the `CRT PHOSPHOR` header button through `toggleCRT()`. |
| **Segmented power gauge** | Tapered vertical stack of red blocks | `#gauge-container` is built by `buildGauges()` as 28 `h-1.5` rows in a low red `#321319`, with lit rows in `#ff1e38 vector-glow`; a 450ms `setInterval` re-lights a random 19-24 rows and rewrites the reactor readout. |
| **Targeting radar** | Rotating sweep over concentric rings | A dashed SVG ring set, crosshairs and `.radar-sweep` group rotating around `250,175` every 6s; hardpoints are cyan/amber/crimson dots with `animate-ping` halos. |
| **Tactical keypad** | 3x4 physical numeric block | `pressKey()` builds a string in `#keypad-input` (seeded `77-01`, max 7 chars), with CLR blanking it to `----` and ENT committing the vector code to the log and toast. |
| **Imperial chevron borders** | Repeating triangle glyph rails | `.chevron-ticker` renders `▲▼` pairs in crimson with a `text-shadow` glow at the top bezel, below the ship and in the log module. |
| **Status lamp matrix** | Cluster of small coloured lamps | A row of `.pill-indicator` bars in `#3FE0D0`, `#FF1E38`, white and `#FF9F1C` beside `COM7-V / DESTROYER_CLASS` - decoration with a specular lip. |
| **Warning klaxon state** | Whole console strobes when the alert is raised | `setAlertLevel('RED')` adds `.red-alert-active` to `#main-console-housing`, plays a sawtooth `klaxon` and repeats it every 1300ms until the state changes. |
| **Bridge control banks** | Banks of differently-coloured switches | A 4-button `CYN / CRIM / AMB / WHT` switchboard (`pressPill()`), the 4-way `INTRCPT / ORBITAL / HYPER / SURVEY` mode bank, and the STANDARD / AMBER / RED alert group. |

---

## Key Features & Isolated UI Components

Each row is individually addressable: the identifier names the region of the page, not just a style.

| ID | Component | What it is |
| :--- | :--- | :--- |
| `CMP-01` | **Imperial Overview Bar** | Header with the SVG Empire crest, `IMPERIAL NAVY // FIRST ORDER BRIDGE COMMAND`, a `[DEVICE_ID: 00147.01]` crimson tag, the three alert buttons via `setAlertLevel()`, and AUDIO / CRT PHOSPHOR toggles. |
| `CMP-02` | **Console Bezel Rails** | The top strip of the housing: two recessed bezel screws, the four-colour `.pill-indicator` cluster, `COM7-V / DESTROYER_CLASS`, the `▲▼▲▼▲▼` chevron tickers and `SUB-GRID 94-01-A`. |
| `CMP-03` | **Power Flux Gauge** | Left wing `#gauge-container` (28 tapered segments) with the `100% ... 000%` axis, the `#aux-gauge` narrow scale and the `#reactor-val` hyperdrive readout, all three driven by a 450ms fluctuation interval. |
| `CMP-04` | **Colour Switchboard** | A single row of four `.emp-button` cells labelled CYN / CRIM / AMB / WHT; `pressPill(colour)` writes the selection to the log and toast. |
| `CMP-05` | **Deflector & Mission Select** | Two sub-panels: a dashed deflector-dome SVG at `SHIELD: 97%` and the four-mode mission bank (`#mode-INTERCEPT` etc.) wired to `setTacticalMode()`, with `#active-mode-tag` showing the current mode. |
| `CMP-06` | **Star Destroyer Schematic** | The centre display: concentric dashed radar rings, crosshairs and a `.radar-sweep` behind a hand-drawn Imperial-II wedge with five `.hardpoint-node` targets, a `TARGET-LOCK: ACTIVE` header and a `POS:` footer. |
| `CMP-07` | **Hardpoint Callout** | `#callout-box` overlay updated by `inspectHardpoint(id)` from the `hardpointsData` table: title, `TGT-NN` code, description, vulnerability and sector, with a 150ms scale pulse. |
| `CMP-08` | **Diagnostic Strip** | Barcode ticker rail (28 random glyphs regenerated every 380ms) plus the `DIAGNOSTIC SCAN` (`fireDiagnostic()`) and `RESET VECTOR` (`resetTelemetry()`) buttons that log a result and re-focus the DEFLECTORS callout. |
| `CMP-09` | **Nav Reticle Pod** | Right-pod `NAV_POINT // DELTA`: a circular reticle with the Imperial delta glyph, crosslines and `TRG: ENDOR / ORBIT SYNC`. |
| `CMP-10` | **Targeting Keypad** | 3x4 `pressKey()` grid from 1-9, CLR, 0, ENT with the `#keypad-input` readout, echoing the reference console's numeric block. |
| `CMP-11` | **Transmission Buffer** | Live mono log (`#log-terminal`) seeded with four bridge lines and fed by `appendLog()`, a blinking `LIVE` mark and a `COM7-V / ENCRYPT` footer with chevrons. |
| `CMP-12` | **Footer Chrome & Toast** | Chassis lip stamp `KUAT DRIVE YARDS // ORD-SPEC 9948`, `COMMAND PROTOCOL: AUTHORITY GRANTED`, the fleet footer bar, and the slide-up `#toast` used by every action. |

---

## Reference Material

Built from the prompt alone; no external reference images are archived for this theme.

---

## Files

- `index.html` — The complete console: Tailwind via CDN, a large hand-written CSS block for the chassis, CRT overlay, gauges and alerts, the full SVG Star Destroyer schematic, and the audio engine, gauge builder, hardpoint table and log in vanilla JS.

---

## Notes

- The page header and hero copy say `IMPERIAL NAVY // FIRST ORDER BRIDGE COMMAND`, and the `<title>` says 'First Order Command', but the manifest entry describes this folder as the Imperial-era (classic-trilogy) build, separate from `first_order_ui`. The crest, ROTJ/ESB schematic caption and asset coordinates read as Imperial; the 'First Order' wording is a label, not a different design.
- `setAlertLevel('RED')` is the only alert that persists: it starts a `setInterval` klaxon (cleared when you leave red) and strobes the whole housing via `.red-alert-active`. AMBER only flashes once.
- The gauges and the `#reactor-val` hyperdrive readout are live: a 450ms interval lights a random 19-24 of 28 segments and rewrites the reactor figure between 88.0% and 91.0%, so the console never settles.
- `fireDiagnostic()` only logs a two-step audit result; `resetTelemetry()` logs a recentre and re-selects the DEFLECTORS hardpoint. Neither changes gauge data.
- The console ignores `prefers-reduced-motion`: the radar sweep, `animate-ping` halos, klaxon loop, `animate-pulse` and the 450ms gauge jitter all run continuously once RED is active.
