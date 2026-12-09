---
phase: 32-effect-declarations-base-layer-preview-surfaces
plan: "02"
subsystem: ui
tags: [theme-preview, effects, css, baked-data, router, baseline-re-record, node-test]

# Dependency graph
requires:
  - phase: 32-effect-declarations-base-layer-preview-surfaces
    provides: EFFECTS_CSS, renderEffectDeclarations, EFFECT_MOTION_NAMES and the completeness gate (plan 32-01)
  - phase: 31-effect-vocabulary-validation
    provides: EFFECT_PATHS/EFFECT_VARS/EFFECT_CAPS/EFFECT_SPEC/EFFECT_DEFAULTS and resolveEffects
provides:
  - four Effects demo sections (Box/CRT/Grain/Motion) between breadcrumb and tokens
  - the nine-row data-effect parameter strip inside the tokens section
  - EFFECT_DEMO_CSS - the preview-only stylesheet, separate from KIT_CSS
  - KD_EFFECTS - the baked per-theme readout map, and updateEffects() wired through apply()
  - the regenerated theme-preview.html and the reviewed sourceCommit-only baseline re-record
affects: [33-page-application-wiring, 35-safety-proofs-acceptance]

actuals:
  tokens: 14123
  tasks: 3
  commits: 3
  plan_head_before: fbc98d8c4e9a46d4cc6634a3536b9f987aa004d1

tech-stack:
  added: []
  patterns:
    - "Sections and strip rows both derive from EFFECT_PATHS, so schema drift fails an equality invariant before it can ship"
    - "Readouts ride the one existing router: one [data-effect-value] collection, one updateEffects call from apply(), textContent only"
    - "A second baked map (KD_EFFECTS) keeps KD_THEMES token-only for the editor export path"
    - "Effect styling lives in two constants outside KIT_CSS: EFFECTS_CSS (engine) and EFFECT_DEMO_CSS (preview)"

key-files:
  created: []
  modified:
    - scripts/lib/theme-preview.mjs
    - scripts/lib/theme-preview.test.mjs
    - theme-preview.html
    - scripts/lib/fixtures/artifact-baseline.json

key-decisions:
  - "Cap labels re-derive from EFFECT_SPEC/EFFECT_CAPS in the module; the test re-derives them independently from the same tables"
  - "The strip is a dl inside the tokens section (not a 21st section), so SECTION_ORDER.slice(-3) stays tokens/editor/contrast"
  - "Section readouts reuse the same data-effect-value hook as strip rows: one updater rewrites all 18 elements per switch"
  - "The baseline re-record was accepted only after the artifact diff review and a sourceCommit-only fixture diff"

patterns-established:
  - "A reviewed byte event: regenerate, review the artifact diff by content category, re-record with the documented recorder, and refuse any fixture diff that is not sourceCommit-only"

requirements-completed: [EFFECT-04]

coverage:
  - id: D1
    description: "Nine-row Effects parameter strip in EFFECT_PATHS order with engine-derived value, cap and variable text; 10-token strip intact"
    requirement: EFFECT-04
    verification:
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#effects strip: nine data-effect rows in engine order with engine-derived text"
        status: pass
    human_judgment: false
  - id: D2
    description: "Four Effects sections with specimens and readouts, each family covering exactly its own paths"
    requirement: EFFECT-04
    verification:
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#effect sections: readout coverage equals EFFECT_PATHS, each path in its family section"
        status: pass
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#effect sections: copy is constant and the specimens are decorative"
        status: pass
    human_judgment: false
  - id: D3
    description: "KD_EFFECTS baked from the engine and updateEffects rewriting every readout from apply() with textContent only"
    requirement: EFFECT-04
    verification:
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#effects strip: nine data-effect rows in engine order with engine-derived text (KD_EFFECTS + one updater assertions)"
        status: pass
    human_judgment: false
  - id: D4
    description: "EFFECT_DEMO_CSS token-pure, bounded, one 640px breakpoint, separate from an untouched KIT_CSS"
    requirement: EFFECT-04
    verification:
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#EFFECT_DEMO_CSS is token-pure, bounded and separate from KIT_CSS"
        status: pass
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#style block composes engine, base layer, kit and demo CSS in order"
        status: pass
    human_judgment: false
  - id: D5
    description: "Reviewed artifact re-record: theme-preview.html is the only artifact that moved; the fixture diff is sourceCommit-only"
    verification:
      - kind: automated_ui
        ref: "node scripts/catalog.mjs generate --check (26/26); git diff scripts/lib/fixtures/artifact-baseline.json (sourceCommit only)"
        status: pass
    human_judgment: true
    rationale: "The artifact diff review and the judgment that the re-record is justified (never a way to silence a failing test) is a review act; the mechanical parts are proven by the byte baseline and --check."

duration: 20min
completed: 2026-12-09
status: complete
---

# Phase 32 Plan 02: Preview Surfaces & Baseline Re-record Summary

**Four Effects sections and a nine-row data-effect strip on theme-preview.html, styled by a preview-only EFFECT_DEMO_CSS and kept live by one KD_EFFECTS-baked updater on the existing router - with theme-preview.html the only artifact that changed and a sourceCommit-only baseline re-record.**

## Performance

- **Duration:** ~20 min
- **Started:** 2026-12-09T04:14:00+08:00 (approx.)
- **Completed:** 2026-12-09T04:30:37+08:00
- **Tasks:** 3
- **Files modified:** 4

