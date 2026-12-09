# Phase 32: Effect Declarations, Base Layer & Preview Surfaces - Context

**Gathered:** 2026-12-09
**Status:** Ready for planning

<domain>
## Phase Boundary

The engine renders deterministic `--kdfx-*` declarations under exported safety caps plus one static `EFFECTS_CSS` layer, and `theme-preview.html` demonstrates every effect family with `data-effect` parameter rows. Per-theme blocks are complete (neutral emits nothing; once any theme has effects every block defines the full set), output identical under double render and shuffled keys, and `theme-preview.html` is the only artifact that changes with a reviewed baseline re-record while `catalogue.json`/`components.json` stay byte-identical.

Requirements in scope: EFFECT-02, EFFECT-04 (.planning/REQUIREMENTS.md). Depends on Phase 31 (vocabulary, defaults, caps). **UI hint: yes** → UI-SPEC required.

</domain>

<decisions>
## Implementation Decisions

### Effects sections
- **D-01:** Four demo sections before the token strip: **Box** (three boxes styled hard/soft/bevel plus a corner sample), **CRT** (a phosphor panel with scanlines/glow/bloom over sample text), **Grain** (a card with noise + vignette), **Motion** (one animated sample using the theme's kind). Each is labelled with the active theme's resolved values, all driven by `--kdfx-*`, no new colours.

### Effect rows
- **D-02:** A separate **Effects strip** after the token strip: one row per `EFFECT_PATHS` entry (family.field) showing the resolved authoring value, the applied cap, and the emitted `--kdfx-*` name. The token strip stays exactly 10 `data-token` rows (existing pin intact); effect rows are keyed `data-effect`.

### Base layer rules
- **D-03:** Overlay pseudo-elements only, fixed and `pointer-events:none` below content: `html::before` = scanlines (repeating-linear-gradient), `body::after` = vignette + grain gradients, `body::before` = bloom tint (radial). Text glow and box styling are static leaf rules on existing elements; motion is `@keyframes` animating **opacity only** on the overlay pseudo-elements. No `filter`/`backdrop-filter`/`transform`/`will-change` on roots or ancestors; no blend-mode-heavy treatment (keeps contrast provable).

### Cap mapping
- **D-04:** Linear-per-family mapping through the exported caps: scanline opacity = strength × 0.15; grain = s × 0.08; vignette = s × 0.25; glow blur = s × 10px (text-shadow blur/spread pair); motion duration = 1 / (s × 0.5 Hz) clamped to a minimum; swing = s × 0.05. `EFFECT_CAPS` is one frozen object consumed by CSS interpolation, tests, and the later legibility validator (single source).

### OpenCode's Discretion
- Exact markup/classes and copy of the four demo sections and the effects strip within the UI-SPEC.
- z-index values below content (architecture research suggested overlays at z-index 1; sticky chrome 10, viewer 50 must stay above).
- Glow text-shadow pair formula and box-style CSS details within the caps.
- Keyframe names/durations within D-03/D-04, and the minimum duration clamp value.
- Baseline re-record mechanics via the documented recorder.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Roadmap, requirements & research (this milestone)
- `.planning/ROADMAP.md` § Phase 32 — goal, success criteria 1–5, cross-cutting constraints, **UI hint: yes**
- `.planning/REQUIREMENTS.md` — EFFECT-02, EFFECT-04 text
- `.planning/phases/31-effect-vocabulary-validation/31-CONTEXT.md` (+ shipped code once executed) — vocabulary/defaults/caps contract
- `.planning/research/SUMMARY.md` / `STACK.md` / `ARCHITECTURE.md` / `PITFALLS.md` — overlay layering, containing-block ban, `EFFECT_CAPS` sharing, keyframe/`:root` bleed, legibility budget
- `.planning/PROJECT.md` / `.planning/STATE.md` — constraints, gate

### Codebase
- `scripts/lib/themes.mjs` (+ tests) — where declarations/CSS renderers live (`renderEffectDeclarations`, `EFFECTS_CSS`)
- `scripts/lib/theme-preview.mjs` (+ tests) — the preview page: sections, token strip (10-row pin), contrast section, switcher; `KIT_CSS` token-only pins must be superseded deliberately (effect CSS in its own block)
- `scripts/lib/artifacts.mjs` / `scripts/catalog.mjs` — artifact wiring
- `theme-preview.html` committed artifact + `scripts/lib/fixtures/artifact-baseline.json` recorder

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `renderThemeCss` per-theme blocks: extend with `--kdfx-*` declarations in the same deterministic order.
- `SECTION_ORDER`, `renderTokenStrip`, `renderContrastSection`: patterns for the four new sections and the effects strip.
- `apply()` in the theme route script: the single place badge/row/section updates on switch.
- `esc()`, `round2()`, `MATRIX`-style frozen constants.

### Established Patterns
- Token-pure preview CSS (`--kd-*`/`--kdfx-*` only, no literal palette).
- Deterministic bytes; pinned counts succeeded deliberately.
- No authored string interpolated into CSS/selectors.

### Integration Points
- `themes.mjs` gains declaration renderer + `EFFECTS_CSS`; `theme-preview.mjs` consumes both; only `theme-preview.html` regenerates.
- `KIT_CSS` purity pins: effect styles must live in a separate block constant.

</code_context>

<specifics>
## Specific Ideas

- The preview is the effects' proof surface: four families shown live, each labelled with resolved values so the strip and the demos can't disagree (both from `EFFECT_PATHS`).
- Overlays under content mean the contrast proof stays meaningful: effects decorate, never sit on top of the text being contrast-checked.

</specifics>

<deferred>
## Deferred Ideas

- Applying effects to the other 22 pages (Phase 33).
- Legibility-budget validator + pause control (Phase 35).

</deferred>

---

*Phase: 32-Effect Declarations, Base Layer & Preview Surfaces*
*Context gathered: 2026-12-09*
