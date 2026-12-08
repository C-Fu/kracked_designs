# Phase 24: Live Token Editor - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-08
**Phase:** 24-Live Token Editor
**Areas discussed:** all (delegated: "pick recommended options")

---

## Note on delegation

The user delegated every grey-area choice. OpenCode selected the recommended option per area in one pass and wrote CONTEXT.md directly.

## Alternatives considered

| Area | Chosen | Rejected alternatives |
|------|--------|-----------------------|
| Editor application | Inline custom properties on the kit scope; instant on valid input | Rewriting theme blocks; reload-based apply |
| Validation source | Engine's own grammar/math serialized as script text | Re-implemented client validator (drift risk); server round-trip (none) |
| Contrast on edit | Same serialized math recomputes badges | Stale badges until reload |
| Export | Selectable `<pre>` with themes.json-shaped entry + CSS block | Clipboard-only (fails file://); download file |
| Edit persistence | Page memory only; theme switch discards with visible note | localStorage; URL; writing themes.json (all forbidden) |
| No-JS | Editor hidden; default kit renders | Disabled-but-visible editor |

## OpenCode's Discretion

Input types, error copy, serialization mechanism, export formatting, test shapes.

## Deferred Ideas

Persisting edits; richer colour pickers.
