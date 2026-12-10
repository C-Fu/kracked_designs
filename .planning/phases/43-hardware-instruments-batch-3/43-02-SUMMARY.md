---
phase: 43-hardware-instruments-batch-3
plan: 02
subsystem: ui
tags: [mockup, drum-machine, hardware, sequencer, promotion, themes]

# Dependency graph
requires:
  - phase: 43-hardware-instruments-batch-3
    provides: the promotion pattern proven end to end by 43-01 (synth_hardware_ui)
provides:
  - drum_machine_ui as a live theme (mockup, README, manifest entry at order 30, 10-token theme set with effects)
  - the CRT + motion effect families exercised in the batch (box + crt + motion)
  - planned-themes.json drained to 8 rows with orders 9..16 unrenumbered
affects: [43-03 watchmaker_ui, 46 baseline re-record]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "One atomic promotion commit: mockup + README + manifest entry + theme set + planned drain + regenerated artifacts + pin updates"
    - "12x16 step grid built from real buttons in role=grid rows with a roving tabindex and one delegated listener"
    - "Single self-scheduling transport timer (setTimeout chain) so swing can offset odd steps; cleared on stop"

key-files:
  created:
    - drum_machine_ui/index.html
    - drum_machine_ui/README.md
    - drum_machine_ui/variants.html (generated)
  modified:
    - mockups.json
    - themes.json
    - planned-themes.json
    - index.html, catalogue.json, components.json, components.html, theme-preview.html, upcoming.html (generated)
    - scripts/lib/planned.test.mjs, themes.data.test.mjs, manifest.test.mjs, markdown-corpus.test.mjs, byte-baseline.test.mjs, components.test.mjs

key-decisions:
  - "PHASE DECISION D-43-01: the dark charcoal panel is intentional; the cream-and-red case hint is realised as material accents (cream legends, orange-red steps, yellow playhead, rubber pads) because LED step and playhead legibility are the instrument's identity and the batch keeps a light/dark/light spread."
  - "The destructive confirmation is never colour-only: CONFIRM CLEAR is identified by its words, a 2px accentAlt outline, a diagonal hatch and a warning triangle; Escape cancels; focus moves to confirm and back to the trigger."

patterns-established:
  - "Hardware-instrument house floor repeated: 9 hooked regions, 6 stateful behaviours, two-step destructive confirm, reduced-motion branch, page-memory-only state"

requirements-completed: [MOCK-03]

# Metrics
duration: 18min
completed: 2026-12-10
---

# Phase 43 Plan 02: Promote drum_machine_ui Summary

**TR-style drum machine with 9 hooked regions and six stateful behaviours (step programming + playback, pattern bank A-H, mute/solo/level, tempo stepper/tap/swing, randomize/clear with confirm, pad play) promoted from the planned shelf to a live theme in one atomic commit**

## Performance

- **Duration:** 18 min (2026-12-10T14:14:09Z → 2026-12-10T14:31:59Z)
- **Completed:** 2026-12-10
- **Tasks:** 2
- **Files modified:** 18 in the promotion commit (3 created, 15 modified)

## Accomplishments

