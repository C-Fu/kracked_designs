---
phase: 38-v2-2-acceptance
plan: 02
subsystem: acceptance-evidence
tags: [byte-baseline, re-record, attribution, acceptance-gate, sha256]
requires:
  - phase: 38-v2-2-acceptance (38-01)
    provides: the pre-record gate snapshot and the 26-row attribution table this record is reviewed against
provides:
  - the single reviewed KD_RECORD_BASELINE=1 re-record for v2.2 (22 HTML artifact hashes, index exception, sourceCommit)
  - the D-03 post-record gate snapshot
affects: [38-03]
tech-stack:
  added: []
  patterns: [single-run discipline, pre-written-table review, scratch checkers never committed]
key-files:
  created:
    - .planning/phases/38-v2-2-acceptance/38-02-SUMMARY.md
  modified:
    - scripts/lib/fixtures/artifact-baseline.json
    - scripts/lib/byte-baseline.test.mjs
key-decisions:
  - "Exactly one KD_RECORD_BASELINE=1 run at HEAD 8c66f61: exit 0, 5 tests / 5 pass; the env var was cleared in the same shell invocation and no retry occurred"
  - "The record was reviewed against 38-01's pre-written table, never re-attributed after the fact: all 8 checker invariants PASS"
requirements-completed: [THEME-17]
metrics:
  duration: ~12min
  completed: 2026-12-10
---

# Phase 38 Plan 02: v2.2 Acceptance Re-Record Summary

**The single attributed v2.2 baseline re-record: one KD_RECORD_BASELINE=1 run at HEAD 8c66f61 re-pinned 22 HTML artifact hashes plus the index exception and advanced sourceCommit, and all eight review invariants matched 38-01's pre-written table with catalogue.json/components.json byte-identical.**

## Performance

- **Duration:** ~12 min (measured from the first recorded scratch timestamp, 23:54:26, to plan completion; the initial plan/docs reads are not timestamped)
- **Started:** 2026-12-09T23:54+08:00 (first scratch write; work began earlier with untimed reads)
- **Completed:** 2026-12-10
- **Tasks:** 3
- **Files modified:** 3 (the fixture, the test header, this SUMMARY)

## The Single Record Run

Exactly **one** invocation of the recorder happened in this plan - no retry, no second run, not even after a failure (there was none).

Command (one shell invocation, PowerShell 5.1):

```powershell
$env:KD_RECORD_BASELINE = '1'
node --test scripts/lib/byte-baseline.test.mjs *> "$env:TEMP\opencode\38-record.log"
$code = $LASTEXITCODE
$env:KD_RECORD_BASELINE = $null
Write-Output "record exit $code"
```

- **HEAD at record time:** `8c66f61` (the 38-01 completion commit; nothing was committed between it and the record)
- **Exit code:** `0` (the documented block prints `record exit 0`), env var cleared in the same invocation; the post-run verify printed `PASS recorded at 8c66f61, env unset` and re-read `process.env` as empty
- **One run, at 8c66f61, 2026-12-09T23:55:27+08:00** (log written at run end)

Log summary lines, verbatim from `%TEMP%\opencode\38-record.log`:

```text
✔ record the artifact baseline (KD_RECORD_BASELINE=1 only) (168.8909ms)
✔ successor pins: 26 artifacts, 24 HTML pages, theme-preview is the only new artifact (1.5797ms)
✔ the 24 pre-existing artifacts are byte-identical to the recorded baseline (199.4085ms)
✔ determinism: double render, shuffled key order and LF-only output (977.9294ms)
✔ index.html differs only by the hero hunk (7.9727ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 1481.2379
```

Pre-flight before the run: `$env:KD_RECORD_BASELINE` empty, `git status --porcelain -- scripts/lib/fixtures/artifact-baseline.json "*.html" "*.json"` empty, the 26-row table parsed from 38-01-SUMMARY.md and re-verified row by row against the fixture and the disk hashes (RESULT: OK, written to `%TEMP%\opencode\38-attribution.json`), then the header-only Phase 38 note added to `scripts/lib/byte-baseline.test.mjs` (`node --check` exit 0). `git rev-parse --short HEAD` = `8c66f61`, `git status --porcelain` = ` M scripts/lib/byte-baseline.test.mjs`.

## Reviewed Fixture Diff

