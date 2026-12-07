---
phase: 18-theme-preview-page-ui-kit
plan: 02
subsystem: ui
tags: [artifact-registry, byte-gate, cli, hero-nav, node-test]

# Dependency graph
requires:
  - phase: 18-theme-preview-page-ui-kit
    plan: 01
    provides: renderThemePreview, SECTION_ORDER, KIT_CSS
provides:
  - theme-preview.html as the 26th registered, drift-checked artifact
  - ROOT_GENERATED_NAMES entry 'theme-preview.html' (orphan scan coverage)
  - expectedArtifacts 4th argument themeFile, threaded from catalog.mjs generate
  - root hero nav anchor to theme-preview.html (index.html regenerated)
  - repinned counts 26 artifacts / 24 HTML pages across four test files
affects: [19 theme switcher, 20 validation gate & UAT]

# Actuals (#2632)
actuals:
  tokens: 15330
  tasks: 3
  commits: 4

# Tech tracking
tech-stack:
  added: []
  patterns:
    - Two-structure artifact registration (expected set + root generated names)
    - Lazy render-closure throw for a new artifact dependency (themeFile), matching the componentsIndex idiom

key-files:
  created:
    - theme-preview.html
  modified:
    - scripts/lib/artifacts.mjs
    - scripts/catalog.mjs
    - scripts/lib/render.mjs
    - scripts/lib/artifacts.test.mjs
    - scripts/lib/variants.test.mjs
    - scripts/lib/components.test.mjs
    - scripts/lib/render.test.mjs
    - scripts/lib/authoring.test.mjs
    - index.html

key-decisions:
  - "themeFile is the 4th expectedArtifacts argument and is read lazily inside the theme-preview render closure, so path-list-only callers stay unchanged."
  - "The CLI fixture trees that run generate now write a valid themes.json; every pinned count moved together in one commit."

patterns-established:
  - "A new root artifact is registered in both structures in the same change that regenerates its bytes."

requirements-completed: [THEME-11]

# Coverage metadata (#1602)
coverage:
  - id: D1
    description: "theme-preview.html is a registered artifact: generate writes it, --check covers 26 artifacts, deleting it is named missing and an unexpected root copy is named orphaned"
    requirement: THEME-11
    verification:
      - kind: integration
        ref: "node scripts/catalog.mjs generate --check"
        status: pass
      - kind: unit
        ref: "scripts/lib/artifacts.test.mjs#orphans are named from known locations only; scan is bounded (D-11, A2)"
        status: pass
      - kind: unit
        ref: "scripts/lib/artifacts.test.mjs#CLI generate twice is byte-identical and creates nothing else (D-14, D-16)"
        status: pass
    human_judgment: false
  - id: D2
    description: "The root hero nav links to theme-preview.html between Component index and Browse themes"
    requirement: THEME-11
    verification:
      - kind: unit
        ref: "scripts/lib/render.test.mjs#hero nav appends Component index then Theme preview then Browse themes after Seeds, with no counts (CATL-19)"
        status: pass
    human_judgment: false
  - id: D3
    description: "catalogue.json and components.json stay byte-identical while index.html and theme-preview.html are regenerated"
    requirement: THEME-11
    verification:
      - kind: integration
        ref: "git diff --exit-code -- catalogue.json components.json"
        status: pass
      - kind: unit
        ref: "scripts/lib/artifacts.test.mjs#cross-page invariant: all 24 pages bake their reachable set and both JSON envelopes equal the committed bytes"
        status: pass
    human_judgment: false

# Metrics
duration: 20min
completed: 2026-12-08
status: complete
---

# Phase 18 Plan 02 Summary

**theme-preview.html registered as the 26th artifact and published from the hero nav, with every pinned count moved to 26 artifacts / 24 pages and the full 340-test suite green**

## Performance

- **Duration:** ~20 min
- **Tasks:** 3
- **Files modified:** 10

## Accomplishments
- `expectedArtifacts(manifest, componentsIndex, readmes, themeFile)` returns the theme-preview entry after components.html; `ROOT_GENERATED_NAMES` now contains `theme-preview.html`, proven by the orphan-scan test.
- `catalog.mjs generate` loads themes.json once and passes it through; `generate --check` reports all 26 artifacts up to date.
- The hero nav gains `Theme preview` between `Component index` and `Browse themes`; index.html is regenerated in the same change.
- `catalogue.json` and `components.json` are byte-identical (git diff exits 0); `validate --strict` passes; `node --test` is 340 tests (339 pass, 1 host skip, 0 fail).
- `theme-preview.html` is 36,529 bytes with `GENERATED_MARK` inside the head prefix, so validate never treats it as a loose root mockup.

## Task Commits

1. **Task 1: Registry, CLI threading and repinned tests** - `b232e82` (feat)
2. **Task 2: Hero nav link** - `d0a7b51` (feat)
3. **Task 3a: Dogfood fixture fix** - `0918a09` (fix)
4. **Task 3b: Regenerated artifacts** - `3dc745e` (feat)

## Files Created/Modified
- `theme-preview.html` - the committed UI kit artifact (36,529 bytes).
- `index.html` - regenerated with the Theme preview hero link.
- `scripts/lib/artifacts.mjs` - 26th entry, root generated name, 4th parameter.
- `scripts/catalog.mjs` - loadThemes in the generate branch, USAGE updated.
- `scripts/lib/artifacts.test.mjs` - theme fixture, path lists, 24 pages, CLI listing, stale line, orphan proof.
- `scripts/lib/variants.test.mjs` - real themes loaded, 26-artifact path list.
- `scripts/lib/components.test.mjs` - registry seam path list and title.
- `scripts/lib/render.mjs` / `scripts/lib/render.test.mjs` - hero anchor and order pins.
- `scripts/lib/authoring.test.mjs` - dogfood tree gains a themes.json fixture.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] The authoring dogfood tree had no themes.json**
- **Found during:** Task 3 (full-suite gate)
- **Issue:** `catalog.mjs generate` now calls `loadThemes`, so the dogfood CLI test failed with ENOENT on its temp tree - a fixture the plan did not enumerate.
- **Fix:** wrote a valid one-theme themes.json into that tree before generate.
- **Files modified:** scripts/lib/authoring.test.mjs
- **Verification:** `node --test scripts/lib/authoring.test.mjs` green, then the full suite 340/340 (1 skip).
- **Committed in:** `0918a09`

**Total deviations:** 1 auto-fixed (blocking).
**Impact on plan:** The fix is a fixture-only consequence of the planned CLI change; no production scope changed.

## Issues Encountered
None beyond the blocking fixture above.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- The artifact is live at `theme-preview.html` and covered by the byte gate; Phase 19 can build the switcher on it.
- Visual backstops (360px overflow, 200% zoom) remain for Phase 20's browser UAT by design.

---
*Phase: 18-theme-preview-page-ui-kit*
*Completed: 2026-12-08*
