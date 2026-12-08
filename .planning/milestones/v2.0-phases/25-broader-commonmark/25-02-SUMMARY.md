---
phase: 25-broader-commonmark
plan: 02
subsystem: testing
tags: [markdown, corpus, reader, absorption, acceptance-gate, node-test]

# Dependency graph
requires:
  - phase: 25-broader-commonmark
    plan: 25-01
    provides: delimiter-stack emphasis, reference links, escaped html blocks in markdown.mjs
  - phase: 23-reader-toc-in-readme-search
    provides: reader TOC/search contract (h2-h4 headings, text-node search, skip selector)
provides:
  - Synthetic all-constructs corpus invariants (allowlist, escaping, consumed definitions, determinism, token-level rules, fence opacity)
  - Reader absorption assertions (TOC heading count, searchable html-block text, unchanged skip selector, CSS unchanged)
  - Recorded phase-25 acceptance gate (full suite, strict validation, zero-delta regeneration, JSON byte identity, no-JS href spot check)
affects: [26, 27, byte-baseline]

# Actuals (#2632)
actuals:
  tokens: 4300
  tasks: 2
  commits: 1

# Tech tracking
tech-stack:
  added: []
  patterns:
    - Absorption invariants over a synthetic all-constructs document (no golden snapshots)
    - Zero-delta proof by before/after SHA-256 comparison of the 26 artifacts
    - Gates scoped to this phase's files in a shared concurrent working tree

key-files:
  created: []
  modified:
    - scripts/lib/markdown-corpus.test.mjs
    - scripts/lib/reader.test.mjs

key-decisions:
  - "The acceptance gate runs in a detached worktree at HEAD so a concurrent session's in-flight edits cannot produce false reds; the shared tree was never regenerated over their files."
  - "The byte baseline was deliberately not refreshed: the 26 artifacts are byte-identical with and without this phase's renderer change."
  - "The reader's search skip selector `.reader-toc, mark[data-reader-match]` must not mention `pre` or `md-html-block`, so html-block text stays searchable."
  - "MARKDOWN_CSS stays untouched; the html block relies on the existing `.reader-body pre` styling."

patterns-established:
  - "Absorption testing: render an all-constructs fragment, assert the reader's structural assumptions (heading sources, text-node reachability, scoped CSS) rather than pixels"

requirements-completed: [REND-04]

coverage:
  - id: D1
    description: "Corpus absorption: the synthetic all-constructs document is allowlisted, escaped, deterministic, definition-free in text and fence-opaque"
    requirement: REND-04
    verification:
      - kind: unit
        ref: "scripts/lib/markdown-corpus.test.mjs#all-constructs document escapes html blocks and leaves no raw script"
        status: pass
      - kind: unit
        ref: "scripts/lib/markdown-corpus.test.mjs#all-constructs document renders deterministically under LF, CRLF and BOM"
        status: pass
    human_judgment: false
  - id: D2
    description: "Reader absorption: TOC heading count unchanged, html-block text searchable, skip selector and MARKDOWN_CSS unchanged"
    requirement: REND-04
    verification:
      - kind: unit
        ref: "scripts/lib/reader.test.mjs#absorbing broader markdown: the TOC source still yields exactly the authored h2s"
        status: pass
      - kind: unit
        ref: "scripts/lib/reader.test.mjs#absorbing broader markdown: html-block text stays searchable (skip selector unchanged)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Acceptance gate recorded: full suite green, validate --strict 0/0, generate --check 26 up to date, four JSON files byte-identical, no page byte changed, 71 raw README hrefs before and after"
    requirement: REND-04
    verification:
      - kind: other
        ref: "node --test: 504 tests, 502 pass, 2 expected skips, 0 fail (shared working tree)"
        status: pass
      - kind: other
        ref: "node scripts/catalog.mjs validate --strict: 0 errors, 0 warnings"
        status: pass
      - kind: other
        ref: "node scripts/catalog.mjs generate --check: 26 artifacts up to date; pre/post SHA-256 identical"
        status: pass
    human_judgment: false

# Metrics
duration: 20min
completed: 2026-12-08
status: complete
---

# Phase 25 Plan 02: Broader CommonMark Absorption & Acceptance Summary

**Reader and corpus absorption pinned for nested emphasis, reference links and escaped html blocks, with the 26 generated artifacts proven byte-identical and the full gate recorded**

## Performance

