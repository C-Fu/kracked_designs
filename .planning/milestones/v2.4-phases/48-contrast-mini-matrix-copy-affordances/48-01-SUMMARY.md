---
phase: 48-contrast-mini-matrix-copy-affordances
plan: 01
subsystem: ui
tags: [atlas, contrast-matrix, wcag, server-rendered, token-only-css]

# Dependency graph
requires:
  - phase: 47-atlas-artifact-card-grid
    provides: atlas.mjs renderer, TOKEN_LABELS, ATLAS_CSS token-only discipline, atlas.html artifact
provides:
  - renderMatrix in scripts/lib/atlas.mjs iterating the engine's MATRIX with contrastRatio/round2
  - five --kd-*-only .atlas-matrix/.atlas-pair/.atlas-below rules in ATLAS_CSS
  - the 8-pair contrast mini-matrix in every atlas card of atlas.html
affects: [48-03-contract-tests, 49, 50]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Engine-only derivation: the matrix imports MATRIX + contrastRatio + round2 from themes.mjs and defines no local luminance/ratio helper"
    - "Text-first threshold marking: `Below {minRatio}` word + dashed badge border, never colour alone, never a title attribute"

key-files:
  created:
    - .planning/phases/48-contrast-mini-matrix-copy-affordances/48-01-SUMMARY.md
  modified:
    - scripts/lib/atlas.mjs
    - atlas.html

key-decisions:
  - "Pinned pair-label form is TOKEN_LABELS[fg] + ' on ' + TOKEN_LABELS[bg] with both roles capitalized: `Text on Background`, `Text muted on Surface`, `Background on Accent`, `Accent alt on Background`"
  - "The below marker is rare today because the contrast gate rejects failing themes unless exempted (CONTRAST_EXEMPTIONS is empty); it is the honest surface for the day an exemption is granted"
  - "The matrix is page chrome painted only by --kd-* rules, so a theme's own low-contrast tokens cannot make its ratios unreadable"

patterns-established:
  - "Matrix parity by construction: the page serialises the same round2(contrastRatio(...)) the gate uses, so Node and page cannot drift"

requirements-completed: [ATLAS-03]

# Metrics
duration: 5min
completed: 2026-12-13
---

# Phase 48 Plan 01: Contrast Mini-Matrix Summary

**Every atlas card now renders the engine's 8-pair contrast mini-matrix (MATRIX order, `round2(contrastRatio(...)).toFixed(2) + ':1'` ratios, text-first `Below {minRatio}` markers) as token-only page chrome, with no local contrast math and no script**

## Performance

- **Duration:** ~5 min
- **Completed:** 2026-12-13
- **Tasks:** 2/2
- **Files modified:** 2 (plus this summary)

## Accomplishments

- `renderMatrix(tokens)` added to `scripts/lib/atlas.mjs`: one `<dl class="atlas-matrix" aria-label="Contrast">` per card, 8 `<div class="atlas-pair">` rows in MATRIX order carrying `data-pair`/`data-fg`/`data-bg`/`data-threshold`, a `dt` label from the single TOKEN_LABELS map applied to both roles, and a `dd` with the engine ratio plus (iff below threshold) `<span class="atlas-below">Below {minRatio}</span>`.
- Five new `--kd-*`-only rules appended to `ATLAS_CSS`; no existing value, media query, count line, subtitle or meta description changed.
- One new intro paragraph inserted between the chips intro and the density legend; the empty state keeps all intro paragraphs.
- `atlas.html` regenerated via `node scripts/catalog.mjs generate`; it is the only moved artifact.

## Task Commits

1. **Task 1 + Task 2: renderer, regeneration, gates** - `0485f10` (feat) `feat(48-01): render the contrast mini-matrix on every atlas card`

The plan commits both tasks as one atomic change after regeneration (Task 2 step 4), so there is one commit for the plan.

## Gate Evidence

**`node --check scripts/lib/atlas.mjs`** - exit 0.

**Task 1 verify (rendered page, ungenerated):**
```
PASS matrix rendered
```
38 cards, 304 `.atlas-pair` rows (8 per card), 304 `\d+\.\d{2}:1` ratio texts, no `<script`, no banned contrast-math token (`0.2126`, `0.7152`, `Math.pow`, `relativeLum`) in the source.

**Deep matrix check (temp script, per card):**
```
PASS deep matrix check: 38 cards, 304 pairs, 0 below markers, 38 themes
```
For every card and pair: `data-pair`/`data-fg`/`data-bg`/`data-threshold` equal the MATRIX entry; `dt` equals the TOKEN_LABELS join; the ratio equals `round2(contrastRatio(tokens[fg], tokens[bg])).toFixed(2) + ':1'` recomputed from that theme's own tokens; `.atlas-below` appears iff the rounded ratio is below `minRatio`; card order is header -> palette -> tokens -> matrix -> meta.

**`node --test scripts/lib/atlas.test.mjs`** - 13 tests, 13 pass, 0 fail.

**`git status --porcelain -- "*.html" "*.json"` after generate** - ` M atlas.html` only.

**`node scripts/catalog.mjs generate --check`** - exit 0; all 45 artifacts (38 variants + 7 root files) up to date.

**`node scripts/catalog.mjs validate --strict`** - exit 0:
```
✓ validate passed — 38 entries, 42 pages, 38 folders (0 errors, 0 warnings)
```

**Task 2 verify (committed state):**
```
PASS matrix committed
```
Committed `atlas.html` has 304 pairs across 38 cards, no `<script`, no other `*.html`/`*.json` moved, `KD_RECORD_BASELINE` unset.

**Full lib suite (`node --test "scripts/lib/**/*.test.mjs"`)** - 698 tests, 695 pass, 1 fail, 2 skipped. The single failure is the expected byte-baseline successor pin (`45 !== 44` at `byte-baseline.test.mjs:116`); the baseline was NOT re-recorded (Phase 50 owns that).

**`git status` before:** ` M .planning/STATE.md`, `?? .impeccable/` (orchestrator-owned, untouched).
**`git status` after the commit:** ` M .planning/STATE.md`, `?? .impeccable/` - no artifact left dirty.

## Files Created/Modified

- `scripts/lib/atlas.mjs` - added `MATRIX` to the themes import, `renderMatrix`, the matrix insertion in `renderCard`, five CSS rules, one intro paragraph.
- `atlas.html` - regenerated: every card gains the 8-pair matrix block (8 lines changed in the file header/one-line-per-card structure).

## Decisions Made

- **Pinned label form:** both roles keep TOKEN_LABELS capitalization (`Text on Background`, not `Text on background`). The UI-SPEC's lowercase prose examples are not a second form.
- **Below marker is rare by design today:** the contrast gate admits only themes without findings and `CONTRAST_EXEMPTIONS` is empty, so all 304 pairs currently pass (0 markers). The marker is the honest surface for a future exemption; the deep check exercises the iff rule against the engine math for every pair, not just the visible state.
- **Matrix as page chrome:** it paints only `--kd-*` tokens (the existing `ATLAS_CSS is token-only` test still passes with the data-carrier allowlist closed at `--c`, `--chip`, `--chip-ink`).

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

- The first run of the temp deep-check script resolved its relative imports against the temp directory; re-pointed them at `process.cwd()` via `pathToFileURL`. Verification-only script, not shipped.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- ATLAS-03's matrix half is in place; 48-02 adds the copy affordances and 48-03 pins matrix parity for every theme x pair.
- Byte baseline stays expected-red until Phase 50.

---
*Phase: 48-contrast-mini-matrix-copy-affordances*
*Completed: 2026-12-13*
