---
phase: 47-atlas-artifact-card-grid
plan: 03
subsystem: testing
tags: [node-test, contract-tests, atlas, design-tokens, count-pins, byte-baseline, zero-dependency, node-esm]

# Dependency graph
requires:
  - phase: 47-01
    provides: "scripts/lib/atlas.mjs (renderAtlasPage, ATLAS_CSS, page frame) and the registered atlas.html artifact"
  - phase: 47-02
    provides: "the complete atlas card anatomy: palette strip, ten ordered chips with engine-measured ink, metadata footer with the engine signature"
provides:
  - "scripts/lib/atlas.test.mjs: twelve engine-derived contract tests for the atlas renderer"
  - "the swept count pins in artifacts.test.mjs, variants.test.mjs and page-effects.test.mjs - atlas.html included everywhere it moved a count"
affects: [Phase 48 contrast mini-matrix and copy buttons, Phase 49 no-JS completeness suite, Phase 50 the single attributed baseline re-record]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Contract tests derive every expectation from the engine or the fixture (liveThemeFolders, TOKEN_KEYS, contrastRatio/round2, resolveEffects -> effectSignature -> signatureText) - never a pasted page of output"
    - "A moved count pin is rewritten in place or derived from the source of truth; never deleted"
    - "Card-scoped assertions: every card expectation slices the <li class=\"atlas-card\"> first, so page-level copy (the density legend) cannot satisfy it"

key-files:
  created:
    - scripts/lib/atlas.test.mjs
  modified:
    - scripts/lib/artifacts.test.mjs
    - scripts/lib/variants.test.mjs
    - scripts/lib/page-effects.test.mjs

key-decisions:
  - "Chip ink is recomputed in the test from contrastRatio/round2 with the same strict > tie-break, so a hand table or rubber-stamped ink cannot pass (T-47-11)"
  - "The byte baseline stays expected-red and unrecorded: the 44 literal and the 42-path fixture belong to Phase 50's single attributed re-record"
  - "The plan's single four-file commit was executed as two atomic task commits (new suite, then pin sweep) per the executor commit contract; the plan's message is on the sweep commit"

patterns-established:
  - "atlas.test.mjs: real manifest + real theme file read once for shell/grid tests; one-theme fixtures for anatomy tests; cardOf/chipListOf/metaOf slice helpers"
  - "page-effects vocabulary: inline data-carrier aliases (--c, --cell-color, --chip, --chip-ink) are allowlisted by name with an inline rationale, never by a wildcard"

requirements-completed: [ATLAS-01, ATLAS-02, ATLAS-04]

# Metrics
duration: 14min
completed: 2026-12-13
---

# Phase 47 Plan 03: Atlas Contract Tests and Pin Sweep Summary

**The atlas renderer contract is pinned by twelve engine-derived tests, and every count pin atlas.html moved is swept in place - the byte baseline stays expected-red and unrecorded for Phase 50**

## Performance

- **Duration:** ~14 min
- **Completed:** 2026-12-13T02:46:28+08:00
- **Tasks:** 3/3
- **Files modified:** 4 test files (+ this SUMMARY)

## Accomplishments

- `scripts/lib/atlas.test.mjs` (294 lines, 12 tests): page shell (GENERATED_MARK, one h1, exactly one default theme block, no script/noscript, LF only), manifest-ordered card grid against `liveThemeFolders`, ten chips in `TOKEN_KEYS` order with the fixed role labels, colour-chip ink recomputed from `contrastRatio`/`round2` with the background-on-tie branch, palette strip order/decorative/titled, verbatim density badge, metadata footer with full type stack + radius + the engine's signature caption (parity for a CRT theme and a neutral one), value chips (radius full value; font chips first family with the full stack in `title`), the permanent empty state, determinism under double render plus reversed theme map, token key order and manifest array/key order, `ATLAS_CSS` token-only vocabulary, and the named `theme-missing` error for an absent theme file.
- `artifacts.test.mjs`: atlas.html joined both expected-path literals, the CLI stdout and readdir pins, the stale-line assertion, the no-script/no-template cross-page branch and the missing-theme assertion; the stale "all 24 pages" count left the title.
- `variants.test.mjs`: atlas.html joined the root artifact order literal; the stale "22 variants" count left the title.
- `page-effects.test.mjs`: `--chip`/`--chip-ink` joined the documented data-alias allowlist; the without-theme map excludes both theme-file-requiring renderers, so the neutral-inertness proof still covers every other artifact.

## Pin Ledger

Every moved pin, rewritten in place or added beside its predecessor - none deleted.

