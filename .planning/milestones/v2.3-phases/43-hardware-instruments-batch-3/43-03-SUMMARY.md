---
phase: 43-hardware-instruments-batch-3
plan: 03
subsystem: ui
tags: [mockup, watchmaker, horology, atelier, promotion, themes, light]

# Dependency graph
requires:
  - phase: 43-hardware-instruments-batch-3
    provides: the promotion pattern proven end to end by 43-01 and repeated by 43-02
provides:
  - watchmaker_ui as a live theme (mockup, README, manifest entry at order 31, 10-token theme set with effects)
  - the grain(noise, vignette) effect family exercised in the batch
  - planned-themes.json drained to 7 rows with orders 10..16 unrenumbered
affects: [43-04 phase close-out, 46 baseline re-record]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "One atomic promotion commit: mockup + README + manifest entry + theme set + planned drain + regenerated artifacts + pin updates"
    - "Single 1s interval for the hero clock, suspended while the crown is out of position 0; transform-only hand updates"
    - "CSS-var-driven balance oscillation (--osc-duration / --osc-angle) shared by the exploded inset and the timing bench"
    - "Two-step destructive confirm with focus management: confirm focused on open, trigger refocused on cancel, Escape cancels"

key-files:
  created:
    - watchmaker_ui/index.html
    - watchmaker_ui/README.md
    - watchmaker_ui/variants.html (generated)
  modified:
    - mockups.json
    - themes.json
    - planned-themes.json
    - index.html, catalogue.json, components.json, components.html, theme-preview.html, upcoming.html (generated)
    - scripts/lib/planned.test.mjs, themes.data.test.mjs, manifest.test.mjs, markdown-corpus.test.mjs, byte-baseline.test.mjs, components.test.mjs

key-decisions:
  - "Marcellus stays as an explicitly display-only single-weight caps face (400 only, never body or data); the two-weights-per-family rule applies to the two working families, Cormorant Garamond 400/600 and IBM Plex Mono 400/500."
  - "The CLEAR TICKET confirmation is never colour alone: CONFIRM RESET is identified by its words, a 2px solid accentAlt outline, a diagonal hatch and a warning triangle; KEEP DRAFT cancels, Escape cancels, focus moves to confirm and back to the trigger."
  - "grain.noise is authored at 0.05 (the effects contract floor, cap 0.08) rather than the UI-SPEC's <=0.04 wording; the vignette stays at the UI-SPEC's 0.05."

patterns-established:
  - "Light editorial atelier house floor: 9 hooked regions, 6 stateful behaviours, two-step destructive confirm, reduced-motion branch, page-memory-only state"

requirements-completed: [MOCK-03]

# Metrics
duration: 35min
completed: 2026-12-10
---

# Phase 43 Plan 03: Promote watchmaker_ui Summary

**Watchmaker's Atelier with 9 hooked regions and six stateful behaviours (crown controller, exploded movement inspection, timing regulation, service ticket, live hero time, gallery dial swap) promoted from the planned shelf to a live theme in one atomic commit, passing the zero-exemption contrast matrix as the batch's light editorial piece**

## Performance

- **Duration:** 35 min (2026-12-10T15:04Z → 2026-12-10T15:38Z)
- **Completed:** 2026-12-10
- **Tasks:** 2
- **Files modified:** 18 in the promotion commit (3 created, 15 modified)

## Accomplishments

