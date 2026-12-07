---
phase: 14-baked-integration-across-23-pages
plan: 02
subsystem: ui
tags: [components, template-store, reader, successor-invariants, script-pair]

# Dependency graph
requires:
  - phase: 14-baked-integration-across-23-pages
    provides: corpus helpers and expectedArtifacts threading from 14-01
provides:
  - components.html with 21 manifest-ordered README templates, 214 data-readme anchors, reader+filter script pair
  - successor components contract (two scripts, template/anchor equality, scoped counts, hostile fragment)
affects: [14-03, 15-deep-link-routing-history]

actuals:
  tokens: 31000
  tasks: 2
  commits: 2

tech-stack:
  added: []
  patterns: [baked-set-threaded-into-row-renderer, two-IIFE-page, count-scoping-at-template-store]

key-files:
  created: []
  modified:
    - scripts/lib/components.mjs
    - scripts/lib/components.test.mjs
    - components.html

key-decisions:
  - "The 21-key reachable set is the READ-01-correct reading of BAKE-01's '18 record-bearing theme READMEs': the 3 zero-record live themes still emit a header README link, so baking only 18 would leave dead drawer links. The 18 are asserted as a subset."
  - "The baked Set is computed once before the listing and passed into renderRow, so anchors and templates cannot drift."
  - "The reader script is emitted before the filter script; the filter logic is byte-identical and the two IIFEs share no ids or state."

patterns-established:
  - "Two-IIFE page: reader first (Esc guard registers first), page script second, each attribute-less and inline."
  - "Every template/anchor pair derives from one Set, pinned by set equality."

requirements-completed: [READ-01, BAKE-01]

coverage:
  - id: D1
    description: "components.html bakes exactly the 21 linked theme READMEs in manifest order and enhances all 214 README anchors without changing hrefs"
    requirement: READ-01
    verification:
      - kind: unit
        ref: "scripts/lib/components.test.mjs#renderer contract on the real index: structure, badges, links, CSS locks (D-07, P13 successor)"
        status: pass
      - kind: integration
        ref: "node scripts/catalog.mjs generate --check (25/25)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Reader + filter script pair with distinct roles and no shared state, empty branch still script-free"
    requirement: BAKE-02
    verification:
      - kind: unit
        ref: "scripts/lib/components.test.mjs#renderer synthetic branches: whole-page empty, single row, html-only identity, singular labels"
        status: pass
      - kind: unit
        ref: "node --test scripts/lib/ (272 tests: 271 pass, 1 host skip)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Hostile README cannot break out of its template; template hrefs stay in the renderer allowlist"
    verification:
      - kind: unit
        ref: "scripts/lib/components.test.mjs#renderer synthetic branches: whole-page empty, single row, html-only identity, singular labels (hostile </template><script> fixture)"
        status: pass
    human_judgment: false

duration: 10min
completed: 2026-12-07
status: complete
---

# Phase 14 Plan 02: Components Summary

**components.html now bakes all 21 theme READMEs it links, every one of its 214 README anchors opens the shared drawer in place, and the untouched filter script runs beside the reader as a second independent IIFE.**

## Performance

- **Duration:** ~10 min
- **Started:** 2026-12-07T15:35:00+08:00
- **Completed:** 2026-12-07T15:45:00+08:00
- **Tasks:** 2
- **Files modified:** 3

## Accomplishments

- `renderComponentsHtml(index, readmes = {})` computes the baked key list once from `coverage.themes` filtered by `readmePresent` (manifest order), renders `readmeTemplateEntries` with `linkBase=<folder>` and `data-readme-raw=<folder>/README.md`, and threads the resulting Set into `renderRow`.
- 21 `<template data-readme>` entries, 214 `data-readme` anchors, and exact anchor/template set equality on the real page.
- Exactly two classic inline scripts: the composed reader first (`inlineScript(READER_CORE_JS, README_ROUTE_JS)`), then the byte-identical filter. The zero-component branch still emits neither.
- The one-script pin was succeeded by a two-script contract; h1/badge/id/href counts are scoped to the chrome slice at the first template.

## The reconciled reachable set

| Bucket | Count | Folders |
|---|---|---|
| Record-bearing | 18 | every live theme with at least one component record |
| Header-only (zero records, README still linked) | 3 | `harry_potter_moodboard_ui`, `metro_ui`, `shoes_ui` |
| Baked total | 21 | all live themes; the seed has no README and never bakes |

## Script-pair contract

1. `<script>` reader: classic, inline, no `src`, no `type`, equal to `inlineScript(READER_CORE_JS, README_ROUTE_JS)`; writes no history.
2. `<script>` filter: classic, inline, byte-identical `COMPONENTS_FILTER_JS`; the two IIFEs share no ids, globals or event state.

## Task Commits

1. **Task 1: tracer - bake 21 component READMEs, wire anchors and compose the reader+filter scripts** - `79cfe59` (feat)
2. **Task 2: successor invariants - components script pair, template set and scoped counts** - `04fa17b` (test)

**Plan metadata:** this SUMMARY commit (docs)

## Successor test map (old pin -> new pin)

| Retired pin | Successor |
|---|---|
| exactly one `<script>` | exactly two classic inline scripts, reader then filter; each body pinned by content and parseability |
| badge counts over the whole document | same counts scoped to the chrome slice before the template store |
| 10 filter id counts over the whole document | same, plus the 5 reader ids once each in the shell |
| repo-relative href loop over the whole document | same over chrome; the template slice separately asserts every href is relative, `#readme/` or http(s)/mailto, and no `javascript:` href exists |
| empty branch: no script | plus no `<template data-readme` (no dead drawer markup) |
| synthetic render without a corpus | with a corpus: one template + two scripts; hostile `</template><script>` stays inert; deterministic and `linkBase=<folder>` |

## Measurements (D-08 evidence)

- `components.html`: **529,486 B** (baseline 201,793 B; delta +327,693 B) for a **235,806 B** README corpus.
- Per-README raw sizes (bytes): `README.md` 11,550; `references/INDEX.md` 2,545; themes 221,711 total - cyberpunk_ui 10,614, first_order_ui 16,082, gundam_ui 7,460, harry_potter_moodboard_ui 7,600, metro_ui 7,424, shoes_ui 7,933, teenage_engineering_ui 9,908, yumeroom_ui 11,005, tape_deck_ui 10,975, blueprint_cad_ui 11,089, financial_audit_ui 12,080, appliance_ui 12,164, executive_briefing_ui 11,353, imperial_ui 11,713, telemetry_rack_ui 11,029, irix_ui 11,242, plc_hmi_ui 11,229, stratcom_ui 10,674, rackmount_ui 9,264, wipeout_ui 12,043, cyberpunk_light_ui 8,830.
- No cap is imposed; `generate --check` pins these exact bytes.

## Decisions Made

- Bake 21, not 18 (README-01 requires every linked README to open; the 18 are pinned as a subset).
- Marks: attributes are additive on both theme and record source links - no href or aria-label text changes.
- Reader before filter: behaviour-neutral here, identical rule everywhere.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None. (`components.json` stayed byte-identical; only `components.html` and its renderer/tests changed.)

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- 14-03 can wire the root page with the same helpers; all three surfaces now share one reader implementation.
- Suite 272 tests (271 pass, 1 host skip); `generate --check` 25/25; `validate --strict` clean.

---
*Phase: 14-baked-integration-across-23-pages*
*Completed: 2026-12-07*
