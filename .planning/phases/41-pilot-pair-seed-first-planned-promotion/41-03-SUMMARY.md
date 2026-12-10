---
phase: 41-pilot-pair-seed-first-planned-promotion
plan: 03
subsystem: audit
tags: [phase-audit, pilot-pair, byte-baseline, promotion, summary-only]

# Dependency graph
requires:
  - phase: 41/01
    provides: the seed promotion (abstract_brutalist_ui live at order 22)
  - phase: 41/02
    provides: the planned promotion (submarine_sonar_ui live at order 23, planned row drained)
provides:
  - the phase-close audit table proving all five ROADMAP Phase 41 criteria in one run
  - the pilot-pair variety checklist (C10) with the shipped values, not the planned ones
  - the pre-written Phase 46 baseline ledger (what must change, what must not) before the single re-record
affects: [42, 43, 44, 45, 46]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Audit-only plan: run read-only gates, paste observed output, write only the SUMMARY"
    - "The byte-identity test short-circuits at the first drifted path, so the exact drifted set is proven by hashing all 24 recorded artifacts independently"

key-files:
  created:
    - .planning/phases/41-pilot-pair-seed-first-planned-promotion/41-03-SUMMARY.md
  modified: []

key-decisions:
  - "The expected-red set is accepted as exactly two tests: the byte-baseline index exception and the byte-identity test, whose complete drifted set is catalogue.json, components.json and components.html (0 variants pages)"
  - "The Phase 46 ledger arithmetic is recorded now: the recorder's baselinePaths filter excludes index.html, theme-preview.html and upcoming.html, so a record at 44 artifacts writes 41 paths (the fixture holds 24 today; a record today would write 26)"
  - "The 21 pre-existing variants.html hashes are the must-not-change set; the 17 new variants pages (2 landed now + 15 from Phases 42-45) are classified new-or-recorded deliberately at Phase 46"
  - "No design decision is re-opened: page weights, contrast values and copy are recorded as shipped, not changed"

patterns-established:
  - "A phase-close audit writes before/after evidence of the byte-baseline state so the next milestone's single re-record has a pre-written attribution table"

requirements-completed: [MOCK-01]

# Metrics
duration: ~10min (audit-only; approximate)
completed: 2026-12-10
---

# Phase 41 Plan 03: Phase-Close Audit & Pilot-Pair Record Summary

**Audited Phase 41 end to end on recorded evidence: 23 live entries (0 seeds), 27 pages, 23 theme sets, 15 planned rows, 29 artifacts and a 23/38 shelf meter all verified, the suite red only on the two documented byte-baseline tests (drifted set exactly catalogue.json, components.json, components.html), and the pilot pair proven distinct on every C10 axis with a pre-written Phase 46 baseline ledger.**

## Performance

- **Duration:** ~10 min (audit-only run; wall clock approximate)
- **Completed:** 2026-12-10T03:36Z
- **Tasks:** 2
- **Files modified:** 0 source files; 1 written file (this SUMMARY)

## Accomplishments

- Ran every read-only gate once and pasted the observed output: `validate --strict` 0 errors / 0 warnings, `generate --check` 29 artifacts up to date, the suite at 682 tests (678 pass, 2 fail, 2 skipped).
- Proved the expected-red set is exactly the two byte-baseline tests and that the drifted set is exactly `catalogue.json`, `components.json`, `components.html` - the 21 variants pages are byte-identical to the fixture, so no pre-existing variants page drifted.
- Verified every tree count against real output: 23 manifest entries (0 seeds), 27 pages, 23 `themes.json` sets (default `imperial_ui`), 15 planned rows (orders 2..16), 29 generated artifacts (6 root + 23 variants), shelf meter 23/38.
- Measured the four page weights: `index.html` 523,389 B, `components.html` 637,981 B, `theme-preview.html` 132,523 B, `upcoming.html` 40,288 B (no budget test exists; a large jump is a Phase 46 design question).
- Wrote the pilot-pair record from the shipped files - both themes' density, intent, fonts, effects, skeleton, radius and CMP counts - and the Phase 46 baseline ledger before the single re-record.

