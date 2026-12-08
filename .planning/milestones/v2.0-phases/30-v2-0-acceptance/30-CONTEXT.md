# Phase 30: v2.0 Acceptance - Context

**Gathered:** 2026-12-08
**Status:** Ready for planning
**Mode note:** User delegated all grey-area choices ("pick recommended options"); decisions below are OpenCode's picks, single pass.

<domain>
## Phase Boundary

The milestone is accepted on evidence: full gate, browser UAT over every new surface, and an audit-ready close. Full gate green (`validate --strict` 0/0, `generate --check` all artifacts up to date, `node --test` green with host skips excepted). Browser UAT over plain HTTP covers each feature phase's primary journey (reference comparison, `llms.txt` targets, contrast badges, drawer TOC/search, token editor, markdown constructs, URL-synced filter, prompt helper output, root forward link, tap targets) with no console errors and JS-off checks wherever a requirement depends on it. Byte regression: all pre-existing artifacts byte-identical except deliberately regenerated ones, with an updated SHA-256 baseline and a determinism proof (double render, shuffled key order). A v2.0 milestone audit records 10/10 requirements satisfied plus polish items, every gap closed or accepted into tech debt by the user, and PROJECT/MILESTONES/STATE updated for close.

Requirement: none (milestone acceptance). No UI hint (acceptance phase; browser UAT only).

</domain>

## Implementation Decisions

- **D-01:** Acceptance evidence is a UAT matrix table in the SUMMARY: one row per feature journey (from the phase list) with page, action, expected, observed, JS-off column where applicable, and console-clean column; every row PASS or an explicit recorded failure.
- **D-02:** The byte-regression baseline fixture is updated to the v2.0 head (same mechanism as v1.4 Phase 20's committed baseline), with the deliberately regenerated artifacts enumerated and the rest proven byte-identical.
- **D-03:** Determinism proof: double `generate`, and a shuffled `themes.json`/manifest key-order render, both byte-identical.
- **D-04:** The milestone audit is produced by the autonomous lifecycle after this phase verifies (the acceptance phase readies PROJECT/MILESTONES/STATE inputs; it does not itself run gsd-audit-milestone).

Discretion: UAT harness details, matrix rows beyond the named journeys, baseline fixture shape.

