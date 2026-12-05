# OMRON Sysmac NJ501-MY // HomeLAB.my Factory HMI Controller

A real operator panel: an aluminium cabinet with mounting screws, a mushroom E-stop, membrane keys and a 28-segment level meter glowing in the dark factory haze.

---

## Original Prompt

> Generate a one page html mockup for a Japanese industrial PLC factory HMI controller, an operator panel dense with signal lamps, setpoints and process diagrams, with clear separation between UI components for AI reference.

> ⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.

No reference images are archived. The reference is a Japanese OMRON-style touch panel mounted in a control cabinet: LED pilot lamps, membrane preset keys, a physical E-stop and bilingual JP/EN labels.

---

## Design Language & System

The page is a cabinet, not a webpage. A single `.hmi-chassis-bezel` shell (gradient metal, 3px bordered, `rounded-md`) fills the viewport with four absolute mounting screws in its corners, and every panel inside is a `.hmi-sunken` well that reads as an LCD cut into the metal. The body behind it carries a diagonal stripe pattern and a radial darkening, so the box appears to sit in a dimly lit plant room.

The safety language is literal: an amber-collared, mushroom-headed `.estop-head` with '非常停止' (emergency stop) in Teko above it; pressing it trips a `#alarm-banner` that pulses full-width in `#ff1744`, turns the ERR/ALM pilot red, de-energises the ladder rung and freezes financial recalculation. This is the page's central interaction - the panel has a real safe state, not a cosmetic one.

Colour is signal, and every colour has a fixed meaning: green = run/healthy, amber/yellow = value or attention, red = fault, cyan = data flow and ladder logic, orange = station/selection. The huge numerals are set in Teko (`.industrial-font`) because industrial HMIs favour tall, narrow seven-segment-style digits; everything else is Share Tech Mono or Noto Sans JP. Labels are bilingual - English first, Japanese bracket second - which is the single strongest authenticity cue.

### Colour Tokens

| Token | Hex | Used for |
| :--- | :--- | :--- |
| Cabinet Void | `#121417` | `body` background behind the bezel, with the diagonal-stripe and radial-vignette pattern over it. |
| Cabinet Panel | `#181C20` | Header and footer surfaces (`bg-[#181c20]`) that frame the sunken LCD wells. |
| LCD Screen | `#0B0F13` | `.hmi-sunken` fill - the recessed display surface every panel sits in. |
| HMI Yellow | `#FFCC00` | Setpoint readout, active preset key, slider thumb, COMMISSION button and `TARGET` tag - the operator's attention colour. |
| Run Green | `#00E676` | PWR/RUN pilot lamps, the ladder power rail, cloud-cost counter-half, net-savings figure and the green bar-graph segments. |
| Alarm Red | `#FF1744` | E-stop mushroom, alarm banner, ERR/ALM lamp, cloud bill figure and the top of the bargraph. |
| Data Cyan | `#00E5FF` | Ladder rails/wires, inspector header, NET MONTHLY label and the heavy `LIVE PLC LADDER LOGIC` marker. |
| Station Orange | `#F58220` | The `LINE 01` marker, selected station border, NVMe/ZFS pilot and the pressed-key accent. |
| Muted Steel | `#7A889B` | Secondary labels and the Japanese captions when they need to recede. |

### Type

Three families, each mapped to a Tailwind key: `Share Tech Mono` (`font-mono`, `.mono-font`) is the default technical face for labels, figures and all caps bilingual tagging; `Teko` (`font-industrial`, `.industrial-font`) is used for the oversized seven-segment-feel figures and a few heavy labels; `Noto Sans JP` (`font-jp`) carries the Japanese text and the default `body` fallback, so the JP glyphs never box out.

Numeric hierarchy is built from the display face at 2xl with `tracking-wider`, which mimics a digital meter window. Labels sit at 9-11px mono with `uppercase`, and Japanese captions are set in 10-11px sans in `#7A889B`. The one place the faces mix inside a sentence is the status footer: `EMERGENCY STOP INTERLOCK [非常停止中]`.

### Density & Materials