## Accomplishments
- `SECTION_ORDER` is 20 entries with `effects-box`, `effects-crt`, `effects-grain`, `effects-motion` between `breadcrumb` and `tokens`; each section has its specimen stage (hard/soft/bevel/corner boxes, phosphor CRT panel, grain card, motion band) and a readout line derived from `EFFECT_PATHS`.
- The tokens section now ends with the Effects parameter strip: one `data-effect` row per path in order, showing the resolved value (`data-effect-value`, the single update hook), the engine-derived cap and the emitted `--kdfx-*` variable. The 10-token rows and the 8-row contrast matrix are untouched.
- `EFFECT_DEMO_CSS` ships as a second constant (never merged into `KIT_CSS`): specimen geometry with `position:relative; isolation:isolate; z-index:2`, the strip/readout layout, and exactly one 640px breakpoint. `KIT_CSS` is literally unchanged.
- `KD_EFFECTS` is baked per theme from `resolveEffects`; `updateEffects(next)` runs from `apply()` after the `data-theme` write, rewriting all 18 readout elements via `textContent` with a per-path fallback to the default theme. No new listener, history call, control or markup writer exists.
- The artifact was regenerated and reviewed: only `theme-preview.html` moved among the 26 artifacts (+265 lines, 0 deletions), and the baseline fixture diff is `sourceCommit` only.

## Task Commits

Each task was committed atomically:

1. **Task 1: Effects strip, KD_EFFECTS and updateEffects** - `71479fc` (feat)
2. **Task 2: Four Effects sections and EFFECT_DEMO_CSS** - `09ff7af` (feat)
3. **Task 3: Regenerate, review and re-record the baseline** - `6f58a80` (chore)

**Plan metadata:** this SUMMARY commit (docs: complete preview surfaces plan)

## Files Created/Modified
- `scripts/lib/theme-preview.mjs` - 20-entry `SECTION_ORDER`, four effect demos, `EFFECT_DEMO_CSS`, `formatEffectValue`, `capLabel`, the effects strip, `KD_EFFECTS`, `updateEffects`
- `scripts/lib/theme-preview.test.mjs` - strip/readout/cap/baked-value/updater pins, `EFFECT_DEMO_CSS` purity, style composition; the heading map and section-count title superseded deliberately
- `theme-preview.html` - the regenerated artifact (the phase's one reviewed byte event)
- `scripts/lib/fixtures/artifact-baseline.json` - `sourceCommit` re-record only

## Decisions Made
- The Effects strip lives inside the tokens section as a `dl`, so the existing pin `SECTION_ORDER.slice(-3) === ['tokens', 'editor', 'contrast']` stays literally true.
- `capLabel` derives every cap string from `EFFECT_SPEC`/`EFFECT_CAPS`; the test re-derives the same strings independently, so a hard-coded cap in the module would fail the comparison.
- The Task 1 verify line imports `EFFECT_DEMO_CSS`, which the plan assigns to Task 2; Task 1 therefore introduced the constant with the strip layout rules and Task 2 extended it with the specimen rules - the verify command passes at each task boundary and the final constant is exactly the UI-SPEC set.

## The reviewed byte event

- **Artifact:** `theme-preview.html`, 265 insertions, 0 deletions.
- **SHA-256 before:** `4D1EECD5E9150009D3B5A7F9000A8EC9E45F95B00539E911628CBA62CEA1C202`
- **SHA-256 after:** `E615882D7748ED3FEF3AAE4514539DE788C7687E0263265D25D32B8B0B07518F`
- **Diff review:** only the four Effects sections, the nine strip rows, `EFFECTS_CSS`, `EFFECT_DEMO_CSS`, `KD_EFFECTS`, the one `[data-effect-value]` collection, `updateEffects` and its single call in `apply()` appear. No unrelated hunk; the head script is untouched.
- **Fixture diff:** `sourceCommit` `c256479` -> `09ff7af`. Every recorded artifact hash unchanged (theme-preview.html is excluded via `newArtifacts`).
- **Why justified:** the preview is the effects' proof surface (EFFECT-04); re-recorded only after the diff review, never to silence a failure.

## Browser backstop evidence (held-out checks, run over plain HTTP via Playwright)

- **320 px (overflow backstop):** `document.documentElement.scrollWidth` 305 <= `window.innerWidth` 320. Zero overflowing elements among the strip rows, readouts, and the four specimens. Counts: 20 sections, 10 token rows, 10 editor rows, 9 strip rows, 18 readout elements, 8 contrast rows.
- **200% zoom equivalent (160 CSS px, long-text backstop):** the longest path (`motion.intensity`), the longest variable (`--kdfx-motion-intensity`) and the cap text (`≤ 0.05 swing · 0.5 Hz`) are all `overflow-wrap: anywhere` and show no horizontal or vertical clipping inside the effect surfaces. Pre-existing kit sections (table scroll container, editor fields) overflow at this extreme width, unrelated to this phase.
- **Theme switch:** selecting `gundam_ui` sets `data-theme`, pushes `#theme/gundam_ui`, and every one of the 18 readouts equals `KD_EFFECTS[active][path]` (0 mismatches).
- The single console error was a `favicon.ico` 404 from the ad-hoc test server, not the page.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
None. The fixture re-record was sourceCommit-only on the first run; `generate --check` stayed 26/26 and `validate --strict` 0/0 after regeneration.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- The preview now demonstrates all four effect families from the engine vocabulary; Phase 33 can consume `EFFECTS_CSS` and the declarations on the other 22 pages without touching the preview module again.
- `themes.json` still carries no effects, so the shipped page shows neutral values until the Phase 34 authoring pass - by design.

---
*Phase: 32-effect-declarations-base-layer-preview-surfaces*
*Completed: 2026-12-09*

## Self-Check: PASSED

- `scripts/lib/theme-preview.mjs`, `scripts/lib/theme-preview.test.mjs`, `theme-preview.html` and `scripts/lib/fixtures/artifact-baseline.json` exist with the documented changes
- Commits `71479fc`, `09ff7af`, `6f58a80` are ancestors of HEAD
