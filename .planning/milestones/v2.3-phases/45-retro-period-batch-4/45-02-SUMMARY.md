---
phase: 45-retro-period-batch-4
plan: 02
subsystem: ui
tags: [evangelion, nerv-magi, command-console, crt-effects, composite-overlays, theme-promotion, accessibility]
requires:
  - phase: 45-retro-period-batch-4
    plan: 01
    provides: 35 live themes, 3 planned rows, 41 artifacts, the promotion pattern and the expected-red byte baseline
provides:
  - evangelion_ui live everywhere (grid card, variants page, theme-preview option, themes.json set)
  - one less planned row (2 remain, orders 15..16 not renumbered)
  - 42 generated artifacts (6 root + 36 variants)
  - the heavy-overlay contrast proof pattern (crt + grain + roll) for the rest of the batch
affects: [45-03, 45-04, 46]
tech-stack:
  added: []
  patterns:
    - single-owner interval (mission clock + umbilical drain) cleared on pause and on page hide
    - one page-memory state object driving nine hooked regions, with text and icon shape - never colour alone - carrying every state
    - two-step text-led launch/abort confirmation with focus move and restore, Escape = HOLD
key-files:
  created:
    - evangelion_ui/index.html
    - evangelion_ui/README.md
    - evangelion_ui/variants.html
  modified:
    - mockups.json
    - themes.json
    - planned-themes.json
    - index.html
    - catalogue.json
    - components.json
    - components.html
    - theme-preview.html
    - upcoming.html
    - scripts/lib/planned.test.mjs
    - scripts/lib/themes.data.test.mjs
    - scripts/lib/manifest.test.mjs
    - scripts/lib/byte-baseline.test.mjs
    - scripts/lib/components.test.mjs
    - scripts/lib/markdown-corpus.test.mjs
key-decisions:
  - "grain.noise ships 0.05, not the UI-SPEC's 0.04, because the G1 band rejects any non-zero strength below 0.05; crt.glow 0.6 sits exactly at the G1 maximum 0.60 (allowed) and makes crt the strictly-greatest signature family."
  - "The contrast proof was run in memory on the candidate token set before themes.json was written, so the token set was never pre-staged ahead of its manifest entry (THEME-02)."
  - "Task 1's sources were not committed separately: the plan's one-atomic-commit rule for the promotion overrides the default per-task commit."
patterns-established:
  - "Prove a heavy overlay stack against both engine gates before promotion: crt + grain + roll stays clean with zero exemptions, worst composited pair label-on-accent 5.93."
requirements-completed: [MOCK-05]

# Metrics
duration: ~15 min
completed: 2026-12-11
---

# Phase 45 Plan 02: evangelion_ui Promotion Summary

**NERV MAGI command-console mockup with hazard emergency mode, MAGI consensus, sync gauge, umbilical countdown, target map, staged launch and terminal - promoted atomically with a proven crt+grain+roll token set and the planned row drained.**

## Performance

- **Duration:** ~15 min (single session)
- **Started:** 2026-12-11T06:38Z (approx)
- **Completed:** 2026-12-11T06:53Z
- **Tasks:** 2
- **Files modified:** 18 (3 created, 15 modified)

## Accomplishments

- `evangelion_ui/index.html`: a self-contained NERV console with 9 `data-component` regions (ALERT_BANNER, MAGI_TRIAD, SYNC_RATIO_GAUGE, EVA_STATUS_PANEL, UMBILICAL_POWER_TIMER, TARGET_MAP, LAUNCH_SEQUENCE, EVENT_LOG, COMMAND_TERMINAL) and 7 stateful behaviours: emergency mode (the signature: pattern swap to `PATTERN: RED // EMERGENCY`, red data, scan roll 8s -> 2.5s, MAGI drop, `aria-pressed`), MAGI re-vote (HOLD -> APPROVE -> DENY, consensus `role="status"`), the umbilical timer (`role="timer"`, 2x drain, recharge, pause, cleared on page hide), the launch sequence with launch confirm and text-led abort confirm, the sync ratio (`role="meter"`), the target map (`aria-pressed` blips redrawing the intercept path) and the command terminal (12-line cap, `ERR: UNKNOWN COMMAND`).
- `evangelion_ui/README.md`: house-format README with all six sections, the exact quoted prompt plus the reconstructed marker, the 10 documented tokens and the non-token alert red (`#FF4B3E`, 6.33:1 on background, 5.82:1 on surface), the type scale, the translation table with an accuracy disclaimer, and a 1:1 nine-row CMP list.
- Manifest entry at order 36 and the `themes.json` token set (UI-SPEC colours, `crt {scanlines .4, glow .6, bloom .3, curvature .2}`, `grain {noise .05, vignette .15}`, `motion {roll, .4}`).
- `planned-themes.json` drained from 3 rows to 2 without renumbering (orders 15..16).
- Regenerated every artifact (42: 6 root + 36 variants) and updated exactly six pinned test files.

