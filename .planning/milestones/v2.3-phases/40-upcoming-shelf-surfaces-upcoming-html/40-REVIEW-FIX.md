---
phase: 40-upcoming-shelf-surfaces-upcoming-html
fixed_at: 2026-12-10T09:15:44Z
review_path: .planning/phases/40-upcoming-shelf-surfaces-upcoming-html/40-REVIEW.md
iteration: 1
findings_in_scope: 3
fixed: 3
skipped: 0
status: all_fixed
---

# Phase 40: Code Review Fix Report

**Fixed at:** 2026-12-10
**Source review:** `.planning/phases/40-upcoming-shelf-surfaces-upcoming-html/40-REVIEW.md`
**Iteration:** 1

**Summary:**
- Findings in scope: 3 (WR-01, WR-02, WR-03)
- Fixed: 3
- Skipped: 0

## Fixed Issues

### WR-01: A draft theme is counted twice - once as "live" (meter/strip) and once as a shelf item

**Status:** fixed: requires human verification (logic change)
**Files modified:** `scripts/lib/upcoming.mjs`, `scripts/lib/upcoming.test.mjs`
**Commit:** f225cb1
**Applied fix:** `shelfModel` now derives `liveThemes` from `manifest.mockups.filter((entry) => entry.status === 'live')` instead of `liveThemeMockups()` (whose `status !== 'seed' && pages.length > 0` predicate counted a draft-with-pages as live while `plannedEntries()` also placed it on the shelf as Building). The now-unused `liveThemeMockups` import was dropped. The meter test's draft fixture now has pages and asserts `live === 1`, `total === 4` (counted once), `percent === 25`, and that the draft never appears in `recentlyShipped`. Verified the new assertions fail against the old derivation (live=2, total=5, strip includes the draft) and pass with the fix.

### WR-02: Converted count pins use different definitions than the production counts and will fail on a draft

**Status:** fixed
**Files modified:** `scripts/lib/catalogue.test.mjs`
**Commit:** 8a55d5d
**Applied fix:** The real-manifest count assertion now compares `buildCatalogue(...).counts` against the committed `catalogue.json` artifact (`realCatalogue.counts`, read alongside the existing `components.json` source), instead of re-encoding the count definitions in the test. Deliberate deviation from the review's suggested mirror: writing production's exact expressions in the test would be a tautology on the function under test - the same rule WR-03 cites - whereas the committed artifact is an independent frozen source that moves with a legitimate promotion and cannot fail spuriously on a draft. The synthetic draft case (`live: 1, pages: 3`) remains the behavioural pin.

### WR-03: `components.test.mjs` themes pin is a tautology on the implementation

**Status:** fixed
**Files modified:** `scripts/lib/components.test.mjs`
**Commit:** 0ae781a
**Applied fix:** Replaced `themes: manifest.mockups.length` with the reasoned milestone literal `themes: 22, // KEEP: one milestone fact - 21 live + 1 seed folder`, matching the phase's KEEP-literal convention for milestone counts over data that cannot be independently derived without re-running the discovery under test.

## Skipped Issues

None.

## Gate Results (after all fixes)

- `node scripts/catalog.mjs validate --strict` - passed: 0 errors, 0 warnings (22 entries, 25 pages, 22 folders)
- `node scripts/catalog.mjs generate --check` - passed: 27/27 artifacts up to date (no regeneration needed; the real manifest has no draft, so WR-01 changed no output bytes)
- `node --test "scripts/lib/**/*.test.mjs"` - 682 tests, 679 pass, 2 skipped, 1 expected failure (byte-baseline `index.html differs only by the hero hunk`, not re-recorded)

---

_Fixed: 2026-12-10_
_Fixer: OpenCode (gsd-code-fixer)_
_Iteration: 1_
