---
phase: 47-atlas-artifact-card-grid
plan: 01
subsystem: ui
tags: [static-site-generator, html-renderer, design-tokens, atlas, zero-dependency, node-esm]

# Dependency graph
requires: []
provides:
  - "scripts/lib/atlas.mjs: the pure atlas page renderer (renderAtlasPage, ATLAS_CSS)"
  - "atlas.html: the committed generated atlas page (45th artifact)"
  - "atlas.html registered in ROOT_GENERATED_NAMES + expectedArtifacts, so generate writes it and generate --check drift-checks it"
affects: [47-02 card anatomy, 47-03 contract tests and pin sweep, Phase 48 chips/copy, Phase 49 nav/llms, Phase 50 baseline re-record]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Root artifact registration: one ROOT_GENERATED_NAMES entry plus one expectedArtifacts render closure threading themeFile"
    - "Pure renderer module: manifest + themeFile -> LF-only string, esc() on every data string, generated mark in the head comment"

key-files:
  created:
    - scripts/lib/atlas.mjs
    - atlas.html
  modified:
    - scripts/lib/artifacts.mjs

key-decisions:
  - "Tracer scope kept: cards carry title, density badge and slug only; ATLAS_CSS holds just the rules this plan renders so 47-02 appends without changing a declared value"
  - "The atlas imports SHARED_LINK_CSS from reader.mjs instead of declaring a page-local 44px back-link rule (repo invariant D-01/D-02; deviation from the plan's import list)"
  - "RESPONSIVE_CSS is the last rule in the style block so the 640px grid override always follows the 340px auto-fill declaration"
  - "Density comes from the manifest entry matched by folder through a Map, never by array position"

patterns-established:
  - "Atlas page: keyless page theme (:root) via renderPageThemeCss(themeFile), no script, no noscript, every card server-rendered"

requirements-completed: [ATLAS-01]

# Metrics
duration: 15min
completed: 2026-12-13
---

# Phase 47 Plan 01: Atlas artifact card grid (tracer) Summary

**atlas.html is a registered generated artifact: a script-free page rendering one ordered card per live theme under the default page theme, drift-checked byte-for-byte by `generate --check`**

## Performance

- **Duration:** ~15 min
- **Completed:** 2026-12-13T02:33:12+08:00
- **Tasks:** 2/2
- **Files modified:** 3 (2 created, 1 modified)

## Accomplishments

- `scripts/lib/atlas.mjs` exports `renderAtlasPage(manifest, themeFile)` and `ATLAS_CSS`: the UI-SPEC page frame (heading, subtitle, count line, intro, legend, ordered card grid, empty state, footer) with the exact ≤640px media query and `.atlas-grid{grid-template-columns:1fr}` override.
- `atlas.html` is the 45th generated root artifact - `ROOT_GENERATED_NAMES` and `expectedArtifacts` list it immediately after `upcoming.html`, so an unregistered atlas on disk is named orphaned and a stale or missing one is named by `--check`.
- Every other generated artifact is byte-identical: after `generate`, `git status --porcelain -- "*.html" "*.json"` names only `atlas.html`.
- `generate --check`: all 45 artifacts up to date (exit 0). `validate --strict`: 0 errors, 0 warnings (38 entries / 42 pages / 38 folders).

## Task Commits

Each task was committed atomically; the plan commits both tasks in one commit:

1. **Task 1: Write the atlas tracer renderer** + **Task 2: Register atlas.html in the artifact map, generate and commit** - `63c6b1d` (feat)

**Plan metadata:** this SUMMARY is committed separately as a docs commit.

## Files Created/Modified

- `scripts/lib/atlas.mjs` - Pure atlas renderer: `ATLAS_CSS`, page-shell `PAGE_CSS`, `RESPONSIVE_CSS`, card and page rendering; imports only `html.mjs`, `reader.mjs` (shared link rule) and `themes.mjs`.
- `atlas.html` - Generated atlas page: 38 ordered cards, default `:root` theme block + effect slice, no script, no noscript.
- `scripts/lib/artifacts.mjs` - `atlas.html` in `ROOT_GENERATED_NAMES` (after `upcoming.html`) and in `expectedArtifacts` with the `renderAtlasPage(m, themeFile)` closure.

## Decisions Made

- Tracer scope kept: the card is title + density badge + slug; `ATLAS_CSS` carries only the rules this plan renders, so 47-02 appends chip/palette/meta rules without changing a declared value.
- Attribute order on the card is `class` then `id`, as the plan's contract requires.
- The grid override lives in `RESPONSIVE_CSS` at the end of the style block, never in `PAGE_CSS`.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing Critical] Atlas carries the shared link rule instead of a page-local 44px target**
- **Found during:** Task 2 (post-generation verification)
- **Issue:** `reader.test.mjs` enforces two repo-wide invariants no later plan covers: `min-height:44px` is declared exactly once across non-test sources, and every generated HTML artifact carries `SHARED_LINK_CSS` exactly once. The UI-SPEC-copied `.back` rule declared its own `min-height:44px` (2 source declarations) and `atlas.html` carried no `SHARED_LINK_CSS`. 47-03 does not touch `reader.test.mjs`.
- **Fix:** Imported `SHARED_LINK_CSS` from `reader.mjs` into `PAGE_CSS` and kept only `.back{border-bottom:1px dotted currentColor}` locally. This deviates from the plan's "imports nothing but html.mjs and themes.mjs" acceptance line; the repo invariant takes precedence.
- **Files modified:** `scripts/lib/atlas.mjs`, `atlas.html`
- **Verification:** `node --test scripts/lib/reader.test.mjs` - 64 tests, 64 pass.
- **Committed in:** `63c6b1d` (amended into the task commit)

---

**Total deviations:** 1 auto-fixed (1 missing critical)
**Impact on plan:** The shared-rule import is required for the repo's D-01/D-02 invariant. No scope creep.

## Issues Encountered

Five pin tests are red by design and are 47-03's to sweep (its plan explicitly updates each):

- `scripts/lib/artifacts.test.mjs:123` - literal artifact path list (`expected set is roots then variants...`)
- `scripts/lib/artifacts.test.mjs:255` - CLI generate readdir listing
- `scripts/lib/artifacts.test.mjs:347` - cross-page script/template invariant (atlas has 0 `<script>`)
- `scripts/lib/variants.test.mjs:67` - literal root path list
- `scripts/lib/page-effects.test.mjs:225` - `withoutTheme` filter now needs `atlas.html` excluded (it requires a theme file)

`byte-baseline.test.mjs`: 3 pass, 1 fail - the single documented expected red, `successor pins: 44 artifacts...` (the real set is now 45 until Phase 50's re-record). The recorded-artifacts byte test passes; the fixture was untouched and `KD_RECORD_BASELINE` was never set.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- 47-02 fills the card anatomy (chips, palette, metadata) by appending to `ATLAS_CSS`; the registration, ordering and page-theme plumbing are proven.
- 47-03 pins the renderer contract and sweeps the five moved count pins; the byte baseline stays expected-red until Phase 50.

---

## Self-Check: PASSED

- `scripts/lib/atlas.mjs` - FOUND
- `atlas.html` - FOUND
- commit `63c6b1d` - FOUND
