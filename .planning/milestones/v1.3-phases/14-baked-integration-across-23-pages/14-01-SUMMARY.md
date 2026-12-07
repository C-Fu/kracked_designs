---
phase: 14-baked-integration-across-23-pages
plan: 01
subsystem: ui
tags: [variants, template-store, reader, corpus-threading, successor-invariants]

# Dependency graph
requires:
  - phase: 12-markdown-renderer-rule-map
    provides: escaped markdown fragments with per-README heading ids
  - phase: 13-reader-drawer-component
    provides: READER_CSS, drawer shell, template store, composed reader scripts
provides:
  - loadReadmeCorpus/readmeTitle/readmeTemplateEntries/readmeAnchorAttrs in scripts/lib/reader.mjs
  - expectedArtifacts(manifest, componentsIndex, readmes) threading
  - 21 regenerated variants pages with one baked README, one reader script and data-readme anchors
affects: [14-02, 14-03, 15-deep-link-routing-history]

actuals:
  tokens: 39000
  tasks: 2
  commits: 2

tech-stack:
  added: []
  patterns: [corpus-once-in-CLI, reachable-set-from-emitted-anchors, scoped-count-successors]

key-files:
  created: []
  modified:
    - scripts/lib/reader.mjs
    - scripts/lib/artifacts.mjs
    - scripts/catalog.mjs
    - scripts/lib/variants.mjs
    - scripts/lib/reader.test.mjs
    - scripts/lib/variants.test.mjs
    - scripts/lib/artifacts.test.mjs
    - 21 theme variants.html pages

key-decisions:
  - "The README corpus is loaded once in the CLI (loadReadmeCorpus, reusing loadComponentCorpus theme texts) and threaded through expectedArtifacts exactly like componentsIndex; renderers stay pure."
  - "Template keys come from the page's explicit key array (never object iteration); variants derives [folder] and its baked Set once, then uses it for both anchors and the store."
  - "Reader markup (store, shell, script) is gated on a non-empty baked set so a page with no README keeps a strict no-script assertion."
  - "The reader script is emitted first everywhere so its document-level Esc guard registers before any page keydown handler."

patterns-established:
  - "Reachable set derived from emitted anchors: one baked Set drives both data-readme attributes and the template store."
  - "Successor pins: retired script/no-script assertions are replaced by stricter contracts, and whole-document counts are scoped to the chrome slice before the template store."

requirements-completed: [READ-01, BAKE-01]

coverage:
  - id: D1
    description: "Reader corpus helpers (loader, title, ordered template entries, gated anchor attributes) exported from reader.mjs"
    requirement: BAKE-01
    verification:
      - kind: unit
        ref: "scripts/lib/reader.test.mjs#loadReadmeCorpus: every non-seed slot, normalised text, null on a read error, seed excluded"
        status: pass
      - kind: unit
        ref: "scripts/lib/reader.test.mjs#readmeTemplateEntries: array order, missing dropped, per-key link base and raw applied"
        status: pass
      - kind: unit
        ref: "scripts/lib/reader.test.mjs#readmeAnchorAttrs: gated on the baked set, escaped, section only when non-empty"
        status: pass
    human_judgment: false
  - id: D2
    description: "Corpus threading CLI -> artifact map -> page renderers with JSON envelopes byte-identical"
    requirement: BAKE-01
    verification:
      - kind: unit
        ref: "scripts/lib/artifacts.test.mjs#the readme corpus reaches the variants render closure and leaves both JSON envelopes deep-equal (D-07)"
        status: pass
      - kind: integration
        ref: "node scripts/catalog.mjs generate --check (25/25) + git diff --exit-code -- catalogue.json components.json"
        status: pass
    human_judgment: false
  - id: D3
    description: "Variants page bakes its theme README, emits one composed reader script, and every README anchor opens the drawer with its raw href kept"
    requirement: READ-01
    verification:
      - kind: unit
        ref: "scripts/lib/variants.test.mjs#real variants page: one manifest-ordered template, anchor/template set equality, scoped chrome counts (D-03, D-04, D-07)"
        status: pass
      - kind: unit
        ref: "scripts/lib/variants.test.mjs#rendered output has exactly one composed reader script and no iframe, handlers or javascript: in chrome (CATL-10, D-05, D-07)"
        status: pass
      - kind: unit
        ref: "scripts/lib/variants.test.mjs#variants determinism and escape: stable bytes, order-independent corpus, no template breakout (D-04)"
        status: pass
    human_judgment: false
  - id: D4
    description: "Every retired variants pin succeeded, suite never below the 262-test baseline"
    verification:
      - kind: unit
        ref: "node --test scripts/lib/ (272 tests: 271 pass, 1 host skip)"
        status: pass
    human_judgment: false

