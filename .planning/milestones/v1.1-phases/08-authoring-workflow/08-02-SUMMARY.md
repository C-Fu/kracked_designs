---
phase: 08-authoring-workflow
plan: 02
subsystem: authoring-cli
tags: [add, scaffold, DOCS-02, refusal-matrix, WORK-10, WORK-11]
requires:
  - phase: 08-authoring-workflow
    provides: Tracer add/scaffold/DOCS-02 implementation and happy-path suite (08-01)
  - phase: 07-component-index
    provides: parseReadmeComponents zero-candidate tolerance and corruption-only COMPONENT checks
provides:
  - "Full D-01..D-15 refusal/edge matrix pinned as executable fixtures with frozen exit codes and byte-unchanged proofs"
  - "Dry-run/--json parity, DOCS-02 count semantics, Phase 7 zero-candidate tolerance, and filled-skeleton house-contract locks"
  - "Final phase gate evidence: 151 tests green (1 visible symlink skip), validate --strict 0/0, generate --check 25 up to date, real-repo hashes unchanged"
affects: [milestone-v1.1-closeout]
tech-stack:
  added: []
  patterns:
    - mkdtemp temp-tree CLI fixtures via execFile with byte-equality assertions on mockups.json after every refusal
    - Twin-tree dry/real parity comparison stripping only dryRun/written/forced keys
key-files:
  created: []
  modified:
    - scripts/lib/authoring.test.mjs
    - scripts/lib/authoring.mjs
    - scripts/catalog.mjs
key-decisions:
  - "Symlink scan exclusion is pinned by a visible test skip on this host (EPERM on symlink creation, probe-verified; a junction probe confirmed linked Dirents are not files) rather than a fake pass, exactly as the plan permits"
  - "Three code-review warnings from the Plan 01 implementation were fixed minimally in this plan (scaffold title validation, empty label/variant refusal, scan folder guard) with a pinning test"
requirements-completed: []
duration: same-session
completed: 2026-12-07
coverage:
  - id: D1
    description: "Every frozen refusal pinned with exit code, flag naming, mockups.json byte-equality and zero temp leftovers: provenance/prompt usages, variant-mode theme-flag refusals, --default conflict, theme --page/--default/missing title+palette, palette hex/count/case-sensitive-duplicate rules, density/status/order/folder values, seed boundaries, ambiguous-default and variant-index-label derivations, duplicates, unknown flag"
    verification:
      - kind: tests
        ref: "node --test scripts/lib/authoring.test.mjs — plan02 usage/values/derivations/duplicates groups (8 tests) pass; each refusal asserts Buffer byte-equality of mockups.json before/after and zero .mockups.json.tmp-* entries"
        status: pass
    human_judgment: false
  - id: D2
    description: "Cross-phase contracts pinned: dry-run/--json parity for add-theme/add-variant/scaffold incl. human dry-run forms and force+dry-run writes nothing; DOCS-02 fires once per README with exact count (seeds/missing/filled silent); scaffold parses to zero CMP candidates through the real Phase 7 parser and indexes as CMP-less coverage; filled skeletons (both provenances) pass all house checks while prompt/marker mismatches surface DOCS-01 errors; scan edges (name/marker/dotfile exclusion, INDEX.md derivation, append-only variant references)"
    verification:
      - kind: tests
        ref: "plan02 parity/DOCS-02/tolerance/house-contract/scan-edge groups (9 tests) pass; 1 symlink test skips visibly on this host (EPERM probe recorded in 08-REVIEW.md)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Final phase gate: nine-file suite, strict/check gates, zero-marker corpus grep, five SHA-256 hashes reproduced, diff scope limited to the four phase files"
    verification:
      - kind: tests
        ref: "node --test <nine files> — 151 tests, 150 pass, 1 skipped (symlink), 0 fail (123 baseline + 28 authoring tests)"
        status: pass
      - kind: tests
        ref: "node scripts/catalog.mjs validate --strict exit 0 (0 errors, 0 warnings); generate --check exit 0 naming 25 artifacts up to date; Select-String TODO(author): over *_ui/README.md = NO_MATCHES"
        status: pass
      - kind: tests
        ref: "Get-FileHash identical to Plan 01 Step 0: mockups.json BFF6691A...14A6D9, catalogue.json E5C1B24B...85B13, index.html 7235F917...0BA, components.json 21C10581...7CBB66, components.html 683EAB7D...E976FB; git diff 34d08b8..HEAD lists only the four code/test files plus planning artifacts"
        status: pass
    human_judgment: false
