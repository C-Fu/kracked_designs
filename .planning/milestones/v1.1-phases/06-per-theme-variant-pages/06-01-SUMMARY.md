---
phase: 06-per-theme-variant-pages
plan: 01
subsystem: catalogue-generation
tags: [variants.html, artifact-registry, CATL-10, CATL-15]
requires:
  - phase: 05-artifact-registry-public-catalogue-data
    provides: Manifest-expanded artifact registry and themePage contract
provides:
  - 21 committed per-theme variants.html listings (seed excluded, single-page themes included)
  - Root CATL-15 badge anchors on the three multi-page themes
affects: [phase-07-component-index]
tech-stack:
  added: []
  patterns:
    - Pure manifest-to-string variants renderer consumed through the Phase 5 artifact map
    - One shared inline VARIANTS_CSS string inlined per generated page
key-files:
  created:
    - scripts/lib/variants.mjs
    - appliance_ui/variants.html
    - blueprint_cad_ui/variants.html
    - cyberpunk_light_ui/variants.html
    - cyberpunk_ui/variants.html
    - executive_briefing_ui/variants.html
    - financial_audit_ui/variants.html
    - first_order_ui/variants.html
    - gundam_ui/variants.html
    - harry_potter_moodboard_ui/variants.html
    - imperial_ui/variants.html
    - irix_ui/variants.html
    - metro_ui/variants.html
    - plc_hmi_ui/variants.html
    - rackmount_ui/variants.html
    - shoes_ui/variants.html
    - stratcom_ui/variants.html
    - tape_deck_ui/variants.html
    - teenage_engineering_ui/variants.html
    - telemetry_rack_ui/variants.html
    - wipeout_ui/variants.html
    - yumeroom_ui/variants.html
  modified:
    - scripts/lib/render.mjs
    - scripts/lib/artifacts.mjs
    - scripts/lib/artifacts.test.mjs
    - scripts/catalog.mjs
    - index.html
key-decisions:
  - "Live-set predicate: status !== 'seed' && pages.length > 0, sorted by manifest order (21 today; seed contributes no artifact)"
  - "Root badge anchor reuses the existing .variants rule with no root CSS change, so index.html diffs in exactly the three badge lines"
requirements-completed: []
duration: same-session
completed: 2026-12-07
coverage:
  - id: D1
    description: "21 live variants.html generated through the artifact map; seed abstract_brutalist_ui has none; single-page themes get the full normal page"
    verification:
      - kind: tests
        ref: "node scripts/catalog.mjs generate (23 wrote lines) then generate --check exit 0 naming 23 artifacts up to date"
        status: pass
      - kind: tests
        ref: "(Get-ChildItem *_ui/variants.html).Count = 21; Test-Path abstract_brutalist_ui/variants.html = False"
        status: pass
    human_judgment: false
  - id: D2
    description: "CATL-15 badge anchors only on first_order_ui, yumeroom_ui, wipeout_ui; catalogue.json bytes unchanged (SHA-256 E5C1B24B6885512CB2974A789CFFACD98B22C61F8807B43A0026A52A69885B13)"
    verification:
      - kind: tests
        ref: "git diff index.html shows exactly the three badge lines; git diff catalogue.json empty; Get-FileHash index.html = 7235F91757BEDE45B379499151F7FD1357CCC48E0B1DC178DCFACAB094AB70BA"
        status: pass
      - kind: tests
        ref: "node scripts/catalog.mjs validate --strict exit 0 (0 errors, 0 warnings); six-file suite 78 pass, 0 fail"
        status: pass
    human_judgment: false
---

# Phase 6 Plan 01: Per-Theme Variant Pages Tracer Summary

**21 script-free per-theme `variants.html` listings generated through the Phase 5 artifact map, plus CATL-15 root badge anchors on exactly the three multi-page themes, with `catalogue.json` byte-identical**

## Performance

- **Started:** 2026-12-07
- **Completed:** 2026-12-07
- **Tasks:** 3 (renderer+registry, badge+first generate, artifacts test updates)
- **Files modified:** 26 tracked paths (1 new module, 21 generated pages, render/artifacts/catalog/report prose, regenerated root `index.html`, one updated test file)

## Accomplishments

- `scripts/lib/variants.mjs`: pure `renderVariantsPage(manifest, entry)` + shared `VARIANTS_CSS` (root tokens verbatim, sizes 32/16/14/12, weights 400/600, spacing multiples of 4, `--accent` only in the Default badge rule, `--accent-2` only for links/focus). Header carries title/subtitle/prompt-once/density/back/README; rows are default-first via `orderedPages`, with Default badge, entry palette swatches, static tag spans, and Preview (`../index.html#/<folder>/<page>`)/Open/README in order. Every interpolation passes `esc()` (now exported additively from `render.mjs`).
- `scripts/lib/artifacts.mjs`: `expectedArtifacts` now returns the two roots then one `<folder>/variants.html` per non-seed theme with pages, in manifest order. Check/write/scan machinery unchanged.
- `scripts/lib/render.mjs`: multi-page badge becomes `<a class="variants" href="<folder>/variants.html">N pages</a>` inside `.card-meta` (outside `.card-main`); no root CSS change.
- One `generate` wrote `index.html`, `catalogue.json`, and 21 variants pages. Spot-reads of `wipeout_ui/variants.html` (3 rows, default first, exact Preview grammar) and `gundam_ui/variants.html` (single full page) confirmed the shape. No mockup HTML modified.
- `artifacts.test.mjs`: only the expected-set and CLI generate-twice tests updated (expanded paths, seed-contributes-nothing, `demo_ui/variants.html` created byte-identical across runs).

## Files Created/Modified

- `scripts/lib/variants.mjs` — New pure variants renderer + shared CSS string.
- `scripts/lib/artifacts.mjs` — Registry expansion to 23 artifacts.
- `scripts/lib/render.mjs` — Additive `esc` export; CATL-15 badge anchor.
- `scripts/catalog.mjs` — USAGE/header prose only.
- `index.html` — Regenerated; diff limited to the three badge lines. New SHA-256 `7235F91757BEDE45B379499151F7FD1357CCC48E0B1DC178DCFACAB094AB70BA`.
- `*/variants.html` (21) — Generated siblings, written only by `generate`.
- `scripts/lib/artifacts.test.mjs` — Two assertions updated to the expanded expected set.

## Decisions Made

- Omitted the optional meta description element from the template head (plan allowed "only if included"); keeps the generated document free of any element-name substring outside actual markup structure.
- No `a.variants` affordance rule added to root CSS, holding the "exactly three badge lines" diff in `index.html`; the browser-default underline on the dim-styled anchor still reads as a link.

## Deviations from Plan

None material - plan executed as written (optional description meta omitted per above).

## Issues Encountered

None. Pre-change hashes matched the plan exactly (`index.html` BB113874…97029, `catalogue.json` E5C1B24B…85B13); post-generate `catalogue.json` hash unchanged and its git diff empty.

## User Setup Required

None.

## Next Phase Readiness

- Ready for 06-02 (Wave 2): dedicated `variants.test.mjs` pins links, ordering, CSS locks, badge rule, escaping, and empty branches, then the final phase gate including the long-text visual backstop.
- Outstanding: CATL-10 / CATL-15 stay open until 06-02 completes (shared requirement IDs across both plans).

---
*Phase: 06-per-theme-variant-pages*
*Completed: 2026-12-07*

## Self-Check: PASSED