## Task Commits

Both tasks write the same file (this SUMMARY), so they land in one atomic `docs` commit - the plan's only commit:

1. **Task 1: Run the read-only phase audit and fill the SUMMARY audit table** - no separate commit (same file as Task 2)
2. **Task 2: Record the pilot-pair variety checklist and the Phase 46 baseline ledger** - `docs(41-03): phase-close audit and pilot-pair record`

The SUMMARY is committed in that commit, so the hash cannot be self-recorded inside it; it is reported to the orchestrator on completion. No source file was committed because none changed.

## Phase 41 Audit

One row per ROADMAP Phase 41 success criterion, then one per count. Every "Observed" cell is pasted from the command output in this run.

| Criterion | Evidence | Observed |
|---|---|---|
| C1 - `abstract_brutalist_ui` is a live catalogued theme: house README, live manifest entry, 10-token `themes.json` set with effects, variants page and preview working | `mockups.json` entry; `themes.json`; `generate --check`; catalogue/theme-preview content | Entry `status: live`, order 22, density consumer; 7 `data-component` hooks (CMP-01..07); token set present (10 tokens + effects `box.hard` + grain 0.06/0.08); `abstract_brutalist_ui/variants.html` up to date; card in `catalogue.json` and option in `theme-preview.html` (both `True`) |
| C2 - `submarine_sonar_ui` ships as a house-floor mockup with README, manifest entry and theme set | Same sources plus the CMP sweep | Entry `status: live`, order 23, density enterprise; 9 hooks (CMP-01..09); CRT + grain token set; `submarine_sonar_ui/variants.html` up to date; card and preview option present; self-contained check reports 0 relative-asset issues over 27 pages |
| C3 - each promotion is one atomic commit; the theme is live everywhere and the planned row is drained; planned ∩ manifest = ∅ | `git log --oneline -4`; shelf check | `f830ba7 feat(41-01): promote abstract_brutalist_ui from seed to live`; `5338086 feat(41-02): promote submarine_sonar_ui from planned to live` - one commit each; shelf check prints `shelf disjoint: 23 live, 15 planned, no duplicate seed` (it throws on any planned/manifest overlap) |
| C4 - the shelf merge shows the seed no longer duplicated and the promoted concept gone from planned | Shelf check | Same line: no entry has `status === 'seed'`, 15 planned rows, neither promoted id remains planned |
| C5 - `validate --strict`, `generate --check` and the full suite pass after each promotion | This run, plus the gate snapshots in 41-01/41-02 | validate 0/0; generate 29/29 up to date; suite red only on the two documented byte-baseline tests (see below) |
| Count: manifest entries / seeds | `validate --strict`; shelf check | 23 entries, 0 seeds |
| Count: pages | `validate --strict` | 27 pages |
| Count: `themes.json` sets | `node` read of `themes.json` | 23 sets, `defaultTheme: imperial_ui` |
| Count: planned rows | `validate --strict`; shelf check | 15 rows, orders `[2..16]` |
| Count: generated artifacts | `generate --check` | 29 (6 root + 23 variants), no stale/missing/orphaned path |
| Count: shelf progress meter | `upcoming.html`; `index.html` | `23 / 38` on both |
| Count: page weights | `Get-Item ... Length` | index 523,389 · components 637,981 · theme-preview 132,523 · upcoming 40,288 bytes |

### Gate Evidence (raw)

