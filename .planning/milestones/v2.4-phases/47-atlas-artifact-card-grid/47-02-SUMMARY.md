---
phase: 47-atlas-artifact-card-grid
plan: 02
subsystem: ui
tags: [static-site-generator, html-renderer, design-tokens, atlas, wcag-contrast, effect-signature, zero-dependency, node-esm]

# Dependency graph
requires:
  - phase: 47-01
    provides: "scripts/lib/atlas.mjs tracer (renderAtlasPage, ATLAS_CSS, page frame) and the registered atlas.html artifact"
provides:
  - "scripts/lib/atlas.mjs: the complete card anatomy (manifest palette strip, ten ordered token chips with engine-measured ink, metadata footer with type/radius/effect caption)"
  - "atlas.html: the regenerated committed atlas with 38 complete cards (45/45 artifacts, validate 0/0)"
affects: [47-03 contract tests and pin sweep, Phase 48 contrast mini-matrix and copy buttons, Phase 49 nav/llms, Phase 50 baseline re-record]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Chip ink as measured data: round2(contrastRatio(text, chip)) > round2(contrastRatio(background, chip)) ? text : background (strict > so background wins a rounded tie)"
    - "Fixed label map iterated by TOKEN_KEYS - never Object.keys of authored data"
    - "Effect caption delegated to the engine: resolveEffects -> effectSignature -> signatureText, no local re-derivation"

key-files:
  created: []
  modified:
    - scripts/lib/atlas.mjs
    - atlas.html

key-decisions:
  - "Colour chip ink recomputed per theme from the engine's contrast math; no per-token table and no hand adjustment"
  - "Font chips show only the first family in the dd text and carry the full stack in the code title; the radius chip shows the full canonical value"
  - "The Effect caption is the engine's own signatureText output, fed by resolveEffects and effectSignature over EFFECT_PATHS/EFFECT_DEFAULTS"

patterns-established:
  - "Atlas card: header (title, density badge, slug) -> palette strip -> dl.atlas-tokens (ten chips) -> dl.atlas-meta (Type, Radius, Effects)"
  - "Inline --chip/--chip-ink/--c are data carriers like .shelf-sw's --c; every other property is --kd-* chrome"

requirements-completed: [ATLAS-02, ATLAS-04]

# Metrics
duration: 12min
completed: 2026-12-13
---

# Phase 47 Plan 02: Atlas Card Anatomy Summary

**Every atlas card now carries the manifest palette strip, ten TOKEN_KEYS-ordered chips whose colour ink is the engine's measured max-contrast choice, and a metadata footer with the full type stack, radius and the engine's own effect-signature caption**

## Performance

- **Duration:** ~12 min
- **Completed:** 2026-12-13T02:39:15+08:00
- **Tasks:** 2/2
- **Files modified:** 2 (`scripts/lib/atlas.mjs`, `atlas.html`)

## Accomplishments

- Palette strip: one `aria-hidden` strip per card, one swatch per manifest palette hex in data order (no sort, no dedupe), each `title`'d with its hex.
- Ten chips per card in `TOKEN_KEYS` order with the fixed role labels (`Background` … `Font mono`), wrapped in `<dl class="atlas-tokens" aria-label="Tokens">`.
- Seven colour chips paint their canonical token (`--chip`) and take their ink (`--chip-ink`) from the engine's measured contrast between the card theme's text and background against that chip; strict `>` makes background win a rounded tie. For `imperial_ui` every choice reproduces the UI-SPEC's measured table exactly.
- Value chips: radius shows the full canonical value; font chips show the first family with the full stack in the code `title`; both dashed-outline `--kd-background`.
- Metadata footer per card: `Type` = full `fontSans`, `Radius` = full radius, `Effects` = `signatureText(effectSignature(...))` over `resolveEffects(...)` - verified byte-for-byte against a direct engine call for all 38 themes (`imperial_ui` reads `Signature: CRT · active: CRT, Grain, Motion`; neutral themes read `Signature: none · flat by design`).
- CSS appended to `ATLAS_CSS` exactly as the UI-SPEC Reference Stylesheet declares (palette, tokens, chip, meta); no earlier rule changed.

## Gates

| Gate | Before | After |
|------|--------|-------|
| `generate --check` | 45/45 up to date | 45/45 up to date |
| `validate --strict` | 0 errors, 0 warnings (38 entries / 42 pages / 38 folders) | 0 errors, 0 warnings (same counts) |
| `git status --porcelain -- "*.html" "*.json"` after generate | clean | only ` M atlas.html` (committed in task 2) |
| `KD_RECORD_BASELINE` | not set | never set; byte-baseline fixture untouched |

Structural counts in the regenerated page: 38 cards, 380 `data-token` chips (38 × 10), 38 palette strips, 266 colour chips (38 × 7) each with a `--chip-ink:#rrggbb` pair, 38 `dl.atlas-meta`, 38 `Signature: ` captions.

## Task Commits

Each task was committed atomically:

1. **Task 1: Palette strip and the ten-chip token grid with engine-measured ink** - `d43458b` (feat)
2. **Task 2: Metadata footer with the engine signature, regenerate and commit** - `1f12db4` (feat)

**Plan metadata:** this SUMMARY is committed separately as a docs commit.

## Files Created/Modified

- `scripts/lib/atlas.mjs` - Added `TOKEN_LABELS`, `renderChip`, `effectCaption`, the palette/chips/footer markup in `renderCard`, imports of `TOKEN_KEYS`/`TOKEN_SPEC`/`canonicalTokenValue`/`contrastRatio`/`round2`/`resolveEffects`/`EFFECT_PATHS`/`EFFECT_DEFAULTS`/`effectSignature`/`signatureText`, and the palette/tokens/chip/meta rules in `ATLAS_CSS`.
- `atlas.html` - Regenerated by `node scripts/catalog.mjs generate`; 38 complete cards.

## Decisions Made

- The ink comparison is applied to the rounded ratios with a strict `>`, exactly as the UI-SPEC tie-break sentence requires, so a tie deterministically yields the background ink.
- Chip order and labels iterate `TOKEN_KEYS`; `TOKEN_LABELS` is a frozen total map, never read via `Object.keys`.
- The font chip's full stack lives in the `code`'s `title` (matching the UI-SPEC anatomy example), while the visible value is the first family only.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

- `scripts/lib/page-effects.test.mjs:329` (`vocabulary: every declared custom property is engine-owned or a documented data alias`) is now red because the allowlist does not yet accept `--chip`/`--chip-ink`. This is the intended data-carrier design and 47-03's plan explicitly extends that allowlist (its `files_modified` includes `page-effects.test.mjs` and its must-have names "the page-effects custom-property alias allowlist"). Left untouched to keep 47-02 inside its file scope.
- The five documented pin reds remain, unchanged from 47-01's handoff: `artifacts.test.mjs:123/255/347`, `variants.test.mjs:67`, `page-effects.test.mjs:225`. `byte-baseline.test.mjs` keeps its single expected red (successor pins; 45 artifacts until Phase 50 re-records).

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- 47-03 can pin the finished card contract: `data-token` sequence equals `TOKEN_KEYS`, palette pairs, ink parity recomputed from `contrastRatio`/`round2`, and caption parity with the engine.
- All gates are green except the documented test pins; nothing in 47-02 blocks the sweep.

---

## Self-Check: PASSED

- `scripts/lib/atlas.mjs` - FOUND
- `atlas.html` - FOUND
- commit `d43458b` - FOUND
- commit `1f12db4` - FOUND
