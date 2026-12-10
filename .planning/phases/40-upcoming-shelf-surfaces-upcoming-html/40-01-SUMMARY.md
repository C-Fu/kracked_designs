---
phase: 40-upcoming-shelf-surfaces-upcoming-html
plan: 01
subsystem: ui
tags: [shelf, renderer, planned-themes, static-site, node-test]

# Dependency graph
requires:
  - phase: 39
    provides: planned-themes.json contract (schema, named PLAN-* errors, merged shelf entries)
provides:
  - optional components on planned rows, validated under PLAN-01 and carried by plannedEntries()
  - EMPTY_PLANNED_FILE frozen default for every renderer
  - SHELF_CSS shared stylesheet
  - shelfModel() derived shelf model
  - renderShelf() compact and detailed tiers
  - exported liveThemeMockups predicate
affects: [40-02, 40-03, upcoming page, root catalogue shelf]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "one shared renderer and stylesheet for both shelf surfaces"
    - "derived model: status, counts, meter and strip computed from the manifest, never stored"

key-files:
  created:
    - scripts/lib/upcoming.mjs
    - scripts/lib/upcoming.test.mjs
  modified:
    - scripts/lib/planned.mjs
    - scripts/lib/planned.test.mjs
    - planned-themes.json
    - scripts/lib/themes.mjs

key-decisions:
  - "components is optional and validated by one shared string-array helper; absent or [] is valid"
  - "plannedEntries copies components so callers can never mutate the planned file"
  - "the recently-shipped strip reuses liveThemeMockups instead of a second live predicate"
  - "the detailed empty-state heading is h2 under the page h1; compact is h3 under the shelf h2"

patterns-established:
  - "One renderer, one stylesheet: both surfaces interpolate SHELF_CSS and renderShelf"
  - "Byte-inert core: no disk access, no Date/locale/random, no history writes in shelf markup"

requirements-completed: [SHELF-06, SHELF-07]

# Metrics
duration: 5min
completed: 2026-12-10
---

# Phase 40 Plan 01: Planned-Row Components & Shared Shelf Renderer Summary

**Optional `components` inventories on all 16 planned rows plus one shared Upcoming renderer (`SHELF_CSS`, `shelfModel`, `renderShelf`) that drives both the compact root shelf and the detailed `upcoming.html` tier**

## Performance

- **Duration:** 5 min (first to last task commit, 08:05:41 → 08:10:58 +08:00)
- **Started:** 2026-12-10T08:05:41+08:00
- **Completed:** 2026-12-10T08:10:58+08:00
- **Tasks:** 3
- **Files modified:** 6 (2 created, 4 changed)

## Accomplishments
- The planned-row contract gained an optional, validated `components` string array (PLAN-01), a shared `checkStringArray` helper, and the frozen `EMPTY_PLANNED_FILE`; `plannedEntries()` carries a copy into every merged item and defaults manifest-sourced items to `[]`.
- All 16 shipped planned rows now declare 2-6 UPPER_SNAKE_CASE component names taken verbatim from the FEATURES.md CMP candidates, seeding each future mockup's README CMP list.
- `scripts/lib/upcoming.mjs` is the single shelf renderer: `SHELF_CSS` is the UI-SPEC stylesheet (one amendment: the strip swatch gets `background:var(--c)`), `shelfModel()` derives counts, percent and the recently-shipped strip from the manifest, and `renderShelf()` renders both tiers from the same functions.
- 16 renderer tests pin anatomy, derived statuses, seed-once merge, meter rounding and semantics, strip ordering and degradation, count buckets, legend, exact empty states, escaping and byte determinism.

## Task Commits

Each task was committed atomically:

1. **task 1: extend the planned-row contract with optional components and author all 16 rows** - `8dcf724` (feat)
2. **task 2: create the shared shelf renderer (SHELF_CSS, shelfModel, renderShelf)** - `1735aca` (feat)
3. **task 3: prove the renderer contract in upcoming.test.mjs** - `bc7b6d2` (test)

## Files Created/Modified
- `scripts/lib/planned.mjs` - optional `components` key, shared string-array validation, merge carry-through, `EMPTY_PLANNED_FILE`
- `scripts/lib/planned.test.mjs` - optional/bad components cases, copy semantics, real-file inventory pin
- `planned-themes.json` - 16 component inventories inserted after `palette`, before `order`
- `scripts/lib/themes.mjs` - `liveThemeMockups` exported (one word, no behaviour change)
- `scripts/lib/upcoming.mjs` - `SHELF_CSS`, `shelfModel()`, `renderShelf()` and the card helper
- `scripts/lib/upcoming.test.mjs` - the renderer contract suite

## Decisions Made
- `components` is optional, never required: a row without it stays valid, and an absent or empty list renders nothing (no placeholder chip).
- The component lists per theme are a curated subset (2-6) of that theme's FEATURES.md CMP candidates; names are never invented.
- The compact empty-state heading is `h3` under the shelf `h2`; the detailed one is `h2` under the page `h1` (the plan pins the copy, not the element).
- `pageHref` defaults to `upcoming.html` so a compact render is always a valid link even before the page passes it explicitly.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
None.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Plan 40-02 can drop `.seed-note` and interpolate `renderShelf(shelfModel(...))` + `SHELF_CSS` into the root catalogue.
- Plan 40-03 can register `upcoming.html` and render the detailed tier with `referenceAttrs` from the reader.
- No blockers: `validate --strict` is 0/0 with 16 planned themes and `generate --check` still reports all 26 artifacts up to date.

## Self-Check: PASSED

- `scripts/lib/upcoming.mjs`, `scripts/lib/upcoming.test.mjs` exist
- Commits `8dcf724`, `1735aca`, `bc7b6d2` exist on master
- `node --test scripts/lib/planned.test.mjs scripts/lib/upcoming.test.mjs` → 55 pass, 0 fail
- `node scripts/catalog.mjs validate --strict` → 0 errors, 0 warnings
- `node scripts/catalog.mjs generate --check` → 26 artifacts up to date

---
*Phase: 40-upcoming-shelf-surfaces-upcoming-html*
*Completed: 2026-12-10*
