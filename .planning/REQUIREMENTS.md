# Requirements: kracked_designs

**Defined:** 2026-12-09
**Core Value:** Anyone (human or AI) landing on the repo can go from "which mockup looks like what I need" to "here is its prompt, design language, palette, components, and live preview" in one click — because every mockup is catalogued, previewable, and documented consistently.

## v1 Requirements

Requirements for milestone v2.2 Unified Themes. Each maps to roadmap phases (numbering continues from v2.1: phases start at 36).

### Unified Vocabulary

- [ ] **THEME-13**: Every generated HTML artifact (root `index.html`, 21 `variants.html`, `components.html`, `theme-preview.html`) uses only the theme engine's `--kd-*` vocabulary: the legacy `:root` blocks in `render.mjs`, `reader.mjs`, `components.mjs` and `variants.mjs` are deleted, a repo-wide pin proves zero remaining references to the ten legacy names, every `var(--kd-*)` a page uses is declared by that page's own block, and all pages follow the `pageTheme` policy (variants → own theme via `data-theme`, root/components → default `:root` block, preview → all 21). `--c`/`--cell-color` per-item data aliases and the `::backdrop` scrim literal remain documented exceptions.
- [ ] **THEME-16**: The accent role split is a documented ledger enforced by tests: links/actions use `--kd-accent`; focus indicators use `--kd-accent-alt`; status badges keep a neutral outlined treatment independent of theme hue (so `matched` never reads as an error on red/yellow themes). Hard-coded dark-assumption literals are removed or made theme-relative so the six light themes remain legible.
- [ ] **THEME-17**: The migration lands as attributable steps: each step's artifact delta is stated and reviewed (`git diff --stat` against the architecture ledger), every intermediate step is self-consistent at `generate --check` 26/26 with `catalogue.json`/`components.json` byte-identical, and exactly one final `KD_RECORD_BASELINE=1` re-record is made under the written attribution rule (every changed hash attributable; JSON entries unchanged; index exception updated). The byte-baseline test is excluded from interim gates while expected red.

### CRT Curvature

- [ ] **EFFECT-07**: `crt.curvature` is a validated engine parameter (finite [0,1], 2dp, default 0, neutral emits nothing, complete per-theme blocks, closed-set exact validation, capped by `EFFECT_CAPS`), painted solely on `html::after` (the fourth fixed `pointer-events:none` overlay) using gradients, an elliptical `border-radius` and an inset `box-shadow` only — never `filter`/`transform`/`mask`/`clip-path` on ancestors, never image assets, never content clipping, never pointer capture. It joins `effectOverlaySources`/`ALPHA_CAP` with its maximum alpha, is included in the print/forced-colors suppression and `data-reduce-effects` lists, gets a preview strip row and CRT-section demo, and the composited contrast proof covers it. The cap is tuned at acceptance; any remaining contrast residual requires explicit human sign-off (never re-thresholded).

## v2 Requirements

Deferred to a future release. Tracked but not in the current roadmap.

- **CATL-14**: A self-hosted copy of the fonts/CDN assets so previews work fully offline
- **EFFECT-06**: Honor `prefers-reduced-motion` by default and retire the pause-control workaround
- **EFFECT-08**: True geometric CRT warping (displacement/WebGL) if ever acceptable with the fixed-UI constraints
- **THEME-18**: Theme-aware status badge colouring (if the neutral treatment ever proves insufficient)

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| CSS alias layer (`--bg: var(--kd-background)`) | Keeps two vocabularies alive and hides missed pages; the artifact set is generated, so one atomic rename is safer |
| Renaming `--c`, `--cell-color` | They are per-item data values, not design tokens |
| `filter`/`transform`/`mask`/`clip-path` for curvature | Re-parents fixed UI / creates stacking contexts; gradients + elliptical radius + inset shadow are the allowed recipe |
| Clipping page content to a curved shape | Content and fixed chrome must stay fully usable |
| Chromatic aberration, animated curvature, page-scale bezel, power on/off | Gimmick effects that hurt legibility or determinism |
| Theming the mockup iframe interior or its white stage base | Mockup HTML is frozen; iframe is a separate document |
| Bundlers, frameworks, or npm dependencies | Zero-dep stock-Node constraint carried from v1.0 |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| THEME-13 | TBD | Pending |
| THEME-16 | TBD | Pending |
| THEME-17 | TBD | Pending |
| EFFECT-07 | TBD | Pending |

**Coverage:**
- v1 requirements: 4 total
- Mapped to phases: 0 (roadmap not yet created)
- Unmapped: 4 (expected until roadmap)

---
*Requirements defined: 2026-12-09*
*Last updated: 2026-12-09 after v2.2 definition*
