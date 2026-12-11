---
phase: 45-retro-period-batch-4
plan: 06
subsystem: evangelion_ui
tags: [gap-closure, responsive, css-cascade, browser-proof]
dependency_graph:
  requires: []
  provides: [evangelion_ui-320px-usable]
  affects: [45-VERIFICATION.md, Phase 46 mobile UAT]
tech_stack:
  added: []
  patterns: [de-collided layout class name, computed-style browser assertion over plain HTTP]
key_files:
  created:
    - .planning/phases/45-retro-period-batch-4/45-06-SUMMARY.md
  modified:
    - evangelion_ui/index.html
decisions:
  - Renamed the layout class rather than fighting the cascade (!important / Tailwind config override / inline style), so the mobile media rule wins by source order at equal specificity.
metrics:
  duration: ~15min
  completed: 2026-12-11
---

# Phase 45 Plan 06: evangelion_ui 320px gap closure Summary

**One-liner:** Renamed evangelion_ui's layout class `.grid` → `.console-grid` (4 occurrences) so Tailwind's `.grid { display: grid }` utility can no longer override the 320px flex layout — proven in Chromium at 320x640 (scrollWidth 309 ≤ 320) and 1280x800 (three-rail grid unchanged).

## The Gap

45-VERIFICATION.md recorded the one failed truth in Phase 45: `evangelion_ui` overflowed horizontally at 320px (documentElement.scrollWidth **604** vs innerWidth **320**, the `.panel.sec-magi` right edge at 604). Cause: the page's layout class `.grid` collided with Tailwind Play CDN's injected `.grid { display: grid }`, which is injected after the page's style block and won the cascade at equal specificity over the `@media (max-width: 719px)` rule `display: flex`, leaving the fixed `280px minmax(0,1fr) 300px` columns in force.

## The Fix

Renamed ONLY the layout class in `evangelion_ui/index.html`, all four places:

| # | Location (pre-fix line) | Change |
|---|--------------------------|--------|
| 1 | base three-rail rule (~136) | `.grid {` → `.console-grid {` (every declaration kept) |
| 2 | tablet `@media (max-width:1099px) and (min-width:720px)` (~433) | `.grid { grid-template-columns: ... }` → `.console-grid { ... }` |
| 3 | mobile `@media (max-width:719px)` (~439) | `.grid { display:flex; ... }` → `.console-grid { ... }` |
| 4 | markup (~505) | `<main class="grid">` → `<main class="console-grid">` |

`.stage-row` and `.col-right` (which use `display:grid` as properties of different, non-colliding classes) were NOT touched. No `!important`, no Tailwind config override, no inline style. No colour, type, copy, token, effect, JS or README change. Diff: 4 insertions, 4 deletions in one file.

## Browser Proof (before / after)

Method: plain HTTP (`node:http` static server on 127.0.0.1:8137 serving the repo root) + Playwright Chromium, Tailwind CDN and fonts settled before measuring.

| Width | Metric | Before (45-05 audit) | After (measured) | Verdict |
|-------|--------|----------------------|------------------|---------|
| 320x640 | documentElement.scrollWidth vs innerWidth | **604 vs 320** (FAIL) | **309 vs 320** | PASS |
| 320x640 | main computed display / flex-direction | grid (Tailwind utility won) | **flex / column** | PASS |
| 320x640 | elements extending past the viewport | `.panel.sec-magi` right edge 604 | **none** (offenders: `[]`) | PASS |
| 1280x800 | documentElement.scrollWidth vs innerWidth | (not recorded) | **1265 vs 1280** | PASS |
| 1280x800 | main computed display / grid tracks | grid, 3 rails | **grid, `280px 621px 300px` = 3 tracks** | PASS |

Console at both widths: the only error-level message is the test server's `favicon.ico` 404 (a server artifact, not a page error) → **0 page errors** at 320 and 1280. The Tailwind Play CDN production notice is a warning.

No contingency containment fix was needed: the rename alone brought 320px under the viewport.

## Static Invariants

- Exactly **4** `console-grid` occurrences; `<main class="console-grid">` present; **zero** layout `.grid {` selectors remain.
- `data-component` hooks: **9** (unchanged, still reconciled 1:1 with the README CMP list).
- iframe-safe: no `window.parent/top/frameElement`, no `localStorage`/`sessionStorage`, no `history.pushState/replaceState`; exactly one `cdn.tailwindcss.com`; `tailwind.config` after the CDN; Google Fonts present.
- No relative `src`/`href` assets (self-contained).
- Inline script extracted and passed `node --check`.

## Gate Snapshot

- `node scripts/catalog.mjs validate --strict` → **0 errors, 0 warnings** (38 entries, 42 pages, 38 folders, 38 themes checked, 0 planned, 42 self-contained checked, 325 utf-8 files).
- `node scripts/catalog.mjs generate --check` → **all 44 artifacts up to date**; nothing stale, so nothing was regenerated.
- `node --test "scripts/lib/**/*.test.mjs"` → **682 tests: 678 pass, 2 fail, 2 skipped** (identical to the pre-fix baseline).

## Pin Table

| Pin | Updated? |
|-----|----------|
| (none) | No pin moved — predicted NONE and observed NONE. Only mockup HTML changed; no data count moved. |

## Baseline Status

- Failing set is exactly the two expected byte-baseline reds: `index.html differs only by the hero hunk` and `the 24 pre-existing artifacts are byte-identical to the recorded baseline`.
- Per-path hash check: the changed set is exactly **catalogue.json, components.html, components.json** (the plan's literal string sorts as `catalogue.json,components.json,components.html`; the set is identical — `components.html` sorts before `components.json`). No `variants.html` drifted.
- `git diff --name-only -- scripts/lib/fixtures/artifact-baseline.json` → **empty**; the recorder was **never** run. Expected-red preserved for Phase 46's single re-record.

## Deviations from Plan

None - plan executed exactly as written. (One documented literal nuance: the plan's expected changed-set string orders `components.json` before `components.html`; the measured alphabetical order is `components.html` before `components.json`. Same three paths, same set.)

## Auth Gates

None.

## Commit

- **`53df50f`** `fix(45-06): close evangelion_ui 320px overflow by renaming the layout class` (1 file changed, 4 insertions, 4 deletions)
- Planning docs (this SUMMARY, STATE.md, 45-06-PLAN.md, 45-UI-SPEC.md, 45-VERIFICATION.md) intentionally left uncommitted for the orchestrator.

## Closed Gap Truth

ROADMAP Phase 45 criterion 1's house-floor clause "320px usable" now holds for evangelion_ui at 320px (scrollWidth 309 ≤ 320, flex/column active, no horizontal overflow) while the 1280px three-rail design is unchanged. MOCK-05's house-floor criterion is fully met. Phase 46 criterion 3 (mobile browser UAT) is no longer blocked by this theme.

## Self-Check: PASSED

- `evangelion_ui/index.html` exists and contains `<main class="console-grid">` with exactly 4 `console-grid` occurrences.
- Commit `53df50f` exists (`git log --all`), no file deletions in it, source tree clean after commit.
- SUMMARY contains the required tokens (320px, scrollWidth, commit, expected-red).
