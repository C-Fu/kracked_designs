# Phase 25: Broader CommonMark - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-08
**Phase:** 25-Broader CommonMark
**Areas discussed:** all (delegated: "pick recommended options")

---

## Note on delegation

The user delegated every grey-area choice. OpenCode selected the recommended option per area in one pass and wrote CONTEXT.md directly.

## Alternatives considered

| Area | Chosen | Rejected alternatives |
|------|--------|-----------------------|
| Nested emphasis | Delimiter-run stack with flanking rules; simple cases byte-identical | Regex post-pass; full CommonMark port (vendored code) |
| Reference links | Block-level definition collection + token-level resolution; unresolved stays literal | Inline-only parsing; rendering definitions as text |
| Reference URL policy | Same link policy as inline links | Trusting reference URLs |
| Titles | Ignored entirely | Emitted as title attributes (injection surface) |
| HTML blocks | Grouped, escaped, rendered in `<pre class="md-html-block">` | Raw passthrough (forbidden); treating as paragraphs only |
| Determinism | Repeat-render byte equality + full regenerate under --check | Spot checks only |

## OpenCode's Discretion

Delimiter algorithm details, label normalisation specifics, html-block tag list/markup, fixture organisation.

## Deferred Ideas

Full CommonMark; reference titles as attributes.
