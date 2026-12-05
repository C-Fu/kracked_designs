# HOMELAB.MY // Industrial Telemetry Console v2.4

A phosphor-green terminal rack: 23 nodes on the left, a live amortization matrix on the right, and a CRT curtain of scanlines and vignette over all of it.

---

## Original Prompt

> Generate a one page html mockup for an industrial telemetry CRT terminal rack, phosphor-green readouts with amber alerts and scanline texture, dense with scrolling logs and gauges, with clear separation between UI components for AI reference.

> ⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.

No reference images are archived. The model is a 1990s rack-mount terminal app mirrored onto a CRT: a fixed diagnostic ribbon, a bezel toolbar, a split rack/inspector console, and a kernel-log stream at the bottom.

---

## Design Language & System

The page is a fixed, full-height application window rather than a scrolling marketing page: `min-h-screen flex flex-col`, a sticky header of three stacked ribbons (diagnostic, bezel toolbar, mode deck), a `flex-1` 12-column console and a one-line footer. On desktop nothing scrolls except the rack list and the main column, which is exactly how a terminal app behaves.

Everything is phosphor. The body sets `color: #00ff66` with a `text-shadow: 0 0 4px rgba(0,255,102,0.45)`, so green is the default ink, not a highlight - any text without an explicit colour glows. Amber is the alert/attention channel (breakeven figures, ampersand keys, timers), red is reserved for costs and error segments, and white (`#d6edd9`, a warm-off white) is used for headings that must outrank the green field.

