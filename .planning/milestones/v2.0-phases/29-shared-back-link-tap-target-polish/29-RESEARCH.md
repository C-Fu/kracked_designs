# Phase 29: Shared Back-Link & Tap-Target Polish - Research

**Researched:** 2026-12-08
**Domain:** Generated-page CSS ownership (back links + chrome links), browser geometry measurement, milestone byte baseline
**Confidence:** HIGH (every claim below is read or measured from this repo; no external library is involved)

## Summary

Phase 29 is one CSS rule source plus one deliberate regeneration of every HTML artifact. The
shared link chrome (back links and standalone chrome links) moves into a single exported
constant, `SHARED_LINK_CSS`, owned by `scripts/lib/reader.mjs`. `READER_CSS` interpolates it
(so `index.html`, `components.html` and all 21 `variants.html` carry it), and
`scripts/lib/theme-preview.mjs` imports the same constant into the tail of `KIT_CSS` (so
`theme-preview.html` carries identical declarations). The three page-specific duplicates
(`.back` in `COMPONENTS_CSS`, `.back` in `BASE_CSS`, `.kit-back` in `KIT_CSS`) are deleted, not
overridden. No markup, text, href or structure changes: the diff is CSS declarations only.

This is the first phase since v1.3 that changes **22 of the 24 pinned baseline artifacts**
(`components.html` + the 21 `variants.html`) plus the `index.html` exception and the unpinned
`theme-preview.html`. The byte fixture must be re-pinned through its documented recorder with a
reviewed diff - never hand-edited, never weakened.

Measured baseline (this working tree, HEAD `149beea`, 2026-12-08):

| Signal | Command | Value |
|---|---|---|
| Artifact gate | `node scripts/catalog.mjs generate --check` | exit 0, **26 artifacts up to date** |
| Test suite | `node --test scripts/lib/` | **509 tests, 507 pass, 2 skipped, 0 fail** |
| `min-height:44px` in `scripts/**/*.mjs` | `Select-String` count | **0** (the rule does not exist yet) |
| `.back{` declaration sites | `Select-String -Path scripts/lib/*.mjs -Pattern '\.back\{'` | **2** (`components.mjs:489`, `variants.mjs:35`) |
| `.kit-back{` declaration sites | same for `.kit-back{` | **1** (`theme-preview.mjs:128`) |
| Live themes (variants pages) | manifest filter | **21** |

STATE.md's gate line still reads the v1.4 close ("362 tests") - it was not updated for v2.0
phases; the 504 figure quoted in Phase 28's research predates Phase 28's five new pins. The
measured suite on HEAD is **509 tests (507 pass, 2 expected skips)** and the plan must use that
number, not an assumed one.

**Primary recommendation:** Two plans, two waves. Plan 01 (wave 1): (1) tracer - shared rule +
duplicate removal + regenerate 24 artifacts, (2) test pins across the four owning test files,
(3) byte-baseline re-pin through the recorder and the full green gate. Plan 02 (wave 2, depends
on 01): the Chromium 320px measurement protocol over all four page families and all 21 variants
pages, filling the D-04 closure record. No new dependencies, no new page, no mockup edits.

## User Constraints (from 29-CONTEXT.md)

### Locked decisions (D-01..D-04)

- **D-01:** One shared back-link rule across page styles: wrapper carries no UA margin
  (`margin: 0`), spacing comes from container padding only; the link gets
  `display:inline-flex; align-items:center; min-height:44px; padding-inline:4px` (44x44 for
  primary back links).
- **D-02:** Every other interactive link in shared chrome (card meta anchors, family variants
  anchors, drawer/theme-bar links, footer links) gets `min-height:24px` via padding
  (inline-block/inline-flex), meeting 24x24 AA at 320px; the flagged 36x18 variants anchor is
  measured >=24px tall afterwards.
- **D-03:** Visual-only: no text/label/structure changes, no horizontal overflow at 320px, and
  only the artifacts whose CSS changed are regenerated; `generate --check` green.
- **D-04:** The UI-review checklist is re-run in a browser and each carried advisory
  (Phase 6/7/10/11/18/19 warnings about margins/tap targets) is recorded resolved or re-opened
  with measurements.