- `node scripts/catalog.mjs validate --strict` → `✓ validate passed — 23 entries, 27 pages, 23 folders (0 errors, 0 warnings)`; counters: folders 23, manifest entries 23, pages 27, themes 23 checked, planned themes 15 checked, loose root html 0, self-contained 27 checked with 0 relative-asset issues, readme links 67 checked, house readmes 23 checked, utf-8 files 141 checked.
- `node scripts/catalog.mjs generate --check` → all 29 paths up to date (`index.html`, `catalogue.json`, `components.json`, `components.html`, `theme-preview.html`, `upcoming.html` + 23 `variants.html`).
- `node --test "scripts/lib/**/*.test.mjs"` → `tests 682 · pass 678 · fail 2 · skipped 2`; failing tests exactly `byte-baseline.test.mjs:132` ("the 24 pre-existing artifacts are byte-identical to the recorded baseline") and `byte-baseline.test.mjs:186` ("index.html differs only by the hero hunk").
- Independent drift check over all 24 recorded artifacts: `drifted: 3 ["catalogue.json","components.json","components.html"] · identical: 21 · variants drifted: 0 []`.
- `node --test scripts/lib/effects.safety.test.mjs scripts/lib/themes.data.test.mjs` → `tests 21 · pass 21 · fail 0 · skipped 0`; the D-01 finding set equals the recorded residual exactly (`first_order_ui` / `label-on-accent` / 4.43 / min 4.5 / overlays `scanlines`), the measured D-01 minimum worst case is `3.04:1 on financial_audit_ui/focus-on-background` (threshold 3:1), and "no theme relies on a contrast exemption" passes over all 23 themes (the matrix loops the live manifest; the test title still says "all 21 themes" - a stale literal, see Issues).
- Shelf check: `shelf disjoint: 23 live, 15 planned, no duplicate seed`.

## Pilot-Pair Record

### Variety checklist (C10) - shipped values

| Axis | `abstract_brutalist_ui` | `submarine_sonar_ui` | Shared? |
|---|---|---|---|
| Promotion path | seed → live (variant add + metadata edit) | planned → live (theme add + drain) | no |
| Density | consumer | enterprise | no |
| Light/dark intent | light (paper `#f4efe6`) | dark (void `#050708`) | no |
| Lead font pair | Fraunces + IBM Plex Mono | Rajdhani + Share Tech Mono | no |
| Effect signature | `box: hard` + grain 0.06/0.08 | CRT scanlines 0.12 / glow 0.40 / bloom 0.06 / curvature 0.25 + grain 0.05/0.15 | no |
| Layout skeleton | editorial poster (masthead → controls → asymmetric stage → columns → colophon) | console deck (telemetry strip → scope/waterfall deck → data rail → action panels) | no |
| `--kd-radius` | `0` | `2px` | no |
| CMP count | 7 (CMP-01..07) | 9 (CMP-01..09) | no |

No axis is shared: the pair differs in density, intent, font pair, effect vector, skeleton, radius and CMP count.

### Promotion log

| Theme | Commit | Mode | Gate snapshot (from its SUMMARY) |
|---|---|---|---|
| `abstract_brutalist_ui` | `f830ba7` | variant add for the seed (`catalog.mjs add --page index.html`, then hand-edited metadata) | validate 0/0 (22 entries, 26 pages, 22 folders, 22 themes, 16 planned) · generate --check 28 artifacts · suite 678 pass / 2 expected byte-baseline fails / 2 skips |
| `submarine_sonar_ui` | `5338086` | theme add + drain (full PROMOTION.md path) | validate 0/0 (23 entries, 27 pages, 23 folders, 23 themes, 15 planned) · generate --check 29 artifacts · suite 678 pass / 2 expected byte-baseline fails / 2 skips |

### Phase 46 Baseline Ledger

Written before the single re-record so the Phase 46 diff is attributable, never re-attributed after the fact.

**MUST change at Phase 46** (each hash mapped to its cause):

| Path | Why it must change |
|---|---|
| `catalogue.json` | two promotions changed the public envelope (entries, counts, componentCount) |
| `components.json` | component corpus grew (251 → 260 records) |
| `components.html` | rendered from `components.json` |
| `index.html` | exception policy to be decided at Phase 46 (differs beyond the hero hunk since the Upcoming shelf landed) |
| `theme-preview.html` | 23 themes now; it is excluded from the hashed baseline but must be classified |
| `upcoming.html` | shelf shrank (23/38); excluded from the hashed baseline but must be classified |
| 17 new variants pages | 2 landed now (`abstract_brutalist_ui`, `submarine_sonar_ui`) + 15 from Phases 42-45 - classify each as new (excluded) or recorded deliberately |