Checker `%TEMP%\opencode\38-fixture-check.cjs` (scratch, node built-ins only) ran immediately after the record with the record still uncommitted, reading the pre-record fixture via `git show HEAD:scripts/lib/fixtures/artifact-baseline.json` (HEAD was still the record-time HEAD) and the predicted hashes from `%TEMP%\opencode\38-attribution.json`. Full output, verbatim:

```text
PASS  artifacts key set and order identical  [24 -> 24]
PASS  algorithm deep-equal  [sha256]
PASS  newArtifacts deep-equal  [["theme-preview.html"]]
PASS  indexHtml.path deep-equal  [index.html]
PASS  indexHtml.exceptionHunk deep-equal
PASS  recordedFrom deep-equal
PASS  refresh deep-equal
PASS  sourceCommit changed from the old value  [1eeca69 -> 8c66f61]
PASS  sourceCommit equals git rev-parse --short HEAD  [8c66f61 vs 8c66f61]
PASS  exactly 22 artifact values changed  [changed 22]
PASS  changed set is components.html plus the 21 variants.html  [components.html, cyberpunk_ui/variants.html, first_order_ui/variants.html, gundam_ui/variants.html, harry_potter_moodboard_ui/variants.html, metro_ui/variants.html, shoes_ui/variants.html, teenage_engineering_ui/variants.html, yumeroom_ui/variants.html, tape_deck_ui/variants.html, blueprint_cad_ui/variants.html, financial_audit_ui/variants.html, appliance_ui/variants.html, executive_briefing_ui/variants.html, imperial_ui/variants.html, telemetry_rack_ui/variants.html, irix_ui/variants.html, plc_hmi_ui/variants.html, stratcom_ui/variants.html, rackmount_ui/variants.html, wipeout_ui/variants.html, cyberpunk_light_ui/variants.html]
PASS  catalogue.json unchanged and equal to its old value  [bb7b5925664b932fc2cdcdb7ce6c5265cd5056ff3cafd7f1f56c4c2a27320d5f]
PASS  components.json unchanged and equal to its old value  [41369166f7ed016a489b37b79b8c892c05e6a7940b3f0bf39e3d68eee6e18b61]
PASS  every changed artifact value equals the table's predicted hash  [all 22 match]
PASS  indexHtml.baselineSha256 changed  [ee176d3c -> a8660bd1]
PASS  indexHtml.baselineSha256 equals the table's predicted value
PASS  the hunk occurs exactly once in the current index.html  [count 1]
PASS  sha256(index minus hunk) equals baselineSha256  [a8660bd1]
PASS  git diff --numstat is exactly 24 24  [24	24	scripts/lib/fixtures/artifact-baseline.json]
PASS  only the fixture, byte-baseline.test.mjs and the SUMMARY are modified  [M scripts/lib/byte-baseline.test.mjs | M scripts/lib/fixtures/artifact-baseline.json]
== ALL 8 INVARIANTS PASS ==
```

Raw fixture diff - 24 changed lines (24 deletions, 24 insertions). Task 1 was already committed (`702a6a4`) when this section was written, so this is `git show HEAD -- scripts/lib/fixtures/artifact-baseline.json` at HEAD = the record commit:

```diff
diff --git a/scripts/lib/fixtures/artifact-baseline.json b/scripts/lib/fixtures/artifact-baseline.json
index 54138be..37def97 100644
--- a/scripts/lib/fixtures/artifact-baseline.json
+++ b/scripts/lib/fixtures/artifact-baseline.json
@@ -1,38 +1,38 @@
 {
-  "sourceCommit": "1eeca69",
+  "sourceCommit": "8c66f61",
   "algorithm": "sha256",
   "recordedFrom": "The Phase 23 working tree after the reader TOC/search regeneration (READ-04/READ-05): every reader page re-rendered from the updated scripts/lib/reader.mjs. The tree is shared with concurrent sessions, so index.html also carries an uncommitted README paragraph from another phase and the variants pages were regenerated on top of the Phase 21 reference sections; indexHtml.baselineSha256 is index.html minus the single hero hunk. A later consolidated regeneration may re-pin this fixture. Phase 28 re-pinned index.html after the root forward link (D-01) and the README index line (D-02) were baked into it; every other artifact hash is unchanged. Phase 29 re-pinned every reader page after SHARED_LINK_CSS moved the back-link and chrome-link targets into one shared rule (D-01/D-02): components.html and the 21 variants.html hashes plus the index.html exception changed; catalogue.json and components.json are byte-identical. Phase 30 re-recorded the baseline at the v2.0 acceptance head: every artifact hash is unchanged from the Phase 29 pin (no deliberate regeneration in this phase); sourceCommit advanced. Phase 34 authored effects for all 21 themes and added the preview signature caption: exactly the 24 HTML artifacts changed (index.html, components.html, theme-preview.html and the 21 variants.html), catalogue.json and components.json are byte-identical, and the index.html exception hunk is unchanged.",
   "refresh": "KD_RECORD_BASELINE=1 node --test scripts/lib/byte-baseline.test.mjs (PowerShell: $env:KD_RECORD_BASELINE=1; node --test scripts/lib/byte-baseline.test.mjs). Review the diff before committing: a deliberate artifact change is a reviewed refresh, never a weakened test.",
   "artifacts": {
     "catalogue.json": "bb7b5925664b932fc2cdcdb7ce6c5265cd5056ff3cafd7f1f56c4c2a27320d5f",
     "components.json": "41369166f7ed016a489b37b79b8c892c05e6a7940b3f0bf39e3d68eee6e18b61",
-    "components.html": "410a905faf903dbe461cbae885f19f0b6a3727245b8a32e1105eafee75aba5d7",
-    "cyberpunk_ui/variants.html": "f962f0ba872e3c8306939ca4cbaa8a8e90a82faf8a7fc17a6e32278e52bfe129",
-    "first_order_ui/variants.html": "78f90993eb1f84d145f7eb447b312b5c8529698a1f5ab17e792b40e14e66fd5f",
-    "gundam_ui/variants.html": "1ab0004bbf237511392b1ead949ea0dd10d842a8b24411e982c95d245ceac4e9",
-    "harry_potter_moodboard_ui/variants.html": "291d4bf32b4b17aae70ddbece3396204df9b5da430439f73b442be7d03e92ac6",
-    "metro_ui/variants.html": "358911fc8e8629d321b616c4fb0598ab1066be1a736d3f50510e82dcb06dc4f7",
-    "shoes_ui/variants.html": "bb7a257c441230c694411892e855aad14e3ffce1ad8032cf3e581daebb151063",
-    "teenage_engineering_ui/variants.html": "a5d4d01e79fd0110cd5b14473db778b33a5988185512b8f4ce4db7a84a1c11aa",
-    "yumeroom_ui/variants.html": "5c00ee3329f53449763ef3b8b76b8eaa7a2b2e18e4486c4b9bc49412a37f9aa4",
-    "tape_deck_ui/variants.html": "0724b05aae8a08617ba6698e8aee4e0ff1b86865a0d43de1eb073f766c6f1930",
-    "blueprint_cad_ui/variants.html": "a54407c4134153b4f69fa7246557a3da9c343517c3ed5af342f5bddaffbf6a5f",
-    "financial_audit_ui/variants.html": "aecaf89fb072a73cdee3665e06ccf1e0a63898e8efdd81184f324236dfdb3b04",
-    "appliance_ui/variants.html": "6081f5a16c71cf663866bc927a0970a029479c22ddd7f4aa7b0fdf223d33ab82",
-    "executive_briefing_ui/variants.html": "8056a8a5dd9f7eb09a20478a3e5c738dad6e0f41566f9271e25264683d86342c",
-    "imperial_ui/variants.html": "ce4f76b9ec31f89e1bd2576a8b91d28a42b03ede056baf01e9c3d3c43448af32",
-    "telemetry_rack_ui/variants.html": "9d57a356a85ea58e7e240ba3a08970ea69233bda3cd52e90b5e0b40f3ff39112",
-    "irix_ui/variants.html": "dbbfc60ab71826d05f3818f92f033a68188dd41c1ecb9b387f8cf75b2d539ef1",
-    "plc_hmi_ui/variants.html": "0655001967f48ca70d12e58f855dc1cbb300fdb8f5cd43c27f57a758055ed715",
-    "stratcom_ui/variants.html": "618bfd9e749320c7a0b9aa1d29e4b8ef76c204d89c9c9412047305bbe6fba148",
-    "rackmount_ui/variants.html": "1781b6cd6eadc375c0418d55c5511db52c22ccc2c25d12c9b0f32b2e0b6c178d",
-    "wipeout_ui/variants.html": "dffca987db33c670783e0f24a2d3d2bfad2a6f8b9568f81fca545c426c872b85",
-    "cyberpunk_light_ui/variants.html": "3e7b57a6b52724e7e57793189d92b9273dcd3ba1394e54d4d29d3adedd1dc67b"
+    "components.html": "d061c2ca46a4a34b248ba64691fbc6cefb062677f2df073c0f2540ecb44a82c1",
+    "cyberpunk_ui/variants.html": "190c760841b8249c036f927d0f5befe5d3b1404786b5015f60a808b1485acf84",
+    "first_order_ui/variants.html": "90de947edce2c92c45103f38c8defbb25a466b8026fd0e19742d358b461c2118",
+    "gundam_ui/variants.html": "de7c4b0e57c8fdf621dfad88dc3934f34fb68a69391ae9edcd5172fdf41a55df",
+    "harry_potter_moodboard_ui/variants.html": "4406340987879700cc495a30a674d6d46b1e86c03dc13b6f2d3df15201e1205e",
+    "metro_ui/variants.html": "31c588b90ca7346f4db3399d1490e1edb387e023385c96560bc1f2821ff17c9f",
+    "shoes_ui/variants.html": "ce9ceb0f07ff9ffb720aa640a85c2b1fed819a1a233ae0a0f5e52b04876fd13b",
+    "teenage_engineering_ui/variants.html": "10f1354648d032d868cf8d7c06e81d540be0bd7b1bcd981f5c2d873cd0f98d34",
+    "yumeroom_ui/variants.html": "a4c204d8ee676a3a25f12956d2bbf94862a8e1f531624a05260d27eb71e448d9",
+    "tape_deck_ui/variants.html": "0615a7dd08a47c8af8d0071e955ae250da157b3cd5faa12a74eefbf3105879a0",
+    "blueprint_cad_ui/variants.html": "2fbfb40d66e2d415ad30f730839745faba5d7bcf12143349cbda7d4de9e011f9",
+    "financial_audit_ui/variants.html": "ffdfdf6f6a3ad404efb25c9afd7f842061442270c61d61a3ec28857808a37a0b",
+    "appliance_ui/variants.html": "310c41b4c439b46bb7067de0a0aab7ca05ccb241354944cc708484ffbab26566",
+    "executive_briefing_ui/variants.html": "55f9d4990c23057c05062d415771194cebf1f6ac309727d87a1ced6a7d0f4011",
+    "imperial_ui/variants.html": "7ecdbd438f9248cbef3d31fd9c56a672cd05ed88a25d291b9da6fbdea75122fe",
+    "telemetry_rack_ui/variants.html": "072469e02b4fe9ec783596568349db45f9de154547f1b05d953da8b6f7ef5f80",
+    "irix_ui/variants.html": "522212139810db4295a3a28e94d4a75e81469e653af20d048d4d547df7143493",
+    "plc_hmi_ui/variants.html": "cc7cc30691efb9f7e7178a1e56c90271ea0b1567c2714651066f59f49dae30b9",
+    "stratcom_ui/variants.html": "9fe998c1a582bc88376ac500081aa062809b4d5ce73a5e75b0fc09c1d7f9b534",
+    "rackmount_ui/variants.html": "5aa345216018250251cfa78c9d1772a2aaa96b5c14a59d5b5b7060b8a21bb19d",
+    "wipeout_ui/variants.html": "290fa36af5c0427f78e6f718530a7ab63880676f6c9cdae084e8ee44d2ae17f0",
+    "cyberpunk_light_ui/variants.html": "6fafe18ac0c3fad84b9ba3fc4e411777a6e5c58989d3ee465790ea855a5fecf4"
   },
   "indexHtml": {
     "path": "index.html",
     "exceptionHunk": "    <a href=\"theme-preview.html\">Theme preview</a>\n",
-    "baselineSha256": "ee176d3c4df4740563e5f90503b54584f8385b8e7298bbc039a981361af7c838"
+    "baselineSha256": "a8660bd1cc18fee85f6add63119ac76c0a784bc67d4b547dcf8e6ea452b7b835"
   },
   "newArtifacts": [
     "theme-preview.html"
```