---

# Phase 8 Plan 02: Authoring Refusal Matrix and Final Gate Summary

**The full D-01..D-15 refusal/edge matrix is now executable evidence — every frozen exit code with byte-unchanged proofs, dry-run/JSON parity, DOCS-02 count semantics, Phase 7 zero-candidate tolerance, and the filled-skeleton house contract — and the final gate proves the real repo byte-untouched at 151 tests green**

## Performance

- **Started:** 2026-12-07
- **Completed:** 2026-12-07
- **Tasks:** 3 (refusal matrix, parity/tolerance/house fixtures, final gate)
- **Files modified:** `scripts/lib/authoring.test.mjs` (by plan) plus `scripts/lib/authoring.mjs` and `scripts/catalog.mjs` (code-review fixes, below)

## Accomplishments

- **Task 1 — refusal matrix (8 tests):** provenance both/neither, prompt both/neither/empty/multi-line/marker-carrying, unreadable prompt-file (exit 1); variant mode refusing prompt, prompt-file, both provenance flags, and every theme-level flag (title/subtitle/tags/density/palette/order/status) plus missing `--page` and `--default`-with-existing-default naming `index.html`; theme mode refusing `--page`/`--default` and missing `--title`/`--palette`; palette bad hex, 7-hex count, exact-duplicate refusal with case-sensitive `#AABBCC`/`#aabbcc` distinctness pinned as a success and comma+repeatable combinability; density/status/order (`0`, `1.5`, `abc`) and folder (`Bad-Name_ui`, `foo__bar_ui`, `../escape_ui`, missing on disk) refusals; derivation boundaries (refs-only without seed exit 2, seed success with `pages: []`, seed-with-pages exit 2, seed-with-zero-references exit 1, two-pages-no-index naming both, single-non-index-page default derivation, variant `index.html` requiring `--label`); duplicate page exit 1, lib-level duplicate folder `ValidationError`, lib-level empty palette `UsageError`; unknown flag exit 2. Every refusal asserts mockups.json Buffer byte-equality and zero temp leftovers.
- **Task 2 — contracts (9 tests + 1 review test):** twin-tree dry/real parity for add-theme (incl. human dry-run JSON), add-variant, and scaffold (incl. human dry-run skeleton print and `--force --dry-run` writing nothing); DOCS-02 exactly once per affected README with the exact split-count in the message, silent for seeds/filled/missing; `parseReadmeComponents` on both provenance skeletons deep-equal `{entries: [], candidateCount: 0, failures: []}`, zero COMPONENT findings via `collectFindings`, and `buildComponentIndex` coverage `demo_ui.readmeEntries === 0` with no demo component records; filled skeletons pass with zero errors for both provenances while one-word prompt drift surfaces exactly one `DOCS-01-prompt-mismatch` and marker/provenance drift exactly one `DOCS-01-prompt-mislabeled`; scan edges (`variants.html` excluded by name without the marker, carrier excluded by marker, dotfile excluded, `references/INDEX.md` derived first in code-unit order); variant references append-only (`b.jpg` author order preserved, `a.jpg` appended, never re-sorted).
- **Task 3 — final gate (recorded in D3 above):** nine-file suite 151 tests / 150 pass / 1 skipped / 0 fail; `validate --strict` exit 0 (0 errors, 0 warnings); zero-marker grep over `*_ui/README.md` empty; `generate --check` exit 0 (25 up to date); all five Plan 01 Step-0 SHA-256 hashes reproduced; diff from baseline `34d08b8` limited to `scripts/lib/authoring.mjs`, `scripts/lib/authoring.test.mjs`, `scripts/catalog.mjs`, `scripts/lib/validate.mjs` plus planning artifacts. Criterion-4 evidence is the Plan 01 dogfood test (still green in the suite) plus this plan's filled-skeleton house-contract group.

