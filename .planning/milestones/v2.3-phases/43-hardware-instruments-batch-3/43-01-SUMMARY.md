---
phase: 43-hardware-instruments-batch-3
plan: 01
subsystem: ui
tags: [mockup, synthesiser, hardware, patch-bay, oscilloscope, promotion, themes]

# Dependency graph
requires:
  - phase: 42-enterprise-consoles-batch-5
    provides: 28 live themes, the promotion workflow and the generated-artifact pipeline this plan extends
provides:
  - synth_hardware_ui as a live theme (mockup, README, manifest entry at order 29, 10-token theme set with effects)
  - the promotion pattern the next two hardware-instrument plans repeat
  - planned-themes.json drained to 9 rows with orders 8..16 unrenumbered
affects: [43-02 drum_machine_ui, 43-03 watchmaker_ui, 46 baseline re-record]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "One atomic promotion commit: mockup + README + manifest entry + theme set + planned drain + regenerated artifacts + pin updates"
    - "Instrument mockup primitives: knob as a real range input with a rotated cap, vertical fader via a rotated range, jack buttons + an SVG cable layer"
    - "Deterministic one-rAF scope redraw from simulated synth state; no per-frame DOM re-render"

key-files:
  created:
    - synth_hardware_ui/index.html
    - synth_hardware_ui/README.md
    - synth_hardware_ui/variants.html (generated)
  modified:
    - mockups.json
    - themes.json
    - planned-themes.json
    - index.html, catalogue.json, components.json, components.html, theme-preview.html, upcoming.html (generated)
    - scripts/lib/planned.test.mjs, themes.data.test.mjs, manifest.test.mjs, markdown-corpus.test.mjs, byte-baseline.test.mjs, components.test.mjs

key-decisions:
  - "Authored themes.json grain.noise at 0.05 instead of the UI-SPEC's 0.04: the effects contract (G1 band) rejects any non-zero strength below 0.05; cap is 0.08."
  - "Destructive confirmation is never colour-only: CLEAR PATCH BAY opens an inline row with the full message, a hatched 2px accentAlt-outlined CONFIRM CLEAR (with a warning triangle) and KEEP CABLES; Escape cancels; focus moves to confirm and back to the trigger."
  - "The scope well paints the text token as glass with the LED-amber trace, so no new non-token colour was needed beyond the documented walnut, LED amber, aluminium gradient and cable teal."
  - "Existing mockups were not touched anywhere; the only source file edited outside the new folder is the data and test-pin set the promotion requires."

patterns-established:
  - "Hardware-instrument house floor: 10 data-component regions, >=6 stateful behaviours, two-step destructive confirm, reduced-motion branch, page-memory-only state"

requirements-completed: [MOCK-03]

# Metrics
duration: n/a (subagent run)
completed: 2026-12-10
---

# Phase 43 Plan 01: Promote synth_hardware_ui Summary

**Analog polysynth front panel with 10 hooked regions, six stateful behaviours (knob-driven scope, patch routing, waveform selection, keyboard + arp, preset browser, envelope previews) promoted from the planned shelf to a live theme in one atomic commit**

## Performance

- **Duration:** n/a - subagent run, exact start not captured (the promotion commit is `64fd12a`, 2026-12-10)
- **Started:** 2026-12-10 (same session as the Phase 43 execution start)
- **Completed:** 2026-12-10
- **Tasks:** 2
- **Files modified:** 18 in the promotion commit (3 created, 15 modified)

## Accomplishments