Review statements, one per row group:

- **22 HTML artifacts** (`components.html` + the 21 `*_ui/variants.html`): each new hash equals 38-01's table `Disk hash (new)` cell exactly, and each is attributed there to the Phase 36 unified-vocabulary migration (M1/M2/M3 + review fixes) and Phase 37 CRT curvature (37-01..37-03). The 8 variants pages of themes with authored curvature carry 37-03 in their log; all 22 carry Phase 36 and 37-01. No changed hash is outside this set.
- **2 JSON entries** (`catalogue.json`, `components.json`): unchanged - both old and new value lines are absent from the diff, and both disk hashes still equal `bb7b5925...` / `41369166...`.
- **Index exception** (`indexHtml.baselineSha256` `ee176d3c...` -> `a8660bd1...`): equals 38-01's predicted value; re-verified after the record - the hero hunk occurs exactly once in `index.html`, its text is unchanged, and sha256(index.html minus the hunk) = `a8660bd1cc18fee85f6add63119ac76c0a784bc67d4b547dcf8e6ea452b7b835`.
- **sourceCommit** (`1eeca69` -> `8c66f61`): advanced by the table's rule (short hash of HEAD at record time), verified equal to `git rev-parse --short HEAD` while the record was still uncommitted.

Every changed line is explained: 1 sourceCommit + 22 artifact hashes + 1 index baselineSha256 = 24 changed value lines (`git diff --numstat` 24/24), and no fixture field outside `artifacts`/`sourceCommit`/`indexHtml.baselineSha256` changed (`recordedFrom`, `refresh`, `algorithm`, `newArtifacts`, `indexHtml.path` and `indexHtml.exceptionHunk` deep-equal).