## Files Created/Modified

- `scripts/lib/authoring.test.mjs` — Plan 02 expansion: refusal matrix, parity, DOCS-02 semantics, tolerance, house contract, scan edges, review-fix pins (28 tests total in file).
- `scripts/lib/authoring.mjs` — Review fixes only: non-empty label/variant validation, `FOLDER_RE` guard in `scanThemeFolder`.
- `scripts/catalog.mjs` — Review fix only: scaffold `--title` non-empty/single-line validation.

## Decisions Made

- The symlink scan-edge assertion skips visibly on this host: a probe script confirmed `EPERM` on file-symlink creation (no developer-mode privilege) while a junction probe confirmed linked Dirents report `isFile() === false`, which is the exact predicate the scan filters on. Per the plan, the test skips with a visible reason instead of fake-passing.

## Deviations from Plan

### Auto-fixed Issues

**[Rule 1 - Bug] Three code-review warnings in the Plan 01 implementation**
- **Found during:** Task 2 close-out (inline code-review gate, `08-REVIEW.md`)
- **Issue:** (1) `scaffold` accepted an empty/multi-line `--title` (RESEARCH A1 freezes non-empty single-line); (2) builders accepted empty `--label`/`--variant` overrides (flags freeze: non-empty if passed); (3) exported `scanThemeFolder` trusted the caller's folder string (traversal safety held only at CLI/builders).
- **Fix:** Scaffold title validation in `catalog.mjs`; `assertNonEmptySingleLine` for label/variant in both builders; `FOLDER_RE` guard at the top of `scanThemeFolder`. All three pinned by the `plan02 code-review fixes` test. No other Plan 01 behaviour changed; the full authoring suite and final gate re-ran green after the fixes.
- **Files modified:** `scripts/catalog.mjs`, `scripts/lib/authoring.mjs`, `scripts/lib/authoring.test.mjs`
- **Verification:** `node --test scripts/lib/authoring.test.mjs` 27 pass / 1 visible skip / 0 fail after fixes; final nine-file gate 150 pass / 1 skip / 0 fail.
- **Committed in:** `4b3a0dc`

---

**Total deviations:** 1 auto-fixed group (3 review warnings, below Rule 4 threshold — hardening within the frozen contracts, no flag/exit/shape change)
**Impact on plan:** Adds refusals the freezes already mandated; no frozen behaviour altered. `components.mjs` and every pre-existing test file remain byte-unmodified.

## Issues Encountered

- Symlink creation is `EPERM` on this host, so the symlinked-`.html` scan assertion skips visibly (1 test). Probe evidence and the junction `Dirent` check are recorded in `08-REVIEW.md`; the `Dirent.isFile()` exclusion mechanism itself is covered by the tracer scan test's structure and the review probe.
- No other issues. No implementation defect was exposed by the refusal matrix itself — every Task 1/2 fixture passed against the Plan 01 implementation once written to the frozen contracts, apart from the three review-gate hardening items above.

## User Setup Required

None.

## Next Phase Readiness

- Phase 8 is the final v1.1 phase: both plans executed, code review recorded (`08-REVIEW.md`: 0 critical, 0 warnings remaining, 4 info notes), final gate green with the real repo byte-untouched.
- Outstanding: WORK-10 / WORK-11 traceability is marked complete by the main session's transition (execution ran with `--no-transition`); no phase-complete, milestone audit/complete, or cleanup was run here, per instructions.

---
*Phase: 08-authoring-workflow*
*Completed: 2026-12-07*

## Self-Check: PASSED
