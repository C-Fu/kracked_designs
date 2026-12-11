---
phase: 40-upcoming-shelf-surfaces-upcoming-html
plan: 02
subsystem: ui
tags: [shelf, upcoming, renderer, artifact-registry, generated-page, node-test]

# Dependency graph
requires:
  - phase: 40-upcoming-shelf-surfaces-upcoming-html
    provides: the shared Upcoming shelf renderer (SHELF_CSS, shelfModel, renderShelf) and the planned-row contract
provides:
  - the root catalogue #upcoming shelf section (server-rendered, no-JS useful) with the hero-nav anchor
  - the generated, registered and drift-checked upcoming.html page
  - renderUpcomingPage() with the conditional README reader
  - an exported ROOT_GENERATED_NAMES root-name set
affects: [41, 42, 46]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Page renderers compose shared CSS/JS strings from leaf modules; GENERATED_MARK lives in html.mjs to avoid renderer import cycles"
    - "The artifact registry is the single source of page truth: tests derive counts from ROOT_GENERATED_NAMES + the manifest instead of literals"
    - "The reader is composed on a page only when that page has a markdown link to enhance"

key-files:
  created:
    - upcoming.html
  modified:
    - scripts/lib/html.mjs
    - scripts/lib/render.mjs
    - scripts/lib/render.test.mjs
    - scripts/lib/upcoming.mjs
    - scripts/lib/upcoming.test.mjs
    - scripts/lib/artifacts.mjs
    - scripts/catalog.mjs
    - scripts/lib/artifacts.test.mjs
    - scripts/lib/variants.test.mjs
    - scripts/lib/page-effects.test.mjs
    - scripts/lib/components.test.mjs
    - scripts/lib/reader.test.mjs
    - scripts/lib/authoring.test.mjs
    - index.html

key-decisions:
  - "The seed note is gone: the #upcoming shelf section is the last catalogue content block and the seed appears there as a Seeded card"
  - "upcoming.html is registered in ROOT_GENERATED_NAMES and expectedArtifacts in the same change, so --check sees it as expected, never orphaned"
  - "The reader region on upcoming.html is composed only when a Seeded card (and a baked references corpus) exists"
  - "ROOT_GENERATED_NAMES is exported as the Set itself; its insertion order is the artifact order tests rely on"

patterns-established:
  - "Surface parity: root shelf and upcoming.html render from the same renderShelf() and SHELF_CSS, never a private variant"
  - "Moved pins are derived from the registry or a model where the relation is real, never re-pinned as a new literal"

requirements-completed: [SHELF-03, SHELF-04, SHELF-07]

# Metrics
duration: 15min
completed: 2026-12-10
---

# Phase 40 Plan 02: Upcoming shelf surfaces (upcoming.html) Summary

**The Upcoming shelf now renders on both surfaces from one renderer: the root catalogue #upcoming section replaces the seed note, and the new registered upcoming.html page (27th artifact) carries the detailed list, meter, strip and the conditional README reader - with every other generated artifact byte-identical.**

## Performance

- **Duration:** ~15 min
- **Started:** 2026-12-10T00:10:00Z (approx)
- **Completed:** 2026-12-10T00:25:20Z
- **Tasks:** 3
- **Files modified:** 15 (13 source + index.html + upcoming.html)

## Accomplishments

- Root catalogue: `#upcoming` shelf section after the forward note, hero-nav `Upcoming themes` anchor, seed note and its CSS removed; `SHELF_CSS` and `.shelf-root` interpolated into the page style.
- `upcoming.html`: a full page shell with the keyless default theme, exact title/description/subtitle, the detailed shelf, and the README reader only when a Seeded card exists - generated, registered in `ROOT_GENERATED_NAMES`/`expectedArtifacts`, and drift-checked (`generate --check` 27/27).
- `planned-themes.json` is now loaded and validated inside `generate`, so a bad planned file fails with its `PLAN-*` code before any artifact is written.
- All count pins broken by the change were updated deliberately: derived from the registry/root-name set, exact path lists extended, CLI/dogfood fixtures given an empty planned file. No assertion was deleted.

## Task Commits

Each task was committed atomically:

1. **task 1: root surface - shelf section replaces the seed note, hero-nav anchor** - `dd770a1` (feat)
2. **task 2: upcoming.html renderer, artifact registration and CLI threading** - `4adf143` (feat)
3. **task 3: update the count pins this change breaks** - `140d79c` (test)

**Plan metadata:** `pending` (docs: complete plan - SUMMARY only; STATE.md/ROADMAP.md are owned by the orchestrator)

## Files Created/Modified

- `scripts/lib/html.mjs` - now owns `GENERATED_MARK` (leaf module, no cycle)
- `scripts/lib/render.mjs` - imports the mark, renders the shelf section, hero anchor, shelf CSS; seed note removed
- `scripts/lib/render.test.mjs` - seed-card, hero-nav, forward-note ordering and structural anchor-count pins
- `scripts/lib/upcoming.mjs` - adds `PAGE_CSS` and `renderUpcomingPage()`
- `scripts/lib/upcoming.test.mjs` - page-shell, per-item id, reader-composition, escaping and determinism tests
- `scripts/lib/artifacts.mjs` - exports `ROOT_GENERATED_NAMES` (with `upcoming.html`), registers the page, threads `plannedFile`
- `scripts/catalog.mjs` - loads and validates the planned file in `generate`
- `scripts/lib/artifacts.test.mjs` - derived page count, explicit upcoming branch, extended path lists, planned file in the CLI fixture
- `scripts/lib/variants.test.mjs` - derived artifact count and extended path list
- `scripts/lib/page-effects.test.mjs` - derived artifact-set size
- `scripts/lib/components.test.mjs` - registry-order path list from `ROOT_GENERATED_NAMES`
- `scripts/lib/reader.test.mjs` - root pages collected by `GENERATED_MARK`, no literal 24
- `scripts/lib/authoring.test.mjs` - dogfood tree writes an empty `planned-themes.json`
- `index.html` - regenerated (root shelf, hero anchor, no seed note)
- `upcoming.html` - new generated page

## Decisions Made

- Exported the `ROOT_GENERATED_NAMES` Set itself (one name, insertion order is the artifact order) rather than a parallel array.
- The "every item id once" test derives the ids from `shelfModel` on the real data instead of pinning the literal 17, because the shelf length moves whenever a theme ships; the count relation is asserted against the rendered card count.
- Kept the byte-baseline test red on purpose: its two failing pins (27 !== 26 artifacts, index.html hash) are exactly what this phase changes, and re-recording is deferred to Phase 46 (`KD_RECORD_BASELINE` never set).

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

- Inline `node -e` checks were mangled by PowerShell quoting; ran them via a temporary `.mjs` file instead (removed afterwards).
- Full suite: 682 tests, 678 pass, 2 fail (both in `byte-baseline.test.mjs`, expected red until Phase 46), 2 skipped.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Both shelf surfaces render from one renderer; the artifact set is 27 with exactly one new page and one changed page.
- `generate --check` and `validate --strict` (0/0) are green; every test file except the intentionally-red byte baseline passes.
- Plan 40-03 can now convert the remaining theme/manifest/component literals.

---
*Phase: 40-upcoming-shelf-surfaces-upcoming-html*
*Completed: 2026-12-10*

## Self-Check: PASSED
