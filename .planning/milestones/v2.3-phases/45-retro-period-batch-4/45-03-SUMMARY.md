---
phase: 45-retro-period-batch-4
plan: 03
subsystem: ui
tags: [steampunk, victorian, instrument-cabinet, bevel-grain-effects, theme-promotion, contrast-proof, accessibility]
requires:
  - phase: 45-retro-period-batch-4
    plan: 02
    provides: 36 live themes, 2 planned rows, 42 artifacts, the heavy-overlay proof pattern and the expected-red byte baseline
provides:
  - steampunk_ui live everywhere (grid card, variants page, theme-preview option, themes.json set)
  - one less planned row (1 remains, order 16 not renumbered)
  - 43 generated artifacts (6 root + 37 variants)
  - the destructive/alert colour resolution (accentAlt carries the role, the red-line band is decorative only)
affects: [45-04, 46]
tech-stack:
  added: []
  patterns:
    - one page-memory lever model driving gauges, gears, valve and pipes - every state also written out in words
    - text-led destructive confirmation (word + accentAlt outline + hatch + warning glyph), Escape cancels, focus moves in and back
    - contrast proof run in memory on the candidate token set before themes.json is written (no THEME-02 pre-stage)
key-files:
  created:
    - steampunk_ui/index.html
    - steampunk_ui/README.md
    - steampunk_ui/variants.html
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
  - "Destructive/alert colour resolved: --kd-accentAlt (patina #2F5D5A) carries the role for alert text and control outlines (5.47:1 on background, the engine-measured focus pair); alert body copy stays --kd-text on paper (12.03:1 background / 13.79:1 surface); the gauge red-line band is an ornament fill (#8A2B1D) with no text ever."
  - "The Emergency Release confirm is text-led: 'All levers drop to zero. Proceed?' with Cancel and Release; Release carries its word, a 2px accentAlt outline, a diagonal hatch and a warning glyph; Escape cancels; focus moves to the confirm and returns to the trigger."
  - "The contrast proof ran in memory on the candidate token set before themes.json was written, so the token set was never pre-staged ahead of its manifest entry (THEME-02)."
  - "At 320px the pipe run hides behind a 24px brass divider, but the two 44px valve wheels stay reachable - no interactive control is hidden at the narrow floor."
  - "Task 1's sources were not committed separately: the plan's one-atomic-commit rule for the promotion overrides the default per-task commit."
patterns-established:
  - "A light bevel+grain theme proves clean against both gates with zero exemptions: composited worst pair label-on-accent 6.03."
requirements-completed: [MOCK-05]

# Metrics
duration: ~40 min
completed: 2026-12-11
---

# Phase 45 Plan 03: steampunk_ui Promotion Summary

**Victorian brass-and-leather instrument-cabinet mockup - gauges, lever bank, gear train, chronometer, steam valve, telegraph tape, pipe network and engraved plaques - promoted atomically with a proven bevel+grain token set, the destructive-colour flag resolved, and the planned row drained.**

## Performance

- **Duration:** ~40 min (single session)
- **Started:** 2026-12-11T06:35Z (approx)
- **Completed:** 2026-12-11T07:13Z
- **Tasks:** 2
- **Files modified:** 19 (3 created, 16 modified)

## Accomplishments

- `steampunk_ui/index.html`: a self-contained Victorian cabinet with 9 `data-component` regions (GAUGE_CLUSTER, LEVER_BANK, GEAR_MECHANISM, CHRONOMETER, PIPE_NETWORK, TELEGRAPH_KEY, ENGRAVED_PLAQUES, STEAM_VALVE, MASTHEAD_PLAQUE) and six stateful behaviours: the signature lever bank driving four needle gauges and the gear-train speed from one `levers[]` model, the steam valve slider (puff + hiss above 80), the telegraph key (hold -> dot/dash -> 900ms decode of SOS/CQ/OK onto a 40-char `aria-live` tape), the live roman-numeral chronometer with a pendulum brake, two pipe valve wheels (flow classes + 5 psi), and plaque navigation that spotlights and scrolls to its instrument. Four sizes / two weights, iframe-safe, reduced-motion branch, no relative assets.
- `steampunk_ui/README.md`: house-format README with all six sections, the exact quoted prompt plus the reconstructed marker, the 10 documented tokens, the brass-gradient and oxide-red decoration-only note, the translation table with an accuracy disclaimer, and a 1:1 nine-row CMP list.
- Manifest entry at order 37 and the `themes.json` token set (UI-SPEC contract colours, `box {bevel, rounded}`, `grain {noise 0.05, vignette 0.1}`).
- `planned-themes.json` drained from 2 rows to 1 without renumbering (art deco keeps order 16).
- Regenerated every artifact (43: 6 root + 37 variants) and updated exactly seven pinned test assertions.

