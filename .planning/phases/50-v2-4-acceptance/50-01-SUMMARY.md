---
phase: 50-v2-4-acceptance
plan: 01
subsystem: testing
tags: [byte-baseline, sha256, fixture, acceptance, atlas, node-test]

# Dependency graph
requires:
  - phase: 49-discovery-contract-tests
    provides: the hero-nav Design atlas link (8773c9c) that moved index.html, and the atlas contract record test
  - phase: 47-atlas-artifact-card-grid
    provides: atlas.html registered as a generated artifact
provides:
  - the 45-artifact successor pin with atlas.html expected-but-unrecorded
  - the single attributed byte-baseline re-record (index.html only)
  - v2.4 accepted on a full green gate (ACCEPT-03, ATLAS-03, ATLAS-05 closed)
affects: [milestone close, v2.5 planning]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "One-run-only re-record guarded by a pre-written attribution table and a diff check that stops on mismatch"

key-files:
  created:
    - .planning/phases/50-v2-4-acceptance/50-01-SUMMARY.md
  modified:
    - scripts/lib/byte-baseline.test.mjs
    - scripts/lib/fixtures/artifact-baseline.json
    - .planning/REQUIREMENTS.md
    - .planning/ROADMAP.md

key-decisions:
  - "atlas.html stays expected-but-unrecorded (it has its own contract pin), so the record set stays 42 while the successor literal moves to 45"
  - "Exactly one KD_RECORD_BASELINE=1 run, diffed against the pre-written table before committing; a mismatch stops instead of re-running"

patterns-established:
  - "Attributed re-record: pre-write the table, run once, diff, commit, verify"

requirements-completed: [ACCEPT-03]

# Metrics
duration: 4min
completed: 2026-12-13
---

# Phase 50 Plan 01: v2.4 Acceptance Summary

**v2.4 accepted: the successor pin now describes 45 artifacts with atlas.html expected-but-unrecorded, one attributed re-record moved only index.html (02fa34d1 -> 40aa8144, the Phase 49 hero-nav Design atlas link), and the full gate is green (validate 0/0, generate 45/45, suite 710 tests / 707 pass / 0 fail / 3 expected skips).**

## Performance

- **Duration:** ~4 min
- **Started:** 2026-12-13T11:13+08:00 (approx)
- **Completed:** 2026-12-13T11:16+08:00
- **Tasks:** 3
- **Files modified:** 4 (plus this summary)

## Gate Tails

| Gate | Result |
|------|--------|
| `node scripts/catalog.mjs validate --strict` | `✓ validate passed — 38 entries, 42 pages, 38 folders (0 errors, 0 warnings)` |
| `node scripts/catalog.mjs generate --check` | all 45 artifacts up to date (index.html, catalogue.json, components.json, components.html, theme-preview.html, upcoming.html, atlas.html + 38 variants.html) |
| `node --test scripts/lib` | `tests 710 · pass 707 · fail 0 · skipped 3 · duration_ms ≈ 20572` |

The three skips are exactly the expected ones:

1. `record the artifact baseline (KD_RECORD_BASELINE=1 only)` - byte-baseline.test.mjs
2. `record the atlas card contract (KD_RECORD_ATLAS_CONTRACT=1 only)` - atlas.test.mjs
3. `plan02 scan edges: symlinked .html excluded from derivation` - authoring.test.mjs (host symlink guard, `t.skip`)

No fourth skip.

## Attribution Table as Executed

| Artifact | Old sha256 | New sha256 | Cause | Matches table |
|----------|-----------|-----------|-------|---------------|
| index.html | 02fa34d11ba8d89ce42b1b35861385de784341d5f03ccdcdde38d380c2780e71 | 40aa8144d458360b2aadffe76d6ba4a9dbe85f48dd4dd6f812fe97b5885c077f | Phase 49 hero-nav `Design atlas` anchor after `Theme preview` (8773c9c) | yes |
| all other 41 recorded paths | unchanged | unchanged | No generated artifact outside index.html moved in v2.4 | yes |
| atlas.html | not recorded | not recorded | Expected-but-unrecorded by decision (50-CONTEXT) | yes |
| theme-preview.html / upcoming.html | not recorded | not recorded | Expected-but-unrecorded | yes |

The record run happened exactly once (Task 2), after the pre-record gate was confirmed green
(`generate --check` all 45 up to date AND `git status --porcelain -- "*.html" "*.json"` empty),
and with Task 1 already committed so `sourceCommit` advanced meaningfully
`e8b71f9 -> f7b3fe2`. The env var was removed immediately after the run and verified unset.

## Task Commits

Each task was committed atomically:

1. **Task 1: Update the successor pin and the record narrative (no record run)** - `f7b3fe2` (test): `test(50-01): successor pins at 45 artifacts with atlas expected-but-unrecorded`
2. **Task 2: The single attributed record run and fixture diff** - `09f2991` (chore): `chore(50-01): re-record the byte baseline (index.html nav link)`
3. **Task 3: Full green gate and close-out** - `docs(50-01): accept v2.4` (REQUIREMENTS.md, ROADMAP.md + this summary)

## Files Created/Modified

- `scripts/lib/byte-baseline.test.mjs` - record filter excludes atlas.html (three deliberately unrecorded), `newArtifacts` gains atlas.html, v2.4 `recordedFrom` sentence, successor pin 45/42/three unrecorded
- `scripts/lib/fixtures/artifact-baseline.json` - the single attributed re-record: 42 paths, index.html -> 40aa8144..., sourceCommit f7b3fe2
- `.planning/REQUIREMENTS.md` - ACCEPT-03, ATLAS-03, ATLAS-05 checked; traceability rows Complete
- `.planning/ROADMAP.md` - Phase 50 bullet ticked, `**Plans**: 1 plan` + 50-01 entry, v2.4 progress row `1/1 Complete 2026-12-13`, success criterion 3 corrected to the three expected skips
- `.planning/phases/50-v2-4-acceptance/50-01-SUMMARY.md` - this summary

## Decisions Made

- atlas.html stays expected-but-unrecorded (own contract pin; recording it would force a re-record on every atlas change) - per 50-CONTEXT, so the record set stays 42 and the successor literal becomes 45.
- No generated artifact was touched: the generator was already in sync before the record.

## Deviations from Plan

None - plan executed exactly as written (no auto-fixes, no Rule 4 stops; STATE.md left to the orchestrator).

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- v2.4 is accepted and ready for milestone close (audit -> complete -> cleanup).
- The byte baseline is current at `sourceCommit f7b3fe2`; a future artifact change must be a new reviewed, attributed re-record.

---
*Phase: 50-v2-4-acceptance*
*Completed: 2026-12-13*

## Self-Check: PASSED

