---
phase: 13-reader-drawer-component
plan: 02
subsystem: ui
tags: [dialog, overlay-stack, scroll-lock, focus, custom-events, popstate, coexistence]

requires:
  - phase: 13-reader-drawer-component
    provides: READER_CSS, renderReaderShell, renderTemplateStore, inlineScript (plan 13-01)
  - phase: 12-markdown-renderer-rule-map
    provides: rendered README fragments with heading ids

provides:
  - READER_CORE_JS (trigger delegation, native showModal, clone-only content, three states, focus restore, overlay stack, routed cancel, refcounted lock, backdrop guard, section reveal)
  - README_ROUTE_JS (readme-only hash parse, DOM event bridge, popstate listener, no history writes)

affects: [14-baked-integration-across-23-pages, 15-deep-link-routing-history]

actuals:
  tokens: 17350
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - "Single-owner Esc: native dialog cancel is preventDefault()ed and routed through a module-scoped stack; an ordered document keydown guard uses stopImmediatePropagation without preventing the native cancel"
    - "Refcounted scroll lock saves and restores the exact inline overflow/padding-right and compensates the measured scrollbar gap"
    - "Core and route IIFEs communicate only through document CustomEvents (kd:reader-route, kd:reader-route-close, kd:reader-open)"
    - "Template map is Object.create(null); content enters only via template.content.cloneNode(true) and replaceChildren"

key-files:
  created: []
  modified:
    - scripts/lib/reader.mjs
    - scripts/lib/reader.test.mjs

key-decisions:
  - "lastFocus is captured only on the first open, so a route/content update never strands focus on the hidden close button"
  - "The keydown guard never preventDefault()s - the native cancel event remains the only Esc close path for the drawer"
  - "Missing/empty copy is built with createElement/textContent; state links pass through safeHref (relative or http/https only)"

patterns-established:
  - "String-level behaviour pins for IIFE scripts: extract the guard/cancel block by text range and assert both presence and absence of APIs"
  - "Cross-IIFE coexistence proof: no window assignment, no shared element ids, no shared event names"

requirements-completed: [READ-02, READ-03]

coverage:
  - id: D1
    description: "Delegated plain-left-click trigger opens the native dialog, clones the template and restores focus on close"
    requirement: READ-02
    verification:
      - kind: unit
        ref: "scripts/lib/reader.test.mjs#READER_CORE_JS: parses and is a guarded IIFE with the native dialog path (D-09)"
        status: pass
    human_judgment: true
    rationale: "Real pointer, modifier-click and focus-return behaviour needs a browser; D-09 forbids a DOM library, so the UAT checklist is the behavioural proof."
  - id: D2
    description: "Single-owner overlay stack and routed cancel; one Esc closes one surface"
    requirement: READ-03
    verification:
      - kind: unit
        ref: "scripts/lib/reader.test.mjs#READER_CORE_JS: one overlay stack owns Esc, routed through the cancel event (D-04)"
        status: pass
    human_judgment: true
    rationale: "The interaction with the viewer underneath is a live-browser ordering behaviour; string pins prove the contract only."
  - id: D3
    description: "Refcounted scroll lock that restores the exact prior inline values"
    requirement: READ-03
    verification:
      - kind: unit
        ref: "scripts/lib/reader.test.mjs#READER_CORE_JS: scroll lock is refcounted and restores the exact inline values (D-06)"
        status: pass
    human_judgment: true
    rationale: "Scrollbar-gap measurement and page-scroll behaviour are runtime facts; no DOM harness exists by D-09."
  - id: D4
    description: "Three drawer states with DOM-built copy and scheme-checked links"
    verification:
      - kind: unit
        ref: "scripts/lib/reader.test.mjs#READER_CORE_JS: three states, DOM-built copy and scheme-checked hrefs (D-08)"
        status: pass
    human_judgment: true
    rationale: "Visual reading of the state messages and link targets is a browser check; the text-level contract is pinned."
  - id: D5
    description: "Readme route glue: guarded decode, popstate only, no history writes"
    verification:
      - kind: unit
        ref: "scripts/lib/reader.test.mjs#README_ROUTE_JS: readme-only parse, guarded decode, popstate only, no history writes"
        status: pass
    human_judgment: false
  - id: D6
    description: "Coexistence with the components filter without shared globals, ids or events"
    requirement: READ-03
    verification:
      - kind: unit
        ref: "scripts/lib/reader.test.mjs#reader and components filter coexist as separate IIFEs with no shared state (D-07)"
        status: pass
    human_judgment: false
  - id: D7
    description: "Browser UAT checklist from 13-RESEARCH.md (viewer underneath, backdrop drag-select, mobile full-screen, 320px/200% readability, reduced motion)"
    verification: []
    human_judgment: true
    rationale: "No browser automation or DOM library is allowed in the repo; every pointer, focus, scroll-lock and visual item awaits a human browser pass."

