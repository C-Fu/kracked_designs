---
phase: 39-planned-data-contract-drift-guards
reviewed: 2026-12-09T22:25:57Z
depth: standard
files_reviewed: 9
files_reviewed_list:
  - PROMOTION.md
  - planned-themes.json
  - scripts/catalog.mjs
  - scripts/lib/manifest.mjs
  - scripts/lib/planned.mjs
  - scripts/lib/planned.test.mjs
  - scripts/lib/promotion.test.mjs
  - scripts/lib/validate.mjs
  - scripts/lib/validate.test.mjs
findings:
  critical: 0
  warning: 3
  info: 7
  total: 10
status: findings
---

# Phase 39: Code Review Report

**Reviewed:** 2026-12-09T22:25:57Z
**Depth:** standard
**Files Reviewed:** 9
**Status:** issues_found

## Summary

Reviewed the planned-theme data contract (`planned.mjs`, `planned-themes.json`), the shared grammars moved into `manifest.mjs`, the `checkPlanned` gate pass in `validate.mjs` / `catalog.mjs`, `PROMOTION.md`, and the three test suites. The core contract is sound: exact-key shape validation, named `PLAN-*` failures, a deterministic merge with manifest-wins de-dupe and derived status, and a disk pass that never throws. I re-ran the gate and the suites on this host: `validate --strict` reports `planned themes 16 checked` with 0 errors / 0 warnings, `generate --check` confirms all 26 artifacts are byte-inert, and the planned/promotion suites pass (36/36).

No critical defects. The three warnings are (1) a promotion-checklist step that cannot pass as written (it asks for `validate --strict` while the planned row still exists), (2) an `<id>_ui` placeholder that contradicts "the id is the future folder name" and would silently create a `_ui_ui` folder no guard rejects, and (3) an exact copy-paste duplicate planned row reporting `PLAN-01` (duplicate order) instead of the `PLAN-03` the guard matrix promises.

## Warnings

### WR-01: Step 4 asks for `validate --strict` before the drain, which can never pass

**File:** `PROMOTION.md:38-44`
**Issue:** Step 4 tells the author to write the `themes.json` token set "until `node scripts/catalog.mjs validate --strict` passes". But at that point the manifest entry from step 3 exists (`add` writes `status: "live"` by default) and the planned row has not been drained yet (step 5), so `PLAN-02-live-overlap` is guaranteed to fail the gate. The same document's guard matrix (`PROMOTION.md:106`) says exactly this. An author following the checklist loops on a validation that cannot pass until they do the step they were told comes later.
**Fix:** Reword step 4 to drop the validation loop, e.g. "Author the token set; the gate passes only after the step-5 drain (step 6 runs it)". Keep step 6 as the single validation point.

### WR-02: `<id>_ui` placeholders double the suffix and no guard catches the result

**File:** `PROMOTION.md:19,25,35`
**Issue:** The section opens with "The planned row's `id` is the future folder name (`submarine_sonar_ui` -> `submarine_sonar_ui/`)" but then instructs `Author the mockup at <id>_ui/index.html` and `--folder <id>_ui`. Substituted literally that is `submarine_sonar_ui_ui/`. `FOLDER_RE` (`^[a-z0-9]+(_[a-z0-9]+)*_ui$`) accepts the doubled suffix, so `PLAN-04-id-convention` (and every other guard) passes, the planned row `submarine_sonar_ui` does not collide with the new folder, and the drain leaves a wrongly named theme behind with no finding.
**Fix:** Use `<id>/index.html` and `--folder <id>` (or rename the placeholder to `<subject>_ui` everywhere and show the example `submarine_sonar` -> `submarine_sonar_ui/`), so the placeholder can never be doubled.

### WR-03: An exact duplicate planned row reports PLAN-01, not the documented PLAN-03

