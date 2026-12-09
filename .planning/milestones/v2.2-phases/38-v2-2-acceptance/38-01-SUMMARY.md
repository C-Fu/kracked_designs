---
phase: 38-v2-2-acceptance
plan: 01
subsystem: acceptance-evidence
tags: [byte-baseline, attribution, acceptance-gate, determinism, sha256]
requires:
  - phase: 36-unified-vocabulary-migration
    provides: the unified --kd-* token blocks and legacy-name-free artifacts that moved every HTML artifact
  - phase: 37-crt-curvature
    provides: the crt.curvature paint, authored per-theme values and caption that moved every variants page
provides:
  - D-03 pre-record gate snapshot measured at the acceptance head
  - D-01 26-row attribution table (24 fixture paths + index exception + sourceCommit rule)
  - deferred-observations disposition table (5 rows)
affects: [38-02, 38-03]
tech-stack:
  added: []
  patterns: [measured-not-remembered evidence, per-path git-log attribution, disk sha256 via node:crypto]
key-files:
  created: []
  modified:
    - .planning/phases/38-v2-2-acceptance/38-01-SUMMARY.md
key-decisions:
  - "All five deferred UI observations accepted before the record - no byte-moving fix precedes the single re-record"
  - "sourceCommit row records the rule (short hash of HEAD at record time), not a literal prediction - 38-01's own SUMMARY commit moves HEAD before the record"
requirements-completed: [THEME-17]
metrics:
  duration: 21min
  completed: 2026-12-09
---

# Phase 38 Plan 01: v2.2 Acceptance Pre-Record Evidence Summary

**Pre-record gate snapshot measured at the acceptance head plus the D-01 attribution table and five-row deferred-observations disposition, all frozen before the single baseline re-record.**

## Performance

- **Duration:** 21 min
- **Started:** 2026-12-09T23:14:18+08:00
- **Completed:** 2026-12-09T23:35:27+08:00
- **Tasks:** 2
- **Files modified:** 1

## Pre-Record Snapshot

Measured at HEAD `b6ceb17` (working tree clean), never remembered. Exact commands run:

```
node scripts/catalog.mjs validate --strict
node scripts/catalog.mjs generate --check
node --test
node --test --test-name-pattern "determinism" scripts/lib/byte-baseline.test.mjs
node "$env:TEMP\opencode\38-gate.mjs" pre
```

Scratch gate runner: `%TEMP%\opencode\38-gate.mjs` (never committed; modes `pre`/`post` - this plan ran only `pre`).

Full gate output (verbatim, exit 0):

```text
== 38-gate pre @ C:\Users\C-Fu\Documents\kracked_designs ==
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
--- suite exit 1 ---
ℹ tests 610 | pass 606 | fail 2 | skipped 2 | cancelled 0 | todo 0
PASS  suite summary block parsed
PASS  suite has exactly 2 failures  [fail 2]
PASS  suite has exactly 2 skips  [skipped 2]
PASS  pass + fail + skipped === tests  [606+2+2 vs 610]
PASS  failing test names are exactly the two byte tests  [index.html differs only by the hero hunk | the 24 pre-existing artifacts are byte-identical to the recorded baseline]
PASS  every failing test is in scripts/lib/byte-baseline.test.mjs  [scripts\lib\byte-baseline.test.mjs | scripts\lib\byte-baseline.test.mjs]
PASS  determinism pattern exits 0  [exit 0]
PASS  determinism pattern: 1 pass  [pass 1]
PASS  determinism pattern: 0 fail  [fail 0]
PASS  catalogue.json sha256 equals fixture entry  [bb7b5925664b932fc2cdcdb7ce6c5265cd5056ff3cafd7f1f56c4c2a27320d5f]
PASS  components.json sha256 equals fixture entry  [41369166f7ed016a489b37b79b8c892c05e6a7940b3f0bf39e3d68eee6e18b61]
PASS  git diff --stat 1eeca69 -- catalogue.json components.json is empty
PASS  git status --porcelain -- "*.html" "*.json" scripts is empty
PASS  KD_RECORD_BASELINE is not set
PASS  fixture sourceCommit is still 1eeca69  [1eeca69]
== ALL PASS ==
```