**MUST NOT change unless deliberately attributed:** the 21 pre-existing `variants.html` hashes recorded in `scripts/lib/fixtures/artifact-baseline.json` (all 21 verified byte-identical in this audit).

**MUST stay as-is:** the `algorithm` (`sha256`), the `newArtifacts` policy decision (currently `["theme-preview.html"]`), and the recorded residual in `effects.safety` (`first_order_ui` / `label-on-accent` 4.43). No cap, threshold, theme or pair may move to make the re-record easier.

**Arithmetic for the record:** the recorder's `baselinePaths` filter excludes `index.html`, `theme-preview.html` and `upcoming.html`. At the Phase 46 tree of 44 artifacts a record would write 41 paths; the fixture holds 24 today (a record today would write 26). Phase 46 owns that policy decision.

**Open items handed to Phase 46:** the `index.html` exception policy; the new-artifact classification (17 variants pages + the two unrecorded root pages); the stale root README seed sentence (`README.md` lines 137-139 still say a seed exists for `abstract_brutalist_ui`); the milestone prose counts (`PROJECT.md` / READMEs).

## Files Created/Modified

- `.planning/phases/41-pilot-pair-seed-first-planned-promotion/41-03-SUMMARY.md` - this audit table, pilot-pair record and baseline ledger (the plan's only written file).

No source file was modified.

## Decisions Made

- The expected-red set is accepted as exactly the two byte-baseline tests, and the complete drifted set was established independently (all 24 recorded hashes recomputed) rather than trusting the short-circuiting assertion.
- The ledger is written from the fixture's actual shape (24 recorded paths, 21 variants among them) so the Phase 46 arithmetic is checked, not assumed.

## Deviations from Plan

None - the audit produced exactly the documented state: 23/0/27/23/15/29, the 23/38 meter, and the two expected byte-baseline reds with exactly three drifted root paths and zero variants drift.

### Deliberate Plan-Driven Adjustments

- **The tree was not clean before this plan ran.** `.planning/ROADMAP.md` and `.planning/STATE.md` were already modified and the phase PLAN/UI-SPEC/SUMMARY files untracked (orchestrator-owned; this executor was told not to update them). None were touched; `git status --porcelain` shows them plus this SUMMARY and nothing else new.

## Issues Encountered

- The byte-identity test asserts per artifact and aborts at the first drift (`catalogue.json`), so its single error line cannot name the whole set. An independent hash pass over all 24 recorded artifacts was run to prove the set is exactly `catalogue.json`, `components.json`, `components.html`.
- Cosmetic observation, not fixed (tests are not edited in this phase): `effects.safety.test.mjs:113`'s title says "all 21 themes" while the loop iterates every live theme (23). It passes; the literal is stale.

## Known Stubs

None introduced - no source file was created or modified.

## Threat Surface Scan

No new surface. The audit is read-only: every gate evidence line is pasted with its command (T-41-10), only `--check`/`validate`/read-only tests ran and `git status` was asserted before and after (T-41-11), and nothing secret was read or written (T-41-12). The baseline recorder (`KD_RECORD_BASELINE=1`) was never run and `generate` was never run in write mode.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Both promotion paths are proven and audited; Phases 42-45 can repeat 41-01/41-02 as templates and Phase 46 can re-record against this ledger.
- The byte baseline stays expected-red until Phase 46; do not re-record it earlier.

---

*Phase: 41-pilot-pair-seed-first-planned-promotion*
*Completed: 2026-12-10*

## Self-Check: PASSED

- Written file exists: `41-03-SUMMARY.md` (the plan's only write).
- No source file changed: the audit ran validate, generate --check and read-only tests only; `git status --porcelain` after the write shows the pre-existing orchestrator-owned dirt plus this SUMMARY.
- Required sections present: `## Phase 41 Audit`, `## Pilot-Pair Record`, `## Phase 46 Baseline Ledger` with `MUST NOT change`.
