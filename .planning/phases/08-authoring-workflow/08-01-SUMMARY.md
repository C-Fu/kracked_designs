---
phase: 08-authoring-workflow
plan: 01
subsystem: authoring-cli
tags: [add, scaffold, DOCS-02, WORK-10, WORK-11]
requires:
  - phase: 05-artifact-registry-public-catalogue-data
    provides: Artifact registry and generate flow a newly added theme flows through
  - phase: 06-per-theme-variant-pages
    provides: Generated variants.html listing that the disk scan must exclude
  - phase: 07-component-index
    provides: CMP parser tolerance for zero-candidate scaffold READMEs
provides:
  - "node scripts/catalog.mjs add (new theme + variant page) with disk-derived entries, validate-before-write atomic mockups.json updates, --dry-run/--json, frozen exit codes 0/1/2"
  - "node scripts/catalog.mjs scaffold rendering the dominant house README skeleton with TODO(author): holes and no-clobber refusal"
  - "DOCS-02-scaffold-marker warn finding in validate (plain exit 0, --strict exit 1) with the frozen corpus staying green"
affects: [phase-08-authoring-workflow]
tech-stack:
  added: []
  patterns:
    - Pure builders + one disk scan + one atomic writer in scripts/lib/authoring.mjs; thin typed-error dispatch in scripts/catalog.mjs
    - Validate-before-write + unique temp-in-root + rename for mockups.json (JSON.stringify 2-space + LF round-trip)
key-files:
  created:
    - scripts/lib/authoring.mjs
    - scripts/lib/authoring.test.mjs
  modified:
    - scripts/catalog.mjs
    - scripts/lib/validate.mjs
key-decisions:
  - "Disk scan excludes variants.html by name and any GENERATED_MARK carrier in the first 2048 chars; references are recursive POSIX paths, code-unit sorted; variant mode preserves existing references order and appends only newly discovered paths"
  - "Typed UsageError (exit 2) / ValidationError (exit 1) classes map the frozen exit-code table at the CLI boundary; loadManifest failures in add surface as exit 1 without a stack trace"
requirements-completed: []
duration: same-session
completed: 2026-12-07
coverage:
  - id: D1
    description: "Tracer end to end: disk scan -> entry/page builders -> atomic mockups.json write, scaffold skeleton, DOCS-02 warn/strict split, and the filled theme picked up by generate (catalogue.json, variants.html, components artifacts) with generate --check green in a temp tree"
    verification:
      - kind: tests
        ref: "node --test scripts/lib/authoring.test.mjs — 9 pass (scan exclusions, builder key order/shape, scaffold zero-CMP, atomic write, CLI add theme+variant, dry-run/json parity, DOCS-02 split, criterion-4 dogfood, idempotency)"
        status: pass
      - kind: tests
        ref: "Dogfood test: scaffold -> add -> plain validate exit 0 with exactly one DOCS-02 warn -> validate --strict exit 1 -> fill TODO lines -> validate --strict exit 0 (0 errors/0 warnings) -> generate creates demo_ui/variants.html and demo_ui coverage in catalogue.json/components.json -> generate --check exit 0"
        status: pass
    human_judgment: false
  - id: D2
    description: "Real repo byte-untouched: all five Step-0 SHA-256 hashes reproduced after the full gate and git scope limited to the four plan files"
    verification:
      - kind: tests
        ref: "Get-FileHash before edits and after gate identical: mockups.json BFF6691A...14A6D9, catalogue.json E5C1B24B...85B13, index.html 7235F917...0BA (full values in body)"
        status: pass
      - kind: tests
        ref: "git status --porcelain after execution listed only M scripts/catalog.mjs, M scripts/lib/validate.mjs, ?? scripts/lib/authoring.mjs, ?? scripts/lib/authoring.test.mjs"
        status: pass
    human_judgment: false
  - id: D3
    description: "Existing commands behavior-unchanged on the frozen corpus: validate --strict 0 errors/0 warnings (DOCS-02 silent, zero TODO(author): in corpus) and generate --check names 25 artifacts up to date; nine-file suite green at 132 tests (123 baseline + 9 tracer)"
    verification:
      - kind: tests
        ref: "node --test <nine files> — 132 pass, 0 fail"
        status: pass
      - kind: tests
        ref: "node scripts/catalog.mjs validate --strict exit 0 (0/0); node scripts/catalog.mjs generate --check exit 0 (25 up to date); node scripts/catalog.mjs help contains both 'add --folder' and 'scaffold --folder'"
        status: pass
    human_judgment: false