### UI-SPEC (approved 1785510) adds only the exact contract

- Rule ownership: `SHARED_LINK_CSS` in `reader.mjs`; `READER_CSS` interpolates it;
  `theme-preview.mjs` imports it into the end of `KIT_CSS`.
- Rule A (44x44 back links) and Rule B (>=24x24 chrome links) exact selector lists; Rule C is
  the already-compliant evidence set; Rule D is the inline exemption (no change).
- Measurement protocol: Chromium 320x720 over plain HTTP, cache disabled, one page per family
  plus **all 21** variants pages, minimum reported - never a median.
- Test invariants: `READER_CSS`/`KIT_CSS` carry Rules A+B; no `.back{` in page-specific
  stylesheets; no standalone `.kit-back` font-size rule; exactly one `min-height:44px` in the
  source tree; existing type-scale/token-purity tests unchanged.

### Discretion

Which artifact carries which shared rule is fixed by the UI-SPEC surface map; exact CSS text
formatting, test placement and the measurement script shape remain the planner's.

## Project Constraints (from AGENTS.md / STACK.md)

- Zero npm dependencies; stock Node.js ESM, built-ins only - the measurement uses the executor's
  browser tooling, never a committed Playwright dependency.
- GitHub Pages serves the repo root byte-for-byte under `.nojekyll`; every href stays relative.
- No mockup HTML is edited; generated pages are outputs of `scripts/catalog.mjs generate`, and
  `generate --check` is the drift gate.
- `catalogue.json` and `components.json` are byte-identity regression proof - they must not
  change.
- PowerShell 5.1 is a first-class shell: single-line commands, single-quoted regexes, no
  backticks, no `||`.
- The tree is shared with concurrent sessions: never `git add -A`, never revert another
  session's files, commit only this phase's own files by explicit path.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|---|---|---|---|
| Shared link CSS | `scripts/lib/reader.mjs` (`SHARED_LINK_CSS`) | `READER_CSS` interpolation | The module already owns cross-page shared CSS (root tokens, reader rules). |
| Kit consumption | `scripts/lib/theme-preview.mjs` (`KIT_CSS`) | import from `reader.mjs` (already imports `inlineScript` from it) | One source; no new module edge. |
| Duplicate removal | `COMPONENTS_CSS`, `BASE_CSS`, `KIT_CSS` | - | Each property keeps exactly one declaration site. |
| Artifact regeneration | `scripts/catalog.mjs generate` | `scripts/lib/artifacts.mjs` | The only writer of the 26 artifacts. |
| Contract pins | `scripts/lib/*.test.mjs` | - | Source ownership + distribution + no-duplicate invariants. |
| Browser geometry | Executor's Chromium tooling | throwaway `node:http` server | No committed harness; measurement is evidence recorded in the SUMMARY. |
| Byte baseline | `scripts/lib/fixtures/artifact-baseline.json` | `scripts/lib/byte-baseline.test.mjs` recorder | The fixture is the milestone regression proof; only the documented recorder writes it. |

## Where the change lands (verified in this tree)

### `scripts/lib/reader.mjs` (950 lines)

- `READER_CSS` is lines **16-89**, one template literal starting `:root{...}` and ending with a
  `@media (max-width:640px){ .reader-search{...} }` block (lines 87-89).
- `SHARED_LINK_CSS` must be declared **before** `READER_CSS` (template interpolation is
  eager). Insert the exported constant above line 16 and `${SHARED_LINK_CSS}` before the
  closing backtick of `READER_CSS`.
- `READER_CSS` is consumed by `render.mjs:239` (index), `components.mjs:970`,
  `variants.mjs:182`. Nothing else.
- `reader.test.mjs` pins that every `READER_CSS` selector is scoped (no bare tags, lines
  102-108), the type scale stays 32/16/14/12px and 400/600 (lines 110-117), and only
  allowlisted selectors touch `var(--accent)` (lines 133-154). `SHARED_LINK_CSS` declares no
  colour, so it passes all three; `.page > header > p:first-child` is not a bare tag selector
  after the test's pseudo-strip.

