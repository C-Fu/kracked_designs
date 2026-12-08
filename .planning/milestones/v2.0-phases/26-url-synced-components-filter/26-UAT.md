---
status: complete
phase: 26-url-synced-components-filter
source: [26-VERIFICATION.md]
started: 2026-12-08T12:41:00Z
updated: 2026-12-08T12:53:00Z
---

## Current Test

[testing complete]

## Tests

### 1. Drawer overflow at 320px and 200% zoom
expected: No horizontal page scroll; tables and pre scroll locally inside the drawer.
result: [pass]
measured: |
  Chromium via Playwright MCP against http://127.0.0.1:8931 (throwaway static server over the repo root), 2026-12-08.
  Viewports: 320x800 (320px) and 640x400 (= 1280x800 at 200% zoom, its CSS-pixel layout equivalent).
  All numbers are clientWidth/scrollWidth pairs.
  - components.html drawer, executive_briefing_ui README (widest embedded table line, 337 chars):
    320px: documentElement 320/320 (no page h-scroll), reader-body 305/305, tables 273/273, 273/345, 273/307 (overflow-x auto).
    200%: documentElement 640/640, reader-body 625/625, tables 593/593 x3.
  - components.html drawer, shoes_ui README (longest embedded line, 695 chars):
    320px: documentElement 320/320, reader-body 305/305, tables 273/661, 273/274, 273/347.
    200%: documentElement 640/640, reader-body 625/625, tables 593/661, 593/593, 593/593.
  - index.html drawer, root README (widest table line 343, longest code line 285; root is embedded only on index.html, components.html has 0 <pre>):
    320px: documentElement 320/320, reader-body 305/305, tables 273/273, 273/350, 273/290; 5 pre all overflow-x auto, e.g. 271/602 and 271/2226.
    200%: documentElement 640/640, reader-body 625/625; pre 591/602, 591/2226, 591/640, 591/591, 591/591.

### 2. Drawer truncation/wrapping at 320px
expected: Title ellipsis with full text in the DOM, badge ellipsis with title, prose and code wrap.
result: [pass]
measured: |
  At 320x800:
  - executive_briefing_ui: title clientWidth 172 < scrollWidth 566, text-overflow ellipsis, full 77-char title in the DOM (equals the drawer h1); badge 58 < 155, ellipsis, title="executive_briefing_ui".
  - shoes_ui: title 187 < 364, ellipsis, full title in the DOM (equals the drawer h1); badge 43 < 69, ellipsis, title="shoes_ui".
  - Prose/code: 0 elements outside table/pre exceed the drawer content box (left 16, right 304) in either README; reader-body scrollWidth == clientWidth; all 50 inline <code> spans in shoes_ui have normal white-space and wrap (none nowrap/pre).

### 3. Row 11 coexistence note (advisory)
expected: After a filter change with the drawer open, Close may land on the previous reader entry and reopen once; a second Close returns to the filtered view. Decide whether that is acceptable.
result: [accepted]
note: Accepted by the orchestrator as documented inherent behaviour of entry-per-change plus back-on-dismiss; not a defect.

## Summary

total: 3
passed: 2
accepted: 1
issues: 0
pending: 0
skipped: 0
blocked: 0