Simulated industrial hardware comes from gradients and layered shadows: the chassis is a vertical metal gradient with a 3px light-top/dark-bottom border and a heavy `0 12px 36px` drop shadow; the membrane keys use a 3-stop gradient, a light top border, a `0 3px 6px` drop and an inset specular, and `:active` translates 2px down into a `translateY` + inset shadow 'press'. The E-stop is a radial-gradient dome on a radial-gradient amber collar, with `:active`/`.engaged` scaling to 0.90 and translating 4px down.

The screen is a dark box with `inset 0 3px 10px rgba(0,0,0,0.9)` - the shadow of an LCD sunk behind a bezel. The LED bar-graph is a black channel of 28 flex segments; the ladder rung is drawn from 4px cyan rails and 3px wires that change class (`.energized` green glow / `.dead` grey) when the E-stop trips. Mounting screws are tiny gradient circles with a rotated highlight line.

The page's textures are CSS-only: a `repeating-linear-gradient(45deg)` stripe field at 30% black and a radial highlight-to-dark wash on the body. There is no photography, so the HMI reads as a diagram plus a control surface.

---

## Visual & Material Translation

| Reference Element | Visual / Material Attribute | UI System Translation |
| :--- | :--- | :--- |
| **Control cabinet housing** | Metal faceplate with corner screws and a recessed screen | `.hmi-chassis-bezel` gradient shell with four absolute `rounded-full` screws, `p-3 sm:p-5` and a `rounded-md` frame around everything. |
| **Recessed HMI LCD** | Dark inset panel cut into the metal | `.hmi-sunken`: `#0b0f13` fill, 2px border with a dark top and light bottom, plus a 10px inset shadow. |
| **Membrane pushbutton** | Soft rubber dome that depresses and clicks | `.membrane-btn`: gradient fill, top highlight border, `.active` class down 2px with an inset shadow, and every press plays `playRelayClick()`. |
| **Emergency mushroom button** | Amber collar, red dome, latched on press | `.estop-collar` + `.estop-head` (`.engaged` shrinks to 0.90 and sinks 4px); `toggleEStop()` drives the alarm banner, pilot lamps, ladder coil and `#plc-status-text`. |
| **Pilot LED cluster** | PWR / RUN / ERR/ALM / NVMe lamps | `.plc-led` dots at 10px with coloured box-shadow glows; `.green-blink` animates at 0.8s, and the ERR lamp turns red only when the E-stop is tripped. |
| **Digital meter windows** | Tall dark numerals inside a sunken frame | Four `.digital-meter` blocks (`.industrial-font`, `text-2xl`) for cloud bill, OpEx, net savings and breakeven. |
| **Segmented bargraph** | Blocks lighting from green to red as the value rises | `#led-bargraph` is 28 flex spans generated by `renderAnalogBargraph()`: 18 green, 6 yellow, 4 red, scaled by the inverse of the payback months. |
| **Ladder logic diagram** | Rails, normally-open and normally-closed contacts, output coil | Static rail/wire markup with `X001: LOCAL_PWR`, `X002: PDPA_2010`, `X003: US_CLOUD_LEAK (NC)` and `Y001: SOVEREIGN_LATCH`; the coil swaps to `SAFETY_TRIP / DE-ENERGIZED` on stop. |
| **Factory preset keys** | Five hard-coded key blocks | `5 / 15 / 25 / 50 / 100 SEATS` membrane buttons (`setHmiSeats()`), with `.active` re-rendered by `updateSeatPresetsUI()`. |
| **Bilingual operator labels** | English terse, Japanese bracketed | e.g. `CYCLE PORT / 周期`, `MEMORY RSS / 占有`, `非常停止 E-STOP SYSTEM`, `AMORTIZATION LEDGER & CAPITAL GAUGES // 投資対効果`. |

---

## Key Features & Isolated UI Components

Each row is individually addressable: the identifier names the region of the page, not just a style.

