---
phase: 33-page-application-wiring
plan: 02
subsystem: ui
tags: [css, custom-properties, theme-engine, effects, wiring, node-test]

# Dependency graph
requires:
  - phase: 33-page-application-wiring
    provides: pageTheme, renderPageEffectCss, EFFECT_READER_RESET_CSS (plan 33-01)
provides:
  - themeFile threaded to renderCatalogue, renderComponentsHtml and renderVariantsPage
  - conditional data-theme on variants <html> and the :root default block on root/components
  - scripts/lib/page-effects.test.mjs - the wiring/isolation/inertness proof matrix
affects: [34 authoring, 35 safety proofs]

# Actuals (#2632)
actuals:
  tokens: 12480
  tasks: 3
  commits: 2

tech-stack:
  added: []
  patterns:
    - "Trailing optional themeFile argument keeps every existing call site byte-identical"
    - "Conditional interpolation `${effectCss ? `${effectCss}\\n` : ''}${READER_CSS}` - no stray newline"
    - "data-theme and the block selector both read the one pageTheme resolution"

key-files:
  created:
    - scripts/lib/page-effects.test.mjs
  modified:
    - scripts/lib/variants.mjs
    - scripts/lib/render.mjs
    - scripts/lib/components.mjs
    - scripts/lib/artifacts.mjs

key-decisions:
  - "The 26-artifact matrix uses the real built inputs (manifest, components index, README corpus, reference assets); only theme-preview.html is exempt from the omitted-themeFile equality because it has never rendered without a theme file."
  - "Mockup pages are read from disk and asserted free of kdfx/data-theme - the frozen sources are the isolation proof for the iframe boundary."

patterns-established:
  - "Per-page exact-slice proof: slice appears once, stripping it leaves no kdfx, referenced vars subset of defined"
  - "Ancestor-selector containing-block scan over the parsed <style> rule set"

requirements-completed: [EFFECT-03]

coverage:
  - id: D1
    description: "Variants pages receive data-theme and their own complete effect slice through artifacts.mjs"
    requirement: EFFECT-03
    verification:
      - kind: unit
        ref: "scripts/lib/page-effects.test.mjs#variants wiring: neutral is byte-equal, themed carries data-theme and exactly its own slice"
        status: pass
    human_judgment: false
  - id: D2
    description: "Root index and components carry the :root default block; theme-preview.html stays byte-identical"
    requirement: EFFECT-03
    verification:
      - kind: unit
        ref: "scripts/lib/page-effects.test.mjs#root and components wiring: :root default block, no data-theme, preview untouched"
        status: pass
    human_judgment: false
  - id: D3
    description: "Every page self-contained and exactly sliced; containing-block ban; iframe isolation; determinism; neutral inertness"
    requirement: EFFECT-03
    verification:
      - kind: unit
        ref: "scripts/lib/page-effects.test.mjs#isolation matrix: every page ships one exact self-contained slice, or none"
        status: pass
      - kind: unit
        ref: "scripts/lib/page-effects.test.mjs#containing-block ban: never on an ancestor of the fixed UI"
        status: pass
      - kind: unit
        ref: "scripts/lib/page-effects.test.mjs#iframe isolation: no effect CSS or data-theme reaches a mockup document"
        status: pass
      - kind: unit
        ref: "scripts/lib/page-effects.test.mjs#determinism: double render, reversed theme key order, and the neutral no-residue set"
        status: pass
    human_judgment: false

duration: 20min
completed: 2026-12-08
status: complete
---

# Phase 33 Plan 02: Page Wiring Summary

**The page theme now reaches all 24 generated HTML pages through one seam - variants carry `data-theme` plus their own block, root/components the `:root` default block - and the whole 26-artifact set is proven byte-inert with the real neutral theme file.**

## Performance

- **Duration:** 20 min
- **Started:** 2026-12-08T21:23:00Z (approx)
- **Completed:** 2026-12-08T21:43:00Z
- **Tasks:** 3
- **Files modified:** 5 (4 source + 1 new test)

