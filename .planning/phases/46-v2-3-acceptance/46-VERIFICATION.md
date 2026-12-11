---
phase: 46-v2-3-acceptance
verified: 2026-12-11T01:37:44Z
status: passed
score: 7/7 must-haves verified
overrides_applied: 0
---

# Phase 46: v2.3 Acceptance Verification Report

**Phase Goal:** v2.3 is accepted on recorded evidence: the full gate is green, and the tree's bytes are re-recorded exactly once against a pre-written attribution table.
**Verified:** 2026-12-11T01:37:44Z
**Status:** passed
**Re-verification:** No — initial verification (no previous VERIFICATION.md existed)

## Goal Achievement

### Observable Truths

Merged from the ROADMAP Phase 46 success criteria (the contract) and the PLAN frontmatter must-haves; the roadmap wording is kept where the plan restated it.

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | The full gate is green: `validate --strict` 0 errors/0 warnings, `generate --check` reports all 44 artifacts up to date, and the full test suite passes | ✓ VERIFIED | Independently re-run: `validate --strict` exit 0 (38 entries, 42 pages, 38 folders, 0/0); `generate --check` exit 0 (44 artifacts up to date); `node --test "scripts/lib/**/*.test.mjs"` exit 0 (683 tests, 681 pass, 0 fail, 2 skips) |
| 2 | Exactly one attributed `KD_RECORD_BASELINE=1` re-record matches the pre-written attribution table, with changed vs new artifacts classified | ✓ VERIFIED | Fixture `sourceCommit` `ae6c516` (= HEAD at record time, ancestor of HEAD); 42 artifact entries; the 45-row table parses to CHANGED 4 / UNCHANGED 21 / NEW 17 / EXCLUDED 2 / RULE 1 and every current hash equals the fixture hash and the disk sha256; the fixture was committed exactly once in this phase (`b75e441`) after the v2.2 record (`702a6a4`); the record log (`%TEMP%\opencode\46-record.log`) shows a single invocation, 5/5 pass; env var empty at verification time. A second invocation is not provable from the repo, but no evidence of one exists and the one-run statement is recorded |
| 3 | The 21 pre-existing variants pages are proven unchanged | ✓ VERIFIED | Compared the pre-record fixture (`git show b75e441^:...artifact-baseline.json`, 24 entries) to the new fixture and to disk: all 21 pre-existing `variants.html` are byte-identical across old fixture = new fixture = disk; the table pins them MUST-NOT-CHANGE |
| 4 | index.html is hashed in full (exception retired); theme-preview.html and upcoming.html are excluded; newArtifacts is `["theme-preview.html", "upcoming.html"]` | ✓ VERIFIED | Fixture has `artifacts["index.html"]` = `5ac288ce...` = disk hash, no `indexHtml` block (the old fixture had it); `newArtifacts` correct; the byte-baseline test asserts the full-hash truth and is green |
| 5 | Browser UAT over plain HTTP passes (desktop + mobile, light + dark, iframe preview, open-in-new-tab, JS-off shelf, zero console errors, evangelion 320px re-check) | ✓ VERIFIED (recorded evidence) | 46-02-SUMMARY has 8 numbered rows, each with URL, viewport, action, observed value, console cell `errors=0 warnings=n`, all PASS. Statically corroborated: index.html has 38 `article.card`, `id="upcoming"`, "Every planned theme is live", `aria-valuenow="38"`, noscript with 38 top-level + 42 nested entries; themes.json bookshop background `#f7f1e5`, evangelion `#000000`; viewer wiring (`vnext`, `vopen`, `location.replace`, Escape/dismiss) present. The interactive rows were not re-executed in a browser by this verifier |
| 6 | The prose counts in PROJECT.md and the READMEs state the post-v2.3 reality (38 themes, 44 artifacts, 0 seeds) | ✓ VERIFIED | README theme table has exactly 38 rows; the seed-only paragraph is retired ("no seed remains"); provenance note says "Twenty-two prompts ... other sixteen". PROJECT.md reads "(after v2.3)" with 38 folders/0 seeds, 401 records, 44 artifacts, 38 per-theme variants, 38 live themes, 0 planned rows; no stale "(after v2.2)" |
| 7 | The acceptance record maps all four ROADMAP criteria to executed evidence, traces ACCEPT-01/ACCEPT-02 one-to-one with no orphans, and records the accepted residuals instead of dropping them | ✓ VERIFIED | 46-03-SUMMARY contains `## Post-Record Snapshot`, `## Requirement Traceability` (ACCEPT-01 once, ACCEPT-02 once), `## Accepted Residuals and Advisories` (WR-08, 45-UI-REVIEW 17/24), `## Acceptance` (4 criterion rows, overall verdict ACCEPTED) |

