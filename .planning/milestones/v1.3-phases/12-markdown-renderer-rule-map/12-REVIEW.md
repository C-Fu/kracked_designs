---
phase: 12-markdown-renderer-rule-map
reviewed: 2026-12-07T06:03:13Z
depth: standard
files_reviewed: 6
files_reviewed_list:
  - scripts/lib/html.mjs
  - scripts/lib/html.test.mjs
  - scripts/lib/render.mjs
  - scripts/lib/markdown.mjs
  - scripts/lib/markdown.test.mjs
  - scripts/lib/markdown-corpus.test.mjs
findings:
  critical: 0
  warning: 0
  info: 5
  total: 5
status: issues_found
---

# Phase 12: Code Review Report

**Reviewed:** 2026-12-07T06:03:13Z
**Depth:** standard
**Files Reviewed:** 6
**Status:** issues_found

## Summary

Adversarial review of the Phase 12 source changes: the `esc()` extraction into the leaf `html.mjs`, its re-export from `render.mjs`, the house-subset markdown renderer, and the token rule map with its two test suites. No Critical or Warning findings: escaping is single-boundary, link destinations are scheme-allowlisted and always `esc()`-ed, table-cell tint values are regex-validated, and every rule runs on tokens before serialization. Five Info items below are latent edge cases outside the declared house subset or future-proofing notes; none affect the committed corpus, which all 23 files render cleanly (see `markdown-corpus.test.mjs`).

## Info

### IN-01: Heading trailing-# strip does not require a preceding space

**File:** `scripts/lib/markdown.mjs:143`
**Issue:** `HEADING_RE` ends with `\s*#*\s*$`, so `## C#` renders heading text `C` - CommonMark only treats a trailing `#` run as a closing sequence when a space precedes it. No committed heading ends with `#` (checked), so the corpus is unaffected.
**Fix:** `const HEADING_RE = /^(#{1,6})\s+(.*?)(?:\s+#+)?\s*$/;`

### IN-02: Indented fences/headings inside a list item are flattened into item text

**File:** `scripts/lib/markdown.mjs:273-276`
**Issue:** `parseList` treats any indented line as a continuation of the previous item, so a fenced block or heading indented under a list item becomes inline-scanned text rather than its own block. Outside the declared house subset (D-02 only promises nested lists), and the corpus has zero indented fences (checked).
**Fix:** Before appending, test `FENCE_RE`/`matchHeading` on the de-indented line and push the line into a child block list instead of `lastItem.text`.

### IN-03: Hex tint ignores text inside image alt

**File:** `scripts/lib/markdown.mjs:731-740`
**Issue:** `tokensText` returns `''` for image tokens (they carry `alt`, not `children`), so a `#RRGGBB` that appears only in an image alt would not tint a table cell. The chip itself is also correctly absent (alt is never inline-parsed), so this is a tint-only inconsistency.
**Fix:** Add `if (token.type === 'image') return token.alt || '';` before the children branch.

### IN-04: Cell tint attribute is interpolated, not routed through esc()

**File:** `scripts/lib/markdown.mjs:821-824`
**Issue:** `style="--cell-color:${hex[0]}"` is written directly. `hex[0]` is constrained to `/#[0-9a-fA-F]{6}\b/` so it cannot carry a quote or `<`, but the module's stated rule is that every attribute value is escaped at serialization; this site relies on regex-shape instead.
**Fix:** `style="--cell-color:${esc(hex[0])}"` (byte-identical output, same trust path as rule attrs).

### IN-05: Shared rule regexes would misbehave if one were authored with /g

**File:** `scripts/lib/markdown.mjs:655`
**Issue:** `rule.pattern.exec(slice)` reuses module-level regex objects. All five current patterns are non-global (so `lastIndex` is ignored), but a future rule written with `/g` would carry `lastIndex` across calls and silently skip matches.
**Fix:** Reset `rule.pattern.lastIndex = 0` before `exec`, or document "patterns must not be global" beside the RULE_MAP contract.

---

_Reviewed: 2026-12-07T06:03:13Z_
_Reviewer: OpenCode (gsd-code-reviewer role, inline fallback)_
_Depth: standard_
