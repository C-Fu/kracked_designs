---
phase: 46-v2-3-acceptance
plan: 03
subsystem: acceptance
tags: [baseline-record, attribution-review, acceptance-verdict]

# Dependency graph
requires:
  - "46-01 (final prose bytes and the regenerated index.html)"
  - "46-02 (the committed 45-row attribution table and the UAT matrix)"
provides:
  - "the single v2.3 baseline re-record: 42 artifacts, index exception retired, sourceCommit ae6c516"
  - "post-record gate snapshot (validate 0/0, generate 44/44, suite 683/681/0/2)"
  - "the 2/2 requirement trace and the Phase 46 acceptance verdict"
affects: []

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "One-way-door record executed exactly once in a single shell invocation that also clears the env var"
    - "Independent post-record review by a checker that parses the pre-written attribution table mechanically"

key-files:
  created:
    - .planning/phases/46-v2-3-acceptance/46-03-SUMMARY.md
  modified:
    - scripts/lib/byte-baseline.test.mjs
    - scripts/lib/fixtures/artifact-baseline.json

key-decisions:
  - "The index exception is retired: index.html is recorded in full (5ac288ce...) and matches the attribution table's current hash."
  - "The single record ran at HEAD ae6c516 with exit 0; no retry was made or needed, and the env var was cleared in the same invocation."
  - "The suite-count drift (plan A2: 682/680; measured: 683/681) is the 78e33fa regression test 46-02 already recorded as D-3 - documented, not forced."

requirements-completed: [ACCEPT-01]

# Metrics
duration: ~30min
completed: 2026-12-11
---

# Phase 46 Plan 03: The Single v2.3 Re-Record and the Acceptance Record Summary

**One attributed baseline re-record (42 paths, index exception retired, sourceCommit ae6c516) reviewed against the pre-written table with all nine invariants PASS, the full gate green, and the Phase 46 acceptance verdict ACCEPTED (4/4 criteria, 2/2 requirements).**

## Performance

- **Duration:** ~30 min
- **Completed:** 2026-12-11
- **Tasks:** 2
- **Files modified:** 2 source + 1 planning

## The Single Record

Command (one shell invocation; the env var is set and cleared inside it):

```powershell
$env:KD_RECORD_BASELINE = '1'
node --test scripts/lib/byte-baseline.test.mjs *> "$env:TEMP\opencode\46-record.log"
$code = $LASTEXITCODE
$env:KD_RECORD_BASELINE = $null
"record exit $code"
```

**One run, at `ae6c516`, 2026-12-11, exit 0.** There is no second invocation - not after the run, not after any of the post-record checks. `KD_RECORD_BASELINE` was empty before the run and is empty after (`ENV CLEARED`), verified in the same and later shell invocations.

Log summary (verbatim from `%TEMP%\opencode\46-record.log`):

```
✔ record the artifact baseline (KD_RECORD_BASELINE=1 only) (212.6644ms)
✔ successor pins: 44 artifacts, 42 HTML pages, theme-preview and upcoming are expected-but-unrecorded (1.9251ms)
✔ the 42 recorded artifacts are byte-identical to the recorded baseline (694.0348ms)
✔ determinism: double render, shuffled key order and LF-only output (2375.1974ms)
✔ index.html is recorded like every other artifact (no exception) (5.1435ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 3451.8948
```

## Reviewed Diff

The record was made against the pre-written table and reviewed before committing by `%TEMP%\opencode\46-fixture-check.cjs` (Node built-ins only; it reads the old fixture via `git show HEAD:scripts/lib/fixtures/artifact-baseline.json`, the new working fixture and `46-ATTRIBUTION.md`). All nine invariants PASS (exit 0):

```
PASS 1. key sets: old 24 -> new 42, equal to the 4 root artifacts + 38 on-disk variants - 24 -> 42 keys, exact set
PASS 2. algorithm/refresh unchanged, newArtifacts, no indexHtml - algorithm sha256, refresh identical, newArtifacts [theme-preview, upcoming], no indexHtml
PASS 3. sourceCommit advanced from 8c66f61 to record-time HEAD - sourceCommit ae6c516 === HEAD
PASS 4. the 21 pre-existing variants: new === old === table current - 21 variants byte-identical across old fixture, new fixture and table
PASS 5. the 3 changed root artifacts: new === table === disk, != old - 3 root artifacts match table + disk and differ from the old fixture
PASS 6. index.html: new === table === disk, no old full hash - index.html full hash matches table + disk; old fixture had only the exception
PASS 7. the 17 new variants: new === table === disk - 17 new variants match table + disk, absent from the old fixture
PASS 8. no artifact outside the table 42 appears; no table path absent - record set === table 42 exactly
PASS 9. recordedFrom contains 'Phase 46' - recordedFrom carries the Phase 46 paragraph
```