## Contrast Proof (engine math, zero exemptions)

`checkContrast('steampunk_ui', tokens)` -> `[]` and `checkCompositedContrast('steampunk_ui', tokens)` -> `[]`, run first in memory on the candidate set and re-run from `themes.json` after the write.

| Pair | Base | Worst-case overlay | Min |
| :--- | :--- | :--- | :--- |
| text-on-background | 12.03 | 12.03 (flat) | 4.5 |
| text-on-surface | 13.79 | 13.78 (vignette) | 4.5 |
| muted-on-background | 7.13 | 7.13 (flat) | 4.5 |
| muted-on-surface | 8.16 | 8.16 (flat) | 4.5 |
| accent-on-background | 6.47 | 6.47 (flat) | 4.5 |
| label-on-accent (background on accent) | 6.47 | **6.03 (vignette) - the composited worst case** | 4.5 |
| border-on-background | 5.85 | 5.85 (flat) | 3 |
| focus-on-background (accentAlt on background) | 5.47 | 5.47 (flat) | 3 |

- `effects.safety.test.mjs`: **12/12 pass**; the recorded composited residual `first_order_ui` / `label-on-accent` **4.43** is unchanged.
- G1 band: every strength in `[0, 0.60]` and every non-zero >= 0.05 (noise 0.05, vignette 0.10). G2 signature: grain is the strictly greatest strength family. G3: two active families (`box` + `grain`). G5: the vector is pairwise-distinct from every shipped non-flat theme.
- No exemption was added and no threshold, cap or default was changed.

## Destructive/Alert Colour Resolution (UI-SPEC checker FLAG 2)