Raw summary lines:

- validate: `✓ validate passed — 22 entries, 25 pages, 22 folders (0 errors, 0 warnings)` (themes 21 checked)
- generate --check: 26 artifacts up to date (5 root + 21 variants pages)
- suite: `ℹ tests 610 · ℹ pass 606 · ℹ fail 2 · ℹ skipped 2` (the 2 failures are exactly "the 24 pre-existing artifacts are byte-identical to the recorded baseline" and "index.html differs only by the hero hunk", both in `scripts/lib/byte-baseline.test.mjs`; the 2 skips are the env-gated recorder skip and the host symlink skip in `scripts/lib/authoring.test.mjs:929`)
- determinism pattern: 1 pass, 0 fail (all 26 artifacts double-render identically under fully reversed theme/manifest key order, LF only)
- JSONs: `catalogue.json` = `bb7b5925664b932fc2cdcdb7ce6c5265cd5056ff3cafd7f1f56c4c2a27320d5f`, `components.json` = `41369166f7ed016a489b37b79b8c892c05e6a7940b3f0bf39e3d68eee6e18b61`; `git diff --stat 1eeca69 -- catalogue.json components.json` empty

## Attribution Table

D-01, written **before** the record. New hashes are measured from disk with `node:crypto` sha256 over `readFile` (never `git hash-object`, whose clean filter would normalise line endings); old hashes are copied from `scripts/lib/fixtures/artifact-baseline.json`. Every changed row's commit list is `git log --oneline 1eeca69..HEAD -- <path>` in git's own order (newest first), each commit mapped to its phase/plan by subject prefix.

Commit legend - the only 7 commits in `1eeca69..HEAD` that touched any baseline path (all Phase 36/37; the other Phase 36/37 review-fix commits touched scripts/tests only and appear in no path log):

- `bc36e90` - Phase 37 / 37-03 - feat(37-03): author per-theme curvature values
- `e668f47` - Phase 37 / 37-01 - feat(37-01): pin the sixth source, curvature alphas, multi-key cap label and regenerate artifacts
- `d5c5778` - Phase 36 / review fix IN-03 - fix(36): IN-03 use --kd-text for neutral status badges per UI-SPEC
- `43edadb` - Phase 36 / review fix IN-01 - fix(36): IN-01 restore search-stepper hover feedback
- `bff5890` - Phase 36 / 36-03 (M3) - feat(36-03): regenerate artifacts for M3 and record the light-theme proof
- `a1f8074` - Phase 36 / 36-02 (M2) - feat(36-02): regenerate artifacts for M2 and record the ledger
- `203b38e` - Phase 36 / 36-01 (M1) - feat(36-01): wire the three renderers to renderPageThemeCss and regenerate

