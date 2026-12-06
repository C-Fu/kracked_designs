---
phase: 10-root-discovery-hero-nav-per-card-variants-links
plan: 01
subsystem: ui
tags: [generated-catalogue, hero-nav, variants-links, hash-router, noscript, github-pages]

# Dependency graph
requires:
  - phase: 09-envelope-componentcount-in-catalogue-json
    provides: catalogue.json at schemaVersion 1.1 with counts.componentCount; components.html H1 'Component index'; generated variants.html for all 21 live themes; baseline suite of 153 tests
provides:
  - Hero nav of the generated root index.html ending with 'Component index' → components.html and 'Browse themes' → #grid (plain server-rendered anchors, repo-relative, no new artifact)
  - Unconditional sibling variants anchor on all 21 live cards ('1 page'/'{N} pages' label + theme-named aria-label, uniform --accent-2 treatment, never inside .card-main)
  - '<noscript> per-theme Variants links alongside the retained page/README links'
  - Successor-invariant test coverage replacing the retired 3-badge pins (sliced per region, suite 153 → 155)
  - Recorded D-05 runtime HTTP proof of the frozen hash router over 127.0.0.1 (six scenarios + two CATL navigation checks)
affects: [phase-11-components-filter, verify-work, github-pages-consumers]

# Tech tracking
tech-stack:
  added: []   # zero dependencies; throwaway node:http harness lived under %TEMP%\opencode\phase10-http\ only
  patterns: ["per-region HTML slicing in tests (card slice vs noscript slice) to defeat double-counting", "runtime HTTP proof over a throwaway node:http server instead of the hash-stripping oc-preview shim"]

key-files:
  created:
    - .planning/phases/10-root-discovery-hero-nav-per-card-variants-links/10-REVIEW.md
    - .planning/phases/10-root-discovery-hero-nav-per-card-variants-links/10-01-SUMMARY.md
    - .planning/phases/10-root-discovery-hero-nav-per-card-variants-links/10-VERIFICATION.md
  modified:
    - scripts/lib/render.mjs
    - scripts/lib/render.test.mjs
    - scripts/lib/variants.test.mjs
    - index.html

key-decisions:
  - "D-05 runtime proof executed by the executor over a real 127.0.0.1 node:http server (port 41087) in a Playwright-driven browser — the oc-preview shim strips location.hash and was avoided per STATE.md tooling notes"
  - "S6 Back-to-#grid observed final hash is '' (not the plan's literal '#grid retained') — deterministic frozen-router behaviour (route() → close() → pushState hash-less, render.mjs:452); recorded as an explained deviation with the full triple, no CLIENT_JS edit (D-05 freeze held)"

patterns-established:
  - "Per-region slicing: count assertions inside <main id=grid> and <noscript> separately so card+noscript twins can never double-count"
  - "Runtime hash-routing proofs always run over a throwaway node:http server under %TEMP%, never file:// or the oc-preview shim"

requirements-completed: [CATL-19, CATL-20]

# Metrics
duration: 25min (resumed segment; tasks 1–3 landed in an earlier session)
completed: 2026-12-07
---

# Phase 10 Plan 01: Root Discovery — Hero Nav & Per-Card Variants Links Summary

**Generated root catalogue gains a 'Component index' → components.html and 'Browse themes' → #grid hero scent trail plus unconditional per-card variants anchors (21 cards + noscript twins) with the frozen hash router proven live over real HTTP**

## Performance

- **Duration:** resumed segment ~25 min (tasks 1–3 committed in the interrupted prior run)
- **Started:** 2026-12-07T02:39+08:00 (task 1 commit); resumed segment 2026-12-07 ~11:05+08:00
- **Completed:** 2026-12-07
- **Tasks:** 4 (3 auto + 1 checkpoint:human-verify, executed by the executor per plan instruction)
- **Files modified:** 4 (3 source/test + 1 generated)

## Accomplishments

