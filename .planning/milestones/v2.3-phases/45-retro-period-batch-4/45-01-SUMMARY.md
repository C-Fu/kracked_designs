---
phase: 45-retro-period-batch-4
plan: 01
subsystem: ui
tags: [system7, macintosh, retro-desktop, window-manager, pointer-events, keyboard-a11y, theme-promotion]
requires:
  - phase: 44-consumer-editorial-batch-3
    provides: 34 live themes, 4 planned rows, 40 artifacts and the expected-red byte baseline
provides:
  - system7_ui live everywhere (grid card, variants page, theme-preview option, themes.json set)
  - one less planned row (3 remain, orders 14..16 not renumbered)
  - 41 generated artifacts (6 root + 35 variants)
  - the promotion pattern the next three Phase 45 plans repeat
affects: [45-02, 45-03, 45-04, 46]
tech-stack:
  added: []
  patterns:
    - Pointer Events + setPointerCapture window drag with clamping and a mandatory keyboard/menu alternative
    - one in-memory window state array driving position, stacking, visibility and size
    - specific-verb destructive confirm (word + 2px accentAlt outline + hatch + warning glyph) with focus trap/restore and an aria-live outcome line
key-files:
  created:
    - system7_ui/index.html
    - system7_ui/README.md
    - system7_ui/variants.html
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
  - "system7 effects are box(hard, sharp) + grain(noise 0.05): box-only resolves to gundam_ui's canonical vector and fails G5 pairwise-distinctness, so grain at the G1 floor is required; gundam_ui was never touched."
  - "The destructive confirm keeps one button treatment for both alerts (trash and restart), identified by word + 2px accentAlt outline + hatch + warning triangle, not by colour alone."
  - "Task 1's sources were not committed separately: the plan's one-atomic-commit rule for the promotion overrides the default per-task commit."
patterns-established:
  - "Promote one planned theme: author mockup + README, add manifest entry, append theme set, prove contrast, drain the planned row last, regenerate, sweep pins, one commit."
requirements-completed: [MOCK-05]

# Metrics
duration: ~20 min
completed: 2026-12-11
---

# Phase 45 Plan 01: system7_ui Promotion Summary

**System 7 desktop window-manager mockup with pointer-captured dragging, keyboard and Window-menu alternatives, specific-verb alerts and a 10-token platinum theme set - promoted atomically with the planned row drained.**

## Performance

- **Duration:** ~20 min (single session)
- **Started:** 2026-12-11T06:15Z (approx)
- **Completed:** 2026-12-11T06:36Z
- **Tasks:** 2
- **Files modified:** 18 (3 created, 15 modified)

## Accomplishments

- `system7_ui/index.html`: a self-contained System 7 desktop with 9 `data-component` regions (MENU_BAR, DESKTOP_ICONS, WINDOW_CHROME, DIALOG_BOX, FINDER_WINDOW, ALERT_PANEL, CONTROL_PANEL, ABOUT_THIS_MACINTOSH, MENU_DROPDOWN) and 6 stateful behaviours: window management (drag/raise/close/zoom/resize + keyboard + Window menu), menu-bar dropdowns, desktop icon selection, alert dialog with focus trap, control panel (pattern/clock/sound) and the About box memory meter.
- `system7_ui/README.md`: house-format README with all six sections, the exact quoted prompt plus the reconstructed marker, 10 documented tokens, the type scale, the translation table and a 1:1 nine-row CMP list.
- Manifest entry at order 35, the `themes.json` token set (UI-SPEC contract colours, `box {hard, sharp}`, `grain {noise: 0.05}`), and the `planned-themes.json` drain from 4 rows to 3 without renumbering.
- Regenerated every artifact (41: 6 root + 35 variants) and updated exactly eight pinned test files.

## Promotion Gate Snapshot

| Gate | Result |
| :--- | :--- |
| `validate --strict` | **PASS** - 35 entries, 39 pages, 35 themes checked, 3 planned checked, 0 errors, 0 warnings (self-contained 39/0, house readmes 35, links 79, UTF-8 292) |
| `generate --check` | **PASS** - all 41 artifacts up to date |
| Full suite | 682 tests: **678 pass**, 2 expected byte-baseline fails, 2 skips |
| Byte-baseline drift | exactly `catalogue.json`, `components.json`, `components.html` (verified by hashing all 24 recorded files: 3 drifted); **no variants.html drifted** |
| Shelf | progress meter 35 live of 38; planned rows 3; no system7 card |

The two expected reds are `index.html differs only by the hero hunk` and `the 24 pre-existing artifacts are byte-identical to the recorded baseline`. The baseline was **not** re-recorded (Phase 46 owns the single re-record).