---

# Phase 8 Plan 01: Authoring Workflow Tracer Summary

**`add`/`scaffold` now write honest sources end to end — disk-derived `mockups.json` entries via validate-before-write atomic rename, a house-format README skeleton whose `TODO(author):` holes fail `--strict` until filled, and a temp-tree dogfood proving the filled theme flows through `generate` — with the real repo byte-untouched**

## Performance

- **Started:** 2026-12-07
- **Completed:** 2026-12-07
- **Tasks:** 4 (DOCS-02 + FOLDER_RE export, authoring core, CLI dispatch, tracer suite + dogfood)
- **Files modified:** 4 (2 created, 2 modified)

## Accomplishments

- `scripts/lib/validate.mjs`: exports `FOLDER_RE` (identical regex) and emits exactly one warn-level `DOCS-02-scaffold-marker` per non-seed README containing `TODO(author):`, with the occurrence count in the message; no summary field or other code changed. Plain `validate` exits 0 with the warning; `--strict` exits 1 through the existing CLI semantics.
- `scripts/lib/authoring.mjs` (new, nine frozen exports): `UsageError`/`ValidationError` carrying exit codes 2/1; `parseListValues` (comma-split, trim, drop empties); `resolvePromptInput` (exactly-one source, BOM strip, trailing CR/LF trim, empty/multi-line/marker refusals, unreadable file = ValidationError); `scanThemeFolder` (top-level `.html` excluding dotfiles, `variants.html`, and any first-2048-char `GENERATED_MARK` carrier; recursive POSIX references, code-unit sorted); `buildThemeEntry` (corpus key order, `id == folder`, order `max+1`, status derivation incl. seed rules, default-page derivation, 1–6 `#RRGGBB` palette with case-sensitive duplicate refusal, merged-manifest shape validation before return); `applyVariantAdd` (one disk-verified page, `--default` refused when a default exists, seed first-page promotion, append-only references, default-first/code-unit page order); `renderScaffold` (dominant house template, exact `> "<prompt>"` line, reconstructed marker iff requested via the imported constant, TODO holes only in the components section with zero CMP candidates, scan-derived Reference/Files listings); `writeManifestAtomic` (unique `.mockups.json.tmp-<pid>-<hex>` in the root + rename, temp removed on failure).
- `scripts/catalog.mjs`: `add`/`scaffold` branches with the full frozen option set (single strict `parseArgs` block), typed exit mapping (`error: <message>`, no stack for typed errors), theme/variant mode selection by manifest folder presence, variant-mode refusal of prompt/provenance/theme-level flags, scaffold no-clobber refusal (exit 1 naming the path, `--force` whole-file replace, `--dry-run` never writes), `--json`/`--dry-run` result shapes identical apart from `dryRun`/`written` (plus `forced` for scaffold), and USAGE/header prose naming both commands. Neither subcommand invokes `generate`, git, or any subprocess.
- `scripts/lib/authoring.test.mjs` (new): 9 tracer tests including the criterion-4 dogfood in a temp tree (scaffold → add → plain validate warn-only → `--strict` exit 1 → filled → `--strict` exit 0 → `generate` → `generate --check` exit 0) and idempotency refusals with byte-unchanged proofs.

## Pre-change hashes (Step 0) and after-gate reproduction

| File | SHA-256 (identical before and after) |
|---|---|
| `mockups.json` | `BFF6691A3D70727C5F95AF3E5992F7CF522C4A0B4006B620BF4FDEFA4B14A6D9` |
| `catalogue.json` | `E5C1B24B6885512CB2974A789CFFACD98B22C61F8807B43A0026A52A69885B13` |
| `index.html` | `7235F91757BEDE45B379499151F7FD1357CCC48E0B1DC178DCFACAB094AB70BA` |
| `components.json` | `21C105815C35862B85BAA79EF5F0F3C3A8C2A06F694488E2CC2C773E427CBB66` |
| `components.html` | `683EAB7DDF0AFE27DE2D197807651D57656FF0A34E452907AA3C4A0095E976FB` |

