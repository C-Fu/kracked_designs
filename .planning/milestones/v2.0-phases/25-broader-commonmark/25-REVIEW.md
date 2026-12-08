---
phase: 25-broader-commonmark
reviewed: 2026-12-08T12:40:52Z
depth: standard
files_reviewed: 4
files_reviewed_list:
  - scripts/lib/markdown.mjs
  - scripts/lib/markdown.test.mjs
  - scripts/lib/markdown-corpus.test.mjs
  - scripts/lib/reader.test.mjs
findings:
  critical: 0
  warning: 0
  info: 5
  total: 5
  necessity: 0
status: issues_found
---

# Phase 25: Code Review Report

**Reviewed:** 2026-12-08T12:40:52Z
**Depth:** standard
**Files Reviewed:** 4
**Status:** issues_found

## Summary

The phase extends `markdown.mjs` with a delimiter-run emphasis stack, reference definitions resolved through the existing link policy, and html-block grouping serialized only through `esc()`. Reviewed adversarially: no raw-HTML path reaches the output (the html-block serializer is the only new output path and it escapes once), no attribute is ever emitted from a definition title, `_` is untouched, fences keep precedence, and the rule map never sees html-block content. No correctness or security defects found; the five info notes below are documented edge behaviours, all proven harmless on the corpus by the zero-delta artifact comparison.

## Info

### IN-01: Flanking context is lost at recursive scan boundaries

**File:** `scripts/lib/markdown.mjs:564`
**Issue:** `classifyStarRun` reads `src[i - 1]`/`src[i + run]` from the string being scanned. Link labels recurse via `scanInline(label, ctx)`, so at a label edge the neighbour is `undefined` (whitespace) instead of the character outside the label. This can only change how an emphasis run inside a link label is classified (CommonMark would see the outer context); it cannot produce unsafe output, and the 23-README corpus has zero nested spans (zero artifact delta proven).
**Fix:** Pass boundary characters into `scanInline` if exact CommonMark parity inside link labels is ever needed.

### IN-02: A quoted string after a definition colon is treated as a destination

**File:** `scripts/lib/markdown.mjs:176`
**Issue:** `[r]: "Title"` records `"Title"` as the destination because the non-angle branch accepts any non-space run. CommonMark would treat the quoted text as a title with a missing destination and not a definition. Titles are still never serialized, and the destination always passes `sanitizeHref`, so this is a resolution nuance, not a risk.
**Fix:** Reject a non-angle destination that is exactly a complete title when no destination precedes it.

### IN-03: A blockquote with no content no longer renders an empty element

**File:** `scripts/lib/markdown.mjs:502`
**Issue:** Blockquote children are now parsed eagerly and the block is skipped when the child list is empty, so a quote of only blank lines renders nothing where it previously rendered `<blockquote></blockquote>`. This is the intended behaviour for a quote that contains only definitions (D-02), and no corpus file changes bytes.
**Fix:** None required; documented as intentional.

### IN-04: Delimiter pairing is quadratic in the worst case

**File:** `scripts/lib/markdown.mjs:575`
**Issue:** Each closer searches backwards for a matching opener, so a pathological all-star line is O(n²). The threat model rates DoS low (README-sized input, bounded corpus), and this is a performance note, not a correctness issue.
**Fix:** Track an opener floor per (char, canOpen) bucket if input ever grows unbounded.

### IN-05: The second reference label is lenient about nested brackets

**File:** `scripts/lib/markdown.mjs:782`
**Issue:** The second label stops at the first `]` and does not reject an unescaped `[` inside it (`[a][b[c]` yields label `b[c`). CommonMark forbids brackets in the second label. The result is at worst a lookup miss rendered as literal text.
**Fix:** Return null when an unescaped `[` appears in the second label.

---

_Reviewed: 2026-12-08T12:40:52Z_
_Reviewer: OpenCode (gsd-code-reviewer contract)_
_Depth: standard_
