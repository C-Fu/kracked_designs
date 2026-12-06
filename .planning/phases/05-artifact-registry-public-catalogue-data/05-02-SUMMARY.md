---
phase: 05-artifact-registry-public-catalogue-data
plan: 02
subsystem: catalogue-generation
tags: [node-test, catalogue.json, artifact-registry, deterministic-build]
requires:
  - phase: 05-artifact-registry-public-catalogue-data
    provides: "Plan 01 tracer — catalogue.mjs builder and artifacts.mjs registry driving generate/--check"
provides:
  - "Builder contract pinned by 9 unit tests (envelope, counts, seed nulls, internal-field exclusion, D-08 URL grammar, key order, ordering, adjacency/empty, byte format)"
  - "Registry + CLI contract pinned by 11 tests (stale/missing/orphaned naming, bounded scan, verbatim writes, edit-check-regenerate loop, generate-twice determinism)"
affects: [phase-06-variant-pages, phase-07-component-index]
tech-stack:
  added: []
  patterns:
    - stock node:test + node:assert/strict temp-dir fixtures, execFile argv arrays only
key-files:
  created:
    - scripts/lib/catalogue.test.mjs
    - scripts/lib/artifacts.test.mjs
  modified: []
key-decisions: []
requirements-completed: [CATL-11, GEN-01]
duration: same-session
completed: 2026-12-06
coverage:
  - id: D1
    description: "Builder tests prove envelope shape/values, 22 entries incl. seed with status and empty pages, no note field anywhere, and all entry URLs repo-relative with baseUrl as the only absolute URL (CATL-11, D-16)"
    verification:
      - kind: tests
        ref: "node --test scripts/lib/catalogue.test.mjs — 9 pass, 0 fail"
        status: pass
    human_judgment: false
  - id: D2
    description: "Registry tests prove stale, missing and orphaned artifacts are each named by checkArtifacts and by the CLI, using temp-dir fixtures (GEN-01, D-16)"
    verification:
      - kind: tests
        ref: "node --test scripts/lib/artifacts.test.mjs — 11 pass, 0 fail"
        status: pass
    human_judgment: false
  - id: D3
    description: "Integration test proves generate twice is byte-identical, editing mockups.json without generating makes generate --check fail naming the stale artifacts, and generate makes it pass again (D-16)"
    verification:
      - kind: tests
        ref: "artifacts.test.mjs CLI integration tests (generate twice; edit-check-regenerate; missing/orphan via CLI)"
        status: pass
    human_judgment: false
  - id: D4
    description: "Full phase gate: six-file suite green, validate --strict clean, generate --check clean, index.html SHA-256 unchanged, four pre-existing test files untouched (D-17)"
    verification:
      - kind: tests
        ref: "node --test over all six scripts/lib test files — 78 pass (58 existing + 20 new), 0 fail"
        status: pass
      - kind: other
        ref: "node scripts/catalog.mjs validate --strict — 0 errors, 0 warnings"
        status: pass
      - kind: other
        ref: "node scripts/catalog.mjs generate --check — exit 0, names index.html and catalogue.json"
        status: pass
      - kind: other
        ref: "Get-FileHash index.html = BB11387410B5627D6ED33944C01086B3ECB49B7030E3200181161F7874A97029; git diff vs baseline over the four existing test files is empty"
        status: pass
    human_judgment: false
---

# Phase 5 Plan 02: Catalogue & Registry Test Coverage Summary

**20 new stock-Node tests pin the frozen catalogue envelope, the D-08 previewUrl grammar, and stale/missing/orphaned drift naming at unit and CLI level — full gate 78/78 green**

## Performance

- **Started:** 2026-12-06
- **Completed:** 2026-12-06
- **Tasks:** 3 (builder tests, registry/CLI tests, final phase gate)
- **Files modified:** 2 created

## Accomplishments

- `scripts/lib/catalogue.test.mjs` (9 tests): envelope key order/values, real counts 22/21/1/25 plus synthetic-draft counts (no live+seeds assertion), seed explicit nulls by key presence, recursive no-`note`/`order`/`references` walk, exact `index.html#/gundam_ui/index.html` literal with exactly one `://` in the document, entry/page key order with `variant` surviving on multi-page wipeout_ui, manifest/default-first ordering, seed-adjacency and empty-manifest edges, LF-only single-trailing-newline serialisation with no timestamp-like keys and no input mutation.
- `scripts/lib/artifacts.test.mjs` (11 tests): expected-set order, clean/stale/missing findings (distinct kinds), bounded orphan scan (anticipated `components.*` and `seed_ui/variants.html` named; `notes.txt`/`mockups.json` never findings), finding order (map order then sorted orphans), empty expected set, verbatim CRLF-preserving writes with parent creation, and CLI integration via `execFile` argv arrays — generate-twice byte/SHA identity, edit-without-generate fails `--check` naming both stale artifacts then generate restores exit 0, and missing/orphaned naming with plain generate leaving orphans in place.
- Final phase gate green in one pass: 78 tests pass, `validate --strict` 0/0, `generate --check` exit 0, `index.html` hash unchanged, pre-existing test files untouched.

## Files Created/Modified

- `scripts/lib/catalogue.test.mjs` — Builder unit tests for the public catalogue projection.
- `scripts/lib/artifacts.test.mjs` — Registry temp-dir unit tests plus CLI generate/--check integration tests.

## Decisions Made

None - plan executed exactly as written.

## Deviations from Plan

None - plan executed exactly as written. (No Plan 01 implementation fix was needed: every assertion agreed with the delivered builder/registry/CLI on first run.)

## Issues Encountered

None.

## User Setup Required

None.

## Next Phase Readiness

- Phase 5 execution complete; ready for phase verification.
- Outstanding: none for this plan. CATL-11 and GEN-01 are now satisfied by both plans together.

---
*Phase: 05-artifact-registry-public-catalogue-data*
*Completed: 2026-12-06*

## Self-Check: PASSED
