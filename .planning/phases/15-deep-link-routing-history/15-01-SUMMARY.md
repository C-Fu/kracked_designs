---
phase: 15-deep-link-routing-history
plan: 01
subsystem: ui
tags: [hash-routing, history-api, popstate, dialog, discriminated-union, textContent]

# Dependency graph
requires:
  - phase: 13-reader-drawer-component
    provides: READER_CORE_JS shell, template store, route bridges and the reader CSS
  - phase: 14-baked-integration-across-23-pages
    provides: the 23 baked pages that embed the reader
provides:
  - parseHash(hash, byFolder) - the shared three-shape union parser interpolated into every script
  - One drawer-owned history session - push once, replace within, seed on cold load, guarded back out
  - data-closing DOM marker and the kd:reader-route cold flag
  - Section links that replaceState instead of stacking
  - D-10 missing/notice/empty states built with createElement/textContent
affects: [15-02, 15-03]

actuals:
  tokens: 10688
  tasks: 3
  commits: 2

tech-stack:
  added: []
  patterns:
    - "Shared parser via Function.prototype.toString() interpolation: the unit table proves the shipped text"
    - "origin marker in history.state ('push' | 'seed') rather than a session variable"
    - "data-closing attribute: DOM-only dismiss intent, read by the route glue"

key-files:
  created: []
  modified:
    - scripts/lib/reader.mjs
    - scripts/lib/reader.test.mjs
    - scripts/lib/components.test.mjs
    - index.html
    - components.html
    - "21 <folder>/variants.html pages"

key-decisions:
  - "origin:'seed' disambiguates a cold-loaded entry from one we pushed, since D-05 seeds kd:'readme' too"
  - "pushEntry/replaceEntry are the only history writers, so the structural pin can count exactly one of each"
  - "The cancel handler keeps topSurface() and delegates to dismissReader so Esc moves history like the close button"
  - "Section-link clicks are delegated on #reader-body and only intercept kind === 'readme' targets"

patterns-established:
  - "One history writer per surface; route handlers reconcile the DOM only"
  - "Close never writes the DOM first: dismiss marks data-closing, back() runs, popstate closes"

requirements-completed: [ROUT-01, ROUT-02, ROUT-03]

coverage:
  - id: D1
    description: "parseHash union grammar: readme / viewer / none, guarded percent decode, case-sensitive readme"
    requirement: ROUT-01
    verification:
      - kind: unit
        ref: "scripts/lib/reader.test.mjs#parseHash: the shared union table never collides and never throws (D-01)"
        status: pass
      - kind: unit
        ref: "scripts/lib/reader.test.mjs#parseHash: its exact source ships in the drawer core and the route glue"
        status: pass
    human_judgment: false
  - id: D2
    description: "One drawer history session: push from closed, seed on cold load, replace within, guarded back on dismiss"
    requirement: ROUT-02
    verification:
      - kind: unit
        ref: "scripts/lib/reader.test.mjs#READER_CORE_JS: one writer - push from closed, seed on cold, replace within (D-03, D-05)"
        status: pass
      - kind: unit
        ref: "scripts/lib/reader.test.mjs#READER_CORE_JS: dismiss is a guarded back, seed replaces to base (D-04, D-05)"
        status: pass
      - kind: e2e
        ref: "playwright chromium over 127.0.0.1: variants.html cold seed -> dismiss -> click push -> Back close"
        status: pass
    human_judgment: false
  - id: D3
    description: "Foreign hashes ignored and section links replace the entry"
    requirement: ROUT-03
    verification:
      - kind: unit
        ref: "scripts/lib/reader.test.mjs#READER_CORE_JS: body section links replace the entry and never push (D-06)"
        status: pass
      - kind: e2e
        ref: "playwright chromium: #grid with the drawer open leaves it open; injected section link keeps history.length"
        status: pass
    human_judgment: false
  - id: D4
    description: "D-10 failure copy built with textContent plus the quiet .reader-notice style"
    requirement: ROUT-03
    verification:
      - kind: unit
        ref: "scripts/lib/reader.test.mjs#READER_CORE_JS: failure copy is textContent-built with the D-10 strings and the notice style"
        status: pass
      - kind: e2e
        ref: "playwright chromium: #readme/nope_ui missing state; #readme/gundam_ui/bogus-section notice"
        status: pass
    human_judgment: false

duration: 45min
completed: 2026-12-07
status: complete
---

# Phase 15 Plan 01: Shared Drawer Routing Summary

**Union hash parser plus a single drawer-owned history session: push once per drawer session, replace within it, seed on cold load, guarded back on dismiss, section links that replace, and textContent-only failure states across all 23 baked pages.**

## Performance

- **Duration:** 45 min
- **Started:** 2026-12-07T08:20:00Z
- **Completed:** 2026-12-07T09:05:00Z
- **Tasks:** 3
- **Files modified:** 26 in the first task commit, 25 in the second (23 regenerated pages + scripts)

