# STRATCOM // HOMELAB.MY SOVEREIGN DEFENSE COMMAND

A war-room SCADA console that turns cost avoidance into a defence problem: amber and cyan status lights on a 32px blueprint grid, a radar perimeter on the left and a tactical audit on the right.

---

## Original Prompt

> Generate a one page html mockup for a strategic defense telemetry SCADA command console, an amber-and-cyan status grid on a near-black war-room display, packed with map, alerts and status readouts, with clear separation between UI components for AI reference.

> ⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.

No reference images are archived. The model is a military command display: DEFCON classification banner, radar perimeter, threat-condition switch, and a financial 'interception matrix' in place of a balance sheet.

---

## Design Language & System

The page is a command display with a classified-document frame: a 2px border rings the whole viewport, a clipped red `RESTRICTED // MALAYSIAN PDPA 2010 SOVEREIGN TERRITORY // NOFORN` tab hangs over the header, and every panel carries a corner-clipped (`clip-corner`) or bevelled container. The military register is carried by the vocabulary as much as the visuals - 'interception', 'perimeter', 'quorum', 'breach', 'engage runbook' - so the design reads as a scenario, not just a palette.

Colour is a status hierarchy. Amber `#FFAA00` is the warning/command colour (breakeven, presets, eyebrows); cyan `#00E5FF` is systems-ok and interactive (quorum, ports, timeframe, runbook CTA); green `#00FF66` is retained value and hardened states; red `#FF3344` is threat and cost. The background is `#06080A` over a 32px `rgba(31,43,58,0.25)` grid, which keeps the display legible while implying a drafting or map surface.

Texture is split between scanline-free graphics and animation: a rotating radar sweep, a blinking `.alert-beacon`, a pulsing quorum strip and a `tactical-checkbox` that fills cyan with an upward `▲` when checked. The net effect is a screen that is always evidently 'scanning'.

### Colour Tokens

| Token | Hex | Used for |
| :--- | :--- | :--- |
| War-Room Pitch | `#06080A` | `body` substrate under the 32px grid; the darkest layer. |
| Chassis | `#0B0F14` | Outer header/sidebar/main wrapper panels and the page's main frame. |
| Surface | `#11171F` | Inner parameter cards, radar stat strip and node rows - the default card fill. |
| Panel | `#151D27` | Selected node background, runbook cards, the COMMISSION button and hover washes. |
| Grid Border | `#1F2B3A` | Every hairline border, node divider (`divide-y`) and the body's blueprint grid line. |
| Amber Command | `#FFAA00` | Section eyebrows, breakeven figure, slider thumb, preset highlight, RESTRICTED tab, `THREAT TEST` button. |
| Cyan Systems | `#00E5FF` | Logo tile, port chips, `ENGAGE RUNBOOK`, COMMISSION outline, checked checkbox fill and radar sweep. |
| Green Retained | `#00FF66` | Retained-capital figure, `LOCKED` states, the segmented bar's low range and the quorum beacon. |
| Threat Red | `#FF3344` | Cloud bill, the RESTRICTED tab fill, the segmented bar's top range and the `AIR-GAP SWEEP IN PROGRESS` alert. |
| Muted Intel | `#62778D` | Secondary labels, `REPLACES:` lines and the defensive-node sub-copy. |

### Type

`Chakra Petch` (500-700) is the default body face - a squarish technical sans used for prose and most labels; `Orbitron` (`scada-radar`) is reserved for the primary numerals and short command headings; `Share Tech Mono` (`scada-mono`) carries every label, port, code, timestamp and list row.

Headings are small and very widely tracked (`tracking-widest`) rather than large: 'DEFENSIVE PERIMETER NODES', 'AIR-GAP RUNBOOK & CLUSTER TELEMETRY DOSSIER'. Figures use Orbitron at xl-2xl so the HUD strip reads as a set of instrument displays. All segment labels are prefixed `[PARAM 01]`, `[PARAM 02]` to mimic a parameterised console form.