duration: 12min
completed: 2026-12-07
status: complete
---

# Phase 14 Plan 01: Reader plumbing + variants Summary

**README corpus threaded from the CLI through the artifact map, with one inert README template, a shared reader script and data-readme anchors on every variants page.**

## Performance

- **Duration:** ~12 min
- **Started:** 2026-12-07T15:21:29+08:00
- **Completed:** 2026-12-07T15:33:05+08:00
- **Tasks:** 2
- **Files modified:** 7 source/test files + 21 regenerated variants pages

## Accomplishments

- `reader.mjs` gained four exports without touching any Phase 13 export: `loadReadmeCorpus` (one normalised corpus map, seed excluded, read errors as `null`), `readmeTitle`, `readmeTemplateEntries` (array-ordered, renders with the page's link base) and `readmeAnchorAttrs` (escaped, gated on the baked Set).
- `expectedArtifacts(manifest, componentsIndex, readmes = {})` captures the corpus in all three page closures only; `catalog.mjs` loads it once after `buildComponentIndex` and reuses the theme texts already read by `loadComponentCorpus`.
- All 21 `variants.html` pages now emit `READER_CSS`, one `<template data-readme="<folder>" data-readme-raw="README.md">`, the drawer shell and exactly one composed reader script, and every header/row README link carries `data-readme` while keeping `href="README.md"`.
- The variants no-script pin became a one-composed-reader-script contract; whole-document counts are scoped at the first template; the artifact-map corpus threading is pinned with JSON deep-equality.

## Task Commits

Each task was committed atomically:

1. **Task 1: tracer - readme corpus through the CLI/artifact map and the variants page end to end** - `818bbe9` (feat)
2. **Task 2: successor invariants - variants page contract and artifact-map threading** - `279b3b3` (test)

**Plan metadata:** this SUMMARY commit (docs)

## Files Created/Modified

- `scripts/lib/reader.mjs` - corpus loader + title/template/anchor helpers (Phase 13 exports untouched)
- `scripts/lib/artifacts.mjs` - third `readmes` input threaded into the three page render closures
- `scripts/catalog.mjs` - loads the corpus once and passes it to `expectedArtifacts`
- `scripts/lib/variants.mjs` - template store, reader shell/CSS/script, `data-readme` anchors
- `scripts/lib/reader.test.mjs` - loader/helper pins + no-mutation determinism
- `scripts/lib/variants.test.mjs` - successor script contract, template/anchor equality, link base, determinism, escape
- `scripts/lib/artifacts.test.mjs` - corpus reaches variants while JSON envelopes stay deep-equal
- `*/variants.html` (21) - regenerated

## Successor test map (old pin -> new pin)

| Retired pin | Successor |
|---|---|
| variants: no `<script>` at all | exactly one classic inline script, equal to `inlineScript(READER_CORE_JS, README_ROUTE_JS)`; no `src`, no `type="module"`, no filter ids; both parts parse |
| variants: no iframe / `on*` / `javascript:` / external href over the whole document | same assertions scoped to the chrome slice before the template store (README content legitimately carries external links and raw text) |
| template store: escaping/order only | plus corpus loader slot rules, h1 title extraction, missing/empty README drop, per-key link base/raw, hostile title, anchor gating/escaping, input immutability |
| expected set: paths and string renders | plus the readme corpus reaches `demo_ui/variants.html` while `catalogue.json`/`components.json` renders stay deep-equal |

## Measurements (D-08 evidence, first surface)

- `gundam_ui/variants.html`: **28,711 B** (baseline 5,083 B; delta +23,628 B) for a **7,460 B** raw README.
- `wipeout_ui/variants.html` (largest variants page): **35,584 B** for a 12,043 B raw README.
- `index.html` 96,721 B and `components.html` 201,793 B are byte-unchanged by this plan.
- No cap is imposed: `generate --check` pins the exact bytes from here on.

## Decisions Made

- Baked READMEs render with `linkBase: ''` on variants (the page lives inside its own folder); the same README renders with `linkBase: <folder>` on root/components.
- The reader script goes before the page script (kept identical across pages though variants has no page script).
- No README on disk means no template, no drawer markup and no script - the plain `href="README.md"` anchor remains the fallback.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- 14-02 can call `renderComponentsHtml(index, readmes)` and reuse the same helpers; the artifact-map seam is already wired.
- Suite at 272 tests (271 pass, 1 host skip); `generate --check` 25/25; `validate --strict` clean; JSON envelopes byte-identical.

---
*Phase: 14-baked-integration-across-23-pages*
*Completed: 2026-12-07*