| ID | Component | What it is |
| :--- | :--- | :--- |
| `CMP-01` | **Controller Status Header** | OMRON red/white badge, `Sysmac NJ501-MY // SOVEREIGN CLUSTER CONTROLLER` with `HMI VER 8.2`, the JP subtitle, the PWR/RUN/ERR/NVMe pilot cluster, `SCAN: 0.82ms`, `NODES: 23/23 LATCHED` and the RELAY ON/OFF button. |
| `CMP-02` | **E-Stop & Alarm Banner** | The mushroom button (`toggleEStop()`); when tripped, `#alarm-banner` appears with `【重大警報】 EMERGENCY STOP TRIPPED ... SAAS DRAIN FROZEN` and a `RESET INTERLOCK [復旧]` action. |
| `CMP-03` | **Line 01 Stations Panel** | `lg:col-span-4` apparatus list (`#station-list`) rendered by `renderStations()`: seven `STN-01..07` rows with a status lamp, replaced SaaS, port chip and ONLINE/INTERLOCKED label; selection raises an orange border. |
| `CMP-04` | **Station Inspector Sub-Panel** | The selected station's `#inspect-station-name`, `#inspect-port`, `#inspect-mem`, `#inspect-replaces` and `#inspect-desc`, with `運転中 [RUNNING]` in green. |
| `CMP-05` | **Digital Readout Blocks** | Four `.digital-meter` figures: `#readout-cloud` + `#readout-cloud-sub` (SST), static `RM 24.00` OpEx, `#readout-net` and `#readout-breakeven` + `#readout-capex-tier`. |
| `CMP-06` | **CAPEX Level Meter** | `LEVEL METER: CAPEX AMORTIZATION VELOCITY / 償却スピード` with `#bargraph-pct` and the 28-segment `#led-bargraph`, scaled 0M to 24M. |
| `CMP-07` | **Parameter Setup - Seats** | `TENANT WORKFORCE CAPACITY [座席数]` with `#display-seats`, five membrane presets and `#seatSlider` (5-100, step 5). |
| `CMP-08` | **Displaced Cloud Suites** | `#saas-toggle-grid` rendered from six `saasItems` (office, accounting, drive, Zapier, Notion wiki, Acrobat) with `accent-[#ffcc00]` checkboxes and `toggleSaasItem()`. |
| `CMP-09` | **Ladder Logic Rung** | `LIVE PLC LADDER LOGIC RUNG 0001 // 制御シーケンス`: rails, three contacts, `#rung-output-wire` and `#rung-coil`, with the boolean expression printed above. |
| `CMP-10` | **Operator Membrane Deck** | Footer with `#plc-status-text`, the serial `2026-MYS-NJ501`, `RE-SCAN AUDIT [再計算]` (`cycleAudit()`) and `COMMISSION APPLIANCE [設備導入]` (`commissionHardware()`). |

---

## Reference Material

Built from the prompt alone; no external reference images are archived for this theme.

---

## Files

- `index.html` — The single-file HMI: Tailwind CDN config for the `hmi` palette, the industrial CSS system (membrane, sunken, E-stop, LEDs, meter, slider, ladder), the cabinet markup with JP/EN labels, and the Web Audio relay/alarm engine, station catalog, financial engine and E-stop latch in vanilla JS.

---

## Notes

- `lang="ja-JP"` is set on `<html>` even though most copy is English; screen readers and font fallback will pick Japanese shaping, which suits the bilingual labels.
- The E-stop does more than glow: `toggleEStop()` also sets `isEStopTripped` and `calculateFinancials()` early-returns while tripped, so the readouts genuinely freeze at their last values.
- `cycleAudit()` flashes the scan time to `0.45ms` then back to `0.82ms` after 600ms and recalculates; it does not alter any other telemetry.
- `commissionHardware()` is an `alert()` confirming a queued manifest - there is no real order or navigation.
- The E-stop alarm banner is only styled with `animate-pulse`; the buzzer is a one-shot sawtooth through `playAlarmBuzzer()`, not a looping siren.
- The `SAAS DRAIN FROZEN` alarm copy is accurate to the code: while tripped, the financial engine does not run, so the cloud bill/net monthly figures stay frozen.
