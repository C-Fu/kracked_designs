---
phase: 34-author-effects-for-all-21-themes
plan: 03
subsystem: ui
tags: [tests, successor-pins, neutral-clone, theme-engine, node-test]

# Dependency graph
requires:
  - phase: 34-author-effects-for-all-21-themes
    provides: authored effects for all 21 themes (plan 34-01)
provides:
  - real-file "now emitted" successor in scripts/lib/themes.test.mjs
  - neutralThemeFile helper and the superseded byte-inert/no-residue claims in scripts/lib/page-effects.test.mjs
affects: [34 byte-moving event]

# Actuals (#2632)
actuals:
  tokens: 16000
  tasks: 2
  commits: 2

tech-stack:
  added: []
  patterns:
    - "Successor pins: the same claim kept on a new subject (a neutral clone), never a weakened assertion"
    - "Committed bytes are owned by generate --check, not by a test that renders the same bytes"

key-files:
  created: []
  modified:
    - scripts/lib/themes.test.mjs
    - scripts/lib/page-effects.test.mjs

key-decisions:
  - "The real-file test classifies keys with isNeutralEffects (themed emits authored base values, flat emits its complete defaults) instead of asserting every key is neutral."
  - "The committed theme-preview byte equality is succeeded by generate --check (run by plan 04); the test keeps determinism plus the 21-block structure."
  - "Isolation, containing-block, iframe isolation and themed-determinism tests are untouched."

patterns-established:
  - "Neutral clone: structuredClone(realFile) minus every effects key, so a gate is tested independently of today's data"

requirements-completed: []

coverage:
  - id: D1
    description: "theme-preview test pins classify instead of assuming neutrality"
    verification:
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#page effect slice: the real file emits for a themed key and a flat key; one themed fixture completes both selectors"
        status: pass
    human_judgment: false
  - id: D2
    description: "page-effects pins run their inertness claims on a neutral clone with the successor gate named"
    verification:
      - kind: unit
        ref: "scripts/lib/page-effects.test.mjs#variants wiring / root and components wiring / determinism"
        status: pass
    human_judgment: false

duration: 25min
completed: 2026-12-09
status: complete
---

# Phase 34 Plan 03: Successor Pins Summary

**Every pre-existing pin that assumed the real theme file is neutral now makes the same claim on a neutral clone or on the real-file gate-open form - the suite stays attributable between authoring and the single re-record.**

## Performance

- **Duration:** 25 min
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments

### Six real-file-dependent sites reconciled with named successors
| # | Site | Before | After |
|---|------|--------|-------|
| 1 | `themes.data.test.mjs:166-167` (plan 01) | exact key set `[...TOKEN_KEYS]` | conditional `[...TOKEN_KEYS, 'effects']` + last-key assertion |
| 2 | `themes.test.mjs:1464-1466` | every real key renders `''` | real themed key emits its authored base values, real flat key emits complete defaults, no-key call is `:root` |
| 3 | `page-effects.test.mjs:153-160` | real file is byte-inert on variants | the same claim on `neutralThemeFile(ctx.themeFile)` |
| 4 | `page-effects.test.mjs:177-185` | every real page equals the no-themeFile render | the same claim on the neutral clone |
| 5 | `page-effects.test.mjs:199-203` | committed `theme-preview.html` byte identity | successor named: `node scripts/catalog.mjs generate --check` (plan 04); determinism + 21 blocks kept |
| 6 | `page-effects.test.mjs:276-284` | real-file no-residue | neutral clone for no-residue; `pageTheme(realFile)` default assertion kept |

- Four non-byte-gated suites green together: 93 tests, 93 pass, 0 fail (`themes.test.mjs`, `themes.data.test.mjs`, `page-effects.test.mjs`, `effects.data.test.mjs`).
- Full suite red only at `byte-baseline.test.mjs:117` (the recorded baseline), exactly the expected single pre-record failure; no other file fails.

## Task Commits

1. **Task 1: themes.test.mjs real-file successor** - `9a375cd` (test)
2. **Task 2: page-effects neutral clones** - `5eb4d10` (test)

## Files Created/Modified
- `scripts/lib/themes.test.mjs` - classify real keys via `isNeutralEffects`; neutral proof stays on the fixture.
- `scripts/lib/page-effects.test.mjs` - `neutralThemeFile()` helper; three superseded claims; successor comment for committed bytes.

## Decisions Made
- The real-file test proves both branches on real subjects (a themed key and a flat key) rather than pinning today's exact theme.
- Byte identity of the preview moves to the generator's drift gate, which is the owner of committed bytes.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
- None. The full-suite run's only failure is the by-design byte baseline.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Plan 04 can regenerate and re-record with every non-byte gate already green.

## Self-Check: PASSED