duration: 21min
completed: 2026-12-07
status: complete
---

# Phase 13 Plan 02: Reader Core and Route Summary

**One native-dialog reader IIFE with stack-owned Esc, refcounted scroll lock, clone-only content, three states and a DOM-event route bridge that never writes history**

## Performance

- **Duration:** 21 min
- **Started:** 2026-12-07T06:29:00Z (approx)
- **Completed:** 2026-12-07T06:50:00Z (approx)
- **Tasks:** 3
- **Files modified:** 2

## Accomplishments
- `READER_CORE_JS` now covers open/close, header derivation, focus save/restore, the overlay stack, routed `cancel`, refcounted scroll lock, the backdrop selection guard, missing/empty states and section reveal.
- `README_ROUTE_JS` parses `#readme/<key>[/<section>]` with guarded `decodeURIComponent`, bridges to the core via `kd:reader-route` / `kd:reader-route-close`, listens to `popstate` only and writes no history.
- A coexistence test proves the reader and the components filter share no window globals, element ids or event names.
- The reader suite is 25 tests; the full suite is 262 tests (261 pass, 1 host skip), generate --check is 25/25 and catalogue.json/components.json are byte-identical.

## Task Commits

Each task was committed atomically:

1. **Task 1: tracer - core open/close with clone-only content, header derivation and focus restore** - `9e01eb6` (feat)
2. **Task 2: overlay stack, routed cancel, refcounted lock, backdrop guard and the three states** - `93dc9c6` (feat)
3. **Task 3: readme route glue, filter coexistence proof and the full gate** - `ebaddfa` (feat)

**Plan metadata:** this commit (docs: complete reader core and route plan)

## Files Created/Modified
- `scripts/lib/reader.mjs` - added `READER_CORE_JS` and `README_ROUTE_JS`
- `scripts/lib/reader.test.mjs` - 10 additional behaviour pins (25 total in the file)

## Decisions Made
- `lastFocus` is captured only on the first open; content updates while open do not overwrite it, and close skips targets still inside the dialog.
- The Esc guard lives in a named `guardEscape` function so its contract (stop propagation, never prevent the native cancel) is directly testable.
- Missing/empty states always offer a way out: raw link when resolvable, otherwise the catalogue.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
None.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- `reader.mjs` exports all six building blocks; Phase 14 can compose `inlineScript(READER_CORE_JS, page script)` with the core first.
- Browser UAT remains open for every pointer/focus/lock/visual item (checklist in 13-RESEARCH.md and the phase verification report).

## Self-Check: PASSED

- `reader.mjs` and `reader.test.mjs` exist and are committed (9e01eb6, 93dc9c6, ebaddfa).
- `node --test scripts/lib/reader.test.mjs` - 25 tests pass.
- `node --test scripts/lib/` - 262 tests, 261 pass, 1 host skip, 0 fail.
- `node scripts/catalog.mjs generate --check` - 25/25 artifacts up to date.
- `git diff --exit-code -- catalogue.json components.json` - byte-identical.

---
*Phase: 13-reader-drawer-component*
*Completed: 2026-12-07*