| File:line | Old -> New | Why |
|-----------|------------|-----|
| artifacts.test.mjs:134 | themed expected paths `[..., 'upcoming.html', 'demo_ui/variants.html']` -> `[..., 'upcoming.html', 'atlas.html', ...]` | atlas.html is a registered root artifact |
| artifacts.test.mjs:151 | seed-call literal array: same insertion | same expected set without a theme file (paths only) |
| artifacts.test.mjs:163-166 | (new) `atlas.render(manifest)` -> `err.code === 'theme-missing'` | the atlas requires themes.json exactly as the preview requires a theme file, failing by the engine's named error |
| artifacts.test.mjs:268 | (new) `first.stdout.includes('atlas.html')` | `generate` lists the new root artifact |
| artifacts.test.mjs:295 | readdir `['catalogue.json', ...]` -> `['atlas.html', 'catalogue.json', ...]` | atlas.html is written; it sorts first |
| artifacts.test.mjs:325 | (new) stale line contains `atlas.html` | the edited mockup title reaches the atlas card h2 |
| artifacts.test.mjs:356 | title `cross-page invariant: all 24 pages ...` -> `all HTML artifacts ...` | stale count in prose; no assertion change |
| artifacts.test.mjs:385-387 | (new branch) `atlas.html`: `classicScripts === 0`, `templateKeys.length === 0` | previously fell into the reader-only `else` (1 script, 1 template); the atlas ships neither |
| variants.test.mjs:67 | title `... plus 22 variants ...` -> `... plus the variants ...` | stale count in prose; no assertion change |
| variants.test.mjs:83 | root order literal: insert `'atlas.html'` after `'upcoming.html'` | artifact order is `ROOT_GENERATED_NAMES` then variants |
| page-effects.test.mjs:236 | without-theme filter `!== 'theme-preview.html'` -> `!== 'theme-preview.html' && !== 'atlas.html'` | both renderers require a theme file; the atlas throws theme-missing |
| page-effects.test.mjs:338-345 | allowlist `--c`/`--cell-color` -> plus `--chip`/`--chip-ink` | inline data carriers on atlas colour chips, the `.shelf-sw --c` precedent |

## Gates

| Gate | Result |
|------|--------|
| `node --test scripts/lib/atlas.test.mjs` | 12 tests, 0 failures |
| `node --test` (all test files except byte-baseline) | tests 692, pass 691, fail 0, skipped 1 (the guarded record test), exit 0 |
| `node --test scripts/lib/byte-baseline.test.mjs` | expected red: `not ok 2 - successor pins: 44 artifacts, ...`; `ok 3 - the 42 recorded artifacts are byte-identical to the recorded baseline`; pass 3, fail 1, skipped 1 |
| `node scripts/catalog.mjs generate --check` | exit 0 - all 45 artifacts up to date (43 HTML + 2 JSON) |
| `KD_RECORD_BASELINE` | empty - never set |
| `git diff -- scripts/lib/fixtures/artifact-baseline.json` | empty - fixture untouched |

## Byte-Baseline Expected-Red Evidence

The single failing test is the successor pin, exactly as documented:

```
not ok 2 - successor pins: 44 artifacts, 42 HTML pages, theme-preview and upcoming are expected-but-unrecorded
ok 3 - the 42 recorded artifacts are byte-identical to the recorded baseline
# pass 3
# fail 1
```

Why it is red: after atlas.html the real artifact set is 45 (43 HTML + 2 JSON), while the test keeps the literal `44` and the fixture records 42 paths. That literal and the fixture are Phase 50's single attributed re-record - they were deliberately not edited here, and no other test failed. The recorded-artifact comparison still passes, so no committed bytes drifted.

## Task Commits

Each task was committed atomically:

1. **Task 1: Pin the atlas renderer contract** - `4f1ec99` (test)
2. **Task 2: Sweep the count pins atlas.html moves** - `ea8df97` (test)

**Plan metadata:** this SUMMARY is committed separately as a docs commit.

## Files Created/Modified

- `scripts/lib/atlas.test.mjs` - new: 12 contract tests with fixture helpers, card slicers and the engine-derived ink/caption recomputation.
- `scripts/lib/artifacts.test.mjs` - the eight pins in the ledger above.
- `scripts/lib/variants.test.mjs` - the root order pin and the title count.
- `scripts/lib/page-effects.test.mjs` - the alias allowlist and the without-theme filter.

## Deviations from Plan

**1. [Process] The single four-file commit was split into two task commits**
- **Found during:** Task 3, step 5
- **Issue:** the plan asked for one commit containing the four test files; the executor contract commits each task atomically, and 47-01/47-02 in this phase follow that pattern.
- **Fix:** Task 1's suite was committed on its own (`4f1ec99`) and the sweep of the three existing files got the plan's exact message (`ea8df97`).
- **Impact:** none on content - all four files are committed and no other file is in either commit.

No functional deviation: the plan otherwise executed exactly as written.

## Issues Encountered

None. All the known deliberate reds were swept; the byte-baseline successor pin remains the one documented expected-red.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Phase 48 can extend `atlas.test.mjs` with the contrast mini-matrix and copy-button contract.
- Phase 49 can build the no-JS completeness and engine-parity suite on the pinned renderer contract.
- Phase 50 owns the single baseline re-record (45 artifacts, 43 HTML) and the successor-pin literal.

---

## Self-Check: PASSED

- `scripts/lib/atlas.test.mjs` - FOUND
- `scripts/lib/artifacts.test.mjs` - FOUND (atlas.html pinned at 134, 151, 165, 268, 295, 325, 385)
- `scripts/lib/variants.test.mjs` - FOUND (atlas.html pinned at 83)
- `scripts/lib/page-effects.test.mjs` - FOUND (--chip-ink at 345)
- commit `4f1ec99` - FOUND
- commit `ea8df97` - FOUND