| Path | Fixture hash (old) | Disk hash (new) | Status | Attribution |
|------|--------------------|-----------------|--------|-------------|
| catalogue.json | bb7b5925664b932fc2cdcdb7ce6c5265cd5056ff3cafd7f1f56c4c2a27320d5f | bb7b5925664b932fc2cdcdb7ce6c5265cd5056ff3cafd7f1f56c4c2a27320d5f | UNCHANGED | none - byte-identical to the fixture; `git log 1eeca69..HEAD -- catalogue.json` is empty |
| components.json | 41369166f7ed016a489b37b79b8c892c05e6a7940b3f0bf39e3d68eee6e18b61 | 41369166f7ed016a489b37b79b8c892c05e6a7940b3f0bf39e3d68eee6e18b61 | UNCHANGED | none - byte-identical to the fixture; `git log 1eeca69..HEAD -- components.json` is empty |
| components.html | 410a905faf903dbe461cbae885f19f0b6a3727245b8a32e1105eafee75aba5d7 | d061c2ca46a4a34b248ba64691fbc6cefb062677f2df073c0f2540ecb44a82c1 | CHANGED | bc36e90(37-03) e668f47(37-01) d5c5778(36-fix IN-03) 43edadb(36-fix IN-01) bff5890(36-03) a1f8074(36-02) 203b38e(36-01) |
| cyberpunk_ui/variants.html | f962f0ba872e3c8306939ca4cbaa8a8e90a82faf8a7fc17a6e32278e52bfe129 | 190c760841b8249c036f927d0f5befe5d3b1404786b5015f60a808b1485acf84 | CHANGED | bc36e90(37-03) e668f47(37-01) d5c5778(36-fix IN-03) 43edadb(36-fix IN-01) bff5890(36-03) a1f8074(36-02) 203b38e(36-01) |
| first_order_ui/variants.html | 78f90993eb1f84d145f7eb447b312b5c8529698a1f5ab17e792b40e14e66fd5f | 90de947edce2c92c45103f38c8defbb25a466b8026fd0e19742d358b461c2118 | CHANGED | e668f47(37-01) d5c5778(36-fix IN-03) 43edadb(36-fix IN-01) bff5890(36-03) a1f8074(36-02) 203b38e(36-01) |
| gundam_ui/variants.html | 1ab0004bbf237511392b1ead949ea0dd10d842a8b24411e982c95d245ceac4e9 | de7c4b0e57c8fdf621dfad88dc3934f34fb68a69391ae9edcd5172fdf41a55df | CHANGED | e668f47(37-01) d5c5778(36-fix IN-03) 43edadb(36-fix IN-01) bff5890(36-03) a1f8074(36-02) 203b38e(36-01) |
| harry_potter_moodboard_ui/variants.html | 291d4bf32b4b17aae70ddbece3396204df9b5da430439f73b442be7d03e92ac6 | 4406340987879700cc495a30a674d6d46b1e86c03dc13b6f2d3df15201e1205e | CHANGED | e668f47(37-01) d5c5778(36-fix IN-03) 43edadb(36-fix IN-01) bff5890(36-03) a1f8074(36-02) 203b38e(36-01) |
| metro_ui/variants.html | 358911fc8e8629d321b616c4fb0598ab1066be1a736d3f50510e82dcb06dc4f7 | 31c588b90ca7346f4db3399d1490e1edb387e023385c96560bc1f2821ff17c9f | CHANGED | e668f47(37-01) d5c5778(36-fix IN-03) 43edadb(36-fix IN-01) bff5890(36-03) a1f8074(36-02) 203b38e(36-01) |
| shoes_ui/variants.html | bb7a257c441230c694411892e855aad14e3ffce1ad8032cf3e581daebb151063 | ce9ceb0f07ff9ffb720aa640a85c2b1fed819a1a233ae0a0f5e52b04876fd13b | CHANGED | e668f47(37-01) d5c5778(36-fix IN-03) 43edadb(36-fix IN-01) bff5890(36-03) a1f8074(36-02) 203b38e(36-01) |
| teenage_engineering_ui/variants.html | a5d4d01e79fd0110cd5b14473db778b33a5988185512b8f4ce4db7a84a1c11aa | 10f1354648d032d868cf8d7c06e81d540be0bd7b1bcd981f5c2d873cd0f98d34 | CHANGED | e668f47(37-01) d5c5778(36-fix IN-03) 43edadb(36-fix IN-01) bff5890(36-03) a1f8074(36-02) 203b38e(36-01) |
| yumeroom_ui/variants.html | 5c00ee3329f53449763ef3b8b76b8eaa7a2b2e18e4486c4b9bc49412a37f9aa4 | a4c204d8ee676a3a25f12956d2bbf94862a8e1f531624a05260d27eb71e448d9 | CHANGED | bc36e90(37-03) e668f47(37-01) d5c5778(36-fix IN-03) 43edadb(36-fix IN-01) bff5890(36-03) a1f8074(36-02) 203b38e(36-01) |
| tape_deck_ui/variants.html | 0724b05aae8a08617ba6698e8aee4e0ff1b86865a0d43de1eb073f766c6f1930 | 0615a7dd08a47c8af8d0071e955ae250da157b3cd5faa12a74eefbf3105879a0 | CHANGED | e668f47(37-01) d5c5778(36-fix IN-03) 43edadb(36-fix IN-01) bff5890(36-03) a1f8074(36-02) 203b38e(36-01) |
| blueprint_cad_ui/variants.html | a54407c4134153b4f69fa7246557a3da9c343517c3ed5af342f5bddaffbf6a5f | 2fbfb40d66e2d415ad30f730839745faba5d7bcf12143349cbda7d4de9e011f9 | CHANGED | e668f47(37-01) d5c5778(36-fix IN-03) 43edadb(36-fix IN-01) bff5890(36-03) a1f8074(36-02) 203b38e(36-01) |
| financial_audit_ui/variants.html | aecaf89fb072a73cdee3665e06ccf1e0a63898e8efdd81184f324236dfdb3b04 | ffdfdf6f6a3ad404efb25c9afd7f842061442270c61d61a3ec28857808a37a0b | CHANGED | e668f47(37-01) d5c5778(36-fix IN-03) 43edadb(36-fix IN-01) bff5890(36-03) a1f8074(36-02) 203b38e(36-01) |
| appliance_ui/variants.html | 6081f5a16c71cf663866bc927a0970a029479c22ddd7f4aa7b0fdf223d33ab82 | 310c41b4c439b46bb7067de0a0aab7ca05ccb241354944cc708484ffbab26566 | CHANGED | e668f47(37-01) d5c5778(36-fix IN-03) 43edadb(36-fix IN-01) bff5890(36-03) a1f8074(36-02) 203b38e(36-01) |
| executive_briefing_ui/variants.html | 8056a8a5dd9f7eb09a20478a3e5c738dad6e0f41566f9271e25264683d86342c | 55f9d4990c23057c05062d415771194cebf1f6ac309727d87a1ced6a7d0f4011 | CHANGED | e668f47(37-01) d5c5778(36-fix IN-03) 43edadb(36-fix IN-01) bff5890(36-03) a1f8074(36-02) 203b38e(36-01) |
| imperial_ui/variants.html | ce4f76b9ec31f89e1bd2576a8b91d28a42b03ede056baf01e9c3d3c43448af32 | 7ecdbd438f9248cbef3d31fd9c56a672cd05ed88a25d291b9da6fbdea75122fe | CHANGED | bc36e90(37-03) e668f47(37-01) d5c5778(36-fix IN-03) 43edadb(36-fix IN-01) bff5890(36-03) a1f8074(36-02) 203b38e(36-01) |
| telemetry_rack_ui/variants.html | 9d57a356a85ea58e7e240ba3a08970ea69233bda3cd52e90b5e0b40f3ff39112 | 072469e02b4fe9ec783596568349db45f9de154547f1b05d953da8b6f7ef5f80 | CHANGED | bc36e90(37-03) e668f47(37-01) d5c5778(36-fix IN-03) 43edadb(36-fix IN-01) bff5890(36-03) a1f8074(36-02) 203b38e(36-01) |
| irix_ui/variants.html | dbbfc60ab71826d05f3818f92f033a68188dd41c1ecb9b387f8cf75b2d539ef1 | 522212139810db4295a3a28e94d4a75e81469e653af20d048d4d547df7143493 | CHANGED | bc36e90(37-03) e668f47(37-01) d5c5778(36-fix IN-03) 43edadb(36-fix IN-01) bff5890(36-03) a1f8074(36-02) 203b38e(36-01) |
| plc_hmi_ui/variants.html | 0655001967f48ca70d12e58f855dc1cbb300fdb8f5cd43c27f57a758055ed715 | cc7cc30691efb9f7e7178a1e56c90271ea0b1567c2714651066f59f49dae30b9 | CHANGED | bc36e90(37-03) e668f47(37-01) d5c5778(36-fix IN-03) 43edadb(36-fix IN-01) bff5890(36-03) a1f8074(36-02) 203b38e(36-01) |
| stratcom_ui/variants.html | 618bfd9e749320c7a0b9aa1d29e4b8ef76c204d89c9c9412047305bbe6fba148 | 9fe998c1a582bc88376ac500081aa062809b4d5ce73a5e75b0fc09c1d7f9b534 | CHANGED | bc36e90(37-03) e668f47(37-01) d5c5778(36-fix IN-03) 43edadb(36-fix IN-01) bff5890(36-03) a1f8074(36-02) 203b38e(36-01) |
| rackmount_ui/variants.html | 1781b6cd6eadc375c0418d55c5511db52c22ccc2c25d12c9b0f32b2e0b6c178d | 5aa345216018250251cfa78c9d1772a2aaa96b5c14a59d5b5b7060b8a21bb19d | CHANGED | bc36e90(37-03) e668f47(37-01) d5c5778(36-fix IN-03) 43edadb(36-fix IN-01) bff5890(36-03) a1f8074(36-02) 203b38e(36-01) |
| wipeout_ui/variants.html | dffca987db33c670783e0f24a2d3d2bfad2a6f8b9568f81fca545c426c872b85 | 290fa36af5c0427f78e6f718530a7ab63880676f6c9cdae084e8ee44d2ae17f0 | CHANGED | e668f47(37-01) d5c5778(36-fix IN-03) 43edadb(36-fix IN-01) bff5890(36-03) a1f8074(36-02) 203b38e(36-01) |
| cyberpunk_light_ui/variants.html | 3e7b57a6b52724e7e57793189d92b9273dcd3ba1394e54d4d29d3adedd1dc67b | 6fafe18ac0c3fad84b9ba3fc4e411777a6e5c58989d3ee465790ea855a5fecf4 | CHANGED | e668f47(37-01) d5c5778(36-fix IN-03) 43edadb(36-fix IN-01) bff5890(36-03) a1f8074(36-02) 203b38e(36-01) |
| index.html (exception) | baseline ee176d3c4df4740563e5f90503b54584f8385b8e7298bbc039a981361af7c838 | baseline a8660bd1cc18fee85f6add63119ac76c0a784bc67d4b547dcf8e6ea452b7b835 | CHANGED | bc36e90(37-03) e668f47(37-01) 43edadb(36-fix IN-01) bff5890(36-03) a1f8074(36-02) 203b38e(36-01) |
| sourceCommit | 1eeca69 | short hash of HEAD at record time (rule; 38-02 verifies it after the record) | RULE | attributed to the acceptance re-record itself (38-02) - 38-01's own SUMMARY commit moves HEAD before the record, so any literal prediction would be stale by construction |