Fixture facts after the record: 42 artifact entries (4 root + 38 variants), `sourceCommit` `ae6c516`, `newArtifacts` `["theme-preview.html", "upcoming.html"]`, no `indexHtml` block, `algorithm` still `sha256`, `refresh` unchanged. The 21 pre-existing variants are byte-identical to their old pins; the 3 changed root artifacts and index.html equal the table's current hashes; the 17 new variants are the table's.

## Post-Record Snapshot

Measured after the record and before the Task 1 commit (HEAD `ae6c516`; the fixture's `sourceCommit` is deliberately the record-time HEAD, which is the parent of the record commit `b75e441`).

`node --test scripts/lib/byte-baseline.test.mjs` (env var unset):
```
ℹ tests 5
ℹ pass 4
ℹ fail 0
ℹ skipped 1
```
The one skip is the recorder (`record the artifact baseline (KD_RECORD_BASELINE=1 only)`).

Full suite `node --test "scripts/lib/**/*.test.mjs"` (exit 0):
```
ℹ tests 683
ℹ pass 681
ℹ fail 0
ℹ skipped 2
```
The two skips, named: the recorder skip (`record the artifact baseline (KD_RECORD_BASELINE=1 only)`) and the host symlink skip (`plan02 scan edges: symlinked .html excluded from derivation` - "symlink creation unavailable on this host").

`node scripts/catalog.mjs generate --check` (exit 0) - all 44 artifacts up to date:
```
  ✓ index.html, catalogue.json, components.json, components.html, theme-preview.html, upcoming.html, cyberpunk_ui/variants.html, first_order_ui/variants.html, gundam_ui/variants.html, harry_potter_moodboard_ui/variants.html, metro_ui/variants.html, shoes_ui/variants.html, teenage_engineering_ui/variants.html, yumeroom_ui/variants.html, tape_deck_ui/variants.html, blueprint_cad_ui/variants.html, financial_audit_ui/variants.html, appliance_ui/variants.html, executive_briefing_ui/variants.html, imperial_ui/variants.html, telemetry_rack_ui/variants.html, irix_ui/variants.html, plc_hmi_ui/variants.html, stratcom_ui/variants.html, rackmount_ui/variants.html, wipeout_ui/variants.html, cyberpunk_light_ui/variants.html, abstract_brutalist_ui/variants.html, submarine_sonar_ui/variants.html, air_traffic_ui/variants.html, icu_monitor_ui/variants.html, mission_control_ui/variants.html, nuclear_control_ui/variants.html, trading_terminal_ui/variants.html, synth_hardware_ui/variants.html, drum_machine_ui/variants.html, watchmaker_ui/variants.html, coffee_bar_ui/variants.html, bookshop_ui/variants.html, botanical_ui/variants.html, system7_ui/variants.html, evangelion_ui/variants.html, steampunk_ui/variants.html, art_deco_ui/variants.html are up to date
```

`node scripts/catalog.mjs validate --strict` (exit 0):
```
  folders            38
  manifest entries   38
  pages              42
  themes             38 checked
  planned themes     0 checked
  loose root html    0
  self-contained     42 checked, 0 relative-asset issues
  readme links       99 checked
  house readmes      38 checked
  utf-8 files        496 checked

  ✓ validate passed — 38 entries, 42 pages, 38 folders (0 errors, 0 warnings)
```

Before/after pair - the two expected byte-baseline reds are now zero:
- **Pre-record** (46-02 at `78e33fa`): 683 tests, 679 pass, **2 fail** (both byte-baseline assertions), 2 skips.
- **Post-record**: 683 tests, 681 pass, **0 fail**, 2 skips.

The plan's A2 predicted 682 tests / 680 pass; the measured counts are 683 / 681 because `78e33fa` added one regression test after the plan was written (the same drift 46-02 recorded as deviation D-3). The 2 skips and the 0-fail verdict are unchanged.

## Requirement Traceability

| Requirement | Source | Delivered in | Acceptance evidence | Verdict |
|---|---|---|---|---|
| ACCEPT-01 | REQUIREMENTS.md (Acceptance) | 46-03 (this plan), against 46-02's committed table | The Post-Record Snapshot (validate 0/0, generate 44/44, suite 683/681/0/2) plus the single record at `ae6c516` reviewed against the 45-row table with all nine invariants PASS (the 21 pre-existing variants proven unchanged, changed vs new classified) | PASS |
| ACCEPT-02 | REQUIREMENTS.md (Acceptance) | 46-01 (prose), 46-02 (browser UAT) | 46-02's eight-row UAT matrix over plain HTTP (8/8 PASS: desktop, mobile, light, dark, iframe preview, open-in-new-tab, JS-off shelf observed, evangelion 320px re-check) with zero console errors, plus 46-01's prose counts confirmed by the post-v2.3 PROJECT.md and the green gate here | PASS |

Orphan check (`%TEMP%\opencode\46-trace-check.mjs`): extracts the acceptance ids from REQUIREMENTS.md and asserts the set equals exactly {ACCEPT-01, ACCEPT-02} and each is traced once:
```
PASS acceptance ids = {ACCEPT-01, ACCEPT-02}; each traced once
```

## Accepted Residuals and Advisories

- **WR-08 (effect residual)** - `system7_ui` declares `grain {noise: 0.05}` that the UI-SPEC forbids and the mockup never paints; the removal was rolled back in `fd1ac52` (reverting `a653af5`) because it collides with the G5 pairwise-distinct effect-vector test. **Disposition: ACCEPTED** - carried to the v2 milestone audit; no byte-moving fix before or after the record (a second record is forbidden).
- **45-UI-REVIEW advisories** - overall **17/24** (Copywriting 3/4, Visuals 3/4, Color 3/4, Typography 3/4, Spacing 2/4, Experience Design 3/4); the three priority fixes are `system7_ui` touch targets below the 44px floor at 320px, `system7_ui` rendering two overlapping windows at 320px on load, and `art_deco_ui` missing its declared "Turn the Page" CTA. **Disposition: ACCEPTED as advisories** - no BLOCKER, no defect breaks task completion, and fixing any of them would move mockup bytes after the record; they are carried to the v2 milestone audit.
- **PROJECT.md test-count sentence** - it says the suite runs 682 tests (680 pass, 2 expected skips); the measured suite is 683 (681 pass, 2 skips) after `78e33fa`. **Disposition: ACCEPTED** - the named prose counts (38 themes, 44 artifacts, 0 seeds) are correct; the one-test sentence is stale by the same D-3 drift and is left for the milestone audit rather than edited after the record.

## Acceptance

| # | ROADMAP Phase 46 criterion | Verdict | Evidence |
|---|---|---|---|
| 1 | The full gate is green: `validate --strict` 0 errors/0 warnings, `generate --check` all 44 artifacts up to date, full test suite passes | PASS | Post-Record Snapshot: validate 0/0 (38 entries, 42 pages, 38 folders), generate 44/44, suite 683 tests / 681 pass / 0 fail / 2 expected skips |
| 2 | Exactly one attributed `KD_RECORD_BASELINE=1` re-record matches the pre-written attribution table, changed vs new classified, the 21 pre-existing variants proven unchanged | PASS | The Single Record (one run, `ae6c516`, exit 0, env cleared) + Reviewed Diff (nine PASS invariants; 21 old variants equal old fixture = new fixture = table) |
| 3 | Browser UAT over plain HTTP passes on desktop and mobile, light and dark themes, iframe preview, open-in-new-tab, JS-off shelf, zero console errors | PASS | 46-02-SUMMARY.md UAT matrix: 8/8 rows PASS with observed values and 0 console errors (JS-off observed via CDP, not proxied) |
| 4 | The prose counts in `PROJECT.md` and the READMEs are updated to the post-v2.3 reality (38 themes, 44 artifacts, 0 seeds) | PASS | 46-01 commit `72545de`; grep gate: PROJECT.md:87 "38 folders ... 0 seeds ... 44 artifacts ... 38 per-theme variants.html ... 38 live themes ... 0 planned rows" and the README's 38-row theme table |

**Overall verdict: ACCEPTED** - all four ROADMAP criteria PASS, both requirements traced, and the accepted residuals (WR-08, the UI-review advisories) are recorded above rather than dropped.

## Task Commits

| task | Name | Commit | Files |
| ---- | ---- | ------ | ----- |
| 1 | Retire the index exception, single record and review | `b75e441` | scripts/lib/byte-baseline.test.mjs, scripts/lib/fixtures/artifact-baseline.json |
| 2 | Acceptance record | (this SUMMARY) | .planning/phases/46-v2-3-acceptance/46-03-SUMMARY.md |

## Deviations from Plan

### Measured drift (documented, not forced)

**1. [Measured drift] Full suite is 683 tests / 681 pass, not A2's 682 / 680**
- **Found during:** the post-record gate
- **Issue:** `78e33fa` added one regression test after the plan was written (46-02 already recorded this as D-3).
- **Fix:** None needed - 0 fail and the same 2 expected skips; the extra test passes. Recorded rather than forced.

No deviation touched an artifact, and no second record was made.

## Issues Encountered

- None blocking. The record ran once and passed all five tests; every post-record gate is green.

## User Setup Required

None.

## Next Phase Readiness

- v2.3 is accepted on recorded evidence; the milestone audit/complete/cleanup lifecycle step can proceed. The accepted residuals (WR-08, the 45-UI-REVIEW advisories) are carried there.

---

## Self-Check

- Created file exists: 46-03-SUMMARY.md FOUND
- Fixture: 42 artifacts, no indexHtml, sourceCommit `ae6c516`, newArtifacts `["theme-preview.html", "upcoming.html"]` FOUND
- Single record: one invocation at `ae6c516`, exit 0, env var cleared FOUND
- Nine fixture-check invariants: PASSED
- Trace: ACCEPT-01 and ACCEPT-02 once each, orphan check PASSED
- Verdict: ACCEPTED (4/4 ROADMAP criteria)

## Self-Check: PASSED
