# Phase 9: Envelope — `componentCount` in `catalogue.json` - Context

**Gathered:** 2026-12-07
**Status:** Ready for planning

<domain>
## Phase Boundary

AI/tooling consumers can see the component index size in `catalogue.json`'s envelope `counts` without fetching `components.json` — and the number can never disagree with the component index it describes. `counts.componentCount` is appended last in `counts`, threaded from the same single parse as `components.json` in the same generate run (never recounted, never hard-coded), and pinned to `components.json`'s component total (and its matched + readme-only + html-only + ambiguous sum) by a cross-artifact equality test. Regenerating changes exactly one artifact (`catalogue.json`, counts block only): `components.json` and all 21 `variants.html` files stay byte-identical, `generate --check` is clean, and `validate --strict` stays green.

Requirement in scope: CATL-21 (.planning/REQUIREMENTS.md). Cross-cutting constraints from ROADMAP.md: zero npm dependencies, stock Node only; no new files, modules, or artifacts; deterministic LF bytes, no timestamps; the shared `PUBLIC_SCHEMA_VERSION` is not bumped for a catalogue-only field, so `components.json` is never silently re-versioned; every retired exact-keys pin is replaced by its successor invariant in the same change and the suite count does not fall.

</domain>

<decisions>
## Implementation Decisions

### Publish-state rule (schemaVersion)
- **D-01:** Verify, then decide — the executor/planner must establish publish state from evidence at execution time (git pushed state of `master` and/or fetching the live `catalogue.json` from Pages), not from STATE.md prose alone:
  - If `catalogue.json` is **not yet published** (or published but the field is purely additive with no known 1.0 consumers harmed): ship additive `counts.componentCount` under frozen `schemaVersion` `"1.0"`, no bump.
  - If `catalogue.json` **proves already published at `"1.0"`** with consumers: split the per-file constants and bump only catalogue's to `"1.1"`, leaving `components.json` at `"1.0"` (the recorded escape hatch in success criterion 1).
- **D-02:** The shared `PUBLIC_SCHEMA_VERSION` constant must never be bumped for a catalogue-only change — a bump there silently re-versions `components.json` too (PITFALLS P9). Any catalogue-only version change uses split constants.

### Failure behaviour
- **D-03:** Fail fast: `buildCatalogue(manifest, componentCount)` throws on a non-integer or missing count; `generate` fails loudly and writes nothing rather than defaulting to `0` or omitting the key. A wrong count must be impossible to ship silently.

### Decision record
- **D-04:** Record the additive decision and escape hatch in **both** places: a PROJECT.md Key Decisions row (per success criterion 1) **and** a code comment at the schema-version constant / catalogue builder explaining the additive rationale and the split-constant escape hatch.

### Empty corpus
- **D-05:** `componentCount` is always present, including on an empty corpus where it is `0` — key order in `counts` stays stable (appended last) and consumers never branch on a missing key. The equality test covers the empty-corpus case.

### OpenCode's Discretion
- Exact publish-verification mechanics (which git/live checks, in which order) within D-01 — evidence must be recorded in the plan/summary, not asserted.
- Precise builder signature/plumbing shape within `artifacts.mjs` (primitive threading per research consensus), error message wording for D-03.
- Exact successor-invariant test shape replacing retired exact-keys pins (PITFALLS P13), within D-05 and roadmap criterion 2.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Roadmap, requirements & research (this milestone)
- `.planning/ROADMAP.md` — Phase 9 goal, success criteria 1–3, cross-cutting constraints (shared-constant rule, suite-count rule), ordering rationale
- `.planning/REQUIREMENTS.md` — CATL-21 text (additive under `"1.0"`, escape hatch, same-parse equality)
- `.planning/research/SUMMARY.md` — synthesized consensus: additive `counts.componentCount` no-bump (unanimous), primitive fail-fast threading, escape hatch; contradictions resolved (spelling `componentCount`, appended last)
- `.planning/research/STACK.md` — envelope decision rationale in full (unpublished premise, additive/optional SemVer-analogue reasoning, split-constant escape hatch)
- `.planning/research/ARCHITECTURE.md` — threading design (`buildCatalogue(manifest, componentCount)` primitive via `artifacts.mjs` closure; CLI already builds `componentsIndex` before `expectedArtifacts()`)
- `.planning/research/PITFALLS.md` — P9/P10 (shared-constant re-versioning trap, count provenance), P13 (byte/test churn succession rules)
- `.planning/PROJECT.md` — constraints (zero deps, Pages root deploy), Key Decisions (frozen 1.0 envelope shipped v1.1), Current State (203 components today)
- `.planning/STATE.md` — gate (`validate --strict` 0/0, `generate --check` 25 artifacts, 151 tests at v1.2 kickoff), blockers (nothing pushed yet — to be re-verified per D-01, not trusted), tooling notes

### Codebase (current envelope + registry)
- `scripts/lib/catalogue.mjs` — `buildCatalogue` + `PUBLIC_SCHEMA_VERSION` (shared with components.json — see D-02); frozen-envelope tests live in `scripts/lib/catalogue.test.mjs`
- `scripts/lib/artifacts.mjs` — artifact map closures; where the count threads from the components parse into the catalogue builder
- `scripts/lib/components.mjs` — the single parse producing `componentsIndex.counts.components` (source of truth for the count)
- `scripts/catalog.mjs` — CLI generate flow (already builds `componentsIndex` before `expectedArtifacts()`; zero CLI change expected)
- `catalogue.json` / `components.json` (repo root) — generated artifacts; Phase 9 regeneration must change only `catalogue.json`'s counts block

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- Phase 5 frozen-envelope builder (`scripts/lib/catalogue.mjs`): whitelist projection with deterministic key order — `componentCount` appends last in `counts` following the same insertion-order discipline.
- `artifacts.mjs` closure pattern (mirroring `componentsRender`): the established way to thread the single-parse components index into other builders without re-parsing.
- Phase 7 components parser (`scripts/lib/components.mjs`): already runs in the same generate pass; its `counts.components` total is the same-parse source (203 today).

### Established Patterns
- Pure modules in `scripts/lib/*.mjs`, thin CLI; stock Node builtins only; resolved research consensus is *no new files/modules/artifacts* this phase.
- Deterministic bytes + `--check` byte-compare over all 25 artifacts: any accidental churn in `components.json`/`variants.html` fails the gate visibly.
- Retired-pin succession (PITFALLS P13): when an exact-keys/count assertion is legitimately replaced, its successor invariant lands in the same change.

### Integration Points
- `catalogue.json` counts block: only changed artifact; `schemaVersion` handling per D-01/D-02.
- `components.json`: must stay byte-identical **and** keep `"1.0"` (guards the shared-constant trap).
- Phase 10 (root nav/cards) and Phase 11 (filter) depend on this phase only for a green envelope baseline; they are file-disjoint.

</code_context>

<specifics>
## Specific Ideas

- The count's provenance is the feature: one parse per generate run feeds both files, so disagreement is structurally impossible — the equality test exists to keep it that way against future refactors.
- The publish-state check (D-01) exists because STATE.md's "nothing pushed yet" may be stale (the author has viewed the live Pages site); evidence, not prose, decides the version path.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope. (URL-synced filter state is CATL-22 v2; description-body search and a themes landing page were research-rejected for v1.2.)

</deferred>

---

*Phase: 9-Envelope — `componentCount` in `catalogue.json`*
*Context gathered: 2026-12-07*