Index exception re-verified: `exceptionHunk` copies verbatim as `    <a href="theme-preview.html">Theme preview</a>\n`; it occurs **exactly once** in `index.html` (count 1), is unchanged by Phases 36-37 and still present. Measured `baselineSha256` = sha256(index.html with the hunk removed) = `a8660bd1cc18fee85f6add63119ac76c0a784bc67d4b547dcf8e6ea452b7b835`, matching the planning cross-check; the full `index.html` sha256 is `c35240c21f440d4e1bb5021d59bea3e00176705e8c3867556ed62b8f79dd0cc8`.

Changed-set statement: exactly the 22 HTML artifacts the fixture hashes (`components.html` + the 21 `*_ui/variants.html`) plus `index.html`'s exception baseline changed; `theme-preview.html` is not hashed (it is `newArtifacts`); no hashed artifact outside that set changed. Every changed row's commit list is non-empty and every listed commit belongs to Phase 36 or Phase 37 - no unattributable hash.

## Deferred UI Observations

Disposition decided **before** the record; each row is ACCEPT or FIX-BEFORE-RECORD.

| # | Source | Observation | Decision | Rationale |
|---|--------|-------------|----------|-----------|
| 1 | 37-REVIEW IN-03, 37-UI-REVIEW V1 | Portrait radius inversion at 320px (`border-radius: 3% / 4%` resolves taller-than-wide on a 320x568 viewport) | ACCEPT | The shipped 3% / 4% values are exactly the UI-SPEC's; the corner arc is mostly off-screen at 320px, and the 320px UAT row measures it; a fix would move all 24 HTML artifacts at acceptance for a cosmetic intent wording. |
| 2 | 36-VERIFICATION observation 2, 36-UI-REVIEW priority 2 | `color-scheme` undeclared on 23/24 pages (browser default; light UA widgets on dark themes) | ACCEPT | Documented decision in 36-01/36-03 and the UI-SPEC; all 7 light themes pass the contrast proof; the remaining impact is UA widget/scrollbar colour; a fix would move 23 artifacts. |
| 3 | 37-UI-REVIEW priority 3, C1, E1 | Caption alpha formatting (fixed 2 decimals) and `aria-live` on `[data-curvature-caption]` | ACCEPT | Polish/a11y enhancement, not a v2.2 requirement; the caption is derived from one formatter so it cannot lie; goes to backlog. |
| 4 | 36-REVIEW IN-02, 36-UI-REVIEW priority 3 | `.md-prompt` purple literal (`#7c6df2` in `MARKDOWN_CSS`) | ACCEPT | Deliberately deferred, theme-independent, documented as a non-exception literal; its 4.42:1 on `teenage_engineering_ui` is recorded; a fix would move all 23 reader-bearing artifacts. |
| 5 | 37-UI-REVIEW V2/K1 | Dark-theme curvature subtlety (darkened shade is near-inert on near-black backgrounds) | ACCEPT | Authored values are the user-confirmed conservative set (imperial 0.05, first_order 0 on 2026-12-09); cap-max contrast is already exhausted (global min 2.03:1 at caps), so raising visibility is not free; intended intensity is judged in the UAT rows. |

