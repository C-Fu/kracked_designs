---
phase: 09-envelope-componentcount-in-catalogue-json
plan: 01
subsystem: api
tags: [catalogue-json, schema-version, component-index, fail-fast]

# Dependency graph
requires:
  - phase: 05-artifact-registry-public-catalogue-data
    provides: Frozen 1.0 catalogue envelope (scripts/lib/catalogue.mjs whitelist projection)
  - phase: 07-component-index
    provides: Single-parse components index (componentsIndex.counts.components) and components.json at 1.0
provides:
  - "catalogue.json counts.componentCount (203 today, 0 on empty corpus) appended last under catalogue-only schemaVersion 1.1"
  - "Split per-file schema-version constants (COMPONENTS_SCHEMA_VERSION/PUBLIC_SCHEMA_VERSION 1.0, CATALOGUE_SCHEMA_VERSION 1.1)"
  - "Fail-fast buildCatalogue/renderCatalogueJson(manifest, componentCount) threaded from the single components parse via artifacts.mjs closure"
affects: [10-root-discovery, 11-components-filter]

# Tech tracking
tech-stack:
  added: []
  patterns: ["Split per-file public schema versions — never bump the shared PUBLIC_SCHEMA_VERSION for a single-file change", "Corpus-derived envelope fields thread the primitive count from the producing parse; builders throw TypeError instead of defaulting"]

key-files:
  created: [.planning/phases/09-envelope-componentcount-in-catalogue-json/09-01-SUMMARY.md, .planning/phases/09-envelope-componentcount-in-catalogue-json/09-REVIEW.md, .planning/phases/09-envelope-componentcount-in-catalogue-json/09-VERIFICATION.md]
  modified: [scripts/lib/catalogue.mjs, scripts/lib/artifacts.mjs, scripts/lib/catalogue.test.mjs, scripts/lib/components.test.mjs, scripts/lib/artifacts.test.mjs, catalogue.json, .planning/PROJECT.md]

key-decisions:
  - "D-01 escape hatch taken (proceed-split-1.1): catalogue.json proved already published at 1.0, so componentCount ships under catalogue-only CATALOGUE_SCHEMA_VERSION 1.1 via split constants; PUBLIC_SCHEMA_VERSION never bumped, components.json byte-identical at 1.0"
  - "D-03 fail-fast: buildCatalogue/renderCatalogueJson throw TypeError on missing/non-integer/negative componentCount — no defaulting, so JSON.stringify can never silently drop the key"
  - "D-04 decision recorded in both PROJECT.md Key Decisions and the catalogue.mjs constants comment"

patterns-established:
  - "Pattern: per-file public schema versions — a catalogue-only change bumps only CATALOGUE_SCHEMA_VERSION (additive = minor, breaking = major)"
  - "Pattern: single-parse threading — derived envelope fields take the primitive from the producing index (componentsIndex.counts.components), pinned by a cross-artifact equality test"

requirements-completed: [CATL-21]

# Metrics
duration: "~50 min (incl. Task 0 checkpoint)"
completed: 2026-12-07
---

# Phase 9 Plan 01: Envelope — componentCount in catalogue.json Summary

**`catalogue.json` now carries `counts.componentCount` (203) appended last under a catalogue-only schemaVersion 1.1, threaded fail-fast from the same single components parse — while `components.json` stays byte-identical at 1.0**

## Performance

- **Duration:** ~50 min (including the Task 0 checkpoint round-trip)
- **Completed:** 2026-12-07
- **Tasks:** 4 (Task 0 checkpoint + Tasks 1–3)
- **Files modified:** 7 (+ 3 planning artifacts created)

## Accomplishments

