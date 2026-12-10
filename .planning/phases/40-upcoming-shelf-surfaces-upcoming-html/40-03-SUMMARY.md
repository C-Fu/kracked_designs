---
phase: 40-upcoming-shelf-surfaces-upcoming-html
plan: 03
subsystem: testing
tags: [llms.txt, count-pins, derived-invariants, byte-baseline, node-test]

# Dependency graph
requires:
  - phase: 40-upcoming-shelf-surfaces-upcoming-html
    provides: the Upcoming shelf renderer (40-01) and the generated upcoming.html artifact (40-02)
provides:
  - llms.txt pointing at upcoming.html and planned-themes.json (SHELF-08)
  - count pins converted to derived invariants across ten test files
  - a deliberate byte-baseline pin update with the single index exception left expected-red
affects: [41-50 promotions, 46 baseline re-record]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Derive a count from its real source (liveThemeFolders/themeEntries/manifest) instead of hardcoding it"
    - "Keep exactly one literal milestone fact per surface, with a KEEP comment"

key-files:
  created: []
  modified:
    - llms.txt
    - scripts/lib/validate.test.mjs
    - scripts/lib/manifest.test.mjs
    - scripts/lib/themes.test.mjs
    - scripts/lib/theme-preview.test.mjs
    - scripts/lib/catalogue.test.mjs
    - scripts/lib/components.test.mjs
    - scripts/lib/render.test.mjs
    - scripts/lib/variants.test.mjs
    - scripts/lib/artifacts.test.mjs
    - scripts/lib/page-effects.test.mjs
    - scripts/lib/markdown-corpus.test.mjs
    - scripts/lib/byte-baseline.test.mjs

key-decisions:
  - "render.test.mjs keys pin derived from 2 + liveThemeFolders instead of the plan's suggested deepEqual against expectedRootKeys, which would have been a tautology"
  - "The byte-baseline fixture was NOT re-recorded; the index exception remains the single expected-red test until Phase 46"

patterns-established:
  - "A count pin converts to a derivation of the same invariant, never to a tautology on the function under test"

requirements-completed: [SHELF-08]

# Metrics
duration: ~20min
completed: 2026-12-10
---

# Phase 40 Plan 03: Machine surface links and count-pin conversion Summary

**llms.txt now names upcoming.html and planned-themes.json, and the remaining hardcoded counts across ten test files derive from liveThemeFolders/themeEntries/manifest instead of literals, with the byte baseline deliberately left unrecorded.**

## Performance

- **Duration:** ~20 min
- **Started:** 2026-12-10 (approx. 08:19 +08:00)
- **Completed:** 2026-12-10T08:37:01+08:00
- **Tasks:** 3/3
- **Files modified:** 13

## Accomplishments
- SHELF-08 shipped: `llms.txt` has an `## Upcoming` section linking `upcoming.html` and `planned-themes.json` with absolute Pages URLs; `LLMS_TARGETS` pins the exact seven-link list in order and CHK-09 resolves each on disk (7 links checked).
- Count-pin debt paid once: every row of the plan table is applied or explicitly kept-with-reason; the suite is green (292 tests in the ten edited files, 676 pass / 0 fail / 1 skip in the full non-baseline run).
- Byte-baseline pins updated without touching the fixture or running the recorder; exactly one expected-red test (`index.html differs only by the hero hunk`) remains, documented as Phase 46's.

## task Commits

Each task was committed atomically:

1. **task 1: llms.txt points at the Upcoming page and the planned data** - `7fdc3db` (feat)
2. **task 2: convert the remaining literal count pins to derived invariants** - `f1fff52` (test)
3. **task 3: byte-baseline deliberate pins (no re-record) and the interim gate** - `5b78743` (test)