- `--kd-accentAlt` (#2F5D5A patina) carries the destructive/alert role for alert text and control outlines: **5.47:1 on background** (the engine-measured focus pair), reused deliberately rather than inventing a red.
- Alert body copy stays `--kd-text` on paper: **12.03:1 background / 13.79:1 surface**.
- The gauge red-line band is **decorative only** - oxide red `#8A2B1D` as an ornament fill, documented in the README, with no text ever placed on it.
- The Emergency Release confirm is text-led: the word, a 2px `accentAlt` outline, a diagonal hatch and a warning glyph on Release; Cancel is the plain alternative; Escape cancels; focus moves to the confirm on open and back to the trigger on close.
- The one dark leather panel is token-only: `--kd-text` ground with `--kd-background` engraved label (12.03:1) on the masthead.

## Pin Table

Every failing pin from the first post-promotion suite run (9 failures: 7 pin assertions + the 2 expected byte-baseline tests), updated deliberately, never deleted:

| File:line | Old | New | Why |
| :--- | :--- | :--- | :--- |
| `scripts/lib/planned.test.mjs:412-423` | `REQUIRED_IDS` = 2 ids incl. `steampunk_ui`; comment "2 remaining"; title "2 pinned concepts"; `planned.length` 2; orders `i + 15` | 1 id (`art_deco_ui`); comment "1 remaining"; title "1 pinned concept"; 1; orders `i + 16` | steampunk is live, no longer planned; order 16 not renumbered |
| `scripts/lib/planned.test.mjs:465-468` | shelf `items.length` 2; title "2-item" | 1; title "1-item" | one concept left the shelf |
| `scripts/lib/themes.data.test.mjs:33` | themes 36 | 37 | new token set |
| `scripts/lib/manifest.test.mjs:58` | entries 36 (comment "36 live themes") | 37 (comment "37 live themes") | new live entry |
| `scripts/lib/markdown-corpus.test.mjs:47,51` | 38 markdown files | 39 | new theme README |
| `scripts/lib/byte-baseline.test.mjs:112,117` | "42 artifacts, 40 HTML pages"; `artifacts.length` 42 | "43 artifacts, 41 HTML pages"; 43 | one more variants page |
| `scripts/lib/components.test.mjs:453-457` | themes 36, components 383, readmeEntries 373, htmlHooks 160, matched 150 | 37, 392, 382, 169, 159 | steampunk contributes 9/9/9; readmeOnly 223 and htmlOnly 10 unchanged, unmatchedHooks stays 10 |

No other pin failed. Derived pins (effects.safety, theme-preview, render, artifacts, variants, upcoming) were left untouched because they passed.

## Promotion Gate Snapshot

| Gate | Result |
| :--- | :--- |
| `validate --strict` | **PASS** - 37 entries, 41 pages, 37 themes checked, 1 planned checked, 0 errors, 0 warnings (self-contained 41/0, house readmes 37, links 81, UTF-8 298) |
| `generate --check` | **PASS** - all 43 artifacts up to date (6 root + 37 variants) |
| Full suite | 682 tests: **678 pass**, 2 expected byte-baseline fails, 2 skips |
| Byte-baseline drift | exactly `catalogue.json`, `components.json`, `components.html` (hashed all 24 recorded files: 3 drifted); **no variants.html drifted** |
| Shelf | "1 planned"; progress meter `Themes live 37 / 38` (97%); steampunk appears only in the "Latest in the catalogue" live strip |
| Planned invariants | planned ∩ manifest = empty, planned ∩ on-disk = empty; remaining order 16 |

The two expected reds are `the 24 pre-existing artifacts are byte-identical to the recorded baseline` and `index.html differs only by the hero hunk`. The baseline was **not** re-recorded (Phase 46 owns the single re-record).

## Drained-Row Record

Deleted from `planned-themes.json` (and nothing else):

- `id: steampunk_ui`, `order: 15`, `density: consumer`, tags `victorian/steampunk/instruments`, palette `#2A211B,#B08D57,#7A4B2A,#2F5D5A`, components `GAUGE_CLUSTER, LEVER_BANK, GEAR_MECHANISM, CHRONOMETER, PIPE_NETWORK, TELEGRAPH_KEY`.

The remaining row keeps its order: `art_deco_ui` 16. All six pre-declared component names survive in the final inventory as `CMP-01..CMP-06`.

## Variety Checklist Row

| Axis | `steampunk_ui` |
| :--- | :--- |
| Light/dark intent | **Light** - sepia parchment ledger |
| Font pair | IM Fell English / Cinzel |
| Effect signature | **`box {bevel, rounded} + grain`** (noise 0.05, vignette 0.10) |
| Layout skeleton | Instrument cabinet (asymmetric control desk) |
| Radius | 3px |
| Signature interaction | One lever model drives gauges and gears |

## Files Created/Modified

- `steampunk_ui/index.html` (created) - the cabinet: token CSS system, 9 hooked regions, dial/gear/clock/pipe SVG, lever/valve/telegraph/plaque engines.
- `steampunk_ui/README.md` (created) - house-format documentation with the reconciled CMP list.
- `steampunk_ui/variants.html` (created by generate) - the per-theme variants listing.
- `mockups.json` - steampunk entry at order 37.
- `themes.json` - the steampunk token set with effects.
- `planned-themes.json` - one row removed.
- `index.html`, `catalogue.json`, `components.json`, `components.html`, `theme-preview.html`, `upcoming.html` - regenerated artifacts.
- Seven pinned test files - see the pin table.

## Decisions Made

- Destructive/alert role on `accentAlt`, red-line band decorative-only (recorded above).
- The contrast proof ran in memory before any `themes.json` write, honouring both "proof first" and the THEME-02 no-pre-stage prohibition.
- One promotion commit for Task 1 + Task 2, per the plan's atomicity rule.

## Deviations from Plan

### Auto-fixed Issues

None - the plan executed as written; the token set passed both gates unchanged, so nothing needed tuning.

### Process Deviations

- **Task 1 was not committed separately.** The plan prohibits committing before the promotion is complete ("task 2 makes the single atomic commit"), so both tasks landed in `541c64b`.
- The plan's verify snippets embed nested double quotes inside `node -e` strings, which Windows PowerShell mangles when passing to a native command; the equivalent checks were run from temporary `.mjs` files instead. All of them pass.
- `.planning/STATE.md` and `ROADMAP.md` were not updated: the orchestrator owns those writes in this dispatch.

---

**Total deviations:** 0 auto-fixed bugs, 3 process notes
**Impact on plan:** No scope creep.

## Issues Encountered

- PowerShell redirects suite output as UTF-16 on this host; the failing set was decoded before reading it. The first post-promotion run named exactly the predicted 9 failures.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- `steampunk_ui` is live and the light bevel+grain proof is ready to be reused for `art_deco_ui` (45-04), the last planned row.
- The byte baseline remains expected-red until Phase 46's single re-record.

## Self-Check: PASSED

- `steampunk_ui/index.html`, `steampunk_ui/README.md`, `steampunk_ui/variants.html` exist on disk.
- Commit `541c64b` exists and contains all 18 planned files with no deletions.
- Working tree after the commit: only the orchestrator-owned `.planning/STATE.md` modification and the untracked `45-UI-SPEC.md` remain.
