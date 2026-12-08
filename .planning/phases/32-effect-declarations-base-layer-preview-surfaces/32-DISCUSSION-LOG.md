# Phase 32: Effect Declarations, Base Layer & Preview Surfaces - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-09
**Phase:** 32-Effect Declarations, Base Layer & Preview Surfaces
**Areas discussed:** Effects sections, Effect rows, Base layer rules, Cap mapping

---

## Effects sections

| Option | Description | Selected |
|--------|-------------|----------|
| Four demo sections | Box / CRT / Grain / Motion demos, labelled with resolved values | ✓ |
| One combined section | All families stacked on one block | |
| Parameter tables only | No visual demos | |

**User's choice:** Four demo sections

---

## Effect rows

| Option | Description | Selected |
|--------|-------------|----------|
| Separate effect strip | Rows after token strip, `data-effect`, value + cap + var name | ✓ |
| Mixed into token strip | Appended to the 10-row token strip | |
| No rows, sections only | Visual demos only | |

**User's choice:** Separate effect strip

---

## Base layer rules

| Option | Description | Selected |
|--------|-------------|----------|
| Fixed overlays + leaf rules | html::before scanlines, body::before bloom, body::after vignette+grain; leaf static rules; opacity-only keyframes | ✓ |
| Injected wrapper div | Markup wrapper on every page | |
| Blend-mode heavy | mix-blend-mode bloom | |

**User's choice:** Fixed overlays + leaf rules

---

## Cap mapping

| Option | Description | Selected |
|--------|-------------|----------|
| Linear through caps | value = strength × cap per family; shared frozen EFFECT_CAPS | ✓ |
| Eased mapping | sqrt for perceived range | |
| Discrete steps | low/med/high steps | |

**User's choice:** Linear through caps

---

## OpenCode's Discretion

- Demo section markup/copy within UI-SPEC
- Overlay z-index values below content
- Glow text-shadow pair, box-style CSS details
- Keyframe names/durations and minimum duration clamp
- Baseline re-record mechanics

## Deferred Ideas

- Other 22 pages (Phase 33)
- Legibility validator + pause control (Phase 35)
