---
phase: 28-root-forward-link
verified: 2026-12-08T05:24:23Z
status: passed
score: 13/13 must-haves verified
covered_files:
  - README.md
  - index.html
  - scripts/lib/render.mjs
  - scripts/lib/render.test.mjs
  - scripts/lib/byte-baseline.test.mjs
  - scripts/lib/fixtures/artifact-baseline.json
  - .planning/phases/28-root-forward-link/28-01-PLAN.md
  - .planning/phases/28-root-forward-link/28-01-SUMMARY.md
behavior_unverified: 0
overrides_applied: 0
---

# Phase 28: Root Forward Link Verification Report

**Phase Goal:** A visitor starting at the root has an unmistakable forward path to `components.html` (and `components.json`), closing the v1.1 UI-review coexistence warning with measured evidence.
**Verified:** 2026-12-08T05:24:23Z
**Status:** passed
**Re-verification:** No - initial verification

> **Fingerprint note:** `covered_digest` is omitted because the installed `gsd-opencode` build does not register the `verification` command family (`verification.fingerprint` / `verification.status` both fail with `Unknown command: verification`), so the digest cannot be computed by the sanctioned verb and was not hand-written. `covered_files` is the root-relative covered set.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | D-01: exactly one forward-note paragraph after `</main>` and before the seed note, holding the primary `components.html` link (text + aria-hidden arrow) and the `Machine-readable:` prefix + `components.json` link; hero nav unchanged | ✓ VERIFIED | `render.test.mjs` placement + exact-markup tests pass; index.html:601-608 shows `</main>` → forward note → seed note; the hero nav pin still passes |
| 2 | D-02: root README contains the exact index line after the Live catalogue line and before `---` | ✓ VERIFIED | README.md:15; `render.test.mjs` README-drift test asserts the exact line and exactly two components targets |
| 3 | Roadmap SC1 / JS-off: static server-rendered pointer outside noscript and every script; served index.html carries 3 anchors whose href contains components (baseline 1) | ✓ VERIFIED | live DOM anchors = [components.html, components.html, components.json] (3); raw bytes = 5 (see Measurement note); markup is static, no script references `forward` |
| 4 | D-03: coexistence warning re-measured with the frozen predicate and recorded resolved with before/after counts (index 1→3, README 0→2; v1.1 measured 0) | ✓ VERIFIED | 28-01-SUMMARY.md § D-03 Measurement carries the full table and marks the warning resolved |
| 5 | D-04: after `generate`, `generate --check` green and only index.html differs among artifacts; README.md is the only other content file | ✓ VERIFIED | `generate --check` exit 0 (26 up to date); `git status` shows only the plan's six files |
| 6 | UI-SPEC styling lock: the six exact rules after the seed-note rule; no media query, background, border box, shadow or icon; `:focus-visible` keeps a 2px accent-2 outline | ✓ VERIFIED | `render.test.mjs` CSS-lock test; computed styles in a real browser: display flex, flex-wrap wrap, 16px/600 primary |
| 7 | UI consideration loading (explicit): no async load; no skeleton/spinner/progressive reveal | ✓ VERIFIED | Both anchors are static template strings; no script, fetch or placeholder touches them |
| 8 | UI consideration error (explicit): no load/submit can fail; broken destination is the browser's own 404 | ✓ VERIFIED | Plain `<a href>` navigations to committed same-origin files; no error UI added |
| 9 | UI consideration long-text (explicit): fixed short copy; wraps at word boundaries; no truncation | ✓ VERIFIED | No `white-space:nowrap`, no width, no ellipsis rule in the six CSS lines; `flex-wrap:wrap` |
| 10 | UI consideration overflow, README line (explicit): plain markdown paragraph; GitHub wraps it | ✓ VERIFIED | README.md:15 is one plain paragraph line |
| 11 | UI consideration long-text, README line (explicit): fixed short sentence; markdown wraps; no truncation | ✓ VERIFIED | Same line; no HTML width control in markdown |
| 12 | Overflow backstop: at 320 px the note stacks and the page has no horizontal scroll | ✓ VERIFIED | Browser at 320 px: `scrollWidth` 305 ≤ 320, note height > 40 px (stacked), both links visible |
| 13 | No mockup HTML, mockups.json, catalogue.json, components.json, components.html, theme-preview.html or variants.html changes | ✓ VERIFIED | Phase diff touches only the six planned files; the other 25 artifacts are byte-identical under `generate --check` |

**Score:** 13/13 truths verified (0 present, behavior-unverified)

### Roadmap Success Criteria