## Accomplishments
- `parseHash` exported from `reader.mjs` and interpolated verbatim into `READER_CORE_JS`, `README_ROUTE_JS` and (in 15-02) the root `CLIENT_JS`; the 16-row unit table proves the shipped source.
- The drawer core is the single drawer history writer: `pushEntry`/`replaceEntry` wrap the API once each, `history.back()` lives only in `dismissReader`, and `origin` (`push` | `seed`) in `history.state` disambiguates a cold seed from an owned entry.
- `README_ROUTE_JS` stays history-free: it parses the union, dispatches `kd:reader-route` with `{key, section, cold}` and only closes on the base hash or a pending `data-closing` dismiss.
- Foreign hashes (`#grid`, components' `#<folder>`) never close an open drawer; in-drawer section links `replaceState` the same entry; missing/notice/empty copy is DOM-built with `textContent`.
- The full 25-artifact set regenerated; `catalogue.json` and `components.json` byte-identical.

## Task Commits

Each task was committed atomically:

1. **Task 1: tracer - variants README route opens, dismisses by guarded back, and cold-loads from the hash** - `90b66ad` (feat)
2. **Task 2: expand - foreign hashes ignored, section links replace, failure states with textContent copy** - `67febf0` (feat)
3. **Task 3: gate - full suite, strict validation, byte identity and the plan summary** - this summary commit (docs)

## Files Created/Modified
- `scripts/lib/reader.mjs` - `parseHash`, the history session (`routeUrl`/`entryState`/`originOf`/`pushEntry`/`replaceEntry`/`writeRoute`/`dismissReader`), section-link delegation, D-10 states, `.reader-notice`
- `scripts/lib/reader.test.mjs` - 16-row parseHash table + 6 successor/new invariants (37 tests)
- `scripts/lib/components.test.mjs` - the blanket no-history pin succeeded by the single-writer structural contract
- `index.html`, `components.html`, 21 `<folder>/variants.html` - regenerated embeds

## The state machine as shipped

State shapes (the only ones ever written):
- `{kd:'base'}` - the page's own entry (initial seed, cold dismiss)
- `{kd:'viewer', origin:'push'}` - one viewer session entry (15-02)
- `{kd:'readme', key, section, origin:'push'}` - one drawer session entry
- `{kd:'readme', key, section, origin:'seed'}` - cold-load deep-link entry

Transitions:
- Open from closed (click / page anchor): `pushState(origin:'push')`, then `showModal()`.
- Open/switch while open (second README, section link, in-drawer key change): `replaceState`, preserving origin.
- Cold route (`kd:reader-route` with `cold:true`): `replaceState(origin:'seed')`, no push.
- Route on popstate: no history write at all (`mode 'none'`).
- Dismiss on an owned entry: set `data-closing`, `history.back()`; `popstate` -> route -> `kd:reader-route-close` -> `closeSurface()`.
- Dismiss on a seeded/foreign entry: `replaceState({kd:'base'}, pathname+search)` then close directly.

## Successor pin map

| Retired pin | Successor |
|---|---|
| `READER_CORE_JS` writes no history (`reader.test.mjs:194`) | Exactly one `history.pushState(`, one `history.replaceState(`, one `history.back(`; `history.state` guard; no `hashchange`/`location.hash =`; no push in the route handler slice; back only in `dismissReader` |
| `README_ROUTE_JS` writes no history (`reader.test.mjs:263`) | Unchanged in spirit (no `history.`, no `hashchange`, no hash assignment) plus embeds `parseHash.toString()`, readme branch precedes close, close reachable only for base hash or `data-closing` |
| Composed reader writes no history (`components.test.mjs:574`) | Route glue has no `history.`; the core has exactly one of each writer |

parseHash table size: 16 rows in the byFolder table plus 5 context assertions (null map, folder anchor both ways, no-throw inputs).

## Variants browser smoke (Chromium over 127.0.0.1)

| Step | Observed |
|---|---|
| Cold load `#readme/gundam_ui` | dialog open, title from the gundam README, state `{kd:'readme', key:'gundam_ui', section:'', origin:'seed'}`, hash unchanged |
| Click Close on the seed | dialog closed, hash `""`, state `{kd:'base'}`, same document |
| Click the header README anchor | dialog open, `history.length` +1, state `{..., origin:'push'}` |
| `history.back()` | dialog closed, hash `""` |
| Instrumented log | 4 records (seed replace, base replace, push, back); **0** `pushState` with `duringPop: true` |

## Decisions Made
- `origin:'seed'` is required because D-05 seeds `kd:'readme'` too, so the kd check alone cannot tell a cold entry from an owned one.
- The cancel handler keeps the pinned `topSurface()` call and routes to `dismissReader`, keeping the surface entry's `close: closeSurface` literal the existing test pins.
- The `location.hash =` prohibition is asserted with a negative lookahead (`=(?!=)`) so legitimate `===` comparisons are not false positives.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
- No README in the corpus contains an in-drawer section link (`[x](#y)`), so the section-replace behaviour was exercised by appending a real anchor to `#reader-body` at runtime during the smoke; the delegated handler path is identical. The full matrix in 15-03 records this.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- 15-02 can reuse `parseHash` on root and split the viewer close against this proven drawer state machine.
- Suite: 286 tests (285 pass, 1 host symlink skip) - never below the 280 baseline.

---
*Phase: 15-deep-link-routing-history*
*Completed: 2026-12-07*