## Post-Record Snapshot

D-03 post-record gate, run after the record and its reviewed-diff record were committed (HEAD `b471d86` at gate time), with the 38-01 scratch runner `%TEMP%\opencode\38-gate.mjs` extended by the post mode's byte-baseline-file check. Exact commands:

```text
node scripts/catalog.mjs validate --strict
node scripts/catalog.mjs generate --check
node --test
node --test --test-name-pattern "determinism" scripts/lib/byte-baseline.test.mjs
node --test scripts/lib/byte-baseline.test.mjs
node "$env:TEMP\opencode\38-gate.mjs" post
```

Full gate output (verbatim, exit 0):

```text
== 38-gate post @ C:\Users\C-Fu\Documents\kracked_designs ==
PASS  validate --strict exits 0  [exit 0]
PASS  validate reports '0 errors, 0 warnings'
PASS  validate reports 'themes 21 checked'
--- validate tail ---
  house readmes      21 checked
  utf-8 files        382 checked

  ✓ validate passed — 22 entries, 25 pages, 22 folders (0 errors, 0 warnings)
PASS  generate --check exits 0  [exit 0]
PASS  generate --check names no stale/missing/orphaned artifact
PASS  generate --check lists 26 up-to-date artifacts  [count 26]
--- generate --check tail ---
  ✓ index.html, catalogue.json, components.json, components.html, theme-preview.html, cyberpunk_ui/variants.html, first_order_ui/variants.html, gundam_ui/variants.html, harry_potter_moodboard_ui/variants.html, metro_ui/variants.html, shoes_ui/variants.html, teenage_engineering_ui/variants.html, yumeroom_ui/variants.html, tape_deck_ui/variants.html, blueprint_cad_ui/variants.html, financial_audit_ui/variants.html, appliance_ui/variants.html, executive_briefing_ui/variants.html, imperial_ui/variants.html, telemetry_rack_ui/variants.html, irix_ui/variants.html, plc_hmi_ui/variants.html, stratcom_ui/variants.html, rackmount_ui/variants.html, wipeout_ui/variants.html, cyberpunk_light_ui/variants.html are up to date
--- suite exit 0 ---
ℹ tests 610 | pass 608 | fail 0 | skipped 2 | cancelled 0 | todo 0
PASS  suite summary block parsed
PASS  suite has 0 failures (byte-baseline green)  [fail 0]
PASS  suite has exactly 2 skips  [skipped 2]
PASS  pass + fail + skipped === tests  [608+0+2 vs 610]
PASS  no failing tests  [(none)]
PASS  every failing test is in scripts/lib/byte-baseline.test.mjs  [(none)]
PASS  determinism pattern exits 0  [exit 0]
PASS  determinism pattern: 1 pass  [pass 1]
PASS  determinism pattern: 0 fail  [fail 0]
PASS  byte-baseline file exits 0  [exit 0]
PASS  byte-baseline file: 4 pass  [pass 4]
PASS  byte-baseline file: 0 fail  [fail 0]
PASS  byte-baseline file: 1 skip (the recorder)  [skipped 1]
PASS  catalogue.json sha256 equals fixture entry  [bb7b5925664b932fc2cdcdb7ce6c5265cd5056ff3cafd7f1f56c4c2a27320d5f]
PASS  components.json sha256 equals fixture entry  [41369166f7ed016a489b37b79b8c892c05e6a7940b3f0bf39e3d68eee6e18b61]
PASS  git diff --stat 1eeca69 -- catalogue.json components.json is empty
PASS  no artifact HTML is dirty after the record
PASS  only the baseline fixture is dirty under scripts/json/html after the record  [(none)]
== ALL PASS ==
```

