---
phase: 06-per-theme-variant-pages
plan: 02
subsystem: catalogue-generation
tags: [variants.html, tests, CATL-10, CATL-15, visual-backstop]
requires:
  - phase: 06-per-theme-variant-pages
    provides: Tracer variants renderer, registry expansion, and generated pages (06-01)
provides:
  - Dedicated variants contract tests (15) pinning live set, links, ordering, badge rule, CSS locks, escaping, empty branches
  - Final phase gate evidence incl. long-text visual backstop at desktop and 640px
affects: [phase-07-component-index]
tech-stack:
  added: []
  patterns:
    - Exact-string href assertions plus on-disk resolution from inside the theme folder
    - CSS contract extraction assertions (tokens, type scale, spacing multiples, accent confinement)
key-files:
  created:
    - scripts/lib/variants.test.mjs
  modified: []
key-decisions:
  - "Code-review gate (inline reviewer pass; no subagent-spawn tool in this runtime): 0 critical, 0 warning, 2 info advisories noted and left open (palette style-attribute safety relies on manifest HEX_RE validation per threat T-06-02; two VARIANTS_CSS rules omit trailing semicolons before }, valid CSS)"
requirements-completed: []
duration: same-session
completed: 2026-12-07
coverage:
  - id: D1
    description: "Dedicated variants tests prove 21 live pages with seed none, single-page full page, no script/iframe/handlers/external URLs, exact Preview grammar with resolution from the folder, default-first rows, CSS locks, escaping and empty branches (CATL-10)"
    verification:
      - kind: tests
        ref: "node --test scripts/lib/variants.test.mjs — 15 pass, 0 fail"
        status: pass
    human_judgment: false
  - id: D2
    description: "CATL-15 badge rule pinned: multi-page anchor outside .card-main with unchanged copy, single-page plain, real-manifest badge set exactly the three multi-page folders"
    verification:
      - kind: tests
        ref: "variants.test.mjs Tests 13-15 green (part of the 15 above)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Final phase gate: seven-file suite green, validate --strict clean, generate --check names 23 artifacts, catalogue.json hash unchanged, no mockup HTML in diff, long-text backstop passed at desktop and 640px"
    verification:
      - kind: tests
        ref: "node --test (7 files) — 93 pass, 0 fail; validate --strict 0 errors/0 warnings; generate --check exit 0; catalogue.json SHA-256 E5C1B24B6885512CB2974A789CFFACD98B22C61F8807B43A0026A52A69885B13; index.html 7235F91757BEDE45B379499151F7FD1357CCC48E0B1DC178DCFACAB094AB70BA"
        status: pass
      - kind: other
        ref: "Visual backstop over http://127.0.0.1:18765 (temp static server): at 1280px and 640px, wipeout_ui and gundam_ui variants pages have document scrollWidth == innerWidth, prompt clientHeight == scrollHeight (74px desktop, 95px at 640px, fully wrapped, unclamped), row right edge 624px and actions right edge 608px at 640px — no horizontal overflow"
        status: pass
    human_judgment: false
---

# Phase 6 Plan 02: Variants Contract Tests & Final Gate Summary

**15 dedicated contract tests pin every locked Phase 6 behaviour, the code-review gate passed with no critical/warning findings, and the full phase gate (93 tests, strict validation, artifact check, hashes, diff scope, visual backstop) is green**

## Performance

- **Started:** 2026-12-07
- **Completed:** 2026-12-07
- **Tasks:** 3 (renderer/registry tests, CATL-15 badge tests, final phase gate)
- **Files modified:** 1 created (`scripts/lib/variants.test.mjs`, 15 tests); no production defect required a fix

## Accomplishments

