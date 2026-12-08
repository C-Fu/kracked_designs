# Phase 22: Component Extras - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-08
**Phase:** 22-Component Extras
**Areas discussed:** all (delegated: "pick recommended options")

---

## Note on delegation

The user delegated every grey-area choice. OpenCode selected the recommended option per area in one pass and wrote CONTEXT.md directly.

## Alternatives considered

| Area | Chosen | Rejected alternatives |
|------|--------|-----------------------|
| llms.txt source | Hand-authored committed root file | Generated artifact via the map |
| llms.txt link check | validate check resolving absolute URLs to repo paths | No check; manual review only |
| Badge list source | Generated from MATRIX constant | Hand-written pair list |
| Ratio computation | Engine precomputes per theme, baked as data; switcher updates from data | Client-side contrast math (duplicated); server-side static badges per theme (21× markup) |
| Badge legibility | Token-driven PASS/FAIL treatments verified by the contrast test | Fixed colours; eyeball review |
| Badge placement | Dedicated section after the token strip | Per-section badges; header chips |

## OpenCode's Discretion

llms.txt prose/order, badge markup within UI-SPEC, ratio precision, pair-name vocabulary, baked data attribute shape, validate code name, tests.

## Deferred Ideas

Badge filtering/sorting; generated llms.txt.
