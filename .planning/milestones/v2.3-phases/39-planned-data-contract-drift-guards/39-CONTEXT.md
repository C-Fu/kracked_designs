# Phase 39: Planned Data Contract & Drift Guards - Context

**Gathered:** 2026-12-10
**Status:** Ready for planning
**Mode:** Auto-generated (autonomous smart discuss; infrastructure phase)

<domain>
## Phase Boundary

The Upcoming shelf has one validated data source and one merged model every surface can trust, with drain-integrity guards wired into the existing gate before any theme is promoted.

Delivers: root `planned-themes.json` (16 planned concepts), `scripts/lib/planned.mjs` + tests, `PLAN-*` findings inside `validate --strict`, and shared constants exported additively from `manifest.mjs`. Byte-inert: no generated artifact changes.

</domain>

<decisions>
## Implementation Decisions

### OpenCode's Discretion
All implementation choices are at OpenCode's discretion — pure infrastructure phase. Use the ROADMAP goal and success criteria, the research in `.planning/research/` (SUMMARY / ARCHITECTURE / PITFALLS), and existing codebase conventions (the `manifest.mjs` / `themes.mjs` pattern).

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `scripts/lib/manifest.mjs` exports `ID_RE`, `HEX_RE`, `DENSITIES` — extend additively rather than duplicating grammars
- `scripts/lib/themes.mjs` is the model for a pure leaf module with named failures
- `scripts/lib/validate.mjs` hosts the `checkThemes` pass to mirror as `checkPlanned`
- `scripts/lib/render.mjs` renders the root catalogue (shelf section arrives in Phase 40)

### Established Patterns
- Named error codes mapped into `validate --strict` output
- Byte-inert wiring before data moves (v2.1 precedent)
- `generate --check` byte-compares every registered artifact
- `node:test` suites live beside each lib module

### Integration Points
- `planned-themes.json` (new root data) is consumed only by `planned.mjs`
- `mockups.json` seeds feed the merged shelf model
- `themes.json` exact live coverage must stay untouched
- `artifacts.mjs` registration is deferred to Phase 40

</code_context>

<specifics>
## Specific Ideas

No specific requirements — infrastructure phase. Research recommendations to honour: the planned `id` is the future folder name; named findings `PLAN-01-invalid-data`, `PLAN-02-live-overlap`, `PLAN-03-duplicate-id`, `PLAN-04-id-convention` (the `PLAN-05` seed-overlap policy is pinned and documented in this phase).

</specifics>

<deferred>
## Deferred Ideas

- Shelf rendering and `upcoming.html` generation (Phase 40)
- Any theme promotion (Phase 41+)

</deferred>