- Authored `watchmaker_ui/index.html`: one self-contained editorial atelier on warm ivory paper (brass hairlines, square corners, generous negative space), 9 `data-component` regions in UI-SPEC order with 1:1 aria-labels, and exactly four type sizes (10/12/20/32px).
- Six stateful behaviours verified live in a real browser (Playwright over a local HTTP server): crown positions 0/1/2 with date steppers, hour/minute hand steppers and live-time resume; exploded-layer lift, callout, balance pin and Escape release; timing sliders driving the balance speed/swing and the trace; parts filtering and row selection; ticket validation, `KD-0001`/`KD-0002` filing and the two-step reset; gallery swap that keeps crown state.
- The hero second hand steps from the single 1s interval and is held while the crown is out of position 0 (measured: transform unchanged over 2.2s held; changed over 2.2s live).
- Zero console errors on load and after the full interaction script (the only console entry is Tailwind's own production warning, shared by every mockup).
- 320px verified by measurement: page overflow 0px; dial 240px; crown segments full-width 44px; movement layers 4 visible behind `MORE LAYERS`; spec/parts tables and the gallery scroll internally; smallest rendered font 10px and no element below it.
- Reduced motion verified by emulation: balance animation computes to `none`, hand/layer transitions to `0s`.
- Wrote the house README (six sections, reconciled 9-entry CMP list, the Marcellus declaration, no scaffold residue) and promoted the theme through the full PROMOTION.md checklist.

## Task Commits

The plan is one atomic promotion, so both tasks land in a single commit (task 1 explicitly forbids an intermediate commit):

1. **Task 1: Author the watchmaker_ui mockup and house README** - `4e59812` (feat, part of the promotion commit)
2. **Task 2: Manifest entry, planned drain, theme set, regenerate, pins** - `4e59812` (feat)

**Plan metadata:** docs commit for this SUMMARY only; STATE.md and ROADMAP.md are owned by the orchestrator and were not touched.

## Promotion Gate Snapshot

| Gate | Result |
| :--- | :--- |
| `validate --strict` | 0 errors, 0 warnings - 31 entries, 35 pages, 31 folders, 31 themes checked, 7 planned checked, 35 self-contained pages, 75 README links, 31 house READMEs, 171 UTF-8 files |
| `generate` | wrote 37 artifacts (6 root + 31 variants) |
| `generate --check` | clean - no stale, missing or orphaned artifact |
| Test suite | 682 tests - 678 pass, 2 expected byte-baseline reds, 2 skips (same shape as the pre-change baseline: 682/678/2/2) |
| Expected byte-baseline reds | `byte-baseline.test.mjs:132` (24 pre-existing artifacts -> first drift catalogue.json) and `byte-baseline.test.mjs:186` (index.html hero-hunk exception). Independently hash-verified against the fixture: exactly `catalogue.json`, `components.json`, `components.html` drifted; all 21 pre-existing variants.html are byte-identical; the recorder was never run and the fixture was not edited |
| Contrast matrix (watch) | 8/8 pairs pass with zero exemptions - text-on-background 13.75, text-on-surface 14.85, muted-on-background 5.55, muted-on-surface 5.99, accent-on-background 5.53, label-on-accent 5.53 (worst composite 5.45), border-on-background 3.63 (tightest), focus-on-background 10.70 |
| Composited overlay gate | No finding for watchmaker (only grain: noise 0.05 x 0.08 cap = 0.004, vignette 0.05 x 0.25 cap = 0.0125); the recorded residual is unchanged at `first_order_ui/label-on-accent 4.43`; suite D-01 minimum still `3.04:1 financial_audit_ui/focus-on-background` |
| Effect vector | `grain { noise: 0.05, vignette: 0.05 }` - one family, both strengths inside their caps and at/above the 0.05 floor |

## Drained Row

- Removed `watchmaker_ui` (order 9, title "Watchmaker's Atelier") from `planned-themes.json` as the last data edit.
- Remaining 7 rows keep their orders unchanged: 10 coffee_bar_ui, 11 bookshop_ui, 12 botanical_ui, 13 system7_ui, 14 evangelion_ui, 15 steampunk_ui, 16 art_deco_ui.
- `planned ∩ manifest = {}` and `planned ∩ on-disk folders = {}` both hold (`validate --strict` and the planned suite green; the order assertion now covers 7 items starting at 10).
- Shelf meter now counts 31 live of 38 concepts.

## Pin Sweep

| Pin (file:line before edit) | Old | New | Why |
| :--- | :--- | :--- | :--- |
| `planned.test.mjs` REQUIRED_IDS | 8 ids incl `watchmaker_ui` | 7 ids | The promoted theme is live, no longer planned |
| `planned.test.mjs:424` shipped-file test | length 8; orders 9..16 | length 7; orders 10..16 | Drain deleted one row, no renumbering |
| `planned.test.mjs:471` merge test | items.length 8 | items.length 7 | Same truth through `plannedEntries` |
| `themes.data.test.mjs:33` theme count | 30 | 31 | New theme set |
| `manifest.test.mjs:58` entry count | 30 | 31 | New manifest entry (0 seeds) |
| `markdown-corpus.test.mjs:47,51` corpus count | 32 | 33 | New `watchmaker_ui/README.md` |
| `byte-baseline.test.mjs:112` test title | "36 artifacts, 34 HTML pages" | "37 artifacts, 35 HTML pages" | Title kept in sync with the literal pin |
| `byte-baseline.test.mjs:117` successor pin | artifacts 36 | artifacts 37 | New variants artifact; HTML-page count derives from `artifacts.length` |
| `components.test.mjs:452` frozen counts | themes 30, components 328, readmeEntries 318, htmlHooks 105, matched 95 | 31, 337, 327, 114, 104 | +9 per component counter from the new theme; readmeOnly 223, htmlOnly 10 and ambiguous 0 unchanged |

No assertion was deleted. The two expected byte-baseline reds are deliberately left red for Phase 46's attributed re-record; `KD_RECORD_BASELINE=1` was never run and the baseline fixture was not hand-edited.

## Variety Checklist Row

| Theme | Light/dark | Lead font pair | Effect signature | Layout skeleton | Radius |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `watchmaker_ui` | Light (warm ivory paper, brass hairlines) | Cormorant Garamond / IBM Plex Mono (Marcellus display caps) | `grain(noise 0.05, vignette 0.05)` | Editorial atelier (asymmetric hero split, exploded-diagram band, catalogue table) | 0 |

Pairwise: watch differs from synth (different font pair, effects, skeleton and radius; both light) and from drum (all five axes). No two themes share all five.

## Checker-Flag Resolutions

**(a) Marcellus is display-only.** Marcellus is a single-weight typeface upstream (400 only) and is used only for engraved small-caps labels - never for body text or data. Loading a second weight is impossible without faux-bold, which the two-weight discipline forbids anyway; the two-weights-per-family rule applies to the two working families, Cormorant Garamond (400/600) and IBM Plex Mono (400/500). The README's Type section states this in one sentence.

**(b) The destructive confirmation is never colour alone.** `CLEAR TICKET` is a text-labelled secondary trigger; confirming opens an inline row with the full message copy plus two text buttons, `CONFIRM RESET` and `KEEP DRAFT`. `CONFIRM RESET` is identified by its words, a 2px solid `accentAlt` outline, a diagonal hatch background (`repeating-linear-gradient` at low alpha) and an inline warning-triangle SVG. Escape cancels; focus moves to the confirm button on open and returns to the trigger on cancel; the message row is `aria-live="polite"`.

## UI-SPEC Discrepancy

The UI-SPEC wording keeps light-theme grain noise at <= 0.04, but the effects contract's G1 band (`effects.data.test.mjs`) requires every non-zero strength to be at least 0.05. `themes.json` therefore records `grain.noise: 0.05` (cap 0.08); `grain.vignette` stays at the UI-SPEC's 0.05. No other UI-SPEC value changed, and no cap, threshold or exemption was touched.

## Files Created/Modified

- `watchmaker_ui/index.html` - the complete atelier (9 CMP regions, six behaviours, two-step clear confirmation, reduced-motion branch).
- `watchmaker_ui/README.md` - house-format theme README with the reconciled 9-entry CMP list.
- `watchmaker_ui/variants.html` - generated preview-kit page (file protocol + theme variant).
- `mockups.json` - watchmaker entry at order 31 (palette `#F4EFE6,#FBF8F1,#7A5A24,#1F3A34`, tags craft/horology/atelier/light/editorial, consumer).
- `themes.json` - 10-token watchmaker set plus `grain(noise 0.05, vignette 0.05)`.
- `planned-themes.json` - the watchmaker row deleted, 7 rows remain.
- `index.html`, `catalogue.json`, `components.json`, `components.html`, `theme-preview.html`, `upcoming.html` - regenerated artifacts.
- Six test files - the deliberate pin updates in the table above.

## Decisions Made

- The dial's numerals are typographic variants (Sector/Roman, Railway/Arabic with a double ring, Breguet/Arabic, Bauhaus/bars) toggled by `data-variant`, so the gallery swaps faces without touching hands, date or crown state.
- One `setInterval` drives the clock; the balance is pure CSS animation fed by `--osc-duration`/`--osc-angle`, so regulation changes never schedule timers.
- The date aperture sits at 3 o'clock opposite the crown, which is why every numeral set omits its 3 o'clock numeral.

## Deviations from Plan

None - plan executed exactly as written (the grain-noise discrepancy was anticipated by the plan itself).

## Issues Encountered

- The working tree carries pre-existing, orchestrator-owned edits to `.planning/STATE.md` and `.planning/ROADMAP.md` (Phase 43 execution start). Per the dispatch instruction they were not touched, updated or committed here; `git status --porcelain` after the promotion commit shows only those two files plus the orchestrator's untracked plan/UI-SPEC documents - nothing from this plan is left over.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- watchmaker_ui is live everywhere at once (grid card, variants.html, theme-preview option, themes.json entry) and its planned row is gone; the shelf holds 7 planned concepts.
- `generate --check` is clean, so 43-04 (phase close-out) can start from a consistent tree.
- Phase 46 still owns the single byte-baseline re-record; the two expected reds remain.

---
*Phase: 43-hardware-instruments-batch-3*
*Completed: 2026-12-10*

## Self-Check: PASSED
