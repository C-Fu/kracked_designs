---
phase: 48-contrast-mini-matrix-copy-affordances
plan: 03
subsystem: ui
tags: [atlas, contract-tests, contrast-matrix, dtcg, copy-affordances, no-js, engine-derived]

# Dependency graph
requires:
  - phase: 48-contrast-mini-matrix-copy-affordances
    plan: 01
    provides: renderMatrix and the contrast mini-matrix in every atlas card
  - phase: 48-contrast-mini-matrix-copy-affordances
    plan: 02
    provides: ATLAS_COPY_SCRIPT, hidden action rows and both hidden payloads
  - phase: 47-atlas-artifact-card-grid
    provides: atlas.test.mjs helpers (cardOf, countOf, tokensByKey inputs) and the 13-test contract
provides:
  - the Phase 48 atlas contract suite (21 tests) in scripts/lib/atlas.test.mjs
  - matrix order/label/count pins derived from MATRIX
  - ratio parity and below-rule parity for every real theme x pair
  - hidden-by-default, one-script placement and script hygiene pins
  - CSS payload parity, DTCG shape parity and no-JS completeness pins
affects: [49, 50]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Engine-derived expectations: MATRIX, contrastRatio, round2, renderDeclarations, canonicalTokenValue, TOKEN_KEYS and TOKEN_SPEC recompute every ratio, label and payload - the only literals are the pinned pair-label copy and the script's own constant strings"
    - "Cross-product counter instead of a theme total: the parity test counts comparisons and asserts it equals liveThemeFolders(manifest).length * MATRIX.length"
    - "No-JS proved by deletion: the one script element is removed from the rendered bytes and every card's content is re-asserted"

key-files:
  created:
    - .planning/phases/48-contrast-mini-matrix-copy-affordances/48-03-SUMMARY.md
  modified:
    - scripts/lib/atlas.test.mjs

key-decisions:
  - "The pair-label list is the one pinned copy contract; every other expectation is recomputed from the engine or the fixture"
  - "The below marker is asserted as an iff on a dark-on-dark fixture and on every real card - the fixture's failing count is derived, never a literal"
  - "The DTCG test builds its expected tree from TOKEN_KEYS/TOKEN_SPEC/canonicalTokenValue and checks group order, leaf order, $value-then-$type and byte-equal JSON.stringify"
  - "The parity test asserts its own coverage (comparisons === themes x pairs) so it cannot silently shrink"

patterns-established:
  - "Contract tests pin behaviour as an iff against the engine, never as a pasted page of output"

requirements-completed: [ATLAS-03, ATLAS-05]

# Metrics
duration: 2min
completed: 2026-12-13
---

# Phase 48 Plan 03: Contract Tests Summary

**The Phase 48 atlas contract is pinned by eight engine-derived tests (13 -> 21): matrix order/labels, ratio parity for every real theme x MATRIX pair, the below rule as an iff, hidden-by-default affordances with one script last in body, ES5 script hygiene with no interpolated data, CSS payload equality, DTCG shape per theme and no-JS completeness - all green; the only red is the documented byte-baseline successor pin**

## Performance

- **Duration:** ~2 min
- **Completed:** 2026-12-13
- **Tasks:** 2/2
- **Files modified:** 1 (plus this summary)

## The Eight-Test Ledger

| # | Test | Derives from |
|---|------|--------------|
| 1 | `matrix: eight pairs per card in MATRIX order with the fixed pair labels` | `MATRIX` for the `data-pair` sequence and the 8-row count; the pinned pair-label copy asserted only on the `<dt>` texts scoped to `matrixOf(card)` (a card has 21 `dt` elements across chips, matrix and meta) |
| 2 | `matrix: every ratio equals the engine's rounded contrast for every theme and pair` | `tokensByKey` (from `themeEntries`), `contrastRatio` and `round2`: `round2(...).toFixed(2) + ':1'` per theme x pair, plus `data-fg`/`data-bg`/`data-threshold` from `pair.fg`/`pair.bg`/`String(pair.minRatio)`; a counter asserts `themes * MATRIX.length` comparisons ran |
| 3 | `matrix: the below marker appears exactly when the rounded ratio is under the pair minimum` | `round2(contrastRatio(...)) < pair.minRatio` as an iff: once on the dark-on-dark fixture (at least one failing pair is derived, never a literal) and once per real card x pair; the marker never carries a `title` attribute |
| 4 | `copy affordances: hidden in the bytes with exactly one script, last in body` | Rendered bytes: per card one `<div class="atlas-actions" hidden>`, two `hidden` copy buttons, two `hidden` payloads; exactly one `<script>`, after `</main>`, and the tail matches `/<script>...</script></body></html>` |
| 5 | `copy script: guarded ES5 with no forbidden APIs and no interpolated data` | `ATLAS_COPY_SCRIPT` itself: IIFE start, `try {`/`catch (e) {}`, no `innerHTML/outerHTML/insertAdjacentHTML/document.write/eval(/new Function/fetch(/XMLHttpRequest/localStorage/sessionStorage/history./location.`, no `=>`/`const`/`let`/backtick, the required guard and copy fragments, and no live theme key or `--kd-` name in the body |
| 6 | `CSS payload equals the engine's :root declaration block` | `renderDeclarations`: fixture card equals `':root {\n' + renderDeclarations(tokens()) + '\n}'`; every real card equals the same block for its shipped tokens and contains no `--kdfx` |
| 7 | `tokens payload is W3C DTCG shape with engine-canonical values for every theme` | A test-local expected tree built by iterating `TOKEN_KEYS` with `TOKEN_SPEC` kind -> group and `canonicalTokenValue` -> `$value`: deepEqual to the parsed payload, group order `['color','dimension','fontFamily']`, per-group leaf order, `$value` then `$type`, and raw text byte-equal to `JSON.stringify(expected, null, 2)` |
| 8 | `no-JS completeness: with the script removed every card keeps its content` | The rendered bytes with the one `<script>...</script>` removed: zero `<script` left; per card 10 `data-token`, 8 `data-pair`, 8 `atlas-ratio`, 2 `data-payload`, one `<dl class="atlas-meta">`, the title, the id, and both payloads still `hidden` |