Raw summary lines:

- validate: `✓ validate passed — 22 entries, 25 pages, 22 folders (0 errors, 0 warnings)` (themes 21 checked)
- generate --check: 26 artifacts up to date (5 root + 21 variants pages)
- suite: `ℹ tests 610 · ℹ pass 608 · ℹ fail 0 · ℹ skipped 2` (the 2 skips are the env-gated recorder skip and the host symlink skip in `scripts/lib/authoring.test.mjs:929`)
- determinism pattern: 1 pass, 0 fail
- byte-baseline file alone: 4 pass, 0 fail, 1 skip (the recorder, env var unset)
- JSONs: `catalogue.json` = `bb7b5925664b932fc2cdcdb7ce6c5265cd5056ff3cafd7f1f56c4c2a27320d5f`, `components.json` = `41369166f7ed016a489b37b79b8c892c05e6a7940b3f0bf39e3d68eee6e18b61`; `git diff --stat 1eeca69 -- catalogue.json components.json` empty

Before/after pair: **pre** (38-01, at `b6ceb17`): 610 tests = 606 pass + **2 fail** (both byte tests: "the 24 pre-existing artifacts are byte-identical to the recorded baseline" and "index.html differs only by the hero hunk") + 2 skips → **post** (at `b471d86`): 610 tests = 608 pass + **0 fail** + 2 skips. The two failing tests are exactly the two that turned green inside the single record run; nothing else moved.

## Task Commits

Each task was committed atomically:

1. **Task 1: Pre-flight freeze, then the single KD_RECORD_BASELINE=1 run** - `702a6a4` (chore: the fixture re-record + the Phase 38 header note)
2. **Task 2: Record the reviewed fixture diff in the SUMMARY** - `b471d86` (docs)
3. **Task 3: Post-record gate snapshot (D-03)** - `f9793e3` (docs)

**Plan metadata:** the following `docs(38-02): complete ...` commit.

## Files Created/Modified

- `scripts/lib/fixtures/artifact-baseline.json` - the single re-record: 22 artifact hashes + index baselineSha256 + sourceCommit, reviewed against 38-01's table
- `scripts/lib/byte-baseline.test.mjs` - header comment only: a Phase 38 paragraph (recorder, INDEX_HUNK, literals and tests untouched)
- `.planning/phases/38-v2-2-acceptance/38-02-SUMMARY.md` - this record, the reviewed diff and the post-record snapshot
- Scratch only, never committed: `%TEMP%\opencode\38-attribution-parse.cjs`, `38-attribution.json`, `38-record.log`, `38-fixture-check.cjs`, `38-task1-verify.cjs`, `38-gate.mjs` (extended with the post mode)

## Decisions Made

- The record was accepted from the single run at `8c66f61`; the checker compared it to the table written in 38-01, never to itself.
- The header note was added before the run (pre-flight) so the run and the note land in one atomic commit.

## Deviations from Plan

None - plan executed exactly as written. (One scratch-tooling bug in the checker was fixed before the recorded checker run; see Issues Encountered. No repository file outside the fixture, the test header and the SUMMARY was touched.)

## Issues Encountered

- The first scratch checker run failed invariant 7 because `git diff --numstat` prints `<added>\t<deleted>\t<path>`, not just the two counts. Fixed in the scratch script (`%TEMP%`, not the repo) to parse the counts; re-run to `== ALL 8 INVARIANTS PASS ==`. The SUMMARY pastes only the final run. The recorder was not re-run.

## Self-Check: PASSED

- `38-02-SUMMARY.md`, `scripts/lib/fixtures/artifact-baseline.json` and `scripts/lib/byte-baseline.test.mjs` exist
- Task commits exist: `702a6a4`, `b471d86`, `f9793e3`
- Fixture `sourceCommit` = `8c66f61` (the record-time HEAD) and `KD_RECORD_BASELINE` is empty