## Files Created/Modified
- `llms.txt` - two new Upcoming machine-surface links, LF, one trailing newline.
- `scripts/lib/validate.test.mjs` - `LLMS_TARGETS` extended in order; title now says seven links.
- `scripts/lib/manifest.test.mjs` - loader count derives from the in-file parse (line 58 KEEP unchanged).
- `scripts/lib/themes.test.mjs` - theme/entry/block counts derive from `liveThemeFolders` and `1 + Object.keys(file.themes).length`.
- `scripts/lib/theme-preview.test.mjs` - option count derives from `themeEntries(manifest, themeFile).length`.
- `scripts/lib/catalogue.test.mjs` - counts are independent sums over `realManifest` (entries/live/seeds/pages), `componentCount` still corpus-derived.
- `scripts/lib/components.test.mjs` - themes derive from `manifest.mockups.length`; anchors = templates + README rows; record-bearing is a `deepEqual`; the totals sentence interpolates `index.counts`; components total KEEP.
- `scripts/lib/render.test.mjs` - root template count derives as `2 + liveThemeFolders`; slice count derives from `liveThemeFolders`.
- `scripts/lib/variants.test.mjs` - expected themes/variants and noscript/card links derive from `liveThemeFolders`/`expectedVariants`.
- `scripts/lib/artifacts.test.mjs` - root templates derive from `Object.keys(readmes).length`; components templates from `liveThemeFolders`.
- `scripts/lib/page-effects.test.mjs` - preview block counts derive from `themeEntries`.
- `scripts/lib/markdown-corpus.test.mjs` - corpus count KEPT with the tautology explanation as an inline comment.
- `scripts/lib/byte-baseline.test.mjs` - recorder excludes upcoming.html and derives its count; successor pins keep the single 27 literal and derive the HTML count; upcoming is expected-but-unrecorded; index exception flagged as the single expected red until Phase 46.

## Decisions Made
- **KEEP literals retained (one milestone fact per surface):** `manifest.test.mjs` entries (22, with comment), `themes.data.test.mjs` themes (21), `components.test.mjs` components (244, with comment), `markdown-corpus.test.mjs` corpus (23, with comment), `byte-baseline.test.mjs` artifacts (27, with comment). All are deliberate completeness checkpoints over disk-discovered data, where deriving from the same discovery would be tautological.
- **effects.safety.test.mjs:113** carries "21 themes" only in a test name (prose, no assertion) - left as-is per the plan.
- **render.test.mjs keys pin:** the plan table suggested `assert.deepEqual(keys, expectedRootKeys(manifest))`, but `keys` is literally `expectedRootKeys(manifest)` in this test, so that would be a tautology (violating the plan's own no-tautology rule). Derived `2 + liveThemeFolders(manifest).length` instead - same protective power, independent source.
- Plan line numbers had drifted from the current tree; pins were matched by content, one deliberate edit each.

## Deviations from Plan

None that change scope - all rows applied. Two execution notes:

1. **[Plan self-inconsistency] render.test.mjs keys row** - applied as a derivation from `liveThemeFolders` instead of the tautological `deepEqual` (see Decisions).
2. **[Ordering] theme-preview row** was initially missed and folded into the task 2 commit by amending it (`f1fff52`) before any further commit - the final history still has one commit per task.

## Issues Encountered
None.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- The interim gate is green: `validate --strict` 0 errors/0 warnings; `generate --check` 27/27; full suite 676 pass / 0 fail / 1 skip excluding the byte baseline.
- The only red test is the documented `index.html` exception; Phase 46 owns the attributed re-record of `fixtures/artifact-baseline.json`.

## Verification Evidence (verbatim)

- `node scripts/catalog.mjs validate --strict` → `✓ validate passed — 22 entries, 25 pages, 22 folders (0 errors, 0 warnings)` (llms links checked: 7, planned themes: 16).
- `node scripts/catalog.mjs generate --check` → all 27 artifacts `up to date` (index.html, catalogue.json, components.json, components.html, theme-preview.html, upcoming.html, and the 21 variants pages).
- Suite excluding byte-baseline → `ℹ tests 677 / ℹ pass 676 / ℹ fail 0 / ℹ skipped 1`.
- `node --test scripts/lib/byte-baseline.test.mjs` →
  - `﹣ record the artifact baseline (KD_RECORD_BASELINE=1 only) # SKIP`
  - `✔ successor pins: 27 artifacts, 25 HTML pages, theme-preview and upcoming are expected-but-unrecorded`
  - `✔ the 24 pre-existing artifacts are byte-identical to the recorded baseline`
  - `✔ determinism: double render, shuffled key order and LF-only output`
  - `✖ index.html differs only by the hero hunk` - `AssertionError: baseline index bytes reconstructed` (expected red)
  - `ℹ tests 5 / ℹ pass 3 / ℹ fail 1 / ℹ skipped 1`.

---
*Phase: 40-upcoming-shelf-surfaces-upcoming-html*
*Completed: 2026-12-10*

## Self-Check: PASSED

- All 13 modified source files and this SUMMARY exist on disk.
- Task commits `7fdc3db`, `f1fff52`, `5b78743` all resolve in git history.
- `scripts/lib/fixtures/artifact-baseline.json` is clean in `git status`.
