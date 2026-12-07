---
phase: 13-reader-drawer-component
reviewed: 2026-12-07T06:33:49Z
depth: standard
files_reviewed: 2
files_reviewed_list:
  - scripts/lib/reader.mjs
  - scripts/lib/reader.test.mjs
findings:
  critical: 0
  warning: 1
  info: 5
  total: 6
status: issues_found
---

# Phase 13: Code Review Report

**Reviewed:** 2026-12-07T06:33:49Z
**Depth:** standard
**Files Reviewed:** 2
**Status:** issues_found

## Summary

Adversarial review of the Phase 13 reader library and its test suite: the scoped drawer CSS, the dialog shell, the ordered template store, the one-script composer, the reader core IIFE (stack, lock, focus, states, backdrop) and the route glue. Content has exactly one path into the document (`template.content.cloneNode(true)` + `replaceChildren`), state copy is built with `createElement`/`textContent`, every attribute passes through `esc()`, hrefs are scheme-checked, the template map has a null prototype, and no history write exists in either script. One Warning (a UI-SPEC type-role mismatch) was fixed in `ccf9314`; the five Info items are latent edges or documented trust boundaries, not defects in this phase's output.

## Critical Issues

None.

## Warnings

### WR-01: Table header cells used the label size instead of the UI-SPEC heading role

**File:** `scripts/lib/reader.mjs` (`READER_CSS`, `.reader-body th`)
**Issue:** The approved UI-SPEC assigns table header cells the Heading role (16px/600), but the first implementation gave `th` the 14px label size (only the weight was raised). It still stayed inside the 4-size/2-weight scale, so no test caught it.
**Fix:** `.reader-body th{font-size:16px;font-weight:600}` (body cells stay 14px/400). Fixed in `ccf9314`; reader suite re-run green (25/25).

## Info

### IN-01: `safeHref` admits protocol-relative and fragment-only targets in the raw-link slot

**File:** `scripts/lib/reader.mjs` (`safeHref`)
**Issue:** Only a non-http(s) *scheme* is rejected; `//host/path` and `#fragment` survive. Neither can execute script, so this is a navigation-precision edge, not a vulnerability.
**Fix:** If a stricter policy is ever wanted, require a relative path that does not start with `//` and reject pure fragments for the raw link.

### IN-02: `inlineScript` neutralises `</script` but not the `<!--` script-data state

**File:** `scripts/lib/reader.mjs` (`inlineScript`)
**Issue:** Per the HTML script-data parsing rules, an unmatched `<!--` puts the tokenizer into the escaped state, where a later `<script>` can change how `</script>` is recognised. No current part contains `<!--`, so the composed scripts are safe today.
**Fix:** Also rewrite `<!--` (e.g. to `<\!--`) if a future script part may ever contain it, or document the restriction beside the helper.

### IN-03: Cancel routing no-ops if the dialog is open with an empty stack

**File:** `scripts/lib/reader.mjs` (`READER_CORE_JS`, cancel listener)
**Issue:** The listener always `preventDefault()`s the native cancel, then closes only `topSurface()`. If the dialog were ever opened outside `openReader` (devtools, a future caller), Esc would appear dead.
**Fix:** Fall back to `closeSurface()` when the stack is empty. Unreachable through the module's own open path today.

### IN-04: The panel keeps its transition after close

**File:** `scripts/lib/reader.mjs` (`READER_CSS`, motion block)
**Issue:** `transition:transform` stays on `.reader-panel`; the close is visually immediate only because the UA hides a closed dialog. If a future change ever kept the dialog displayed while closing, an exit animation would appear that the contract says must not exist.
**Fix:** None needed now; keep the "no exit animation" note beside any future `[open]` styling change.

### IN-05: CMP pill text inherits its context size

**File:** `scripts/lib/reader.mjs` (`READER_CSS`)
**Issue:** `MARKDOWN_CSS` is interpolated verbatim by contract and carries no `font-size` for `.md-cmp`, so a CMP pill inherits 16px in prose and 14px in code. The UI-SPEC lists CMP pill text under the 12px Caption role.
**Fix:** If the caption role must be exact, add a scoped `.reader-body .md-cmp{font-size:12px}` in a later phase; it would be a new rule beyond this plan's task list.

---

_Reviewed: 2026-12-07T06:33:49Z_
_Reviewer: OpenCode (gsd-code-reviewer role, inline fallback)_
_Depth: standard_
