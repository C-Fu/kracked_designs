---
phase: 39-planned-data-contract-drift-guards
verified: 2026-12-10T00:00:00Z
status: passed
score: 7/7 must-haves verified
overrides_applied: 0
re_verification: false
human_verification: []
---

# Phase 39: Planned Data Contract & Drift Guards Verification Report

**Phase Goal:** The Upcoming shelf has one validated data source and one merged model every surface can trust, with drain-integrity guards wired into the existing gate before any theme is promoted.
**Verified:** 2026-12-10
**Status:** passed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| #   | Truth | Status | Evidence |
| --- | ----- | ------ | -------- |
| 1 | A root `planned-themes.json` lists all 16 planned concepts with id, title, subtitle, density, tags, palette and order; a corrupt entry fails by named error code instead of crashing or being silently skipped | ✓ VERIFIED | File read: 16 rows, union of row keys is exactly `id,title,subtitle,density,tags,palette,order`, no `status`. Spot-check: corrupt row → `PLAN-01-invalid-data`, duplicate id → `PLAN-03-duplicate-id`, bad id → `PLAN-04-id-convention`, duplicate order/bad hex/bad density → `PLAN-01-invalid-data`, all as `PlannedError`. Pinned by `planned.test.mjs`. |
| 2 | The merged shelf model returns one ordered list of the 16 planned entries plus the manifest seed, with `abstract_brutalist_ui` appearing exactly once, and each item's status (`Planned` / `Seeded` / `Building`) is derived from the manifest, never stored in the planned file | ✓ VERIFIED | Spot-check on the real tree: `plannedEntries` → 17 items, exactly one `abstract_brutalist_ui` with status `Seeded`, all others `Planned`, sorted strictly by order. `planned.mjs` derives status from the manifest entry (`seed`→Seeded, `draft`→Building, planned-only→Planned); the planned file has no status field and the shape validator rejects any extra key including a stored `status`. |
| 3 | `validate --strict` fails by name on every drain-integrity violation (planned id already live, planned id already on disk, duplicate id, id outside the `_ui` convention, invalid hex palette, unknown density, duplicate order) and passes on the real tree | ✓ VERIFIED | `node scripts/catalog.mjs validate --strict` → exit 0, 0 errors, 0 warnings, "planned themes 16 checked". Codes exercised directly: PLAN-01 (hex/density/order/row), PLAN-02 (live `gundam_ui`), PLAN-03 (dup id), PLAN-04 (`System7_ui`), PLAN-05 (seed `abstract_brutalist_ui`). On-disk-but-unlisted case is covered by the pre-existing `CHK-03-unlisted-folder` (validate.mjs:145), documented in the guard matrix; on-disk-with-manifest-entry is PLAN-02/05. |
| 4 | A half-promotion cannot pass: keeping a planned row after the manifest entry fails `PLAN-02-live-overlap`, a row for a seed fails `PLAN-05-seed-overlap`, and a missing theme token set fails `THEME-02` | ✓ VERIFIED | PLAN-02/PLAN-05 proven by direct invocation and by `promotion.test.mjs` ("a half-promotion cannot pass"). `THEME-02-theme-set-mismatch` exists in validate.mjs:527-534 (pre-existing theme gate, untouched). |
| 5 | The promotion workflow (mockup + README + manifest entry + themes entry + planned drain + validate + generate) is documented and checked | ✓ VERIFIED | `PROMOTION.md` (133 lines) documents the one-commit rule, planned→live checklist with commands, seed→live variant-mode path, guard matrix, pinned seed policy and the never list. `promotion.test.mjs` pins every step token and every PLAN code (incl. `variant mode` / `--page`). |
| 6 | Nothing generated changes: the full gate stays byte-inert (26/26 artifacts up to date, `catalogue.json` and `components.json` byte-identical) | ✓ VERIFIED | `node scripts/catalog.mjs generate --check` → all 26 artifacts up to date, exit 0. `git diff --exit-code -- catalogue.json components.json index.html components.html theme-preview.html` → exit 0 (no output). `git diff --name-only f8e17ed 72a8a4d` (whole phase) shows only source/doc/test files — no generated artifact touched. |
| 7 | The planned id is the future folder name: every id matches the one folder grammar, and no id is a manifest folder or an existing `_ui` folder | ✓ VERIFIED | `FOLDER_RE` is owned by `manifest.mjs` and consumed by `planned.mjs`; `validatePlannedFile` on the real tree returns true; `promotion.test.mjs` asserts every planned id is absent from the real manifest folders and from on-disk `_ui` folders. |

