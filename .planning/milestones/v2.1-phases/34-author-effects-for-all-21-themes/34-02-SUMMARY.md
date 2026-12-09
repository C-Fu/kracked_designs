---
phase: 34-author-effects-for-all-21-themes
plan: 02
subsystem: ui
tags: [theme-preview, effects, signature-caption, kd-effects, node-test]

# Dependency graph
requires:
  - phase: 34-author-effects-for-all-21-themes
    provides: 21 authored effect vectors in themes.json (plan 34-01)
provides:
  - effectSignature() and signatureText() - one derivation shared by the Node render and the page
  - the #effects-signature caption in the effects strip, updated from KD_EFFECTS in apply()
  - baked KD_EFFECT_PATHS / KD_EFFECT_DEFAULTS / KD_EFFECT_VARS in the route script
affects: [34 byte-moving event, 34 browser sweep, 35 safety proofs]

# Actuals (#2632)
actuals:
  tokens: 28000
  tasks: 2
  commits: 2

tech-stack:
  added: []
  patterns:
    - "One pure function serialized into the page (toString) rather than a second hand-written formula"
    - "Caption reads only the baked KD_EFFECTS map; KD_THEMES stays token-only for the editor and its export"

key-files:
  created: []
  modified:
    - scripts/lib/theme-preview.mjs
    - scripts/lib/theme-preview.test.mjs

key-decisions:
  - "effectSignature and signatureText both carry self-contained ES5 bodies (the label map lives inside signatureText) so their serialized source runs in the page unchanged."
  - "KD_EFFECT_DEFAULTS is baked as the nested EFFECT_DEFAULTS shape, so the page derivation and the Node derivation read the same engine table."
  - "data-signature and data-active carry family keys (crt, 'box, crt, grain'); the visible copy carries display names (CRT, 'Box, CRT, Grain')."

patterns-established:
  - "Extract a serialized function's source and assert on its exact literal (labels, flat string, separator), not on a whole-script snapshot"

requirements-completed: []

coverage:
  - id: D1
    description: "The signature caption exists once after the effect rows, server-rendered, and updates from KD_EFFECTS on switch"
    verification:
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#signature caption: one constant line after the effect rows, derived from the baked KD_EFFECTS"
        status: pass
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#signature agreement: the baked KD_EFFECTS derivation equals a fresh resolveEffects derivation for all 21 themes"
        status: pass
    human_judgment: false
  - id: D2
    description: "Contract pins: one derivation, KD_EFFECTS only, one apply call, no new listener/history/storage, exact copy, unchanged row counts"
    verification:
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#signature order / reads KD_EFFECTS only / wiring / copy constants / editor note / strip counts"
        status: pass
    human_judgment: false

duration: 40min
completed: 2026-12-09
status: complete
---

# Phase 34 Plan 02: Signature Caption Summary

**The effects strip now names each theme's identity in one caption line - `Signature: CRT · active: Box, CRT, Grain` - built by the same serialized derivation that runs in Node and in the page, from the already-baked `KD_EFFECTS` map.**

## Performance

- **Duration:** 40 min
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments
- `effectSignature(effectsByPath, paths, defaults)` - family order from `paths`, family strength = max numeric path, active = strength > 0 or non-default enum, signature = strictly greatest positive else first active. `signatureText(signature, active)` - the exact UI-SPEC copy with the fixed `Box/CRT/Grain/Motion` labels and the flat string.
- `renderTokenStrip` appends one `<p class="kit-note" id="effects-signature" data-signature data-active>` directly after the nine effect rows, server-rendered for the default theme.
- `updateSignature(next)` is cached on `#effects-signature`, reads `KD_EFFECTS` (fallback `KD_EFFECTS[def]`), and is called exactly once from `apply()` after the `data-theme` write, beside `updateEffects(next)`.
- `renderThemeRouteScript` bakes `KD_EFFECT_PATHS`, `KD_EFFECT_DEFAULTS` and `KD_EFFECT_VARS` beside `KD_EFFECTS`, and serializes both new functions into the helpers.
- The editor note gains exactly the one amendment: `Effects follow the selected theme, not these edits. The export covers tokens only.`
- Seven new contract tests (theme-preview suite 58/58) pin agreement with a fresh `resolveEffects` derivation for all 21 real themes, fixed family order, `KD_EFFECTS`-only reads, one apply call, no new listener/history/storage, exact copy constants and unchanged strip counts.

## Task Commits

1. **Task 1: One caption end-to-end (tracer)** - `49cdb90` (feat)
2. **Task 2: Contract pins** - `ee6b372` (test)

## Files Created/Modified
- `scripts/lib/theme-preview.mjs` - `effectSignature`, `signatureText`, the caption markup, `updateSignature` wiring, baked readout constants, the editor-note amendment.
- `scripts/lib/theme-preview.test.mjs` - the caption contract pins.

## Decisions Made
- Both new functions are ES5-bodied and self-contained so `toString()` serialization is faithful; `signatureText` owns its label map.
- `data-active` uses family keys (the machine form) while the visible copy uses display names.
- No new CSS: the caption reuses `.kit-note`; `KIT_CSS` and `EFFECT_DEMO_CSS` are untouched.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
- None in this plan's scope. The full suite is expected red until the successor pins (plan 03) and the single re-record (plan 04); this plan's own suite is green.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- `theme-preview.html` will regenerate with the caption in plan 04's one byte event.
- Plan 05's sweep can read `#effects-signature` and `KD_EFFECTS` from the live page.

## Self-Check: PASSED