- Authored `drum_machine_ui/index.html`: one self-contained page with the dark charcoal worked panel (cream legends, orange-red active steps, yellow playhead, rubber pads), 9 `data-component` regions in UI-SPEC order, and 1:1 aria-labels.
- Six stateful behaviours verified live in a real browser (Playwright over a local HTTP server): step toggling through one delegated grid listener, PLAY/STOP with a single swing-aware timer, pattern bank A-H with COPY, mute/solo/level, BPM clamp 40-240 with the error line, TAP averaging, swing display, randomize/clear behind one shared two-step confirmation, and pad play that follows the playhead.
- 12 mixer rows, 192 step buttons, 16 accent toggles and 12 pads all built with createElement + textContent (no interpolated innerHTML).
- `CLEAR PATTERN` / `RANDOMIZE` confirmation with focus management (confirm focused on open, trigger refocused on cancel) and Escape cancel.
- Zero console errors on load and after the interaction script (the only console entry is Tailwind's own production warning, shared by every mockup).
- 320px verified by measurement: no page horizontal scroll (scrollWidth 305 = clientWidth 305), the sequencer scrolls internally (648 vs 255) with the sticky voice labels, step cells 32x44, pads >= 44px, play button 44px, tempo readout still 32px, smallest font 10px.
- Reduced motion verified by emulation: the tempo LED animation computes to `none` and step transitions to `0s`; steps still advance.
- Wrote the house README (six sections, reconciled 9-entry CMP list, no scaffold residue) and promoted the theme through the full PROMOTION.md checklist.

## Task Commits

The plan is one atomic promotion, so both tasks land in a single commit (task 1 explicitly forbids an intermediate commit):

1. **Task 1: Author the drum_machine_ui mockup and house README** - `b89e0bf` (feat, part of the promotion commit)
2. **Task 2: Manifest entry, planned drain, theme set, regenerate, pins** - `b89e0bf` (feat)

**Plan metadata:** docs commit for this SUMMARY only; STATE.md and ROADMAP.md are owned by the orchestrator and were not touched.

## Promotion Gate Snapshot

| Gate | Result |
| :--- | :--- |
| `validate --strict` | 0 errors, 0 warnings - 30 entries, 34 pages, 30 folders, 30 themes checked, 8 planned checked, 34 self-contained pages, 74 README links, 30 house READMEs, 164 UTF-8 files |
| `generate` | wrote 36 artifacts (6 root + 30 variants) |
| `generate --check` | clean - no stale, missing or orphaned artifact |
| Test suite | 682 tests - 678 pass, 2 expected byte-baseline reds, 2 skips (same shape as the pre-change baseline: 682/678/2/2) |
| Expected byte-baseline reds | `byte-baseline.test.mjs:132` (24 pre-existing artifacts -> first drift catalogue.json) and `byte-baseline.test.mjs:186` (index.html hero-hunk exception). Verified independently: exactly `catalogue.json`, `components.json`, `components.html` drifted; all 21 pre-existing variants.html are byte-identical; the recorder was never run |
| Contrast matrix (drum) | 8/8 pairs pass with zero exemptions - text-on-background 15.53, text-on-surface 13.41, muted-on-background 6.76, muted-on-surface 5.84, accent-on-background 5.94, label-on-accent 5.94 (worst-case 5.74), border-on-background 3.30 (tightest), focus-on-background 11.76 |
| Composited overlay gate | No finding for drum (only scanlines at cap-mapped 0.0225 composite); the recorded residual is unchanged at `first_order_ui/label-on-accent 4.43`; suite D-01 minimum still `3.04:1 financial_audit_ui/focus-on-background` |
| Effect vector | `box { style: "hard", corner: "sharp" }` + `crt { scanlines: 0.15, glow: 0.2 }` + `motion { kind: "pulse", intensity: 0.08 }` - three families, every strength inside its cap and above the 0.05 floor |

## Drained Row

- Removed `drum_machine_ui` (order 8, title "TR-Style Drum Machine") from `planned-themes.json` as the last data edit.
- Remaining 8 rows keep their orders unchanged: 9 watchmaker_ui, 10 coffee_bar_ui, 11 bookshop_ui, 12 botanical_ui, 13 system7_ui, 14 evangelion_ui, 15 steampunk_ui, 16 art_deco_ui.
- `planned ∩ manifest = {}` and `planned ∩ on-disk folders = {}` both hold (`validate --strict` and the planned suite green; the shuffle-order assertion now covers 8 items).
- Shelf meter now counts 30 live of 38 concepts.

## Pin Sweep

| Pin (file:line before edit) | Old | New | Why |
| :--- | :--- | :--- | :--- |
| `planned.test.mjs` REQUIRED_IDS | 9 ids incl `drum_machine_ui` | 8 ids | The promoted theme is live, no longer planned |
| `planned.test.mjs` shipped-file test | length 9; orders 8..16 | length 8; orders 9..16 | Drain deleted one row, no renumbering |
| `planned.test.mjs` merge test | items.length 9 | items.length 8 | Same truth through `plannedEntries` |
| `themes.data.test.mjs` theme count | 29 | 30 | New theme set |
| `manifest.test.mjs` entry count | 29 | 30 | New manifest entry (0 seeds) |
| `markdown-corpus.test.mjs` corpus count | 31 | 32 | New `drum_machine_ui/README.md` |
| `byte-baseline.test.mjs` successor pins | artifacts 35 | artifacts 36 | New variants artifact; HTML-page count derives from `artifacts.length` |
| `byte-baseline.test.mjs:112` test title | "35 artifacts, 33 HTML pages" | "36 artifacts, 34 HTML pages" | Title kept in sync with the literal pin |
| `components.test.mjs` frozen counts | themes 29, components 319, readmeEntries 309, htmlHooks 96, matched 86 | 30, 328, 318, 105, 95 | +9 per component counter from the new theme; readmeOnly 223, htmlOnly 10 and ambiguous 0 unchanged |

No assertion was deleted. The two expected byte-baseline reds are deliberately left red for Phase 46's attributed re-record; `KD_RECORD_BASELINE=1` was never run and the baseline fixture was not hand-edited.

## Variety Checklist Row

| Theme | Light/dark | Lead font pair | Effect signature | Layout skeleton | Radius |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `drum_machine_ui` | Dark (charcoal worked panel) | Barlow Condensed / DM Mono | `box(hard, sharp) + crt(0.15, 0.2) + motion(pulse 0.08)` | Grid-dominant (transport top, 12x16 matrix centre, pads and bank bottom) | 10px |

Pairwise: drum differs from synth (light vs dark, different fonts, effects, skeleton and radius) and from watch (all five axes). No two themes share all five.

## Checker-Flag Resolutions

**(a) Dark inversion - PHASE DECISION D-43-01.** The dark inversion is intentional. CONTEXT.md hints "cream-and-red case"; the UI-SPEC contract is a dark charcoal worked panel (#141414 ground). The cream-and-red survives as material accents - cream legends (#F2EBDD), orange-red active steps (#FF5A36), yellow playhead (#F7C948), rubber pads - because LED step state and playhead legibility are the identity of the instrument, and the batch keeps a light/dark/light spread (synth light, drum dark, watch light). Recorded here and to be carried into 43-04's variety record.

**(b) Destructive treatment is never colour alone.** `CLEAR PATTERN` (and `RANDOMIZE`) are text-labelled secondary triggers; confirming opens an inline row with the full message copy plus two text buttons, `CONFIRM CLEAR` (or `CONFIRM RANDOMIZE`) and `KEEP PATTERN`. The confirm button is identified by its words, a 2px solid `accentAlt` outline, a diagonal hatch background and an inline warning-triangle SVG. Escape cancels; focus moves to the confirm button on open and returns to the trigger on cancel; the message row is `aria-live="polite"`.

## Files Created/Modified

- `drum_machine_ui/index.html` - the complete TR-style machine (9 CMP regions, six behaviours, shared two-step confirm, reduced-motion branch).
- `drum_machine_ui/README.md` - house-format theme README with the reconciled 9-entry CMP list.
- `drum_machine_ui/variants.html` - generated preview-kit page (file protocol + theme variant).
- `mockups.json` - drum entry at order 30 (palette `#141414,#222222,#FF5A36,#F7C948`, tags audio/sequencer/drum-machine/dark/instrument, enterprise).
- `themes.json` - 10-token drum set plus `box(hard, sharp)`, `crt(0.15, 0.2)` and `motion(pulse 0.08)`.
- `planned-themes.json` - the drum row deleted, 8 rows remain.
- `index.html`, `catalogue.json`, `components.json`, `components.html`, `theme-preview.html`, `upcoming.html` - regenerated artifacts.
- Six test files - the deliberate pin updates in the table above.

## Decisions Made

- Motion swing: the transport uses one self-scheduling `setTimeout` chain rather than `setInterval`, so odd steps can be delayed by the swing amount; only one timer ever exists and it is cleared on stop.
- The randomize action shares the clear confirmation row (copy and confirm label swap by pending action) so both destructive pattern operations go through the same never-colour-only treatment.
- Pad press also selects the voice in the sound editor - the natural hardware cross-link, and it keeps the editor reachable from the bottom row.

## Deviations from Plan

None - plan executed exactly as written (the themes.json effect values are the UI-SPEC contract values, unchanged).

## Issues Encountered

- The working tree carries pre-existing, orchestrator-owned edits to `.planning/STATE.md` and `.planning/ROADMAP.md` (Phase 43 execution start). Per the dispatch instruction they were not touched, updated or committed here; `git status --porcelain` after the promotion commit shows only those two files plus the orchestrator's untracked plan/UI-SPEC documents - nothing from this plan is left over.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- drum_machine_ui is live everywhere at once (grid card, variants.html, theme-preview option, themes.json entry) and its planned row is gone.
- `generate --check` is clean, so 43-03 (watchmaker_ui) can start from a consistent tree.
- Phase 46 still owns the single byte-baseline re-record; the two expected reds remain.

---
*Phase: 43-hardware-instruments-batch-3*
*Completed: 2026-12-10*

## Self-Check: PASSED
