# Phase 30: v2.0 Acceptance - Research

**Researched:** 2026-12-08
**Domain:** Milestone acceptance evidence (full gate, browser UAT over every new surface, byte regression + determinism, audit-ready close)
**Confidence:** HIGH (every claim below is read or measured from this repo at HEAD `c3f00eb`; no external library is involved)

## Summary

Phase 30 ships no feature and no artifact. It produces evidence: a full green gate, a
browser UAT matrix over each v2.0 feature phase's primary journey, a reviewed byte-baseline
re-record with a determinism proof, and an acceptance record that readies the v2.0 milestone
audit (D-04: the audit itself is the lifecycle's job after this phase verifies). The phase
therefore writes three SUMMARY documents plus exactly two test-owned files (the byte-baseline
test and its fixture). No mockup, generated artifact, source JSON or theme changes.

Measured baseline (this working tree, HEAD `c3f00eb`, 2026-12-08):

| Signal | Command | Value |
|---|---|---|
| Artifact gate | `node scripts/catalog.mjs generate --check` | exit 0, **26 artifacts up to date** |
| Project rules | `node scripts/catalog.mjs validate --strict` | exit 0, **0 errors, 0 warnings** (22 entries, 25 pages, 22 folders, 21 themes checked) |
| Test suite | `node --test scripts/lib/` | **515 tests, 513 pass, 2 skipped, 0 fail** (8.5 s) |
| Working tree | `git status --porcelain` | only `?? .playwright-mcp/` (browser-tooling scratch, untracked) |
| Byte fixture | `scripts/lib/fixtures/artifact-baseline.json` | `sourceCommit` 2bb28d5, 24 pinned artifacts + the single `index.html` hero-hunk exception + `theme-preview.html` as the only new artifact |
| v2.0 verifications | `.planning/phases/*/{21..29}-VERIFICATION.md` | 7 passed (21, 22, 23, 24, 25, 28, 29); 26 `human_needed` (2 drawer backstops); 27 `gaps_found` (index.html stale - closed by Phase 28's regeneration) |

STATE.md's gate line still reads the v1.4 close ("362 tests"); it was not updated for v2.0.
The measured suite on HEAD is **515 tests (513 pass, 2 expected host skips)** and every plan
must use that number, not the stale line. The parent session's brief also states 515.

**Primary recommendation:** Three plans, two waves. Wave 1 runs in parallel:
- **30-01** - gate + determinism + byte-baseline re-record (writes the fixture and its test).
- **30-02** - the browser UAT matrix over plain HTTP (writes only its SUMMARY).

Wave 2:
- **30-03** - acceptance verdict, requirement traceability and the audit-ready close inputs
  (depends on 01 and 02; writes only its SUMMARY).

No new dependencies, no new page, no mockup edits, no CI step.

## User Constraints (from 30-CONTEXT.md)

### Locked decisions (D-01..D-04)

- **D-01:** Acceptance evidence is a UAT matrix table in the SUMMARY: one row per feature
  journey (from the phase list) with page, action, expected, observed, a JS-off column where
  applicable, and a console-clean column; every row PASS or an explicit recorded failure.
- **D-02:** The byte-regression baseline fixture is updated to the v2.0 head (same mechanism as
  the v1.4 Phase 20 committed baseline), with the deliberately regenerated artifacts enumerated
  and the rest proven byte-identical.
- **D-03:** Determinism proof: double `generate`, and a shuffled `themes.json`/manifest
  key-order render, both byte-identical.
- **D-04:** The milestone audit is produced by the autonomous lifecycle after this phase
  verifies (the acceptance phase readies PROJECT/MILESTONES/STATE inputs; it does not itself run
  `gsd-audit-milestone`).

Discretion: UAT harness details, matrix rows beyond the named journeys, baseline fixture shape.

### Inherited hard constraints

- Zero npm dependencies, stock Node only (PROJECT.md / STACK.md).
- `generate --check` is the drift gate: Pages runs no build, so every artifact is committed.
- `.planning/ui-reviews/` is already gitignored (`.gitignore:21`); captures never enter git.
- The working tree is shared with concurrent sessions (STATE.md): only this phase's files may
  be committed, by explicit path.

## Journey Map (the ten named journeys + carried backstops)

Every journey's surface, concrete hook and JS-off behaviour, read from the shipped artifacts:

| # | Journey (phase) | Surface + hooks | Primary observation | JS-off behaviour |
|---|---|---|---|---|
| U1 | Reference comparison (21) | `<theme>/variants.html`: `.ref-list`, `.ref-open` image links, `.ref-clip` clip links, `.ref-img`, `.ref-meta` | an image opens at <= native resolution with alt/aria-label and a clip link plays its compressed cut | section renders (static anchors) |
| U2 | `llms.txt` targets (22) | `/llms.txt` (absolute Pages URLs) | served over HTTP; README.md, catalogue.json, components.json, components.html, theme-preview.html all resolve locally; CHK-09 already validates the prefix | static file |
| U3 | Contrast badges (22) | `theme-preview.html`: `.kit-contrast-row` x8, `.kit-contrast-badge`, `.kit-contrast-ratio`, `.kit-contrast-pass/fail` | 8 MATRIX-ordered rows with ratio + pass/fail class; switching `#theme-select` rewrites the badges | baked default-theme badges |
| U4 | Drawer TOC/search (23) | `index.html`/`components.html`: `#reader`, `#reader-close`, `.reader-toc`, `#reader-search-input`, `#reader-search-count`, `#reader-search-next/prev`, `mark[data-reader-match]` | TOC nests h2-h4; search marks matches, counts, cycles, Esc clears before dismiss | drawer cannot open; baked README links still navigate |
| U5 | Token editor (24) | `theme-preview.html`: `#editor` (hidden until wired), `#editor-background`..10 fields, reset, `.kit-export` JSON/CSS | a token edit writes inline `--kd-*` on `#kit`, recomputes a badge, reset restores, export shows the edited value; invalid input sets `aria-invalid` | `#editor` stays hidden |
| U6 | Markdown constructs (25) | drawer READMEs (e.g. `financial_audit_ui` for nested emphasis; root README for tables) | nested emphasis is `<strong>` containing `<em>` (no literal markers); tables render as `<table>`; fences stay opaque; inline code is not linkified; HTML blocks are escaped, never injected | README links work |
| U7 | URL-synced filter (26) | `components.html`: `#filter-bar` (hidden until wired), `#component-search`, `#component-theme`, `#component-status`, `#filter-count`, `#filter-live`, `#filter-empty` | `?q=&theme=&status=` round-trips through reload and Back/Forward; count = visible rows; reader hash preserved across both writers | `#filter-bar` hidden, full 244-record list |
| U8 | Prompt helper output (27) | CLI `node scripts/prompt.mjs --subject ... --density ...` + the README example baked into the `index.html` drawer | CLI output equals the README example (drift-pinned by `scripts/lib/prompt.test.mjs`); the drawer search finds the example | CLI (no browser JS) |
| U9 | Root forward link (28) | `index.html`: `.forward-main` -> components.html, `.forward-json` -> components.json | both links resolve; components.json serves JSON | anchors work |
| U10 | Tap targets (29) | all 24 generated pages at 320x720 | `.back` >= 44x44, parent margin 0, top 16; `.variants` >= 24 tall; every Rule B chrome link >= 24; `#theme-select` 48; scrollWidth <= 320 | CSS only |
| U11 | Drawer backstops (26 human_needed) | drawer at 320px with the widest table / longest title | no page horizontal scroll (tables/pre scroll inside); title ellipsis with full text in the DOM | n/a |

Console-clean column: `index.html`, `components.html`, `theme-preview.html`, one variants page
and `llms.txt` each record zero console errors; warnings are recorded verbatim, never hidden.

## Harness

- **Server:** stock `node:http` over the repo root on `127.0.0.1`, `Cache-Control: no-store`,
  path-normalised under the root. Kept under `%TEMP%\opencode\`, never committed. Plain HTTP is
  mandatory: the STATE tooling note records that the in-app `oc-preview:` shim strips
  `location.hash`, which would break U4/U5/U7.
- **Browser:** the executor's Playwright tooling (this runtime exposes `browser_navigate`,
  `browser_evaluate`, `browser_console_messages`, `browser_resize`, `browser_run_code_unsafe`,
  `browser_snapshot`, `browser_click`, `browser_type`, `browser_select_option`,
  `browser_press_key`, `browser_tabs`, `browser_take_screenshot`). The Phase 29 record used
  Playwright Chromium `Chrome/158.0.0.0` on Windows.
- **JS-off:** a real scripting-disabled context created through `browser_run_code_unsafe`
  (`browser.newContext({ javaScriptEnabled: false })`) - never a JS-enabled page with the
  script removed.
- **Captures:** screenshots/JSON go to `.planning/ui-reviews/` (already ignored) or `%TEMP%`;
  never committed.
- **Tap-target expression:** reuse the 29-RESEARCH.md measurement function and aggregate
  **minima** across elements and across the 21 variants pages, exactly as 29-02-SUMMARY records.

## Byte Regression and Determinism

- The fixture `scripts/lib/fixtures/artifact-baseline.json` pins 24 artifacts by SHA-256, the
  single `index.html` hero-hunk exception (`INDEX_HUNK = '    <a href="theme-preview.html">Theme preview</a>\n'`),
  and names `theme-preview.html` as the only new artifact. It is written ONLY when
  `KD_RECORD_BASELINE=1`; a normal run never touches it.
- Every artifact hash was last re-pinned in Phase 29 (`2979898`), and every test is green at
  HEAD. Re-recording at the v2.0 head therefore changes **no artifact hash**: the reviewed diff
  is `sourceCommit` (2bb28d5 -> the execution HEAD) plus the `recordedFrom` sentence authored in
  the test source. Any artifact-hash change in that diff means an unreviewed regeneration and
  must be explained before accepting.
- Byte comparison must hash file bytes as read (`readFile`), never `git hash-object`: the
  `*.html text eol=lf` clean filter normalises CRLF and would turn a byte regression into a
  false pass (STATE.md; byte-baseline.test.mjs header).
- Determinism already pinned by `scripts/lib/byte-baseline.test.mjs`: double render of every
  artifact, fully reversed `themes.json` key order, LF-only output. Not yet pinned: reversed
  `manifest.mockups` order. Verified in this session with a throwaway script: reversing the
  mockups array and every entry's object key order produces **26/26 identical renders**, so the
  proof can be added as assertions inside the existing determinism test (no new test count).
- Double `generate` is a command-level proof, not a test: hash the 26 artifacts, run
  `node scripts/catalog.mjs generate` twice, re-hash, compare.

## Audit Readiness (D-04)

The lifecycle runs `gsd-audit-milestone` after Phase 30 verifies. Phase 30 readies:

- **Requirements:** 10/10 v2.0 ids are already `[x]` in REQUIREMENTS.md with a Complete
  traceability row: CATL-13 + CATL-18 (21), CATL-16 + THEME-15 (22), READ-04 + READ-05 (23),
  THEME-14 (24), REND-04 (25), CATL-22 (26), WORK-12 (27). Phases 28-30 are in-scope
  polish/acceptance with no requirement ids.
- **Open dispositions to hand the audit:**
  - 26-VERIFICATION `human_needed`: the two drawer backstops (320px overflow; truncation with
    the longest title/key/URL) - Phase 30's U11 covers them in a browser; if a row cannot cover
    one exactly, it stays recorded debt.
  - 27-VERIFICATION `gaps_found`: the stale `index.html` - closed by Phase 28's regeneration
    (`index.html` now differs from the v1.3 baseline by the hero hunk only, pinned by the
    fixture exception).
  - Code-review INFO notes from 21/22/25/27/28/29 REVIEW files and the missing
    `*-SECURITY.md` records for v2.0 phases: listed for the audit's `tech_debt` block, never
    silently dropped.
- **Close inputs:** the exact values the audit applies to PROJECT.md (Current State),
  MILESTONES.md (v2.0 entry) and STATE.md (progress 10/10 phases, milestone close). Phase 30
  writes them into its SUMMARY as inputs; it does not edit those files (D-04).

## Pitfalls

1. **Shared working tree.** Other sessions may hold uncommitted changes. Plan verifies scope
   with `git status --porcelain` and commits only explicit paths.
2. **CRLF false passes.** See above: hash bytes, not `git hash-object`.
3. **Hash stripped by the in-app preview.** Always test over the plain HTTP server.
4. **Recorder diff discipline.** `KD_RECORD_BASELINE=1` rewrites the whole fixture from the
   working tree; review the diff, never hand-edit hashes, never weaken the exception.
5. **UAT rows without observations.** A row is evidence only with page, action, expected and
   observed; a repair keeps both the failing and repaired numbers.
6. **`node --test` is the runner itself.** No validate-only form exists; the plans mark those
   commands `[UNVALIDATABLE: ...]` per the planner contract, and `generate --check` /
   `validate --strict` are validated in this session.

## Assumptions Log

- **A1 (research):** the executor's browser tooling is Playwright via MCP; nothing
  browser-related is committed.
- **A2 (research):** the throwaway server is `node:http` under `%TEMP%\opencode`; captures go to
  the already-ignored `.planning/ui-reviews/`.
- **A3 (research):** the byte-baseline recorder is the documented refresh path; the expected
  fixture diff is `sourceCommit` + one `recordedFrom` sentence.
- **A4 (research):** no subagent-spawning tool exists in this runtime, so the researcher,
  planner and checker roles are executed inline in one context and that runtime note is
  recorded honestly (the Phase 27 verification precedent).
- **A5 (research):** the suite baseline is 515 tests (513 pass, 2 host skips) measured on
  `c3f00eb`; adding assertions to an existing test keeps the count.

## Sources

- `.planning/ROADMAP.md` Phase 30 (goal + success criteria 1-4), `.planning/REQUIREMENTS.md`,
  `.planning/PROJECT.md`, `.planning/STATE.md` - HIGH
- `.planning/phases/30-v2-0-acceptance/30-CONTEXT.md` (D-01..D-04) - HIGH
- 21..29 VERIFICATION frontmatters and 29-02-SUMMARY measurement record - HIGH
- `scripts/lib/byte-baseline.test.mjs`, `scripts/lib/fixtures/artifact-baseline.json`,
  `scripts/lib/artifacts.mjs`, `scripts/lib/manifest.mjs` - HIGH
- Measured in this session: `validate --strict` (0/0), `generate --check` (26/26),
  `node --test scripts/lib/` (515/513/2), reversed-manifest render (26/26 identical) - HIGH
