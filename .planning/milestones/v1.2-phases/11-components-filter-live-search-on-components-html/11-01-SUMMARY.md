---
phase: 11-components-filter-live-search-on-components-html
plan: 01
subsystem: ui
tags: [components, filter, progressive-enhancement, accessibility, generated-artifacts]

# Dependency graph
requires:
  - phase: 07-component-index
    provides: components.html/server-rendered row listing, COMPONENTS_CSS, the script-free pin retired here
  - phase: 10-root-discovery
    provides: the final index.html bytes the byte gate holds fixed
provides:
  - Row data-folder/data-status/data-search attributes on all 203 records
  - Sticky hidden-until-wired toolbar (search, theme/status facets, Clear, visible count, settled role=status region)
  - Hidden empty-filter region with constraint echo
  - One guarded inline classic filter script with [hidden] display guards
  - Successor invariant replacing the script-free pin
affects: [11-02 runtime UAT, v1.2 milestone close]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "One guarded IIFE: verify every node and row attribute before listeners, unveil last (fail-closed)"
    - "Two count nodes: synchronous visible count, 500ms-coalesced role=status announcement with dedupe"
    - "Section hiding branches on .rows existence so list-less sections never throw"
    - "Single recordsByFolder Map feeds both section rows and facet options/counts"

key-files:
  created: []
  modified:
    - scripts/lib/components.mjs
    - scripts/lib/components.test.mjs
    - components.html

key-decisions:
  - "data-search composite is identity (name-or-sourceId), key, existing raw ids, folder, theme title, status; description excluded (D-01)"
  - "Facet options derive from the same index at render time (no literal 18/203/11/182/10/0)"
  - "The only script is inline classic text/plain JS; no fetch, innerHTML, history/location writes"

patterns-established:
  - "P13 succession: retire the script-free pin and pin its successor (exactly one guarded script, full list intact) in the same test"

requirements-completed: [CATL-17]

# Metrics
duration: 18min
completed: 2026-12-06
---

# Phase 11 Plan 01: Components filter Summary

**203 server-rendered component rows gain structured search attributes plus one guarded inline filter script, sticky toolbar and empty state; components.html is the only regenerated artifact and the retired script-free pin is succeeded by its P13 invariant**

## Performance

- **Duration:** 18 min
- **Started:** 2026-12-06T19:57Z (after the phase plan commit at 03:57 local)
- **Completed:** 2026-12-06T20:15Z
- **Tasks:** 3
- **Files modified:** 3

## Accomplishments
- `renderRow` emits `data-folder`/`data-status`/`data-search` (attribute-safe via the shared `esc()`), with the structured haystack only.
- `renderComponentsHtml` renders a sticky toolbar (search, theme/status native selects, Clear, visible count, empty `role="status"` node), a hidden empty-filter region, and exactly one inline classic script for a non-empty corpus; the zero-corpus branch stays toolbar/script-free.
- `COMPONENTS_FILTER_JS` filters in place: token-AND substring search over folded text, exact facet equality, section auto-hide/restore (list-less sections included), synchronous count, settled 500 ms announcement with dedupe, focus rescue only, `/` and `Esc` shortcuts, both Clear buttons resetting and refocusing search.
- Successor invariant replaces the Phase 7 script-free pin: one script (no src/module), parseable, no fetch/innerHTML/history, full row list intact; the iframe/`on*=`/`javascript:` pins are kept.
- Byte gate proven: 24 artifacts byte-identical, components.html byte-stable across two generate runs.

## Task Commits

Each task was committed atomically:

1. **task 1: tracer (components.mjs)** - `5f9a98c` (feat)
2. **task 2: successor invariants (components.test.mjs)** - `cc189f8` (test)
3. **task 3: regenerate components.html + byte gate** - `c7396a2` (feat)
4. **UAT-driven fix (S9 layout)** - `9965a6e` (fix)

**Plan metadata:** pending (docs: complete plan)

## Files Created/Modified
- `scripts/lib/components.mjs` - row attributes, recordsByFolder map, facet options, toolbar/empty markup, CSS guards, `COMPONENTS_FILTER_JS`
- `scripts/lib/components.test.mjs` - P13 successor invariant, row/toolbar/facet/CSS/escaping pins, synthetic branch updates
- `components.html` - regenerated: 203 attributed rows, toolbar + empty region, one script block

