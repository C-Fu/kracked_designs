---
phase: 15-deep-link-routing-history
plan: 02
subsystem: ui
tags: [hash-routing, history-api, popstate, viewer, dialog, joint-session-history]

# Dependency graph
requires:
  - phase: 15-deep-link-routing-history
    provides: 15-01's parseHash union and the drawer history session
provides:
  - Root union route(): viewer | readme | none, bridging to the drawer over DOM events
  - Split viewer close - closeViewerDom() (DOM only) vs dismissViewer() (guarded history move)
  - One-entry viewer session - push from closed, replace on Prev/Next
  - {kd:'base'} seed and the origin-guarded dismiss
  - S6 superseded: Back after closing the viewer is coherent and Forward replays
affects: [15-03]

actuals:
  tokens: 11250
  tasks: 2
  commits: 2

tech-stack:
  added: []
  patterns:
    - "One history writer per surface: root route() only reconciles the DOM"
    - "data-closing on both overlays: dismiss intent survives a foreign landing entry"
    - "Iframe teardown by element swap: destroys the browsing context without navigating the joint session history"

key-files:
  created: []
  modified:
    - scripts/lib/render.mjs
    - scripts/lib/render.test.mjs
    - index.html

key-decisions:
  - "The viewer keeps {kd:'base'} on a cold load; dismiss then takes the replace branch - no separate viewer seed marker"
  - "Prev/Next replace the viewer entry so one session owns one entry"
  - "Repair: replace the iframe element instead of removing its src, because the child navigation truncated forward entries and killed Back/Forward replay"
  - "Repair: mirror the drawer's data-closing marker on the viewer so a dismiss-back onto #grid still closes it"

patterns-established:
  - "Route reconciliation is DOM-only; every history write lives in a click/dismiss path"

requirements-completed: [ROUT-01, ROUT-02]

coverage:
  - id: D1
    description: "Root union router: README route opens the drawer without closing the viewer; viewer route closes the drawer and opens the viewer; foreign hashes close nothing"
    requirement: ROUT-01
    verification:
      - kind: unit
        ref: "scripts/lib/render.test.mjs#catalogue script: route never pushes and delegates the DOM close (D-04, D-07)"
        status: pass
      - kind: e2e
        ref: "playwright chromium over 127.0.0.1: viewer+drawer stack, #grid ignored, cold viewer URL"
        status: pass
    human_judgment: false
  - id: D2
    description: "Split viewer close with a guarded back, one-entry session and base seed (S6 superseded)"
    requirement: ROUT-02
    verification:
      - kind: unit
        ref: "scripts/lib/render.test.mjs#catalogue script: viewer session entry, guarded dismiss and base seed (D-05, D-07)"
        status: pass
      - kind: e2e
        ref: "playwright chromium: Close -> Back -> Forward reopens the viewer; Esc drawer-then-viewer order"
        status: pass
    human_judgment: false
  - id: D3
    description: "Shared parseHash ships verbatim on root with a single popstate listener"
    requirement: ROUT-02
    verification:
      - kind: unit
        ref: "scripts/lib/render.test.mjs#catalogue script: the shared union parser ships verbatim (D-01)"
        status: pass
      - kind: unit
        ref: "scripts/lib/render.test.mjs#catalogue script: one popstate listener, no hashchange, no hash assignment (ROUT-02)"
        status: pass
    human_judgment: false

duration: 30min
completed: 2026-12-07
status: complete
---

# Phase 15 Plan 02: Root Union Router & Split Viewer Close Summary

**Root now speaks one hash grammar: README routes open the drawer over an untouched viewer, viewer routes close the drawer and reconcile forward, and the viewer close is a guarded history move instead of a hash-less push - Back/Forward replay works again.**

## Performance

- **Duration:** 30 min
- **Started:** 2026-12-07T09:06:00Z
- **Completed:** 2026-12-07T09:36:00Z
- **Tasks:** 2
- **Files modified:** 3

## Accomplishments
- Imported `parseHash` from `reader.mjs`, deleted the local viewer-only parser, and interpolated `${parseHash.toString()}` so root ships the exact unit-tested source.
- Rewrote `route()` as union reconciliation: viewer -> optional drawer DOM close + `open(push:false)`; readme -> `kd:reader-route` only; none -> close only on the base hash or a pending `data-closing`, otherwise ignore (`#grid`, `#<folder>`).
- Split `close()` into `closeViewerDom()` (DOM teardown only) and `dismissViewer()` (guarded back for a pushed entry, replace-to-base for a cold-loaded one); `#vclose`, the backdrop and Esc call the dismiss; `route()` calls only the DOM teardown.
- One viewer session owns one entry: `open()` pushes `{kd:'viewer', origin:'push'}` from closed and replaces while open, so Prev/Next no longer stack previews.
- Seeded `{kd:'base'}` and superseded the accepted S6 back-hash deviation.

## Task Commits