### `scripts/lib/theme-preview.mjs` (1004+ lines)

- `import { inlineScript } from './reader.mjs';` is line **28** - extend it with
  `SHARED_LINK_CSS`; no new module edge and no cycle (`reader.mjs` imports only `html.mjs`
  and `markdown.mjs`).
- `KIT_CSS` is lines **116-289**, ending with the mobile media query. Interpolate
  `${SHARED_LINK_CSS}` after that block, before the closing backtick.
- `.kit-back{font-size:14px}` is line **128** - delete it.
- `theme-preview.test.mjs` pins token purity (lines 382-403: no hex, no rgb/hsl, no custom
  property, only `--kd-*` vars, radius/font-family rules), the 4-size/2-weight scale (lines
  405-417) and 4px-multiple spacing (lines 419-427). `SHARED_LINK_CSS` has no colour, no
  `font-family`, no `border-radius`; its only type is 14px/400 and its only spacing is
  `padding-inline:4px` + `margin:0` - all pass.

### `scripts/lib/components.mjs` / `scripts/lib/variants.mjs`

- `.back{font-size:14px;font-weight:400;line-height:1.5;text-decoration:none}` at
  `components.mjs:489`; `.back{font-size:14px;line-height:1.5;text-decoration:none}` at
  `variants.mjs:35`. Both are deleted whole-line.
- Both pages wrap the back link in `<header><p><a class="back" ...>` directly under
  `<div class="page">` (`components.mjs:866-867,974`; `variants.mjs:108-109,186`), so
  `.page > header > p:first-child{margin:0}` is the exact wrapper reset. The UA `p` margin is
  16px 0 today - the measured drift in Phases 6/7.

### `scripts/lib/render.mjs` - NO CHANGE

The root page's Rule B selectors (`.hero nav a`, `.variants`, `.card-actions a`, `.ns-list a`)
already live in a page that embeds `READER_CSS` (`render.mjs:239`); the rule rides in from
`reader.mjs`. Adding it to `render.mjs` would create a second declaration site - a pitfall, not
a task.

### `scripts/lib/artifacts.mjs`

`expectedArtifacts()` (lines 59-74) maps 26 artifacts: `index.html`, `catalogue.json`,
`components.json`, `components.html`, `theme-preview.html` and 21 `<theme>/variants.html`.
Only the 24 HTML ones change in this phase.

### `scripts/lib/byte-baseline.test.mjs` + `scripts/lib/fixtures/artifact-baseline.json` (the trap)

- The fixture pins SHA-256 for **24** baseline artifacts (3 root: `components.html`,
  `catalogue.json`, `components.json` + 21 variants pages), treats `index.html` as an
  exception (`INDEX_HUNK = '    <a href="theme-preview.html">Theme preview</a>\n'`,
  `indexHtml.baselineSha256 = sha256(index.html - hunk)`), and records `theme-preview.html`
  as the only new artifact.
- After Phase 29 regenerates, **22 of 24** baseline hashes change (`components.html` + 21
  variants); `catalogue.json`/`components.json` stay byte-identical; `index.html`'s exception
  baseline changes; `theme-preview.html` is unpinned.
- Re-pin only with `$env:KD_RECORD_BASELINE=1; node --test scripts/lib/byte-baseline.test.mjs`,
  then review the diff: exactly those 22 artifact entries, `sourceCommit`, and
  `indexHtml.baselineSha256` may change (the `recordedFrom` note is authored text). Any
  `catalogue.json`/`components.json` hash change means the phase broke the regression proof.
- The suite is red between the regeneration and the re-pin; that is by design (Phase 28
  documented the same trap).

## The shared rule (exact source contract)

```css
.back,.kit-back{display:inline-flex;align-items:center;min-height:44px;padding-inline:4px;font-size:14px;font-weight:400;line-height:1.5;text-decoration:none}
.page > header > p:first-child{margin:0}
.meta a,.sources a,.theme-readme a,.actions a,.variants,.hero nav a,.card-actions a,.ns-list a,.kit-appbar nav a,.kit-breadcrumb a,.kit-card footer a,.kit-alert a,.kit-empty a{display:inline-flex;align-items:center;min-height:24px}
```

