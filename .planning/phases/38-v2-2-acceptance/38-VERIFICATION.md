---
phase: 38-v2-2-acceptance
verified: 2026-12-10T12:30:00Z
status: passed
score: 9/9 must-haves verified
overrides_applied: 0
re_verification: false
---

# Phase 38: v2.2 Acceptance Verification Report

**Phase Goal:** The v2.2 tree is accepted on recorded evidence: a full green gate, browser UAT on the real surfaces, and exactly one attributed baseline re-record with a reviewed byte-regression diff.
**Verified:** 2026-12-10
**Status:** passed
**Re-verification:** No — initial verification

Verification was performed against the working tree at HEAD `1d2ee07` (clean), not the SUMMARY claims. Every roadmap success criterion was re-measured by re-running the gate commands or by inspecting the repository's own bytes/history.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Full gate green: `validate --strict` 0 errors/0 warnings, `generate --check` 26/26, full suite passes with only expected host skips, `catalogue.json`/`components.json` byte-identical to pre-milestone | ✓ VERIFIED | Re-ran: validate exit 0, "0 errors, 0 warnings", themes 21 checked; generate --check exit 0, all 26 artifacts up to date; suite 610 tests = 608 pass + 0 fail + 2 skips (recorder skip in byte-baseline.test.mjs, symlink skip in authoring.test.mjs); both JSONs sha256 = `bb7b5925…` / `41369166…` (fixture values) and `git diff --stat 1eeca69 -- catalogue.json components.json` empty |
| 2 | Exactly one `KD_RECORD_BASELINE=1` re-record under the attribution rule: every changed hash attributable, both JSON entries unchanged, index exception updated, reviewed diff nothing unexplained | ✓ VERIFIED | Fixture history: the only Phase 38 commit touching `artifact-baseline.json` is `702a6a4` (parent = record-time HEAD `8c66f61`); sourceCommit advanced once `1eeca69` → `8c66f61`; `git diff --numstat 8c66f61..702a6a4` on the fixture = 24/24; diff = 1 sourceCommit + 22 artifact hashes + 1 index baseline, JSON lines untouched; index exception independently recomputed: hunk count 1, sha256(index minus hunk) = `a8660bd1…` = fixture value |
| 3 | Determinism proven at the acceptance head: 26 artifacts render identically twice and under fully reversed key order, LF only | ✓ VERIFIED | `node --test --test-name-pattern "determinism" scripts/lib/byte-baseline.test.mjs` → 1 pass, 0 fail; the test double-renders every artifact, re-renders under reversed theme/token/manifest key order and asserts no `\r` |
| 4 | Browser UAT over plain HTTP passes on the real surfaces: light-theme drawer/sticky filter/viewer, curvature high/low at 320px and 1280px dark+light, Reduce effects, clean console | ✓ VERIFIED | Nine-row UAT matrix recorded in 38-03-SUMMARY (rows 1-7, 9 PASS with measured values; row 8 complete PROXY, which the plan allows for row 8 only). Corroborated: 13 PNG screenshots exist with exact claimed dimensions (320x568 for the 320px rows, 1280x800 otherwise); curvature radii arithmetic checks out (368x616 box → 11.04 < 24.64px at 320; 1328x848 → 39.84 > 33.92px at 1280); captions match planning-time cross-checks. Not re-executed in the browser, per instruction |
| 5 | All four v2.2 requirements traced to recorded evidence, coverage table complete (4/4, no orphans) | ✓ VERIFIED | REQUIREMENTS.md checked list before `## v2 Requirements` = exactly {THEME-13, THEME-16, THEME-17, EFFECT-07}; each appears exactly once in 38-03-SUMMARY's trace table with source line and evidence pointer; 36-VERIFICATION.md and 37-VERIFICATION.md exist |
| 6 | D-01 attribution table written before the record: 26 rows, every changed hash attributed to Phase 36/37 commits, both JSONs shown unchanged, index exception re-verified, 5-row disposition all ACCEPT | ✓ VERIFIED | 38-01-SUMMARY has `## Attribution Table` with 26 rows and `## Deferred UI Observations` with 5 all-ACCEPT rows. Independent check: the commits touching baseline paths in `1eeca69..8c66f61` are exactly the 7 in the summary's legend, all Phase 36/37 (bc36e90, e668f47, d5c5778, 43edadb, bff5890, a1f8074, 203b38e) |
| 7 | D-03 post-record snapshot recorded: byte-baseline file green (4 pass + recorder skip), suite green, `--check` 26/26, validate 0/0, JSONs unchanged | ✓ VERIFIED | `node --test scripts/lib/byte-baseline.test.mjs` → 4 pass, 0 fail, 1 skip; full-suite and validate/generate results above; 38-02-SUMMARY records the pre/post pair (2 byte-test fails → 0) |
| 8 | Phase moved no artifact byte: only the fixture, the byte-baseline header note and SUMMARYs changed | ✓ VERIFIED | `git diff --stat 8c66f61..HEAD -- "*.html" "*.json" scripts` = only `byte-baseline.test.mjs` (+6/−1, header comment) and the fixture (24/24); no `*.html` changed; working tree clean |
| 9 | Record discipline: one run only, env var unset afterwards, no retry | ✓ VERIFIED | `$env:KD_RECORD_BASELINE` empty in the current session; fixture sourceCommit equals the pre-record HEAD and never advanced again (a second run would have recorded a later HEAD); 38-02-SUMMARY records one run, exit 0 |

