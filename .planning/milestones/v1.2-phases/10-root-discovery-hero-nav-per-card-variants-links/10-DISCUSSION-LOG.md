# Phase 10: Root Discovery — Hero Nav & Per-Card Variants Links - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-07
**Phase:** 10-Root Discovery — Hero Nav & Per-Card Variants Links
**Areas discussed:** Nav labels & order, Card anchor styling, #grid target safety, Noscript parity

---

## Nav labels & order

| Option | Description | Selected |
|--------|-------------|----------|
| Component index | Exact destination H1 match; "Browse themes" for #grid | ✓ |
| Components | Short label | |
| With count | Label includes record count | |

**User's choice:** Component index

| Option | Description | Selected |
|--------|-------------|----------|
| Append at end | After Seeds & reference index | ✓ |
| After Prompt formula | Group discovery links mid-nav | |
| Lead the nav | Discovery links first | |

**User's choice:** Append at end

---

## Card anchor styling

| Option | Description | Selected |
|--------|-------------|----------|
| Accent link | --accent-2 with hover/focus underline | ✓ |
| Dim text link | Current dim .variants style as anchor | |
| Badge pill | Outlined badge treatment | |

**User's choice:** Accent link

| Option | Description | Selected |
|--------|-------------|----------|
| Uniform all | Same treatment; only count label differs | ✓ |
| Multi emphasised | Two-tier emphasis | |

**User's choice:** Uniform all

---

## #grid target safety

| Option | Description | Selected |
|--------|-------------|----------|
| HTTP runtime proof | Plain #grid anchor + live-cold-load/Back/Close verification over HTTP | ✓ |
| Static checks only | Markup/byte-diff assertions only | |
| # top instead | Browse themes lands at page top | |

**User's choice:** HTTP runtime proof

---

## Noscript parity

| Option | Description | Selected |
|--------|-------------|----------|
| Add alongside | Variants link added next to existing page links | ✓ |
| Replace page list | Single Variants link replaces page list | |
| Leave noscript be | No noscript change | |

**User's choice:** Add alongside

---

## OpenCode's Discretion

- Exact CSS rule placement within existing root style locks (UI-SPEC pins tokens)
- Noscript markup placement of the added link
- Runtime verification harness details

## Deferred Ideas

None raised. (Themes landing page research-vetoed for v1.2.)
