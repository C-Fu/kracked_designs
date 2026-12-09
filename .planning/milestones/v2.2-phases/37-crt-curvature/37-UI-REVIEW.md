# Phase 37 — UI Review

**Audited:** 2026-12-09
**Baseline:** `.planning/phases/37-crt-curvature/37-UI-SPEC.md` (curvature layer §2, layering/interop §3, preview demo §4, copy §6, UI considerations §7, safety §8)
**Screenshots:** captured over plain HTTP (dev server started for the audit and stopped afterwards) at 1440×900, 1280×800, 768×1024 and 320×568. Geometry, computed styles and state behaviour were also verified numerically in a headless browser; human visual judgment of the illusion itself is Phase 38 UAT (SC4).

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 3/4 | Caption exactly follows the §6 template from one shared formatter, but alpha values drop trailing zeros (`highlight 0` for a painted 0.002). |
| 2. Visuals | 3/4 | Recipe, layering and live demo are correct; the `3% / 4%` ellipse inverts to taller-than-wide at 320px (measured 11px vs 24.6px), and the effect is near-invisible at dark-theme authored values. |
| 3. Color | 3/4 | Fully token-derived with no new hues, but darkening a near-black background makes the shade source mathematically inert on dark themes; the known 4.43 residual and the cap-max drill remain acceptance items. |
| 4. Typography | 4/4 | No new size or weight: the caption reuses the 12px muted `.kit-fx-caption`, the strip reuses the existing 12/14px classes. |
| 5. Spacing | 4/4 | `-24px` overlay inset is the declared geometry exception; the demo uses the sibling sample metrics; no horizontal overflow at 320px (scrollWidth 305 ≤ 320). |
| 6. Experience Design | 3/4 | Live caption, reduce dim (0.35), print/forced-colors suppression and pointer-events:none all verified; caption update is not announced to assistive tech, and the reduce selector contract is split between engine and preview. |

**Overall: 20/24**

---

## Top 3 Priority Fixes

1. **Portrait ellipse inversion at 320px** — `border-radius: 3% / 4%` on the oversized overlay resolves to 11.0px horizontal vs 24.6px vertical at 320×568, so the UI-SPEC §2 silhouette "wider than tall" is false exactly at the declared 320px backstop. The corner arc is mostly off-screen at that width so the practical impact is small, but the documented intent is wrong and needs a decision before UAT: swap the pair under a narrow media query (e.g. `4% / 3%`) or amend the spec intent.
2. **Curvature is barely felt on the CRT-led dark themes (or the default demo)** — the shade is the theme background darkened 50%: `rgba(5,5,8,0.05)` over `#0a0910` changes each channel by < 1/255, and at the default theme (imperial 0.05 → 1.6px radius, 0.01 shade, highlight rounds to 0) `.kit-fx-curve` reads as a plain bordered box. Either rebalance the derivation toward the highlight / a contrasting pole, or record an explicit acceptance decision that this is the intended intensity.
3. **Caption polish and announcement** — format the three alphas at fixed 2 decimals (today `highlight 0` reads as "off" although the highlight is painted at 0.002) and put `aria-live="polite"` on `[data-curvature-caption]` so the theme-driven update is perceivable by screen-reader users.

---

## Detailed Findings

### Pillar 1: Copywriting (3/4)

- ✅ The caption is the exact UI-SPEC §6 template, produced by one exported formatter used both server-side and by the baked map: `Curvature: {strength} (radius {px}, shade {alpha}, highlight {alpha})` (`scripts/lib/theme-preview.mjs:489-491`; rendered `theme-preview.html:1710`, baked map `theme-preview.html:2056`) — the display cannot lie after cap tuning.
- ✅ Strip row label is `crt.curvature` and the CRT note reads "Scanlines, phosphor glow, bloom and curvature over one text panel." (`scripts/lib/theme-preview.mjs:104`; `theme-preview.html:1847-1857`).
- ⚠️ **WARNING (minor) C1:** numeric formatting is inconsistent: `Curvature: 0.05 (radius 1.6px, shade 0.01, highlight 0)` (`theme-preview.html:1710`). `round2` returns numbers interpolated raw, so a rounded-to-zero alpha prints `0` while a sibling prints `0.01`. Suggest fixed 2-decimal formatting for strength and alphas.