The CRT is a layer, not a background: `.crt-overlay::before` paints a 3px scanline gradient at 65% and `.crt-vignette::after` adds a radial darkening at 65% outward, both fixed and `pointer-events: none`. The header toggle removes both classes, so the page has a genuine 'screen off/on' mode. Density is achieved by a 1px grid: every panel is `border-tele-border` (#1c2820) with `divide-y` hairlines, and labels sit at 9-10px.

### Colour Tokens

| Token | Hex | Used for |
| :--- | :--- | :--- |
| Telemetry Pitch | `#050806` | The main `<main>` column and nested inset blocks; the darkest green-bias black. |
| Carbon | `#090D0A` | Header, left rack and inspector section - the chassis surface. |
| Surface | `#111713` | Instrument chips in the header, the three gauge pillars and the matrix cards. |
| Rack Border | `#1C2820` | Every hairline (`border-tele-border`), `divide-y` rules and the scrollbar thumb. |
| Phosphor Green | `#00FF66` | Default text, logo square, live ticker, breakeven LED cells, link hover glows and `glow-green` emphasis. |
| Amber Alert | `#FFB000` | Breakeven value, selector thumb, uptime clock, `[REBOOT_DAEMON]`, tour and preset buttons - anything that wants attention without alarm. |
| Fault Red | `#FF3344` | Monthly cloud bill and the 36-month cloud bar; the top of the LED scale. |
| Dim Green | `#4F6B58` | All secondary labels and captions (`text-tele-dim`); recedes into the CRT. |

### Type

Two families: `Chivo Mono` (300-700, italic 400) is the default body face and is mapped to Tailwind `font-mono` and the `<body>` itself; `VT323` is mapped to `font-crt` and used only for the `HL` logo tile. The comment in the head still mentions Space Mono, but the loaded families are Chivo Mono and VT323.

There is almost no size hierarchy beyond 9-10-11-12px mono labels and a 3xl hero: `text-[10px]` for tags and row captions, `text-xs` for rows and buttons, `text-sm` for section titles, `text-2xl` for gauges. Uppercase with `tracking-wider` or `tracking-widest` is applied to every label, which is what makes the page read as a machine readout rather than prose.

### Density & Materials

CRT effects are the material: scanlines every 3px at 0.35 opacity, a vignette that darkens 35% of the radius, a 4px phosphor text-shadow on the body and dedicated `.glow-green` / `.glow-amber` (6px + 14px) and `.box-glow-*` (inset 10px + outer 10px) utilities. Surfaces are otherwise flat fills with dashed (`#203527`) or solid hairlines - no gradients, no rounded corners.

Gauge hardware: the LED meter is `.led-meter-cell` - a 6x12px block with 2px gaps, idle at `#15241b`, lit in green/amber/red with a 4px box-shadow glow. The range slider has a 6px track outlined in phosphor green and an amber 10x18px thumb, so dragging feels like moving a fader on an outboard unit. Scrollbars are 6px, `#090d0a` track with a dashed left border and a green-bordered thumb.

Live texture: a blinking block cursor (`.term-cursor`, 1s), an `animate-pulse` telemetry link dot, an `animate-ping` daemon dot and a 3.5s savings ticker. The page never fully settles, which is the honest read of a telemetry console.

---

## Visual & Material Translation

| Reference Element | Visual / Material Attribute | UI System Translation |
| :--- | :--- | :--- |
| **Phosphor CRT monitor** | Green ink blooming on a dark tube | `body` at #050806 with `color: #00ff66` and a 4px green text-shadow; headings switch to a warm off-white so the storm of green still has a top level. |
| **Scanline and tube curvature** | Fine horizontal raster and edge falloff | `.crt-overlay::before` (3px repeating scanline, 65% opacity) plus `.crt-vignette::after` (radial transparent to black at the edge), both fixed layers and both removable with `toggleCRT()`. |
| **Rack-mount chassis** | Stacked 1U bezels with indicator labels | Three header ribbons at #090d0a/#0d130f separated by `border-b`, a `[REBOOT_DAEMON]` amber button, and a `QUORUM: 23/23 ONLINE` chip that flips to `CYCLING_PODS...` on click. |
| **Node inventory spreadsheet** | Rows of name, port, replaces, memory | `#rack-list-container` grouped by `group` headers (e.g. `01 // OFFICE & COLLAB`) with a `>_` terminal filter prompt (`#node-filter-input`) searching name, group and replaces. |
| **Segmented LED level meter** | A row of small blocks that lights toward danger | `renderLedBar()` emits 20 `.led-meter-cell` spans; count derives from breakeven (`(1 - months/24) * 20`), the first 12 green, 5 amber, 3 red. |
| **CRT console log** | Timestamped kernel lines scrolling | `appendTerminalLog()` prepends a `[HH:MM:SS]` stamp with a green `hypervisor_exec:` label, keeps the last five lines, and is fed by reboots, node selection and quick actions. |
| **Retro terminal slider** | Fader with a block thumb | `input[type=range]` styled with a green-outlined track and an amber glowing thumb; `oninput="onSeatInput(this.value)"` calls `calculateMatrix()`. |
| **Amber alarm channel** | Amber only where a figure must be flagged | Breakeven numbers, uptime clock, preset warning state and `INCLUDING ...` sub-captions use `text-tele-amber` and `glow-amber`; AMBER buttons invert to black-on-amber on hover. |

---

## Key Features & Isolated UI Components

Each row is individually addressable: the identifier names the region of the page, not just a style.

| ID | Component | What it is |
| :--- | :--- | :--- |
| `CMP-01` | **Diagnostic Ribbon** | 10px top strip: `[NODE_ID: HOMELAB-MY-KL01]`, latency to MYIX-KUL, kernel string, TNB tariff, a UTC clock (`#live-time-utc`, 1s tick) and a pulsing `TELEMETRY_LINK_ESTABLISHED` dot. |
| `CMP-02` | **Bezel Toolbar** | `HL` logo tile, `HOMELAB.MY // TELEMETRY CONSOLE` title with the `BUILD 2026.11-RC2` chip, then the `QUORUM`, `UPTIME`, `DIGITAL SST` chips and RELAY SFX / CRT RASTER / `[REBOOT_DAEMON]` controls. |
| `CMP-03` | **Mode Deck** | Second header ribbon with `[1] BUSINESS_EXECUTIVE_AUDIT`, `[2] SYSADMIN_TOPOLOGY` (`setTab()`) and `[3] RUN_2MIN_EXECUTIVE_SCAN` (`runQuickTour()`), plus MEM/ZFS stats. |
| `CMP-04` | **Cluster Rack Inventory** | The `lg:col-span-4` left rail: a `>_` search prompt (`#node-filter-input`), grouped node rows from `renderRackList()` (status dot, hook, replaced SaaS, port, memory) and a footer naming the selected shortname. |
| `CMP-05` | **Three Gauge Pillars** | Hero-adjacent band of three readouts: `#live-tax-ticker` (RM 2,000,034, +1-3 every 3.5s), local data residency 100.00% and `#gauge-breakeven` / `#gauge-monthly-save` from `calculateMatrix()`. |
| `CMP-06` | **Amortization Matrix Inputs** | Workforce card with `[MICRO (5)] / [GROWING (15)] / [MID-MARKET (50)]` (`setSeats()`), `#seat-range` and `#seat-badge`, plus `#saas-checklist` rendered from `saasCategories` (8 seat/company items) via `renderSaaSToggles()`. |
| `CMP-07` | **Recovery Ledger** | `[FINANCIAL RECOVERY AUDIT]` card showing cloud bill + SST, homelab OpEx RM 24.10, `#calc-net-monthly`, CapEx tier (`#calc-capex`), the `#calc-breakeven-pill` and the `#led-meter` bar. |
| `CMP-08` | **36-Month Comparison** | ASCII-style bar pair: red `CLOUD` bar fixed at 100% with a `RM 58.8K` label and a green `HOMELAB` bar whose width is computed (`#bar-homelab-width`), plus `#calc-3yr-savings`. |
| `CMP-09` | **Runbook Inspector** | Bottom section: three cards rendered by `renderInspector()` (identity + SLA, replaced SaaS + ZFS path, port + launch), each `[LAUNCH ...]` button calling `launchSocketDirect()`. |
| `CMP-10` | **Kernel Log Stream** | `#terminal-log-output` seeded with three init/wireguard/caddy lines and appended by every action through `appendTerminalLog()`, capped at five rows. |
| `CMP-11` | **Status Ticker Footer** | One-line footer with the `DAEMON_PID: 1042` ping dot, RAID-Z1 scrub pass, UPS battery and `ALL SYSTEMS OPERATIONAL` in glowing green. |

---

## Reference Material

Built from the prompt alone; no external reference images are archived for this theme.

---

## Files

- `index.html` — The single-file console: Tailwind CDN config for the `tele` palette, CRT/glow/LED CSS, three header ribbons, the split rack and matrix, inspector and log, the Web Audio relay-click engine and the full 23-node cluster registry with the amortization engine.

---

## Notes

- The manifest palette lists `#1C2820` as a colour token while the file uses it as `tele.border` - it is the hairline/rack colour, not an ink colour, which is why the page still reads as green-on-black.
- The left tab deck (`setTab('executive'|'sysadmin')`) only restyles the two buttons and appends a log line; it does not change which panels are shown.
- `[DOWNLOAD SME AUDIT MEMO]` and `[VERIFY PDPA 2010 COMPLIANCE]` never produce a file or a download; both append a log line through `triggerQuickAction()`. `[COMMISSION HOMELAB CLUSTER SPECIFICATION]` reuses the same `triggerQuickAction('launch')` path and only logs a dispatch line.
- `runQuickTour()` selects Nextcloud, logs a line and smooth-scrolls to `#node-inspector-pane`; it is a two-second shortcut, not a timed tour.
- The 36-month cloud bar is hard-coded at `width: 100%` while the homelab bar's width is computed against it, so the two bars never both rescale to the numeric values.
- The header says 23 nodes and the registry groups them into office, dev, media and other categories; the number in `CLUSTER RACK INVENTORY (23 NODES)` is copy, not a live count of filtered rows.
