---
phase: 261213-ipw
plan: 01
subsystem: ui
tags: [catalogue, progressive-enhancement, screenshots, chrome-headless, node-http, vanilla-js]

# Dependency graph
requires: []
provides:
  - "scripts/shoot-thumbs.mjs: zero-dependency local capture tool with --check/--only/--force"
  - "thumbs/<folder>.png: 48 card-sized theme screenshots (408x194, max 75.1 KB)"
  - "render.mjs card slideshow: hidden overlay image, two CSS rules, one guarded client block"
  - "render.test.mjs slideshow contract: 6 new tests"
affects: [root-catalogue, index.html, render-tests]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Progressive enhancement via the hidden attribute: the img ships hidden and only JS reveals it"
    - "Motion opt-out: matchMedia('(prefers-reduced-motion: reduce)') read before any timer starts"
    - "Local-only capture tooling: in-process node:http server + installed Chrome headless, async execFile"

key-files:
  created:
    - scripts/shoot-thumbs.mjs
    - thumbs/ (48 PNGs)
  modified:
    - scripts/lib/render.mjs
    - scripts/lib/render.test.mjs
    - index.html

key-decisions:
  - "Use async execFile instead of the plan's execFileSync: a synchronous spawn blocks the event loop and deadlocks against the in-process HTTP server"
  - "Chrome's exit code is unreliable for screenshots, so each capture is judged by the written PNG (signature + size), not the exit status"

patterns-established:
  - "Card media is decorative: alt=\"\" aria-hidden=\"true\", no focusable control, rotation pauses on hover/focus"
  - "The fixed 21/10 plate box absorbs the overlay so the slideshow adds zero layout shift"

requirements-completed: [QUICK-261213-ipw]

# Metrics
duration: 50min
completed: 2026-12-13
---

# Quick task 261213-ipw: card slideshow on the root catalogue Summary

**Every root catalogue card now alternates from its terrain plate to a committed 408x194 screenshot of the theme's default page, on a reduced-motion-guarded timer that pauses on hover and focus, backed by a zero-dependency capture script and 48 PNGs**

## Performance

- **Duration:** ~50 min
- **Completed:** 2026-12-13T13:47:07+08:00 (last task commit)
- **Tasks:** 3
- **Files modified:** 52 (3 source files + index.html + 48 PNGs)

## Accomplishments
- `scripts/shoot-thumbs.mjs` captures one card-width screenshot per live theme through an in-process static server and the installed Chrome headless; `--check` verifies the committed set with no browser.
- All 48 live themes have a committed `thumbs/<folder>.png` (408x194, 7.3-75.1 KB, hard cap 100 KB).
- `renderCard()` overlays a hidden `.card-shot` image on the plate; two CSS rules fade it in; one client block rotates it every 4.2 s with a staggered start, pausing on `mouseenter`/`focusin` and never starting under `prefers-reduced-motion: reduce`.
- Six new render tests pin the markup, the single guarded script, the CSS, the on-disk screenshot corpus and the zero-dependency script; all 37 render tests pass.

## Task Commits

Each task was committed atomically:

1. **task 1: write scripts/shoot-thumbs.mjs and capture the 48 theme screenshots** - `f0a529e` (feat)
2. **task 2: add the slideshow markup, CSS and guarded script to render.mjs and regenerate** - `543b0e6` (feat)
3. **task 3: extend render.test.mjs with the slideshow contract** - `93184db` (test)

## Files Created/Modified
- `scripts/shoot-thumbs.mjs` - local-only capture/check tool (`--check`, `--only`, `--force`, `--browser`)
- `thumbs/<folder>.png` - 48 committed screenshots, one per live theme
- `scripts/lib/render.mjs` - card overlay markup, 2 CSS rules, guarded slideshow block
- `scripts/lib/render.test.mjs` - 6 slideshow contract tests
- `index.html` - regenerated; all other artifacts stayed byte-identical

## Decisions Made
- **Async `execFile` over the plan's `execFileSync`.** The static server runs in the same Node process, so a synchronous spawn blocks the event loop and Chrome waits forever on a request the process can never answer. The capture is still sequential with a 60 s per-theme timeout.
- **Judge captures by the written file.** Chrome's exit code is unreliable for `--screenshot`; each PNG is validated (signature, size) and deleted on failure.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] `execFileSync` deadlocked the in-process screenshot server**
- **Found during:** task 1 (capture run)
- **Issue:** The first capture attempt hung for 120 s and wrote no file: `execFileSync` blocks Node's event loop, so the `node:http` server in the same process could not answer Chrome's page request.
- **Fix:** switched to `execFile` promisified from `node:util`, keeping the exact same Chrome argument list, sequential loop and 60 s timeout; the import list changes from `execFileSync` to `execFile` (+ `promisify` from the already-imported `node:util`).
- **Files modified:** scripts/shoot-thumbs.mjs
- **Verification:** `--only gundam_ui` produced an 18.5 KB PNG, then the full run produced 48/48; `--check` exits 0.
- **Committed in:** `f0a529e` (task 1 commit)

---

**Total deviations:** 1 auto-fixed (1 blocking)
**Impact on plan:** Necessary for the script to work at all; no scope creep. Everything else executed as written.

## Issues Encountered
- The full suite has pre-existing red tests unrelated to this task (stale count/contract pins from quick task 261213-g5r). They are listed in `deferred-items.md` and were not fixed here.
- `byte-baseline.test.mjs` is red on the index.html pin (`:137` "the 42 recorded artifacts are byte-identical" and `:193` "index.html is recorded like every other artifact") exactly as the plan predicted; the baseline was intentionally NOT re-recorded (`KD_RECORD_BASELINE` never set, `artifact-baseline.json` untouched).

## Verification Record
1. `node scripts/shoot-thumbs.mjs --check` - `✓ 48/48 screenshots present (max 75.1 KB)`, exit 0
2. `node scripts/catalog.mjs generate --check` - all 55 artifacts up to date
3. `node scripts/catalog.mjs validate --strict` - `✓ validate passed - 48 entries, 52 pages, 48 folders (0 errors, 0 warnings)`
4. `node --test scripts/lib/render.test.mjs` - 37/37 pass (6 new slideshow tests)
5. `node --test scripts/lib` - 716 tests: 703 pass, 10 fail, 3 skipped; the 10 failures are the 2 expected index.html byte-baseline pins plus 8 pre-existing ones (see `deferred-items.md`)
6. Browser spot-check over a plain `node:http` server (headless Chrome, `--dump-dom --virtual-time-budget=9000`):
   - normal run: 48 screenshots revealed and 32 plates flipped to `is-shot` (rotation runs)
   - `--force-prefers-reduced-motion`: 48/48 screenshots still `hidden=""`, 0 plates flipped (no rotation)
   - hover/focus pause is pinned by the render test (listeners present) rather than driven in the browser

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Root catalogue card slideshow complete; screenshots regenerate with `node scripts/shoot-thumbs.mjs --force` after mockup changes.
- The pending index.html byte-baseline re-record belongs to the next milestone acceptance, not this task.
- Pre-existing stale pins from 261213-g5r remain in the backlog (see `deferred-items.md`).

---
*Quick task: 261213-ipw*
*Completed: 2026-12-13*

## Self-Check: PASSED

- scripts/shoot-thumbs.mjs: FOUND
- thumbs/ (48 PNGs): FOUND
- index.html regenerated: FOUND
- Commits f0a529e, 543b0e6, 93184db: FOUND