**Score:** 7/7 truths verified

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `scripts/lib/fixtures/artifact-baseline.json` | 42 recorded artifacts, new sourceCommit, no index exception | ✓ VERIFIED | 42 entries (4 root + 38 variants), `sourceCommit` `ae6c516`, `algorithm` sha256, `refresh` unchanged, `newArtifacts` two paths, no `indexHtml`; every hash equals disk |
| `scripts/lib/byte-baseline.test.mjs` | Retired index exception + Phase 46 header note, rewritten index test | ✓ VERIFIED | Header carries the Phase 46 paragraph; the recorder filters only the two excluded paths; successor pins assert 42 keys and index.html full hash; the index test asserts no `indexHtml` and full-hash equality; green (4 pass + recorder skip) |
| `README.md` | 38-row theme table, retired seed paragraph, corrected provenance | ✓ VERIFIED | 38 table rows; no seed-only sentence; "Twenty-two prompts" present |
| `.planning/PROJECT.md` | Post-v2.3 current-state paragraph | ✓ VERIFIED | "(after v2.3)"; 38 folders/0 seeds, 401 records, 44 artifacts, 38 variants, 38 themes, 0 planned rows |
| `index.html` | Regenerated catalogue from the final prose | ✓ VERIFIED | `generate --check` green (baked from README); full hash matches fixture and disk |
| `.planning/phases/46-v2-3-acceptance/46-ATTRIBUTION.md` | Pre-written 45-row table with index policy | ✓ VERIFIED | 45 data rows, status counts 4/21/17/2/1; every hash matches fixture and disk; every CHANGED/NEW row names a real commit |
| `.planning/phases/46-v2-3-acceptance/46-02-SUMMARY.md` | UAT matrix + snapshot | ✓ VERIFIED | `## UAT Matrix` with 8 PASS rows and console cells; pre-record snapshot present |
| `.planning/phases/46-v2-3-acceptance/46-03-SUMMARY.md` | Single-run record, reviewed diff, acceptance verdict | ✓ VERIFIED | All required sections present; 2/2 trace; verdict ACCEPTED |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `artifact-baseline.json` | `46-ATTRIBUTION.md` | fixture checker compares every recorded hash to the table's current hash | ✓ WIRED | Independent cross-check: all 42 fixture hashes equal the table's current hashes and the disk sha256 |
| the recorder | the fixture | `KD_RECORD_BASELINE=1 node --test scripts/lib/byte-baseline.test.mjs`, once | ✓ WIRED | One log file with one invocation (5 pass); one fixture commit in this phase; env var unset |
| `README.md` | `index.html` | `node scripts/catalog.mjs generate` bakes the root README into the root page | ✓ WIRED | `generate --check` reports index.html up to date |
| attribution rows | the v2.3 commit history | per-path `git log 8c66f61..HEAD` mapped to phases | ✓ WIRED | All 24 distinct short hashes named in the table resolve to commits in this repository |

### Data-Flow Trace (Level 4)