### Density & Materials

Depth is engineered with clip-paths, not shadows: `.clip-corner` cuts 10px from the top-right and bottom-left of the HUD stat cards and `.clip-corner-tl` from the top-left, giving the 'armoured panel' silhouette used on mil-spec equipment. Borders are 1-2px solid; the main frame uses `border-2 border-scada-borderBright` and the body uses a 2px frame.

Instrument materials: the radar is a 24x24 circle with two concentric rings, crosshairs, a radar-sweep gradient and three coloured target dots; the seat slider thumb is a hexagonal `clip-path` polygon in amber with a white edge; the `tactical-checkbox` is a 16px cyan-outlined square that fills solid cyan and prints `▲`; the segmented bar is 20 flex spans in green/amber/red.

The tactical patterns are drawn with CSS only - the body's two linear gradients form the 32px grid, `alertBlink` does a 1.2s drop-shadow blink, `radarSweep` rotates in 4s. Sound is optional and off by default: the `AUDIO: MUTE` button switches to ARMED and enables short sine/square `playTacticalSound()` beeps.

---

## Visual & Material Translation

| Reference Element | Visual / Material Attribute | UI System Translation |
| :--- | :--- | :--- |
| **Classified command header** | RESTRICTED tab over a machine-ID strip | An absolutely positioned `-top-3` red `RESTRICTED // ... // NOFORN` tab over the header, with `HL` tile, `STRATCOM // HOMELAB-MY SOVEREIGN GRID` and `NODE: KL-CENTRAL-01`. |
| **Threat condition panel** | DEFCON readout with a blinking beacon | `THREAT CONDITION: DEFCON 5 [NOMINAL]` in Orbitron with a green `.alert-beacon` dot; `[THREAT TEST]` (`triggerThreatCycle()`) swaps the quorum chip to a red swept alert for 900ms. |
| **Dual-zone clock** | UTC and home-time readouts | `#clock-utc` and `#clock-myt` tick every 1s; MYT is derived as UTC+8 via a shifted Date. |
| **Radar perimeter** | Sweep, rings, crosshairs and targets | A 96px circular display with two rings, crosshairs, a `.radar-beam` gradient wedge and three coloured node dots, beside an `AIR-GAP SCANNER: ACTIVE` stat list. |
| **Node inventory** | Encrypted list with clearances | `#tactical-node-list` lists seven nodes by code (`NC-HUB-30`, `BP-SUITE-01`, `N8-ORCH-07`...) with a `LOCKED` state and an amber code chip; selection is marked by a cyan left border. |
| **Dossier cards** | Four telemetry cells per selection | `renderDossier()` writes clearance, intercepted subscription, isolation protocol and port into `#dossier-cards`, with `ENGAGE RUNBOOK` in the port cell. |
| **Status grid** | Segmented fuel bar | `#segmented-bar` renders 20 cells via `renderSegmentedBar()`; low-range cells are green, then amber, then red, scaled inversely to the payback horizon. |
| **Tactical checkbox** | Square key containing an arrow glyph | `.tactical-checkbox` at 16px, `1px #00e5ff` border and `#0b0f14` fill; `:checked` becomes solid cyan with a `▲` in pitch. |
| **Commission CTA** | Full-width armoured button | `[COMMISSION SOVEREIGN HARDWARE DEPLOYMENT]` with a cyan 2px outline, cyan text, a `0 0 12px` cyan glow and a 2px press translate. |

---

## Key Features & Isolated UI Components

Each row is individually addressable: the identifier names the region of the page, not just a style.