## Promotion Gate Snapshot

| Gate | Result |
| :--- | :--- |
| `validate --strict` | **PASS** - 36 entries, 40 pages, 36 themes checked, 2 planned checked, 0 errors, 0 warnings (self-contained 40/0, house readmes 36, links 80, UTF-8 296) |
| `generate --check` | **PASS** - all 42 artifacts up to date |
| Full suite | 682 tests: **678 pass**, 2 expected byte-baseline fails, 2 skips |
| Byte-baseline drift | exactly `catalogue.json`, `components.json`, `components.html` (hashed all 24 recorded files: 3 drifted); **no variants.html drifted** |
| Shelf | progress meter `Themes live 36 / 38` (95%); planned rows 2; no evangelion card |
| Planned invariants | planned ∩ manifest = empty, planned ∩ on-disk = empty; remaining orders 15, 16 |

The two expected reds are `the 24 pre-existing artifacts are byte-identical to the recorded baseline` and `index.html differs only by the hero hunk`. The baseline was **not** re-recorded (Phase 46 owns the single re-record).

## Contrast Proof (engine math, zero exemptions)

`checkContrast('evangelion_ui', tokens)` -> `[]` and `checkCompositedContrast('evangelion_ui', tokens)` -> `[]`, run first in memory on the candidate set and re-run from `themes.json` after the write.

| Pair | Base | Worst-case overlay | Min |
| :--- | :--- | :--- | :--- |
| text-on-background | 18.63 | 17.90 (bloom + curvature-highlight) | 4.5 |
| text-on-surface | 17.13 | 16.38 (bloom + curvature-highlight) | 4.5 |
| muted-on-background | 8.33 | 8.00 (bloom + curvature-highlight) | 4.5 |
| muted-on-surface | 7.65 | 7.32 (bloom + curvature-highlight) | 4.5 |
| accent-on-background | 7.50 | 7.21 (bloom + curvature-highlight) | 4.5 |
| label-on-accent (background on accent) | 7.50 | **5.93 (scanlines + vignette + curvature-shade) - the composited worst case** | 4.5 |
| border-on-background | 4.89 | 4.70 (bloom + curvature-highlight) | 3 |
| focus-on-background (accentAlt on background) | 8.41 | 8.08 (bloom + curvature-highlight) | 3 |

- `effects.safety.test.mjs` + `effects.data.test.mjs`: **20/20 pass**; the recorded composited residual `first_order_ui` / `label-on-accent` **4.43** is unchanged.
- G1 band: every strength in `[0, 0.60]` and every non-zero >= 0.05. G2 signature: crt is the strictly greatest family (0.60 vs grain 0.15, motion 0.40). G3: three active families (crt, grain, motion). G5: the vector is pairwise-distinct from every shipped non-flat theme.
- No exemption was added and no threshold, cap or default was changed.

## grain.noise Deviation (recorded)