No assertion was deleted; the existing determinism test already covers the new blocks by whole-document comparison.

## Task Commits

1. **Task 1: Extend atlas.test.mjs with the matrix, payload and no-JS contract** - `e556f04` (test) `test(48-03): pin the phase 48 atlas contract`
2. **Task 2: Full gate with the documented expected-red baseline** - no code change; the gate evidence below was produced on `e556f04` and this summary is the only Task 2 artifact.

## Gate Evidence

**`node --check scripts/lib/atlas.test.mjs`** - exit 0.

**`node --test scripts/lib/atlas.test.mjs`** - exit 0:
```
tests 21
pass 21
fail 0
```

**`node scripts/catalog.mjs generate --check`** - exit 0; all 45 artifacts "are up to date" (atlas.html included; no test touches the committed artifact).

**Every test file except the byte baseline, one invocation** - exit 0:
```
tests 701
pass 700
fail 0
skipped 1
duration_ms 18762.9902
```

**`node --test --test-reporter=tap scripts/lib/byte-baseline.test.mjs`** - exit 1, the documented expected red:
```
ok 1 - record the artifact baseline (KD_RECORD_BASELINE=1 only) # SKIP
not ok 2 - successor pins: 44 artifacts, 42 HTML pages, theme-preview and upcoming are expected-but-unrecorded
  error: |-
    the real artifact set at this milestone

    45 !== 44
  ...
  operator: 'strictEqual'
  stack: |-
    TestContext.<anonymous> (file:///C:/Users/C-Fu/Documents/kracked_designs/scripts/lib/byte-baseline.test.mjs:116:10)
ok 3 - the 42 recorded artifacts are byte-identical to the recorded baseline
ok 4 - determinism: double render, shuffled key order and LF-only output
ok 5 - index.html is recorded like every other artifact (no exception)
# pass 3
# fail 1
```

Exactly one failing test - the successor pin (the real set is 45, the pin says 44) - and the 42 recorded artifacts still compare byte-identical. Nothing was changed to make it green: `KD_RECORD_BASELINE` is empty and `git diff --name-only HEAD -- scripts/lib/fixtures/artifact-baseline.json` prints nothing. Phase 50 owns the single attributed re-record.

**Combined Task 2 verify** - `PASS gate green except the documented baseline red`.

## Deviations from Plan

None - the plan executed exactly as written.

## Files Created/Modified

- `scripts/lib/atlas.test.mjs` - imports `MATRIX`, `renderDeclarations` and `themeEntries` from `themes.mjs` and `ATLAS_COPY_SCRIPT` from `atlas.mjs`; adds the `unescapeHtml`/`cardsOf`/`matrixOf`/`pairRowOf`/`payloadOf`/`tokensByKey` helpers and the eight contract tests; the module header now names the Phase 48 extension.
- `.planning/phases/48-contrast-mini-matrix-copy-affordances/48-03-SUMMARY.md` - this ledger and gate record.

## Decisions Made

- **Iff, not presence:** the below-marker test asserts the marker exists exactly when the rounded ratio is under the pair minimum, so neither a missing marker nor a spurious one can pass.
- **Coverage is asserted:** the parity test counts its own comparisons against `liveThemeFolders(manifest).length * MATRIX.length`, so a future early-return cannot silently shrink it.
- **No theme total anywhere:** every card-level test walks `cardsOf(html)` against `liveThemeFolders(realManifest)`; there is no literal 38.

## Issues Encountered

None - all 21 tests passed on the first run.

## User Setup Required

None.

## Next Phase Readiness

- ATLAS-03/ATLAS-05 contract halves are pinned; Phase 49 extends the suite with discovery, determinism-under-reorder and cross-page parity.
- The byte baseline remains the one documented expected red until Phase 50's single re-record.

---
*Phase: 48-contrast-mini-matrix-copy-affordances*
*Completed: 2026-12-13*

## Self-Check: PASSED
