# Forensic Financial Audit Ledger

A Malaysian software-tax audit statement built as a neo-brutalist paper dossier: zero-radius tables, 2px black rules, tabular ringgit figures, a hard-shadow audit table and a printable memo.

---

## Original Prompt

> Create an interactive HTML mockup for a forensic financial audit ledger that compares perpetual foreign SaaS rental with one-time depreciable on-premise hardware capital. Style it as a strict neo-brutalist printed dossier: pure black borders, zero rounded corners, oversized tabular figures, inverted black-and-white blocks and a printable audit memo, with Malaysian digital tax (SST) and PDPA 2010 framing.

> ⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.

The reference images are pages from a neo-brutalist brand system (SYNTHETIC LOGISTICS SL24) - type specimen, colour scheme, logotype - filed under `references/` and used for their black-plus-orange-stamp graphic language rather than for any audit content.

---

## Design Language & System

This page is a printed document that can be operated. The status banner reads [AUDIT-LEGAL] MALAYSIAN PDPA 2010 SOVEREIGNTY REPORT with a reference number and a 23/23 quorum, the headline is FORENSIC BALANCE-SHEET AUDIT in a heavy Syne caps face, and the sections are numbered like exhibits: Table 1.0, Schedule C, Diagram 2.0, Schedule D. Everything is set as if it were going to be stapled, stamped and filed.

The design language is strict neo-brutalism, and the strictness is enforced in CSS rather than by convention: * { border-radius: 0 !important; } kills every rounding on the page, and borders are 2px or 4px solid of the ink colour only. There are no soft shadows; the only shadow is the 3px hard offset on .btn-brutal, which grows to 4px on hover and collapses to zero while the button translates 2px into the page. Inversion is the key action state: black blocks become white, and the elevation is done with typography, rules and fill blocks rather than depth.

The page supports a true reverse mode, .dark-monolith, which swaps the entire token set - paper white becomes #080808, ink becomes #f4f4f5, the accent orange shifts from #ff5500 to #ff6622 - so the dossier can be read as a white-on-black audit. Yellow (#fff01f) is reserved for the one thing that must be seen first: the live cumulative-savings counter, the net-retained figure and the breakeven milestone.

The content is a working model: seven SaaS line items with unit costs and seat multipliers, an 8% SST layer, a power opex figure, a one-time capex band that steps with headcount, a breakeven horizon, a 36-month recovery and a seven-node fleet ledger. It is a spreadsheet that refuses to look like one.

### Colour Tokens

| Token | Hex | Used for |
| :--- | :--- | :--- |
| Paper | `#f8f9fa` | page background (--bg-color) and the sheet the dossier is printed on |
| Panel | `#ffffff` | every section card and table cell body (--panel-bg), kept white so the 2px rules do all the separating |
| Ink | `#000000` | all borders, text and the black highlight blocks (--border-color / --highlight-bg); the only structural colour |
| Evidence Yellow | `#fff01f` | the live savings counter, the net-retained box and the breakeven figure - the marks a reader must find first (--accent-yellow) |
| Countdown Orange | `#ff5500` | the SST-avoided subtotal and the crossover tag on the accrual plot (--accent-orange) |
| Annotation Grey | `#71717a` | secondary captions, footnotes and axis labels (--muted-gray) |
| Rule Grey | `#e4e4e7` | thin internal grid rules inside tables where 2px would be too loud (--grid-line) |

### Type

Syne (700/800) is the display face and is used only for the headline and the few section headings that need a poster voice - wide, slightly condensed caps that hold up at 3xl to 5xl. Space Grotesk (500/700/900) carries body copy and sub-headings. JetBrains Mono is the document face: every label, table header, figure, footnote and button caption, with font-variant-numeric: tabular-nums (.tabular-numbers) so columns of ringgit values align digit for digit. Uppercase mono labels with wide tracking are what make the page read as an audit rather than a landing page.

### Density & Materials

