---
phase: 43-hardware-instruments-batch-3
plan: 04
subsystem: ui
tags: [audit, phase-close, variety, baseline-ledger, hardware, instruments]

# Dependency graph
requires:
  - phase: 41-pilot-pair
    provides: the promotion workflow and the planned-shelf contract the batch drains
  - phase: 42-enterprise-consoles-batch-5
    provides: 28 live themes and the Phase 46 baseline-ledger format this record updates
provides:
  - the Phase 43 audit table proving all four ROADMAP success criteria with observed output
  - the three-theme variety record (seven axes per theme, pairwise-unique)
  - the updated Phase 46 baseline ledger (expected changed hashes and the must-not-change set before the record)
affects: [46-v2.3-acceptance]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Phase-close audit: every ROADMAP criterion evidenced by one pasted command output, never by prose"
    - "Per-path baseline hash table instead of trusting the byte-identity test's first-mismatch message"
    - "Browser evidence over a temporary plain-HTTP server at 1280px and 320px, then the server is stopped"

key-files:
  created:
    - .planning/phases/43-hardware-instruments-batch-3/43-04-SUMMARY.md
  modified: []

key-decisions:
  - "The three browser UAT rows (console errors + 320px overflow) were OBSERVED this session, not handed to Phase 46: all three mockups report 0 console errors and no horizontal overflow at 1280px and 320px."
  - "The per-path hash sweep, not the byte-identity test, is the authority for the drifted set: exactly catalogue.json, components.json and components.html changed; all 21 pre-existing variants.html are byte-identical."
  - "Phase 46's ledger now names all 34 paths a record would write at 37 artifacts (the fixture holds 24 today), so the 10 variants pages added since v2.2 are classified before the single re-record."

patterns-established:
  - "Audit-only phase close: the SUMMARY is the sole written file; git status asserts nothing else moved"

requirements-completed: [MOCK-03]

# Metrics
duration: n/a (subagent run)
completed: 2026-12-10
---

# Phase 43 Plan 04: Hardware Instruments Batch Audit Summary

**Phase-close audit proving all four ROADMAP Phase 43 criteria with observed output: 31 live themes (0 seeds), 35 pages, 7 planned rows, 37 generated artifacts, the shelf at 31 of 38, exactly the two documented byte-baseline reds (catalogue.json / components.json / components.html drifted, 21 pre-existing variants untouched), and 0 console errors with no horizontal overflow for all three instruments at 1280px and 320px**

## Performance

- **Duration:** n/a - subagent run, exact start not captured
- **Completed:** 2026-12-10
- **Tasks:** 2
- **Files modified:** 1 (this SUMMARY only)

## Accomplishments

- Ran the read-only phase audit: `validate --strict`, `generate --check`, the full suite, the effects/themes focus tests, the shelf/merge check, the per-path baseline hash sweep and a real Playwright browser pass over a temporary plain-HTTP server. No source file changed.
- Every ROADMAP Phase 43 success criterion is now evidenced in one table with its observed output (below), not by prose.
- The Phase 46 baseline ledger is updated with the expected changed hashes, the must-not-change set and the arithmetic (34 recorded paths at 37 artifacts vs the 24 in the fixture today).

## Task Commits

Both tasks write only this SUMMARY, so the plan lands in one docs commit (per the dispatch: no STATE.md/ROADMAP.md writes here).

1. **Task 1: Run the read-only phase audit and fill the SUMMARY audit table** - included in the single SUMMARY commit
2. **Task 2: Record the three-theme variety matrix, the flag resolutions and the updated Phase 46 baseline ledger** - included in the single SUMMARY commit

**Plan metadata:** the SUMMARY commit itself (docs); STATE.md and ROADMAP.md are owned by the orchestrator and were not touched.

## Phase 43 Audit

### ROADMAP success criteria

