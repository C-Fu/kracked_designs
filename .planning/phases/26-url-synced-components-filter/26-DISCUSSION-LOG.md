# Phase 26: URL-Synced Components Filter - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-08
**Phase:** 26-URL-Synced Components Filter
**Areas discussed:** all (delegated: "pick recommended options")

---

## Note on delegation

The user delegated every grey-area choice. OpenCode selected the recommended option per area in one pass and wrote CONTEXT.md directly.

## Alternatives considered

| Area | Chosen | Rejected alternatives |
|------|--------|-----------------------|
| State location | Query string `?q=&theme=&status=` (fixed order, defaults omitted) | Hash (owned by reader); localStorage (forbidden) |
| Cold restore | Validate each param against allowlists; malformed dropped; count derived | Error page; keep invalid filter (permanent empty); stored count |
| History granularity | push per committed change, debounced text, deduped; replace for initial canonicalisation | replace always (Back skips states); push per keystroke |
| Listener | popstate only, idempotent re-read | hashchange; input-only | 
| Two history owners | Preserve the other URL part; merge history.state | Wholesale state replacement; one merged mega-router |
| No-JS | Full list, toolbar hidden | Visible dead toolbar |

## OpenCode's Discretion

Debounce value, encoding details, allowlist order, count text, test shapes.

## Deferred Ideas

Sort/scroll in URL; localStorage recents.