- Hero nav of the committed `index.html` ends with `Component index` → `components.html` (label matching the destination H1 verbatim) then `Browse themes` → `#grid`; both plain server-rendered anchors, repo-relative, in the no-JS markup — CATL-19
- All 21 live cards carry a sibling variants anchor in `.card-meta` after the `.card-main` close with visible `1 page`/`{N} pages` and aria-label `Open {title} variants — {label}`, uniform `--accent-2` treatment with hover/focus underline; `<noscript>` rows mirror it — CATL-20
- Every retired 3-badge pin replaced by its sliced successor invariant in the same change; suite rose 153 → 155 tests (154 pass, 1 skipped, 0 fail)
- Regeneration changed exactly one artifact: 25 diff hunks confined to the four permitted groups; baked data and CLIENT_JS byte-frozen; `generate --check` clean; `validate --strict` 0/0

## task Commits

Each task was committed atomically:

1. **task 1: tracer — hero anchors, unconditional card anchor, .variants treatment, noscript twin** - `1902a7a` (feat)
2. **task 2: successor-invariant tests replacing 3-badge pins** - `e62c14b` (test)
3. **task 3: regenerate index.html, byte gate proven** - `352d26d` (feat)
4. **task 4: D-05 runtime HTTP proof** - no commit (evidence recorded below and in `10-VERIFICATION.md`; throwaway harness under `%TEMP%\opencode\phase10-http\` only)

**Plan metadata:** `docs(10-01)` commit with `10-REVIEW.md` + `10-01-SUMMARY.md` + `10-VERIFICATION.md` (see git log)

## Files Created/Modified

- `scripts/lib/render.mjs` - hero-nav template gains the two anchors; `renderCard` ternary replaced by the unconditional variants anchor (label + aria-label); `.variants` CSS rule swapped to `--accent-2` + hover/focus underline rule added; `renderNoscript` row gains the Variants twin. Exports unchanged.
- `scripts/lib/render.test.mjs` - seed-absent variants assertion, noscript twin assertion, quote-bearing-title aria-label escape assertion, hero-order/no-count test, empty-manifest test (+31 lines)
- `scripts/lib/variants.test.mjs` - three retired badge pins replaced by per-slice successor invariants (+59/-20 lines)
- `index.html` - generated; only artifact regenerated (25 hunks: 1 CSS, 1 hero, 21 card-meta, 1 noscript)

## Runtime HTTP Proof (Task 4 — D-05)

**Surface:** throwaway stock-Node server (`node:http` + `node:fs`/`node:path`, `no-store`) at **http://127.0.0.1:41087** serving the repo root, driven by Playwright (real Chromium). Harness script: `%TEMP%\opencode\phase10-http\server.mjs` (never in the repo; server stopped after proof; `git status` shows no harness file). Served bytes pre-verified equal to committed regenerated `index.html` (hero anchors present, 21 `class="variants"` occurrences) and `generate --check` clean at proof time.

Observed triples at every step (hash / viewer `open` attribute / iframe `#frame` src):

| # | Scenario | Step | Observed triple | Verdict |
|---|----------|------|-----------------|---------|
| S1 | Cold-load `#grid` | load `/index.html#grid` | `hash="#grid"`, viewer closed (no `open`), `src=null`; `main#grid` in view (scrollY 658, gridTop ≈ −0.3) | **PASS** |
| S2 | Deep-link cold-load | load `/index.html#/gundam_ui/index.html` | `hash="#/gundam_ui/index.html"`, viewer **open**, `src="gundam_ui/index.html"` | **PASS** |
| S3 | Close | click Close ✕ from S2 | `hash=""` (URL `/index.html`), viewer closed, `src=null`, body overflow restored (`visible`; was `hidden`) | **PASS** |
| S4 | Browse themes | click hero `a[href="#grid"]` from S3 | `hash="#grid"`, viewer stays closed, `src=null`, grid in view (scrollY 658) | **PASS** |
| S5 | Back from viewer | fresh hash-less cold-load → click `.card-main[data-open="cyberpunk_ui"]` → Back | opened: `hash="#/cyberpunk_ui"`, viewer open, `src="cyberpunk_ui/index.html"` → after Back: `hash=""` (`/index.html?s=5`), viewer closed, `src=null`, overflow restored | **PASS** |
| S6 | Back to #grid | fresh cold-load `/index.html#grid` → click `.card-main` → Back | opened: `hash="#/cyberpunk_ui"`, viewer open → after Back: viewer closed, `src=null`, overflow restored, but final `hash=""` (`/index.html?s=6`, reproduced twice: `?s=6` and `?s=6b`) — plan expected `hash="#grid"` retained | **PASS on substance / recorded hash deviation (see below)** |

**S6 deviation analysis (no patch applied — D-05 freeze held):** the final `hash=""` is the deterministic behaviour of the frozen code, not a router failure. Back lands on the seeded `#grid` entry (the only entry beneath the pushed `#/cyberpunk_ui`); `popstate` → `route()` (`render.mjs:507-514`) parses `#grid` → folder `grid` not in `byFolder` → `null` → viewer open → `close()` (`:445-454`), and `close()` pushes a hash-less URL whenever `location.hash` is truthy (`:452`). The viewer-closed degradation, iframe-src teardown, overflow restoration, and scroll retention — the safety substance S6 exists to prove — all hold; only the plan's literal final-hash expectation differs. An in-page `popstate` observer (runtime instrumentation only, no source change) recorded the post-`close()` hash, confirming `route()`+`close()` ordering. This is reported for the human-verify checkpoint to adjudicate; per the plan, deviations are stop-and-report, never a `CLIENT_JS` fix in this phase.

**Additional CATL runtime checks (beyond the six scenarios):**

- Card variants anchor activation → **real navigation** to `/gundam_ui/variants.html` (viewer never opened; H1 = theme title) — proves the sibling-not-nested placement routes navigation instead of the preview intercept
- Hero `Component index` click → real navigation to `/components.html` with H1 exactly **"Component index"** (D-01 label = destination H1 verbatim)

**Console:** only the known Tailwind Play CDN warning from inside mockup iframes; no errors attributable to the catalogue page or router.

## Decisions Made

- Executed the `checkpoint:human-verify` task (Task 4) directly with Playwright against 127.0.0.1 per the plan's executor fallback ("If browser automation is unavailable… STOP" — it was available), recording the evidence table above
- S6's literal-vs-observed hash difference recorded as an explained deviation rather than patched (D-05/P6 freeze)

## Deviations from Plan

### Recorded deviation (reported, not auto-fixed — checkpoint decision)

**1. S6 final hash: observed `""` vs plan-expected `"#grid" retained`**
- **Found during:** task 4 (D-05 runtime HTTP proof)
- **Issue:** plan's human-check S6 expects `location.hash === '#grid'` after Back; the frozen `close()` (`render.mjs:452`) pushStates a hash-less URL during the popstate-driven close, so the final hash is `""`
- **Disposition:** no code change (D-05 freeze; deviation means report, not patch). All S6 safety substance passes (viewer closed, src removed, overflow restored, grid retained by scroll). Frozen-code trace + two clean reproductions recorded above and in `10-VERIFICATION.md`
- **Files modified:** none
- **Verification:** observed triples table above; `generate --check` clean; suite 155 green
- **Committed in:** n/a (evidence only)

**Total deviations:** 0 auto-fixed; 1 reported checkpoint deviation (S6 hash expectation vs frozen `close()` behaviour). **Impact on plan:** none on shipped code — the frozen router is untouched and behaves as its code dictates; the plan's S6 expectation line is the only artifact affected. Awaiting checkpoint adjudication by the main session/user.

## Issues Encountered

- Playwright's `browser_navigate_back` times out waiting for a document commit on same-document `pushState` history — switched to `history.back()` in-page (identical user-visible Back); no repo impact
- The Playwright MCP console-log folder (`.playwright-mcp/`) was created inside the repo working tree during the proof; deleted after evidence capture — `git status` clean

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- CATL-19 and CATL-20 delivered end to end; hero scent trail and per-card variants links live in the committed generated page with and without JavaScript
- Open item for the human-verify checkpoint: adjudicate the S6 recorded hash deviation (options: accept frozen-code behaviour as correct and amend the plan's S6 expectation line, or replan if the `#grid`-retained hash is a hard requirement — that would require a CLIENT_JS change, i.e. a new plan, not a patch here)
- Phase transition (STATE/ROADMAP/REQUIREMENTS) intentionally not run — `--no-transition`; the main session transitions

---
*Phase: 10-root-discovery-hero-nav-per-card-variants-links*
*Completed: 2026-12-07*
