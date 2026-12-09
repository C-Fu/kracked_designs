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
  duration: pending
  completed: pending
---

# Phase 38 Plan 01: v2.2 Acceptance Pre-Record Evidence Summary

**Pre-record gate snapshot measured at the acceptance head plus the D-01 attribution table and five-row deferred-observations disposition, all frozen before the single baseline re-record.**

## Performance

- **Duration:** pending
- **Started:** 2026-12-09T23:14:18+08:00
- **Completed:** pending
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