Cascade notes (verified by reading each stylesheet):

- No existing rule for these selectors declares `display`, `min-height` or `padding-inline`;
  Rule B is purely additive. The existing declarations on `.meta a`, `.actions a`,
  `.hero nav a`, `.variants` etc. set colour/decoration/font only.
- Rule A replaces the deleted `.back` rules; nothing else declares them.
- `.kit-back` keeps `a{color:var(--kd-accent)}` from `KIT_CSS`; the shared rule only removes its
  rest-state underline (approved UI-SPEC) and adds block size.
- `.page > header > p:first-child` specificity (0,2,2) beats the UA `p` margin (0,0,1);
  `:first-child` ignores whitespace text nodes.
- `.kit-footnote a`, `.reader-search` etc. are not matched by Rule B (deliberate - Rule D).

## Measurement protocol (D-04 / success criteria 1-2)

Serve the repo over plain HTTP (never `file://`), open Chromium at **320x720**, cache
disabled, and record `getBoundingClientRect()` width/height/top plus computed `min-height` and
`display` for every listed selector. For the back links also record the parent's computed
margin-top/right/bottom/left. Report the minimum across elements and across the 21 variants
pages.

Throwaway stock-Node server (no dependency; run from the repo root, stop with Ctrl+C):

```powershell
node -e "const http=require('http'),fs=require('fs'),path=require('path');http.createServer((q,s)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const f=path.join(process.cwd(),u);fs.readFile(f,(e,b)=>{if(e){s.statusCode=404;s.end('404');return}s.writeHead(200,{'content-type':f.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream'});s.end(b)})}).listen(8123,()=>console.log('http://127.0.0.1:8123/'))"
```

Measurement expression (run in the page, one page at a time; the executor's browser tooling -
Playwright Chromium via MCP - evaluates it):

```js
() => {
  const sels = ['.back', '.kit-back', '.meta a', '.sources a', '.theme-readme a', '.actions a',
    '.variants', '.hero nav a', '.card-actions a', '.ns-list a', '.kit-appbar nav a',
    '.kit-breadcrumb a', '.kit-card footer a', '.kit-alert a', '.kit-empty a', '#theme-select'];
  const out = {};
  for (const sel of sels) {
    const els = [...document.querySelectorAll(sel)];
    if (!els.length) continue;
    out[sel] = els.map((el) => {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      const p = el.parentElement ? getComputedStyle(el.parentElement) : null;
      return { w: r.width, h: r.height, top: r.top, right: r.right, display: cs.display,
        minHeight: cs.minHeight,
        parentMargin: p ? [p.marginTop, p.marginRight, p.marginBottom, p.marginLeft] : null };
    });
  }
  out.__page = { scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth };
  return out;
}
```

Thresholds per the UI-SPEC: rows 1-2 (`.back` on components and all 21 variants) height and
width >= 44, parent margins all `0px`, rect top = 16px at 320 (the `.page` padding at <=640px);
row 3 (`.kit-back`) height/width >= 44; rows 4-8 every listed chrome selector >= 24px tall (the
`.variants` anchor keeps width >= 36); `#theme-select` >= 24 (measured 48 today); every page
`scrollWidth <= 320` and no chrome rect `right > 320`.

The closure record (D-04) is the UI-SPEC's 9-row table filled with measured values in the
SUMMARY: resolved rows name the measured minimum; re-opened rows (`18` h3 line-height/accent
overuse, `19` `scroll-padding-top`) record their measurement as remaining debt.

## Common Pitfalls

### Pitfall 1: a second declaration site

**What goes wrong:** adding the rule to `render.mjs` (or re-declaring `.back` in a page
stylesheet) because the root page's selectors "belong" there. Each property must have exactly
one declaration site; the source tree must contain exactly one `min-height:44px`.

**How to avoid:** source of truth is `SHARED_LINK_CSS` only; delete the three duplicates;
assert one occurrence on disk.

### Pitfall 2: the `.kit-back{` substring trap

**What goes wrong:** a test `assert.ok(!KIT_CSS.includes('.kit-back{'))` fails after the fix,
because the shared compound selector `.back,.kit-back{` contains `.kit-back{`.