- `scripts/lib/variants.test.mjs`: real-manifest live set (23 artifacts, 21 variants in manifest order, seed absent, GENERATED_MARK + exactly one h1 per page); single-page full page with literal `../index.html#/gundam_ui/index.html`; default-first ordering by Open-href positions; row swatches/tags (static spans, zero buttons); prompt exactly once + no `line-clamp`; no script/iframe/handlers/`javascript:`/external href-src (synthetic + real renders); exact href list equality and bare-fragment absence; on-disk resolution from inside the folder in a temp tree; registry orphan/missing naming for seed/live variants; CSS locks (verbatim tokens, size/weight sets, spacing multiples of 4, `--accent` confined to the Default badge rule, `:focus-visible` in `--accent-2`); heap-payload escaping + internal-note sentinel absence; empty-state and empty palette/tags branches; CATL-15 badge anchor outside `.card-main`, single-page absence, and the real three-folder badge set.
- Fixed one test-regex defect found during execution (spacing capture overran rules lacking a trailing semicolon into the next rule's `font-size`); implementation CSS was valid and unchanged.
- Code-review gate (inline reviewer pass over `variants.mjs`, `render.mjs`/`artifacts.mjs`/`catalog.mjs` diffs, both test files, and generated output — this runtime exposes no subagent-spawn tool, the same fallback recorded in Phase 5/6 research): **0 critical, 0 warning**. Two info advisories noted, left open per gate allowance: (IN-01) palette hex is interpolated into a `style` attribute after `esc()`, which neutralises attribute breakout but relies on manifest `HEX_RE` validation (threat T-06-02's recorded mitigation) against style-value injection from a hand-crafted synthetic manifest; (IN-02) two `VARIANTS_CSS` rules omit trailing semicolons before `}` — valid CSS, style-only inconsistency.
- Long-text backstop (UI-SPEC `verification: backstop`): served the repo root from a temp `http.createServer` script and drove Chromium via Playwright at 1280px and 640px. `wipeout_ui/variants.html` (3 rows) and `gundam_ui/variants.html` (1 row): `scrollWidth == innerWidth` at both widths (no horizontal scroll), prompt `clientHeight == scrollHeight` (74px at 1280px, 95px at 640px — wrapped taller, fully visible, unclamped), and at 640px the first row's right edge is 624px with actions ending at 608px. **Backstop: PASS.**
- Final gate: seven-file suite **93 pass / 0 fail** (78 Phase 5 baseline as updated by 06-01, plus 15 new); `validate --strict` 0 errors, 0 warnings; `generate --check` exit 0 naming all 23 artifacts; `catalogue.json` SHA-256 unchanged at `E5C1B24B…85B13`; `index.html` at the 06-01-recorded `7235F917…70BA`; phase diff vs `f492def` contains only generator code, tests, generated `variants.html` siblings, root `index.html`, and summaries — no mockup HTML, no `catalogue.json` change, and none of the five untouched pre-existing test files. A verifier sweep of all 21 generated files found zero `<script`/`<iframe`/`javascript:`/external/absolute/bare-fragment hrefs.

## Files Created/Modified

- `scripts/lib/variants.test.mjs` — Dedicated Phase 6 contract tests (15).

## Decisions Made

- Code-review INFO advisories IN-01/IN-02 left open and noted (gate allowance for info); neither can affect real-manifest output (HEX_RE-validated palette; valid CSS), and fixing IN-02 would churn all 21 generated files for a style-only gain.
- Backstop measured in a real Chromium layout (scroll/client heights and bounding rects at both widths) rather than screenshot eyeballing; the temp server lived only under `%TEMP%\opencode\` and was stopped after the check.

## Deviations from Plan

None - plan executed as written; the one failure encountered was a defect in the new test's own regex, fixed in the test file only.

## Issues Encountered

- First backstop attempt hit `EADDRINUSE` on port 8765 (another local process); retried on port 18765 successfully. No repo impact.
- Playwright tooling left an untracked `.playwright-mcp/` directory in the repo root; removed before committing so the tree contains only plan files.

## User Setup Required

None.

## Next Phase Readiness

- Phase 6 complete pending main-session transition (this execution ran with `--no-transition` per spawn instructions; no `phase.complete` was run here).
- Outstanding: CATL-10 / CATL-15 close with this plan; `06-VERIFICATION.md` records the verifier pass for the transition.

---
*Phase: 06-per-theme-variant-pages*
*Completed: 2026-12-07*

## Self-Check: PASSED