## Byte-confinement proof (SHA-256, Get-FileHash)

Pre-regeneration hashes were captured for all 25 artifacts, then `node scripts/catalog.mjs generate` ran once. Only components.html differs:

| Artifact | SHA-256 | Result |
|----------|---------|--------|
| components.html (pre) | `683EAB7DDF0AFE27DE2D197807651D57656FF0A34E452907AA3C4A0095E976FB` | changed |
| components.html (post, run 1) | `FFA49506B115EE8BC8685032395A64AD130A997C31AEEEA3E3185F27F268BD75` | changed |
| components.html (post, run 2) | `FFA49506B115EE8BC8685032395A64AD130A997C31AEEEA3E3185F27F268BD75` | byte-stable |
| components.html (post UAT fix `9965a6e`) | `418CE0665E4A7919405692BA098DC15C791185C049DB4DB863CF73661D7AE4F8` | final |
| index.html | `A156D0337800D43200345A7AEAFA32409D22DECC1B522CF1B74F2F75559D51A8` | unchanged |
| catalogue.json | `B385E885D6FF6FE2F9A30C5EDA24234964521113B77D6AE7076C492FE069AE14` | unchanged |
| components.json | `21C105815C35862B85BAA79EF5F0F3C3A8C2A06F694488E2CC2C773E427CBB66` | unchanged |
| appliance_ui/variants.html | `DEF217DC588B6DEF85246FD8A7EEA04CAB86BA612D76E438F4AD4D679E1A43F5` | unchanged |
| blueprint_cad_ui/variants.html | `01A192903A7BF2A64544FFC87686828C3471091EE381DBF8D8B79AC6BA5122B4` | unchanged |
| cyberpunk_light_ui/variants.html | `3F84D42FC7D416ECED96A647C03BCD3815265EE155334EAA0567B0F7F5600150` | unchanged |
| cyberpunk_ui/variants.html | `0D1F5FEEAB5F683470B10DFB172BEF9576EAB07BB6DA3A26D142A8410FE26E3D` | unchanged |
| executive_briefing_ui/variants.html | `0479D0EC50FB2FAA50C7FAD22C0B1EE28D7819A51D55B653AD427702893279C8` | unchanged |
| financial_audit_ui/variants.html | `86F34A61B0AD3561B781A5CF014093368832DC9E42F2B18ADDD5A005C1C32596` | unchanged |
| first_order_ui/variants.html | `EAF2D033DE0EA74F17A40B314FA57994D8ADC55CE8859D091913C3C5FBD540F7` | unchanged |
| gundam_ui/variants.html | `DDC866F7CA62DCB127EB58ADE9E9F77C90F8FE105CCA10F1057CC3252F5926E2` | unchanged |
| harry_potter_moodboard_ui/variants.html | `119066C43A9C20F97365A0A8E1754EA4FE48E9B574E709C1C6D074175686E951` | unchanged |
| imperial_ui/variants.html | `4068EFF511D3F83A69222D6A8159C548C4C1E0276B57E09EAD9140B4114B79AD` | unchanged |
| irix_ui/variants.html | `DDB1BB75FBCF5E57B3E71DADD4D0269E2BEEDABE9873D021907AD5FAEF6F6B8A` | unchanged |
| metro_ui/variants.html | `F430CF8E7C74C0D6959EB02CF734F00E22C11D520924C0206B937B53A35BB401` | unchanged |
| plc_hmi_ui/variants.html | `005F5E7D7BB49EA26836C949AB41EE08ADF44E6EB0D73628CD055CA41316D3DA` | unchanged |
| rackmount_ui/variants.html | `995628515B1549080A5F211E03A413738C51BC5ABCDB39E2A9B6154A8A2885E8` | unchanged |
| shoes_ui/variants.html | `02579D2DDFEBAA1F6C39CF103A7A117CBEFB17E4EC3A9B26C996224FD7C26B0E` | unchanged |
| stratcom_ui/variants.html | `BFF3687D63E41B56D1A1A45EFB8C90A853A486EA8563E7D826D0678A8BCFF5A2` | unchanged |
| tape_deck_ui/variants.html | `F55D6AD073151561F3D7443AAA04DFEE32E3115946FA5ED88E48129BB0C6FF38` | unchanged |
| teenage_engineering_ui/variants.html | `C1A9210F060DE21CC4171195F765D22670D12806EB3DB3731556757DC2324285` | unchanged |
| telemetry_rack_ui/variants.html | `11DF9337BCF004DE2D1C617ED8A3E01DA5D83494B108579D953ECC0664599818` | unchanged |
| wipeout_ui/variants.html | `5F3761CCEEFEBC25837E48B2D288CD4DAE11ACF87DC55708F50A2EDA1F1E46B6` | unchanged |
| yumeroom_ui/variants.html | `286BDD8DA0D08CAB6738BA4FA7DABA62B9E2165214EE0D8C19CB7704E3FA124C` | unchanged |

