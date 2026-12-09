---
phase: 39-planned-data-contract-drift-guards
fixed_at: 2026-12-09T22:29:53Z
review_path: .planning/phases/39-planned-data-contract-drift-guards/39-REVIEW.md
iteration: 1
findings_in_scope: 3
fixed: 3
skipped: 0
status: all_fixed
---

# Phase 39: Code Review Fix Report

**Fixed at:** 2026-12-09T22:29:53Z
**Source review:** `.planning/phases/39-planned-data-contract-drift-guards/39-REVIEW.md`
**Iteration:** 1

**Summary:**
- Findings in scope: 3 (WR-01, WR-02, WR-03; the 7 Info findings left untouched)
- Fixed: 3
- Skipped: 0

## Fixed Issues

### WR-01: Step 4 asked for `validate --strict` before the drain, which can never pass

**Files modified:** `PROMOTION.md`
**Commit:** `4a652d3`
**Applied fix:** Reworded step 4 of the promotion checklist to remove the validation loop. It now says the manifest entry from step 3 is live and the planned row still exists, so `validate --strict` cannot pass until the step-5 drain; step 6 remains the single validation point. Matches the guard matrix (`PLAN-02-live-overlap`).

### WR-02: `<id>_ui` placeholders doubled the suffix

**Files modified:** `PROMOTION.md`
**Commit:** `2b5f2ed`
**Applied fix:** Changed the checklist placeholders from `<id>_ui` to `<id>` in all three places (`<id>/index.html`, `scaffold --folder <id>`, `add --folder <id>`), consistent with the section's opening rule that the planned row's `id` *is* the future folder name. A literal substitution can no longer produce a `_ui_ui` folder that every guard accepts.

### WR-03: Exact duplicate planned row reported PLAN-01 instead of PLAN-03

**Files modified:** `scripts/lib/planned.mjs`
**Commit:** `068d5d9`
**Applied fix:** Moved the `seenIds` duplicate-id check before the `seenOrders` duplicate-order check in `validatePlannedShape`, and updated the docstring to state the new precedence (duplicate id PLAN-03, then duplicate order PLAN-01). Verified: an exact copy-pasted row now reports `PLAN-03-duplicate-id`; the existing duplicate-order test (distinct ids) still reports `PLAN-01`; the existing duplicate-id test (distinct orders) still reports `PLAN-03`.

## Skipped Issues

None.

## Gate Status (after all fixes)

- `node scripts/catalog.mjs validate --strict` - passed: 0 errors, 0 warnings (`planned themes 16 checked`)
- `node --test "scripts/lib/**/*.test.mjs"` - 653 tests: 651 pass, 0 fail, 2 skipped
- `node scripts/catalog.mjs generate --check` - all 26 artifacts byte-inert (no generated file changed)
- `catalogue.json` / `components.json` - unchanged; no generated artifact was modified

_Note: `scripts/generate.mjs` does not exist in this tree; generation is the `catalog.mjs generate` subcommand, so the byte-inert gate was run as `node scripts/catalog.mjs generate --check`._

---

_Fixed: 2026-12-09T22:29:53Z_
_Fixer: OpenCode (gsd-code-fixer)_
_Iteration: 1_
