# Phase 50: v2.4 Acceptance - Context

**Gathered:** 2026-12-13
**Status:** Ready for planning

<domain>
## Phase Boundary

The v2.4 milestone is accepted: the full gate is green and exactly one attributed byte-baseline re-record was run against a table written before it. No new atlas features, no renderer changes, and no second re-record.

</domain>

<decisions>
## Implementation Decisions

### Baseline Record Set
- `atlas.html` stays expected-but-unrecorded (user choice) - matching the `theme-preview.html` / `upcoming.html` precedent, because the atlas already has its own contract pin that fails by theme name, and recording it would force a re-record whenever the atlas changes. **Reversibility:** one-way for this run - the fixture's one-run-only record policy means a careless re-record cannot be re-run.
- The successor pin keeps its shape: the artifact-count literal moves to 45, `newArtifacts` gains `atlas.html`, and the pin asserts it is absent from the fixture; the record set stays 42.

### Attribution
- The attribution table is written before the record run: one row per artifact whose hash can move, with its path, the old hash, the expected new hash (or "recomputed at record" with the causing commit), and the reason.
- Every changed hash in the fixture diff must match a table row; an unattributable hash blocks acceptance and is never papered over by a second run.

### Acceptance Gate
- The gate is `node scripts/catalog.mjs validate --strict` (0 errors, 0 warnings), `node scripts/catalog.mjs generate --check` (all 45 artifacts up to date, `atlas.html` included), and the full suite `node --test scripts/lib` green with exactly the three expected skips (the byte-baseline record test, the atlas contract record test added in Phase 49, and the host symlink guard).

### Record Run
- Exactly one `KD_RECORD_BASELINE=1 node --test scripts/lib/byte-baseline.test.mjs` (PowerShell: `$env:KD_RECORD_BASELINE=1; node --test scripts/lib/byte-baseline.test.mjs`), followed by removing the env var and diffing the fixture against the table before committing.
- The fixture's `recordedFrom` narrative gains a v2.4 paragraph naming every moved hash; `sourceCommit` advances automatically.

### Close-out
- `ACCEPT-03` is checked off and the v2.4 progress row updated only after the green gate; then the lifecycle runs audit -> complete -> cleanup.

### Decided autonomously
- [Attribution] Q: "Where does the attribution table live?" - Selected: "In the plan, per artifact: path, old -> new hash, causing commit(s)" (reversible technical - text only)
- [Gate] Q: "What is the full suite?" - Selected: "node --test scripts/lib plus generate --check and validate --strict" (reversible technical - re-runnable)
- [Record run] Q: "How is the one-shot record protected?" - Selected: "Pre-write the table, run once, diff before committing" (reversible technical - the table makes the one-way run reviewable)
- [Close-out] Q: "What happens after acceptance?" - Selected: "Lifecycle audit -> complete -> cleanup" (process - no artifact risk)
- [Docs] Q: "REQUIREMENTS/progress updates?" - Selected: "Only after the green gate" (reversible technical - text)

### Claude's Discretion
- The exact attribution-table column layout and how the fixture diff is presented in the summary.

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `scripts/lib/byte-baseline.test.mjs` - the record test (one-run-only, env-gated), the successor pin with its KEPT literals, and the byte-identical comparison.
- `scripts/lib/artifacts.mjs` (`expectedArtifacts`) and `scripts/catalog.mjs` (`generate --check`, `validate --strict`).
- `scripts/lib/fixtures/artifact-baseline.json` - the committed fixture being re-recorded once.

### Established Patterns
- KEPT literals for milestone facts; the fixture's `recordedFrom` carries the accumulated attribution narrative; the record test asserts its expected set before writing anything.

### Integration Points
- `scripts/lib/byte-baseline.test.mjs` literals, `.planning/REQUIREMENTS.md` (ACCEPT-03), `.planning/ROADMAP.md` (v2.4 progress), STATE.md.

</code_context>

<specifics>
## Specific Ideas

- The user chose to keep `atlas.html` out of the recorded baseline; the successor pin should say so explicitly.
- The two env/host-gated skips are joined by the atlas contract record test added in Phase 49 - three expected skips total; a fourth is a finding.

</specifics>

<deferred>
## Deferred Ideas

- None - this closes the milestone.

</deferred>
