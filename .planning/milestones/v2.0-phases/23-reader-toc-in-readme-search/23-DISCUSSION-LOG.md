# Phase 23: Reader TOC & In-README Search - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-08
**Phase:** 23-Reader TOC & In-README Search
**Areas discussed:** all (delegated: "pick recommended options")

---

## Note on delegation

The user delegated every grey-area choice. OpenCode selected the recommended option per area in one pass and wrote CONTEXT.md directly.

## Alternatives considered

| Area | Chosen | Rejected alternatives |
|------|--------|-----------------------|
| TOC source | Cloned template headings h2–h4 with existing ids | Re-parsing markdown; a generator-side TOC artifact |
| TOC form | Collapsible `<details>` open at ≤10 entries | Always expanded; always collapsed; no TOC |
| TOC click | Scroll + replaceState section hash + active mark | pushState per heading (Back spam); no hash update |
| Active section | IntersectionObserver in drawer scroll container | Scroll math on every event; none |
| Search matching | Case-insensitive substring over text nodes | Regex (user-controlled patterns); fuzzy |
| Highlight | `<mark>` in cloned DOM via TreeWalker; clear restores | innerHTML rewrite (forbidden); mutating the template |
| Cycling | Prev/next buttons with wrap | Keyboard-only; no cycling |
| Esc order | Clear search first when it has text, then dismiss | Always dismiss (loses typed query); never dismiss |
| Scope | reader.mjs only, identical on all pages | Per-page variants |

## OpenCode's Discretion

Markup/classes within UI-SPEC, match-count wording, IO options/fallback, code-block matching, mark styling, test shapes.

## Deferred Ideas

Regex/fuzzy search; URL-synced search query.
