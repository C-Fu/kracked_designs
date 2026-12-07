---
phase: 19-theme-switcher-route-history
plan: 01
subsystem: ui
tags: [theme-switcher, history-api, popstate, progressive-enhancement, node-test]

# Dependency graph
requires:
  - phase: 18-theme-preview-page-ui-kit
    provides: theme-preview.mjs composer, the 21-option select, KIT_CSS purity/spacing/typography pins
provides:
  - scripts/lib/theme-preview.mjs (sticky bar markup, bar CSS, pre-paint head script, THEME_ROUTE_JS)
  - scripts/lib/theme-preview.test.mjs (21 tests; the D-09 script-text invariant table)
affects: [19-02 regenerate + browser UAT, 20 validation gate & UAT]

# Actuals (#2632)
actuals:
  tokens: 7200
  tasks: 3
  commits: 3

# Tech tracking
tech-stack:
  added: []
  patterns:
    - Page-private route IIFE with a null-prototype allowlist built from baked option values
    - One safeHistory(fn) guard for both history call sites; apply() always outside the guard
    - Render-blocking pre-paint head script that only sets data-theme from an allowlisted key
    - Script-text invariants unit-tested against the rendered document, behaviour left to browser UAT

key-files:
  created: []
  modified:
    - scripts/lib/theme-preview.mjs
    - scripts/lib/theme-preview.test.mjs
    - scripts/lib/artifacts.test.mjs

key-decisions:
  - "Head allowlist is a JSON array emitted from the same themeEntries() call as the options; the body allowlist is built from select.options into Object.create(null), so no key is embedded twice."
  - "The body reads the default from the select's data-default attribute - one source of truth for apply()'s fallback."
  - "The change handler computes target = '#theme/' + encodeURIComponent(key) and pushes only when location.hash differs, so re-selecting the current theme creates no entry."
  - "Cold canonicalisation runs after the wiring check and only for explicit #theme/#theme/ forms; a cold no-hash or foreign hash writes nothing and popstate never writes."

patterns-established:
  - "Every history write is one line containing safeHistory(function ... history.*) so a text invariant can prove the guard."
  - "Invalid explicit cold hash: apply(default) first, then guarded replaceState to location.pathname + location.search."

requirements-completed: [THEME-12]

# Coverage metadata (#1602)
coverage:
  - id: D1
    description: "Sticky body-level theme bar with a hidden-until-wired labelled native select, noscript note and token-only CSS"
    requirement: THEME-12
    verification:
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#two classic inline scripts: pre-paint head and body route"
        status: pass
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#bar CSS is fluid and wraps; the old header slot is gone"
        status: pass
  - id: D2
    description: "Page-private #theme/<key> route: pre-paint head apply, live switch, popstate reader, guarded cold canonicalisation"
    requirement: THEME-12
    verification:
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#parseThemeHash grammar table"
        status: pass
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#history is written only through safeHistory"
        status: pass
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#state table: change pushes only when the hash differs; popstate never writes"
        status: pass
    human_judgment: true
    rationale: "History coherence, pre-paint application and file:// tolerance can only be observed in a real browser; plan 19-02 runs the D-08 UAT matrix."
  - id: D3
    description: "D-09 script-text invariant suite incl. head allowlist = option values = themeEntries and one baked default"
    requirement: THEME-12
    verification:
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#D-09 script-text invariants"
        status: pass
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#head allowlist equals the baked option values and the default is baked once"
        status: pass
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#wiring check precedes the single reveal and fails closed"
        status: pass

# Metrics
duration: 20min
completed: 2026-12-08
status: complete
---

# Phase 19 Plan 01: Sticky Theme Bar, Pre-Paint Head Script and #theme Route Summary

**The theme-preview select is now a live URL-backed switcher: sticky token-only bar, render-blocking pre-paint apply, page-private #theme/<key> route with null-prototype allowlist and guarded history, pinned by a 21-test script-text invariant suite.**

## Performance

- **Duration:** ~20 min
- **Completed:** 2026-12-08T02:27:35+08:00
- **Tasks:** 3
- **Files modified:** 3

## Accomplishments
- Promoted the select into a sticky body-level bar after `</header>` with the locked 19-UI-SPEC geometry, hidden until the wiring check proves nodes + ≥1 option + valid `data-default`.
- Added the render-blocking head script (allowlist JSON from `themeEntries`, one `data-theme` write, zero history/storage/write APIs) and `THEME_ROUTE_JS` (`parseThemeHash`, null-prototype allowlist, `apply`, `change` push, `popstate` read, cold canonicalisation, `safeHistory`).
- Succeeded the Phase 18 no-script pin with exact script-structure pins and completed the D-09 table as named tests; full suite is 348 tests (347 pass, 1 host skip).

## Task Commits

1. **Task 1: End-to-end switch - sticky bar, pre-paint head script, body route, bar CSS** - `9747045` (feat)
2. **Task 2: Cold canonicalisation, guarded history, edge-hash policy and wiring failure** - `d7400a1` (test)
3. **Task 3: Full D-09 invariant suite, purity regression and real-data determinism** - `d47b227` (test)

## Files Created/Modified
- `scripts/lib/theme-preview.mjs` - bar markup, UI-SPEC bar CSS, `renderThemeHeadScript`, `THEME_ROUTE_JS`, head/body script emission.
- `scripts/lib/theme-preview.test.mjs` - 21 tests: script structure, grammar table, state table, guarded history, fail-closed wiring, D-09 table, allowlist/default, bar CSS, real data.
- `scripts/lib/artifacts.test.mjs` - one stale cross-page pin succeeded (see deviation).

## Decisions Made
- Head allowlist and options come from one `themeEntries()` call; the body allowlist comes from `select.options`, so keys are never embedded twice.
- `data-default` on the select is the only default-key source for the route script.
- Push is deduped by comparing `location.hash` with the encoded target; no history write exists inside `popstate`.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Succeeded the stale "theme-preview: no script" cross-page pin**
- **Found during:** Task 1 (full `node --test` after the renderer change)
- **Issue:** `scripts/lib/artifacts.test.mjs` asserted `theme-preview.html` has zero classic scripts; Phase 19 deliberately adds two, so the suite failed (`2 !== 0`).
- **Fix:** Replaced the retirement pin with an exact-count successor: `assert.equal(classicScripts, 2, 'theme-preview: pre-paint head + route')` (the "no README templates" pin is unchanged).
- **Files modified:** `scripts/lib/artifacts.test.mjs`
- **Verification:** `node --test` green: 348 tests, 347 pass, 1 host skip, 0 fail.
- **Committed in:** `9747045` (Task 1 commit)

---

**Total deviations:** 1 auto-fixed (1 bug)
**Impact on plan:** The plan's file list did not include `artifacts.test.mjs`, but leaving the stale pin would keep the suite red; the successor is equally strict (exact count). No scope creep.

## Issues Encountered
None.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Plan 19-02 regenerates `theme-preview.html` and runs the 10-row browser UAT matrix.

---
*Phase: 19-theme-switcher-route-history*
*Completed: 2026-12-08*
