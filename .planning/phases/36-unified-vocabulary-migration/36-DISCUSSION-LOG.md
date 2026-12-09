# Phase 36: Unified Vocabulary Migration - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md - this log preserves the alternatives considered.

**Date:** 2026-12-09
**Phase:** 36-Unified Vocabulary Migration
**Areas discussed:** Literal exceptions, Radius & fonts on chrome, Migration steps, Light-theme proof

---

## Literal exceptions

| Option | Description | Selected |
|--------|-------------|----------|
| Four documented exceptions | --c/--cell-color, backdrop scrim, viewer stage, iframe white base | ✓ |
| Keep more literals | Also toast cssText and ::selection defaults | |
| Convert everything | Scrim and stage become tokens too | |

**User's choice:** Four documented exceptions

---

## Radius & fonts on chrome

| Option | Description | Selected |
|--------|-------------|----------|
| Theme chrome & reader | Radius/fonts themed; viewer stage 12px/fullscreen 0 literal | ✓ |
| Fonts only | Radius fixed | |
| Colours only | Radius/fonts preview-only | |

**User's choice:** Theme chrome & reader

---

## Migration steps

| Option | Description | Selected |
|--------|-------------|----------|
| M1→M2→M3 as roadmap | Three attributed steps with ledger rows | ✓ |
| Single atomic commit | One migration commit | |
| Finer steps per module | One step per CSS module | |

**User's choice:** M1→M2→M3 as roadmap

---

## Light-theme proof

| Option | Description | Selected |
|--------|-------------|----------|
| Automated contrast + 2 screenshots per type | Engine-math contrast over all six; screenshots under the two brightest | ✓ |
| All six themes × all page types | Full screenshot matrix | |
| Worst-case theme only | gundam_ui only | |

**User's choice:** Automated contrast + 2 screenshots per type

---

## OpenCode's Discretion

- color-mix operand rewrites and toast style source
- Ledger recording format and grep pattern
- Selection styling details
- Screenshot harness details

## Deferred Ideas

- Curvature (Phase 37)
- Final baseline re-record (Phase 38)
