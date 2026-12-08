# Phase 33: Page Application Wiring - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-09
**Phase:** 33-Page Application Wiring
**Areas discussed:** Wiring seam, Isolation details, Test proofs

---

## Wiring seam

| Option | Description | Selected |
|--------|-------------|----------|
| Trailing arg + pageTheme helper | themeFile passed from artifacts.mjs call sites; shared helper | ✓ |
| Renderers load the file | Async I/O inside renderers | |
| CLI global | Module-level global | |

**User's choice:** Trailing arg + pageTheme helper

---

## Isolation details

| Option | Description | Selected |
|--------|-------------|----------|
| Explicit reset on reader body | text-shadow:none, animation:none; top layer keeps dialog above | ✓ |
| Text-shadow reset only | Leave animation inherited | |
| No reset | Rely on top layer only | |

**User's choice:** Explicit reset on reader body

---

## Test proofs

| Option | Description | Selected |
|--------|-------------|----------|
| Var-defined-per-page + no residue | Extract every --kdfx- var reference; assert defined per page or documented fallback; exact-slice no-residue | ✓ |
| Fallbacks only | :root fallbacks instead of assertions | |
| No test | Trust review | |

**User's choice:** Var-defined-per-page + no residue

---

## OpenCode's Discretion

- Renderer signature details and data-theme emission point
- Reader-reset selector list and CSS placement
- Var-extraction parsing mechanics
- :root default block ordering on root/components

## Deferred Ideas

- Authoring effect values (Phase 34)
- Legibility validator + pause control (Phase 35)