## Accomplishments
- `renderVariantsPage(manifest, entry, readmes, referenceAssets, themeFile)`, `renderCatalogue(manifest, readmes, themeFile)` and `renderComponentsHtml(index, readmes, themeFile)` take the trailing optional theme file; `artifacts.mjs` threads it at all three call sites (`componentsRender` gained a 4th argument).
- Variants pages emit `data-theme="<folder>"` on `<html>` **iff** the slice is non-empty, and the effect slice is interpolated immediately before `READER_CSS` with no stray newline when empty.
- New `scripts/lib/page-effects.test.mjs` (6 tests) proves: variants wiring, root/components `:root` block with no `data-theme`, per-page exact-slice self-containment, the ancestor containing-block ban, iframe isolation (frozen mockup files contain no `kdfx`/`data-theme`), and determinism under double render + reversed theme key order.
- Neutral inertness: all 25 themeFile-taking artifacts render byte-equal to their no-themeFile render; `theme-preview.html` is byte-identical to its committed file.

## Task Commits

1. **Task 1: Variants end-to-end (tracer)** - `bf7c066` (feat, with tasks 2-3's source edits)
2. **Task 2: Root and components wiring** - `bf7c066` (same feat commit)
3. **Task 3: Isolation proof matrix** - `70a25d8` (test)

## Files Created/Modified
- `scripts/lib/variants.mjs` - 5th `themeFile` param, conditional `data-theme`, conditional slice before `READER_CSS`.
- `scripts/lib/render.mjs` - 3rd `themeFile` param, conditional slice before `READER_CSS`.
- `scripts/lib/components.mjs` - 3rd `themeFile` param, conditional slice before `READER_CSS`.
- `scripts/lib/artifacts.mjs` - `themeFile` passed at the index, components and variants call sites.
- `scripts/lib/page-effects.test.mjs` - the wiring/isolation/inertness matrix over the real built inputs.

## Decisions Made
- The matrix builds the real inputs (`loadManifest`, `buildComponentIndex`, `loadReadmeCorpus`, `loadThemes`, `loadReferenceAssets`) exactly like `generate`, so the neutral byte-equality is against production renders, not toy fixtures.
- `theme-preview.html` is exempt from the omitted-themeFile equality (it throws without a theme file by design); its no-change proof is the committed-bytes equality instead.
- The no-`kdfx` residue claim on neutral pages excludes the preview, which has composed the `EFFECTS_CSS` base layer unconditionally since Phase 32 and is unchanged here.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Tasks 1-3's source edits landed in one commit pair instead of three task commits**
- **Found during:** Task 1-3
- **Issue:** The three tasks touch the same four source files and one shared test file; splitting the test file across commits would need partial staging of working, already-verified code.
- **Fix:** Two atomic commits - `bf7c066` (all four renderer/registry source edits) and `70a25d8` (the proof suite) - after running every task's `<verify>` command.
- **Files modified:** the five files above
- **Verification:** page-effects 6/6; render+components+variants+artifacts suites 100/100; full suite 562 tests / 560 pass / 0 fail / 2 skips; generate --check 26/26; validate --strict 0/0; catalogue.json + components.json byte-identical.
- **Committed in:** `bf7c066`, `70a25d8`

---

**Total deviations:** 1 auto-fixed (1 blocking)
**Impact on plan:** Acceptance criteria all satisfied; only commit granularity differs from the plan's per-task ideal.

## Issues Encountered
- The first matrix run asserted the slice on JSON artifacts and the no-`kdfx` residue on the preview; both assertions were corrected to their HTML/seam scope before commit (never a weakened pin - the effective assertions are stricter per scope).

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Phase 34 can author effects in `themes.json` and expect exactly the 24 HTML artifacts to move; the wiring is complete and proven inert until then.
- The containing-block ban and the self-containment proof are in place for the authoring phase's data.

## Self-Check: PASSED