The UI-SPEC declares `grain {noise: 0.04, vignette: 0.15}`. Shipped is `grain.noise: 0.05` - the G1 band floor (`value === 0 || value >= 0.05`). The 0.01 difference does not enter the worst-case contrast set (the grain overlay never won the worst subset for any pair; the table above is identical to the UI-SPEC's). `crt.glow: 0.6` is exactly the G1 band maximum 0.60, which is allowed.

## Pin Table

Every failing pin from the first post-promotion suite run (9 failures: 6 pin groups + the 3 expected byte-baseline tests), updated deliberately, never deleted:

| File:line | Old | New | Why |
| :--- | :--- | :--- | :--- |
| `scripts/lib/planned.test.mjs:412-423` | `REQUIRED_IDS` = 3 ids incl. `evangelion_ui`; comment "3 remaining"; `planned.length` 3; orders `i + 14` | 2 ids (`steampunk_ui`, `art_deco_ui`); comment "2 remaining"; 2; orders `i + 15` | evangelion is live, no longer planned; orders not renumbered |
| `scripts/lib/planned.test.mjs:466-469` | shelf `items.length` 3; title "3-item" | 2; title "2-item" | one concept left the shelf |
| `scripts/lib/themes.data.test.mjs:33` | themes 35 | 36 | new token set |
| `scripts/lib/manifest.test.mjs:58` | entries 35 | 36 | new live entry |
| `scripts/lib/markdown-corpus.test.mjs:47,51` | 37 markdown files | 38 | new theme README |
| `scripts/lib/byte-baseline.test.mjs:112,117` | "41 artifacts"; `artifacts.length` 41 | "42 artifacts"; 42 | one more variants page |
| `scripts/lib/components.test.mjs:453-457` | themes 35, components 374, readmeEntries 364, htmlHooks 151, matched 141 | 36, 383, 373, 160, 150 | evangelion contributes 9/9/9; readmeOnly 223 and htmlOnly 10 unchanged, unmatchedHooks stays 10 |

No other pin failed. Derived pins (effects.safety, theme-preview, render, artifacts, variants, upcoming) were left untouched because they passed.

## Drained-Row Record

Deleted from `planned-themes.json` (and nothing else):

- `id: evangelion_ui`, `order: 14`, `density: enterprise`, tags `anime/mecha/command`, palette `#000000,#0D0D0D,#FF6E1E,#41BB42`, components `ALERT_BANNER, MAGI_TRIAD, SYNC_RATIO_GAUGE, EVA_STATUS_PANEL, UMBILICAL_POWER_TIMER, TARGET_MAP`.

Remaining rows keep their orders: `steampunk_ui` 15, `art_deco_ui` 16. All six pre-declared component names survive in the final inventory as `CMP-01..CMP-06`.

## Variety Checklist Row

| Axis | `evangelion_ui` |
| :--- | :--- |
| Light/dark intent | **Dark** - black command ground |
| Font pair | Oswald / Share Tech Mono |
| Effect signature | **`crt + motion roll + grain`** - the batch's only three-family stack |
| Layout skeleton | Command-console dashboard (hazard banner + three-rail grid) |
| Radius | 0 |
| Signature interaction | Hazard emergency mode + MAGI consensus |

## Files Created/Modified

- `evangelion_ui/index.html` (created) - the console: NERV CSS system, 9 hooked regions, SVG gauge and map, MAGI/timer/launch/terminal engines.
- `evangelion_ui/README.md` (created) - house-format documentation with the reconciled CMP list.
- `evangelion_ui/variants.html` (created by generate) - the per-theme variants listing.
- `mockups.json` - evangelion entry at order 36.
- `themes.json` - the evangelion token set with effects.
- `planned-themes.json` - one row removed.
- `index.html`, `catalogue.json`, `components.json`, `components.html`, `theme-preview.html`, `upcoming.html` - regenerated artifacts.
- Six pinned test files - see the pin table.

## Decisions Made

- `grain.noise` 0.05 (G1 floor) over the UI-SPEC's 0.04; the deviation is recorded above.
- The contrast proof ran in memory before any `themes.json` write, honouring both "proof first" and the THEME-02 no-pre-stage prohibition.
- One promotion commit for Task 1 + Task 2, per the plan's atomicity rule.

## Deviations from Plan

### Auto-fixed Issues

None - the plan executed as written apart from the recorded `grain.noise` contract deviation (documented above, not a bug fix).

### Process Deviations

- **Task 1 was not committed separately.** The plan prohibits committing before the promotion is complete ("task 2 makes the single atomic commit"), so both tasks landed in `ec8c9d6`.
- `.planning/STATE.md` and `ROADMAP.md` were not updated: the orchestrator owns those writes in this dispatch.

---

**Total deviations:** 1 planned effect deviation (recorded, `grain.noise`), 0 auto-fixed bugs
**Impact on plan:** No scope creep.

## Issues Encountered

- The repo's verify snippets embed double quotes inside `node -e` strings, which Windows PowerShell mangles when passing to a native command; the equivalent checks were run from temporary `.mjs` files instead. All of them pass.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- `evangelion_ui` is live and the heavy-overlay proof (crt + grain + roll, zero exemptions) is ready to be reused for `steampunk_ui` (45-03) and `art_deco_ui` (45-04).
- The byte baseline remains expected-red until Phase 46's single re-record.

## Self-Check: PASSED

- `evangelion_ui/index.html`, `evangelion_ui/README.md`, `evangelion_ui/variants.html` exist on disk.
- Commit `ec8c9d6` exists and contains all 18 planned files with no deletions.
- Working tree after the commit: only the orchestrator-owned `.planning/STATE.md` modification and the untracked `45-UI-SPEC.md` remain.