## Contrast Proof (engine math, zero exemptions)

`checkContrast('system7_ui', tokens)` → `[]` and `checkCompositedContrast('system7_ui', tokens)` → `[]`.

| Pair | Base | Worst-case overlay | Min |
| :--- | :--- | :--- | :--- |
| text-on-background | 15.46 | 15.46 (flat) | 4.5 |
| text-on-surface | 21.00 | 21.00 (flat) | 4.5 |
| muted-on-background | 6.52 | 6.52 (flat) | 4.5 |
| muted-on-surface | 8.86 | 8.86 (flat) | 4.5 |
| accent-on-background | 5.14 | 5.14 (flat) | 4.5 |
| label-on-accent (background on accent) | 5.14 | 5.14 (flat) | 4.5 |
| border-on-background | 15.46 | 15.46 (flat) | 3 |
| focus-on-background (accentAlt on background) | 7.43 | 7.43 (flat) | 3 |

- `effects.safety.test.mjs`: 12/12 pass; the recorded composited residual `first_order_ui` / `label-on-accent` 4.43 is unchanged.
- `effects.data.test.mjs`: 8/8 pass. system7 canonical vector `hard|sharp|0|0|0|0|0.05|0|pulse|0` is pairwise-distinct from every shipped non-flat theme; `gundam_ui` keeps `hard|sharp|0|0|0|0|0|0|pulse|0`.
- No exemption was added and no threshold, cap or default was changed.

## Pin Table

Every failing pin from the first post-promotion suite run, updated deliberately (never deleted):

| File:line | Old | New | Why |
| :--- | :--- | :--- | :--- |
| `scripts/lib/planned.test.mjs:412-418` | `REQUIRED_IDS` = 4 ids incl. `system7_ui`; comment "4 pinned" | 3 ids (`evangelion_ui`, `steampunk_ui`, `art_deco_ui`); comment "3" | system7 is live, no longer planned |
| `scripts/lib/planned.test.mjs:420-424` | `planned.length` 4; orders `i + 13` | 3; orders `i + 14` | drained row; orders not renumbered |
| `scripts/lib/planned.test.mjs:467-470` | shelf `items.length` 4; title "4-item" | 3; title "3-item" | one concept left the shelf |
| `scripts/lib/themes.data.test.mjs:33` | themes 34 | 35 | new token set |
| `scripts/lib/manifest.test.mjs:58` | entries 34 | 35 | new live entry |
| `scripts/lib/markdown-corpus.test.mjs:47,51` | 36 markdown files | 37 | new theme README |
| `scripts/lib/byte-baseline.test.mjs:112,117` | "40 artifacts"; `artifacts.length` 40 | "41 artifacts"; 41 | one more variants page |
| `scripts/lib/components.test.mjs:452-458` | themes 34, components 365, readmeEntries 355, htmlHooks 142, matched 132 | 35, 374, 364, 151, 141 | system7 contributes 9/9/9; readmeOnly 223 and htmlOnly 10 unchanged, unmatchedHooks stays 10 |

No other pin failed. Derived pins (effects.safety, theme-preview, render, artifacts, variants, upcoming) were left untouched because they passed.

## Drained-Row Record

Deleted from `planned-themes.json` (and nothing else):

- `id: system7_ui`, `order: 13`, `density: consumer`, tags `retro/desktop/macintosh`, palette `#FFFFFF,#000000,#A8A8A8,#3F48CC`, components `MENU_BAR, DESKTOP_ICONS, WINDOW_CHROME, DIALOG_BOX, FINDER_WINDOW, ALERT_PANEL`.

Remaining rows keep their orders: `evangelion_ui` 14, `steampunk_ui` 15, `art_deco_ui` 16. All six pre-declared component names survive in the final inventory as `CMP-01..CMP-06`.

## Alert-Verb Resolution (UI-SPEC checker FLAG 1)

- Trash alert: title `Permanently remove 3 items?`, cancel **Don't Empty**, destructive confirm **Empty Trash**.
- Restart alert: title `Restart the Macintosh?`, cancel **Cancel**, confirm **Restart**.
- Bomb notice: single **Continue** button (no OK/Cancel pair).
- The destructive confirm is identified four ways, not by colour alone: its verb, a 2px solid `accentAlt` outline, a 135° diagonal hatch fill, and an inline warning-triangle SVG.
- Escape cancels; focus moves to the confirm on open and returns to the invoking control on close; the outcome line is `aria-live="polite"`.
- Verified at runtime (Playwright, local static server): trash alert open → Escape → outcome "Nothing was removed."; trash confirm → "The Trash is empty." and the count badge hides; restart confirm closes every window with an honest simulation note; the bomb dialog shows the exact error copy with focus on Continue.