## Files Created/Modified

- `scripts/lib/authoring.mjs` — New authoring core (scan, builders, renderer, atomic writer).
- `scripts/lib/authoring.test.mjs` — New tracer suite (9 tests).
- `scripts/catalog.mjs` — `add`/`scaffold` dispatch, options, USAGE/header prose.
- `scripts/lib/validate.mjs` — `FOLDER_RE` export + `DOCS-02-scaffold-marker` warn finding.

## Decisions Made

- CLI checks `FOLDER_RE` before scanning (both subcommands) in addition to the builders' checks, so a traversal-shaped `--folder` is refused before any disk read outside the theme folder; `scaffold` has no builder in its path, so the CLI check is its enforcement point (see Deviations).
- `resolvePromptInput` accepts an absolute `--prompt-file` path as-is and joins relative paths to the root, so prompt files outside the repo root (the plan's own tracer fixture form) work.

## Deviations from Plan

### Auto-fixed Issues

**[Rule 1 - Bug] Second identical theme `add` routes to variant mode (exit 2), not theme duplicate (exit 1)**
- **Found during:** Task 4 (tracer idempotency test)
- **Issue:** Plan 01 Task 4 step 9 phrases the re-run as "second add (theme mode, same folder) → exit 1", but mode selection is by manifest presence (D-01/D-06 freeze, and Plan 02 Task 1 group 7 explicitly recognises the routing): after the first `add`, the folder is in the manifest, so the identical command is variant mode and its theme-level flags are refused as usage errors.
- **Fix:** Implemented the frozen mode routing (variant refusal, exit 2, manifest byte-unchanged) and asserted the lib-level duplicate separately via `buildThemeEntry` throwing `ValidationError` (exit 1) against a manifest already containing the folder. No behaviour invented beyond the freeze.
- **Files modified:** `scripts/lib/authoring.test.mjs` (assertion shape only)
- **Verification:** Tracer suite 9 pass; manifest bytes unchanged after the refused re-run.
- **Committed in:** `59cb5da`

**[Rule 1 - Bug] CLI-level FOLDER_RE guard before scan**
- **Found during:** Task 3 (dispatch wiring)
- **Issue:** Plan 01 Task 3 places the `FOLDER_RE` check in the builders, but both flows scan the folder before building, and `scaffold` never calls a builder — a traversal-shaped `--folder` would be scanned (and, for scaffold, could write) before any refusal.
- **Fix:** `catalog.mjs` refuses a non-`FOLDER_RE` `--folder` up front in both branches (exit 2); builders keep their own checks as defence in depth.
- **Files modified:** `scripts/catalog.mjs`
- **Verification:** Help/validate/generate gates exit 0; refusal matrix in Plan 02 pins the exit codes.
- **Committed in:** `9279b28`

---

**Total deviations:** 2 auto-fixed (both Rule 1 clarifications of frozen behaviour, no contract change)
**Impact on plan:** None on the frozen contracts — scan/build/write semantics, exit table, and JSON shapes match RESEARCH; the real repo stayed byte-identical.

## Issues Encountered

None beyond the deviations above. The full gate ran clean on the first pass: nine-file suite 132 pass / 0 fail, `validate --strict` 0 errors / 0 warnings, `generate --check` 25 up to date, all five hashes reproduced, diff scoped to the four plan files.

## User Setup Required

None.

## Next Phase Readiness

- Ready for 08-02 (Wave 2): the refusal/edge matrix, dry-run/JSON parity depth, DOCS-02 count semantics, Phase 7 zero-candidate tolerance fixtures, filled-skeleton house-contract locks, and scan edges, then the final phase gate.
- Outstanding: WORK-10 / WORK-11 stay open until 08-02 completes (shared requirement IDs across both plans).

---
*Phase: 08-authoring-workflow*
*Completed: 2026-12-07*

## Self-Check: PASSED
