# Phase 21: Reference Comparison & CMP Backfill - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-08
**Phase:** 21-Reference Comparison & CMP Backfill
**Areas discussed:** all (delegated: "pick recommended options")

---

## Note on delegation

The user delegated every grey-area choice for the v2.0 run. OpenCode selected the recommended option for each area in one pass (auto-mode semantics) and wrote CONTEXT.md directly.

## Alternatives considered

| Area | Chosen | Rejected alternatives |
|------|--------|-----------------------|
| Comparison surface | `<folder>/variants.html` reference section (already reachable from every card) | Root card markup; a new dedicated page; viewer integration |
| Image rendering | Lazy `<img>`, intrinsic size, `max-width:100%`, never upscaled | CSS upscaling to fill; background-image; iframe |
| Clips | Link row with type badge (no poster exists) | Generating poster frames (needs tooling); embedding video players |
| No-reference themes | Render nothing | Placeholder; broken img |
| `catalogue.json` | Unchanged (references stay internal per v1.1) | Re-adding references to the public envelope (reverse of a frozen decision) |
| CMP numbering | CMP-01.. sequential per theme, from real markup | Copying other themes' ids; renumbering existing themes |
| CMP statuses | Honest via indexer (matched when hooks exist, readme-only otherwise) | Adding hooks to mockups (forbidden); forcing matched |
| Delta review | Record counts in SUMMARY + strict/check gates | Silent regeneration |

## OpenCode's Discretion

Markup/classes within the UI-SPEC, image-vs-clip classification, alt text, INDEX.md source extraction, CMP granularity, test shapes.

## Deferred Ideas

Automated visual diffing; adding hooks to mockups.
