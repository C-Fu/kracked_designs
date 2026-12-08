---
phase: 28-root-forward-link
plan: 01
subsystem: ui
tags: [root-catalogue, forward-link, readme, byte-baseline, static-markup]

# Dependency graph
requires:
  - phase: 07-component-index
    provides: components.html + components.json (the forward link's destinations)
  - phase: 10-root-discovery
    provides: the hero nav Component index anchor this phase complements
provides:
  - one in-content forward pointer to components.html/components.json on the root page
  - a root README machine-readable index line
  - executable pins for placement, markup, CSS, anchor count and README drift
  - a re-pinned milestone byte baseline that closes the coexistence warning on measured evidence
affects: [28-root-forward-link, 30-v2-0-acceptance]

# Actuals (#2632) - chars/4 over the realized diff of this plan's six files
actuals:
  tokens: 3560
  tasks: 3
  commits: 3

# Tech tracking
tech-stack:
  added: []
  patterns: [generator-owned forward note, README baked into the same single artifact, documented baseline recorder]

key-files:
  created: []
  modified:
    - scripts/lib/render.mjs
    - README.md
    - index.html
    - scripts/lib/render.test.mjs
    - scripts/lib/byte-baseline.test.mjs
    - scripts/lib/fixtures/artifact-baseline.json

key-decisions:
  - "Anchor measurement is segmented: the frozen predicate (anchor href references components) counts 5 in the raw index.html bytes - 3 visible document anchors plus 2 inside the baked root README template store - and 3 in the live DOM; README.md counts 2."
  - "The v1.1 UI-review coexistence warning is resolved: the root page now carries a visible in-content forward path (1 -> 3 visible anchors), not only the hero nav."

patterns-established:
  - "Forward note: static server-rendered paragraph between </main> and the seed note, styled with single-line house CSS and pinned by exact-string tests."
  - "README edits are baked into index.html, so source edits precede the single regeneration; the byte baseline is re-pinned only through KD_RECORD_BASELINE=1 with a reviewed diff."

requirements-completed: []

# Coverage metadata (#1602)
coverage:
  - id: D1
    description: "Forward pointer paragraph + six CSS rules in renderCatalogue, rendered between the grid and the seed note"
    verification:
      - kind: unit
        ref: "scripts/lib/render.test.mjs#forward note: one paragraph after </main> and before the seed note, never in noscript (D-01)"
        status: pass
      - kind: unit
        ref: "scripts/lib/render.test.mjs#forward note: exact UI-SPEC markup with accessible link names (D-01)"
        status: pass
      - kind: unit
        ref: "scripts/lib/render.test.mjs#forward note: the six UI-SPEC CSS rules are locked into the root style block (D-01)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Root README machine-readable index line linking components.html and components.json"
    verification:
      - kind: unit
        ref: "scripts/lib/render.test.mjs#README: the machine-readable index line links components.html and components.json (D-02)"
        status: pass
      - kind: automated_ui
        ref: "playwright: live DOM anchors = [components.html, components.html, components.json]"
        status: pass
    human_judgment: false
  - id: D3
    description: "Regenerated index.html: the only artifact that changed; generate --check green"
    verification:
      - kind: integration
        ref: "node scripts/catalog.mjs generate --check (26 artifacts up to date)"
        status: pass
    human_judgment: false
  - id: D4
    description: "320px overflow backstop: the forward note stacks and the page has no horizontal scroll"
    verification:
      - kind: automated_ui
        ref: "playwright:320px viewport - scrollWidth 305 <= 320, note stacked (height > 40px), both links visible"
        status: pass
    human_judgment: false
  - id: D5
    description: "Milestone byte baseline re-pinned through the documented recorder with a reviewed diff"
    verification:
      - kind: unit
        ref: "scripts/lib/byte-baseline.test.mjs (5/5 pass after KD_RECORD_BASELINE=1)"
        status: pass
    human_judgment: false

# Metrics
duration: 20min
completed: 2026-12-08
status: complete
---

# Phase 28 Plan 01: Root Forward Link Summary

**Root catalogue now carries a visible in-content forward path to components.html and components.json, the root README gained the matching index line, and the milestone byte baseline was honestly re-pinned after a measured before/after anchor count.**

## Performance

- **Duration:** ~20 min
- **Started:** 2026-12-08 session (first commit 13:10:56 +08:00)
- **Completed:** 2026-12-08 (last plan commit 13:13:11 +08:00)
- **Tasks:** 3
- **Files modified:** 6

## Accomplishments

- `renderCatalogue` emits one `<p class="forward-note">` between `</main>` and the seed note: a primary `Browse the component index →` link to `components.html` plus a `Machine-readable: components.json` link, with the six UI-SPEC CSS rules.
- Root `README.md` links both indexes on one line right after the Live catalogue line.
- `index.html` was regenerated deliberately; it is the only artifact that changed (all 26 up to date under `generate --check`).
- Five new tests pin placement, exact markup, CSS locks, the anchor count and README drift (27 tests in `render.test.mjs`).
- The byte baseline was re-recorded with `KD_RECORD_BASELINE=1`; the reviewed fixture diff is limited to `sourceCommit`, `recordedFrom` and `indexHtml.baselineSha256` - every `artifacts.*` hash is unchanged.

## Task Commits

Each task was committed atomically:

1. **Task 1: tracer - forward pointer + README index line, regenerated and measured end to end** - `d2f72dd` (feat)
2. **Task 2: pin the contract - placement, exact markup, CSS locks, anchor count, README drift** - `fb88f53` (test)
3. **Task 3: re-pin the byte baseline, then close on the full gate and the recorded measurement** - `149beea` (test)

**Plan metadata:** this SUMMARY commit (`docs(28-01)`).

_Note: a concurrent session committed `1785510 docs(29): UI design contract` between Task 1 and Task 2; it was never staged by this plan._

## Files Created/Modified

- `scripts/lib/render.mjs` - `forwardNote` paragraph + six CSS rules inside `renderCatalogue`
- `README.md` - one Machine-readable index line (not an artifact)
- `index.html` - regenerated; the only artifact that changed
- `scripts/lib/render.test.mjs` - five new contract pins
- `scripts/lib/byte-baseline.test.mjs` - `recordedFrom` extended with the Phase 28 re-pin note
- `scripts/lib/fixtures/artifact-baseline.json` - re-pinned `index.html` baseline (minus the hero hunk) and `sourceCommit`

## D-03 Measurement (coexistence warning: RESOLVED)

Predicate (the v1.1 review's, restated in 28-UI-SPEC): count anchors whose href references components.

| File | v1.1 review | Before this phase | After - raw served bytes | After - live DOM |
|------|-------------|-------------------|-------------------------|------------------|
| `index.html` | 0 | 1 (hero nav `Component index`, added v1.2) | **5** | **3** (hero nav + `components.html` + `components.json`) |
| `README.md` | - | 0 | **2** (`components.html`, `components.json`) | n/a |

**Why raw bytes are 5, not 3:** the root README is baked into `index.html` as rendered HTML inside the reader template store, so the new README line contributes two hidden `<a href>` anchors (inside `<template>`, index.html line 665). Research assumption A1 ("the store is text, not `<a href>`") is wrong. `<template>` content is not part of the main DOM, so the visible document matches the UI-SPEC's 3 exactly. Both numbers are recorded; the warning is resolved either way (+2 visible anchors, plus the README path for GitHub readers).

## Decisions Made

- Followed the plan as specified; the UI-SPEC markup/CSS/copy were used verbatim.
- Recorded the segmented anchor measurement instead of forcing the planned 3: no source change can remove the template-store anchors without breaking the reader.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Measurement] The frozen anchor predicate measures 5 in raw index.html, not the planned 3**
- **Found during:** Task 1 (tracer)
- **Issue:** the baked root README is rendered HTML inside `<template data-readme="root">`, so the new README line adds two anchors to the raw bytes; the plan's expected count (3) assumed the store was plain text.
- **Fix:** none in source (the template store is the reader's design); the segmented measurement (live DOM 3 / raw bytes 5) is recorded above and the must-have's intent (visible in-content pointer) is met exactly.
- **Files modified:** none (documentation-only deviation)
- **Verification:** `(Select-String ... href components).Matches.Count` = 5; playwright `document.querySelectorAll('a[href*="components"]')` = 3
- **Committed in:** n/a - recorded in this SUMMARY.

**2. [Process] --no-transition**
- **Found during:** phase close
- **Issue:** the orchestrator passed `--no-transition`.
- **Fix:** `phase.complete`, ROADMAP/STATE advancement and the transition workflow were not run; `STATE.md` and `ROADMAP.md` are untouched by this plan.
- **Files modified:** none
- **Verification:** `git status --porcelain` shows no planning-root changes from this plan
- **Committed in:** n/a

---

**Total deviations:** 2 (1 measurement, 1 process)
**Impact on plan:** no scope creep; the measurement deviation is a documentation correction, not a code change.

## Issues Encountered

- Research assumption A1 was wrong about the baked README template store (see deviation 1). No other issue.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Full gate green: 509 tests (507 pass, 2 expected skips), `validate --strict` 0 errors/0 warnings, `generate --check` 26 artifacts up to date.
- Ready for Phase 28 verification and the v2.0 milestone close.

---
*Phase: 28-root-forward-link*
*Completed: 2026-12-08*
