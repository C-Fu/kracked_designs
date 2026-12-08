---
phase: 31-effect-vocabulary-validation
plan: 01
subsystem: theme engine
tags: [schema-as-data, effect-vocabulary, named-errors, determinism, node-test]

requires:
  - phase: 16-theme-engine-token-contract
    provides: TOKEN_SPEC/GRAMMAR-as-data, ThemeError, round2, loadThemes BOM handling

provides:
  - EFFECT_SPEC and the derived EFFECT_PATHS/EFFECT_DEFAULTS/EFFECT_VARS/EFFECT_FLAG_VARS/EFFECT_CAPS
  - EFFECT_ERROR_CODE, validateEffects(), resolveEffects(), isNeutralEffects()
  - ThemeError path/reason structural fields
  - the reserved data-reduce-effects pause contract

affects: [32, 33, 34, 35]

actuals:
  tokens: 7000
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - schema-as-data with one canonical EFFECT_PATHS flatten
    - reject-never-clamp strength grammar over round2 fixed points
    - structural named errors ({ code, path, reason }) with the message as their human form
    - exhaustive EFFECT_PATHS-driven tables that fail when a field lacks a fixture row

key-files:
  created: []
  modified:
    - scripts/lib/themes.mjs
    - scripts/lib/themes.test.mjs

key-decisions:
  - "EFFECT_SPEC is the only literal; every table is derived from it and deeply frozen at module load."
  - "Strength acceptance is the round2 fixed point in [0,1]; invalid input is rejected by name, never rounded or clamped."
  - "Resolution iterates EFFECT_PATHS with hasOwnProperty and returns a fresh mutable copy, so defaults and authored input stay untouched."
  - "The pause contract ships as two exported constants (attribute + :root selector) with no CSS consumer until Phase 32/35."

patterns-established:
  - "Effect vocabulary: one spec literal -> derived path/var/flag/cap tables -> every consumer iterates EFFECT_PATHS."
  - "Exhaustive generated table: a per-path fixture map whose key set must deep-equal EFFECT_PATHS."

requirements-completed: [EFFECT-01]

coverage:
  - id: D1
    description: "Effect vocabulary, named-failure validation and deterministic resolution in the pure theme engine"
    requirement: EFFECT-01
    verification:
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#effect contract/grammar/vocabulary/resolution/neutrality/determinism tables"
        status: pass
    human_judgment: false
  - id: D2
    description: "Reserved data-reduce-effects pause contract exported as data with no consumer"
    verification:
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#effect pause contract is reserved as data"
        status: pass
    human_judgment: false

duration: 15min
completed: 2026-12-09
status: complete
---

# Phase 31 Plan 01: Effect Vocabulary & Validation Summary

**Frozen 4-family/9-field effect contract with structural named errors, deterministic hasOwnProperty resolution and EFFECT_PATHS-driven exhaustive tables**

## Performance

- **Duration:** ~15 min
- **Tasks:** 3
- **Files modified:** 2

## Accomplishments

- `EFFECT_SPEC` as the single literal home of the effect schema, with `EFFECT_PATHS`, `EFFECT_DEFAULTS`, `EFFECT_VARS`, `EFFECT_FLAG_VARS` and `EFFECT_CAPS` all derived and deeply frozen.
- `validateEffects`/`resolveEffects`/`isNeutralEffects`: closed enum allowlists, bounded strengths (finite, [0,1], 2-decimal fixed point, `-0` rejected), prototype-key and injection-canary rejection, and a resolution merge that never spreads authored keys.
- `validateTheme` accepts the optional `effects` sibling while keeping the token exact-set message for missing/extra tokens.
- The `data-reduce-effects` pause contract is reserved as exported data; no CSS consumes it.
- Tests grew 35 -> 51 in `themes.test.mjs`; the full suite is 531 (529 pass, 2 host skips, 0 fail) and `generate --check` stays 26/26.

## Task Commits

1. **Task 1: Effect contract, derived vocabulary and resolving merge** - `4ac0755` (feat)
2. **Task 2: Closed enum and bounded strength grammar with structural errors** - `7022ec0` (feat)
3. **Task 3: Caps, pause contract, neutrality and exhaustive determinism tables** - `2ab17b8` (feat)

**Plan metadata:** committed with this SUMMARY (docs)

## Files Created/Modified

- `scripts/lib/themes.mjs` - effect contract section, ThemeError path/reason, validateTheme sibling
- `scripts/lib/themes.test.mjs` - 16 new tests across the contract, grammar, vocabulary, resolution, neutrality, determinism and exhaustive tables

## Decisions Made

- Derived tables are built once at module load and deep-frozen; the resolver returns a fresh mutable copy so callers can never mutate `EFFECT_DEFAULTS`.
- Enum failures list the allowed values; strength failures state the exact rule that failed (type/finiteness, range, canonical `-0`, 2-decimal precision).
- Unknown family/field names are reported sorted-first so the first error is independent of input key order.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Wave 2 (31-02) can classify the engine's `theme-invalid-effect` code in the validation pipeline.
- The vocabulary is inert: no artifact byte moved, so Phases 32-35 consume it without a data migration.

---
*Phase: 31-effect-vocabulary-validation*
*Completed: 2026-12-09*
