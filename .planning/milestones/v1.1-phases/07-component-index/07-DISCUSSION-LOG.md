# Phase 7: Component Index - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-06
**Phase:** 7-Component Index
**Areas discussed:** JSON schema & coverage, Join & match rules, HTML listing design, Validation & determinism

---

## JSON schema & coverage

| Option | Description | Selected |
|--------|-------------|----------|
| Envelope like catalogue | {schemaVersion, counts, coverage, components[]} | ✓ |
| Flat array | Records only | |
| Grouped by theme | {folder: [records]} | |

**User's choice:** Envelope like catalogue

| Option | Description | Selected |
|--------|-------------|----------|
| Provenance-rich | key/folder/sourceId/rawIds/name/description/status/sources | ✓ |
| Minimal record | key/folder/rawId/status | |
| With line refs | Plus line numbers/snippets | |

**User's choice:** Provenance-rich

| Option | Description | Selected |
|--------|-------------|----------|
| Per-theme coverage object | coverage.themes + cmpLessThemes + unmatchedHooks as data | ✓ |
| Totals only | Counts totals only | |
| HTML page only | Coverage only in human page | |

**User's choice:** Per-theme coverage object

---

## Join & match rules

| Option | Description | Selected |
|--------|-------------|----------|
| Token OR exact slug | Normalized CMP token OR verbatim slugified name; no fuzzy | ✓ |
| Token only | CMP token equality only | |
| Slug only | Name slug equality only | |

**User's choice:** Token OR exact slug

| Option | Description | Selected |
|--------|-------------|----------|
| Conflicting paths | Token vs slug conflict, or slug matches 2+ names -> ambiguous | ✓ |
| Slug duplicates only | Token wins conflicts | |
| Rarely ambiguous | Avoid ambiguous status | |

**User's choice:** Conflicting paths

| Option | Description | Selected |
|--------|-------------|----------|
| Key per folder+sourceId | Repeats become multiple sources on one record | ✓ |
| Per-file occurrence | Record per file | |
| First wins | Drop later occurrences | |

**User's choice:** Key per folder+sourceId

---

## HTML listing design

| Option | Description | Selected |
|--------|-------------|----------|
| By theme | Manifest-order theme groups with coverage headers | ✓ |
| By status | Grouped by match status | |
| Flat by key | Alphabetical flat list | |

**User's choice:** By theme

| Option | Description | Selected |
|--------|-------------|----------|
| Static no-JS | Static page; filtering is v2 CATL-17 | ✓ |
| Filtering now | Inline script filtering | |
| Static + anchor nav | Static with anchor index | |

**User's choice:** Static no-JS

| Option | Description | Selected |
|--------|-------------|----------|
| Mirror JSON record | Key/rawIds/name/description/status/source links | ✓ |
| Key+status only | Compact table | |
| Names only | Name list | |

**User's choice:** Mirror JSON record

---

## Validation & determinism

| Option | Description | Selected |
|--------|-------------|----------|
| Corruption only | Duplicate token / unparseable rows / tokens-but-zero errors; gaps as data | ✓ |
| Corruption + ambiguous | Ambiguous also errors | |
| Gaps as warnings | Warnings for gaps | |

**User's choice:** Corruption only

| Option | Description | Selected |
|--------|-------------|----------|
| Coverage only | Seed in coverage with zero counts, no records | ✓ |
| Excluded entirely | Seed absent from outputs | |
| Parse seed README | Records from seed README | |

**User's choice:** Coverage only

| Option | Description | Selected |
|--------|-------------|----------|
| Manifest+natural token | Theme order, natural CMP numeric, then slug alphabetical | ✓ |
| Alphabetical by key | String sort | |
| Encounter order | Parse encounter order | |

**User's choice:** Manifest+natural token

| Option | Description | Selected |
|--------|-------------|----------|
| Full fixture set | Both formats, both hook attrs, corruption trio, refusals, ambiguous, integration | ✓ |
| Happy path only | Parser happy-path fixtures | |
| Corpus snapshot | Real-corpus snapshot assertions | |

**User's choice:** Full fixture set

---

## OpenCode's Discretion

- Exact slugify function (must be exact/total; corpus edge cases fixtured during planning)
- Exact counts/coverage key names within required contents
- Exact new validate error codes and wording
- Parser module layout (single parse feeding both outputs + validation required)
- Exact row markup/CSS within locked design decisions

## Deferred Ideas

None raised. (Filtering/search = v2 CATL-17; CMP backfill = v2 CATL-18.)
