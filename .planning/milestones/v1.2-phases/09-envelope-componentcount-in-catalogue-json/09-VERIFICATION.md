---
phase: 09-envelope-componentcount-in-catalogue-json
status: passed
score: "7/7"
verified: 2026-12-07
---

# Phase 9 Plan 01 Verification

**Verified:** 2026-12-07 · **Mode:** goal-backward against 09-01-PLAN.md must_haves and ROADMAP Phase 9 success criteria (escape-hatch form) · **HEAD:** master @ `0602b03` (+ this verification uncommitted at write time)

## Verdict

**PASS — 7/7 must-have truths, 3/3 success criteria, CATL-21 delivered.** `catalogue.json` carries `counts.componentCount: 203` appended last under catalogue-only `schemaVersion "1.1"`, threaded fail-fast from the same single components parse; `components.json` and all 21 `variants.html` are byte-identical; `PUBLIC_SCHEMA_VERSION` was never bumped.

## Must-have truths

| # | Truth (short) | Verdict | Evidence |
|---|---|---|---|
| 1 | Published-at-1.0 escape hatch: split constants, catalogue-only 1.1, components byte-identical at 1.0 | PASS | Task 0 fresh evidence (below); committed `catalogue.json` `schemaVersion "1.1"`; `components.json` SHA-256 `21C10581…` unchanged pre/post; `components.test.mjs` `1.0` pin untouched |
| 2 | Fail-fast TypeError on missing/non-integer/negative count, no default (D-03) | PASS | Guard in `buildCatalogue`; fail-fast test covers missing/undefined/null/-1/1.5/`'203'` for builder + renderer |
| 3 | `componentCount` always present, appended last incl. empty corpus (D-05) | PASS | Counts order `[entries, live, seeds, pages, componentCount]` pinned; empty-manifest case `{0,0,0,0,0}` with key present |
| 4 | Count equals components total and status sum, same-parse threading, cross-artifact test | PASS | Committed `203 === 203 === 11+182+10+0`; `catalogueRender` closure extracts `componentsIndex.counts.components`; cross-artifact equality test green |
| 5 | Regeneration changes exactly one artifact in two regions; `--check` clean; `--strict` green | PASS | `git diff 8392f24..HEAD -- catalogue.json`: only `schemaVersion 1.0→1.1` + counts gaining `"componentCount": 203` (one contiguous git hunk — the two regions are 6 lines apart); diff-stat over `components.json index.html components.html *_ui/variants.html` empty |
| 6 | Decision recorded in PROJECT.md row + code comment (D-04) | PASS | Key Decisions row naming `CATALOGUE_SCHEMA_VERSION`, published-at-1.0 evidence, never-bump rule; matching comment at the constants in `catalogue.mjs` |
| 7 | Retired pins replaced same-change; suite count does not fall (P13) | PASS | All retired pins successor-mapped in Task 2 + cross-artifact in Task 3; full suite **153 tests** (152 pass, 1 skipped, 0 fail) vs 151 baseline |

## Gates re-run at HEAD

- `node scripts/catalog.mjs validate --strict` → exit 0 (0 errors, 0 warnings)
- `node scripts/catalog.mjs generate --check` → exit 0 (all 25 artifacts up to date)
- `node --test "scripts/lib/*.test.mjs"` → 153 tests, 152 pass, 1 skipped, 0 fail
- Targeted (catalogue+components+artifacts) → 52/52 pass
- Determinism: `catalogue.json` SHA-256 `B385E885…` identical across two consecutive `generate` runs; LF-only with exactly one trailing newline (existing test)
- Code-review gate (`09-REVIEW.md`): 0 Critical, 1 Warning fixed (`0602b03`), 2 Info, no open findings

## Task 0 publish evidence (accepted D-01 record, re-verified at execution)

- `git ls-remote origin master` → `c1fb98b729ddab4b5cae09f4602652b75a234235` (identical to planning-time tip)
- `git show origin/master:catalogue.json` → `"schemaVersion": "1.0"`, counts `{entries:22, live:21, seeds:1, pages:25}`, zero `componentCount` matches
- Live `GET https://c-fu.github.io/kracked_designs/catalogue.json` → `schemaVersion 1.0`, same counts keys/values, `componentCount` absent
- Decision: **`proceed-split-1.1`** (user-confirmed at the Task 0 checkpoint) — split per-file constants, catalogue-only `1.1`, `PUBLIC_SCHEMA_VERSION` never bumped.

## Blockers

None. Phase transition (STATE/ROADMAP/REQUIREMENTS) intentionally not run here — `--no-transition`; the main session transitions after this verification.
