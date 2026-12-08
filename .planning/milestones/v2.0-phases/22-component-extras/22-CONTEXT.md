# Phase 22: Component Extras - Context

**Gathered:** 2026-12-08
**Status:** Ready for planning
**Mode note:** User delegated all grey-area choices ("pick recommended options"); decisions below are OpenCode's picks, single pass.

<domain>
## Phase Boundary

AI crawlers find a root `llms.txt` pointer, and the theme preview shows the contrast matrix as legible per-pair badges instead of only enforcing it invisibly. Root `llms.txt` exists at the Pages root, follows the llms.txt convention, and links the machine-readable surfaces with absolute Pages URLs that all resolve. `theme-preview.html` shows a contrast badge for every token pair in the kit's usage matrix (pair name, measured ratio, pass/fail vs threshold); badge values come from the same engine computation as the blocking gate (no duplicated math) and update on theme switch without reload; badges stay legible in all 21 themes with no horizontal scroll at 320 px. `generate --check` green with theme-preview regeneration as the only deliberate artifact change (and `llms.txt` registered if generated).

Requirements in scope: CATL-16, THEME-15 (.planning/REQUIREMENTS.md). Depends on nothing in v2.0 (v1.4 engine already computes the matrix). **UI hint: yes** → UI-SPEC required.

</domain>

<decisions>
## Implementation Decisions

### llms.txt
- **D-01:** `llms.txt` is a **hand-authored** committed root file (like `README.md`), not a generated artifact: it is a pointer document whose content is stable prose + links. It follows the llms.txt convention (H1 project name, blockquote summary, short context paragraphs, `##` sections with markdown link lists) and links the machine surfaces with **absolute** Pages URLs (`https://c-fu.github.io/kracked_designs/...`): root README, `catalogue.json`, `components.json`, `components.html`, `theme-preview.html`.
- **D-02:** Because it is authored, `validate` gains a check (new named code) that the local file targets behind those absolute URLs exist in the repo (URL prefix stripped → repo-relative path). Failure names the missing target. No generation, no artifact-map entry.

### Contrast badges
- **D-03:** A dedicated "Contrast matrix" section on `theme-preview.html` (after the token strip) renders one badge row per MATRIX pair: pair name, its role/threshold, the measured ratio, and a PASS/FAIL badge. Rows are generated from `MATRIX` (same constant as the gate) so a pair can never be listed that the gate doesn't check.
- **D-04:** **No math is duplicated client-side**: the engine precomputes each theme's 8 pair ratios at generation time and bakes them as data attributes per row (`data-ratios="key:ratio,..."` keyed by theme). The switcher updates the visible ratio text and PASS/FAIL class on theme switch from that baked data (no reload). The baked values are produced by the same engine functions the gate uses; a test asserts the baked values equal a fresh engine run per theme.
- **D-05:** Badge legibility is itself token-driven: PASS uses the theme's normal badge treatment, FAIL uses an attention treatment that still meets the text/surface threshold it reports (verified for all 21 themes by the existing contrast test rather than eyeballed). Rows wrap at 320 px with no horizontal scroll.

### OpenCode's Discretion
- Exact llms.txt prose/order and section names within the convention.
- Badge markup/classes within the UI-SPEC tokens; ratio precision (2 decimals) and the pair-name vocabulary from MATRIX.
- Where the baked ratio data lives in markup (data attribute shape) within D-04.
- The validate code name/wording for D-02 and test shapes.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Roadmap, requirements & research (this milestone)
- `.planning/ROADMAP.md` § Phase 22 — goal, success criteria 1–5, **UI hint: yes**
- `.planning/REQUIREMENTS.md` — CATL-16, THEME-15 text
- `.planning/PROJECT.md` / `.planning/STATE.md` — constraints, gate, tooling notes

### Codebase
- `scripts/lib/theme-preview.mjs` (+ tests) — the preview renderer gaining the contrast section and baked ratio data
- `scripts/lib/themes.mjs` — `MATRIX`, `ROLE_THRESHOLDS`, `contrastRatio`, `checkContrast` (single source of truth for D-03/D-04)
- `scripts/lib/validate.mjs` — where the llms.txt target check lands (D-02)
- `scripts/lib/artifacts.mjs` / `scripts/catalog.mjs` — artifact map (theme-preview only; llms.txt not registered by D-01)
- Root `README.md` style + `references/INDEX.md` conventions for the authored llms.txt
- `theme-preview.html` committed artifact

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `MATRIX` with per-pair roles/thresholds and `contrastRatio()` in `themes.mjs` (engine) — badges derive from the same data as the gate.
- The theme switcher's `data-theme` mechanism: badge updates piggyback on the existing switch handler (no second router).
- `validate.mjs` findings model for the llms.txt link check.
- `esc()` for rendering pair names/ratios.

### Established Patterns
- Token-pure preview CSS (`--kd-*` only).
- Authored sources committed and reviewed; generated artifacts derive from them.
- Honest data: badges show real measured ratios and real thresholds.

### Integration Points
- `theme-preview.html` regenerates (only deliberate artifact change); `llms.txt` is a new authored root file.
- `validate --strict` runs the new llms.txt check.

</code_context>

<specifics>
## Specific Ideas

- The badges make the invisible gate visible: the same numbers that block generation are shown on the page, per theme, as you switch.
- Precomputing ratios in Node and baking them keeps the browser script tiny and the math single-sourced.

</specifics>

<deferred>
## Deferred Ideas

- Badge filtering/sorting (not needed for 8 pairs).
- llms.txt generation from manifests (authored is enough; revisit if it drifts).

</deferred>

---

*Phase: 22-Component Extras*
*Context gathered: 2026-12-08*
