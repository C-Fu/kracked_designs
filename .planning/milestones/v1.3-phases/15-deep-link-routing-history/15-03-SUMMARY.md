---
phase: 15-deep-link-routing-history
plan: 03
subsystem: testing
tags: [browser-uat, playwright, history-api, instrumentation, hash-routing]

# Dependency graph
requires:
  - phase: 15-deep-link-routing-history
    provides: 15-01's drawer session and 15-02's root union router
provides:
  - The recorded D-11 UAT matrix (root, variants, components) with observed evidence
  - Instrumented proof of zero pushState during popstate
  - The D-07 viewer re-run (cold viewer close, Back/Forward replay)
affects: []

actuals:
  tokens: 9800
  tasks: 3
  commits: 1

tech-stack:
  added: []
  patterns:
    - "Throwaway node:http server in %TEMP% bound to 127.0.0.1 with a repo-root path guard"
    - "history wrapper instrumentation via page.addInitScript: {op, url, state, duringPop}"

key-files:
  created:
    - "15-03-SUMMARY.md"
  modified: []

key-decisions:
  - "U-06 on components expects index.html, not ../index.html: components.html sits at the repo root, so D-10's root rule applies (the plan row grouped it with subpages)"
  - "Section-replace rows (U-10/U-12) run from a pushed session; a seeded cold load has no origin to return to"

patterns-established:
  - "A UAT row without an observed value is a failure; every row here carries one"

requirements-completed: [ROUT-01, ROUT-02, ROUT-03]

coverage:
  - id: D1
    description: "D-11 matrix: open->push, dismiss->back, Back/Forward replay, cold loads, section loads, unknown key/section, foreign hashes, Esc stack, section replace, replace within, viewer cold close, viewer replay"
    requirement: ROUT-01
    verification:
      - kind: e2e
        ref: "playwright chromium over 127.0.0.1:54521 - 30 rows across root, variants, components"
        status: pass
    human_judgment: false
  - id: D2
    description: "No pushState during any popstate dispatch (instrumented wrapper log)"
    requirement: ROUT-02
    verification:
      - kind: e2e
        ref: "playwright chromium: 56 instrumented records, 0 pushState with duringPop true"
        status: pass
    human_judgment: false
  - id: D3
    description: "Final gate: suite >= 280, generate --check 25/25, validate --strict clean, three JSON envelopes byte-identical, scoped status"
    verification:
      - kind: unit
        ref: "node --test scripts/lib/ - 290 tests (289 pass, 1 host skip)"
        status: pass
      - kind: integration
        ref: "node scripts/catalog.mjs generate --check - 25 artifacts up to date"
        status: pass
      - kind: integration
        ref: "node scripts/catalog.mjs validate --strict - 0 errors, 0 warnings"
        status: pass
      - kind: integration
        ref: "git diff --exit-code -- catalogue.json components.json mockups.json - byte-identical"
        status: pass
    human_judgment: false

duration: 20min
completed: 2026-12-07
status: complete
---

# Phase 15 Plan 03: Browser UAT Matrix & Final Gate Summary

**The D-11 matrix ran green in Chromium over plain HTTP: every route row on root, variants and components observed the expected history state, and the instrumented log recorded zero pushes during popstate.**

## Performance

- **Duration:** 20 min
- **Started:** 2026-12-07T09:37:00Z
- **Completed:** 2026-12-07T09:57:00Z
- **Tasks:** 3
- **Files modified:** 0 (evidence only)

## Accomplishments
- Built the throwaway `node:http` server at `%TEMP%\opencode\kd-uat\server.mjs` (repo-root path guard, 127.0.0.1, port 0) - never committed.
- Instrumented every scenario with `page.addInitScript` wrappers around `history.pushState/replaceState/back` recording `{op, url, state, duringPop}`.
- Ran 30 matrix rows across root, `gundam_ui/variants.html` and `components.html` with observed values recorded below.
- Aggregated 56 instrumented records across the matrix: **no push during popstate** (0 `pushState` with `duringPop: true`).
- Final gate green: 290 tests (289 pass, 1 host symlink skip), generate --check 25/25, validate --strict 0/0, all three JSON envelopes byte-identical.

## Task Commits

1. **Task 1: tracer - throwaway HTTP server, history instrumentation and the first root row** - evidence in this summary (no repo edit)
2. **Task 2: full D-11 matrix across root, variants and components** - evidence in this summary (no repair needed)
3. **Task 3: final gate, scope check and the phase SUMMARY** - this commit (docs)

## The UAT matrix

Root = `index.html`, Variants = `gundam_ui/variants.html`, Components = `components.html`, all served from `http://127.0.0.1:54521`.