The 21 variants pages stay script-free because their bytes did not change.

## Confined-hunk diff review

`git diff -U0 components.html` = 207 hunks: 203 one-line replacements of `      <li class="row">` with the attributed row tag, 2 CSS insertion hunks inside the `<style>` block (plus the 640px count rule), 1 insertion immediately after `</header>` (toolbar + empty region), and 1 tail insertion (`<script>…</script>`). A classifier script asserted 203 row replacements and 0 violations; no other region changed.

## Decisions Made
- Followed the plan and the locked 11-CONTEXT D-01..D-05 plus 11-UI-SPEC copy/token locks.
- The section loop now consumes the same `recordsByFolder` Map as the facet options, so labels and rows cannot disagree.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Empty-branch assertion narrowed from a class name to the element id**
- **Found during:** task 2 (successor invariants)
- **Issue:** The plan said the zero-corpus render must not include `'filter-bar'`, but the shared `COMPONENTS_CSS` (always emitted) contains `.filter-bar` selectors, so that assertion fails by construction.
- **Fix:** Assert the toolbar markup is absent instead: `id="filter-bar"`, `id="filter-empty"`, `id="component-search"` (plus the existing no-`<script>` assertion).
- **Files modified:** scripts/lib/components.test.mjs
- **Verification:** node --test scripts/lib/components.test.mjs → 30/30 pass.
- **Committed in:** `cc189f8`

**Total deviations:** 1 auto-fixed (Rule 1). **Impact:** none on the plan's intent (progressive-enhancement markup absence is still pinned).

**2. [Rule 1 - Bug] Narrow-width toolbar overflow and count placement (found by the 11-02 runtime UAT)**
- **Found during:** 11-02 S9, after the plan was first closed
- **Issue:** `.filter-field` lacked `min-width:0`, so the wide native theme select could not shrink and the page overflowed horizontally at ≤480px (+46px @480, +151 @375, +206 @320); `.filter-count{margin-left:0}` alone left the count sharing the status line at 640/560 where the UI-SPEC expects its own line at inline-start.
- **Fix:** `.filter-field{…;min-width:0}` and `.filter-count{margin-left:0;flex-basis:100%}` inside the existing 640px media query, with two CSS guard pins in the test.
- **Files modified:** scripts/lib/components.mjs, scripts/lib/components.test.mjs, components.html
- **Verification:** 30/30 components tests, 155-test suite green, `generate --check` + `validate --strict` clean, S9 and the long-text backstop re-run green at 1280/640/560/480/375/320, all other 24 artifacts byte-identical.
- **Committed in:** `9965a6e`

**Total deviations:** 2 auto-fixed (2 Rule 1). **Impact:** both necessary for UI-SPEC conformance; no scope creep.

## Issues Encountered
None.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Ready for 11-02: the regenerated page is served over 127.0.0.1 for the runtime UAT checkpoint.
- Gates at close of this plan: `generate --check` clean (25 artifacts), `validate --strict` 0 errors/0 warnings, full suite 155 tests (154 pass, 1 skipped), components.test.mjs 30/30.

---
*Phase: 11-components-filter-live-search-on-components-html*
*Completed: 2026-12-06*