## Variety Checklist Row

| Axis | `system7_ui` |
| :--- | :--- |
| Light/dark intent | **Light** - platinum 1-bit desktop |
| Font pair | Tahoma stack / Silkscreen |
| Effect signature | **`box {hard, sharp}` + `grain {noise: 0.05}`** (see deviation below) |
| Layout skeleton | Desktop window-manager (menubar + dithered desktop + z-stacked windows) |
| Radius | 0 |
| Signature interaction | Drag / raise / zoom real Finder windows |

**Effect-signature deviation:** the UI-SPEC declared `box {hard, sharp}` only. The shipped set adds `grain {noise: 0.05}` (the G1 floor minimum) because box-only resolves to `hard|sharp|0|0|0|0|0|0|pulse|0` - the same canonical vector as `gundam_ui` - and G5 pairwise-distinctness would fail. The shipped vector is `hard|sharp|0|0|0|0|0.05|0|pulse|0`. No other theme was touched to resolve the collision.

## Files Created/Modified

- `system7_ui/index.html` (created) - the desktop: 1-bit CSS system, 9 hooked regions, pointer/keyboard window manager, menus, dialogs, control panel.
- `system7_ui/README.md` (created) - house-format documentation with the reconciled CMP list.
- `system7_ui/variants.html` (created by generate) - the per-theme variants listing.
- `mockups.json` - system7_ui entry at order 35.
- `themes.json` - the system7 token set with effects.
- `planned-themes.json` - one row removed.
- `index.html`, `catalogue.json`, `components.json`, `components.html`, `theme-preview.html`, `upcoming.html` - regenerated artifacts.
- Eight pinned test files - see the pin table.

## Decisions Made

- Effects: `box {hard, sharp}` + `grain {noise: 0.05}` for G5 distinctness (documented deviation; UI-SPEC contract otherwise unchanged).
- The title bar focuses itself after a drag-start `preventDefault`, so the keyboard alternative works immediately after a mouse interaction.
- One promotion commit for Task 1 + Task 2, per the plan's atomicity rule.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing Critical] Added `grain.noise 0.05` to the system7 effect set**
- **Found during:** Task 2 (contrast/effects proof)
- **Issue:** the UI-SPEC's box-only signature resolves to `gundam_ui`'s canonical vector, failing G5 pairwise-distinctness.
- **Fix:** added the G1-floor grain; vector becomes `hard|sharp|0|0|0|0|0.05|0|pulse|0`.
- **Files modified:** `themes.json`
- **Verification:** `effects.data.test.mjs` 8/8 pass; both contrast gates return `[]`.
- **Committed in:** `fa1f8a7`

**2. [Rule 1 - Bug] Title bar did not receive focus after a pointer drag-start**
- **Found during:** Task 1 (runtime verification with Playwright)
- **Issue:** `preventDefault()` on `pointerdown` suppresses the implicit focus, so click-then-arrow-key did nothing.
- **Fix:** explicit `bar.focus({ preventScroll: true })` after the preventDefault.
- **Files modified:** `system7_ui/index.html`
- **Verification:** ArrowRight moves the window 24px → 40px; Enter zooms to full and restores to 400x320.
- **Committed in:** `fa1f8a7`

### Process Deviations

- **Task 1 was not committed separately.** The plan explicitly prohibits committing before the promotion is complete ("task 2 makes the single atomic commit"), so both tasks landed in one commit. The plan's own rule overrides the default per-task commit protocol.
- The promotion commit also excludes `.planning/STATE.md` and `ROADMAP.md`: the orchestrator owns those writes in this dispatch.

---

**Total deviations:** 1 planned effect deviation (recorded), 1 auto-fixed bug (Rule 1)
**Impact on plan:** No scope creep. Both deviations were required for a green, accessible result and are documented above.

## Issues Encountered

- The Playwright console shows the Tailwind Play CDN "not for production" warning (present in every mockup) and a favicon 404 from the local test server - neither is a page error. Zero page console errors after all interactions.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- `system7_ui` is live and the promotion pattern (drain-last, prove-contrast-first, pin sweep) is ready to repeat for `evangelion_ui` (45-02), `steampunk_ui` (45-03) and `art_deco_ui` (45-04).
- The byte baseline remains expected-red until Phase 46's single re-record.

## Self-Check: PASSED

- `system7_ui/index.html`, `system7_ui/README.md`, `system7_ui/variants.html` exist on disk.
- Commit `fa1f8a7` exists and contains all 18 planned files with no deletions.
- Working tree after the commit: only the orchestrator-owned `.planning/STATE.md` modification and the untracked `45-UI-SPEC.md` remain.
