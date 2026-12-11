---
phase: 39-planned-data-contract-drift-guards
plan: 02
subsystem: testing
tags: [node-test, validation, planned-themes, promotion, drift-guards]

# Dependency graph
requires:
  - phase: 39-planned-data-contract-drift-guards
    provides: the planned-theme contract (planned.mjs, planned-themes.json, PLAN-* codes)
provides:
  - checkPlanned wired into validate --strict with a plannedThemes summary counter
  - PROMOTION.md documenting both promotion paths, the guard matrix and the seed policy
  - promotion.test.mjs pinning the doc contract, half-promotion matrix, real-tree disjointness and the drain proof
affects: [40-shelf-rendering, 41-theme-promotion]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Named-code disk pass beside checkThemes: absent file skipped, any failure is one PLAN finding, never a throw"
    - "Doc-contract pin test: PROMOTION.md is asserted to name every step and every guard code"

key-files:
  created:
    - PROMOTION.md
    - scripts/lib/promotion.test.mjs
  modified:
    - scripts/lib/validate.mjs
    - scripts/catalog.mjs
    - scripts/lib/validate.test.mjs

key-decisions:
  - "checkPlanned mirrors checkThemes: an absent planned-themes.json is skipped and any load/drift failure becomes one named PLAN finding, never a throw"
  - "PROMOTION.md documents the seed->live flip as variant mode (add --folder abstract_brutalist_ui --page index.html --label ...), the only mode that flips a seed to live"
  - "PROMOTION.md uses the quoted glob form node --test \"scripts/lib/**/*.test.mjs\" because the directory form is broken on this Node/Windows host"
  - "promotion.test.mjs pins 'variant mode' and '--page' on top of the plan's doc tokens so the seed path cannot silently regress to theme mode"

patterns-established:
  - "PLAN gate: validate.mjs pass + summary counter + CLI line, byte-inert (no generate change)"
  - "Promotion doc pinned by a test, so a stale procedure fails the suite instead of teaching a wrong workflow"

requirements-completed: [SHELF-05]

# Metrics
duration: 10min
completed: 2026-12-10
---

# Phase 39 Plan 02: Planned Contract in the Gate & Promotion Workflow Summary

**checkPlanned inside validate --strict (16 planned rows checked, named PLAN-01..05 findings) plus PROMOTION.md pinned by a four-test contract suite**

## Performance

- **Duration:** ~10 min
- **Started:** 2026-12-10T05:57:00+08:00 (approx)
- **Completed:** 2026-12-10T06:07:00+08:00
- **Tasks:** 3
- **Files modified:** 5 (2 created, 3 modified)

## Accomplishments

- `validate --strict` now runs the planned pass beside the theme pass: the real tree reports `planned themes 16 checked` with 0 errors / 0 warnings, and a half-promotion fails by name.
- Seven integration tests cover the planned pass: absent file, malformed JSON (one `PLAN-01-invalid-data`, never a throw), a valid row, a kept row after promotion (`PLAN-02-live-overlap`), a row naming a seed (`PLAN-05-seed-overlap`), the CLI `--json` counter and the real-tree gate with a derived row count.
- `PROMOTION.md` documents the one-commit rule, the planned->live checklist with exact commands, the seed->live variant-mode command, the guard matrix (half state -> named failure), the pinned seed policy and the never list.
- `promotion.test.mjs` pins the doc (every step token and every PLAN code, plus `variant mode` / `--page`), proves a half-promotion cannot pass, checks real-tree disjointness (the seed appears exactly once as "Seeded") and proves draining one row still validates and drops exactly that item.
- Byte-inert: `generate --check` reports all 26 artifacts up to date and every generated artifact is unchanged.

## task Commits

Each task was committed atomically:

1. **task 1: Wire checkPlanned into validate and the CLI summary** - `14e4b0d` (feat)
2. **task 2: Integration tests for the planned pass** - `c6e72ff` (test)
3. **task 3: Document the promotion workflow and pin it** - `72a8a4d` (docs)

**Plan metadata:** the SUMMARY commit (docs)

## Files Created/Modified

- `scripts/lib/validate.mjs` - imports loadPlanned/validatePlannedFile, adds the checkPlanned pass, `plannedThemes` summary counter and its call after checkThemes
- `scripts/catalog.mjs` - one aligned `planned themes N checked` line in printHuman
- `scripts/lib/validate.test.mjs` - plannedRow/plannedFile/treeWithPlanned helpers and seven planned-pass tests
- `PROMOTION.md` - promotion workflow, guard matrix and seed policy (SHELF-05)
- `scripts/lib/promotion.test.mjs` - doc pin, half-promotion matrix, real-tree disjointness, drain proof

## Decisions Made

- `checkPlanned` mirrors `checkThemes` exactly: absent file skipped (generate owns the required-file contract), any failure is one named PLAN finding.
- The seed flip is documented as **variant mode** with the exact command `node scripts/catalog.mjs add --folder abstract_brutalist_ui --page index.html --label "Abstract Brutalist"`; theme mode refuses an existing folder/id and cannot flip a seed.
- The test command in PROMOTION.md is the quoted glob form, not the directory form (broken on this host).

## Deviations from Plan

One documented adjustment: the plan's checklist text said `node --test scripts/lib/`, but the project context pins the quoted glob `node --test "scripts/lib/**/*.test.mjs"` because the directory form is broken on this Node/Windows host. The doc uses the working form. No code deviations - everything else executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- SHELF-05 is enforced: the drift guards exist before the first promotion, so a forgotten drain fails `validate --strict` by name.
- Ready for Phase 40 (shelf rendering / upcoming.html): it can consume `plannedEntries` and register its artifact in artifacts.mjs.

---
*Phase: 39-planned-data-contract-drift-guards*
*Completed: 2026-12-10*

## Self-Check: PASSED