Not applicable: this phase produces evidence artifacts (fixture, table, prose) rather than components rendering dynamic data. The fixture is the data artifact and its 42 values were traced to disk bytes (Level 4 equivalent: every recorded hash equals the file's sha256, and the byte-baseline test re-renders each artifact and compares bytes).

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Strict validation | `node scripts/catalog.mjs validate --strict` | exit 0; 38 entries, 42 pages, 38 folders; 0 errors, 0 warnings | ✓ PASS |
| Artifact drift check | `node scripts/catalog.mjs generate --check` | exit 0; 44 artifacts up to date | ✓ PASS |
| Byte-baseline file | `node --test scripts/lib/byte-baseline.test.mjs` | exit 0; 4 pass, 1 skip (the recorder) | ✓ PASS |
| Full suite | `node --test "scripts/lib/**/*.test.mjs"` | exit 0; 683 tests, 681 pass, 0 fail, 2 skips | ✓ PASS |
| Root page markup counts | regex over `index.html` | 38 `article.card`; `id="upcoming"`; shelf heading; `aria-valuenow="38"`; noscript 38 top-level + 42 nested li (80 total) | ✓ PASS |
| Theme tokens for UAT rows 5/6 | parse `themes.json` | bookshop `#f7f1e5`, evangelion `#000000` | ✓ PASS |
| Table vs fixture vs disk | scratch `node:crypto` checker | 45 rows; 4/21/17/2/1; all hashes equal | ✓ PASS |
| Old fixture vs new fixture | `git show b75e441^:...` comparison | 24 → 42; 21 old variants unchanged; 3 roots changed; index exception → full hash; sourceCommit advanced | ✓ PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| ACCEPT-01 | 46-01, 46-03 | Full gate green + exactly one attributed re-record matching a pre-written table, changed vs new classified, 21 pre-existing variants proven unchanged | ✓ SATISFIED | Re-run gate green; fixture matches table and disk; old-fixture comparison proves the 21 unchanged; one record log and one fixture commit |
| ACCEPT-02 | 46-01, 46-02 | Browser UAT over plain HTTP (desktop + mobile, light + dark, iframe, new tab, JS-off, zero console errors) + prose counts updated | ✓ SATISFIED | 46-02's 8-row UAT matrix (recorded, statically corroborated); README/PROJECT.md prose verified at the post-v2.3 counts |

No orphaned requirements: `REQUIREMENTS.md` maps exactly ACCEPT-01 and ACCEPT-02 to Phase 46, and both appear in the plans and the trace.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| — | — | No stub markers in the changed files | ℹ️ Info | The only `TODO` matches are historical decision-table prose in PROJECT.md (v1.0/v1.1), not stubs |

### Notes and Limitations

- **Not re-executed:** the browser-interactive UAT rows (iframe open/next/close, open-in-new-tab, mobile scroll widths) were recorded by the executor with observed values. This verifier corroborated every statically checkable claim (markup counts, theme tokens, viewer wiring) but did not re-run a browser matrix.
- **Accepted residuals (carried, not gaps):** `PROJECT.md` still says "682 tests (680 pass, 2 expected skips)" while the measured suite is 683/681 after the `78e33fa` regression test; the acceptance record documents this as an accepted residual for the v2 milestone audit. WR-08 (`system7_ui` grain) and the 45-UI-REVIEW 17/24 advisories are likewise recorded with ACCEPTED dispositions.
- **REQUIREMENTS.md status:** the ACCEPT-01/ACCEPT-02 checkboxes and the traceability table still read Pending; requirement status is expected to be closed by the milestone audit, and no Phase 46 success criterion requires editing that file.

### Gaps Summary

No gaps. The full gate is green on independent re-run, the fixture is a single attributed re-record that matches the pre-written 45-row table exactly (21 pre-existing variants unchanged, 17 new variants, index.html fully hashed, 2 excluded artifacts), and both ACCEPT requirements are delivered and traced.

---

_Verified: 2026-12-11T01:37:44Z_
_Verifier: OpenCode (gsd-verifier)_