Density is enterprise and fully tabular: a masthead, a headcount calibrator with four presets and a raw slider, a seven-column audit table with a subtotal footer, a four-box ledger with a breakeven banner, a 36-month plot with a verdict box, a seven-row fleet accordion and a footer statement.

Materials are paper and ink. Fills are flat (#ffffff, #000000, #fff01f), borders are 2px or 4px solid black with no radius, and the range input is a stark 8px track with a rectangular 24x16 thumb. There is a print stylesheet: @media print forces white paper, black ink, hides .no-print controls and removes every shadow, so RECONCILE / PRINT AUDIT MEMO produces a clean hand-out of the actual numbers.

---

## Visual & Material Translation

| Reference Element | Visual / Material Attribute | UI System Translation |
| :--- | :--- | :--- |
| **Statutory audit report** | A filed report has a reference, a quorum and a legal banner | An inverted status bar with [AUDIT-LEGAL], the PDPA 2010 line, REF: AUD-2026-MYS-KL01 and [QUORUM: 23/23 ONLINE] |
| **Numbered exhibits** | Audit evidence is tabled and scheduled | Sections labelled like a filing: Table 1.0, Schedule C (capital recovery), Diagram 2.0 (accrual plot) and Schedule D (appliance fleet) |
| **Strict neo-brutalism** | No rounding, no gradients, no soft shadows | * { border-radius: 0 !important; } with 2px/4px black borders and a single hard 3px offset shadow on buttons |
| **Physical button press** | A stamp or stapler moves the paper | .btn-brutal translates -1px on hover with a 4px shadow, then +2px on active with the shadow removed |
| **Inverted evidence blocks** | Key findings are printed white-on-black | Black highlight bars for table headers and status rows, and a reverse .dark-monolith theme that swaps every token for a black dossier |
| **Ringgit figures** | Money in an audit is columnar | .tabular-numbers sets tabular-nums in JetBrains Mono so every deca-decimal value lines up down the table and the ledger |
| **Live accrual** | Savings keep accumulating while the report is open | A 3.5s setInterval adds 1 to 3 ringgit to the [CUMULATIVE SOFTWARE TAX RETRACTED] counter, from a starting figure of RM 2,000,034 |
| **36-month accrual plot** | A verdict needs one diagram | An SVG on a 360px viewBox draws a red cloud-cumulative line, a current-colour homelab amortised line, dashed month calipers and an orange crossing marker with a [BE: Mx] label |
| **Printable memo** | Audit output is a document you hand over | window.print() on [REC] PRINT AUDIT MEMO, with a print stylesheet that strips shadows and colour blocks for black-on-white output |

---

## Key Features & Isolated UI Components

Each row is individually addressable: the identifier names the region of the page, not just a style.

| ID | Component | What it is |
| :--- | :--- | :--- |
| `CMP-01` | **Audit Masthead** | The 4px-bordered header: inverted status banner (PDPA, reference, quorum), the HL.MY monogram, the FORM 10-K SOVEREIGN INFRASTRUCTURE LEDGER kicker and the FORENSIC BALANCE-SHEET AUDIT headline in Syne. |
| `CMP-02` | **Live Savings Counter** | The bordered panel with [CUMULATIVE SOFTWARE TAX RETRACTED (20+ SMES)] and #live-tax-counter in yellow-orange tabular figures, incremented by the accrual ticker. |
| `CMP-03` | **Audio & Reverse Controls** | The no-print control pair: #btn-audio toggling the mechanical click SFX label between ON and MUTED, and #btn-contrast flipping the dark-monolith theme. |
| `CMP-04` | **Headcount Calibrator** | VARIABLE 01: a range slider from 1 to 100 units, a [CURRENT AUDIT SIZE: N SEATS] yellow tag, and four .btn-brutal presets for 05 MICRO / 15 SME / 50 MID-CORP / 100 CAMPUS. |
| `CMP-05` | **SaaS Replacement Matrix** | [TABLE 1.0] with seven columns (#, SaaS service and alternative, sovereign on-prem replacement, unit cost, gross monthly, 8% SST, interception status) rendered into #audit-table-body. |
| `CMP-06` | **Interceptor Toggle Row** | The per-row toggle (toggleSaaSRow) that strikes a service from the audit and immediately recomputes the table footer, ledger and plot. |
| `CMP-07` | **Table Subtotal Footer** | The [AUDIT FINDING NOTE 04] block beside the three-line subtotal: NET DISPLACED SOFTWARE BILL, + 8% DIGITAL SST AVOIDED in orange, and the underlined GROSS CLOUD TENANCY LEAKAGE. |
| `CMP-08` | **Capital Recovery Ledger** | SCHEDULE C: four bordered boxes (monthly cloud drain, local electricity opex, the yellow net-retained box, and the one-time capex with its tier label), then the breakeven banner with the 36-month recovery. |
| `CMP-09` | **Accrual Plot** | [DIAGRAM 2.0] the inline SVG #brutalist-chart with month calipers, a cloud line, a homelab line, a yellow crossing square and the crossover tag, followed by the legend and the [FORENSIC SUMMARY VERDICT]. |
| `CMP-10` | **Action Row** | The two heavy CTAs: [+] RECONCILE LEDGER (recalculates and alerts the quorum) and [REC] PRINT AUDIT MEMO (calls window.print()). |
| `CMP-11` | **Sovereign Fleet Accordion** | [SCHEDULE D] seven node rows; expanding one reveals port binding, memory RSS, PDPA status, an operational runbook and a [LAUNCH APPLICATION SOCKET] button. |
| `CMP-12` | **Statement Footer** | The closing rule: MALAYSIA SOVEREIGN REPOSITORY, ISO/IEC 27001 AUDIT SPEC, PDPA 2010 100% and the [END OF STATEMENT] NO CLOUD LEAKAGE DETECTED stamp. |

---

## Reference Material

- `financial_audit_ui/references/neo-brutalist-dossier-214844.png` — 02. OBJECTIVE page: a galvanised kinetic anchor photographed on black, with an orange OBJECT panel and technical readouts; the source of the orange-on-black evidence-block idea.
- `financial_audit_ui/references/neo-brutalist-dossier-214932.png` — 03. LOGOTYPE page: SL24 set in a heavy grotesk with the numeral in orange, plus the three typeface cards; the source of the oversized display type and mono annotation pairing.
- `financial_audit_ui/references/neo-brutalist-dossier-214959.png` — 04. COLOR SCHEME page: three swatch cards for ORANGE, WHITE and GRAPHITE with hex tables; the reference for using a single warm accent against near-black.
- `financial_audit_ui/references/neo-brutalist-dossier-215020.png` — Letterpress block (MASSIVE GLYPH // SL24-MANIFEST) photographed with an orange GLYPH STATUS//OK data panel; the reference for heavy physical type and small mono status grids.
- `financial_audit_ui/references/neo-brutalist-dossier-215050.png` — Type specimen page: a full character set on black with orange page numbers; the reference for tabular, mono-set figures.

---

## Files

- `index.html` — The full audit: masthead with live counter, headcount calibrator, seven-row SaaS matrix with toggles, capital recovery ledger, SVG accrual plot with verdict, seven-node fleet accordion, footer and the accounting engine, audio synthesis and print logic.

---

## Notes

- Another HomeLAB.my page; it shares the SaaS catalogue and electricity figure with the tape-deck and CAD builds but frames the numbers as a formal audit with SST and PDPA language.
- The .dark-monolith reverse mode satisfies the same role the other pages give a theme toggle, but it is styled by swapping the tokens on a body class rather than by two separate designs.
- The live savings counter is decorative arithmetic: it starts at RM 2,000,034 and adds a random 1 to 3 ringgit every 3.5 seconds regardless of the seat count or the audit table.
- Launching a fleet node and reconciling the ledger both end in a JavaScript alert, so the mockup reports completion through the browser's native dialog rather than an in-page toast.
- The references are pages of a brand-system presentation, not screenshots of this audit page, so they document the graphic language (black field, orange stamp, graphite and white) rather than the final layout.