| ID | Component | What it is |
| :--- | :--- | :--- |
| `CMP-01` | **Classification Header** | The clipped `RESTRICTED ... NOFORN` tab, `HL` tile, title, node chip, DEFCON block (`#header-quorum` quorum chip), the UTC/MYT clock pair, AUDIO toggle (`#audio-state`) and `[THREAT TEST]`. |
| `CMP-02` | **Perimeter Sidebar** | `lg:col-span-4` left rail: `DEFENSIVE PERIMETER NODES [ENCRYPTED]`, the radar display with stats, `#tactical-node-list` rendered by `renderNodeList()`, and a footer naming the selected `CODE: ...`. |
| `CMP-03` | **Tactical HUD Strip** | Three clipped cards: `#hud-tax-saved` (RM 2,000,034, +1-2 every 3s), `#hud-breakeven` with `#hud-monthly-retain`, and `#hud-3yr-reserve`. |
| `CMP-04` | **Expenditure Audit Header** | `TACTICAL SAAS EXPENDITURE INTERCEPTION AUDIT` with a `PARAMETRIC BREACH ASSESSMENT` sub-line and a `TNB TARIFF B // 65W CONTINUOUS` chip. |
| `CMP-05` | **Operator Deployment [PARAM 01]** | `#seat-readout` operator count, three macros `[SQUAD: 5] / [PLATOON: 15] / [REGIMENT: 50]` (`setSeats()`) and `#seatRange` (1-100) with a hexagonal amber thumb. |
| `CMP-06` | **Vendor Interception [PARAM 02]** | `#saas-checklist` rendered from `saasMatrix` (six vendors, seat/company pricing) as `.tactical-checkbox` rows with an `Intercept:` sub-label; `toggleSaaSItem()` recalculates. |
| `CMP-07` | **Financial Interception Matrix** | The right-hand balance sheet: `#val-cloud-bill` + `#val-cloud-sst`, local grid draw `RM 24`, `#val-net-monthly`, `#val-capex` with `#val-capex-tier`, `#val-breakeven-pill` and the 20-cell `#segmented-bar`. |
| `CMP-08` | **Commission CTA** | The full-width `[COMMISSION SOVEREIGN HARDWARE DEPLOYMENT]` button calling `triggerDispatch()` (an airborne-style dispatch confirmation). |
| `CMP-09` | **Air-Gap Runbook Dossier** | Bottom panel with a `CONTAINER SOCKET` readout and `#dossier-cards` (four cards) written by `renderDossier()` for the selected node, including `[ENGAGE RUNBOOK]`. |
| `CMP-10` | **Health Ribbon Footer** | `SYS_UPTIME`, `AES-256-GCM / WIREGUARD`, `PDPA-2010 CERTIFIED` and the blinking `ALL 23 DEFENSE PODS IN QUORUM LOCK` line. |

---

## Reference Material

Built from the prompt alone; no external reference images are archived for this theme.

---

## Files

- `index.html` — The complete SCADA console: Tailwind CDN config for the `scada` palette, clip-corner/radar/checkbox/beacon CSS, the classified header, sidebar, audit engine and runbook panels, and the Web Audio tactical beeps, node matrix, finance engine and dual clocks in vanilla JS.

---

## Notes

- The manifest palette lists a five-character cyan token, but the file declares cyan as `#00E5FF` (the shorthand is not a valid six-digit token), so `#00E5FF` is the colour the page actually uses.
- `[THREAT TEST]` (`triggerThreatCycle()`) never changes the DEFCON readout - it overwrites the `#header-quorum` text with `AIR-GAP SWEEP IN PROGRESS...` for 900ms and then restores `23/23 LOCKED`. DEFCON 5 is static copy.
- `[ENGAGE RUNBOOK]` and `[COMMISSION SOVEREIGN HARDWARE DEPLOYMENT]` both use `alert()` - there is no runbook navigation or procurement flow.
- The fleet is described as 23 pods in the header/footer, but the `defensiveNodes` array has seven entries and the node inventory renders only those seven.
- The screenshot-style map promised by the prompt is rendered as an abstract radar display plus a dossier grid; there is no geographic map or coastline layer.
