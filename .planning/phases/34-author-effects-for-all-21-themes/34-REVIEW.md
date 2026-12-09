---
phase: 34-author-effects-for-all-21-themes
status: issues_found
depth: standard
scope:
  - themes.json
  - scripts/lib/effects.data.test.mjs
  - scripts/lib/themes.data.test.mjs
  - scripts/lib/theme-preview.mjs
  - scripts/lib/theme-preview.test.mjs
  - scripts/lib/themes.test.mjs
  - scripts/lib/page-effects.test.mjs
  - scripts/lib/byte-baseline.test.mjs
  - scripts/lib/fixtures/artifact-baseline.json
  - .gitignore
findings:
  critical: 0
  warning: 0
  info: 4
---

# Phase 34 Code Review

**Scope:** the hand-written sources and tests changed by Phase 34 (1 data file, 1 production module, 4 test files, the recorder note, the baseline fixture and `.gitignore`), reviewed against the diff `f7a2347..HEAD`. The 24 regenerated HTML artifacts are generated output, reviewed separately as the byte event (`34-04-SUMMARY.md`).

**Verdict:** no Critical or Warning findings. Four INFO observations.

## Findings

### IN-01: `KD_EFFECT_VARS` is baked into the page but no caption consumer reads it
- **File:** `scripts/lib/theme-preview.mjs` (`renderThemeRouteScript`)
- **Detail:** the caption derives variable names from `KD_EFFECT_PATHS`; `KD_EFFECT_VARS` is emitted for readout parity with the strip's engine data and for future tooling. It is dead weight in the page script today.
- **Disposition:** open (accepted; the plan's readout constants explicitly require it, and it keeps the baked set complete).

### IN-02: the global overlays' element opacity is always 1
- **File:** `scripts/lib/themes.mjs` (`EFFECTS_CSS`, unchanged this phase)
- **Detail:** the three atmosphere pseudo-elements stay mounted; their visible weight is the painted colour alpha (plus the animation's opacity swing on `body::before`), not element opacity. The UAT therefore measures alpha and records this explicitly.
- **Disposition:** open (accepted; documented in `34-05-SUMMARY.md`).

### IN-03: `effectSignature` resolves a positive-strength tie by family order
- **File:** `scripts/lib/theme-preview.mjs` (`effectSignature`)
- **Detail:** when two active families share the greatest positive strength the first in fixed order wins; the data gate G2 rejects such a tie by name before it can ship. The page fallback is deterministic rather than throwing on data the build would have rejected.
- **Disposition:** open (accepted; the gate is the enforcement point, the page is the safe reader).

### IN-04: `grain.noise` at the 0.05 floor paints a 0.00 alpha
- **File:** `themes.json` (`appliance_ui`, `wipeout_ui`)
- **Detail:** 0.05 x the 0.08 cap rounds to 0.00, so these supporting values are legal but visually null. The authored data is frozen by the recorded byte baseline; the UAT records the fact rather than hiding it.
- **Disposition:** open (accepted; within every band, no second byte event is permitted).

## Security notes (STRIDE cross-check)

- T-34-01: vectors only through closed allowlists; G1-G8 reject bands, ties, duplicates and clamps by name; `validate --strict` 0/0.
- T-34-02: the 21 rationale quotes were self-checked against the READMEs (21/21).
- T-34-03: one serialized signature derivation; a test re-derives all 21 themes from `resolveEffects`.
- T-34-04: route side effects pinned - 1 popstate, 1 select change, 2 history call sites, 0 storage, 1 `updateSignature` call.
- T-34-05/T-34-06: successor pins keep the same claims; the independent isolation/containing-block/iframe/determinism pins are unchanged.
- T-34-07/T-34-08: the fixture is recorder-written exactly once; the invariant checker is 12/12; the 24-HTML/2-JSON diff gates held.
- T-34-09/T-34-10: the sweep table is generated, every capture and scratch script is gitignored.
- T-34-SC: zero dependencies added.
