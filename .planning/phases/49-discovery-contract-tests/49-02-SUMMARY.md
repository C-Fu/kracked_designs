---
phase: 49-discovery-contract-tests
plan: 02
subsystem: testing
tags: [node-test, sha256, contract-pin, atlas, fixture]

# Dependency graph
requires:
  - phase: 48-contrast-mini-matrix-copy-affordances
    provides: the determinism, matrix engine-parity and no-JS completeness tests this plan maps its criteria to
provides:
  - a committed per-theme card-digest fixture (scripts/lib/fixtures/atlas-contract.json)
  - the pin test that fails by theme name, the env-gated record test and the distinctness guard
  - the criteria-to-test map for Phase 49 success criteria 2-5
affects: [50-v2.4-acceptance]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Env-gated record test + read-only pin test over a committed digest fixture (mirrors byte-baseline.test.mjs)"
    - "Per-theme card digests keyed by theme folder in manifest order, so drift fails by theme name"

key-files:
  created:
    - scripts/lib/fixtures/atlas-contract.json
  modified:
    - scripts/lib/atlas.test.mjs

key-decisions:
  - "The pin is a per-card sha256 digest map, not a pasted golden HTML duplicate: a failure names the theme, and atlas.html stays covered by generate --check and the byte baseline"
  - "The record test is added first in file order so a recording run leaves the pin test reading the new fixture"
  - "The pin asserts the ordered key list with deepEqual before comparing digests, so an added or removed theme fails explicitly"

patterns-established:
  - "Contract pin: fixture writes only under KD_RECORD_ATLAS_CONTRACT=1; the pin test never writes"
  - "Distinctness guard: pairwise-distinct digests so a degenerate card split cannot pass"

requirements-completed: [ATLAS-07]

# Metrics
duration: ~12min
completed: 2026-12-13
---

# Phase 49 Plan 02: Discovery & Contract Tests Summary

**Per-theme sha256 card-digest pin for the atlas renderer (38 themes), with an env-gated re-pin path, a distinctness guard and the Phase 49 criteria-to-test map**

## Performance

- **Duration:** ~12 min
- **Started:** 2026-12-13 (session)
- **Completed:** 2026-12-13T10:46:09+08:00 (commit time)
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments

- `scripts/lib/fixtures/atlas-contract.json`: `algorithm: 'sha256'`, a `recordedFrom` provenance line, a PowerShell-aware `refresh` command, and exactly one digest per live theme (38), keyed by theme folder in manifest order.
- `scripts/lib/atlas.test.mjs` extended from 22 to 25 tests: the env-gated record test, the pin test that fails by theme name with the re-pin command in the message, and the distinctness guard. No existing test was renamed or changed.
- Header comment extended to name Phase 49 (ATLAS-07) and the criteria-to-test map.

## Pin coverage (38 themes, manifest order)

cyberpunk_ui, first_order_ui, gundam_ui, harry_potter_moodboard_ui, metro_ui, shoes_ui, teenage_engineering_ui, yumeroom_ui, tape_deck_ui, blueprint_cad_ui, financial_audit_ui, appliance_ui, executive_briefing_ui, imperial_ui, telemetry_rack_ui, irix_ui, plc_hmi_ui, stratcom_ui, rackmount_ui, wipeout_ui, cyberpunk_light_ui, abstract_brutalist_ui, submarine_sonar_ui, air_traffic_ui, icu_monitor_ui, mission_control_ui, nuclear_control_ui, trading_terminal_ui, synth_hardware_ui, drum_machine_ui, watchmaker_ui, coffee_bar_ui, bookshop_ui, botanical_ui, system7_ui, evangelion_ui, steampunk_ui, art_deco_ui

All 38 digests are pairwise distinct (asserted by the guard).

## Criteria-to-test map (Phase 49 success criteria)

| Criterion | Test |
|-----------|------|
| 2. Contract tests pin the renderer output and fail when the rendered card content changes | `contract pin: every atlas card matches its recorded digest, by theme name` (+ the distinctness guard) |
| 3. Rendering twice produces byte-identical output, including reversed theme key order | `determinism: double render, reversed theme map and reversed manifest are byte-identical` |
| 4. Every theme x 8 pairs ratio equals the engine's computed ratio | `matrix: every ratio equals the engine's rounded contrast for every theme and pair` |
| 5. No-JS completeness: every card's content is present with no script | `no-JS completeness: with the script removed every card keeps its content` |

Criterion 1 (hero nav + `llms.txt`) shipped in plan 49-01.

## Task Commits

1. **Task 1+2: pin the atlas card contract per theme** - `4e7ac4f` (test)

The plan defines the commit in Task 2 after the structural gate; both files went in one atomic commit.

## Raw gate tails

`node --test scripts/lib/atlas.test.mjs` (env var unset):

```
ℹ tests 25
ℹ suites 0
ℹ pass 24
ℹ fail 0
ℹ cancelled 0
ℹ skipped 1
ℹ todo 0
```

(the one skip is the record test; with `KD_RECORD_ATLAS_CONTRACT=1` set the same run reports 25 pass / 0 skip and rewrites the fixture)

`node scripts/catalog.mjs validate --strict`:

```
  ✓ validate passed — 38 entries, 42 pages, 38 folders (0 errors, 0 warnings)
```

`node scripts/catalog.mjs generate --check`: every artifact up to date (`... are up to date`), `atlas.html` included.

Task 1 verify: `PASS contract pinned` (the suite is green, the pin is non-empty, `algorithm` is sha256, exactly one `writeFileSync(` in the source, the record env var is present).

Task 2 verify: `PASS pin committed` (`git show --name-only HEAD` lists both files and not `atlas.html`).

## Files Created/Modified

- `scripts/lib/fixtures/atlas-contract.json` - the committed pin: algorithm, recordedFrom, refresh, and 38 per-theme card digests
- `scripts/lib/atlas.test.mjs` - `createHash`/`writeFileSync` imports, the `CONTRACT`/`sha256`/`cardDigests` helpers, the record/pin/distinctness tests and the Phase 49 header map

## Decisions Made

- Per-card digests over a whole-page digest: the failure message names the theme, and the page bytes are already pinned by `generate --check` and the byte baseline.
- The record test precedes the pin test in file order so one recording run leaves a consistent fixture.
- The pin checks the ordered key list before the digests, so a theme added or removed fails on the list, not on a missing key.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- ATLAS-07's renderer pin is in place; Phase 49 criteria 2-5 are mapped to named tests.
- Phase 50 (v2.4 acceptance) can run the full gate and the single attributed byte-baseline re-record. The byte-baseline successor pin stays expected-red (45 !== 44) until that re-record; it was not touched here.

## Self-Check: PASSED

- `scripts/lib/atlas.test.mjs` - FOUND
- `scripts/lib/fixtures/atlas-contract.json` - FOUND
- commit `4e7ac4f` - FOUND
- `49-02-SUMMARY.md` - FOUND

---
*Phase: 49-discovery-contract-tests*
*Completed: 2026-12-13*
