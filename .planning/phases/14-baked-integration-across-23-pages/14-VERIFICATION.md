---
phase: 14-baked-integration-across-23-pages
verified: 2026-12-07T08:00:00Z
status: passed
score: 21/21 must-haves verified
behavior_unverified: 0
---

# Phase 14: Baked Integration Across 23 Pages Verification Report

**Phase Goal:** All 23 generated pages bake exactly the READMEs they link, emit the one shared reader script, and make every page-level markdown link a real `data-readme` anchor that opens the drawer in place — with the raw markdown still reachable without JavaScript.
**Verified:** 2026-12-07T08:00:00Z
**Status:** passed

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Variants markdown links carry `data-readme` while keeping `href="README.md"` (READ-01) | ✓ VERIFIED | `variants.test.mjs` header/row anchor assertions; browser click opened the gundam drawer |
| 2 | Each variants page bakes exactly one template at end of body, manifest order, `linkBase ''`, raw `README.md` (BAKE-01) | ✓ VERIFIED | `variants.test.mjs` template/anchor equality; `generate --check` 25/25 |
| 3 | Variants emits exactly one composed reader script, zero others, parses, no history, no shared ids (BAKE-02) | ✓ VERIFIED | `variants.test.mjs` script contract; browser open/Esc/scroll-lock check |
| 4 | Corpus loaded once in the CLI and threaded through `expectedArtifacts`; renderers pure and deterministic (BAKE-01) | ✓ VERIFIED | `catalog.mjs` generate branch; `artifacts.test.mjs` corpus-threading pin; byte-identical re-renders |
| 5 | A missing README bakes no template and its anchors get no `data-readme` | ✓ VERIFIED | `reader.test.mjs` null-slot + dropped-entry pins; gated `entries.length > 0` branches |
| 6 | Every retired variants pin succeeded, never deleted; whole-document counts scoped (D-07) | ✓ VERIFIED | no-script pin replaced by the one-reader contract; chrome-slice counts |
| 7 | `generate --check` green over 25 artifacts and JSON envelopes byte-identical (BAKE-02) | ✓ VERIFIED | 25/25 up to date; `git diff --exit-code -- catalogue.json components.json` = 0 |
| 8 | Components markdown links carry `data-readme=<folder>` keeping their href (READ-01) | ✓ VERIFIED | 214 enhanced anchors asserted; browser click opened the cyberpunk drawer |
| 9 | Components bakes every linked theme README exactly once, manifest order, set equal to the 21 unique hrefs, 18 subset (BAKE-01) | ✓ VERIFIED | `components.test.mjs` template/anchor equality and subset assertions |
| 10 | Components emits exactly two classic inline scripts (reader then filter), attribute-less, filter byte-identical, no shared state (BAKE-02) | ✓ VERIFIED | `components.test.mjs` script-pair contract; browser filter 203→7→203 with both IIFEs live |
| 11 | Templates use `linkBase=<folder>`; heading ids per README; inert until cloned | ✓ VERIFIED | `href="demo_ui/references/a.jpg"` pin; `cloneNode`-only pin from Phase 13; hostile fixture |
| 12 | Every retired components pin succeeded (D-07) | ✓ VERIFIED | one-script pin → two-script contract; counts scoped |
| 13 | Zero-component branch emits no filter and no reader markup; empty-branch assertions stay strict | ✓ VERIFIED | `!/<script/i`, no template, no filter ids |
| 14 | `generate --check` green; JSON envelopes byte-identical (BAKE-02) | ✓ VERIFIED | same gate as #7 |
| 15 | Root bakes 23 READMEs in manifest order; all page-level markdown anchors (3 hero, 21 card, 21 noscript, seed-note, viewer Prompt) carry `data-readme` matching a template while keeping hrefs (BAKE-01) | ✓ VERIFIED | `render.test.mjs` 23 ordered templates + 46 anchors over 23 keys; browser click on a card README opened the drawer |
| 16 | Viewer Prompt opens the drawer at `original-prompt` with the viewer underneath; closing restores focus; viewer resumes with scroll lock (READ-03) | ✓ VERIFIED | Playwright: drawer open + viewer open, `#original-prompt` scrolled to top, first Esc closes only the drawer and keeps `overflow:hidden`, second Esc closes the viewer and restores overflow |
| 17 | Root emits two classic scripts (reader, catalogue) plus JSON data; one Esc closes only the drawer while open, viewer shortcuts suppressed (BAKE-02) | ✓ VERIFIED | script-order/guard pins in `render.test.mjs`; the Esc sequence above |
| 18 | Root link bases: root `''`, references `references`, theme `<folder>`; no leading-slash hrefs (PITFALLS 8) | ✓ VERIFIED | `href="appliance_ui/"` in the root template; harry theme link prefixed; `references/INDEX.md` raw path; leading-slash assertions |
| 19 | Every retired root pin succeeded; counts/duplicate-id scans exclude the template store; empty-corpus render unchanged (D-07) | ✓ VERIFIED | chrome-slice scoping; per-template ids inert; empty corpus = no template/dialog, one script |
| 20 | Cross-page invariant proves all 23 pages (root 2+23, components 2+21, variants 1+1), anchor/template equality, and JSON bytes equal the committed files (BAKE-02) | ✓ VERIFIED | `artifacts.test.mjs#cross-page invariant` |
| 21 | Page weights measured and recorded (D-08) | ✓ VERIFIED | 14-03-SUMMARY.md measurements table with the exact command and baseline deltas |