- Split the shared schema-version constant: `COMPONENTS_SCHEMA_VERSION`/`PUBLIC_SCHEMA_VERSION` stay `1.0` (alias, so `components.mjs` bytes are untouched); new `CATALOGUE_SCHEMA_VERSION = '1.1'` governs only `catalogue.json` (D-01 escape hatch, D-02).
- `buildCatalogue(manifest, componentCount)` / `renderCatalogueJson(manifest, componentCount)` fail fast with `TypeError` on missing/non-integer/negative counts (D-03); `componentCount` appended last in `counts`, present even on an empty corpus as `0` (D-05).
- Threaded in `artifacts.mjs` via a `catalogueRender` closure mirroring `componentsRender` — zero CLI change, `scripts/catalog.mjs` and `scripts/lib/components.mjs` untouched.
- Regenerated exactly one artifact: `catalogue.json` changed only in the `schemaVersion` line (`1.0`→`1.1`) and the counts block (`"componentCount": 203` appended); `components.json`, `index.html`, `components.html`, and all 21 `variants.html` byte-identical (SHA-256 proven before/after).

## Task Commits

Each task was committed atomically:

1. **Task 0: reversibility gate (checkpoint:decision)** — no files edited; fresh publish evidence recorded, decision `proceed-split-1.1` confirmed by the user (see D-01 evidence below)
2. **Task 1: tracer — split constants, fail-fast builder, closure threading** - `07b2522` (feat)
3. **Task 2: successor-invariant tests** - `9ab9c4d` (test)
4. **Task 3: decision record, cross-artifact test, regeneration, byte gate** - `f3b4d1e` (feat)
5. **Code-review fix (gate)** - `0602b03` (fix) — registry-seam comment correction, see 09-REVIEW.md

**Plan metadata:** committed with this SUMMARY (docs)

## D-01 publish evidence (Task 0, re-verified fresh at execution)

- `git ls-remote origin master` → `c1fb98b729ddab4b5cae09f4602652b75a234235` (identical to the planning-time tip)
- `git show origin/master:catalogue.json` → `"schemaVersion": "1.0"`, counts `{entries:22, live:21, seeds:1, pages:25}`, **zero** `componentCount` matches
- Live `GET https://c-fu.github.io/kracked_designs/catalogue.json` → `schemaVersion 1.0`, counts keys `entries,live,seeds,pages` (22/21/1/25), `componentCount` absent; live `components.json` at `1.0` with `components: 203`
- **Decision: `proceed-split-1.1`** — because `catalogue.json` proves already published at `1.0`, the additive field ships under catalogue-only `CATALOGUE_SCHEMA_VERSION "1.1"`; `PUBLIC_SCHEMA_VERSION` never bumped; `components.json` byte-identical at `"1.0"`. Reversibility rated ONE-WAY (published contract; reversal needs a further bump).
- Pre-change hashes recorded: `components.json` `21C10581…`, `index.html` `6816A4C9…`, `components.html` `683EAB7D…` — all identical after regeneration; 21 `variants.html` aggregate hashlist identical pre/post (`18A1257F…`).

## Files Created/Modified

- `scripts/lib/catalogue.mjs` - Split version constants + D-04 comment; fail-fast `buildCatalogue(manifest, componentCount)` emitting `CATALOGUE_SCHEMA_VERSION` with `componentCount` appended last; header prose updated (corpus-derived count)
- `scripts/lib/artifacts.mjs` - `catalogueRender(manifest, componentsIndex)` closure threading `componentsIndex.counts.components`; catalogue.json map entry rewired (one-argument render signature preserved)
- `scripts/lib/catalogue.test.mjs` - Successor envelope/counts pins (real count read from committed `components.json`, no `203` literal), empty-corpus `componentCount: 0`, new fail-fast test, new cross-artifact equality test
- `scripts/lib/components.test.mjs` - Registry-seam throw loop extended to `catalogue.json` (line-378 `1.0` pin untouched)
- `scripts/lib/artifacts.test.mjs` - Expected-set throw loop extended to `catalogue.json`; review-fix comment correction
- `catalogue.json` - Regenerated: `schemaVersion "1.1"`, counts gains `"componentCount": 203` appended last (only artifact changed)
- `.planning/PROJECT.md` - Key Decisions row recording the published-at-1.0 evidence, split-constant 1.1 decision, and never-bump rule (D-04)
- `.planning/phases/09-envelope-componentcount-in-catalogue-json/09-REVIEW.md` - Code-review gate record (0 Critical, 1 Warning fixed, 2 Info)
- `.planning/phases/09-envelope-componentcount-in-catalogue-json/09-VERIFICATION.md` - Goal-backward verification: **passed, 7/7**

