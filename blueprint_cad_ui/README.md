# Sovereign Cluster Blueprint - CAD Spec Sheet

A HomeLAB amortisation model drawn as an ISO-style technical drawing: coordinate rulers, dimension calipers, hatch grid, an SVG crossover plot and a certification title block, switchable between cyanotype and diazo vellum.

---

## Original Prompt

> Create an interactive HTML mockup for a sovereign-cluster amortization and pinout schematic, drawn as a formal CAD / blueprint spec sheet. Use a cyan-blue drafting grid, hairline borders, coordinate rulers, dimension caliper lines, monospaced annotation and an ISO title block with a certification stamp, with a switch to an architectural diazo vellum (whiteprint) variant.

> ⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.

Built from the prompt alone; no drafting scan or reference image is archived for this theme.

---

## Design Language & System

The page is a sheet of paper pretending to be engineering. A bordered sheet frame with a coordinate bar on top and a drawing-information bar underneath encloses everything, as if the whole interface were one drawing pulled from a plotter. Inside, the sheet is divided the way a real drawing is: a header with drawing number, revision and confidentiality, then Section A (the parametric amortisation engine), Section B (the system topology and pinout spec) and an ISO title block in the corner with an ORGANISATION / REVISION / CERTIFIED grid.

Two drawing media are supported and it matters. The default is cyanotype - the classic blue print with pale blue lines on a near-black navy field (#070e1c) - and the alternate is diazo vellum, a warm paper (#f5f2e9) with navy-blue ink. Both are driven entirely by CSS custom properties on :root and overridden by a .diazo-mode class, so the switch repaints the entire sheet, including the SVG plot, without any per-element styling. The build demonstrates a full theme swap through tokens alone, which is a useful pattern to lift.

The visual grammar comes straight from drafting: a 100px major / 20px minor graph grid behind everything, 1px hairline borders as the only structural line, dimension leader lines made of a bar capped by tick marks, crosshair target marks, dormant measurement labels in uppercase mono, amber for tolerance and warnings, red and green for the two trajectories being compared. There is no depth anywhere: no shadow inside the drawing, no radius inside the sheet, no photography. The single exception is the outer frame, which sits on the page with a backdrop blur.

### Colour Tokens

| Token | Hex | Used for |
| :--- | :--- | :--- |
| Cyanotype Navy | `#070e1c` | the default sheet background (--cad-bg); also the fill of every inset readout box and the SVG plot bed |
| Panel Wash | `#0b172a` | the semi-transparent panel tint over the grid (--cad-panel) that keeps text legible while the grid shows through |
| Drafting Cyan | `#38bdf8` | all lines, borders, dimension calipers, node frames and the primary button fill (--cad-line) |
| Dim Line | `#1e3a5f` | secondary borders and hairlines that should recede behind the primary cyan (--cad-line-dim) |
| Blueprint Ink | `#e0f2fe` | body text and headings on the navy sheet (--cad-text) |
| Tolerance Amber | `#f59e0b` | tolerance warnings, the crossover marker and tag on the trajectory plot, and breakeven figures (--cad-accent) |
| Stamped Green | `#34d399` | green trajectory line, grid-locked and signal-lock status, and the CERTIFIED SOVEREIGN stamp (--cad-success) |

### Type

Space Grotesk is the sheet's primary face for headings and prose - geometric, cool, and legible at the large title sizes used for the schematic name. JetBrains Mono (via the .cad-mono class) is the annotation face and carries the drawing number, revision, coordinate readouts, dimension labels, calculation figures and the title block. The rule is strict: anything that describes the drawing is mono and uppercase with wide tracking; only the drawing's own heading is Grotesk. That split is what makes the page read as a plotted document rather than a website with a blueprint skin.

### Density & Materials

Density is enterprise to the point of pastiche: header metadata, a seat caliper, six subsystem rows, six calculation lines, a 36-month vector plot, seven topology nodes with a four-field inspector, general notes and a six-cell title block, all on one sheet.

The materials are drafting-specific and cheap to build. The grid is four linear-gradients at 100px and 20px with a -1px offset. Hairlines are 1px borders only. Dimension lines are a flex row with pipe-character end caps and a 1px bar between them. The range input is restyled as a drafting slider with a 45-degree rotated square thumb, and the checkbox becomes a .cad-checkbox drawn as a square outline that fills and prints an X when checked. The only glow on the whole page is the slider thumb's 8px box-shadow.

---

## Visual & Material Translation

| Reference Element | Visual / Material Attribute | UI System Translation |
| :--- | :--- | :--- |
| **Drawing sheet** | A technical drawing is a bounded sheet with rulers | An outer .cad-border frame with a 24px coordinate bar top and bottom (ISO-128-CAD, X/Y coordinates, GRID LOCKED, scale and page number) around the whole interface |
| **Drafting grid** | Graph paper behind every drawing | Four fixed linear-gradients at 100px and 20px, offset -1px so the grid sits on resize-safe pixels, tinted by --cad-grid-major and --cad-grid-minor |
| **Dimension calipers** | Distances are annotated with leader lines and tick ends | The .dim-line flex row with pipe-character caps and a 1px .dim-line-bar; the seat count is rendered as |<-- 15 USER SEATS -->| in #caliper-display |
| **Cyanotype and diazo** | Blueprints and whiteprints are two different media | A .diazo-mode class on the body overrides twenty CSS custom properties at once - background, grid, line, text, accent, danger, success - and re-renders the SVG plot |
| **Tolerance and stamps** | Drawings carry tolerance notes and approval stamps | Amber tolerance annotations in the header and the calculation sheet, plus a CERTIFIED SOVEREIGN cell filled with the cyan line colour in the ISO title block |
| **Drafting slider** | Instrument controls are mechanical, not rounded | input[type=range] restyled with a 2px track and a square thumb rotated 45 degrees, bordered in cyan with an 8px glow |
| **Technical checkbox** | Selection marks are hand-drawn crosses | The .cad-checkbox square fills with the line colour and prints an X when checked, used on each replaceable SaaS subsystem |
| **Orthographic trajectory plot** | A cost model as two converging lines | An inline SVG on a 320x110 viewBox draws the cloud-expenditure and sovereign-hardware lines with a dashed crossover marker, a month tag and axis labels at 0 / 18 / 36 months |
| **Measurement tone** | Caliper instruments click as they are read | playCaliperTone() synthesizes a 40ms triangle sweep from 880Hz to 1760Hz on every slider move, preset, checkbox toggle and node selection |

---

## Key Features & Isolated UI Components

Each row is individually addressable: the identifier names the region of the page, not just a style.

| ID | Component | What it is |
| :--- | :--- | :--- |
| `CMP-01` | **Drawing Sheet Frame** | The outer .cad-border container with the top coordinate bar (ISO-128-CAD, REF: REG-MYS-4U, tolerance tag, X 101.424 E / Y 03.158 N, GRID LOCKED) and the bottom bar (20mm x 20mm grid, ISO 5457 FORM A1, PAGE 01 / 01). |
| `CMP-02` | **Drawing Header** | DWG NO: HL-2026-MYS-04 with REV 2.4.0-FINAL and SECURITY: CONFIDENTIAL, the schematic name at heading size, and the [SCALE 1:1] annotation. |
| `CMP-03` | **Media & Tone Controls** | The CYANOTYPE (BLUE) / DIAZO (VELLUM) segmented toggle that calls setCadMode(), and the CALIPER SOUND button that plays the measurement tone. |
| `CMP-04` | **Seat Capacity Caliper** | DIMENSION 01: a drafting slider from 5 to 100 seats with scale labels (MICRO SME at 05, MID-MARKET at 50, CAMPUS at 100) and the |<-- N USER SEATS -->| caliper readout. |
| `CMP-05` | **Quick-Select Presets** | SPEC-A: 5 SEATS, SPEC-B: 15 SEATS and SPEC-C: 50 SEATS buttons; the active preset is filled with the cyan line colour. |
| `CMP-06` | **Subsystem Allocation Matrix** | Six .cad-checkbox rows listing the replaced third-party SaaS and its per-seat or per-company price; toggling a row removes it from the computation. |
| `CMP-07` | **Parametric Computation Output** | The readout sheet: monthly cloud bill, 65W TNB appliance opex, net capital retained, one-time hardware capex, breakeven crossover in months, and 36-month cumulative recovery. |
| `CMP-08` | **Amortization Trajectory Vector** | The inline SVG #cadChart on a 0-36 month axis with the red cloud line, green sovereign line, dashed amber crossover, and a legend beneath. |
| `CMP-09` | **Topology Node Grid** | Seven clickable nodes (#nodesContainer) giving NODE 01 to NODE 07, each with a label and port; the selected node is filled with a cyan tint. |
| `CMP-10` | **Pinout Inspector** | The #nodeInspector terminal: node title, STATUS SIGNAL LOCK, port binding, memory footprint, displaced cloud SaaS and the node description, repopulated on click. |
| `CMP-11` | **ISO Title Block** | The bottom-right stamp grid with ORGANISATION, DRAWING TITLE, REVISION, APPROVED BY, DATE CODE and the filled CERTIFIED SOVEREIGN cell, beside the general technical notes. |
| `CMP-12` | **Drafting Control Primitives** | The reusable .crosshair-mark target, .dim-line calipers, the drafting range thumb and the .cad-checkbox, which together give the sheet its mechanical feel. |

---

## Reference Material

Built from the prompt alone; no external reference images are archived for this theme.

---

## Files

- `index.html` — The complete sheet: frame and rulers, header, seat caliper with presets, subsystem matrix, computation readout, SVG trajectory plot, seven-node topology with inspector, ISO title block and the parametric engine plus caliper tone synthesis.

---

## Notes

- Another HomeLAB.my page; the same subscription model as `tape_deck_ui` is re-drawn as a CAD sheet, with slightly different figures (six subsystems, a 6,000 / 10,000 / 22,000 capex curve and a 24.30 opex against the tape deck's 6,500 / 10,000 / 18,000 and 24.10).
- The diazo switch is a pure token swap, but the SVG plot has to be re-rendered after the class change because its stroke colours are read from CSS variables at draw time.
- The breakeven tag under the plot reads CROSSOVER: MONTH N once the seat count changes, while the static markup's initial label reads CROSSOVER: M7 until the first recalculation - a harmless mismatch on first paint.
- The 36-month cumulative recovery subtracts capex and 36 months of opex from the cloud bill but not from a sovereign recurring cost, because the model assumes the only ongoing cost is electricity.
- The coordinate values (X 101.424 E / Y 03.158 N) are Kuala Lumpur degrees and are decorative; nothing in the page tracks a real cursor position.
