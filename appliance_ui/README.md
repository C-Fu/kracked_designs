# HomeLAB.my | Industrial Appliance V8.2

A Dieter-Rams-flavoured appliance catalogue re-skinned as a sovereign on-premise infrastructure console, with honest grey chassis panels, one signal orange and a living amortization ledger.

---

## Original Prompt

> Generate a one page html mockup for an industrial appliance catalogue in the spirit of Dieter Rams, honest grey products with restrained orange accents and lots of negative space, with clear separation between UI components for AI reference.

> ⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.

The product framing is Braun / Rams; the surface treatment follows the seven 'Synthetic Logistics 024' neo-brutalist tiles in `references/` (concrete, Safety Orange, barcode bands, ISO-terminal micro-type).

---

## Design Language & System

The page borrows the Braun appliance-control tradition: a dark charcoal chassis, matte surfaces, square corners, a single signal orange that only appears on things you can press or must read first, and a mechanical switch or knob wherever a control would normally be a web button. Everything is a physical object, so every control has a top-light / bottom-shadow bevel and every panel is separated by a 1px hairline rather than a shadow gap.

The governing idea is 'honest hardware, honest numbers': the product story (a 1U appliance that replaces cloud SaaS) is told with the same grammar as the machine's own telemetry. A sticky spec header carries quorum, power draw and tax status; the left rail is the guest-service rack rendered as a list of mounted containers; the centre column is a real amortization calculator whose stat pillars and ledger update live; the footer is a daisy-chained status ticker. The neo-brutalist reference tiles supply the oversized numerals, the barcode-like mono strings and the orange-on-charcoal bands.

Density is deliberately consumer-grade in the marketing copy (a two-line hero, generous padding) but enterprise-grade inside the rack and the calculator, where mono type drops to 9-11px and every row is a table line.

### Colour Tokens

