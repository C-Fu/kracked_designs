# Phase 37: CRT Curvature - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md - this log preserves the alternatives considered.

**Date:** 2026-12-09
**Phase:** 37-CRT Curvature
**Areas discussed:** Curvature recipe, Contrast model integration, Preview demo, Per-theme values

---

## Curvature recipe

| Option | Description | Selected |
|--------|-------------|----------|
| Elliptical radius + falloff + inset highlight | Oversized ::after, 3%/4% radius, radial falloff, top-left highlight, darkened-bg shade | ✓ |
| Radius + vignette only | No highlight | |
| Blurred border shell | Thick blurred border | |

**User's choice:** Elliptical radius + falloff + inset highlight

---

## Contrast model integration

| Option | Description | Selected |
|--------|-------------|----------|
| Two sources, cap tuned, residual signed | Shade + highlight max alphas; lower cap on failure; sign residual | ✓ |
| Shade only | Highlight treated decorative | |
| Exempt | Curvature outside the model | |

**User's choice:** Two sources, cap tuned, residual signed

---

## Preview demo

| Option | Description | Selected |
|--------|-------------|----------|
| Sample + strip row | Curvature sample with caption + data-effect row | ✓ |
| Strip row only | No dedicated sample | |
| Interactive slider | Drag control | |

**User's choice:** Sample + strip row

---

## Per-theme values

| Option | Description | Selected |
|--------|-------------|----------|
| CRT-signature-led | CRT themes 0.3-0.6, others 0 or <=0.1; G1-G8 extended | ✓ |
| Uniform low | All 0.2 | |
| CRT themes only | Others exactly 0 | |

**User's choice:** CRT-signature-led

---

## OpenCode's Discretion

- Exact formulas, caption wording, per-theme values within ranges, var naming

## Deferred Ideas

- True geometric warping (EFFECT-08, v2)
- Further overlay effects (budget full)