| # | Criterion | Status | Evidence |
|---|-----------|--------|----------|
| 1 | Root page, JS off: `components.html` reachable through a visible in-content link (anchors > 0 in served HTML) | ✓ MET | 2 new static in-content anchors; 3 components anchors in the live DOM |
| 2 | Root README links `components.html` and `components.json` | ✓ MET | README.md:15, 2 markdown targets |
| 3 | Coexistence warning re-verified against the live page and recorded resolved with before/after counts | ✓ MET | Playwright against the served page + raw parse; table in SUMMARY |
| 4 | `index.html` regenerated deliberately; `generate --check` green; every other artifact byte-identical | ✓ MET | 26 artifacts up to date; only index.html changed |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `scripts/lib/render.mjs` | forward-note markup + six CSS rules in `renderCatalogue` | ✓ VERIFIED | contains `forward-note`; one template insertion |
| `README.md` | one machine-readable index line | ✓ VERIFIED | contains `components.json` |
| `index.html` | regenerated root page with the pointer and baked README line | ✓ VERIFIED | contains `forward-note` |
| `scripts/lib/render.test.mjs` | placement/markup/CSS/anchor/README pins | ✓ VERIFIED | 5 new tests, 27 total in file, all pass |
| `scripts/lib/byte-baseline.test.mjs` | recordedFrom names the Phase 28 re-pin | ✓ VERIFIED | contains `KD_RECORD_BASELINE`; recorder ran |
| `scripts/lib/fixtures/artifact-baseline.json` | re-pinned index baseline + sourceCommit; other hashes unchanged | ✓ VERIFIED | contains `indexHtml`; reviewed diff limited to 3 fields |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `scripts/lib/render.mjs` | `index.html` | `catalog.mjs generate` | ✓ WIRED | `generate --check` green |
| `README.md` | `index.html` | README baked into the reader template | ✓ WIRED | index.html:665 carries the rendered line |
| `scripts/lib/render.test.mjs` | `scripts/lib/render.mjs` | imports `renderCatalogue` | ✓ WIRED | 27/27 tests pass |
| `scripts/lib/byte-baseline.test.mjs` | `index.html` | `INDEX_HUNK` reconstruction | ✓ WIRED | hero hunk occurs once; baseline reconstructs |

### Behavioral & Measurement Evidence

- **Browser (served page, 320 px, headless Chromium via Playwright):** `.forward-note` visible, both links visible, `display:flex`, `flex-wrap:wrap`, primary link 16px/600; `document.documentElement.scrollWidth` = 305 ≤ 320 → no horizontal scroll; anchor hrefs `components.html` / `components.json`.
- **Anchor counts:** see the Measurement note below.

### Measurement note (D-03)

| File | v1.1 review | Before | After (raw bytes) | After (live DOM) |
|------|-------------|--------|------------------|------------------|
| `index.html` | 0 | 1 | 5 | 3 |
| `README.md` | - | 0 | 2 | n/a |

The frozen predicate counts anchors whose href references components. The raw index.html bytes count 5 because the root README is baked as rendered HTML inside `<template data-readme="root">` (index.html:665), adding two hidden anchors; `<template>` content is not in the main DOM, which carries exactly the 3 anchors the UI-SPEC records. Plan must-have #3's literal "3 in served index.html" holds for the document reading, not for the raw-byte reading; the roadmap criterion (anchors > 0, visible in-content) is met under both. Recorded in `28-01-SUMMARY.md`; the coexistence warning is resolved.

### Gates

| Gate | Command | Result |
|------|---------|--------|
| Tests | `node --test scripts/lib/` | 509 tests, 507 pass, 2 skipped, 0 fail (baseline 504 / 502 / 2) |
| Validation | `node scripts/catalog.mjs validate --strict` | 0 errors, 0 warnings (22 entries, 25 pages, 21 themes) |
| Artifact drift | `node scripts/catalog.mjs generate --check` | 26 artifacts up to date |
| Working tree | `git status --porcelain` | clean except the pre-existing untracked `.playwright-mcp/` |

### Requirements Coverage

No requirement IDs are declared for this phase (explicitly in-scope polish from the v1.1 UI review); the plan's `requirements: []` is honored and nothing is unaccounted for.

### Anti-Patterns / Debt Markers

No `TBD`/`FIXME`/`XXX` marker exists in any file this phase modified.

## Human Verification

None required - every must-have has deterministic evidence. The browser JS-off visual check remains a declared backstop: the anchors are static HTML outside `<noscript>` and no script references them, which the raw-file parse and DOM measurement both establish.