**Score:** 9/9 truths verified (all 5 roadmap success criteria included)

### Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| `scripts/lib/fixtures/artifact-baseline.json` | Reviewed v2.2 re-record: 22 artifact hashes + index exception + sourceCommit updated; JSON entries unchanged | ✓ VERIFIED | sourceCommit `8c66f61`; 24 artifacts; JSON entries at pre-milestone hashes; index baseline `a8660bd1…` matches disk |
| `scripts/lib/byte-baseline.test.mjs` | Phase 38 header note only (recorder/literals untouched) | ✓ VERIFIED | `git show 702a6a4` shows a comment-only diff; full file passes 4/0/1 |
| `.planning/phases/38-v2-2-acceptance/38-01-SUMMARY.md` | Pre-record snapshot, 26-row attribution table, disposition table | ✓ VERIFIED | Both sections present; 26 rows; 5 disposition rows |
| `.planning/phases/38-v2-2-acceptance/38-02-SUMMARY.md` | Single-run record, reviewed diff, post-record snapshot | ✓ VERIFIED | `## Reviewed Fixture Diff` (24-line diff, ≥8 PASS invariants), `## Post-Record Snapshot` |
| `.planning/phases/38-v2-2-acceptance/38-03-SUMMARY.md` | Nine-row UAT, console roll-up, 4/4 trace, acceptance record | ✓ VERIFIED | `## UAT Matrix` (9 rows), `## Console Roll-Up`, `## Requirement Traceability` (4 ids once each), `## Acceptance` (5 criteria, overall ACCEPTED) |
| `.planning/ui-reviews/38-v2-2-acceptance/*.png` | 13 UAT screenshots | ✓ VERIFIED | 13 PNGs present, dimensions match claimed viewports |

### Key Link Verification