| Token | Hex | Used for |
| :--- | :--- | :--- |
| Braun Charcoal | `#121315` | Body background (`body`) and the main column substrate; the darkest surface in the stack. |
| Chassis Slate | `#18191C` | `.bg-braun-chassis` - the sticky header, the left rack, section panels and the hero card. |
| Braun Cream / Bone | `#ECE9E2` | Body text (`bone` #F4F3EF is the raised tint) and the active EXECUTIVE pill; the paper tone of the catalogue. |
| Panel Border | `#333740` | Every `border-braun-border` hairline separating header, rack rows, stat pillars and footer; also scrollbar thumb. |
| Signal Orange | `#FF5400` | Brand square in the logo, focus ring on the search input, primary '2-MIN EXECUTIVE BRIEFING' button, active rack row's left border, negative-figure emphasis. |
| ET66 Calculator Yellow | `#F4B400` | Breakeven pillar value, the left accent bar on the breakeven callout, section marker dot on the amortization calculator. |
| Indicator Green | `#10B981` | Quorum LED (`.animate-led` pulse), net-recovery figures, 3-year savings bar and the 'ALL HYPERVISOR VMS NOMINAL' footer line. |

### Type

Two Google families: `Plus Jakarta Sans` (400-800) for all prose and headings, and `Chivo Mono` (300-700, italic 400) mapped to Tailwind `font-mono` for every label, number, spec code and button. The header's fallback list also names JetBrains Mono and Consolas, but the loaded web font is Chivo Mono.

The display face is used tight (`tracking-tight`) and heavy (extrabold) for the hero, and the mono face carries all technical identity: `BRAUN INDUSTRIAL SPEC // 1U MULTI-TENANT NODE`, `APPLIANCE V8.2`, `TNB DRAW`, seat presets. Labels are 9-10px uppercase with wide tracking; figures are 2xl bold mono so they align like a calculator display. Nothing is rounded - `rounded-none` and `rounded-sm` (2px) are the only radii.

### Density & Materials

Surfaces are flat fills with a 1px `#333740` border and no blur shadows; depth comes from `shadow-braun-btn` (`inset 0 1px 0 rgba(255,255,255,0.08), 0 2px 0 #0D0E10`) on buttons and `shadow-braun-pressed` on active states, so a press physically moves 1-2px. The body carries a 24px `.industrial-grid` of 2% white hairlines, standing in for the concrete texture of the reference tiles without an image asset.

Hardware cues: `.speaker-grille` is a 6px radial-dot field used as a vent texture beside the rack header; the slider thumb is a 14x20px cream rectangle with a hard 1px black edge and a specular inset highlight; the status LEDs use `shadow-[0_0_8px_#10B981]` with a 2.4s opacity pulse (`@keyframes led-blink`). Scrollbars are 5px with a chassis track.

Density: the hero and stat band keep wide `p-5`/`p-8` breathing room, while rack rows and checkbox rows are `p-2.5`-`p-3` with 9-11px type and `divide-y` hairlines - a deliberately split register between the brochure and the machine.

---

## Visual & Material Translation

| Reference Element | Visual / Material Attribute | UI System Translation |
| :--- | :--- | :--- |
| **Braun radio / calculator chassis** | Matte charcoal body, no radii, single orange accent on the one functional control | `body` at #121315 with `bg-braun-chassis` panels, `rounded-none`/`rounded-sm` only, and #FF5400 reserved for the primary briefing button, active preset and selected rack row. |
| **Rams push-button with tactile travel** | Button body with hard bottom shadow and specular top highlight | `shadow-braun-btn` (`inset 0 1px 0 rgba(255,255,255,0.08), 0 2px 0 #0D0E10`) plus `active:translate-y-0.5` on every primary action. |
| **Appliance ventilation grille** | Densely perforated dot field next to the model name | `.speaker-grille` - `radial-gradient(circle, #2d313a 1.2px, transparent 1.2px)` at `6px 6px`, 12x4 element at 40% opacity in the rack header. |
| **Physical rocker / toggle switch** | Sliding thumb that fills with signal orange when on | `.rocker-switch` markup: checked state fills `input + .rocker-track` with #FF5400 and translates `.rocker-thumb` 18px to a cream thumb. |
| **Calculator keypad slider (ET66)** | Rectangular knob on a thin track with a black edge | `input[type=range]` thumb 14x20px `#ECE9E2`, `border: 1px solid #121315`, `border-radius: 1px`, on a 6px #24272D track with a #333740 border. |
| **Synthetic Logistics 024 barcode bands** | Dense mono strings and stacked numerals | Rack rows print `MEM: 1024 MB` chips and `PORT: 8080` codes in 9-10px Chivo Mono, and the header bar stacks `QUORUM`, `TNB DRAW`, `DIGITAL SST` readouts as bordered micro-chips. |
| **Safety Orange hazard band on a black spread** | A saturated band used only for the critical label | Orange only reaches full saturation on the `[ARCHITECTURAL FORMULATION 01]` pill (with `bg-braun-orangeMuted` at 10% and `border-braun-orange/30`) and the primary CTA. |
| **Concrete texture of the reference prints** | Grain and grout lines behind the object | `.industrial-grid` - two 1px linear gradients at `rgba(255,255,255,0.02)` on a 24px grid, applied to `<body>`. |
| **Metered equipment spec plate** | Serial, power draw and voltage engraved in mono | Sticky header readouts: `QUORUM: 23 / 23 OK`, `TNB DRAW: 65W @ RM 24.10/MO`, `DIGITAL SST: 0% EXEMPT`, with the `POWER CYCLE` action producing a `WARM CYCLING...` label for 900ms. |

---

## Key Features & Isolated UI Components

Each row is individually addressable: the identifier names the region of the page, not just a style.

| ID | Component | What it is |
| :--- | :--- | :--- |
| `CMP-01` | **Hardware Spec Header** | Sticky `<header>` with the logo square, `APPLIANCE V8.2` chip, three telemetry chips (`#quorum-stat`, TNB draw, SST), an EXECUTIVE / SYSADMIN mode toggle (`#view-exec-btn`, `#view-sys-btn`) and a `POWER CYCLE` button wired to `rebootSimulation()`. |
| `CMP-02` | **Guest Services Rack** | Left `<aside>` listing 12 mounted services rendered by `renderServicesList()` into `#service-list-container`, each row with an online LED, hook copy, the SaaS it replaces and a memory chip; filtered live by `#service-search`. |
| `CMP-03` | **Hero Dispatch** | The `THE POWER OF A DATACENTER.` headline block with the spec pill, body paragraph and three hardware buttons: two-minute briefing, launch Nextcloud cluster, download PDP-A audit PDF (all routed through `triggerAction()`). |
| `CMP-04` | **Stat Pillars** | Three-column band: live ticking tax saved (`#live-tax-saved`, +1-3 every 3.8s), sovereign isolation 100.0%, and breakeven `#matrix-breakeven-banner` with the retained-per-month line, all updated by `calculateFinancials()`. |
| `CMP-05` | **Seat Selector** | Headcount module with MICRO / GROWING / MID-MARKET preset buttons (`#preset-5`, `#preset-15`, `#preset-50`), the linear `#seat-slider` (1-100) and a live `#seat-display` orange badge. |
| `CMP-06` | **Cloud Replacement Checklist** | Four `.accent-braun-orange` checkboxes (`#check-office`, `#check-accounting`, `#check-storage`, `#check-auto`) that each price a seat- or company-based SaaS bill and call `calculateFinancials()` on change. |
| `CMP-07` | **Amortization Ledger** | Right-hand card with gross SaaS incl. 8% SST, homelab OpEx, net monthly recovery, tiered CapEx (`#calc-capex-tier`), a yellow-barred breakeven callout and the 3-year cumulative bar. |
| `CMP-08` | **Hardware Runbook Inspector** | Bottom section populated by `renderInspector()`: service identity, the displaced cloud product, SLA uptime, container port and an `OPEN SERVICE CONSOLE` button that flashes `ROUTING TO ...` in the quorum chip. |
| `CMP-09` | **Status Ticker Footer** | Footer strip with daemon LED, RAM 14.2/32 GB, `STORAGE: 4.8 TB ZFS RAID-Z1` and the design credit `DIETER RAMS 1968 / BRAUN ET66`. |

---

## Reference Material

- `appliance_ui/references/neo-brutalist-tile-1.webp` — Tall orange, black and bone wayfinding bands: a giant '024', a barcode logistics label, a polymer-50 specification card and an F4 routing-gate ticket on concrete.
- `appliance_ui/references/neo-brutalist-tile-2.webp` — A black-and-orange 'SAFETY HAZARD OVERRIDE MODULE' poster: giant 024 numeral, plotted data stream, boarding-pass barcode block.
- `appliance_ui/references/neo-brutalist-tile-3.webp` — An open black data dossier spread titled 'DARK NODE' with a white grid and an orange 'ISOLATION_PROTOCOL' band.
- `appliance_ui/references/neo-brutalist-tile-4.webp` — A printed 'Synthetic Logistics / DESIGN & DATA BIENNALE 024' cargo-receipt ticket with barcode strips and an orange access-control zone.
- `appliance_ui/references/neo-brutalist-tile-5.webp` — A cylindrical concrete wayfinding wrap reading 'ZONE F -> / SECTOR G-9' with an orange arrow band and barcodes.
- `appliance_ui/references/neo-brutalist-tile-6.webp` — A black SL24 access card on a lanyard, orange clearance sticker, laid on a tank-tread texture.
- `appliance_ui/references/neo-brutalist-tile-7.webp` — The 'Logistics Manifesto' editorial page: 12-column grid plate, embossed SL24, orange hex labels and macro photographs of hardware.

---

## Files

- `index.html` — The full single-file appliance console: Tailwind config, industrial CSS utilities, header, rack, calculator, ledger, inspector and the service registry plus financial engine in vanilla JS.

---

## Notes

- The brand story is Malaysian (TNB tariff, 8% Digital SST, PDPA 2010, MYR), so the padding figures and the `RM` currency are part of the design, not placeholders.
- The EXECUTIVE / SYSADMIN toggle only restyles the two pill buttons (`setViewMode`); it does not switch a data view or hide any panel.
- `DOWNLOAD AUDIT PDF (PDPA-2010)` does not generate a PDF - it writes `EXPORTING PDF...` into the quorum chip for 1.5 seconds.
- `OPEN SERVICE CONSOLE` and `POWER CYCLE` are both simulations that write a status string into `#quorum-stat` and restore it on a timer.
- The `fontFamily` comment mentions Inter/JetBrains Mono but the loaded families are Plus Jakarta Sans and Chivo Mono.
- The `references/` folder holds only the neo-brutalist art tiles; there are no appliance product photographs.