**Score:** 21/21 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `scripts/lib/reader.mjs` | corpus loader + title/template/anchor helpers | ✓ EXISTS + SUBSTANTIVE | 4 new exports; all Phase 13 exports unchanged |
| `scripts/lib/artifacts.mjs` | `expectedArtifacts(manifest, componentsIndex, readmes)` | ✓ EXISTS + SUBSTANTIVE | corpus captured by the 3 page closures only |
| `scripts/catalog.mjs` | corpus loaded once and passed through | ✓ EXISTS + SUBSTANTIVE | reuses `corpus.readmeTexts` |
| `scripts/lib/variants.mjs` | template store + shell + reader script + anchors | ✓ EXISTS + SUBSTANTIVE | 21 regenerated pages |
| `scripts/lib/components.mjs` | 21-key store + anchors + reader/filter pair | ✓ EXISTS + SUBSTANTIVE | `components.html` 529,486 B |
| `scripts/lib/render.mjs` | 23-key store + anchors + viewer guard | ✓ EXISTS + SUBSTANTIVE | `index.html` 437,866 B |
| `scripts/lib/*.test.mjs` | successor contracts | ✓ EXISTS + SUBSTANTIVE | 280 tests total |

**Artifacts:** 7/7 verified

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|----|--------|---------|
| `catalog.mjs` | `artifacts.mjs` | `expectedArtifacts(manifest, componentsIndex, readmes)` | ✓ WIRED | generate branch line 195-196 |
| `artifacts.mjs` | `variants.mjs` | `renderVariantsPage(m, entry, readmes)` | ✓ WIRED | closure at the variants artifact entry |
| `variants.mjs` | `reader.mjs` | `inlineScript(READER_CORE_JS, README_ROUTE_JS)` | ✓ WIRED | pinned by test |
| `reader.mjs` | `markdown.mjs` | `renderMarkdown(text, { key, linkBase })` | ✓ WIRED | per-page link base proven |
| `artifacts.mjs` | `components.mjs` | `renderComponentsHtml(componentsIndex, readmes)` | ✓ WIRED | closure at the components entry |
| `render.mjs` | `reader.mjs` | `inlineScript(READER_CORE_JS)` + template helpers | ✓ WIRED | root page |
| `render.mjs` CLIENT_JS `open()` | `#vcode` anchor | `setAttribute('data-readme', folder)` + section | ✓ WIRED | browser: href/attrs set, drawer deep-linked |

**Wiring:** 7/7 connections verified

## Requirements Coverage

| Requirement | Status | Blocking Issue |
|-------------|--------|----------------|
| READ-01: every page-level markdown link is a real `data-readme` anchor with a no-JS fallback | ✓ SATISFIED | - |
| BAKE-01: each page bakes exactly its linked READMEs, manifest-ordered, deterministic | ✓ SATISFIED | - |
| BAKE-02: one shared reader on all 23 pages, retired pins succeeded, JSON envelopes byte-identical | ✓ SATISFIED | - |
| READ-03: drawer/overlay ownership with the viewer underneath | ✓ SATISFIED | exercised by the browser Esc sequence |

**Coverage:** 4/4 requirements satisfied (READ-01/BAKE-01/BAKE-02 are Phase 14's; READ-03 was verified in Phase 13 and re-exercised here)

## Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| - | - | none (`innerHTML`/`document.write`/history writes pinned absent in all shipped scripts) | - | - |

**Anti-patterns:** 0 found

## Browser Verification (real, via Playwright MCP)

Served the repo over a local static server and drove Chromium:

1. Root: card README click → `<dialog open>` in `content` state, badge `cyberpunk_ui`, title from the cloned h1, 9,969 chars, focus on the close button. Esc → closed, focus back on the README link, body overflow restored.
2. Root viewer: card Preview → viewer open (`overflow:hidden`), Prompt link gains `href=cyberpunk_ui/README.md#original-prompt`, `data-readme=cyberpunk_ui`, `data-readme-section=original-prompt`. Prompt click → drawer open over the still-open viewer, `#original-prompt` scrolled to the top of the drawer body. First Esc → only the drawer closes (viewer open, overflow stays hidden, focus back on Prompt). Second Esc → viewer closes, overflow restored, iframe `src` removed.
3. Variants (`gundam_ui/variants.html`): README link → drawer opens with the gundam README (6,886 chars), `data-catalogue="../index.html"`; Esc closes and restores focus.
4. Components: filter search `gundam` → 203 visible rows → 7 (`7 of 203 components shown`) → 203 after clearing; a record README source link → drawer opens with `cyberpunk_ui` content while the filter IIFE stays intact.

No console errors except a favicon 404 from the local server (not a page defect).

## Human Verification Required

None required for goal achievement: the behavioural claims were exercised in a real browser above. The drawer's visual design was not re-audited here - Phase 14 adds no CSS beyond appending the Phase 13 `READER_CSS` to each page, whose visual contract belongs to the Phase 13 UI-SPEC.

## Gaps Summary

**No gaps found.** Phase goal achieved. Ready to proceed.

## Verification Metadata

**Verification approach:** Goal-backward (derived from the phase goal and the three plans' must_haves)
**Must-haves source:** 14-01/14-02/14-03-PLAN.md frontmatter
**Automated checks:** `node --test scripts/lib/` 280 tests (279 pass, 1 host skip); `generate --check` 25/25; `validate --strict` 0 errors/0 warnings; `catalogue.json`+`components.json` byte-identical; `mockups.json` unchanged
**Browser checks:** 4 flows (root drawer, root viewer coexistence, variants drawer, components filter+drawer)
**Human checks required:** 0
**Fingerprint note:** the installed gsd-sdk has no `verification.fingerprint` verb, so `covered_files`/`covered_digest` are omitted; the report is validated by the artifact set on disk instead.

---
*Verified: 2026-12-07T08:00:00Z*
*Verifier: executing agent inline (no subagent runtime in this host)*
