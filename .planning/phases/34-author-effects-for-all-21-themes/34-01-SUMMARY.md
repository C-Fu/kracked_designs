---
phase: 34-author-effects-for-all-21-themes
plan: 01
subsystem: ui
tags: [themes, effects, authored-data, data-gates, node-test, rationale]

# Dependency graph
requires:
  - phase: 33-page-application-wiring
    provides: pageTheme, renderPageEffectCss, EFFECT_READER_RESET_CSS (plan 33-01/02)
provides:
  - 21 authored effect vectors in themes.json (effects as the last key of every theme object)
  - scripts/lib/effects.data.test.mjs - the G1-G8 data-acceptance gates
  - scripts/lib/themes.data.test.mjs - the conditional exact-key successor pin
affects: [34 byte-moving event, 35 safety proofs]

# Actuals (#2632)
actuals:
  tokens: 41000
  tasks: 3
  commits: 2

tech-stack:
  added: []
  patterns:
    - "effects is the last key of every theme object so canonical JSON key order stays deterministic"
    - "Every gate iterates EFFECT_PATHS or the manifest order and imports the engine tables - never Object.keys of authored data"
    - "Signature = the strictly greatest positive family strength, else the first active family (enum-only identity)"

key-files:
  created:
    - scripts/lib/effects.data.test.mjs
  modified:
    - themes.json
    - scripts/lib/themes.data.test.mjs

key-decisions:
  - "Four flat themes (metro_ui, blueprint_cad_ui, financial_audit_ui, cyberpunk_light_ui): each README supports having no atmosphere at all, and zero is a valid identity."
  - "Box is a signature only on box-only themes: box carries enums and no numeric strength, so any supporting numeric would outrank it by the locked derivation."
  - "imperial_ui was authored first as the tracer and kept unchanged; the G1-G8 gates forced no revision."

patterns-established:
  - "Data-acceptance suite driven by the real themes.json + mockups.json at module scope, one test per gate, failures naming theme + path + value"
  - "Red-before-green evidence: the gates were run against the pre-authoring tree and failed on G6 (one signature) and G8 (no effects key)"

requirements-completed: []

coverage:
  - id: D1
    description: "21 README-led effect vectors authored within every band"
    verification:
      - kind: unit
        ref: "scripts/lib/effects.data.test.mjs#G1-G3, G5-G8"
        status: pass
      - kind: command
        ref: "node scripts/catalog.mjs validate --strict"
        status: pass
    human_judgment: true
    rationale: "Family choice per theme is design judgement; the rationale table is the review surface."
  - id: D2
    description: "Sparsity/duplicate/signature gates ship as data in tests"
    verification:
      - kind: unit
        ref: "scripts/lib/effects.data.test.mjs#G4 flat themes, G5 pairwise-distinct, G6 signature distribution"
        status: pass
    human_judgment: false
  - id: D3
    description: "Rationale table with verbatim README quotes, counts line and gate table"
    verification:
      - kind: command
        ref: "%TEMP%\\opencode\\34-rationale-check.cjs"
        status: pass
    human_judgment: false

duration: 55min
completed: 2026-12-09
status: complete
---

# Phase 34 Plan 01: Author Effects for All 21 Themes Summary

**All 21 themes now carry README-led effect vectors - one strictly-greatest signature family each, at most three active families, four intentionally flat themes - enforced by the new G1-G8 data gates.**

## Performance

- **Duration:** 55 min
- **Tasks:** 3
- **Files modified:** 3 (1 data file, 1 new test file, 1 successor pin)

## Accomplishments
- `themes.json`: every theme object ends with an `effects` key (`{}` for the four flat themes), written through the closed `EFFECT_SPEC` allowlists with 2-decimal strengths.
- `scripts/lib/effects.data.test.mjs` (new): exactly one test per gate G1-G8, driven by the real `themes.json` + `mockups.json`, iterating `EFFECT_PATHS`, importing `EFFECT_SPEC`/`EFFECT_DEFAULTS`/`EFFECT_CAPS`/`resolveEffects`/`renderEffectDeclarations`/`isNeutralEffects`/`round2`/`loadThemes`/`themeEntries` from `./themes.mjs`.
- `scripts/lib/themes.data.test.mjs`: the exact-key pin is now the conditional successor - `[...TOKEN_KEYS, 'effects']` when `effects` is present, `[...TOKEN_KEYS]` otherwise - plus "effects is the last key".
- Red-before-green evidence: with only the tracer theme authored, the gate file failed G6 (`signature distribution: {"crt":1}`) and G8 (`cyberpunk_ui has no effects key`). G4 passed vacuously on the all-neutral tree (an unauthored theme is flat by definition, so a minimum-of-3 gate cannot be red there); a separate in-memory corruption drill (metro_ui + blueprint_cad_ui given effects) reduced the flat set to 2 and made G4 fail as required. The full red run is saved at `%TEMP%\opencode\34-01-gate-red.txt`.

