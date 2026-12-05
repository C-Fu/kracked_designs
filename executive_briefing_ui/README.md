# Executive Briefing // Sovereign SME Infrastructure Audit (Report No. 2026-B8)

A printed-board-paper feasibility audit: Newsreader serif headlines, brass and copper rules, and a CFO-grade ledger that actually pays back in 6.7 months.

---

## Original Prompt

> Generate a one page html mockup for a warm executive editorial hardware briefing, a printed-report feel with serif headlines and dense infrastructure data, with clear separation between UI components for AI reference.

> ⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.

No reference images are archived for this theme; the editorial register (report number, folio bar, dispatch/section numbering, colophon) is the design language the page itself declares.

---

## Design Language & System

The page is built as a physical document rather than a dashboard: a circulating report with a folio masthead (report number, circulation line, live status dot), a running header with currency control and an EXPORT MEMORANDUM button, and three numbered sections - Dispatch 01, Ledger Section 02, Portfolio Dossier 03 - separated by single hairlines. The tone is a management consultancy's confidential brief, so the warmth comes from the paper palette and the type, not from decoration.

Warmth is deliberately low-contrast: nothing is pure white or pure black. The base is a cool near-black slate (#0d1317) and cream (#f5f2eb) is used as ink, so the page reads like a printed sheet photographed under museum lighting. Colour earns its place only as editorial punctuation - copper for section markers and figures of action, brass for the hardware line item, emerald for retained value, crimson for the cloud bill - and every one of those colours is repeated in the chart legend so the mapping survives colour-blindness.

Density is 'dense data, calm page'. Heads are serif at display sizes with generous leading; the numbers underneath are set in JetBrains Mono at 11-13px with tabular alignment and hairline row dividers. The result is a briefing you can skim for the headline and audit line by line.

### Colour Tokens

| Token | Hex | Used for |
| :--- | :--- | :--- |
| Pitch | `#090D0F` | Page background (`bg-paper-pitch`) under the sticky header; the darkest layer in the stack. |
| Base Paper | `#0D1317` | Body substrate (`bg-paper-base`), header bar and footer colophon; the printed sheet the report sits on. |
| Panel | `#12191F` | Every `bg-paper-panel` card: the KPI sidebar, seat/SaaS variables, the CFO Operating Ledger and dossier cards. |
| Elevated | `#172027` | Net-free-cash-flow row highlight (`bg-paper-elevated`), the modal body and inset data blocks. |
| Border | `#222D36` | All `border-paper-border` hairlines dividing sections, ledger line items, chart frame and footer. |
| Cream Ink | `#F5F2EB` | Headline and primary body colour (`text-paper-cream`); the ink of the report. |
| Muted Type | `#8E968F` | Captions, labels, formula strings and secondary prose (`text-paper-muted`). |
| Copper | `#D97736` | Section markers (DISPATCH / LEDGER / PORTFOLIO), primary CTA button, chart crossover dot, active preset. |
| Emerald | `#45B18A` | Retained capital KPI, net free cash flow and the sovereign line on the amortization chart. |

### Type

Three families, each with one job: `Newsreader` (serif, with an italic cut as `.font-serif-italic`) carries every headline and the numeric emphasis inside the ledger; `Plus Jakarta Sans` carries body copy and the service/risk prose; `JetBrains Mono` carries all labels, formulas, tickers, tabular figures and the chart's axis text. The eyebrow labels are mono at 10-11px with `tracking-widest` and are always uppercase - the typographic signal for 'this is metadata'.

Display sizes are modest (3xl-5xl) but the italic subhead in the hero is used as a sentence-level emphasis, so the opening reads: straight serif claim, italic serif qualifier, sans body. Section headings run `text-2xl`/`text-3xl` serif at font-medium rather than bold, which keeps the report tone from tipping into marketing.

### Density & Materials

Depth is paper, not glass: cards are flat `#12191F` panels with a single 1px `#222D36` hairline and `<svg>` icons drawn as thin strokes; the only shadow is on the floating dossier modal (`bg-black/80 backdrop-blur-sm` scrim). Hover states shift border colour to `borderLight` (#313E4A) or copper, never translate or scale, so nothing jumps off the page.

The chart is the one hand-drawn artefact: a 340x120 SVG with a dashed mid guide, a crimson cumulative-SaaS line, an emerald CapEx+OpEx line, and a copper dashed vertical marker plus dot at the breakeven month, drawn by `renderChart()`. It is the same figure whether the currency is MYR or USD.

Print is treated as a first-class material: a `@media print` block forces `#ffffff` ground and `#1a1a1a` ink, hides `.no-print` controls, and re-maps each `paper` token to a print-safe colour (copper to #a3480e, emerald to #155e42, brass to #7d5e12), so the briefing exports as a light document rather than a dark-mode smear.

---

## Visual & Material Translation

| Reference Element | Visual / Material Attribute | UI System Translation |
| :--- | :--- | :--- |
| **Printed management report** | Numbered sections, folio line, circulation banner | A sticky folio bar printing `REPORT NO. 2026-B8`, `CIRCULATION: CONFIDENTIAL (C-SUITE & MANAGING DIRECTORS)` and a live green status dot above the masthead. |
| **Board paper letterhead** | Two-weight wordmark with an italic tail | `HomeLAB` in serif next to an italic copper `.my`, followed by a mono `SOVEREIGN INFRASTRUCTURE AUDIT` chip. |
| **Editorial pull-quote** | Oversized italic serif on a copper rule | The `DISPATCH 01` blockquote is set in `font-serif italic text-lg/xl` with a 2px `border-l-2 border-paper-copper` and a mono citation line. |
| **Auditor's balance sheet** | Labelled line items with a highlighted net row | The CFO Operating Ledger lists cloud bill, OpEx, net cash flow, CapEx, breakeven and 3-year return with `border-t` rules and an elevated `bg-paper-elevated` net row. |
| **Engineering trajectory plot** | Two trend lines crossing at the payback point | `renderChart()` draws crimson SaaS spend and emerald owned hardware on a dashed grid and marks the crossover with a copper dot and `Month N` label. |
| **Manila dossier card index** | Categorised cards that open a memo | Nine dossier cards render category, title, hook, displaced cloud tool and port, and each opens `#modal-dossier` with summary, risk and container runbook. |
| **Central-bank currency ticker** | Toggle between home and reporting currency | The MYR / USD pill calls `setCurrency()`, which re-formats every figure through `formatMoney()` at FX_RATE_USD = 0.225 and re-renders the dossier. |
| **Confidential stamp** | A discreet certification mark | The ledger header pairs a mono `AUDITED` chip (emerald on a 10% emerald wash) with a `FINANCIAL RECOVERY STATEMENT` eyebrow. |
| **Colophon page** | Publisher, cities, distribution restriction | The footer prints `HOMELAB.MY ADVISORY GROUP`, Kuala Lumpur / Penang / Johor Bahru, and `STRICTLY FOR EXECUTIVE EVALUATION`. |

---

## Key Features & Isolated UI Components

Each row is individually addressable: the identifier names the region of the page, not just a style.

| ID | Component | What it is |
| :--- | :--- | :--- |
| `CMP-01` | **Folio Masthead** | Sticky `<header>` with a mono folio bar (report number, circulation, TNB benchmark, live status) over the serif wordmark, a MYR / USD currency toggle (`#btn-currency-myr`, `#btn-currency-usd`) and the EXPORT MEMORANDUM print action (`.no-print`). |
| `CMP-02` | **Dispatch 01 - Investment Thesis** | The hero section: copper `DISPATCH 01` eyebrow, a serif headline with an italic subhead, the body paragraph about replacing rent with owned plant, and a ruled pull-quote with its citation. |
| `CMP-03` | **KPI Sidebar** | An `lg:col-span-4` panel showing Retained Capital (`#kpi-retained-capital`, ticking up every 4s), Median Payback Milestone (`#kpi-payback-months`) and the sovereignty claims, with a mono footer line. |
| `CMP-04` | **Corporate Headcount Control** | `#seat-slider` (5-100 seats), a `#val-seat-counter` copper figure and three editorial preset buttons (`#preset-5`, `#preset-15`, `#preset-50`) wired to `applySeatPreset()` and `updatePresetButtons()`. |
| `CMP-05` | **Replaceable Subscription Matrix** | `#saas-catalog-container` renders eight categories (office, accounting, storage, automation, wiki, publishing, ecommerce, PDF) as `.editorial-checkbox` rows with price, sovereign replacement and a `Select All` link (`toggleAllSaaS(true)`) plus per-item `toggleSaaS()`. |
| `CMP-06` | **CFO Operating Ledger** | The audited balance-sheet card: `#ledger-cloud-gross` with its SST sub-line, `#ledger-homelab-opex`, `#ledger-net-monthly`, `#ledger-hardware-capex`/`#ledger-appliance-model`, `#ledger-breakeven-months` and `#ledger-3yr-savings` with a net-ROI percentage - all recomputed by `calculateLedger()`. |
| `CMP-07` | **Amortization Trajectory Chart** | `<svg id="amortization-chart">` drawn by `renderChart()`: dashed grid, crimson cloud-spend line, emerald owned-hardware line, copper crossover marker and `#chart-crossover-text` caption. |
| `CMP-08` | **Dossier Entry Point** | The copper `Examine Sovereign Technical Architecture` button that calls `scrollToDossier()` and smooth-scrolls to `#section-dossier`. |
| `CMP-09` | **Portfolio Dossier Grid** | `#dossier-grid`: nine `editorial-card` dossier tiles rendered by `renderDossierGrid()` from the `sovereignDossier` array, each with category, active dot, title, hook, displaced tool and on-premise port. |
| `CMP-10` | **Feasibility Memo Modal** | `#modal-dossier` opened by `openModal(id)` and closed by `closeModal()` or Escape: executive overview, SaaS-vs-stack comparison, risk paragraph and a container runbook block (image, memory, port). |
| `CMP-11` | **Editorial Colophon** | Footer with publisher, the three Malaysian cities and the distribution restriction, styled as the last printed line of the report. |

---

## Reference Material

Built from the prompt alone; no external reference images are archived for this theme.

---

## Files

- `index.html` — The complete one-page briefing: Tailwind config, serif/mono type system, folio header, three numbered sections, the dossier modal, print styles and the SaaS catalog, ledger engine and SVG chart in vanilla JS.

---

## Notes

- The FX rate is a hard-coded constant (`FX_RATE_USD = 0.225`), so the USD view is a fixed conversion, not a live rate; it rounds to whole dollars in most places but keeps two decimals for OpEx and net flow.
- The retained-capital KPI is seeded at RM 2,000,034 and incremented by a random 1-5 every 4 seconds; it is a display ticker, not a calculation.
- `updatePresetButtons()` looks up `preset-5` twice (once via a ternary that always resolves to `preset-5`); the visible result is still correct.
- Export uses `window.print()`. The print stylesheet inverts the page to a light ground, which makes `EXPORT MEMORANDUM` a genuine browser-print action rather than a simulated one.
- The dossier is presented as a nine-item portfolio, but only the first few entries' full copy is visible in the card grid; the modal reveals the rest.
