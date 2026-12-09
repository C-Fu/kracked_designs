# Phase 35: Safety Proofs & Acceptance - Context

**Gathered:** 2026-12-09
**Status:** Ready for planning

<domain>
## Phase Boundary

The effects are proven safe (contrast, flash, pause) and the milestone is accepted on recorded evidence: a composited worst-case-overlay contrast test re-runs the engine's own contrast math over all 21 themes asserting AA still holds (caps from the same exported `EFFECT_CAPS`); a visible "Reduce effects" pause control disables animation and tones overlays down (WCAG 2.2.2), pinned by tests and observed in UAT; flash-safety caps hold in the shipped output (≤ .5 Hz, opacity swing ≤ .05, thin areas only, never saturated red) with a test pinning the deliberate absence of a `prefers-reduced-motion` guard as the recorded accepted deviation; determinism proofs and a `sourceCommit`-only baseline diff review are recorded; the full gate is green; browser UAT over plain HTTP covers effects on every surface with no console errors and JS-off checks where required.

Requirement in scope: EFFECT-05 (.planning/REQUIREMENTS.md). Depends on Phase 34 (safety measured against real CSS and data). **UI hint: yes** → UI-SPEC required.

</domain>

## Implementation Decisions

### Legibility validator
- **D-01:** For each theme and each MATRIX text pair: composite the worst-case overlay colour over the pair's background using its capped alpha (source-over, engine-owned helper), then `contrastRatio(text, compositedBackground)` must still meet the pair's role threshold. Caps and math come from the same exported `EFFECT_CAPS`/`contrastRatio` as the gate, so the proof cannot disagree with it.

### Pause control
- **D-02:** One labelled checkbox "Reduce effects" ships on `theme-preview.html`'s sticky bar (the page that demonstrates everything). Checked sets `data-reduce-effects` on `<html>`: animation-play-state paused + overlay opacity scaled down by a fixed factor. No persistence (page memory only). Other pages show effects without the control.

### Flash caps test
- **D-03:** Static test over the emitted effect CSS: parse `@keyframes`, assert only opacity animates, max opacity delta ≤ 0.05, minimum cycle duration ≥ 2 s (≤ .5 Hz), animated layers are thin overlay pseudo-elements (no text), and no saturated red (all colours derived from tokens/greys). Plus a grep test pinning the deliberate **absence** of `prefers-reduced-motion` as the recorded deviation.

### UAT matrix
- **D-04:** Browser UAT over plain HTTP per the phase list (preview sections, a variants page, root, components, drawer, viewer/fullscreen, sticky chrome, 320 px mobile), console-clean, with JS-off checks where a requirement depends on it (filter/full list; effects degrade gracefully without JS since they are pure CSS). Evidence table in SUMMARY.

### OpenCode's Discretion
- Exact source-over helper formula and worst-case overlay colour choice per family within D-01.
- Pause control markup placement within the sticky bar and the tone-down factor within D-02.
- Keyframe parsing mechanics and the exact static assertions beyond D-03's minimums.
- UAT row count and harness details per STATE tooling notes.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Roadmap, requirements & research (this milestone)
- `.planning/ROADMAP.md` § Phase 35 — goal, success criteria 1–5, **UI hint: yes**
- `.planning/REQUIREMENTS.md` — EFFECT-05 text
- `.planning/phases/31-effect-vocabulary-validation/31-CONTEXT.md` … `.planning/phases/34-author-effects-for-all-21-themes/34-CONTEXT.md` (+ shipped code/data once executed)
- `.planning/research/SUMMARY.md` / `PITFALLS.md` (C1 contrast, C5 seizure, C10 glow) / `FEATURES.md` (legibility budget) / `STACK.md` (caps, no filter)
- `.planning/PROJECT.md` / `.planning/STATE.md` — constraints, gate, tooling notes

### Codebase
- `scripts/lib/themes.py`-equivalent JS: `scripts/lib/themes.mjs` (`EFFECT_CAPS`, `MATRIX`, `contrastRatio`, `round2`)
- `scripts/lib/theme-preview.mjs` (pause control, preview surfaces), `scripts/lib/reader.mjs`/`render.mjs`/`variants.mjs`/`components.mjs` (UAT surfaces)
- `scripts/lib/fixtures/artifact-baseline.json` + recorder (sourceCommit-only diff review)
- `scripts/lib/*.test.mjs` conventions

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `MATRIX`, `ROLE_THRESHOLDS`, `contrastRatio`, `round2` in `themes.mjs`: the exact math the validator re-runs.
- `EFFECT_CAPS` frozen table: single source for CSS emission, tests and the validator.
- The theme switcher's `apply()` and sticky bar: pause control and preview surfaces ride them.
- The documented baseline recorder: the `sourceCommit`-only path.

### Established Patterns
- Static analysis of generated script/CSS text as tests; browser UAT for pixels.
- Successor invariants; recorded deviations with mitigations.

### Integration Points
- `theme-preview.mjs` gains the pause control; `themes.mjs` gains the validator; all gates run over the full artifact set.

</code_context>

<specifics>
## Specific Ideas

- The safety phase is the milestone's conscience: the same numbers that cap the CSS are the numbers the contrast and flash proofs read, so "safe by construction" is testable rather than asserted.
- The pause control is deliberately small and local: one labelled checkbox where effects are demonstrated, no persistence, no global preference system.

</specifics>

<deferred>
## Deferred Ideas

- Honouring `prefers-reduced-motion` by default (EFFECT-06, v2).
- Real CRT curvature (EFFECT-07, v2).

</deferred>

---

*Phase: 35-Safety Proofs & Acceptance*
*Context gathered: 2026-12-09*
