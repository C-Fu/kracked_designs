# Phase 14: Baked Integration Across 23 Pages - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-07
**Phase:** 14-Baked Integration Across 23 Pages
**Areas discussed:** Anchor inventory, Template format, Script composition, Test succession & weight

---

## Anchor inventory

| Option | Description | Selected |
|--------|-------------|----------|
| All markdown links | Hero README/INDEX, all card README links, viewer Prompt, variants header, components source links; href kept fallback | ✓ |
| README links on cards/sections only | Hero and viewer Prompt stay plain | |
| All except INDEX | references/INDEX.md stays raw | |

**User's choice:** All markdown links

| Option | Description | Selected |
|--------|-------------|----------|
| Drawer at prompt section | data-readme-section="original-prompt", viewer stays open | ✓ |
| Keep raw navigation | Prompt link stays a raw README#anchor navigation | |

**User's choice:** Drawer at prompt section

---

## Template format

| Option | Description | Selected |
|--------|-------------|----------|
| Folder names + root/references | data-readme="gundam_ui" / "root" / "references" | ✓ |
| Full paths | gundam_ui/README.md keys | |
| Numeric keys | readme-01... | |

**User's choice:** Folder names + root/references

| Option | Description | Selected |
|--------|-------------|----------|
| End of body, manifest order | One predictable region before scripts | ✓ |
| Inline near triggers | Templates next to content | |
| Wrapped container at end | Single wrapper div | |

**User's choice:** End of body, manifest order

---

## Script composition

| Option | Description | Selected |
|--------|-------------|----------|
| Reader as separate script | Reader IIFE per page; existing scripts untouched (root 2, components 2, variants 1) | ✓ |
| Merge into existing scripts | One script per page total | |
| Hybrid | Separate on root/components, merged on variants | |

**User's choice:** Reader as separate script

| Option | Description | Selected |
|--------|-------------|----------|
| Shared inlineScript helper | One composition helper joining JS constants | ✓ |
| Per-renderer concatenation | Each renderer joins constants itself | |

**User's choice:** Shared inlineScript helper

---

## Test succession & weight

| Option | Description | Selected |
|--------|-------------|----------|
| Strict successors, scoped counts | No-script → exactly one reader; one-script → filter + reader; content counts scoped to body excluding template store | ✓ |
| Relax to at-least | Loosen counts | |

**User's choice:** Strict successors, scoped counts

| Option | Description | Selected |
|--------|-------------|----------|
| Measure & record, no cap | Page sizes recorded in SUMMARY; no budget gate | ✓ |
| Hard budget gate | Fail if root exceeds a size | |

**User's choice:** Measure & record, no cap

---

## OpenCode's Discretion

- Template inner whitespace/escaping details, CRLF/BOM normalisation mechanics
- Reader script tag placement relative to existing scripts
- Extra aria labels on anchors
- Test file organisation for successor invariants

## Deferred Ideas

- Drawer history routing (Phase 15)
- Drawer TOC / in-README search (v2)