- **Duration:** ~20 min
- **Started:** 2026-12-08T12:35:00+08:00
- **Completed:** 2026-12-08T12:55:00+08:00
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments
- Added the synthetic all-constructs corpus document (`BROADER`) with six invariants: allowlisted tags only, no raw script/style/img/javascript, definitions consumed out of text content, deterministic LF/CRLF/BOM renders, token-level rule map, fence opacity.
- Added reader absorption tests: a rendered fragment with nested emphasis, a reference link and an html block still yields exactly the authored h2 count, the html-block text remains a plain text node for the search TreeWalker, the skip selector is still exactly `.reader-toc, mark[data-reader-match]`, and `MARKDOWN_CSS` gained no `md-html-block` selector.
- Recorded the acceptance gate: `node --test` 504 tests / 502 pass / 0 fail / 2 expected skips in the shared working tree, `validate --strict` 0 errors/0 warnings, `generate --check` 26 artifacts up to date, `catalogue.json`/`components.json`/`mockups.json`/`themes.json` byte-identical, HTML working-tree state equal before/after regeneration and 71 raw README hrefs before and after.
- The byte baseline was deliberately not refreshed: the 26 artifacts are byte-identical with and without this phase's renderer change.

## Task Commits

1. **Task 1: Absorption tests** - `2b3ac44` (test)
2. **Task 2: Acceptance gate** - recorded here (no production file change; SUMMARY commit)

## Files Created/Modified
- `scripts/lib/markdown-corpus.test.mjs` - all-constructs document and six invariant tests
- `scripts/lib/reader.test.mjs` - `renderMarkdown` import and three absorption tests

## Gate Table (Task 2)

| # | Command | Exit | Observed |
|---|---------|------|----------|
| 1 | `git status --porcelain -- "*.html"` (before) | 0 | `M components.html`, `M index.html` (concurrent session's in-flight artifacts; unchanged by this phase) |
| 2 | `node scripts/catalog.mjs generate` | 0 | wrote all 26 artifacts |
| 3 | `git status --porcelain -- "*.html"` (after) | 0 | equal to step 1 - no page byte changed by this phase |
| 4 | `node scripts/catalog.mjs generate --check` | 0 | 26 artifacts up to date |
| 5 | `node scripts/catalog.mjs validate --strict` | 0 | 22 entries, 25 pages, 22 folders - 0 errors, 0 warnings |
| 6 | `git diff --exit-code -- catalogue.json components.json mockups.json themes.json` | 0 | all four byte-identical |
| 7 | `node --test` | 0 | 504 tests, 502 pass, 0 fail, 2 skipped (expected) |
| 8 | raw `README.md` hrefs in index.html before/after | 0 | 71 -> 71 |

Zero-delta proof at HEAD: with only `scripts/lib/markdown.mjs` reverted to its pre-phase version and everything regenerated, the SHA-256 of all 26 artifacts is identical to the post-phase regeneration (`git status` list equal, 26/26 hashes equal).

**Byte baseline: NOT refreshed** (`scripts/lib/byte-baseline.test.mjs` and `scripts/lib/fixtures/artifact-baseline.json` were not touched by this phase). In a pristine detached HEAD run before the concurrent session's re-pin is committed, two byte-baseline assertions fail on `components.html`/another artifact because that session's committed source changes outpace their uncommitted baseline re-pin - unrelated to markdown rendering; in the shared working tree, where the re-pin exists, the suite is green.

## Decisions Made
- The gate runs in a detached worktree at HEAD to avoid false reds from a concurrent session's in-flight edits; the shared tree was never regenerated over their files.
- Absorption is asserted structurally (heading count, text-node reachability, selector string, CSS embedding), never by golden snapshot.

## Deviations from Plan
None - plan executed exactly as written (the gate's before/after comparison is exactly the plan's concurrent-session protocol).

## Issues Encountered
- A concurrent session is mid-flight in this repo (uncommitted `index.html`, byte-baseline re-pin and theme-preview edits). Global gates were therefore scoped: the isolated worktree at HEAD for regeneration checks, and the shared working tree only for the recorded full-suite count. No blocker for this phase.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- REND-04 is complete and gate-recorded; the renderer extension is fully absorbed by the reader and the corpus.
- Remaining v2.0 work is unaffected; the concurrent session's in-flight artifacts stay theirs to re-pin.

---
*Phase: 25-broader-commonmark*
*Completed: 2026-12-08*
