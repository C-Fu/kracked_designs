---
phase: 20-validation-gate-acceptance-hardening
plan: 01
subsystem: testing
tags: [validate, theme-engine, findings, blocking-gate, theme-10]

# Dependency graph
requires:
  - phase: 16-theme-engine-token-contract
    provides: loadThemes, validateTheme, checkContrast and the contrast matrix
  - phase: 17-the-21-authored-theme-definitions
    provides: the real themes.json with 21 passing themes
provides:
  - liveThemeFolders exported as the single catalogue-visible predicate
  - collectThemeFindings - pure THEME-01..04 mapper over engine outcomes
  - checkThemes disk pass wired into collectFindings with summary.themesChecked
  - the THEME-01..04 test table (mapping, ordering, absent file, no-throw, CLI shape)
affects: [20-02 determinism & byte baseline, 20-03 acceptance verdict]

# Actuals (#2632)
actuals:
  tokens: 2500
  tasks: 3
  commits: 2

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Validate classifies engine outcomes into four fixed buckets (shape -> set -> contrast -> exemptions) and never re-implements a check"
    - "A corrupted themes.json is a finding, never a rejected collectFindings (per-theme and file-level try/catch)"

key-files:
  created: []
  modified:
    - scripts/lib/themes.mjs
    - scripts/lib/validate.mjs
    - scripts/lib/validate.test.mjs
    - scripts/catalog.mjs

key-decisions:
  - "Absent themes.json is skipped by validate (themesChecked 0): generate's loadThemes owns the required-file error and unrelated fixture trees stay theme-free. Pinned by a test."
  - "checkContrast is guarded per theme: a theme whose tokens already failed THEME-01 cannot crash the contrast pass."
  - "THEME-04 folds the whole exemption family into one code, carrying the engine sub-code ([exemption-stale], [exemption-ratio], ...) in the message."

patterns-established:
  - "Named finding codes follow <DOMAIN>-<NN>-<slug> and every message names its subject (theme/token/pair/ratio)."

requirements-completed: [THEME-10]

# Coverage metadata (#1602)
coverage:
  - id: D1
    description: "validate runs the same theme checks as generate as a blocking gate, with named findings"
    requirement: THEME-10
    verification:
      - kind: unit
        ref: "scripts/lib/validate.test.mjs#THEME-01..04 table, ordering, absent-file, malformed-file and CLI rows"
        status: pass
      - kind: integration
        ref: "node scripts/catalog.mjs validate --strict (0 errors, 0 warnings, themes 21 checked)"
        status: pass
  - id: D2
    description: "summary.themesChecked and the human report line 'themes <n> checked'"
    requirement: THEME-10
    verification:
      - kind: unit
        ref: "scripts/lib/validate.test.mjs#a tree without themes.json reports no theme findings; a valid themes.json is checked with zero findings"
        status: pass

# Metrics
duration: 15min
completed: 2026-12-08
status: complete
---

# Phase 20 Plan 01: Validate Gate Summary

**validate now loads themes.json and blocks on four named error codes - THEME-01-invalid-token, THEME-02-theme-set-mismatch, THEME-03-contrast-fail, THEME-04-stale-exemption - mapped from the engine's own checks in a fixed deterministic order, with `themes 21 checked` in the report.**

## Performance

- **Duration:** ~15 min
- **Started:** 2026-12-08T03:18:00Z (approximate)
- **Completed:** 2026-12-08T03:35:13Z
- **Tasks:** 3
- **Files modified:** 4

## Accomplishments

- `liveThemeFolders` is exported from the engine: one catalogue-visible predicate, no second filter in validate.
- `collectThemeFindings()` classifies engine outcomes into four buckets appended shape -> set -> contrast -> exemptions; themes follow manifest order and contrast pairs follow MATRIX order.
- `checkThemes()` is wired into `collectFindings()` immediately after manifest/disk parity; an absent file is skipped, a malformed one is one THEME-01 finding, and no ThemeError can reject the gate.
- 9 new tests pin every THEME code, the all-four-buckets ordering, the absent-file skip, the malformed-file no-throw path and the `--json` envelope shape.

## Task Commits

Each task was committed atomically:

1. **Task 1: End-to-end - validate loads themes.json and reports the four named codes** - `6c6582c` (feat)
2. **Task 2: The THEME-01..04 table - mapping, ordering, absent file and CLI shape** - `de8bdaf` (test)
3. **Task 3: Full gate - no artifact moves and strict validation stays clean** - verification only, no commit

_Note: the plan metadata (this SUMMARY) is committed separately._

## Files Created/Modified

- `scripts/lib/themes.mjs` - exported `liveThemeFolders`
- `scripts/lib/validate.mjs` - imports the engine; `collectThemeFindings`, `checkThemes`, `summary.themesChecked`
- `scripts/lib/validate.test.mjs` - FIXTURE_TOKENS/themeFileFor helpers, optional `themes` in makeTree, 9 THEME tests
- `scripts/catalog.mjs` - `themes <n> checked` line in the human report

## Decisions Made

- Absent themes.json is skipped by validate; generate owns the required-file error (pinned by a test).
- Per-theme try/catch around both `validateTheme` and `checkContrast`, so one corrupted theme can never hide the rest or crash the gate.
- THEME-04 carries the engine sub-code in brackets so the exemption family stays one code with an honest cause.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- The gate is active: `validate --strict` is clean with 21 themes checked, `generate --check` stays 26/26, suite at 357 (356 pass, 1 host skip).
- Ready for 20-02 (determinism + byte-regression baseline fixture + successor pins).

## Self-Check: PASSED

- All four THEME-01..04 codes produced by named tests
- Ordering assertion covers all four buckets in one call
- Absent-themes.json test asserts zero theme findings
- No pre-existing test modified in intent (helper additions only)
- `node --test` exits 0 with 357 tests (>= 348 baseline)

---
*Phase: 20-validation-gate-acceptance-hardening*
*Completed: 2026-12-08*
