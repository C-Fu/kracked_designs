# Phase 37: CRT Curvature - Context

**Gathered:** 2026-12-09
**Status:** Ready for planning

<domain>
## Phase Boundary

`crt.curvature` is a validated engine parameter rendered as a CSS-only curvature illusion on `html::after`, included in the composited contrast proof, demonstrated in the preview, and authored per theme as part of the CRT signature. Closed-set validation (finite [0,1], 2dp, default 0, neutral emits nothing, complete blocks), capped by `EFFECT_CAPS`, painted solely via gradients, elliptical border-radius and inset box-shadow (no filter/transform/mask/clip-path, no assets, no clipping, no pointer capture).

Requirement in scope: EFFECT-07 (.planning/REQUIREMENTS.md). Depends on Phase 36 (unified vocabulary). **UI hint: yes** → UI-SPEC required.

</domain>

<decisions>
## Implementation Decisions

### Curvature recipe
- **D-01:** Oversized `html::after` (e.g. `inset: -24px`) with `border-radius: 3% / 4%` (elliptical, wider than tall), a radial-gradient edge falloff (vignette darker at the rim), and a faint inner highlight offset toward the top-left via inset box-shadow (white at low alpha). The shade is derived by darkening the theme's background RGB (never the raw background, which is invisible on light themes); all three values derive from the single capped strength.

### Contrast model integration
- **D-02:** Curvature contributes **two max-alpha sources** (edge shade at max shadeAlpha, highlight at max highlightAlpha) to `effectOverlaySources` and `ALPHA_CAP`. The composited proof re-runs over 21 themes × 8 pairs; any failure lowers the cap (never re-thresholds); any residual needs explicit human sign-off.

### Preview demo
- **D-03:** The CRT section shows one curvature sample at the theme's authored value with a caption of the resolved radius/shade/highlight; the effect strip gains a `crt.curvature` row (data-effect) with strength, cap and emitted var names; the switcher updates both from `KD_EFFECTS` like other rows.

### Per-theme values
- **D-04:** Curvature is part of the CRT signature: CRT-led themes (cyberpunk, irix, plc_hmi, …) get moderate values (0.3–0.6); non-CRT themes get 0 or ≤ 0.1. G1–G8 gates extend to include it (active field, ≤0.6 cap, duplicate-vector check).

### OpenCode's Discretion
- Exact radius/shade/highlight formulas from the strength within D-01/D-02.
- Caption wording and strip row formatting within D-03.
- Exact per-theme values within D-04's ranges.
- `--kdfx-curvature-*` var naming details.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

- `.planning/ROADMAP.md` § Phase 37
- `.planning/REQUIREMENTS.md` — EFFECT-07
- `.planning/research/SUMMARY.md` / STACK / ARCHITECTURE / PITFALLS (v2.2)
- `.planning/phases/36-unified-vocabulary-migration/36-CONTEXT.md` (+ shipped code once executed)
- `scripts/lib/themes.mjs` (EFFECT_SPEC/DEFAULTS/CAPS, EFFECTS_CSS, effectOverlaySources, ALPHA_CAP), `theme-preview.mjs`

</canonical_refs>

<code_context>
## Existing Code Insights

- The effect layer already has exactly three fixed overlays; curvature claims the fourth and final budget slot (`html::after`).
- `EFFECT_CAPS`, `effectOverlaySources`, `ALPHA_CAP`, the residual pin and the fixed-count literals (`EFFECT_PATHS.length === 9`, derived-name counts) are the integration points needing successor invariants.
- `--kdfx-background` is already rebaked per theme, so the shade can darken it deterministically.

</code_context>

<specifics>
## Specific Ideas

- Curvature must be felt, not masked: content stays fully usable; only the atmosphere bends.
- Being the fourth overlay means the budget is now exactly full - future atmosphere effects need a new budget decision.

</specifics>

<deferred>
## Deferred Ideas

- True geometric warping (EFFECT-08, v2).
- Any further overlay effect (budget full).

</deferred>

---

*Phase: 37-CRT Curvature*
*Context gathered: 2026-12-09*
