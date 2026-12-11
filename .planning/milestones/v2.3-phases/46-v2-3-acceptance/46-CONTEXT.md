# Phase 46: v2.3 Acceptance - Context

**Gathered:** 2026-12-11
**Status:** Ready for planning
**Mode:** Autonomous smart discuss (auto-accepted recommendations)

<domain>
## Phase Boundary

v2.3 is accepted on recorded evidence: the full gate is green, and the tree's bytes are re-recorded exactly once against a pre-written attribution table. This phase includes the milestone's single `KD_RECORD_BASELINE=1` run, browser UAT and prose-count updates. It is the last v2.3 phase; the milestone audit follows.

</domain>

<decisions>
## Implementation Decisions

### The single re-record
- The attribution table is written BEFORE the record: every path that MUST change (38 variants pages, 3 root JSON/HTML artifacts, index.html), every path that MUST NOT change (nothing pre-existing outside the list), and the new-artifact classification.
- Exactly one `KD_RECORD_BASELINE=1` run, no retry; the env var is cleared in the same shell invocation.
- Index exception policy: retire the single-hunk `INDEX_HUNK` exception and hash `index.html` fully like every other artifact, with its diff explained in the attribution table. (If the ledger proves this widens the record beyond attribution, keep the exception and record why.)
- theme-preview.html and upcoming.html are changed artifacts but are not baseline-recorded paths; the ledger keeps that distinction.
- The fixture diff is reviewed against the pre-written table; any unattributable hash fails acceptance.

### UAT
- Browser UAT over plain HTTP: desktop + mobile (320px), light + dark themes, iframe preview, open-in-new-tab, JS-off shelf, zero console errors. Every row needs an observed value; no row is PASS without one.
- The evangelion 320px case (fixed in 45-06) is re-checked.

### Prose and records
- Prose counts updated in PROJECT.md and the READMEs (38 themes, 44 artifacts, 0 seeds, 0 planned).
- The WR-08 grain residual and the UI-review advisories are recorded in the acceptance SUMMARY, not silently dropped.

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- The Phase 46 baseline ledgers written by the Phase 42/43/44/45 audits.
- `byte-baseline.test.mjs` (fixture + recorder), `scripts/catalog.mjs generate --check`.
- Playwright/browse tools for the UAT.

### Established Patterns
- Pre-written attribution tables, exactly one record, reviewed diffs (v2.0/v2.1/v2.2 precedent).
- A row without an observed value is never PASS.

### Integration Points
- `scripts/lib/byte-baseline.test.mjs`, the fixture, `.planning/PROJECT.md`, root README, `llms.txt`.

</code_context>

<specifics>
## Specific Ideas

- This is a verification phase: its deliverable is evidence (gate outputs, the attribution table, the UAT matrix), not new features.

</specifics>

<deferred>
## Deferred Ideas

- Milestone audit/complete/cleanup (the lifecycle step after this phase).
- v2 backlog items (planned.json, reduced motion for effects, offline assets).

</deferred>