| # | Criterion (ROADMAP Phase 43) | Observed evidence | Verdict |
| :-- | :--- | :--- | :--- |
| 1 | The three themes exist as house-floor mockups with a house README, manifest entry and 10-token theme set with effects | `validate --strict`: 31 entries, 35 pages, 31 folders, 31 themes checked, 7 planned checked, 31 house READMEs, 0 errors, 0 warnings. Manifest orders 29 `synth_hardware_ui`, 30 `drum_machine_ui`, 31 `watchmaker_ui`; `themes.json` holds 31 sets (defaultTheme `imperial_ui`) each with an effects vector | PASS |
| 2 | Each theme promoted in its own atomic commit and drains its planned row, shelf shrinks by three | `git log --oneline`: `64fd12a` synth, `b89e0bf` drum, `4e59812` watch - one feat commit each (plus its docs summary commit). `planned-themes.json` went 10 → 9 → 8 → 7 rows; remaining orders 10..16 unrenumbered. Shelf meter counts 31 live of 38 | PASS |
| 3 | Every theme passes its per-theme gates the moment it lands | Each 43-0x SUMMARY gate snapshot: `validate --strict` 0 errors/0 warnings, `generate --check` clean, suite 682/678 pass/2 expected byte-baseline reds/2 skips, zero-exemption contrast 8/8 pairs for synth, drum and watch | PASS |
| 4 | Effect vectors distinct and appropriate (box/CRT/grain/motion exercised), zero console errors in the iframe preview | Families: box (synth, drum), crt (drum), grain (synth, watch), motion (drum) - all four exercised, at most three per theme. Browser run over plain HTTP (Playwright Chromium, 1280px and 320px, all three mockups): **0 console errors** and **no horizontal overflow** at both widths (only Tailwind's production warning, shared by every mockup) | PASS |

### Tree counts

| Count | Expected | Observed |
| :--- | :--- | :--- |
| Manifest entries / seeds | 31 / 0 | 31 / 0 |
| Pages | 35 | 35 |
| `themes.json` sets | 31 | 31 (default `imperial_ui`) |
| Planned rows | 7 (orders 10..16) | 7 (orders 10,11,12,13,14,15,16) |
| Generated artifacts | 37 (6 root + 31 variants) | 37 (`generate --check`: every path up to date) |
| Shelf progress meter | 31 of 38 live | 31 of 38 |
| Components pinned counts | 337 / 327 / 114 / 104 | `components.test.mjs` 34/34 pass against the frozen pins |

### Gate runs (observed output)

1. **`node scripts/catalog.mjs validate --strict`** → `✓ validate passed — 31 entries, 35 pages, 31 folders (0 errors, 0 warnings)` (31 themes checked, 7 planned checked, 35 self-contained pages, 75 README links, 31 house READMEs, 172 UTF-8 files).
2. **`node scripts/catalog.mjs generate --check`** → all 37 artifacts (6 root + 31 variants) are up to date; no path stale, missing or orphaned.
3. **`node --test "scripts/lib/**/*.test.mjs"`** → `tests 682, pass 678, fail 2, skipped 2`. The only failing tests:
   - `the 24 pre-existing artifacts are byte-identical to the recorded baseline` - first drift `catalogue.json` (actual `879c774e…`, expected `bb7b5925…`).
   - `index.html differs only by the hero hunk` - baseline index bytes reconstructed `cf4d70af…` vs recorded `a8660bd1…`.
   No variants.html appears in the failure.
4. **`node --test scripts/lib/effects.safety.test.mjs scripts/lib/themes.data.test.mjs`** → 21 tests, 21 pass, 0 fail. Recorded residual exactly `first_order_ui/label-on-accent 4.43` (overlays scanlines, threshold 4.5). D-01 minimum worst-case `3.04:1 financial_audit_ui/focus-on-background` (threshold 3:1). The zero-exemption matrix passes for all 31 themes.
5. **Shelf/merge check** → `shelf disjoint: 31 live, 7 planned, no duplicate seed`.
6. **Page weights:**

| Artifact | Bytes |
| :--- | ---: |
| `index.html` | 644,126 |
| `components.html` | 831,759 |
| `theme-preview.html` | 151,177 |
| `upcoming.html` | 30,374 |

7. **Promotion log** (`git log --oneline`): `64fd12a` feat(43-01) synth, `b89e0bf` feat(43-02) drum, `4e59812` feat(43-03) watch - one commit per theme, each followed only by its docs summary commit.
8. **Per-path baseline hash table** (every fixture path hashed explicitly; the test's first-mismatch message is not relied on):

| Fixture path | Status |
| :--- | :--- |
| `catalogue.json` | **CHANGED** |
| `components.json` | **CHANGED** |
| `components.html` | **CHANGED** |
| `cyberpunk_ui/variants.html` | unchanged |
| `first_order_ui/variants.html` | unchanged |
| `gundam_ui/variants.html` | unchanged |
| `harry_potter_moodboard_ui/variants.html` | unchanged |
| `metro_ui/variants.html` | unchanged |
| `shoes_ui/variants.html` | unchanged |
| `teenage_engineering_ui/variants.html` | unchanged |
| `yumeroom_ui/variants.html` | unchanged |
| `tape_deck_ui/variants.html` | unchanged |
| `blueprint_cad_ui/variants.html` | unchanged |
| `financial_audit_ui/variants.html` | unchanged |
| `appliance_ui/variants.html` | unchanged |
| `executive_briefing_ui/variants.html` | unchanged |
| `imperial_ui/variants.html` | unchanged |
| `telemetry_rack_ui/variants.html` | unchanged |
| `irix_ui/variants.html` | unchanged |
| `plc_hmi_ui/variants.html` | unchanged |
| `stratcom_ui/variants.html` | unchanged |
| `rackmount_ui/variants.html` | unchanged |
| `wipeout_ui/variants.html` | unchanged |
| `cyberpunk_light_ui/variants.html` | unchanged |

   `changed: catalogue.json, components.html, components.json` · `index exception: differs (expected red)`.
   Note: the plan's verify snippet compares the sorted list against the unsorted literal `catalogue.json,components.json,components.html`; compared as a set the changed paths are exactly the three documented ones (`catalogue.json, components.html, components.json`).
9. **Browser console + 320px evidence** (ROADMAP criterion 4): served the repo root with a plain `node:http` server at `http://127.0.0.1:8137` (not `file://`), opened each mockup in Playwright Chromium at 1280px and 320px, then stopped the server.

| Page | 1280px console errors | 1280px overflow | 320px console errors | 320px overflow |
| :--- | :--- | :--- | :--- | :--- |
| `synth_hardware_ui/index.html` | 0 | no (scrollWidth 1265 = clientWidth 1265) | 0 | no (305 = 305) |
| `drum_machine_ui/index.html` | 0 | no (1265 = 1265) | 0 | no (305 = 305) |
| `watchmaker_ui/index.html` | 0 | no (1265 = 1265) | 0 | no (305 = 305) |

## Hardware Instruments Batch Record

### Variety matrix (C10) - seven axes per theme

| Theme | Light/dark intent | Lead font pair | Effect signature | Layout skeleton | Radius | CMP count | Density |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `synth_hardware_ui` | Light (cream faceplate, walnut cheeks) | Space Grotesk / Chivo Mono | `box(bevel, rounded) + grain(noise 0.05)` | Panel-stack (instrument rows, patch-bay band, keyboard footer) | 2px | 10 | enterprise |
| `drum_machine_ui` | Dark (charcoal worked panel) | Barlow Condensed / DM Mono | `box(hard, sharp) + crt(scanlines 0.15, glow 0.2) + motion(pulse 0.08)` | Grid-dominant (transport top, 12×16 matrix centre, pads and bank bottom) | 10px | 9 | enterprise |
| `watchmaker_ui` | Light (warm ivory paper, brass hairlines) | Cormorant Garamond / IBM Plex Mono (Marcellus display caps) | `grain(noise 0.05, vignette 0.05)` | Editorial atelier (asymmetric hero split, exploded-diagram band, catalogue table) | 0 | 9 | consumer |

**Pairwise check (explicit):** synth vs watch share light intent but differ in font pair, effects, skeleton and radius; synth vs drum differ in all five axes; drum vs watch differ in all five axes. **No two rows share all five axes.** Cross-batch: synth's font pair repeats `mission_control_ui` from Phase 42, but the other four axes differ.

### Effect-family coverage

| Family | Themes |
| :--- | :--- |
| box | synth, drum |
| crt | drum |
| grain | synth, watch |
| motion | drum |

All four families exercised across the batch; each theme carries at most three (synth 2, drum 3, watch 1).

### Checker-flag resolutions (final record)

1. **Dark inversion - PHASE DECISION D-43-01** (signed off at planning): `drum_machine_ui` ships the dark charcoal panel, an intentional inversion of the CONTEXT "cream-and-red" hint. Cream legends and orange-red/yellow keys carry the case colours; LED step and playhead legibility are the instrument's identity, and the batch keeps a light/dark/light spread.
2. **Destructive confirmations are text-led, never colour-alone:** `CLEAR PATCH BAY` → `CONFIRM CLEAR` / `KEEP CABLES`; `CLEAR PATTERN` → `CONFIRM CLEAR` / `KEEP PATTERN`; `CLEAR TICKET` → `CONFIRM RESET` / `KEEP DRAFT`. Each confirm carries a 2px `accentAlt` outline, a diagonal hatch and a warning glyph; Escape cancels and focus returns to the trigger.
3. **`watchmaker_ui` Marcellus:** an explicitly display-only single-weight caps face (400 only, never body text). The two-weights-per-family discipline applies to Cormorant Garamond 400/600 and IBM Plex Mono 400/500.

**`grain.noise` deviation:** the UI-SPEC's light-theme wording (`grain.noise <= 0.04`) is superseded by the effects G1 floor; `synth_hardware_ui` and `watchmaker_ui` both ship `grain.noise 0.05`. The matrix and the composited gate still pass with the recorded residual unchanged (`first_order_ui/label-on-accent 4.43`).

### Promotion log

| Theme | Commit | Mode | Gate snapshot from its SUMMARY |
| :--- | :--- | :--- | :--- |
| `synth_hardware_ui` | `64fd12a` | theme add + planned drain (order 7 row removed) | 0 errors/0 warnings - 29 entries, 33 pages, 29 themes, 9 planned; `generate --check` clean; suite 682/678/2/2; contrast 8/8 zero-exemption |
| `drum_machine_ui` | `b89e0bf` | theme add + planned drain (order 8 row removed) | 0/0 - 30 entries, 34 pages, 30 themes, 8 planned; `generate --check` clean; suite 682/678/2/2; contrast 8/8 zero-exemption |
| `watchmaker_ui` | `4e59812` | theme add + planned drain (order 9 row removed) | 0/0 - 31 entries, 35 pages, 31 themes, 7 planned; `generate --check` clean; suite 682/678/2/2; contrast 8/8 zero-exemption |

### Phase 46 Baseline Ledger (updated)

**MUST change at Phase 46** (deliberate, attributed in one reviewed re-record):

- `catalogue.json`, `components.json`, `components.html` - drifted today (measured hashes: catalogue.json `879c774e…` vs recorded `bb7b5925…`).
- `index.html` - the hero-hunk exception no longer reconstructs the baseline (`cf4d70af…` vs recorded `a8660bd1…`); the exception policy is to be decided by Phase 46.
- `theme-preview.html`, `upcoming.html` - new artifacts, currently unrecorded (`newArtifacts` policy decision belongs to Phase 46).
- **The 10 variants pages added since v2.2** (31 variants today vs 21 recorded): `abstract_brutalist_ui`, `submarine_sonar_ui`, `air_traffic_ui`, `icu_monitor_ui`, `mission_control_ui`, `nuclear_control_ui`, `trading_terminal_ui`, `synth_hardware_ui`, `drum_machine_ui`, `watchmaker_ui` - each classified new or recorded deliberately.

**MUST NOT change unless deliberately attributed:** the **21 pre-existing variants.html hashes** (all verified byte-identical this run).

**MUST stay as-is:** the algorithm (`sha256`), the `newArtifacts` policy decision, and the recorded residual in `effects.safety` (`first_order_ui/label-on-accent 4.43`).

**Arithmetic:** at 37 artifacts a record writes **34 paths** (`artifacts.length - 3`, excluding `index.html`, `theme-preview.html` and `upcoming.html`). The fixture holds **24** today (3 root + 21 variants), so exactly **10** variants pages are the delta - matching the list above.

### Open items handed to Phase 46

- The `index.html` exception policy (keep-the-hunk vs record-the-whole-page).
- The new-artifact classification (`theme-preview.html`, `upcoming.html`, the 10 variants pages).
- Browser UAT rows (console + 320px): **observed this session and recorded above** - no hand-off needed.
- Stale root README seed sentence at `README.md:137-138` ("A *seed* exists only as reference material… `abstract_brutalist_ui`") - no seeds remain (0 seeds), so the sentence is stale; and the milestone prose counts that still say the phase is planned.

## Files Created/Modified

- `.planning/phases/43-hardware-instruments-batch-3/43-04-SUMMARY.md` - this audit record. No source file changed.

## Decisions Made

- The browser rows were observed rather than handed off: the session had Playwright and a plain-HTTP server was spun up and stopped around the run.
- The per-path hash sweep is recorded as the authority for the drifted set, so Phase 46 never relies on the test's first-mismatch message.

## Deviations from Plan

None - plan executed exactly as written. The audit changed no source file; `git status --porcelain` shows only this SUMMARY (plus the orchestrator-owned `.planning/STATE.md` and `.planning/ROADMAP.md` edits and the untracked plan/UI-SPEC documents that predate this run).

## Issues Encountered

None. The temporary HTTP server (127.0.0.1:8137) was stopped and the browser closed after the evidence run.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Phase 43 is audited end to end: all four ROADMAP success criteria observed, the counts exact, the expected-red set exact.
- Phase 46 can perform its single attributed re-record against the updated ledger above (34 paths, 24 recorded today, 10 variants to classify).
- Open items (index exception policy, new-artifact classification, stale README seed sentence, milestone prose counts) are recorded above for Phase 46.

---

*Phase: 43-hardware-instruments-batch-3*
*Completed: 2026-12-10*

## Self-Check: PASSED