### Pillar 2: Visuals (3/4)

- ✅ `html::after` carries exactly the declared recipe: `inset: -24px`, `z-index: 1`, `pointer-events: none`, `border-radius: 3% / 4%`, radial-gradient shade, inset box-shadow highlight (`scripts/lib/themes.mjs:770-775`; emitted `index.html:173-183`, `theme-preview.html:1145`). Computed live at 1280px: `3% / 4%`, the gradient reading `--kdfx-curvature-shade`, shadow `inset 2px 2px 16px rgba(255,255,255,0.02)`.
- ✅ Layering is honest: overlay `z-index: 1` vs sticky theme bar `z-index: 10` (`theme-preview.html:1338`), viewer 50 (`index.html:66`), toast 60 (`index.html:2292`), reader in the top layer. `pointer-events` measured `none`; no filter/transform/mask/clip-path anywhere in the rule.
- ✅ The demo panel is token-pure and follows the theme live: after a scripted switch to yumeroom the measured `.kit-fx-curve` was `border-radius: 25.6px`, `box-shadow: inset 2px 2px 12.8px rgba(255,255,255,0.02)`, caption `Curvature: 0.4 (radius 12.8px, shade 0.04, highlight 0.02)`.
- ⚠️ **WARNING V1:** portrait inversion. Measured at 320×568 (overlay box 368×616): horizontal 3% = 11.0px, vertical 4% = 24.6px → taller than wide, the opposite of the UI-SPEC §2 parenthetical "elliptical: wider than tall". The same measurement at 1280×800 gives ~40px vs ~34px (wider than tall), so the documented shape holds only in landscape.
- ⚠️ **WARNING V2:** visibility at authored values. Cyberpunk (the strongest CRT signature, 0.5): shade `rgba(5,5,8,0.05)` over `#0a0910` ≈ 0.25/255 per channel; highlight `rgba(255,255,255,0.02)` ≈ 5/255. At the default theme imperial (0.05) the demo is almost indistinguishable from a plain bordered box. Honest per contract, but "curvature must be felt, not masked" (37-CONTEXT §Specific Ideas) is not demonstrated by the default state of the preview.

### Pillar 3: Color (3/4)

- ✅ No new palette: the shade is derived from the rebaked `--kdfx-background` (`CURVATURE_DARKEN = 0.5`, `scripts/lib/themes.mjs:652,660-673`), the highlight is the declared white at low alpha. Accent usage is untouched, so the 60/30/10 balance is unchanged; the overlay adds only a rim tint.
- ✅ Light themes are genuinely covered: yumeroom (light, `#f6f2ec`, 0.4) emits `rgba(123,121,118,0.04)` → about 5/255 per channel at the rim, which is the derivation working as designed (`themes.json:152,170`).
- ⚠️ **WARNING K1:** the same derivation is inert on dark backgrounds (darkening a near-black colour toward black). Since every CRT-led theme is dark, the visible part of curvature on those themes is the white highlight, not the shade. This weakens the "tube" read and makes the shade source nearly free in the contrast model.
- ℹ️ **INFO K2 (pre-existing, not introduced by this phase):** the pinned residual `first_order_ui/label-on-accent 4.43` (min 4.5) is still below threshold with sign-off, and the cap-max sensitivity drill reports 21/21 themes failing some pair (tightest 2.25:1). At cap max the contrast budget is already exhausted, so raising the cap to make curvature visible is not free; this is an explicit Phase 38 acceptance decision, not a defect of this phase.

### Pillar 4: Typography (4/4)

- ✅ No new size or weight in the curvature surface: the caption is `.kit-fx-caption` (12px, muted, `scripts/lib/theme-preview.mjs:339`), the strip row reuses `.kit-effect-name/.kit-effect-value/.kit-effect-cap/.kit-effect-var` (12/14px, lines 329-332), and the three derived names are `<code class="kit-effect-var">` like every other var (`theme-preview.html:1852-1855`).
- No issue. The only typographic nit is numeric formatting, filed under Copywriting (C1).

### Pillar 5: Spacing (4/4)