- Authored `synth_hardware_ui/index.html`: one self-contained page with the cream-and-walnut hardware styling, 10 `data-component` regions in UI-SPEC order, and every knob a real `<input type="range">` with `aria-valuetext`.
- Six stateful behaviours verified live in a real browser (Playwright, served over a local HTTP server): knob/fader -> scope redraw and envelope rebuild, patch connect/remove with numbered SVG cables and a status list, waveform/filter selection, key press + arpeggiator stepping, preset save/load/error/empty state, and the HOLD scope freeze.
- `CLEAR PATCH BAY` two-step confirmation with focus management (confirm focused on open, trigger refocused on cancel) and Escape cancel.
- Zero console errors on load and after the interaction script (the only console entry is Tailwind's own production warning, shared by every mockup).
- 320px verified by measurement: no page horizontal scroll, keys scroll at 28px min width, knob hit 44x44, jack 56x46, smallest font 10px.
- Wrote the house README (six sections, 1:1 CMP list, no scaffold residue) and promoted the theme through the full PROMOTION.md checklist.

## Task Commits

The plan is one atomic promotion, so both tasks land in a single commit (task 1 explicitly forbids an intermediate commit):

1. **Task 1: Author the synth_hardware_ui mockup and house README** - `64fd12a` (feat, part of the promotion commit)
2. **Task 2: Manifest entry, planned drain, theme set, regenerate, pins** - `64fd12a` (feat)

**Plan metadata:** docs commit for this SUMMARY only; STATE.md and ROADMAP.md are owned by the orchestrator and were not touched.

## Promotion Gate Snapshot

| Gate | Result |
| :--- | :--- |
| `validate --strict` | 0 errors, 0 warnings - 29 entries, 33 pages, 29 folders, 29 themes checked, 9 planned checked, 33 self-contained pages, 73 README links, 29 house READMEs, 194 UTF-8 files |
| `generate` | wrote 35 artifacts (6 root + 29 variants) |
| `generate --check` | clean - no stale, missing or orphaned artifact |
| Test suite | 682 tests - 678 pass, 2 expected byte-baseline reds, 2 skips (same shape as the pre-change baseline: 682/678/2/2) |
| Expected byte-baseline reds | `byte-baseline.test.mjs:132` (24 pre-existing artifacts -> first drift catalogue.json) and `byte-baseline.test.mjs:186` (index.html hero-hunk exception). Verified independently: exactly `catalogue.json`, `components.json`, `components.html` drifted; all 21 pre-existing variants.html are byte-identical; the recorder was never run |
| Contrast matrix (synth) | 8/8 pairs pass with zero exemptions - text-on-background 14.92, text-on-surface 13.41, muted-on-background 6.20, muted-on-surface 5.57, accent-on-background 5.55, label-on-accent 5.55, border-on-background 4.17 (tightest), focus-on-background 5.08 |
| Composited overlay gate | No finding for synth; overlay alpha is grain 0.05 x 0.08 cap = 0.004, so the worst composite equals the raw ratios. Recorded residual unchanged: `first_order_ui/label-on-accent 4.43`; suite D-01 minimum still `3.04:1 financial_audit_ui/focus-on-background` |
| Effect vector | `box { style: "bevel", corner: "rounded" }` + `grain { noise: 0.05 }` - two families, every strength inside its cap and above the 0.05 floor |

## Drained Row

- Removed `synth_hardware_ui` (order 7, title "Analog Synth Panel") from `planned-themes.json` as the last data edit.
- Remaining 9 rows keep their orders unchanged: 8 drum_machine_ui, 9 watchmaker_ui, 10 coffee_bar_ui, 11 bookshop_ui, 12 botanical_ui, 13 system7_ui, 14 evangelion_ui, 15 steampunk_ui, 16 art_deco_ui.
- `planned ∩ manifest = {}` and `planned ∩ on-disk folders = {}` both hold (`validate --strict` and the planned suite green).
- Shelf meter now counts 29 live of 38 concepts.

## Pin Sweep

| Pin (file:line before edit) | Old | New | Why |
| :--- | :--- | :--- | :--- |
| `planned.test.mjs` REQUIRED_IDS | 10 ids incl `synth_hardware_ui` | 9 ids | The promoted theme is live, no longer planned |
| `planned.test.mjs` shipped-file test | length 10; orders 7..16 | length 9; orders 8..16 | Drain deleted one row, no renumbering |
| `planned.test.mjs` merge test | items.length 10 | items.length 9 | Same truth through `plannedEntries` |
| `themes.data.test.mjs` theme count | 28 | 29 | New theme set |
| `manifest.test.mjs` entry count | 28 | 29 | New manifest entry (0 seeds) |
| `markdown-corpus.test.mjs` corpus count | 30 | 31 | New `synth_hardware_ui/README.md` |
| `byte-baseline.test.mjs` successor pins | artifacts 34 | artifacts 35 | New variants artifact; HTML-page count derives from `artifacts.length` |
| `components.test.mjs` frozen counts | themes 28, components 309, readmeEntries 299, htmlHooks 86, matched 76 | 29, 319, 309, 96, 86 | +10 per component counter from the new theme; readmeOnly 223, htmlOnly 10 and ambiguous 0 unchanged |
| `byte-baseline.test.mjs:112` test title | "34 artifacts, 32 HTML pages" | "35 artifacts, 33 HTML pages" | Title kept in sync with the literal pin |

No assertion was deleted. The two expected byte-baseline reds are deliberately left red for Phase 46's attributed re-record; `KD_RECORD_BASELINE=1` was never run and the baseline fixture was not hand-edited.

## Variety Checklist Row

| Theme | Light/dark | Lead font pair | Effect signature | Layout skeleton | Radius |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `synth_hardware_ui` | Light (cream faceplate, walnut cheeks) | Space Grotesk / Chivo Mono | `box(bevel, rounded) + grain(noise 0.05)` | Panel-stack (instrument rows, patch bay band, keyboard footer) | 2px |

Pairwise: the font pair repeats `mission_control_ui` from Phase 42, but the other four axes differ (light vs dark, different effects, skeleton and radius) - no two themes share all five axes.

## Checker-Flag Resolution

The destructive confirmation has no colour-only treatment. `CLEAR PATCH BAY` is a text-labelled secondary trigger; confirming opens an inline row with the full message copy plus two text buttons, `CONFIRM CLEAR` and `KEEP CABLES`. `CONFIRM CLEAR` is identified by its words, a 2px solid `accentAlt` outline, a diagonal hatch background and an inline warning-triangle SVG. Escape cancels; focus moves to the confirm button on open and returns to the trigger on cancel; the message row is `aria-live="polite"`.

## UI-SPEC Discrepancy

The UI-SPEC wording keeps light-theme grain noise at <= 0.04, but the effects contract's G1 band (`effects.data.test.mjs`) requires every non-zero strength to be at least 0.05. `themes.json` therefore records `grain.noise: 0.05` (cap 0.08). No other UI-SPEC value changed.

## Files Created/Modified

- `synth_hardware_ui/index.html` - the complete polysynth panel (10 CMP regions, six behaviours, two-step clear confirmation, reduced-motion branch).
- `synth_hardware_ui/README.md` - house-format theme README with the reconciled 10-entry CMP list.
- `synth_hardware_ui/variants.html` - generated preview-kit page (file protocol + theme variant).
- `mockups.json` - synth entry at order 29 (palette `#F2EDE3,#E9E1D3,#A63A1C,#8A5A00`, tags audio/synthesizer/hardware/light/instrument, enterprise).
- `themes.json` - 10-token synth set plus `box(bevel, rounded)` and `grain(noise 0.05)`.
- `planned-themes.json` - the synth row deleted, 9 rows remain.
- `index.html`, `catalogue.json`, `components.json`, `components.html`, `theme-preview.html`, `upcoming.html` - regenerated artifacts.
- Six test files - the deliberate pin updates in the table above.

## Decisions Made

- Grain noise authored at 0.05 (contract floor) over the UI-SPEC's 0.04, recorded above.
- Scope glass reuses `text` + LED amber rather than adding an undocumented near-black.
- Kept the cable colours to the documented orange/amber/teal with numbered end labels so colour never carries meaning alone.

## Deviations from Plan

None - plan executed exactly as written (the grain-noise discrepancy was anticipated by the plan itself).

## Issues Encountered

- The working tree carries pre-existing, orchestrator-owned edits to `.planning/STATE.md` and `.planning/ROADMAP.md` (Phase 43 execution start). Per the dispatch instruction they were not touched, updated or committed here; `git status --porcelain` after the promotion commit shows only those two files plus the orchestrator's untracked plan/UI-SPEC documents - nothing from this plan is left over.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- The promotion pattern is proven end to end; 43-02 (drum_machine_ui) and 43-03 (watchmaker_ui) repeat it.
- `generate --check` is clean, so the next author can start from a consistent tree.
- Phase 46 still owns the single byte-baseline re-record; the two expected reds remain.

---
*Phase: 43-hardware-instruments-batch-3*
*Completed: 2026-12-10*

## Self-Check: PASSED