**Score:** 7/7 truths verified

### Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| `planned-themes.json` | The 16 planned concepts (SHELF-01) | ✓ VERIFIED | 296 lines, 16 rows in build order, 7 exact fields, LF-only, no BOM, no status; validated by `loadPlanned` + `validatePlannedFile` on the real tree. |
| `scripts/lib/planned.mjs` | Pure planned contract: constants, `PlannedError`, `loadPlanned`, `plannedEntries`, `validatePlannedFile` (SHELF-01, SHELF-02) | ✓ VERIFIED | 282 lines. Exports `PLANNED_FILE`, `PLANNED_SCHEMA_VERSION`, `PLANNED_FILE_KEYS`, `PLANNED_ROW_KEYS`, `SHELF_STATUSES`, `PLANNED_CODES`, `PlannedError`, `validatePlannedShape`, `loadPlanned`, `validatePlannedFile`, `plannedEntries`. Imports only node builtins + `manifest.mjs` — no cycle back to validate/themes. Real logic, not a stub. |
| `scripts/lib/planned.test.mjs` | Contract unit matrix and real-tree acceptance | ✓ VERIFIED | 442 lines, 32 `node:test` cases including the real-tree pins (16 rows, `REQUIRED_IDS`, no status, BOM/CRLF checks, 17-item merge with seed once, PLAN-02 parity with `liveThemeFolders`). |
| `PROMOTION.md` | Promotion checklist, seed path, guard matrix and drain-last rule (SHELF-05) | ✓ VERIFIED | Contains `PLAN-02-live-overlap` and the full guard matrix; pinned by test. |
| `scripts/lib/promotion.test.mjs` | Doc contract pin, half-promotion matrix and real-tree disjointness | ✓ VERIFIED | 4 tests: doc pin (all tokens + all PLAN codes), half-promotion PLAN-02/05, real-tree disjointness with seed exactly once, drain proof (remove one row → still validates, merge drops exactly that item). |
| `scripts/lib/validate.mjs` | `checkPlanned` pass beside `checkThemes` plus a plannedThemes summary counter | ✓ VERIFIED | `checkPlanned` at line 600 (absent file skipped; any load/drift failure → one named PLAN finding, never a throw), `plannedThemes` in the summary (line 672) and its call after `checkThemes` (line 699). `FOLDER_RE` imported from manifest.mjs and re-exported (line 23) with no local duplicate. |
| `scripts/lib/manifest.mjs` | Shared grammar exports | ✓ VERIFIED | `DENSITIES`, `ID_RE`, `HEX_RE`, `FOLDER_RE` all exported (lines 16–25). |
| `scripts/catalog.mjs` | CLI planned counter line | ✓ VERIFIED | Line 84: `planned themes     ${summary.plannedThemes} checked` in `printHuman`. |
| `scripts/lib/validate.test.mjs` | Seven integration tests for the planned pass | ✓ VERIFIED | Lines 681–765: absent file, malformed JSON (one PLAN-01, never throw), valid row counted, kept row → PLAN-02, seed row → PLAN-05, CLI `--json` counter, real tree with a derived row count. |

### Key Link Verification

| From | To | Via | Status | Details |
| ---- | -- | --- | ------ | ------- |
| `scripts/lib/planned.mjs` | `scripts/lib/manifest.mjs` | shared grammars — no duplicated literals | ✓ WIRED | Line 17 imports `{ DENSITIES, FOLDER_RE, HEX_RE }`; no local regex redefinition in planned.mjs. |
| `scripts/lib/planned.test.mjs` | `planned-themes.json` | `loadPlanned(root)` on the real tree | ✓ WIRED | Real-tree tests call `loadPlanned(root)` and validate against the shipped `mockups.json`. |
| `scripts/lib/validate.mjs` | `scripts/lib/planned.mjs` | `loadPlanned` + `validatePlannedFile` inside `checkPlanned` | ✓ WIRED | Import at line 19; both called inside `checkPlanned` (604–605). No back-import from planned.mjs. |
| `PROMOTION.md` | `scripts/lib/planned.mjs` | every guard code documented and pinned by `promotion.test.mjs` | ✓ WIRED | All five PLAN codes appear in PROMOTION.md and are asserted present by the doc-pin test. |
| `scripts/lib/promotion.test.mjs` | `planned-themes.json` / `mockups.json` | real-tree disjointness + drain proof | ✓ WIRED | Reads both real files; asserts disjointness and exactly-one seed. |