| From | To | Via | Status | Details |
| ---- | -- | --- | ------ | ------- |
| Attribution table | Fixture hashes | Disk sha256 via node:crypto | ✓ WIRED | Every changed disk hash equals the table's new-hash cell and the fixture's recorded value (byte-baseline test passes against disk) |
| Each changed row | Phase 36/37 commit history | `git log 1eeca69..HEAD -- <path>` | ✓ WIRED | Independently reproduced: exactly 7 baseline-path commits in the range, all Phase 36/37 |
| Recorder | Fixture | `KD_RECORD_BASELINE=1 node --test scripts/lib/byte-baseline.test.mjs` | ✓ WIRED | Single writer; one recorded run at `8c66f61`; env-gated test skips when unset |
| UAT harness | Repo over plain HTTP | node:http server, no hash rewriting | ✓ WIRED | Recorded harness served repo root; row values consistent with source markup (first card = cyberpunk_ui in catalogue.json, 244 rows, 22 theme sections, 15 yumeroom rows, hidden filter bar) |
| Trace table | REQUIREMENTS.md | One row per v2.2 id | ✓ WIRED | Id set equals the checked v2.2 list exactly; 4/4, no orphans |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
| -------- | ------------- | ------ | ------------------ | ------ |
| `artifact-baseline.json` | artifact hashes / sourceCommit | sha256 of on-disk artifacts + `git rev-parse --short HEAD` | Yes — byte-baseline test re-hashes disk files and matches | ✓ FLOWING |
| UAT matrix rows | observed value | Live Playwright Chromium over the served tree | Yes — measured values match source markup and viewport screenshots | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| Catalogue validates | `node scripts/catalog.mjs validate --strict` | exit 0, 0 errors, 0 warnings | ✓ PASS |
| Artifacts up to date | `node scripts/catalog.mjs generate --check` | exit 0, 26 up to date | ✓ PASS |
| Full suite green | `node --test` | 610 tests, 608 pass, 0 fail, 2 skips | ✓ PASS |
| Byte baseline green | `node --test scripts/lib/byte-baseline.test.mjs` | 4 pass, 0 fail, 1 skip | ✓ PASS |
| Determinism | `node --test --test-name-pattern "determinism" scripts/lib/byte-baseline.test.mjs` | 1 pass, 0 fail | ✓ PASS |
| JSON byte identity | sha256 + `git diff 1eeca69 -- catalogue.json components.json` | fixture hashes; empty diff | ✓ PASS |
| Index exception | node: sha256(index minus hunk) vs fixture | 1 hunk, `a8660bd1…` match | ✓ PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ----------- | ----------- | ------ | -------- |
| THEME-13 | 38-03 trace | `--kd-*` vocabulary, pageTheme policy | ✓ SATISFIED | 36-VERIFICATION truth 5/1; generate --check 26/26; UAT rows 1-3 |
| THEME-16 | 38-03 trace | Accent role-split, neutral badges, light-theme literals | ✓ SATISFIED | 36-VERIFICATION truths 3-4; UAT rows 2-3 (light theme surfaces) |
| THEME-17 | 38-01/02/03 | Attributable migration, one final re-record | ✓ SATISFIED | 38-01 table + 38-02 single record + post-record gate (verified in truths 2, 6, 7) |
| EFFECT-07 | 38-03 trace | Validated capped `crt.curvature` on `html::after` | ✓ SATISFIED | 37-VERIFICATION truths 1-5; UAT rows 4-7; determinism + suite in post-record run |

No orphaned requirements: the phase maps exactly the four v2.2 ids, none outside the set.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| ---- | ---- | ------- | -------- | ------ |
| — | — | none | — | Scanned the fixture, the byte-baseline header note and all three SUMMARYs: no TODO/FIXME/placeholder/stub markers. Modified code files are a data fixture and a comment block only. |

### Human Verification Required

None. The nine-row browser UAT was executed by the phase executor in Playwright Chromium over the plain `node:http` harness and is judged here from its recorded evidence (corroborated by screenshot dimensions, source-markup counts and radius arithmetic), per the instruction not to require a browser re-run. Row 8 (JS-off) is a complete PROXY, which the plan's acceptance rule permits for that row only. No HUMAN_NEEDED row exists, so no user sign-off is outstanding.

### Gaps Summary

No gaps. All five ROADMAP success criteria are met at the current HEAD: the gate is fully green with the two expected host skips, both JSONs are byte-identical to their pre-milestone bytes, exactly one attributed baseline re-record exists (single fixture commit `702a6a4` at record-time HEAD `8c66f61`, 24/24 reviewed lines, every changed hash matching the pre-written table), determinism passes, the nine-row UAT is recorded with corroborated evidence, and requirement traceability is 4/4 with no orphans.

---

_Verified: 2026-12-10_
_Verifier: OpenCode (gsd-verifier)_