1. **Task 1: tracer - root union route, split viewer close and the viewer-under-drawer smoke** - `ee41279` (feat)
2. **Task 2: successor invariants and the root gate** - `d4e0b20` (test)

## Files Created/Modified
- `scripts/lib/render.mjs` - union route, split close, viewer session entry, base seed
- `scripts/lib/render.test.mjs` - 4 new root-router pins (22 tests total)
- `index.html` - regenerated (the only changed artifact)

## Successor pin list (catalogue script)

| Pin | Assertion |
|---|---|
| Shared parser | `parseHash.toString()` embedded verbatim, exactly one `function parseHash(hash, byFolder)`, call sites `parseHash(location.hash, byFolder)` |
| Single listener | exactly one `addEventListener("popstate"`, no `addEventListener("hashchange"`, no `location.hash =` assignment |
| Route is DOM-only | `function route()` slice has no `pushState(`, references `closeViewerDom`, never `dismissViewer` |
| Viewer stays underneath | the readme branch contains `kd:reader-route` and no `closeViewerDom`; the viewer branch precedes it |
| Dismiss guard | `dismissViewer` reads `history.state`, requires `kd === "viewer"` and `origin !== "seed"`, calls `history.back()`, and has the `replaceState({kd:'base'})` cold branch |
| Call sites | `#vclose` click, backdrop click and the Esc branch all reach `dismissViewer` |
| One entry | `if (wasOpen) history.replaceState(history.state, "", url)` / `else history.pushState({kd:"viewer", origin:"push"}, "", url)` before focus |
| Foreign landing | the none branch consults `viewer.hasAttribute("data-closing")` |

## Browser smoke (Chromium over 127.0.0.1)

| Step | Observed |
|---|---|
| Load | `history.state` = `{kd:'base'}` |
| Card click | viewer open, `{kd:'viewer', origin:'push'}`, hash `#/cyberpunk_ui` |
| `#vcode` click | drawer open **and** viewer open, `{kd:'readme', key, section, origin:'push'}` |
| Esc 1 | drawer closed, viewer open, `body.overflow` still `hidden` |
| Esc 2 | viewer closed, `body.overflow` restored to `""` |
| Forward after both | viewer reopened, state `{kd:'viewer', origin:'push'}` |
| Cold `#/gundam_ui/index.html` -> Close | viewer closed, state `{kd:'base'}`, hash cleared, same document |
| `#grid` with drawer+viewer open | both stay open, hash `#grid` |
| Close from a `#grid` entry | viewer closed (repair below) |
| Instrumentation | 0 `pushState` with `duringPop: true` |

## Decisions Made
- `{kd:'base'}` on a cold viewer entry is enough: dismiss sees a non-viewer state and takes the replace branch (D-04's cold-loaded path).
- Prev/Next replace the entry; a stack of previews contradicts "one session, one entry".

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Iframe `src` teardown truncated the forward history**
- **Found during:** Task 1 smoke (Close -> Forward did not reopen the viewer)
- **Issue:** `frame.removeAttribute("src")` navigates the iframe; the child navigation prunes the joint session history's forward entries, so Forward replay after Close was dead.
- **Fix:** `closeViewerDom()` swaps the iframe element for a fresh blank one (same id/title/loading/allow) and rebinds `frame`; the browsing context is destroyed (timers and audio stop) without a navigation.
- **Files modified:** scripts/lib/render.mjs
- **Verification:** Close -> Forward reopens the viewer with state `{kd:'viewer', origin:'push'}`; suite green.
- **Committed in:** `ee41279`

**2. [Rule 1 - Bug] Dismiss-back onto a foreign hash left the viewer open**
- **Found during:** Task 1 smoke (`#grid` behind the viewer, then Close)
- **Issue:** `route()` deliberately ignores foreign hashes (D-09), so the popstate produced by the viewer's own dismiss onto `#grid` was ignored and the viewer stayed open - the drawer solves this with `data-closing`.
- **Fix:** `dismissViewer()` sets `data-closing` on the viewer before `back()`; the none branch also closes when the viewer carries it; `closeViewerDom()` clears it.
- **Files modified:** scripts/lib/render.mjs
- **Verification:** `#grid` -> card -> Close leaves the viewer closed at `#grid`; `#grid` with an open drawer still ignores the hash.
- **Committed in:** `ee41279`

---

**Total deviations:** 2 auto-fixed (both Rule 1)
**Impact on plan:** Both repairs are required for the plan's own must-haves (coherent Back/Forward, symmetric guarded close). No scope creep.

## Issues Encountered
- Chrome prunes forward entries on iframe navigation (joint session history), which is invisible in unit pins - the browser smoke caught it, exactly the reason D-11 exists.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- 15-03 can run the full D-11 matrix against root, variants and components.
- Suite: 290 tests (289 pass, 1 host skip); generate --check 25/25; validate --strict clean; all JSON envelopes byte-identical.

---
*Phase: 15-deep-link-routing-history*
*Completed: 2026-12-07*
