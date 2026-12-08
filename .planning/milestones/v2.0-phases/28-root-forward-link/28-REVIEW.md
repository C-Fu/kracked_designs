---
phase: 28-root-forward-link
reviewed: 2026-12-08T05:20:38Z
depth: standard
files_reviewed: 6
files_reviewed_list:
  - README.md
  - index.html
  - scripts/lib/byte-baseline.test.mjs
  - scripts/lib/fixtures/artifact-baseline.json
  - scripts/lib/render.mjs
  - scripts/lib/render.test.mjs
findings:
  critical: 0
  warning: 0
  info: 2
  total: 2
  necessity: 0
status: issues_found
---

# Phase 28: Code Review Report

**Reviewed:** 2026-12-08T05:20:38Z
**Depth:** standard
**Files Reviewed:** 6
**Status:** issues_found (2 informational notes, no critical or warning findings)

## Summary

Reviewed the six files Phase 28 changed: the generator template and its six CSS rules, the root README line, the regenerated `index.html`, the five new contract tests, the byte-baseline source note and the re-pinned fixture.

The change is a static markup addition with no input, script, storage or network surface. Both new anchors are same-origin relative links; there is no `target`/`rel`/`download`, no `data-readme`, and no leading slash. The CSS follows the root house style (single-line rules, existing custom properties, no media query, focus never removed). The tests are deterministic, self-contained and fail on the mutations they claim to pin (pointer removed, moved, or placed in noscript; CSS drift; anchor count drift; README link loss). The fixture diff was reviewed: only `sourceCommit`, `recordedFrom` and `indexHtml.baselineSha256` changed; every `artifacts.*` hash is byte-identical.

## Critical Issues

None.

## Warnings

None.

## Info

### IN-01: The raw-file anchor predicate counts 5, the planned contract said 3

**File:** `index.html:665` (baked root README template) / `scripts/lib/render.mjs:135-139`
**Issue:** the frozen measurement predicate (anchor href references components) yields 5 on the raw served bytes, not the 3 recorded in 28-UI-SPEC, because the root README is baked into the reader template store as rendered HTML: two of the five anchors are hidden inside `<template>`. The live DOM has exactly 3. This is a research assumption error (A1), not a defect in the reviewed code - the template store is pre-existing reader design and the visible contract (one in-content pointer, hero nav intact) is met.
**Resolution:** recorded as a segmented measurement (raw 5 / DOM 3) in `28-01-SUMMARY.md` and the verification report; no source change is possible or needed.

### IN-02: Re-recording rewrites `recordedFrom` from the test source and drops fixture-only history

**File:** `scripts/lib/fixtures/artifact-baseline.json:4`
**Issue:** the previous fixture carried a Phase 26 provenance sentence that never existed in `scripts/lib/byte-baseline.test.mjs`; running the documented recorder regenerated the field from source and that sentence was lost. The source is authoritative and the history remains in git (`ec31c51`), so nothing is corrupted - but a future re-pin will keep discarding any fixture-only note.
**Resolution:** informational; if the provenance matters, the sentence should be added to the test source, not the fixture.

## Structural Findings (fallow)

Not run - the fallow structural pre-pass is not enabled in this project.
