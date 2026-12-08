---
phase: 29-shared-back-link-tap-target-polish
plan: 01
subsystem: ui
tags: [css, shared-rule, tap-target, wcag-2.2, generator, golden-tests]

# Dependency graph
requires:
  - phase: 28-prompt-formula-helper
    provides: the green 26-artifact gate and the 509-test baseline
provides:
  - SHARED_LINK_CSS exported once from scripts/lib/reader.mjs (Rule A 44px back links, wrapper reset, Rule B 24px chrome links)
  - READER_CSS interpolates it; KIT_CSS imports it; the three page-specific duplicates deleted
  - 24 regenerated HTML artifacts carrying the rule exactly once
  - six contract pins (ownership, uniqueness, 24-artifact distribution, no duplicates)
affects: [29-02 (measurement + baseline re-pin), 30-v2-0-acceptance]

# Actuals
actuals:
  tokens: 1600
  tasks: 2
  commits: 2

tech-stack:
  added: []
  patterns:
    - "One shared CSS constant owns cross-page link geometry; page stylesheets consume it, never re-declare it"

key-files:
  created: []
  modified:
    - scripts/lib/reader.mjs
    - scripts/lib/theme-preview.mjs
    - scripts/lib/components.mjs
    - scripts/lib/variants.mjs
    - scripts/lib/reader.test.mjs
    - scripts/lib/components.test.mjs
    - scripts/lib/variants.test.mjs
    - scripts/lib/theme-preview.test.mjs
    - index.html
    - components.html
    - theme-preview.html
    - 21 <theme>/variants.html

key-decisions:
  - "SHARED_LINK_CSS lives in reader.mjs; render.mjs is untouched because index.html already embeds READER_CSS"

patterns-established:
  - "Shared link geometry is declared once and pinned by an ownership + distribution test"

requirements-completed: []

coverage:
  - id: D1
    description: "One shared link rule (Rule A 44px back links + wrapper reset, Rule B 24px chrome links) consumed by every page stylesheet"
    verification:
      - kind: unit
        ref: "scripts/lib/reader.test.mjs#SHARED_LINK_CSS: one source carries Rule A and Rule B (D-01, D-02)"
        status: pass
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#KIT_CSS consumes the one shared link rule (D-01, D-02)"
        status: pass
    human_judgment: false
  - id: D2
    description: "The 44px target is declared exactly once in the source tree and no page stylesheet re-declares .back"
    verification:
      - kind: unit
        ref: "scripts/lib/reader.test.mjs#the 44px target is declared exactly once in the source tree (D-01)"
        status: pass
      - kind: unit
        ref: "scripts/lib/components.test.mjs#the back link is owned by the shared rule, not COMPONENTS_CSS (Phase 29)"
        status: pass
      - kind: unit
        ref: "scripts/lib/variants.test.mjs#the back link is owned by the shared rule, not VARIANTS_CSS (Phase 29)"
        status: pass
    human_judgment: false
  - id: D3
    description: "All 24 HTML artifacts regenerated with only CSS changed, carrying the shared rule exactly once"
    verification:
      - kind: unit
        ref: "scripts/lib/reader.test.mjs#every generated HTML artifact carries the shared rule exactly once (D-01, D-02)"
        status: pass
      - kind: other
        ref: "style-stripped diff vs HEAD: 'style-stripped bytes identical for 24 artifacts'"
        status: pass
      - kind: other
        ref: "node scripts/catalog.mjs generate --check (26 artifacts up to date)"
        status: pass
    human_judgment: false
  - id: D4
    description: "Browser spot measurement at 320x720 over HTTP (Chromium): back link 44px tall with zero wrapper margins, variants anchor 24px tall"
    verification:
      - kind: automated_ui
        ref: "Chromium 320x720 http://127.0.0.1:8123/components.html: .back h=44 top=16 parent margins 0,0,0,0; scrollWidth 305"
        status: pass
      - kind: automated_ui
        ref: "Chromium 320x720 http://127.0.0.1:8123/index.html: .variants min 36.27x24; scrollWidth 305"
        status: pass
    human_judgment: false

