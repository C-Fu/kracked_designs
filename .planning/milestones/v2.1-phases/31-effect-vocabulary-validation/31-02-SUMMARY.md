---
phase: 31-effect-vocabulary-validation
plan: 02
subsystem: validation pipeline
tags: [named-findings, theme-05, byte-gate, inertness, node-test]

requires:
  - phase: 31
    provides: EFFECT_ERROR_CODE and the effect contract from 31-01

provides:
  - THEME-05-invalid-effect as the fifth named theme bucket, appended after THEME-04
  - code-based classification of engine effect failures (never message text)
  - the byte-inert gate evidence for the whole phase

affects: [34, 35]

actuals:
  tokens: 2500
  tasks: 2
  commits: 1

tech-stack:
  added: []
  patterns:
    - engine-code classification into a fixed-order finding family
    - gate evidence recorded verbatim in the SUMMARY

key-files:
  created: []
  modified:
    - scripts/lib/validate.mjs
    - scripts/lib/validate.test.mjs

key-decisions:
  - "THEME-05 is appended after THEME-04 and classified on err.code === EFFECT_ERROR_CODE, never on message text."
  - "A malformed effects value is a finding, never a throw: collectThemeFindings stays total."

patterns-established:
  - "A new engine failure family joins the published order only by extending the one ordering test, not a parallel one."

requirements-completed: [EFFECT-01]

coverage:
  - id: D1
    description: "THEME-05-invalid-effect bucket classified by engine code and ordered after THEME-04"
    requirement: EFFECT-01
    verification:
      - kind: unit
        ref: "scripts/lib/validate.test.mjs#theme findings are ordered shape, set, contrast, exemptions, effects in one call"
        status: pass
      - kind: unit
        ref: "scripts/lib/validate.test.mjs#a malformed effects value is one THEME-05 finding, never a throw"
        status: pass
    human_judgment: false
  - id: D2
    description: "Byte-inert proof: 26 artifacts, untouched SHA-256 baseline and a green full suite"
    verification:
      - kind: integration
        ref: "node scripts/catalog.mjs generate --check"
        status: pass
      - kind: unit
        ref: "scripts/lib/byte-baseline.test.mjs"
        status: pass
      - kind: unit
        ref: "node --test \"scripts/lib/*.test.mjs\""
        status: pass
    human_judgment: false

duration: 10min
completed: 2026-12-09
status: complete
---

# Phase 31 Plan 02: Validation Pipeline Reservation & Byte-Inert Proof Summary

**THEME-05-invalid-effect reserved as the fifth named theme bucket and the whole phase proven byte-inert: 26 artifacts identical, baseline unmodified, 532-test suite green**

## Performance

- **Duration:** ~10 min
- **Tasks:** 2
- **Files modified:** 2 (+ this SUMMARY)

## Accomplishments

- `collectThemeFindings` now classifies engine effect failures into `THEME-05-invalid-effect` by `err.code === EFFECT_ERROR_CODE`, appended after THEME-04; every other engine error stays THEME-01.
- The one ordering test now sees all five codes in one call and asserts `last(THEME-04) < first(THEME-05)`, exactly one THEME-05 finding naming `gamma_ui` + `effects.crt.scanlines`, and that the effect error is never reported as THEME-01.
- A malformed `effects` value (an array) yields one THEME-05 finding and never throws.
- The phase closes inert: no theme authors effects, so `validate --strict` is unchanged and every artifact byte is identical.

## Gate Evidence (verbatim)

```
$ node scripts/catalog.mjs validate --strict
  ✓ validate passed — 22 entries, 25 pages, 22 folders (0 errors, 0 warnings)

$ node scripts/catalog.mjs generate --check
  ✓ index.html, catalogue.json, components.json, components.html, theme-preview.html, cyberpunk_ui/variants.html, ... cyberpunk_light_ui/variants.html are up to date
  EXIT=0   (26 artifacts up to date)

$ node --test "scripts/lib/byte-baseline.test.mjs"
  tests 5 · pass 4 · fail 0 · skipped 1   (the guarded KD_RECORD_BASELINE recorder)

$ node --test "scripts/lib/*.test.mjs"
  tests 532 · pass 530 · fail 0 · skipped 2

$ git status --porcelain
  ?? .playwright-mcp/
```

The SHA-256 baseline fixture is unmodified (`sourceCommit c256479`, 24 pins, `KD_RECORD_BASELINE` never set); `git status` lists no generated artifact, mockup, `themes.json`, `mockups.json` or baseline change.

## Task Commits

1. **Task 1: THEME-05 end-to-end** - `09afb01` (feat)
2. **Task 2: Byte-inert gate proof** - recorded in this SUMMARY; no production code changed.

**Plan metadata:** committed with this SUMMARY (docs)

## Files Created/Modified

- `scripts/lib/validate.mjs` - fifth bucket, code-based classification, updated doc comment
- `scripts/lib/validate.test.mjs` - five-code ordering, exact THEME-05 finding, never-throw row

## Decisions Made

- The effect bucket is classified structurally (`instanceof ThemeError && code === EFFECT_ERROR_CODE`), so the published family never depends on message text.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None. (Concurrent sessions committed unrelated docs into `.planning/` during execution; every commit here staged only this plan's own paths.)

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Phase 31 is complete: the vocabulary is validated, named, enumerable and inert.
- Phase 32 can build the declaration renderer and `EFFECTS_CSS` base layer on `EFFECT_PATHS`/`EFFECT_VARS`/`EFFECT_FLAG_VARS`/`EFFECT_CAPS` without touching validation.

---
*Phase: 31-effect-vocabulary-validation*
*Completed: 2026-12-09*