## Effect Rationale

| Theme | README evidence | Signature | Supporting | Authored effects | Why this is the theme |
|-------|-----------------|-----------|------------|------------------|-----------------------|
| `cyberpunk_ui` | Design Language & System: "lit from nowhere by yellow and violet glows" | CRT | Grain, Motion | crt.scanlines=0.25, crt.glow=0.55, crt.bloom=0.45, grain.vignette=0.20, motion.kind=flicker, motion.intensity=0.10 | The HUD's yellow/violet glow and radial vignette are the whole atmosphere, so CRT glow leads with a flicker as the live-terminal tell. |
| `first_order_ui` | Design Language & System: "The only texture is the CRT layer: a repeating linear-gradient scanline and a vertical aperture-grille pattern" | CRT | Box, Motion | box.style=hard, crt.scanlines=0.50, crt.glow=0.30, crt.bloom=0.20, motion.kind=flicker, motion.intensity=0.10 | Film-bridge hardware: aperture-grille scanlines over a hard chassis edge, with a strobe flicker for the alert state. |
| `gundam_ui` | Design Language & System: "a hard unblurred offset shadow instead of elevation" | Box | none | box.style=hard | The drafting sheet is ink outline plus a hard offset shadow - a squared, unblurred box treatment and nothing atmospheric. |
| `harry_potter_moodboard_ui` | Design Language & System: "Nothing is flat: parchment is a layered radial and linear gradient" | Grain | Box | box.style=bevel, grain.noise=0.15, grain.vignette=0.15 | Parchment is a layered gradient with a paper tooth, so grain leads; the embossed seal earns a bevel. |
| `metro_ui` | Design Language & System: "Every tile is a solid colour field; nothing sits on a card, nothing floats, and nothing is rounded." | none | none | none | Flat by design: the Start screen is solid colour fields, no cards, no float and no rounding - the zero identity is the design. |
| `shoes_ui` | Design Language & System: "procedural CSS patterns (mesh dots, diagonal ribs, twill) rather than imagery" | Grain | Box, Motion | box.style=bevel, grain.noise=0.20, grain.vignette=0.10, motion.kind=pulse, motion.intensity=0.10 | Mesh dots and twill are procedural textures, so grain leads, with a synth-driven pulse and seamed bevel plates. |
| `teenage_engineering_ui` | Design Language & System: "shadows are short and hard" | Box | none | box.style=bevel, box.corner=rounded | A single appliance chassis with milled seams and hard key shadows: bevel and rounded corners, no atmosphere. |
| `yumeroom_ui` | Density & Materials: "glass is a cyan-to-transparent gradient plus an animated .holo-scanlines overlay" | CRT | Box, Motion | box.corner=rounded, crt.scanlines=0.40, crt.glow=0.25, crt.bloom=0.20, motion.kind=pulse, motion.intensity=0.10 | The CRT television and animated holo-scanlines are the digital layer over a rounded kawaii bezel, with a gentle pulse. |
| `tape_deck_ui` | Density & Materials: "both with a real dB scale and a needle whose rotation is recomputed from the cost model" | Motion | Box, Grain | box.style=bevel, grain.noise=0.10, motion.kind=roll, motion.intensity=0.25 | A running tape machine: reels and VU needles move, so motion leads, over brushed bevel plates and tape hiss. |
| `blueprint_cad_ui` | Design Language & System: "There is no depth anywhere: no shadow inside the drawing, no radius inside the sheet" | none | none | none | Flat by design: a plotted drawing with hairlines only and no depth anywhere. |
| `financial_audit_ui` | Density & Materials: "Fills are flat (#ffffff, #000000, #fff01f), borders are 2px or 4px solid black with no radius" | none | none | none | Flat by design: paper and ink with flat fills and square black rules - effects would be decoration on a dossier. |
| `appliance_ui` | Density & Materials: "with a 2.4s opacity pulse" | Motion | Box, Grain | box.style=bevel, grain.noise=0.05, motion.kind=pulse, motion.intensity=0.15 | Braun hardware: beveled keys and a blinking status LED, so the pulse leads and the chassis stays square. |
| `executive_briefing_ui` | Density & Materials: "Depth is paper, not glass" | Grain | none | grain.noise=0.10 | A confidential brief on museum paper - the only atmosphere is the paper tooth itself. |
| `imperial_ui` | Design Language & System: "a faint RGB-tinted scanline overlay" | CRT | Grain, Motion | crt.scanlines=0.35, crt.glow=0.45, crt.bloom=0.30, grain.vignette=0.10, motion.kind=flicker, motion.intensity=0.15 | The console is set dressing: a scanlined CRT with vector bloom, vignette and a klaxon flicker. |
| `telemetry_rack_ui` | Design Language & System: "The CRT is a layer, not a background" | CRT | Grain, Motion | crt.scanlines=0.45, crt.glow=0.40, crt.bloom=0.10, grain.vignette=0.20, motion.kind=pulse, motion.intensity=0.15 | Everything is phosphor on a real CRT layer - scanlines and glow lead, with a never-settling pulse. |
| `irix_ui` | Design Language & System: "The bevel is the entire design system" | Box | none | box.style=bevel | Motif widgets are four bevel borders and nothing else - the bevel is the entire identity. |
| `plc_hmi_ui` | Design Language & System: "that reads as an LCD cut into the metal" | CRT | Box, Motion | box.style=bevel, box.corner=rounded, crt.scanlines=0.30, motion.kind=flicker, motion.intensity=0.10 | An LCD sunk into a cabinet bezel: scanlines lead, with rounded hardware corners and an alarm flicker. |
| `stratcom_ui` | Design Language & System: "a rotating radar sweep" | Motion | CRT, Grain | crt.scanlines=0.15, grain.noise=0.05, motion.kind=flicker, motion.intensity=0.30 | A scanning command display - radar sweep, blinking beacon, pulsing quorum - so motion carries the identity. |
| `rackmount_ui` | Design Language & System: "sits on a scanline-and-vignette backdrop" | CRT | Box, Grain | box.style=bevel, crt.scanlines=0.25, grain.vignette=0.20 | A faceplate on a scanline-and-vignette backdrop: CRT atmosphere over milled bevel bays. |
| `wipeout_ui` | Density & Materials: "hard offset motion of 3 to 6px on hover and selection" | Motion | Grain | grain.noise=0.05, motion.kind=roll, motion.intensity=0.10 | Print-design menus with hard offset motion on hover - motion leads, over a faint paper noise. |
| `cyberpunk_light_ui` | Density & Materials: "flat fills, 1px ink borders, solid black slabs" | none | none | none | Flat by design: the matte sibling has no glow to add - ink borders and solid black slabs carry it. |