duration: 18min
completed: 2026-12-08
status: complete
---

# Phase 29 Plan 01: Shared Back-Link & Tap-Target Rule Summary

**SHARED_LINK_CSS ships one 44px back-link target and 24px chrome-link minimum from a single source into 24 regenerated pages, with three duplicate declarations deleted and six contract pins.**

## Performance

- **Duration:** ~18 min
- **Started:** 2026-12-08T05:44:00Z (approx, session start)
- **Completed:** 2026-12-08T05:47:20Z
- **Tasks:** 2
- **Files modified:** 28 (4 source + 24 artifacts) in Task 1, plus 4 test files in Task 2

## Accomplishments
- `SHARED_LINK_CSS` exported once from `scripts/lib/reader.mjs`: Rule A (`.back,.kit-back` 44px, wrapper `margin:0`), Rule B (13 standalone chrome selectors at 24px)
- `READER_CSS` interpolates it (index, components, 21 variants) and `KIT_CSS` imports it (theme-preview); `.back` in `COMPONENTS_CSS`/`BASE_CSS` and `.kit-back` in `KIT_CSS` deleted
- 24 HTML artifacts regenerated; style-stripped bytes identical to HEAD (CSS-only), `catalogue.json`/`components.json` byte-identical
- Six pins: Rule A/B selector sets and exemptions, single `min-height:44px` in the source tree, 24-artifact distribution, no duplicates, KIT_CSS consumption

## Task Commits

1. **Task 1: shared rule + duplicate removal + regeneration** - `2b5db23` (feat)
2. **Task 2: six contract pins** - `e15ea58` (test)

## Files Created/Modified
- `scripts/lib/reader.mjs` - SHARED_LINK_CSS + READER_CSS interpolation
- `scripts/lib/theme-preview.mjs` - imports SHARED_LINK_CSS into KIT_CSS; standalone .kit-back rule deleted
- `scripts/lib/components.mjs`, `scripts/lib/variants.mjs` - .back duplicates deleted
- `scripts/lib/reader.test.mjs`, `components.test.mjs`, `variants.test.mjs`, `theme-preview.test.mjs` - six pins
- `index.html`, `components.html`, `theme-preview.html`, 21 `variants.html` - regenerated artifacts

## Measurements (Chromium 320x720 over 127.0.0.1:8123, cache disabled)

- `components.html`: `.back` 129.83x44, top 16, parent margins 0px; `.meta a`/`.sources a`/`.theme-readme a` min height 24; scrollWidth 305
- `index.html`: `.variants` min 36.27x24; `.hero nav a`/`.card-actions a` min height 24; scrollWidth 305
- `.ns-list a` has no rendered element (noscript content in a JS-enabled browser); full pass in plan 02

## Decisions Made
- None beyond the plan: the rule lives in `reader.mjs`; `render.mjs` untouched (index already embeds READER_CSS)

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] The single-44px pin read the wrong directory**
- **Found during:** Task 2 (first run of the new pins)
- **Issue:** The plan text said `readdir(join(here,'..'))`, which is `scripts/` (not `scripts/lib/`), so the count was 0 and the must_have "exactly one min-height:44px in the source tree" could never hold
- **Fix:** read `scripts/lib/*.mjs` directly (`readdir(here)`), excluding `*.test.mjs`
- **Files modified:** scripts/lib/reader.test.mjs
- **Verification:** pin passes with total === 1; fails again if the rule is duplicated or removed
- **Committed in:** e15ea58 (Task 2 commit)

---

**Total deviations:** 1 auto-fixed (1 bug)
**Impact on plan:** No scope change; the corrected pin matches the must_have exactly.

## Issues Encountered
None - the byte-baseline test is expected red until plan 02 re-pins it (A2).

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Wave 2 (plan 02) can measure every page family and re-pin the byte baseline
- The byte-baseline suite is red by design until then

---
*Phase: 29-shared-back-link-tap-target-polish*
*Completed: 2026-12-08*