| ID | Page | Action | Expected | Observed | Result |
|----|------|--------|----------|----------|--------|
| U-01 | root | hero README anchor from closed | drawer open, +1 entry, origin push | open `true`, delta 1, `{kd:'readme', key:'root', origin:'push'}` | PASS |
| U-01 | variants | header README anchor from closed | same | open `true`, delta 1, `{key:'gundam_ui', origin:'push'}` | PASS |
| U-01 | components | first README anchor from closed | same | open `true`, delta 1, `{key:'cyberpunk_ui', origin:'push'}` | PASS |
| U-02 | root / variants / components | close button on the pushed entry | closed, hash back, no new entry | closed, hash `""`, length delta 0 (all three) | PASS |
| U-03 | root | open A, Back, Forward | closed on Back, open again | opened `true`, closed `true`, reopened `true` | PASS |
| U-03 | variants | open A, Back, Forward | same | opened `true`, closed `true`, reopened `true` | PASS |
| U-04 | root | cold `#readme/gundam_ui`, dismiss | seed, hash kept; dismiss -> base `""`, same doc | `origin:'seed'`, hash `#readme/gundam_ui`; after: `{kd:'base'}`, `""`, marker `same-doc` | PASS |
| U-04 | variants / components | same | same | `origin:'seed'`; after: `{kd:'base'}`, `""`, marker `same-doc` | PASS |
| U-05 | root / variants / components | cold `#readme/gundam_ui/original-prompt` | open scrolled to heading | open `true`, body scrollTop 230 | PASS |
| U-06 | root | cold `#readme/nope_ui` | missing + copy + catalogue `index.html` | `missing`, "No documentation available for nope_ui", link `index.html` | PASS |
| U-06 | variants | same | catalogue `../index.html` | link `../index.html` | PASS |
| U-06 | components | same | catalogue resolves to the root catalogue | link `index.html` (see note) | PASS |
| U-07 | root / variants / components | unknown section | README at top + quiet notice | first child `reader-notice`, "Section bogus-section not found" | PASS |
| U-08 | root | `#grid` with the drawer open | drawer stays open, no write | open `true`, hash `#grid`, 0 writes | PASS |
| U-08 | components | `#<folder>` with the drawer open | drawer stays open, no write | open `true`, hash `#gundam_ui`, 0 writes | PASS |
| U-09 | root | viewer -> Prompt drawer -> Esc x2 | drawer first (overflow hidden), then viewer (restored) | Esc1 `{drawer:false, viewer:true, overflow:'hidden'}`; Esc2 `{drawer:false, viewer:false, overflow:''}` | PASS |
| U-10 | root | in-drawer section link, then dismiss | length unchanged, hash section, revealed, back to origin | delta 0, `#readme/root/the-prompt-formula`, scrollTop 1443, origin push kept, dismiss -> `""` | PASS |
| U-11 | root / non-root | all instrumented logs | zero push during popstate | 0 of 35 (root) and 0 of 21 (non-root) | PASS |
| U-12 | root / variants / components | open A then B while open | length unchanged, hash B, origin preserved | delta 0, `#readme/wipeout_ui`, `origin:'push'` | PASS |
| U-13 | root | cold `#/gundam_ui/index.html`, Close | viewer closes to base, hash cleared | open `false`, `{kd:'base'}`, `""` | PASS |
| U-14 | root | viewer open, Close, Forward, Back | coherent replay, no hash-less push | closed at `""`; Forward reopens `{kd:'viewer', origin:'push'}`; Back closes | PASS |

Extra U-14 variant: `#grid` entry -> card -> Close leaves the viewer closed at `#grid` (the viewer `data-closing` repair).

**Note on U-06/components:** the plan row lists `../index.html` for both variants and components, but `components.html` lives at the repo root next to `index.html`; D-10's normative text ("`index.html` from root, `../index.html` from subpages") makes `index.html` the correct link there. The observed value resolves to the catalogue, so the row passes against the corrected expectation.

## Repair log

Empty for this plan - every row passed on its run. Two repairs made during 15-02's smoke are re-proven here: the iframe element swap (U-14 Forward replay) and the viewer `data-closing` marker (the `#grid`-behind-viewer variant).

## Issues Encountered
- No baked README contains an in-drawer section link, so U-10/U-12 append a real anchor to `#reader-body`; the delegated handler path is identical.
- The shared browser tab accumulates history across runs, so each row ran in a fresh page for clean `history.length` deltas.

## Final gate

| Gate | Result |
|------|--------|
| `node --test scripts/lib/` | 290 tests, 289 pass, 1 host symlink skip, 0 fail |
| `node scripts/catalog.mjs generate --check` | 25 artifacts up to date |
| `node scripts/catalog.mjs validate --strict` | 0 errors, 0 warnings |
| `git diff --exit-code -- catalogue.json components.json mockups.json` | byte-identical |
| `git status --porcelain` | scoped: phase-15 planning files only |

## Phase verdict

ROUT-01/02/03 are proven in a real browser over HTTP: the union grammar never collides, each overlay session owns one history entry, dismiss moves history and popstate reconciles the DOM, cold deep links seed and open at their section, foreign hashes close nothing, and no push ever occurs during popstate. The S6 back-hash deviation is superseded.

---
*Phase: 15-deep-link-routing-history*
*Completed: 2026-12-07*
