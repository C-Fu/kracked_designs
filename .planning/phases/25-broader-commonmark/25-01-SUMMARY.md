---
phase: 25-broader-commonmark
plan: 01
subsystem: ui
tags: [markdown, renderer, commonmark, emphasis, reference-links, html-blocks, node-test]

# Dependency graph
requires:
  - phase: 12-markdown-renderer-rule-map
    provides: block tokenizer, inline scanner, rule map, slugger, link policy, single escaping boundary
  - phase: 23-reader-toc-in-readme-search
    provides: reader TOC/search contract that must absorb the new constructs
provides:
  - Delimiter-run emphasis stack (flanking + rule of 3) in the inline scanner
  - Per-render reference-definition map threaded through block parsing and inline resolution
  - Reference links (full/collapsed/shortcut, images) resolved through sanitizeHref, titles discarded
  - html-block block token serialized as escaped literal text in `<pre class="md-html-block">`
  - Expected-escaped-output fixtures for every construct plus no-regression pins
affects: [25-02, reader, markdown-corpus]

# Actuals (#2632)
actuals:
  tokens: 12000
  tasks: 3
  commits: 3

# Tech tracking
tech-stack:
  added: []
  patterns:
    - Delimiter-run tokenization with CommonMark flanking and rule of 3
    - Definitions collected eagerly at block level (blockquotes parsed eagerly) before any inline serialization
    - Reference resolution as a token-level step before the rule map
    - HTML blocks grouped as block tokens and serialized only through esc()

key-files:
  created: []
  modified:
    - scripts/lib/markdown.mjs
    - scripts/lib/markdown.test.mjs

key-decisions:
  - "`_` stays non-special: only `*` runs become delimiter tokens (house rule preserved)"
  - "Reference lookup is normalised (trim, whitespace collapse, lowercase) and first definition wins"
  - "A definition never interrupts a running paragraph (startsBlock excludes it), matching CommonMark"
  - "Blockquote children parse eagerly during the block pass so forward references resolve"
  - "Definition titles are parsed and discarded, never serialized as attributes"
  - "HTML blocks serialize through the single esc() boundary into `<pre class=\"md-html-block\">`; MARKDOWN_CSS is untouched because `.reader-body pre` already styles it"
  - "On an unresolved reference the whole construct is emitted as literal text so its second bracket can never become an independent shortcut"

patterns-established:
  - "Delimiter stack: processEmphasis pairs closers left-to-right with the nearest valid opener, then mergeTextTokens restores text boundaries for the rule engine"
  - "Block-level collection before inline resolution: defs Map owned by renderMarkdown and threaded through parseBlocks/scanInline"

requirements-completed: [REND-04]

coverage:
  - id: D1
    description: "Nested emphasis via a delimiter-run stack; simple forms byte-identical"
    requirement: REND-04
    verification:
      - kind: unit
        ref: "scripts/lib/markdown.test.mjs#nested emphasis renders through the delimiter stack, exact output"
        status: pass
      - kind: unit
        ref: "scripts/lib/markdown.test.mjs#simple emphasis forms are byte-identical to the pre-stack output"
        status: pass
    human_judgment: false
  - id: D2
    description: "Reference definitions consumed (never rendered); full/collapsed/shortcut references resolve through the link policy; titles discarded"
    requirement: REND-04
    verification:
      - kind: unit
        ref: "scripts/lib/markdown.test.mjs#full, collapsed and shortcut references resolve; definitions never render"
        status: pass
      - kind: unit
        ref: "scripts/lib/markdown.test.mjs#reference destinations pass the same link policy as inline links"
        status: pass
      - kind: unit
        ref: "scripts/lib/markdown.test.mjs#definition titles are discarded, never serialized"
        status: pass
    human_judgment: false
  - id: D3
    description: "Block-level HTML grouped and rendered as escaped literal text in pre.md-html-block; script/style inert; inline HTML unchanged"
    requirement: REND-04
    verification:
      - kind: unit
        ref: "scripts/lib/markdown.test.mjs#block-level HTML groups into one escaped pre"
        status: pass
      - kind: unit
        ref: "scripts/lib/markdown.test.mjs#script and style blocks are inert escaped text"
        status: pass
      - kind: unit
        ref: "scripts/lib/markdown-corpus.test.mjs#every corpus file renders without throwing and emits only allowlisted tags"
        status: pass
    human_judgment: false
  - id: D4
    description: "All 26 generated artifacts byte-identical after the renderer change (isolated clean worktree, before/after SHA-256)"
    requirement: REND-04
    verification:
      - kind: other
        ref: "git worktree at HEAD: node scripts/catalog.mjs generate before/after; 26 artifact SHA-256 lists identical"
        status: pass
    human_judgment: false
  - id: D5
    description: "Browser backstop: a README containing script/style html blocks leaves the drawer unexecuted and unstyled"
    requirement: REND-04
    verification: []
    human_judgment: true
    rationale: "Backstop only - escaping already makes the output inert and is proven in Node; a browser merely confirms. Recorded unconfirmed in this run."

