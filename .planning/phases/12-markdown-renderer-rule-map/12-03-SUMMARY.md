---
phase: 12-markdown-renderer-rule-map
plan: "03"
subsystem: generation library
tags: [rule-map, tokens, css, hex, cmp, status, page, textcontent-invariant]

requires:
  - phase: 12-02
    provides: "scripts/lib/markdown.mjs token model (scanInline/serializeInline/parseBlocks)"
provides:
  - "RULE_MAP - five ordered rules: prompt (block), hex, cmp, status, page"
  - "MARKDOWN_CSS - one selector per rule className plus the hex-cell tint"
  - "Token-level rule engine (applyInlineRules, blockRuleClass, serializeRule)"
affects: [reader drawer, baked integration]

actuals:
  tokens: 6500
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - "Rules are declarative objects over tokens; first match wins per position and wrap() may decline"
    - "Attribute allowlist at serialization: only validated --c/--cell-color hex and fixed status vocabulary"

key-files:
  created: []
  modified: [scripts/lib/markdown.mjs, scripts/lib/markdown.test.mjs, scripts/lib/markdown-corpus.test.mjs]

key-decisions:
  - "RULE_MAP order is precedence: prompt (block), hex, cmp, status, page"
  - "Status fires only in a table cell whose header is exactly 'Status' - zero corpus matches, so never a false positive"
  - "Page hook is code-context-only for repo-relative .html/.md/.json paths; a bare filename is not a page token"
  - "Hex table tint uses the first regex-validated 6-digit match from token text, never a value parsed back out of HTML"

patterns-established:
  - "Adding a treatment = one RULE_MAP entry + one MARKDOWN_CSS selector + one RULE_FIXTURES entry; the generated tests enforce all three"

requirements-completed: [REND-02]

coverage:
  - id: D1
    description: "Ordered rule map with prompt box, hex chips (+validated cell tint), CMP pills, status and page hooks"
    requirement: REND-02
    verification:
      - kind: unit
        ref: "scripts/lib/markdown.test.mjs (70 tests)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Every rule className has MARKDOWN_CSS and a fixture; fixtures and rules cross-asserted"
    requirement: REND-02
    verification:
      - kind: unit
        ref: "scripts/lib/markdown.test.mjs#every fixture key belongs to a rule in RULE_MAP"
        status: pass
    human_judgment: false
  - id: D3
    description: "Rules never change textContent: per rule and across all 23 corpus files"
    requirement: REND-02
    verification:
      - kind: integration
        ref: "scripts/lib/markdown-corpus.test.mjs#rules decorate but never change textContent across the corpus"
        status: pass
    human_judgment: false

duration: 20min
completed: 2026-12-07
status: complete
---

# Phase 12 Plan 03: Rule Map Summary

**An ordered, token-level rule map (prompt, hex, cmp, status, page) with generated collateral proving each rule's contexts, CSS and textContent invariant - fences stay opaque and no rule ever sees serialized markup.**

## Performance

- **Duration:** 20 min
- **Started:** 2026-12-07T06:05Z
- **Completed:** 2026-12-07T06:25Z
- **Tasks:** 3
- **Files modified:** 3

## Accomplishments
- `RULE_MAP` ordered: `prompt` (block, keyed on the nearest heading text), `hex`, `cmp`, `status`, `page`
- Rule engine runs on inline text/code tokens only, one left-to-right pass, first non-null wrap wins; rule tokens serialize as `<span class="...">` with an allowlisted attribute set only (`--c`/`--cell-color` hex, fixed `data-status` vocabulary)
- Hex-bearing table cells gain `<td class="hex-cell" style="--cell-color:#RRGGBB">` from the first validated 6-digit match in token text, with the chip inside
- `MARKDOWN_CSS` ships `.md-prompt`, `.md-hex`, `.md-hex::before`, `.md-cmp`, `.md-status`, `.md-page`, `.hex-cell`
- Generated collateral: for every rule a positive fixture, negative fixture, textContent invariant, fence-inert contexts check; a reverse meta-test ties fixtures to rules
- Corpus-wide invariant: for all 23 files, `textOf(render(text))` equals `textOf(render(text, { rules: [] }))`, and rule-on output stays byte-deterministic

## Rule fixture matrix

| Rule | Positive | Negative | Contexts |
|------|----------|----------|----------|
| prompt | `## Original Prompt` + quote | `## Other` + quote | block |
| hex | `#ffee00` | `#FF12` / `#FF122BFF` | text, code |
| cmp | `CMP-01` | `CMP-1` | text, code |
| status | table under `Status` header | table under `Name`, prose, code span | text |
| page | `` `gundam_ui/index.html` `` | `` `index.html` ``, plain text | code |

## Task Commits

1. **Task 1: token rule engine, prompt+hex, cell tint** - `3e91801` (feat)
2. **Task 2: cmp, status, page rules** - `364c742` (feat)
3. **Task 3: generated collateral + corpus invariant** - `ef924b3` (test)

## Files Created/Modified
- `scripts/lib/markdown.mjs` - RULE_MAP, MARKDOWN_CSS, rule engine, serializeRule, cell tint
- `scripts/lib/markdown.test.mjs` - 70 unit fixtures incl. generated per-rule tests
- `scripts/lib/markdown-corpus.test.mjs` - 6 corpus invariants incl. rules-on vs rules-off textContent

## Decisions Made
- Status hook is table-cell-scoped to a `Status` header and a fixed vocabulary; it cannot fire falsely on today's corpus.
- Page hook is code-only and requires a directory segment, so prose file names are never decorated.
- The tint value is taken from the token stream, never parsed back out of rendered HTML.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
None.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- `RULE_MAP`, `MARKDOWN_CSS` and the slugger are exported for Phase 13's drawer and Phase 15's anchor resolution.
- `generate --check` green: still zero generated artifacts changed in this phase.

---
*Phase: 12-markdown-renderer-rule-map*
*Completed: 2026-12-07*
