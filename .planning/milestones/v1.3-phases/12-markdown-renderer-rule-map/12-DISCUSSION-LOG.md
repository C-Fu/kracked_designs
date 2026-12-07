# Phase 12: Markdown Renderer & Rule Map - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-07
**Phase:** 12-Markdown Renderer & Rule Map
**Areas discussed:** Parser architecture, Rule map & escaping, Heading ids & anchors, Test strategy

---

## Parser architecture

| Option | Description | Selected |
|--------|-------------|----------|
| Tokenizer + inline scanner | Line-based block tokenizer + recursive inline scanner | ✓ |
| Regex pipeline | One regex pass per construct | |
| Vendored renderer | Public-domain markdown implementation | |

**User's choice:** Tokenizer + inline scanner

| Option | Description | Selected |
|--------|-------------|----------|
| Pragmatic subset | House subset: atx, fences, tables, lazy blockquotes, nested lists, hr, paragraphs | ✓ |
| Broader CommonMark-ish | Also setext, ref defs, indented code, tightness | |
| Corpus-minimal | Only what the corpus contains today | |

**User's choice:** Pragmatic subset

| Option | Description | Selected |
|--------|-------------|----------|
| Core inline set | Code spans, bold, italic, links, link-only images, escapes | ✓ |
| Extended inline set | Also strikethrough, ref links, hard breaks | |
| Minimal inline | Code + links only | |

**User's choice:** Core inline set

---

## Rule map & escaping

| Option | Description | Selected |
|--------|-------------|----------|
| Tokens first, escape at serialize | Rules act on tokens before serialization | ✓ |
| Regex over rendered HTML | Rules regex the escaped HTML string | |
| Sanitize raw pass | Raw HTML then sanitizer | |

**User's choice:** Tokens first, escape at serialize

| Option | Description | Selected |
|--------|-------------|----------|
| Ordered declarative rules | {id, pattern, contexts, className, wrap}; single left-to-right pass | ✓ |
| Monolithic function | One transform with if-statements | |
| Priority map | Map keyed by id with priority numbers | |

**User's choice:** Ordered declarative rules

| Option | Description | Selected |
|--------|-------------|----------|
| Validated hex custom property | --cell-color custom property + cell class | ✓ |
| Chip only, no tint | No cell tinting | |
| Inline background style | Direct background-color value | |

**User's choice:** Validated hex custom property

---

## Heading ids & anchors

| Option | Description | Selected |
|--------|-------------|----------|
| GitHub-style + numeric suffix | Lowercase, strip except spaces/hyphens, spaces→hyphens, -1/-2 duplicates | ✓ |
| Minimal, drop duplicates | Duplicates get no id | |
| Hash suffix | Content-hash suffix for duplicates | |

**User's choice:** GitHub-style + numeric suffix

| Option | Description | Selected |
|--------|-------------|----------|
| All headings id'd | h1–h4 all get ids | ✓ |
| h2/h3 only | h4 unanchored | |
| Prompt heading only | Single special anchor | |

**User's choice:** All headings id'd

---

## Test strategy

| Option | Description | Selected |
|--------|-------------|----------|
| Fixtures + corpus invariants | Per-construct and adversarial fixtures + real-corpus structural invariants | ✓ |
| Fixtures only | Corpus covered by generate --check only | |
| Golden snapshots | Full rendered snapshots per README | |

**User's choice:** Fixtures + corpus invariants

| Option | Description | Selected |
|--------|-------------|----------|
| Per-rule generated tests | Iterate RULE_MAP: positive/negative, contexts, CSS existence, textContent invariant | ✓ |
| Single map integration test | One test of whole map | |
| Corpus counts only | Assert chip counts on real READMEs | |

**User's choice:** Per-rule generated tests

---

## OpenCode's Discretion

- Token type names and scanner internals
- Table delimiter alignment handling
- Status/page-path hook patterns and fixtures (zero corpus matches today)
- Slug edge cases beyond the corpus
- Corpus test file-list source

## Deferred Ideas

- Broader CommonMark coverage (REND-04, v2)
- Drawer TOC and in-README search (READ-04/READ-05, v2)
