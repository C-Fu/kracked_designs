---
status: testing
phase: 26-url-synced-components-filter
source: [26-VERIFICATION.md]
started: 2026-12-08T12:41:00Z
updated: 2026-12-08T12:41:00Z
---

## Current Test

number: 1
name: Drawer overflow at 320px and 200% zoom
expected: |
  With the widest corpus table and the longest code line open in the drawer, the
  page never scrolls horizontally; tables and pre scroll inside the drawer.
awaiting: user response

## Tests

### 1. Drawer overflow at 320px and 200% zoom
expected: No horizontal page scroll; tables and pre scroll locally inside the drawer.
result: [pending]

### 2. Drawer truncation/wrapping at 320px
expected: Title ellipsis with full text in the DOM, badge ellipsis with title, prose and code wrap.
result: [pending]

### 3. Row 11 coexistence note (advisory)
expected: After a filter change with the drawer open, Close may land on the previous reader entry and reopen once; a second Close returns to the filtered view. Decide whether that is acceptable.
result: [pending]

## Summary

total: 3
passed: 0
issues: 0
pending: 3
skipped: 0
blocked: 0

## Gaps
