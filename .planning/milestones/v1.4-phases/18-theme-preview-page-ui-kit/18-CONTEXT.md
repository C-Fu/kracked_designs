# Phase 18: Theme Preview Page & UI Kit - Context

**Gathered:** 2026-12-07
**Status:** Ready for planning

<domain>
## Phase Boundary

`generate` emits a committed root `theme-preview.html` as a first-class artifact: a token-only UI kit with constant copy and identical DOM across themes, linked from the root hero nav. The artifact is registered in both `expectedArtifacts()` and `ROOT_GENERATED_NAMES`, `GENERATED_MARK` appears within the first 2048 bytes, and `generate --check` covers 26 artifacts and names it when stale/missing/orphaned. Every colour, radius and font in the kit comes from the active theme's `--kd-*` variables (no hardcoded palette, no second vocabulary, no legacy `--bg/...` redefinition); no webfont/CDN is required; the page is responsive 360 px → desktop with accessible semantics and stays readable under every theme.

Requirement in scope: THEME-11 (.planning/REQUIREMENTS.md). Depends on Phase 16 (CSS rendering, matrix) and Phase 17 (real theme data). **UI hint: yes** → UI-SPEC required before planning. Cross-cutting: zero deps, standalone preview (no reader integration, no drawer, no baked READMEs), no copied mockup/Tailwind kit, deterministic bytes under `--check`, `catalogue.json` + `components.json` byte-identical.

</domain>

<decisions>
## Implementation Decisions

### Kit inventory & copy
- **D-01:** Kit copy is project-flavoured and constant in the author's voice (mockup-card-like titles, a CMP row, a prompt excerpt, catalogue-like table rows, an alert about frozen mockups, an empty state for "no components indexed"). The exact same strings render under every theme (identical DOM requirement).
- **D-02:** The kit ships the roadmap's ten sections (type scale; buttons with hover/active/focus-visible/disabled; form controls incl. invalid; cards; badges/tags; data table; header/nav; alert; empty state; prompt block) **plus three extras**: a tooltip-ish element, a progress bar, and a breadcrumb. Each is a labelled section; the token strip comes last. Any new token pair these use must exist in the Phase 16 MATRIX (bidirectional kit↔matrix test governs).

### Token strip
- **D-03:** One row per token in fixed `TOKEN_KEYS` order (10 rows): colour tokens show a swatch square + token name + hex value; radius shows a rounded-square sample + value; fonts show a specimen line rendered in that family + the family list. Plain text, **no copy buttons** (no JS beyond the switcher).

### Layout & navigation
- **D-04:** Single column, max-width ~1100px; each section a labelled block (heading + content) stacked in roadmap order with the token strip last; sections carry ids for direct linking; **no in-page nav** (revisit only if the page proves too long).

### Page chrome & responsive
- **D-05:** Header: `Theme preview` h1, short subtitle, back link to the catalogue (`index.html`), and the theme-select slot rendered statically at the top (Phase 18 renders the `<select>` markup with the default theme selected; Phase 19 makes it live). The generated marker comment sits in `<head>` within the first 2048 bytes. Responsive: 360 px → desktop, no page-level horizontal scroll, tables/code scroll locally.

### OpenCode's Discretion
- Exact class names, spacing, and structural markup within the UI-SPEC tokens.
- Exact constant sample strings within D-01's voice (planner/executor authors them).
- The extras' (tooltip-ish, progress, breadcrumb) exact markup within D-02.
- Responsive breakpoint details, focus-visible treatment, and heading hierarchy within the UI-SPEC.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Roadmap, requirements & research (this milestone)
- `.planning/ROADMAP.md` § Phase 18 — goal, success criteria 1–5, cross-cutting constraints, **UI hint: yes**
- `.planning/REQUIREMENTS.md` — THEME-11 text (and THEME-09/08 engine contract it renders)
- `.planning/phases/16-theme-engine-token-contract/16-CONTEXT.md` and `.planning/phases/17-theme-21-authored-theme-definitions/17-CONTEXT.md` (exact 17 path: `.planning/phases/17-the-21-authored-theme-definitions/17-CONTEXT.md`) + their shipped code/data once executed
- `.planning/research/SUMMARY.md` / `FEATURES.md` / `ARCHITECTURE.md` / `PITFALLS.md` — kit inventory, token-purity rules, GENERATED_MARK 2048 gotcha, identical-DOM rationale
- `.planning/PROJECT.md` / `.planning/STATE.md` — constraints, gate

### Codebase
- `scripts/lib/render.mjs` / `scripts/lib/reader.mjs` / `scripts/lib/themes.mjs` (Phase 16) / `scripts/lib/artifacts.mjs` / `scripts/catalog.mjs`
- `scripts/lib/*.test.mjs` conventions; `mockups.json` (21 live theme list)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- Phase 16's `renderThemeCss` (theme blocks) and `themeEntries` (select options).
- `GENERATED_MARK` convention and `esc()` from `html.mjs`.
- Root catalogue CSS patterns for section blocks (read for inspiration only; the kit CSS is `--kd-*`-driven and standalone).

### Established Patterns
- Pure renderer module (e.g. `theme-preview.mjs`) returning a string; CLI writes.
- Artifact registration in both `expectedArtifacts` and `ROOT_GENERATED_NAMES`.
- Deterministic bytes: constant copy, fixed order, no timestamps.

### Integration Points
- `artifacts.mjs` gains the 26th artifact entry; `catalog.mjs` loads themes first.
- Root hero nav gains the Theme preview link (index.html regenerated).
- Phase 19 builds switcher behaviour on this page; Phase 20 gates and UATs it.

</code_context>

<specifics>
## Specific Ideas

- The kit is a proof surface, not a product page: identical DOM across 21 themes means any visual difference is attributable to a token alone.
- Extras (tooltip/progress/breadcrumb) broaden the matrix slightly; the bidirectional test keeps them honest.

</specifics>

<deferred>
## Deferred Ideas

- Sticky in-page section nav (revisit if page length demands it).
- Copy-token buttons (could become a v2 nicety; not this milestone).
- Live token editor (THEME-14 v2).

</deferred>

---

*Phase: 18-Theme Preview Page & UI Kit*
*Context gathered: 2026-12-07*