## Decisions Made

- **proceed-split-1.1 (D-01 escape hatch):** publish evidence proved `catalogue.json` already live at `1.0` on both origin/master and Pages, so the field ships under catalogue-only `1.1` through split constants rather than silently under the frozen `1.0`.
- **Fail-fast primitive threading (D-03):** the builder takes the integer count (never the index object — avoids a reverse import cycle with `components.mjs`) and throws `TypeError` on any invalid value.
- **D-04 dual record:** PROJECT.md Key Decisions row plus the constants comment in `catalogue.mjs`, so the next envelope change cannot miss the never-bump rule.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Synthetic test literals placed inside `manifestWith(...)` instead of as the builder argument**
- **Found during:** Task 2 (successor-invariant tests, first targeted run)
- **Issue:** The draft (7) and adjacency (0) literals were passed as extra mockups to `manifestWith` rather than as `buildCatalogue`'s second argument, so the guard correctly threw and 2 tests failed.
- **Fix:** Moved the literals outside `manifestWith(...)` (`buildCatalogue(manifestWith(...), 7)` / `..., 0)`); targeted suite green immediately after.
- **Files modified:** `scripts/lib/catalogue.test.mjs`
- **Verification:** Targeted 51/51 at Task 2; 52/52 after Task 3 cross-artifact test
- **Committed in:** `9ab9c4d` (part of Task 2 commit; the broken intermediate was never committed)

**2. [Review - Warning] Stale registry-seam comment in `artifacts.test.mjs`**
- **Found during:** in-execution code-review gate
- **Issue:** Comment still described only components renders failing loud after the loop gained `catalogue.json`.
- **Fix:** Comment corrected to "catalogue/components renders"; file re-tested 11/11.
- **Files modified:** `scripts/lib/artifacts.test.mjs`
- **Verification:** `node --test scripts/lib/artifacts.test.mjs` 11/11 pass; recorded in `09-REVIEW.md`
- **Committed in:** `0602b03`

---

**Total deviations:** 2 auto-fixed (1 bug in own test edit, 1 review warning)
**Impact:** Both fixes were contained to this plan's files; the byte gate and all success criteria unaffected. No scope creep — `scripts/catalog.mjs`, `scripts/lib/components.mjs`, mockup HTML, and all other artifacts untouched.

## Issues Encountered

None beyond the deviations above. Note for the transition: `git diff` renders the two catalogue.json changes as one contiguous hunk (version line and counts block are 6 lines apart), which is the same two-region change the plan specifies.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Phase 9 complete and verified (09-VERIFICATION.md: passed, 7/7); ready for the main session's `--no-transition` close-out/transition.
- Phases 10–11 can proceed on this green envelope baseline; they are file-disjoint from this change.
- One documented side effect (by design, CATL-21's purpose): a README CMP edit that changes the record count now makes `generate --check` name both `components.*` and `catalogue.json` stale — recorded in the `catalogue.mjs` header.

## Self-Check: PASSED

- All key files exist on disk; task commits `07b2522`, `9ab9c4d`, `f3b4d1e`, `0602b03` on master
- `node scripts/catalog.mjs generate --check` → exit 0 (25 artifacts up to date)
- `node scripts/catalog.mjs validate --strict` → exit 0 (0 errors, 0 warnings)
- `node --test "scripts/lib/*.test.mjs"` → 153 tests (152 pass, 1 skipped, 0 fail) — above the 151 baseline
- Byte confinement: only `catalogue.json` changed among generated artifacts; `components.json` SHA-256 `21C10581…` identical pre/post

---
*Phase: 09-envelope-componentcount-in-catalogue-json*
*Completed: 2026-12-07*