- ✅ The one geometry exception is declared and used as declared: `inset: -24px` (UI-SPEC §2/§5; `themes.mjs:771`).
- ✅ `.kit-fx-curve` matches the sibling samples: `min-height: 96px`, `padding: 16px`, same grid placement pattern as `.kit-fx-crt`/`.kit-fx-grain` (`theme-preview.mjs:340,344,345`).
- ✅ No layout regression: at 320px the preview's scrollWidth was 305 ≤ 320 (no horizontal overflow from the fixed oversize overlay), and the strip row keeps its existing 8/16px gap rhythm (`theme-preview.mjs:326-328`).

### Pillar 6: Experience Design (3/4)

- ✅ State coverage verified live: theme switch updates strip value and caption in one `apply()` (`theme-preview.mjs:1206-1213`); the Reduce effects control sets the bare attribute and the fourth overlay dims to computed `opacity: 0.35` (measured; `theme-preview.mjs:368-371`, `theme-preview.html:1411-1416`); print and forced-colors both compute `display: none` for `html::after` (measured; `themes.mjs:805-810`). Curvature is static, so there is no reduced-motion concern.
- ✅ No pointer capture, no clipping, no scroll cost; the overlay is decorative (`content: ""`) and does not affect the accessibility tree.
- ⚠️ **WARNING E1 (a11y, minor):** `[data-curvature-caption]` is updated with `textContent` (`theme-preview.mjs:1039-1047`) but has no `aria-live` and is not focused, so the change is silent for screen-reader users. The strip values share the pre-existing behaviour, but this is the new live region the phase adds.
- ⚠️ **WARNING E2 (minor, pre-existing contract split):** the engine's pause rule keys on `:root[data-reduce-effects="true"]` (`themes.mjs:811`) while the preview's JS sets the bare attribute and the dim rule keys on presence (`theme-preview.mjs:368`; `theme-preview.html:2320`). The preview works only because it ships its own presence-based pause rule; the curvature dim now depends on that split. Worth aligning the selector value one day.

---

## Notes (not scored)

- The code review's WR-01 applies unchanged from a UI perspective: no test pins the curvature-specific declarations (`border-radius`, the gradient, the box-shadow) or `html::after`'s membership in the print/forced-colors lists. The overlay's *shared* declarations are pinned; the three that actually paint curvature are not (`37-REVIEW.md` WR-01).
- Registry audit: no third-party component registries — the UI-SPEC declares `Tool: none` and `components.json` in this repo is the project's own component manifest (`schemaVersion 1.0`), not a shadcn/registry config. 0 registry blocks checked, no flags.
- Gates re-run during this audit: five effect suites 173/173 pass; `catalog.mjs generate --check` 26/26; `catalog.mjs validate --strict` 0 errors / 0 warnings. The byte-baseline red is excluded by the phase's own criteria (Phase 38 re-record).
- Screenshots saved under `.planning/ui-reviews/37-crt-curvature/` (gitignored by the existing `.planning/ui-reviews/.gitignore`): `desktop-1280-imperial.png`, `desktop-1280-cyberpunk.png`, `mobile-320-cyberpunk.png`, `mobile-320-yumeroom.png`, `desktop-1440-index.png`, `tablet-768-components.png`.

---

## Files Audited

- `.planning/phases/37-crt-curvature/37-UI-SPEC.md`, `37-CONTEXT.md`, `37-VERIFICATION.md`, `37-REVIEW.md`, `37-01-SUMMARY.md`, `37-02-SUMMARY.md`, `37-03-SUMMARY.md`
- `themes.json` (per-theme values; `themes.json:5,20,152,170,270,285` etc.)
- `scripts/lib/themes.mjs` (`curvaturePaint`, `EFFECTS_CSS` overlay rules and media guards, `effectOverlaySources`, `worstCaseContrast`)
- `scripts/lib/theme-preview.mjs` (`EFFECT_DEMO_CSS`, `capLabel`, `curvatureCaption`, `EFFECT_DERIVED_VARS`, CRT sample, `REDUCE_EFFECTS_CSS`, baked `KD_CURVATURE`, updater, `apply`)
- Generated artifacts: `index.html`, `theme-preview.html`, `components.html` (rendered capture)