**How to avoid:** assert the *standalone rule* is gone - count `.kit-back{` occurrences in
`KIT_CSS` is 1 and that occurrence is inside `SHARED_LINK_CSS`; or assert no rule selector
equal to `.kit-back` exists outside it.

### Pitfall 3: the byte baseline goes red on purpose

**What goes wrong:** "fixing" the baseline test by hand-editing hashes or deleting the
`index.html` exception after the deliberate regeneration.

**How to avoid:** re-record via `KD_RECORD_BASELINE=1`; review that only the 22 HTML artifact
hashes + `sourceCommit` + `indexHtml.baselineSha256` changed.

### Pitfall 4: committing generated artifacts as "planning"

**What goes wrong:** a planning commit sweeps the regenerated artifacts (execution output) or
another session's changes.

**How to avoid:** the plan-phase commit adds only phase-29 planning files by explicit path;
regeneration and baseline commits belong to the executor's own plan commits.

### Pitfall 5: measuring at file:// or with a stale cache

**What goes wrong:** iframe/fetch origin rules differ under `file://` and Pages CDN caches can
serve stale CSS; the UI-SPEC requires plain HTTP with cache disabled.

**How to avoid:** the throwaway `node:http` server above + cache disabled in the browser
context.

### Pitfall 4b: assuming the old test count

**What goes wrong:** writing "504 tests" or "362 tests" into a `fails_when` and then the
summary is wrong. Measured today: 509 tests (507 pass, 2 skipped).

**How to avoid:** state the measured baseline in the plan and re-run before pinning.

### Pitfall 6: PowerShell quoting in verify commands

**What goes wrong:** regex quoting corruption under PowerShell 5.1.

**How to avoid:** single-quoted patterns, no backticks, no `||`; keep `node -e` scripts on one
line.

## Test Matrix (frozen)

| # | File | Pin |
|---|---|---|
| 1 | `reader.test.mjs` | `SHARED_LINK_CSS` is exported; Rule A selector set is exactly `.back,.kit-back`; Rule B selector set equals the UI-SPEC list exactly; `READER_CSS` contains it exactly once |
| 2 | `reader.test.mjs` | The source tree (`scripts/lib/*.mjs` minus `*.test.mjs`) contains exactly one `min-height:44px` |
| 3 | `reader.test.mjs` | All 24 HTML artifacts contain `SHARED_LINK_CSS` exactly once (distribution proof across index, components, theme-preview, 21 variants) |
| 4 | `components.test.mjs` | `COMPONENTS_CSS` contains no `.back{` declaration |
| 5 | `variants.test.mjs` | `VARIANTS_CSS` contains no `.back{` declaration |
| 6 | `theme-preview.test.mjs` | `KIT_CSS` contains `SHARED_LINK_CSS`; no standalone `.kit-back` rule remains; existing token-purity/type/spacing pins still pass |

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|---|---|---|
| A1 | The measured suite baseline is 509 tests (507 pass, 2 skipped, 0 fail) on HEAD `149beea` | Summary | A wrong baseline in `fails_when` makes the gate claim dishonest; re-run before pinning |
| A2 | The byte-baseline recorder is the documented refresh path; a Phase 29 re-pin changes 22 artifact hashes + sourceCommit + index exception | Byte baseline | Hand-editing hides a regression; the recorder is the only sanctioned route |
| A3 | Rule B can live in READER_CSS for the root page because index.html embeds READER_CSS | Ownership | Adding it to render.mjs would duplicate the rule |
| A4 | The executor has Chromium tooling (Playwright MCP) as in prior v1.4 phases; the repo gets no dependency | Measurement | Without a browser, geometry evidence would be uncollectable and the phase would stop at a checkpoint |
| A5 | The UI-SPEC exact rules/selector lists are frozen contract | All | Deviating breaks the approved UI-SPEC |

## Open Questions (RESOLVED)

1. **Where does the shared rule live?** RESOLVED: `SHARED_LINK_CSS` in `reader.mjs`, interpolated
   by `READER_CSS` and by `KIT_CSS` (UI-SPEC rule ownership).
