# Phase 34: Author Effects for All 21 Themes - Context

**Gathered:** 2026-12-09
**Status:** Ready for planning

<domain>
## Phase Boundary

Each theme's effects express its character sparsely and identity-led, and the single byte-moving event is recorded as a reviewed baseline diff. All 21 themes carry authored `effects` cross-checked against their README material language: identity-led, one signature family each, ≤ 3 active families, sparse (zero is a valid identity, e.g. `metro_ui`). `validate --strict` is green (themes 21 checked) and every authored strength survives resolve→render without clamping. The re-recorded SHA-256 baseline diff names exactly 24 changed HTML artifacts with `catalogue.json`/`components.json` byte-identical. The `theme-preview.html` switcher demonstrates all 21 themes' effects live in a browser.

Requirement: none (authored data; EFFECT-01..05 are delivered by the engine, layer, wiring and safety phases). Depends on Phase 33. **UI hint: yes** (roadmap) → UI-SPEC per workflow.

</domain>

## Implementation Decisions

### Authoring method
- **D-01:** Per theme: read its README design-language section and mockup character, pick **one signature family** (the most characteristic), then at most 2 supporting families at low strength. Values justified per theme in the SUMMARY rationale table (like v1.4's token rationale).
- **D-02:** Authored strengths stay in the lower half of the scale (≤ 0.6), enforced as a test on the data: visual punch comes from *which* families are active, never from magnitude near the cap.

### Sparsity & duplicates
- **D-03:** Data-driven sparsity gate in tests: exactly one signature family per non-zero theme (the family with its highest strength); active families ≤ 3 (active = any strength > 0 or non-default enum); at least N themes with zero effects (e.g. `metro_ui` + 2+ others); and a **duplicate-vector warning** that fails naming both themes when two themes' resolved effect vectors are identical.

### Baseline diff & UAT
- **D-04:** One baseline re-record through the documented recorder at the end of the phase; the reviewed diff must name **exactly the 24 HTML artifacts** (root, components, theme-preview, 21 variants) and show `catalogue.json`/`components.json` byte-identical. Any extra path fails review.
- **D-05:** Browser UAT: Playwright over HTTP sweeping **all 21 themes** through the switcher, asserting `data-theme` changes, effect vars update, overlays present, zero console errors; captures for representative themes recorded gitignored.

### OpenCode's Discretion
- The actual per-theme family assignment and strength values (authoring judgement, recorded with rationale).
- Exact N for the zero-effect minimum and duplicate-vector comparison details within D-03.
- UAT harness details per STATE tooling notes.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Roadmap, requirements & research (this milestone)
- `.planning/ROADMAP.md` § Phase 34 — goal, success criteria 1–4, **UI hint: yes**
- `.planning/phases/31-effect-vocabulary-validation/31-CONTEXT.md`, `.planning/phases/32-effect-declarations-base-layer-preview-surfaces/32-CONTEXT.md`, `.planning/phases/33-page-application-wiring/33-CONTEXT.md` (and shipped code once executed) — the contract this phase fills with data
- `.planning/research/SUMMARY.md` / `FEATURES.md` / `PITFALLS.md` — distinguishability rules (one signature, ≤3 families, sparse, zero identity, duplicate-vector warning), legibility budget
- `.planning/PROJECT.md` / `.planning/STATE.md` — constraints, gate

### Codebase
- `themes.json` (21 themes; the authored data file)
- `scripts/lib/themes.mjs` (resolved effect vectors, caps), `scripts/lib/theme-preview.mjs` (switcher)
- `scripts/lib/fixtures/artifact-baseline.json` (the baseline re-recorded once)
- Each `<folder>/README.md` design-language section + frozen mockup as evidence for family assignment

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- v1.4 authored token sets in `themes.json`: same file, same per-theme object, now with an `effects` sibling.
- README design-language sections: the material-language evidence for D-01.
- The documented `KD_RECORD_BASELINE=1` recorder: the one sanctioned baseline update path.

### Established Patterns
- Authored data reviewed with a rationale table; spread/quality gates as data in tests.
- One attributable byte-moving event per milestone step.

### Integration Points
- `themes.json` gains `effects` per theme; all 24 HTML artifacts regenerate; `catalogue.json`/`components.json` unaffected.

</code_context>

<specifics>
## Specific Ideas

- The assignment is a design statement per theme, not a randomizer: each theme's effects should be recognizable as "that theme" in a one-second glance at the switcher.
- The duplicate-vector warning keeps 21 themes honest: identical effect vectors mean a theme has no identity of its own.

</specifics>

<deferred>
## Deferred Ideas

- Legibility validator + pause control (Phase 35).
- Real CRT curvature (EFFECT-07, v2).

</deferred>

---

*Phase: 34-Author Effects for All 21 Themes*
*Context gathered: 2026-12-09*
