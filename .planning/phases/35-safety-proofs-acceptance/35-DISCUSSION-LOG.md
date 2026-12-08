# Phase 35: Safety Proofs & Acceptance - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-09
**Phase:** 35-Safety Proofs & Acceptance
**Areas discussed:** Legibility validator, Pause control, Flash caps test, UAT matrix

---

## Legibility validator

| Option | Description | Selected |
|--------|-------------|----------|
| Worst-case composite over MATRIX pairs | Source-over overlay at capped alpha, re-run engine contrast vs role thresholds | ✓ |
| Primary pair only | text-on-background only | |
| Browser pixel sampling | Real rendered measurement | |

**User's choice:** Worst-case composite over MATRIX pairs

---

## Pause control

| Option | Description | Selected |
|--------|-------------|----------|
| Preview page control | Labelled checkbox in the sticky bar; data-reduce-effects; no persistence | ✓ |
| Every page | Control on all generated pages | |
| URL param only | ?reduce-effects=1, not discoverable | |

**User's choice:** Preview page control

---

## Flash caps test

| Option | Description | Selected |
|--------|-------------|----------|
| Static CSS analysis + absence pin | Parse keyframes: opacity-only, delta ≤ .05, duration ≥ 2s, thin overlays, no saturated red; grep pins no prefers-reduced-motion | ✓ |
| Caps constants only | Assert EFFECT_CAPS values only | |
| Browser frame sampling | Instrumented captures | |

**User's choice:** Static CSS analysis + absence pin

---

## UAT matrix

| Option | Description | Selected |
|--------|-------------|----------|
| Full surface list (discretion) | Preview, variants, root, components, drawer, viewer/fullscreen, sticky chrome, 320px; console-clean; JS-off where required | ✓ (per area selection) |
| Reduced subset | Fewer surfaces | |

**User's choice:** UAT matrix area selected; row list left to discretion per D-04.

---

## OpenCode's Discretion

- Source-over helper formula and worst-case colour choice
- Pause control markup placement and tone-down factor
- Keyframe parsing mechanics and additional static assertions
- UAT row count and harness details

## Deferred Ideas

- prefers-reduced-motion by default (EFFECT-06, v2)
- Real CRT curvature (EFFECT-07, v2)
