---
phase: 46-v2-3-acceptance
fixed_at: 2026-12-11T10:06:59Z
review_path: .planning/phases/46-v2-3-acceptance/46-REVIEW.md
iteration: 1
findings_in_scope: 5
fixed: 3
skipped: 2
status: partial
---

# Phase 46: Code Review Fix Report

**Fixed at:** 2026-12-11T10:06:59Z
**Source review:** .planning/phases/46-v2-3-acceptance/46-REVIEW.md
**Iteration:** 1

**Summary:**
- Findings in scope: 5 (3 fixed, 2 deliberately deferred)
- Fixed: 3
- Skipped: 2

No generated artifact was regenerated or re-recorded. `KD_RECORD_BASELINE` was not run; the committed byte baseline is untouched and the byte-baseline test stays green as recorded.

## Fixed Issues

### WR-02: the recorder pins on-disk bytes before proving they equal the renderer

**Files modified:** `scripts/lib/byte-baseline.test.mjs`
**Commit:** a5c38f0
**Applied fix:** The recorder now filters the record set first and asserts it is exactly 42 paths before writing anything. For each artifact it renders from the manifest, reads the committed file, asserts `rendered === committed` (failing with "regenerate before recording"), and only then pins `sha256(rendered)`. A stale working tree can no longer clobber the fixture before the mismatch is noticed.

### IN-01: stale count-bearing test titles survive the count-free sweep

**Files modified:** `scripts/lib/render.test.mjs`, `scripts/lib/theme-preview.test.mjs`
**Commit:** 182b785
**Applied fix:** Replaced "23 manifest-ordered templates" with the count-free "manifest-ordered templates" and "21 options, 21 theme blocks" with "one option and one theme block per live theme", matching the assertions that derive from the live manifest (40 templates, 38 theme entries). No assertion was changed.

### IN-02: the byte-identical test can throw a TypeError instead of a clean assertion

**Files modified:** `scripts/lib/byte-baseline.test.mjs`
**Commit:** 3e71f14
**Applied fix:** The `find` result is stored, guarded with `assert.ok(artifact, `${path} is an expected artifact`)`, and only then rendered. A stray fixture path now names the path instead of crashing with "Cannot read properties of undefined" when the test runs alone.

## Skipped Issues

### WR-01: README provenance counts contradict mockups.json (22 verbatim / 16 reconstructed vs the real 5 / 33)

**File:** `README.md:227-230`
**Reason:** deferred by decision — the root README is baked into index.html, and the v2.3 baseline was recorded exactly once. Correcting the sentence now would move recorded index.html bytes after the single record. It belongs to the milestone audit / a future milestone. README.md was not touched and nothing was regenerated.
**Original issue:** The provenance sentence claims 22 verbatim / 16 reconstructed prompts while `mockups.json` records 5 verbatim and 33 reconstructed (all 17 promoted themes were authored with `--reconstructed`).

### WR-03: browser Back onto a foreign-hash entry leaves the viewer open (pre-existing, not introduced by 78e33fa)

**File:** `scripts/lib/render.mjs:601-604`
**Reason:** deferred by decision — pre-existing behaviour, not introduced by v2.3, and a render.mjs fix would move recorded artifacts and require a second record. Goes to the backlog.
**Original issue:** `route()` only reconciles the viewer for an empty hash, `#`, or a `data-closing` marker; Back onto a plain fragment entry (`#grid`, `#upcoming`) leaves the viewer open with a URL that no longer represents the UI.

## Verification

Run inside an isolated worktree at the fix head:

- `node scripts/catalog.mjs validate --strict` → 0 errors, 0 warnings (38 entries, 42 pages, 38 folders)
- `node scripts/catalog.mjs generate --check` → 44/44 artifacts up to date
- `node --test "scripts/lib/**/*.test.mjs"` → 683 tests, 681 pass, 0 fail, 2 skips

---

_Fixed: 2026-12-11T10:06:59Z_
_Fixer: OpenCode (gsd-code-fixer)_
_Iteration: 1_
