# Requirements: kracked_designs

**Defined:** 2026-12-09
**Core Value:** Anyone (human or AI) landing on the repo can go from "which mockup looks like what I need" to "here is its prompt, design language, palette, components, and live preview" in one click — because every mockup is catalogued, previewable, and documented consistently.

## v1 Requirements

Requirements for milestone v2.1 Theme Effects. Each maps to roadmap phases (numbering continues from v2.0: phases start at 31).

### Effect Engine

- [ ] **EFFECT-01**: `themes.json` themes may carry an optional `effects` object with exact-set per-family validation: box (`style` hard|soft|bevel, `corner` sharp|rounded), CRT (`scanlines`, `glow`, `bloom`), grain (`noise`, `vignette`), motion (`kind` flicker|roll|pulse plus intensity) — numeric strengths are finite, in [0,1], rounded to 2 decimals; enums are closed frozen allowlists; absent fields resolve to neutral defaults. Invalid values are rejected with a named error (never clamped), validated through the same named-failure path as tokens.
- [ ] **EFFECT-02**: The engine maps authoring strengths through exported per-family safety caps (scanline alpha ≤ .15, grain ≤ .08, vignette ≤ .25, glow blur ≤ 10px, motion opacity swing ≤ .05 at ≤ .5 Hz) and renders deterministic pure-CSS effect output: `--kdfx-*` custom properties emitted inside complete per-theme blocks (a neutral theme emits nothing; once any theme has effects every theme block is complete so nothing bleeds across switches), plus one static `EFFECTS_CSS` rule layer using at most four fixed `pointer-events:none` pseudo-element overlays and leaf-only treatments. No image/SVG/canvas assets, no authored string ever interpolated into CSS.

### Page Application

- [ ] **EFFECT-03**: Every generated page receives its page theme's effects: each `variants.html` uses its own theme, `theme-preview.html` the selected theme, root `index.html` and `components.html` the default theme (`imperial_ui`) via one `pageTheme()` rule threaded from `artifacts.mjs`. `filter`/`backdrop-filter`/`transform`/`will-change` are never set on `html`/`body`/ancestors of fixed UI, so the viewer, reader drawer, sticky bars and theme select keep working; mockup iframes are untouched (separate documents) and reader content gets a treatment reset so README text stays plain and readable.

### Preview

- [ ] **EFFECT-04**: `theme-preview.html` demonstrates the effects: one section per family (box, CRT, grain, motion) plus effect parameter rows in the strip keyed `data-effect` (never `data-token`, so the 10-token and 8-contrast pins stay intact), all derived from the engine's `EFFECT_PATHS`, updating on theme switch.

### Safety & Accessibility

- [ ] **EFFECT-05**: Effects can never silently defeat the contrast gate: a composited worst-case-overlay contrast test re-runs the engine's own contrast math over all 21 themes and asserts AA holds. A visible "Reduce effects" pause control disables animation and tones overlays down (WCAG 2.2.2). Flash-safety caps hold (≤ .5 Hz, swing ≤ .05, thin areas only, never saturated red). Ignoring `prefers-reduced-motion` for animation remains an explicitly recorded, accepted deviation (not silently unguarded: the caps and pause control are the mitigations).

## v2 Requirements

Deferred to a future release. Tracked but not in the current roadmap.

- **CATL-14**: A self-hosted copy of the fonts/CDN assets so previews work fully offline
- **THEME-13**: Retrofit the root catalogue/reader pages onto the theme engine's token vocabulary
- **EFFECT-06**: Honor `prefers-reduced-motion` by default and retire the pause-control workaround
- **EFFECT-07**: Real CRT curvature/barrel distortion (would need more than CSS gradients)

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| SVG `feTurbulence` / PNG noise / canvas grain | No image or filter assets; layered gradients are the honest CSS-only option |
| `filter`/`backdrop-filter`/`transform` on html/body/ancestors | Forms a containing block that breaks fixed viewer, drawer and sticky bars |
| Animated `background-position`/`filter`/`box-shadow` on full-screen layers | Repaint cost; animate only opacity/transform |
| `*::before { content:"" }` for "every element" | Breaks tables/inline layout/replaced elements; the effect budget is four fixed overlays + static leaf rules |
| Neumorphism, RGB shift on text, >3 Hz strobe or saturated-red flashes | Illegibility, nausea and seizure risk |
| Per-element effect classes or a JS effect engine | Global CSS layers are the locked mechanism |
| Effects inside mockup iframes | Frozen mockup HTML; iframe is a separate document |
| npm CSS tooling (Tailwind, Sass, PostCSS, effect libraries) | Zero-dependency constraint |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| EFFECT-01 | TBD | Pending |
| EFFECT-02 | TBD | Pending |
| EFFECT-03 | TBD | Pending |
| EFFECT-04 | TBD | Pending |
| EFFECT-05 | TBD | Pending |

**Coverage:**
- v1 requirements: 5 total
- Mapped to phases: 0 (roadmap not yet created)
- Unmapped: 5 (expected until roadmap)

---
*Requirements defined: 2026-12-09*
*Last updated: 2026-12-09 after v2.1 definition*
