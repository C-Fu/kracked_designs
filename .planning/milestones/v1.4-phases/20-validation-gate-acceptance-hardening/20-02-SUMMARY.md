---
phase: 20-validation-gate-acceptance-hardening
plan: 02
subsystem: testing
tags: [byte-regression, determinism, sha256-baseline, bom, successor-pins]

# Dependency graph
requires:
  - phase: 20-validation-gate-acceptance-hardening
    provides: 20-01 validate gate (the four THEME codes and themesChecked)
  - phase: 18-theme-preview-page-ui-kit
    provides: theme-preview.html as the 26th artifact
provides:
  - fixtures/v13-artifact-baseline.json - 24 committed SHA-256 hashes + the index exception hunk
  - byte-baseline.test.mjs - successor pins, byte regression, index exception, full-set determinism
  - BOM normalisation at the loadThemes boundary, pinned with CRLF
affects: [20-03 acceptance verdict]

# Actuals (#2632)
actuals:
  tokens: 3200
  tasks: 3
  commits: 3

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "A committed hash fixture, written only under KD_RECORD_BASELINE, is the durable byte-regression proof"
    - "Hash readFile bytes directly - never git hash-object, whose clean filter normalises line endings"

key-files:
  created:
    - scripts/lib/fixtures/v13-artifact-baseline.json
    - scripts/lib/byte-baseline.test.mjs
  modified:
    - scripts/lib/themes.mjs
    - scripts/lib/themes.test.mjs

key-decisions:
  - "The index.html exception is exactly one exact hunk, removed once and re-hashed; the recorded baseline equals the v1.3 git blob 1c47e3836d6f4bdcb622bb18866de764f76a8cd4f6bc08fd12bd82b644e5ed7c (independently re-verified from git cat-file at execution time)."
  - "loadThemes strips exactly one leading U+FEFF (the markdown.mjs convention); interior BOMs still fail the token grammars."
  - "The write-path double generate stays in artifacts.test.mjs; the new suite pins the pure-render half (double render + fully reversed key order)."

patterns-established:
  - "Pinned-count succession: 26 artifacts / 24 HTML pages replace 25 / 23, never delete the old assertion."

requirements-completed: [THEME-10]

# Coverage metadata (#1602)
coverage:
  - id: D1
    description: "BOM + CRLF themes.json loads and renders identically to LF; interior BOM still rejected"
    requirement: THEME-10
    verification:
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#determinism: LF, CRLF and BOM+CRLF themes.json load and render identically"
        status: pass
  - id: D2
    description: "Committed SHA-256 baseline of the 24 pre-existing artifacts with the index.html exception hunk"
    requirement: THEME-10
    verification:
      - kind: integration
        ref: "scripts/lib/byte-baseline.test.mjs#the 24 pre-existing artifacts are byte-identical to the v1.3 baseline; #index.html differs only by the hero hunk"
        status: pass
  - id: D3
    description: "Successor pins 26 artifacts / 24 HTML pages, theme-preview the only new artifact"
    requirement: THEME-10
    verification:
      - kind: unit
        ref: "scripts/lib/byte-baseline.test.mjs#successor pins: 26 artifacts, 24 HTML pages, theme-preview is the only new artifact"
        status: pass
  - id: D4
    description: "Full-set determinism: double render, fully shuffled key order, LF-only output"
    requirement: THEME-10
    verification:
      - kind: unit
        ref: "scripts/lib/byte-baseline.test.mjs#determinism: double render, shuffled key order and LF-only output"
        status: pass

# Metrics
duration: 12min
completed: 2026-12-08
status: complete
---

# Phase 20 Plan 02: Determinism & Byte Baseline Summary

**A committed SHA-256 fixture proves all 24 pre-existing artifacts are still the v1.3 bytes (index.html differs only by its one hero line, reconstructed back to the verified baseline hash), successor pins hold at 26 artifacts / 24 pages, and the full 26-artifact set renders identically twice and under fully reversed themes.json key order with LF-only output.**

## Performance

- **Duration:** ~12 min
- **Started:** 2026-12-08T03:28:00Z (approximate)
- **Completed:** 2026-12-08T03:40:27Z
- **Tasks:** 3
- **Files modified:** 4

## Accomplishments

- `loadThemes` now strips exactly one leading U+FEFF; the extended determinism test asserts LF, CRLF and BOM+CRLF load deep-equal and render byte-identical CSS, while an interior U+FEFF still fails the hex grammar.
- `scripts/lib/fixtures/v13-artifact-baseline.json` records 24 SHA-256 hashes (catalogue.json, components.json, components.html + 21 variants.html), the exact index.html exception hunk with its v1.3 baseline hash, `sourceCommit: a837cda`, provenance and the refresh command.
- `byte-baseline.test.mjs` asserts the baseline byte-for-byte (and rendered == committed), reconstructs index.html to the baseline hash, pins 26/24 with theme-preview as the only new artifact, and proves double-render / shuffled-key / no-CR determinism.
- The recorder is gated on `KD_RECORD_BASELINE=1`; a normal run leaves the fixture untouched (verified by mtime).

## Task Commits

Each task was committed atomically:

1. **Task 1: BOM normalisation at the loader boundary, pinned with CRLF** - `8d16549` (feat)
2. **Task 2: The committed v1.3 byte baseline and its acceptance test** - `f45f569` (test)
3. **Task 3: Full-set determinism and the final gate** - `342299b` (test)

_Note: the plan metadata (this SUMMARY) is committed separately._

## Files Created/Modified

- `scripts/lib/themes.mjs` - one-line leading-BOM strip in `loadThemes`
- `scripts/lib/themes.test.mjs` - the LF/CRLF/BOM+CRLF identity pin + interior-BOM rejection
- `scripts/lib/fixtures/v13-artifact-baseline.json` - the committed byte baseline
- `scripts/lib/byte-baseline.test.mjs` - guarded recorder, successor pins, byte regression, index exception, determinism

## Decisions Made

- Bytes are hashed with `readFile` + `node:crypto`, never `git hash-object` (the clean filter would hide line-ending drift).
- `context()` memoises the real artifact set and also exposes the corpus pieces the determinism test rebuilds with.
- The fixture's index baseline was cross-checked at execution time against `git cat-file blob 3dc745e^:index.html` (both `1c47e3…ed7c`) and all 24 baseline paths were confirmed unchanged since `a837cda`.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Byte regression and determinism evidence exists for the acceptance verdict; suite at 362 (360 pass, 2 skips: host symlink + guarded recorder).
- Ready for 20-03 (browser UAT matrix, filmstrip, five-criterion verdict).

## Self-Check: PASSED

- fixture.artifacts has exactly 24 entries (3 root + 21 variants)
- fixture.indexHtml.baselineSha256 is `1c47e383…e5ed7c`, matching the git blob
- fixture.newArtifacts is exactly `['theme-preview.html']`
- A normal run writes nothing (fixture mtime unchanged)
- The successor test asserts 26 artifacts and 24 HTML pages
- `node --test` exits 0 with 362 tests (>= 348 baseline); `generate --check` is 26/26

---
*Phase: 20-validation-gate-acceptance-hardening*
*Completed: 2026-12-08*