# Metrics
duration: 25min
completed: 2026-12-08
status: complete
---

# Phase 25 Plan 01: Broader CommonMark Summary

**Delimiter-stack emphasis, consumed reference definitions resolved through the existing link policy, and escaped inert HTML blocks inside the single-boundary markdown renderer**

## Performance

- **Duration:** ~25 min
- **Started:** 2026-12-08T12:05:00+08:00
- **Completed:** 2026-12-08T12:31:00+08:00
- **Tasks:** 3
- **Files modified:** 2

## Accomplishments
- Replaced greedy `**`/`*` pairing with a CommonMark-style delimiter-run stack (flanking + rule of 3); `***x***`, `**bold *italic***`, `*em **strong***` now nest, and every simple form is byte-identical.
- Definitions are consumed into one per-render `Map` (first wins, normalised labels) threaded through `parseBlocks` and `scanInline`; full, collapsed and shortcut references resolve case-insensitively including forward references; unresolved references stay literal; titles are discarded; every destination goes through `sanitizeHref`.
- HTML blocks (types 1-7) group into one block token and serialize only as `esc(lines.join('\n'))` inside `<pre class="md-html-block">`; `<script>`/`<style>` are inert, the rule map never sees their content, and definitions inside them are never collected.
- 26 generated artifacts proven byte-identical before/after in an isolated clean worktree (zero page delta), so `generate --check` stays green for the phase.

## Task Commits

Each task was committed atomically:

1. **Task 1: End-to-end nested emphasis - delimiter-run stack** - `5be1907` (feat)
2. **Task 2: Reference definitions and link resolution** - `1c98af0` (feat)
3. **Task 3: HTML blocks - escaped literal text in pre.md-html-block** - `39949b1` (feat)

## Files Created/Modified
- `scripts/lib/markdown.mjs` - delimiter stack (`classifyStarRun`, `processEmphasis`, `mergeTextTokens`), definition recognizer/map and reference resolver, html-block tokenizer and serializer
- `scripts/lib/markdown.test.mjs` - 27 new fixtures: nested emphasis, simple-form pins, reference forms, policy/escaping adversarial cases, html-block grouping and opacity

## Decisions Made
- `_` never becomes a delimiter (only `*` runs are tokenized) - the house rule that keeps `CYBER_SYS // LIGHT_HUD` literal.
- Definitions are recognised only at block start and never interrupt a paragraph; blockquote children parse eagerly so their definitions still resolve forward references.
- Reference-label lookup is `trim + collapse whitespace + lowercase` on both sides; the first definition wins.
- An unresolved reference emits the whole construct as one literal text token, so `[x][nope]` can never degrade into a partial shortcut link.
- HTML blocks use the existing `esc()` boundary and the reader's generic `pre` styling; `MARKDOWN_CSS` gained nothing.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Blockquote fixture needed a blank quoted line to test what it claims**
- **Found during:** Task 2 (reference definitions)
- **Issue:** The plan's fixture `> text\n> [r]: https://e.test` would put `[r]: ...` mid-paragraph inside the quote, where a definition is (correctly, per the plan's own "never interrupts a paragraph" rule) not collected - so the expected `<blockquote><p>text</p></blockquote>` + resolved `[r]` could not hold as written.
- **Fix:** The fixture uses `> text\n>\n> [r]: https://e.test\n\n[r]`, preserving the intent (a definition inside a blockquote is collected and resolves a later shortcut) while keeping the never-interrupts invariant.
- **Files modified:** scripts/lib/markdown.test.mjs
- **Verification:** `node --test scripts/lib/markdown.test.mjs` passes.
- **Committed in:** `1c98af0` (Task 2 commit)

**2. [Rule 3 - Blocking] Byte gate had to run in an isolated worktree**
- **Found during:** Task 1 (nested emphasis)
- **Issue:** A concurrent session is mid-flight in this repo (uncommitted `index.html` plus active edits to unrelated modules), so a tree-wide `generate --check` reports their stale artifacts, not mine.
- **Fix:** Ran `generate` before/after my change in a detached `git worktree` at HEAD and compared SHA-256 of all 26 artifacts - zero delta at each task. The shared working tree was left untouched (regenerated concurrent files were restored).
- **Files modified:** none
- **Verification:** 26/26 artifact hashes identical after every task.
- **Committed in:** n/a

---

**Total deviations:** 2 auto-fixed (1 bug, 1 blocking)
**Impact on plan:** The fixture fix keeps the plan's stated invariant intact; the isolated gate prevents a false red from another session's in-flight work. No scope creep.

## Issues Encountered
- Concurrent-session edits make global gates non-deterministic in the shared tree; gates were scoped to this phase's files or run in an isolated worktree. No blocker for this plan.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- The renderer now covers nested emphasis, reference links and inert HTML blocks with the house invariants intact, ready for the reader/corpus absorption plan (25-02).
- The browser inertness backstop is recorded unconfirmed; escaping already proves inertness in Node.

---
*Phase: 25-broader-commonmark*
*Completed: 2026-12-08*
