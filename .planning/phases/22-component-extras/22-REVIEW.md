---
phase: 22-component-extras
reviewed: 2026-12-08T03:05:00Z
depth: standard
files_reviewed: 6
files_reviewed_list:
  - llms.txt
  - scripts/lib/validate.mjs
  - scripts/lib/validate.test.mjs
  - scripts/lib/themes.mjs
  - scripts/lib/theme-preview.mjs
  - scripts/lib/theme-preview.test.mjs
findings:
  critical: 0
  warning: 1
  info: 4
  total: 5
  necessity: 0
status: issues_found
---

# Phase 22: Code Review Report

**Reviewed:** 2026-12-08T03:05:00Z
**Depth:** standard
**Files Reviewed:** 6
**Status:** issues_found

## Summary

Reviewed the phase-22 source changes: the authored `llms.txt`, the `CHK-09-llms-link` check in `validate.mjs` (+ its rule table), the exported `round2`, the Contrast matrix renderer and the `updateBadges` body script (+ its invariants). `theme-preview.html` is generated output and was reviewed as a diff against the composer instead of as source. One WARNING was found and fixed (commit `49f9459`); the INFO items are recorded below and left open. No Critical finding: path handling funnels through `normalisePath`, every rendered value passes `esc()`, and the browser script performs no contrast math and no markup injection.

## Warnings

### WR-01: updateBadges aborted the remaining rows when a row lacked baked data

**File:** `scripts/lib/theme-preview.mjs:547-560`
**Issue:** `row.getAttribute("data-ratios").split(",")` threw a TypeError on a row without the attribute, which aborts the whole loop so every later row keeps stale text; and `Number(row.getAttribute("data-threshold"))` turned a missing threshold into `0`, so the row would render PASS for any ratio. The UI-SPEC error-state contract says malformed data leaves the server-rendered text untouched and the row never blanks.
**Fix:** Read both attributes first and `continue` when either is absent, then judge against the captured threshold. Pinned by two new assertions in `theme-preview.test.mjs` (a row without baked data and a row without a threshold both keep their server text).
**Resolved in:** `49f9459` (fix(22-02): keep badge rows intact when baked data is missing)

## Info

### IN-01: checkLlmsLinks does not guard a non-file llms.txt

**File:** `scripts/lib/validate.mjs:594-597`
**Issue:** `pathExists` accepts any stat, so a directory named `llms.txt` would make `readFile` reject and fail `collectFindings` instead of producing a finding. The same shape already exists in `checkReadmeLinks` (`:229`), and a directory named like the file is a malformed repo, not URL input.
**Fix:** Optional: require `(await stat(p)).isFile()` in the guard. Left open to keep parity with the existing checks.

### IN-02: the bare Pages prefix is counted but not resolved

**File:** `scripts/lib/validate.mjs:602-604`
**Issue:** `checked++` runs before the empty-remainder skip, so `https://c-fu.github.io/kracked_designs/` alone increments `llmsLinksChecked` while being skipped for resolution. This matches the plan's "targets examined" wording but is not pinned by a test.
**Fix:** Optional: add a test asserting the bare prefix is counted and clean, or move the increment after the skip if "checked" should mean "resolved".

### IN-03: llms.txt line-ending/format contract is enforced by convention only

**File:** `llms.txt`
**Issue:** The plan requires UTF-8, LF, one trailing newline and no BOM. CHK-06 covers the encoding on the real tree, but no test pins line endings or the trailing newline; `.gitattributes` has no `*.txt` rule, so a Windows checkout may materialise CRLF even though the committed blob is LF (verified: 16 LF, 0 CR, no BOM).
**Fix:** Optional: add `*.txt text eol=lf` to `.gitattributes` and a content-format assertion.

### IN-04: an empty baked ratio would render as ":1"

**File:** `scripts/lib/theme-preview.mjs:570-575`
**Issue:** A malformed segment `themeKey:` yields `chosen = ""`, so the ratio span becomes `:1` instead of falling back to the default segment. Only reachable from hand-mangled markup; no shipped data can produce it.
**Fix:** Optional: treat an empty ratio as absent (`if (ratio === "") continue;`).

---

_Reviewed: 2026-12-08T03:05:00Z_
_Reviewer: SubQ Savant (gsd-code-reviewer role, inline)_
_Depth: standard_
