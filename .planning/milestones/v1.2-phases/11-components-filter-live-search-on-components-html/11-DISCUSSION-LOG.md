# Phase 11: Components Filter — Live Search on `components.html` - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-07
**Phase:** 11-Components Filter — Live Search on `components.html`
**Areas discussed:** Description in haystack, Facet widgets, Toolbar placement, Shortcuts & zeros

---

## Description in haystack

| Option | Description | Selected |
|--------|-------------|----------|
| Structured only | Name-or-sourceId, key, raw ids, theme, status (research default) | ✓ |
| Include descriptions | Also match README description text | |
| Toggle for descriptions | Structured default + opt-in description search | |

**User's choice:** Structured only

---

## Facet widgets

| Option | Description | Selected |
|--------|-------------|----------|
| Selects | Native theme (18, counts in labels) + status selects | ✓ |
| Status chips + theme select | Chips for status, select for theme | |
| Chips for both | Custom chip groups both facets | |

**User's choice:** Selects

---

## Toolbar placement

| Option | Description | Selected |
|--------|-------------|----------|
| Sticky toolbar | position:sticky while scrolling | ✓ |
| Static under header | Toolbar scrolls away | |
| Top + bottom duplicate | Two synced toolbars | |

**User's choice:** Sticky toolbar

---

## Shortcuts & zeros

| Option | Description | Selected |
|--------|-------------|----------|
| Add / shortcut | "/" focuses search (guarded), Esc clears | ✓ |
| No shortcuts | Tab/click only | |

**User's choice:** Add / shortcut

| Option | Description | Selected |
|--------|-------------|----------|
| Show all, with counts | All four statuses incl. "Ambiguous (0)" | ✓ |
| Only present statuses | Omit zero-count statuses | |

**User's choice:** Show all, with counts

---

## OpenCode's Discretion

- Announce-coalescing mechanism for the polite live region
- Sticky offset/background treatment within UI-SPEC tokens
- Empty-state markup/copy details within locked behaviour

## Deferred Ideas

- URL-synced filter state (CATL-22 v2)
- Description-body search (revisit only with evidence)