### Data-Flow Trace (Level 4)

Not applicable: this phase ships no UI components or dynamic-data rendering. Its "data flow" is `planned-themes.json` → `planned.mjs` → `validate`/tests, which is exercised end to end by the behavioral spot-checks below.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| Real-tree validation gate | `node scripts/catalog.mjs validate --strict` | 0 errors, 0 warnings; "planned themes 16 checked" | ✓ PASS |
| Byte-inert generation gate | `node scripts/catalog.mjs generate --check` | All 26 artifacts up to date | ✓ PASS |
| Full test suite | `node --test "scripts/lib/**/*.test.mjs"` | 653 tests, 651 pass, 0 fail, 2 skipped (pre-existing, unrelated: baseline-recording skip) | ✓ PASS |
| Named failure matrix | inline `node -e` invoking `planned.mjs` | PLAN-01 (corrupt row / dup order / bad hex / bad density), PLAN-02 (live), PLAN-03 (dup id), PLAN-04 (bad id), PLAN-05 (seed) all fire as `PlannedError` | ✓ PASS |
| Merged shelf model | inline `node -e` on the real tree | 17 items, seed exactly once (`Seeded`), statuses derived, strictly ordered, real file validates | ✓ PASS |
| Generated artifacts unchanged | `git diff --exit-code -- catalogue.json components.json index.html components.html theme-preview.html` | Exit 0, no output | ✓ PASS |

Note: the phase context quoted `node scripts/generate.mjs --check`; no such file exists in this repo — generate is a subcommand (`node scripts/catalog.mjs generate --check`), which was run and passes.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ----------- | ----------- | ------ | -------- |
| SHELF-01 | 39-01 | Root `planned-themes.json` (schemaVersion 1) with the 16 concepts and the 7 fields, validated by a pure module with named failures | ✓ SATISFIED | File verified field-by-field; `planned.mjs` shape/drift validation; named PLAN codes spot-checked. |
| SHELF-02 | 39-01 | One merged shelf model (planned ∪ manifest seeds, ordered, seed never duplicated), status derived from the manifest, never stored | ✓ SATISFIED | `plannedEntries` → 17 items, seed once, status derived; no status field in the data or schema. |
| SHELF-05 | 39-02 | `validate --strict` drain integrity + documented and checked promotion workflow | ✓ SATISFIED | `checkPlanned` wired into `validate --strict`; PROMOTION.md pinned by `promotion.test.mjs`; real tree passes. |

No orphaned requirements: REQUIREMENTS.md maps SHELF-01/02/05 to Phase 39 and all three are claimed by the plans (39-01: SHELF-01/02, 39-02: SHELF-05).

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| ---- | ---- | ------- | -------- | ------ |
| `PROMOTION.md` | 29 | `TODO(author):` mentioned | ℹ️ Info | Documentation instructing authors to fill scaffold holes (`DOCS-02-scaffold-marker`); not a code stub. |

No TODO/FIXME/placeholder, empty-return or hardcoded-empty-data stubs in `planned.mjs`, the test files or `planned-themes.json`.

### Human Verification Required

None. This is a pure infrastructure phase; every deliverable is exercised programmatically (data contract, merged model, gate wiring, promotion doc pin) and the byte-inert constraint is checked by `generate --check` plus a git diff.

### Gaps Summary

No gaps. All five roadmap success criteria are met in the codebase: the 16-row planned contract validates with named failures, the merged model yields 17 ordered items with the seed exactly once and derived statuses, the PLAN-01..05 guards are wired into `validate --strict` (real tree 0 errors / 0 warnings), the promotion workflow is documented and test-pinned, and the full gate remains byte-inert (26/26 artifacts up to date; no generated artifact changed in any Phase 39 commit). The only failure in the original context was a path mistake in the orchestrator's constraint text (`scripts/generate.mjs` does not exist); the real generate subcommand passes.

---

_Verified: 2026-12-10_
_Verifier: OpenCode (gsd-verifier)_
