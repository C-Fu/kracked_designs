---
phase: 13-reader-drawer-component
plan: 01
subsystem: ui
tags: [dialog, drawer, css, template, inline-script, markdown, accessibility]

requires:
  - phase: 12-markdown-renderer-rule-map
    provides: MARKDOWN_CSS rule-map selectors, renderMarkdown() escaped fragment with heading ids

provides:
  - READER_CSS (root tokens + MARKDOWN_CSS + scoped drawer/markdown typography + entry motion)
  - renderReaderShell(options) (dialog shell with header, badge, close button, empty body)
  - renderTemplateStore(readmes) (ordered inert <template data-readme> store)
  - inlineScript(...parts) (one classic <script> composer with </script neutralisation)

affects: [14-baked-integration-across-23-pages, 15-deep-link-routing-history]

actuals:
  tokens: 14950
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - "One reader library composes its CSS from the Phase 12 rule map instead of re-styling markdown"
    - "Every markdown selector is scoped under .reader-body; a test rejects bare tag selectors"
    - "Template store order is the caller's array order, never object iteration"
    - "inlineScript is the single script-tag boundary and neutralises </script"

key-files:
  created:
    - scripts/lib/reader.mjs
    - scripts/lib/reader.test.mjs
  modified: []

key-decisions:
  - "MARKDOWN_CSS is interpolated verbatim; the drawer adds typography only through .reader-body-scoped rules"
  - "The dialog carries no display rule and no hidden toggle - dialog.open is the only open/closed state"
  - "Entry motion is @starting-style behind prefers-reduced-motion:no-preference; there is no exit animation"

patterns-established:
  - "Reader CSS invariant scan: parse rule selectors, reject bare tag selectors, audit font-size/font-weight against the 4x2 scale"
  - "Attribute escaping pin: hostile quote/injection fixtures assert esc() output and no raw quote"

requirements-completed: [REND-03]

coverage:
  - id: D1
    description: "Right-edge 720px drawer / full-screen mobile geometry with pinned header and scrolling body"
    requirement: REND-03
    verification:
      - kind: unit
        ref: "scripts/lib/reader.test.mjs#READER_CSS: right-edge drawer geometry, backdrop and mobile full-screen (D-01)"
        status: pass
      - kind: unit
        ref: "scripts/lib/reader.test.mjs#READER_CSS: the dialog never overrides its own display (UI-SPEC geometry note)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Narrow-column readability: scoped markdown typography, local table/pre overflow, wrapping at 320px and 200% zoom"
    requirement: REND-03
    verification:
      - kind: unit
        ref: "scripts/lib/reader.test.mjs#READER_CSS: tables and pre scroll locally, long strings wrap"
        status: pass
      - kind: unit
        ref: "scripts/lib/reader.test.mjs#READER_CSS: every markdown selector is scoped, never a bare tag (no leakage)"
        status: pass
    human_judgment: true
    rationale: "Visual readability at 320px/200% zoom is a held-out visual check; string pins prove selectors and overflow rules, not rendered legibility."
  - id: D3
    description: "Accessible dialog shell: aria-labelledby, autofocused named close control, escaped catalogue hook"
    requirement: REND-03
    verification:
      - kind: unit
        ref: "scripts/lib/reader.test.mjs#renderReaderShell: dialog hooks, accessible close and autofocus (D-02, D-03)"
        status: pass
      - kind: unit
        ref: "scripts/lib/reader.test.mjs#renderReaderShell: catalogue href is escaped and defaults to index.html"
        status: pass
    human_judgment: false
  - id: D4
    description: "Ordered template store with validated unique keys, escaped attributes and optional raw path"
    verification:
      - kind: unit
        ref: "scripts/lib/reader.test.mjs#renderTemplateStore: caller order is preserved and empty input is empty output"
        status: pass
      - kind: unit
        ref: "scripts/lib/reader.test.mjs#renderTemplateStore: invalid and duplicate keys throw, output is deterministic"
        status: pass
    human_judgment: false
  - id: D5
    description: "One-script composer that neutralises </script breakout"
    verification:
      - kind: unit
        ref: "scripts/lib/reader.test.mjs#inlineScript: a hostile payload cannot break out of the script tag"
        status: pass
    human_judgment: false

duration: 24min
completed: 2026-12-07
status: complete
---

# Phase 13 Plan 01: Reader Presentation Layer Summary

**Shared reader library with a scoped 720px drawer CSS, an accessible dialog shell, an ordered inert template store and a breakout-safe inline-script composer**

## Performance

- **Duration:** 24 min
- **Started:** 2026-12-07T06:03:00Z (approx)
- **Completed:** 2026-12-07T06:28:00Z (approx)
- **Tasks:** 3
- **Files modified:** 2

## Accomplishments
- `scripts/lib/reader.mjs` now exports `READER_CSS`, `renderReaderShell()`, `renderTemplateStore()` and `inlineScript()`.
- `READER_CSS` composes the root token set, the Phase 12 `MARKDOWN_CSS` verbatim, `.reader-body`-scoped typography on the 32/16/14/12 - 400/600 scale, local table/pre overflow, wrapping, and entry-only `@starting-style` motion.
- `renderReaderShell()` emits the single `<dialog id="reader">` with `aria-labelledby`, badge, autofocused named close button and an escaped `data-catalogue` hook.
- `renderTemplateStore()` preserves caller order, rejects invalid/duplicate keys and escapes every attribute; `inlineScript()` emits exactly one classic script and neutralises `</script`.
- 15 reader tests pin every invariant; the full suite grew from 237 to 252 tests with 0 failures.

## Task Commits

Each task was committed atomically:

1. **Task 1: tracer - reader.mjs module skeleton, drawer geometry and the dialog shell** - `bb0ab2a` (feat)
2. **Task 2: markdown typography, local overflow and entry-only motion** - `bd9199b` (feat)
3. **Task 3: ordered template store and the one-script composer** - `a12c574` (feat)

**Plan metadata:** this commit (docs: complete presentation layer plan)

## Files Created/Modified
- `scripts/lib/reader.mjs` - the shared reader presentation layer (CSS, shell, template store, script composer)
- `scripts/lib/reader.test.mjs` - 15 string-level invariant tests

## Decisions Made
- MARKDOWN_CSS stays verbatim inside `READER_CSS`; drawer typography lives only in `.reader-body` rules.
- Table cells and inline/fenced code use the 14px label role; headings carry h1 32 / h2-h3 16 / h4 14.
- `inlineScript` is the only place a `<script>` tag is written; it filters empty parts and case-insensitively rewrites `</script`.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
None.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Plan 13-02 builds `READER_CORE_JS` and `README_ROUTE_JS` on this module and test harness.
- Browser UAT for rendered readability remains open (recorded in 13-RESEARCH.md).

## Self-Check: PASSED

- reader.mjs and reader.test.mjs exist and are committed (bb0ab2a, bd9199b, a12c574).
- `node --test scripts/lib/reader.test.mjs` - 15 tests pass.
- `node --test scripts/lib/` - 252 tests, 251 pass, 1 host skip, 0 fail.
- `node scripts/catalog.mjs generate --check` - 25/25 artifacts up to date.
- `git diff --exit-code -- catalogue.json components.json` - byte-identical.

---
*Phase: 13-reader-drawer-component*
*Completed: 2026-12-07*
