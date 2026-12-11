---
phase: 39-planned-data-contract-drift-guards
plan: 01
subsystem: data-contract
tags: [node-esm, json-schema, validation, node-test, planned-themes]

requires: []

provides:
  - planned-themes.json with the 16 pinned concepts
  - scripts/lib/planned.mjs pure contract (shape, load, drift, merge)
  - shared FOLDER_RE/ID_RE/HEX_RE exports in manifest.mjs

affects: [40-upcoming-shelf, 41-promotion-guards]

tech-stack:
  added: []
  patterns:
    - exact-key whitelist validation
    - named PLAN-* error codes
    - status derived from the manifest, never stored

key-files:
  created:
    - planned-themes.json
    - scripts/lib/planned.mjs
    - scripts/lib/planned.test.mjs
  modified:
    - scripts/lib/manifest.mjs
    - scripts/lib/validate.mjs

key-decisions:
  - "PLAN-02 covers live+draft folders; PLAN-05 covers seed folders the merge already supplies"
  - "plannedEntries stays total for shape-valid input: manifest-winning de-dupe, order-then-id sort"
  - "PLAN-04 convention is checked across every row before any PLAN-02/PLAN-05 overlap"

patterns-established:
  - "Pure leaf contract module: frozen constant tables, one disk function, named errors"

requirements-completed: [SHELF-01, SHELF-02]

metrics:
  duration: n/a (not instrumented)
  completed: 2026-12-10
---

# Phase 39 Plan 01: Planned Data Contract & Drift Guards Summary

**Validated planned-theme contract: 16 pinned concepts in planned-themes.json behind a pure ESM module with named PLAN-* failures and a deterministic 17-item merged shelf.**

## Performance

- **Duration:** n/a (not instrumented in this session)
- **Started:** 2026-12-10
- **Completed:** 2026-12-10
- **Tasks:** 3
- **Files modified:** 5

## Accomplishments

- `manifest.mjs` is now the single home of the shared grammars (`ID_RE`, `HEX_RE`, `FOLDER_RE`); `validate.mjs` re-exports `FOLDER_RE` so `catalog.mjs` and `authoring.mjs` are untouched.
- `scripts/lib/planned.mjs` is a pure leaf (manifest grammars only) owning the planned contract: exact-key shape validation, the one disk loader, the PLAN-04 → PLAN-02 → PLAN-05 drift ladder, and the manifest-winning merge with derived status.
- `planned-themes.json` records the 16 concepts in build order with exactly `{id, title, subtitle, density, tags, palette, order}` and no stored status.
- 32 `node:test` cases pin the contract matrix and the real tree, including PLAN-02 parity with `liveThemeFolders(manifest)`.

## Task Commits

Each task was committed atomically:

1. **Task 1: Export the shared grammars from manifest.mjs** - `6231f8c` (refactor)
2. **Task 2: Build the pure planned contract module** - `3b5174b` (test, RED) → `5a6b4a5` (feat, GREEN)
3. **Task 3: Author the 16 planned rows and pin the real tree** - `5e2a7a8` (feat)

## Files Created/Modified

- `scripts/lib/manifest.mjs` - exports `ID_RE`, `HEX_RE` and the new `FOLDER_RE`
- `scripts/lib/validate.mjs` - imports `FOLDER_RE` from manifest and re-exports it unchanged
- `scripts/lib/planned.mjs` - the pure planned contract (constants, `PlannedError`, shape/load/drift/merge)
- `scripts/lib/planned.test.mjs` - 32 tests: contract matrix plus real-tree acceptance
- `planned-themes.json` - the 16 pinned concepts, LF-only, BOM-free, single trailing newline

## Decisions Made

- PLAN-02 flags live **and** draft folders; PLAN-05 flags seed folders because the merge already supplies the seed.
- `plannedEntries` shape-validates only and stays total: manifest entries win de-dupe by folder, live entries are removed, status is derived (`Planned`/`Seeded`/`Building`), and the sort is order-then-id (never locale).
- The drift ladder runs as three full passes (convention, then live overlap, then seed overlap) so the reported code never depends on row order.

## Deviations from Plan

### Auto-fixed Issues

None.

### Notes

- Task 2's `loadPlanned` tests use one `mkdtemp` directory for the on-disk cases (the plan suggested inline fixtures only). The load function is the module's only disk access and `themes.test.mjs` uses the same temp-dir pattern for `loadThemes`; all shape/drift/merge tests remain inline.
- The plan-checker parity test was added exactly as requested: PLAN-02 fires on every folder `liveThemeFolders(manifest)` returns, and the shipped ids are disjoint from it (`themes.mjs` imported test-side only).

## Issues Encountered

- `node --test scripts/lib/` fails at the directory level on this host (Node v24.19.0, Windows) even for a one-file probe directory, so it is an environment/runner quirk, not this plan. The identical suite was run as `node --test "scripts/lib/**/*.test.mjs"`: 642 tests, 640 pass, 0 fail, 2 skipped.
- `node scripts/catalog.mjs validate --strict` → 0 errors, 0 warnings; `node scripts/generate.mjs --check` → all 26 artifacts up to date (byte-inert phase confirmed; `catalogue.json`/`components.json` unchanged).

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Plan 39-02 can wire `validatePlannedFile` into `validate --strict` as a `checkPlanned` pass; `FOLDER_RE` is already importable from either `manifest.mjs` or `validate.mjs`.
- Phase 40 shelf surfaces can consume `plannedEntries(manifest, plannedFile)` as the single merged model.

## Self-Check: PASSED

- FOUND: planned-themes.json
- FOUND: scripts/lib/planned.mjs
- FOUND: scripts/lib/planned.test.mjs
- FOUND: 6231f8c, 3b5174b, 5a6b4a5, 5e2a7a8

---
*Phase: 39-planned-data-contract-drift-guards*
*Completed: 2026-12-10*