**File:** `scripts/lib/planned.mjs:155-166` (contract drift with `PROMOTION.md:108`)
**Issue:** `validatePlannedShape` checks duplicate `order` before duplicate `id`. The most common duplicate - copy-pasting a row to clone it - duplicates both fields, so the gate reports `PLAN-01-invalid-data: duplicate order 1` while `PROMOTION.md`'s guard matrix promises `PLAN-03-duplicate-id` for "Duplicate planned row (same id twice)". The code is still an error, but the named failure misdiagnoses the cause.
**Fix:** Move the `seenIds` check before the `seenOrders` check (both existing tests keep passing: the duplicate-order test uses distinct ids, the duplicate-id test uses distinct orders), or document the precedence explicitly in the guard matrix.

## Info

### IN-01: `checkPlanned` trusts any `err.code` as a finding code

**File:** `scripts/lib/validate.mjs:607`
**Issue:** `finding('error', err.code ?? 'PLAN-01-invalid-data', ...)` assumes every thrown error's `code` is a `PLAN-*` value. Today every throw from `loadPlanned`/`validatePlannedFile` is a `PlannedError`, but a future refactor (or a code-bearing Node error escaping the try block) would leak an arbitrary code such as `ERR_INVALID_ARG_TYPE` into the findings namespace.
**Fix:** Import `PlannedError` and use `err instanceof PlannedError ? err.code : 'PLAN-01-invalid-data'`.

### IN-02: The merge accepts ids that fail FOLDER_RE - consumers must not treat `id` as a trusted path

**File:** `scripts/lib/planned.mjs:244-281`
**Issue:** `plannedEntries` deliberately shape-validates only, so an id like `../x_ui` or `foo bar_ui` flows into the merged shelf model; only `validatePlannedFile` (the gate) enforces `FOLDER_RE`. Phase 40 will consume this model to build preview links/iframe `src`, where an unvalidated id becomes a path.
**Fix:** Keep the design, but note the boundary in the docstring ("`id` is display data here; re-check `FOLDER_RE` before using it as a path") or have the Phase 40 renderer validate at the point of use.

### IN-03: PROMOTION.md's count-pin list is incomplete

**File:** `planned.test.mjs:380,415` (referenced by `PROMOTION.md:70-72`)
**Issue:** Step 10 names "the literal planned count `16` and `REQUIRED_IDS`", but the same file also pins the order sequence (`[1..16]`) and the 17-item merged shelf length; after a promotion those fail with bare assertion messages the doc never mentions.
**Fix:** List every pinned literal (16, the order array, 17) or replace the literals with `REQUIRED_IDS.length`-derived values so one pin drives them all.

### IN-04: The doc pin is presence-only and cannot catch WR-01/WR-02

**File:** `scripts/lib/promotion.test.mjs:44-65`
**Issue:** The test asserts `promotionDoc.includes(token)` for each token; it passes even though step 4 is unexecutable (WR-01) and `<id>_ui` is wrong (WR-02), because neither defect removes a token.
**Fix:** Pin the exact command strings from the checklist (`--folder <id>`, not `<id>_ui`) and assert the step order (drain before the post-drain `validate --strict`), e.g. by matching numbered sections.

### IN-05: The real-tree disjointness check is duplicated across suites

**File:** `scripts/lib/planned.test.mjs:399-410` and `scripts/lib/promotion.test.mjs:91-105`
**Issue:** Both tests assert the same thing (no planned id is a manifest folder or an existing `_ui` folder on disk) plus the same seed-once merge assertion; a future change to the invariant must be edited in two places.
**Fix:** Keep it in one suite (promotion.test.mjs is the workflow home) and drop the copy.

### IN-06: The drain test has no empty-list guard

**File:** `scripts/lib/promotion.test.mjs:107-118`
**Issue:** `drained.planned.splice(0, 1)[0]` assumes at least one row; once the shelf is fully drained the test dies with `Cannot read properties of undefined (reading 'id')` instead of explaining that the pin needs updating.
**Fix:** `assert.ok(shipped.planned.length > 0, 'planned shelf is empty - update the count pins');` before the splice.

### IN-07: The new human CLI line is untested

**File:** `scripts/catalog.mjs:84`
**Issue:** The `planned themes ${...} checked` line added to `printHuman` is only exercised indirectly through `validate --json` tests, which never print it.
**Fix:** Add one CLI test without `--json` asserting the line appears with the expected count (or drop the line if the JSON summary is the only supported surface).
