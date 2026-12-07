# Phase 18: Theme Preview Page & UI Kit - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-07
**Phase:** 18-Theme Preview Page & UI Kit
**Areas discussed:** Kit inventory & copy, Token strip, Layout & navigation, Page chrome & responsive

---

## Kit inventory & copy

| Option | Description | Selected |
|--------|-------------|----------|
| Catalogue-flavoured copy | Constant project-voice strings, same under every theme | ✓ |
| Generic boilerplate | Neutral UI-kit text | |
| Live manifest strings | Real titles injected | |

**User's choice:** Catalogue-flavoured copy

| Option | Description | Selected |
|--------|-------------|----------|
| Ten sections exactly | Roadmap's ten | |
| Ten + extras | Ten plus tooltip-ish, progress bar, breadcrumb | ✓ |
| Merged seven | Consolidated sections | |

**User's choice:** Ten + extras

---

## Token strip

| Option | Description | Selected |
|--------|-------------|----------|
| Row per token with samples | 10 rows; swatch/radius square/font specimen + name + value | ✓ |
| Swatch grid | Compact swatches | |
| Rows + copy buttons | With clipboard JS | |

**User's choice:** Row per token with samples

---

## Layout & navigation

| Option | Description | Selected |
|--------|-------------|----------|
| Single column, sections stacked | ~1100px column, ids, no nav | ✓ |
| Multi-column grid | Section cards in grid | |
| Column + sticky section nav | With in-page nav | |

**User's choice:** Single column, sections stacked

---

## Page chrome & responsive

| Option | Description | Selected |
|--------|-------------|----------|
| Header + back link + select slot | h1, subtitle, index.html back link, static select slot | ✓ |
| Bare kit | No header | |
| JS-driven header info | Dynamic theme name/token count | |

**User's choice:** Header + back link + select slot

---

## OpenCode's Discretion

- Class names, spacing within UI-SPEC tokens
- Exact sample strings in the chosen voice
- Extras markup details
- Breakpoints, focus treatment, heading hierarchy

## Deferred Ideas

- Sticky section nav (revisit if long)
- Copy-token buttons
- Live token editor (v2)
