# Phase 5: Artifact Registry & Public Catalogue Data - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-06
**Phase:** 5-Artifact Registry & Public Catalogue Data
**Areas discussed:** Envelope & versioning, Entry & page fields, Registry & --check, Determinism & tests, plus additional areas (seed URLs, entry url form, field naming, status emission) via recommended defaults

---

## Envelope & versioning

| Option | Description | Selected |
|--------|-------------|----------|
| String 1.0 | schemaVersion string "1.0" | ✓ |
| Semver 1.0.0 | Semver string | |
| Number 1 | Bare number | |

**User's choice:** String 1.0
**Notes:** —

| Option | Description | Selected |
|--------|-------------|----------|
| entries/live/seeds/pages | Explicit counts object | ✓ |
| Minimal total+pages | counts mirrors manifest only | |
| Full breakdowns | Per-density/per-status breakdowns | |

**User's choice:** entries/live/seeds/pages
**Notes:** —

| Option | Description | Selected |
|--------|-------------|----------|
| Relative now | componentsUrl:"components.json" now | ✓ |
| Null until Phase 7 | Omit/null until component index exists | |
| Absolute now | Absolute via baseUrl | |

**User's choice:** Relative now
**Notes:** Phase 5 success criteria name componentsUrl in the envelope.

| Option | Description | Selected |
|--------|-------------|----------|
| https://c-fu.github.io/kracked_designs/ | Exact Pages URL with trailing slash | ✓ |
| Without trailing slash | No trailing slash | |
| Relative base | Relative "." | |

**User's choice:** https://c-fu.github.io/kracked_designs/
**Notes:** Only absolute URL permitted in the file.

---

## Entry & page fields

| Option | Description | Selected |
|--------|-------------|----------|
| Core+resolved URLs | Drop order/references/note as internal | ✓ |
| Core + references | Also emit references[] | |
| Core + order | Also emit order | |

**User's choice:** Core+resolved URLs
**Notes:** —

| Option | Description | Selected |
|--------|-------------|----------|
| Manifest+urls | path,label,variant,default,url,previewUrl | ✓ |
| Minimal page | path,label,default,url | |
| URLs only | Pages as plain URL strings | |

**User's choice:** Manifest+urls
**Notes:** —

| Option | Description | Selected |
|--------|-------------|----------|
| Direct+hash preview | url direct file; previewUrl hash deep link | ✓ |
| Single url only | Consumers build preview | |
| Entry=index, preview=hash | Swapped meanings | |

**User's choice:** Direct+hash preview
**Notes:** —

| Option | Description | Selected |
|--------|-------------|----------|
| index.html#/... | Explicit root file + hash grammar | ✓ |
| Bare #/... fragment | Fragment only | |
| Absolute preview | baseUrl + index.html#/... | |

**User's choice:** index.html#/<folder>/<page>
**Notes:** —

---

## Registry & --check

| Option | Description | Selected |
|--------|-------------|----------|
| Path+render list | [{path, render}] drives generate + --check | ✓ |
| Path->render map | Object map | |
| Self-registering modules | Plugin style | |

**User's choice:** Path+render list
**Notes:** —

| Option | Description | Selected |
|--------|-------------|----------|
| Generated locations | Scan known generated locations only | ✓ |
| Whole-repo scan | Scan all files for generated markers | |
| Defer orphans | Stale/missing only in Phase 5 | |

**User's choice:** Generated locations
**Notes:** GEN-01 requires orphan naming in this phase.

| Option | Description | Selected |
|--------|-------------|----------|
| List all + hint | Every stale/missing/orphaned named, exit 1 | ✓ |
| First failure only | Stop at first mismatch | |
| List all + --json | Add machine output | |

**User's choice:** List all + hint
**Notes:** —

| Option | Description | Selected |
|--------|-------------|----------|
| Manifest-expanded list | Artifact list is a function of the manifest | ✓ |
| Static paths only | Hardcoded paths, refactor later | |
| Freeze API now | Lock map API in Phase 5 | |

**User's choice:** Manifest-expanded list
**Notes:** Anticipates Phase 6 per-theme variants.html entries.

---

## Determinism & tests

| Option | Description | Selected |
|--------|-------------|----------|
| 2-space LF | JSON.stringify 2-space, LF, trailing newline | ✓ |
| Compact | Single-line JSON | |
| 4-space | 4-space indent | |

**User's choice:** 2-space LF
**Notes:** —

| Option | Description | Selected |
|--------|-------------|----------|
| Order-field, default-first | Entries by order; pages default-first | ✓ |
| Folder alphabetical | Alphabetical by folder | |
| File order | Manifest file order as-is | |

**User's choice:** Order-field, default-first
**Notes:** —

| Option | Description | Selected |
|--------|-------------|----------|
| Full unit+integration | Builder + registry unit tests; generate-twice and edit-manifest integration | ✓ |
| Unit only | Builder tests only | |
| Golden snapshot | Full-file golden file | |

**User's choice:** Full unit+integration
**Notes:** —

| Option | Description | Selected |
|--------|-------------|----------|
| Preserve, add alongside | Phase 4 tests green, index.html byte-identical | ✓ |
| Refactor freely | Rewrite render tests to new API | |
| Leave tests alone | No test changes | |

**User's choice:** Preserve, add alongside
**Notes:** —

---

## Additional areas (recommended defaults)

User selected "Explore more gray areas", then answered "Just use recommended answers" for: Seed URL handling (explicit nulls for seed url/previewUrl/themePage, live themePage=<folder>/variants.html), Entry url form (direct default-page file), Field naming (keep prompt_reconstructed snake_case), Status emission (status verbatim on every entry).

## OpenCode's Discretion

- Module/file layout for builder and registry code (pure-module pattern)
- Precise generate/--check console wording beyond required content
- Expected-set scan mechanics within generated locations
- Temp-dir test fixture design

## Deferred Ideas

None raised. (componentCount is v2 CATL-17; variants Phase 6; components Phase 7 — already roadmap-tracked.)