All five accepted -> no byte-moving fix precedes the record; the 38-02 diff must be attributable to Phases 36-37 only.

## Task Commits

Each task was committed atomically:

1. **Task 1: Pre-record gate snapshot (D-03)** - `494b3c9` (docs)
2. **Task 2: Attribution table and deferred-observations disposition (D-01)** - this commit (docs)

**Plan metadata:** the following `docs(38-01): complete ...` commit.

## Files Created/Modified

- `.planning/phases/38-v2-2-acceptance/38-01-SUMMARY.md` - the pre-record snapshot, the 26-row attribution table and the 5-row disposition table
- Scratch only, never committed: `%TEMP%\opencode\38-gate.mjs` (pre/post gate runner), `%TEMP%\opencode\38-attribution.mjs` (hash/log/cross-check helper), `%TEMP%\opencode\38-verify-task2.cjs` (the plan's structural verify)

## Decisions Made

- All five deferred UI observations accepted before the record - no byte-moving fix precedes the single re-record (details in the disposition table).
- `sourceCommit` row records the rule (short hash of HEAD at record time), not a literal prediction - 38-01's own SUMMARY commit moves HEAD before the record.
- Every attribution cell lists the full per-path `git log` chain; no path was summarised away and no commit outside Phase 36/37 appears.

## Deviations from Plan

None - plan executed exactly as written. (One scratch-tooling bug was fixed before the recorded gate run; see Issues Encountered. No repository file outside the SUMMARY was touched.)

## Issues Encountered

- The first gate run failed one assertion: the scratch parser counted the `✖ failing tests:` heading itself as a failing test name. Fixed in the scratch script (`%TEMP%`, not the repo) and re-run to `== ALL PASS ==`; the SUMMARY pastes only the final run.
- HEAD at execution was `b6ceb17`, not the planning head `9d361fb`: two docs-only plan commits landed after planning. No artifact byte moved (`git diff --stat 9d361fb -- "*.html" "*.json" scripts` empty) and the index baseline cross-check still matched `a8660bd1...`.

## Self-Check: PASSED

- `38-01-SUMMARY.md` exists and contains both required sections (structure verify: PASS, 26 attribution rows, 5 disposition rows)
- Task commit exists: `494b3c9` (+ this commit)
- All 22 changed disk hashes matched the planning cross-check values; index baseline matched `a8660bd1...`; no unplanned byte moved
- `KD_RECORD_BASELINE` was never set (empty at completion) and the fixture `sourceCommit` is still `1eeca69`
- `git status --porcelain -- "*.html" "*.json" scripts` empty; `git diff --stat 9d361fb -- "*.html" "*.json" scripts` empty
