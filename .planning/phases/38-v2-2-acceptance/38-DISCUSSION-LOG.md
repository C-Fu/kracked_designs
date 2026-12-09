# Phase 38: v2.2 Acceptance - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md - this log preserves the alternatives considered.

**Date:** 2026-12-09
**Phase:** 38-v2.2 Acceptance
**Areas discussed:** Attribution rule, UAT matrix, Gate sequencing

---

## Attribution rule

| Option | Description | Selected |
|--------|-------------|----------|
| Pre-written table, exact match | Attribution written before recording; diff must match | ✓ |
| Explain after recording | Fit explanation to observed diff | |
| No attribution | Rely on --check | |

**User's choice:** Pre-written attribution table, exact match

---

## UAT matrix

| Option | Description | Selected |
|--------|-------------|----------|
| Nine-row matrix | Root, light variants, light components, preview low/high, 320, 1280, reduce, JS-off, console | ✓ |
| Minimal three rows | Root, preview, 320 | |
| Extended with fullscreen/file | Adds unavailable headless rows | |

**User's choice:** Nine-row matrix

---

## Gate sequencing

| Option | Description | Selected |
|--------|-------------|----------|
| Pre/post-record snapshots | Gate before (baseline excluded), record, gate after | ✓ |
| Record then one gate | Simpler, loses pre-record proof | |
| Ad hoc | No ordering | |

**User's choice:** Pre/post-record snapshots

---

## OpenCode's Discretion

- UAT harness details, evidence formatting, index-exception verification mechanics

## Deferred Ideas

None.
