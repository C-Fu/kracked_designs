# Phase 38: v2.2 Acceptance - Context

**Gathered:** 2026-12-09
**Status:** Ready for planning

<domain>
## Phase Boundary

The milestone is accepted on evidence: full gate, browser UAT across the unified surfaces and curvature, one attributed baseline re-record, byte-regression review and 4/4 requirement traceability. No UI hint (acceptance phase).

Requirement: none (acceptance). Depends on Phases 36-37.

</domain>

<decisions>
## Implementation Decisions

- **D-01 (Attribution rule):** Before the single `KD_RECORD_BASELINE=1` run, the SUMMARY carries a table mapping every changed artifact hash to the phase/plan that changed it (36 migration steps, 37 curvature), with `catalogue.json`/`components.json` shown unchanged and the index exception hunk re-verified. The re-record diff must match that table exactly; any unattributable hash fails acceptance.
- **D-02 (UAT matrix):** Nine rows: root default theme; a light theme's variants page (drawer, sticky bar, viewer); components under a light theme (filter + drawer); theme-preview switching curvature low/high live; 320px curvature high; 1280px curvature high; Reduce effects dims curvature; JS-off full list; console-clean on every row.
- **D-03 (Gate sequencing):** Pre-record snapshot: `validate --strict` 0/0, `generate --check` 26/26, full suite green except the byte-baseline test (excluded by design), determinism proofs pass. Then the single re-record. Post-record snapshot: byte-baseline green, full suite green, `--check` still 26/26, JSONs byte-identical. Both snapshots recorded in the SUMMARY.

### OpenCode's Discretion
- UAT harness details, exact evidence formatting, and the index-exception verification mechanics within D-01.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

- `.planning/ROADMAP.md` § Phase 38
- `.planning/research/SUMMARY.md` (baseline rule), `.planning/phases/36-unified-vocabulary-migration/36-CONTEXT.md`, `.planning/phases/37-crt-curvature/37-CONTEXT.md`
- `scripts/lib/fixtures/artifact-baseline.json`, `scripts/lib/byte-baseline.test.mjs`, `scripts/catalog.mjs`

</canonical_refs>

<code_context>
## Existing Code Insights

- The fixture hashes disk files for 24 paths including both JSONs; the index exception hunk reconstitutes the v1.3 baseline.
- Prior acceptance phases (v2.0 Phase 30) established the pre/post gate and UAT-table pattern.

</code_context>

<specifics>
## Specific Ideas

- Acceptance is the moment the attribution table stops being bookkeeping and becomes proof: the diff either matches the pre-written story or it doesn't.

</specifics>

<deferred>
## Deferred Ideas

- Nothing further in v2.2.

</deferred>

---

*Phase: 38-v2.2 Acceptance*
*Context gathered: 2026-12-09*