Flat-theme justification (one per flat row): `metro_ui` - solid colour fields, nothing floats, nothing rounded; `blueprint_cad_ui` - hairlines only, "no depth anywhere"; `financial_audit_ui` - flat paper-and-ink fills, no radius; `cyberpunk_light_ui` - the matte sibling of the glowing HUD, value stepping instead of light.

21 themes · 4 flat (metro_ui, blueprint_cad_ui, financial_audit_ui, cyberpunk_light_ui) · signatures: Box 3 · CRT 7 · Grain 3 · Motion 4 · max active families 3 · max strength 0.55

| Gate | Measured | Threshold | Verdict |
|------|----------|-----------|---------|
| max strength | `0.55` | ≤ 0.60 | pass |
| flat themes | `4` | ≥ 3 | pass |
| max active families | `3` | ≤ 3 | pass |
| distinct signatures | `4` | ≥ 3 | pass |
| duplicate non-flat vectors | `0` | 0 | pass |
| resolve→render clamps | `0` | 0 | pass |

## Task Commits

1. **Task 1: One theme end-to-end (tracer)** - `ea0c724` (feat)
2. **Task 2: All 21 vectors and the G1-G8 data gates** - `026973e` (feat)
3. **Task 3: The rationale table, counts line and gate table** - committed with this SUMMARY (docs)

## Files Created/Modified
- `themes.json` - 21 authored `effects` objects, each the last key of its theme object.
- `scripts/lib/effects.data.test.mjs` - the G1-G8 data-acceptance suite (new).
- `scripts/lib/themes.data.test.mjs` - the conditional exact-key successor pin.

## Decisions Made
- Flat set is four themes, not the minimum three: each flat README explicitly describes a design with no atmosphere, so the honest identity is zero.
- Box-signature themes are box-only by construction: box has no numeric strength, so the locked derivation would hand the signature to any supporting family with a positive value.
- Distinctness was designed in: every non-flat vector differs in at least one resolved value (the two box-hard candidates were separated by making `financial_audit_ui` flat, which its README supports).

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
- The plan's red-before-green expectation named G4/G6; measured reality is G6/G8 (G4 is a minimum gate and passes on an all-neutral tree). G4's non-vacuity was proven separately with a corruption drill. No gate was weakened.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- The data is authored and gate-green; the byte-moving event (plan 04) and the successor pins (plan 03) are the remaining work.
- `themes.json` now emits effects through Phase 33's wiring, so the 24 HTML artifacts will move exactly once at regeneration.

## Self-Check: PASSED