2. **Does render.mjs change?** RESOLVED: no - root Rule B selectors ride in via READER_CSS.
3. **How many artifacts change?** RESOLVED: all 24 HTML artifacts (`index.html`,
   `components.html`, `theme-preview.html`, 21 `variants.html`); the two JSON envelopes stay
   byte-identical.
4. **What is the test baseline?** RESOLVED: 509 tests (507 pass, 2 skipped), measured today.
5. **How is D-04 closed?** RESOLVED: the UI-SPEC's 9-row closure table filled with measured
   values in the SUMMARY, plus the no-overflow page checks.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|---|---|---|---|---|
| Node.js | generator, tests, throwaway server | yes | v26.13.1 (floor 18) | - |
| `node:test` / `node:assert/strict` | test pins | yes | builtin | - |
| Git | baseline `sourceCommit`, visual-only diff | yes | repo checkout | - |
| Chromium via executor browser tooling | D-04 geometry measurement | per runtime (Playwright MCP used in v1.4) | - | Stop at a checkpoint if absent |

No npm install is needed or allowed. GSD capability hooks (`loop render-hooks`) are not
registered in the installed SDK build, so the drift/security/pattern-mapper gates do not
dispatch; the deterministic checker probes are performed in-context if `gsd-sdk` does not
expose them.

## Validation Architecture

Not applicable: `workflow.nyquist_validation` is `false` in this project's config, so no
VALIDATION.md is required and the plan is not scored on Nyquist dimensions. Test coverage is
still pinned by the Test Matrix above and the full-suite gate.

## Security Domain

The change is static CSS plus one generated-artifact regeneration: no input, no script, no
storage, no network. The only credible threats are tampering with generated bytes (mitigated by
`generate --check` and the reviewed baseline re-pin) and supply chain (no dependency is added).
No secrets, no filesystem writes from the pages, no privilege boundary.

## Sources

### Primary (HIGH confidence)

- `29-CONTEXT.md` D-01..D-04; `29-UI-SPEC.md` (approved 1785510) rule ownership, Rule A-D,
  measurement protocol and closure table.
- `scripts/lib/reader.mjs` 16-89 (`READER_CSS`); `scripts/lib/theme-preview.mjs` 28 (import),
  116-289 (`KIT_CSS`), 128 (`.kit-back`), 442-486 (kit chrome markup);
  `scripts/lib/components.mjs` 476-533 (`COMPONENTS_CSS`), 489 (`.back`), 866-871 (header);
  `scripts/lib/variants.mjs` 22-58 (`BASE_CSS`), 35 (`.back`), 108-117 (header);
  `scripts/lib/render.mjs` 172-239 (root CSS + READER_CSS), 246-253 (hero nav).
- Tests read in full or by section: `reader.test.mjs` 30-154, 536-556; `theme-preview.test.mjs`
  382-427; `variants.test.mjs` 352-378; `byte-baseline.test.mjs` 1-161;
  `fixtures/artifact-baseline.json`.
- `scripts/lib/artifacts.mjs` 59-74; `scripts/catalog.mjs` 195-224.
- UI reviews for the carried advisories: `06-UI-REVIEW.md`, `07-UI-REVIEW.md`,
  `10-UI-REVIEW.md`, `11-UI-REVIEW.md`, `18-UI-REVIEW.md`, `19-UI-REVIEW.md` (milestone dirs).
- Live measurements this session: `generate --check` green (26 artifacts);
  `node --test scripts/lib/` 509 tests (507 pass, 2 skipped, 0 fail); `min-height:44px` count 0;
  `.back{` 2 sites; `.kit-back{` 1 site; 21 live themes.

### Secondary / Tertiary

None needed - no external library, API or version is involved.

## Metadata

**Confidence breakdown:**
- Ownership/placement: HIGH - exact lines read, approved UI-SPEC.
- Test interactions: HIGH - each constraining test read.
- Byte baseline: HIGH - recorder and exception mechanism read; fixture state inspected.
- Measurement: HIGH for the protocol; the browser tool itself is runtime-provided.

**Research date:** 2026-12-08
**Valid until:** stable (no external dependency to age out)
