# Phase 13: Reader Drawer Component - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-07
**Phase:** 13-Reader Drawer Component
**Areas discussed:** Drawer layout, Focus & dismissal, Scroll lock & ownership, Content states & API

---

## Drawer layout

| Option | Description | Selected |
|--------|-------------|----------|
| 560px / mobile bottom sheet | Narrow drawer, 85vh sheet | |
| 720px / mobile bottom sheet | Wider drawer | ✓ (720px part) |
| Same drawer everywhere | One shape all sizes | |

**User's choice:** 720px desktop drawer (mobile shape overridden in next question)

| Option | Description | Selected |
|--------|-------------|----------|
| Sticky title + badge + close | Header with title, folder badge, close | ✓ |
| Title + close only | No badge | |
| Floating close, no bar | No sticky header | |

**User's choice:** Sticky title + badge + close

| Option | Description | Selected |
|--------|-------------|----------|
| 85vh sheet, no drag | Bottom sheet without gesture | |
| Full-screen mobile | inset 0 on mobile | ✓ |
| Drag-to-dismiss sheet | Sheet with pointer gesture | |

**User's choice:** Full-screen mobile

---

## Focus & dismissal

| Option | Description | Selected |
|--------|-------------|----------|
| Close button | Focus first focusable on open | ✓ |
| Heading | Heading with tabindex=-1 | |
| First content link | First link in content | |

**User's choice:** Close button

| Option | Description | Selected |
|--------|-------------|----------|
| Shared overlay stack | One stack, topmost only, native cancel routed | ✓ |
| Two handlers, stopPropagation | Competing listeners | |
| Native dialog only | Native Esc plus viewer listener | |

**User's choice:** Shared overlay stack

| Option | Description | Selected |
|--------|-------------|----------|
| Hijack plain left-click only | Modifiers/middle click fall through | ✓ |
| All clicks | Always open drawer | |
| Per-anchor listeners | No delegation | |

**User's choice:** Hijack plain left-click only

---

## Scroll lock & ownership

| Option | Description | Selected |
|--------|-------------|----------|
| Refcount + overflow hidden | lock/unlock counting, padding compensation | ✓ |
| Position-fixed iOS-safe | Record scrollY, fix body | |
| CSS only | overscroll-behavior/touch-action | |

**User's choice:** Refcount + overflow hidden

| Option | Description | Selected |
|--------|-------------|----------|
| No shared JS state | Separate IIFEs, DOM-only coexistence | ✓ |
| Shared kd namespace | One global object | |
| CustomEvent bus | Events between scripts | |

**User's choice:** No shared JS state

---

## Content states & API

| Option | Description | Selected |
|--------|-------------|----------|
| Content / missing / empty | Three explicit states with guidance | ✓ |
| Content or generic error | One generic error | |
| Add loading state | Skeleton while loading | |

**User's choice:** Content / missing / empty

| Option | Description | Selected |
|--------|-------------|----------|
| Export strings + shell fn | READER_CSS, renderReaderShell, renderTemplateStore, READER_CORE_JS, README_ROUTE_JS, inlineScript | ✓ |
| Single composed script export | One function returns everything | |
| Re-export renderer too | reader re-exports markdown | |

**User's choice:** Export strings + shell fn

---

## OpenCode's Discretion

- IIFE structure, function names, event wiring
- Mobile full-screen padding/rounding within UI-SPEC tokens
- Missing/empty copy details
- Overlay stack representation (module array vs html data attribute)
- In-content anchor handling

## Deferred Ideas

- Drawer history routing (ROUT-02, Phase 15)
- Drawer TOC / in-README search (READ-04/05, v2)
