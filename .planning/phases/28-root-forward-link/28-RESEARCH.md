# Phase 28: Root Forward Link - Research

**Researched:** 2026-12-08
**Domain:** Server-rendered root catalogue markup + CSS (zero dependencies), README documentation, byte-baseline re-pin
**Confidence:** HIGH (every claim below is read or measured from the repo; no external library involved)

## Summary

Phase 28 is a small, surgical change to the root catalogue page: one in-content forward pointer
after the card grid (before the seed note), one README index line, a deliberate `index.html`
regeneration, and a recorded before/after anchor count that closes the v1.1 UI-review
coexistence warning. The only real risk is **byte discipline**: `index.html` is the single
artifact allowed to change, and the milestone byte-baseline test pins `index.html` as
"baseline + one hero hunk", so the phase must re-pin that fixture through its documented
recorder instead of weakening the test.

Measured baseline (this working tree, 2026-12-08):

| Signal | Command | Value |
|---|---|---|
| Components anchors in `index.html` | `(Select-String -Path index.html -Pattern 'href="[^"]*components[^"]*"' -AllMatches).Matches.Count` | **1** (hero nav `Component index`) |
| Components links in `README.md` | `(Select-String -Path README.md -Pattern '\]\([^)]*components[^)]*\)' -AllMatches).Matches.Count` | **0** |
| Artifact gate | `node scripts/catalog.mjs generate --check` | exit 0, **26 artifacts up to date** |
| Test suite | `node --test scripts/lib/` | **504 tests, 502 pass, 2 skipped, 0 fail** |

The v1.1 review measured **0** components anchors on the root page
(`.planning/milestones/v1.1-phases/07-component-index/07-UI-REVIEW.md`, Priority Fix 1 /
Pillar 6); the current baseline is 1 because the hero nav gained `Component index` in v1.2.
The SUMMARY must carry all three numbers (v1.1: 0, this phase before: 1, after: 3; README 0→2)
and mark the coexistence warning resolved.

**Primary recommendation:** One plan, one wave, three tasks (tracer render+README+regenerate →
test pins → byte-baseline re-pin and full gate). No new dependencies, no new page, no mockup
edits.

## User Constraints (from 28-CONTEXT.md)

### Locked decisions (D-01..D-04)

- **D-01:** Root `index.html` gains an unmistakable in-content pointer near the grid: a line
  after the card grid (before the seed note) reading e.g. `Browse the component index →`
  linking `components.html`, plus a compact `components.json` link for tooling. The existing
  hero nav links stay as-is.
- **D-02:** Root `README.md` gains a short "Machine-readable index" line linking
  `components.html` and `components.json` (relative links, GitHub-viewable).
- **D-03:** The UI-review coexistence warning is re-checked with the same measurement (anchors
  whose href/label references components), recorded before/after in the SUMMARY, and marked
  resolved.
- **D-04:** `index.html` (and README.md, which is not an artifact) change; every other
  generated artifact is byte-identical, `generate --check` green.

### UI-SPEC (approved 006c19b) adds only the exact contract

- Markup, copy, CSS rules, placement and the measurement predicate are frozen in
  `28-UI-SPEC.md`; nothing there re-litigates D-01..D-04.
- Anchor counts: `index.html` 1→3, `README.md` 0→2.
- Byte confinement: only `index.html` among artifacts; `README.md` is not an artifact.

### Discretion

- Exact pointer copy/styling within the root theme, placement details, measurement script shape
  (28-CONTEXT.md) — all frozen by the UI-SPEC, which is the approved contract.

## Project Constraints (from AGENTS.md / STACK.md)

- Zero npm dependencies; stock Node.js ESM, built-ins only.
- GitHub Pages serves the repo root byte-for-byte under `.nojekyll`; every `href`/`src` must be
  relative (never a leading `/`) because the site lives at `/kracked_designs/`.
- No mockup HTML may be edited for aesthetics; `generate --check` is the drift gate and the
  committed artifact is the served page.
- PowerShell 5.1 is a first-class shell on this machine: keep commands single-line and avoid
  `||`/`&&`/backticks in inline `node -e` strings.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|---|---|---|---|
| Root pointer markup + CSS | Generator template (`scripts/lib/render.mjs`) | Committed artifact (`index.html`) | Only `renderCatalogue` writes the root page; `index.html` is generated output (D-04). |
| README index line | Documentation (`README.md`) | Baked reader template inside `index.html` | GitHub readers get it directly; the page bakes the same text on regeneration (D-02). |
| Contract pins | Test suite (`scripts/lib/render.test.mjs`) | Generator | Tests import `renderCatalogue`; no runtime JavaScript is involved. |
| Byte baseline | Acceptance fixture (`scripts/lib/fixtures/artifact-baseline.json`) | `scripts/lib/byte-baseline.test.mjs` recorder | The fixture is the milestone regression proof; only the documented recorder writes it. |

## Where the change lands (verified in this tree)

### `scripts/lib/render.mjs` (528 lines)

- `renderCatalogue(manifest, readmes)` at line 108 builds the whole root page.
- Template body: `</main>` at **line 259**, `${seedNote}` at **line 261**,
  `${renderNoscript(...)}` at line 263. The pointer goes exactly between `</main>` and
  `${seedNote}` (UI-SPEC placement lock).
- `seedNote` (line 129) is a non-empty `<p class="seed-note">` in the real corpus (one seed:
  `abstract_brutalist_ui`), so the pointer and the seed note are adjacent in the served page.
- Root `<style>` block: lines 150–229. `.seed-note,.ns-note` is **line 203**; the six new rules
  go after it. No `.forward-note`/`.forward-main`/`.forward-json` class exists today (grep: 0
  matches), so there is no collision.
- The hero nav (`Component index`, line 239) is unchanged.

### `scripts/lib/artifacts.mjs`

- `expectedArtifacts()` maps exactly one artifact to `renderCatalogue`: `index.html` (line 64).
  Changing `render.mjs` therefore changes `index.html` and nothing else among artifacts.

### Root `README.md`

- The README is baked into `index.html` as the reader template for key `root`
  (`render.mjs` line 118 `README.md` raw path, `reader.mjs` corpus). So the README line also
  lands inside `index.html` — still the same single artifact.
- Insertion point per UI-SPEC: directly after `**Live catalogue:**` (line 13) and before the
  `---` separator (line 15).

### `scripts/lib/render.test.mjs` — what is pinned today (do not break)

- Hero nav order `Seeds → Component index → Theme preview → Browse themes` (line 119).
- Real corpus: **46** static markdown anchors carry `data-readme` (line 201) and template keys
  equal anchor keys (line 203). The new anchors must **not** carry `data-readme` (they are not
  baked READMEs), or this set-equality fails.
- **23** baked README templates (line 181), one `<h1>` in chrome, one iframe, two classic
  scripts plus the JSON data script. None of these counts change.
- No test pins the absence of content between `</main>` and the seed note, so the new
  paragraph is additive to the existing pins.

### `scripts/lib/byte-baseline.test.mjs` + `scripts/lib/fixtures/artifact-baseline.json` (the trap)

- The fixture records SHA-256 of **24** pre-existing artifacts and handles `index.html` as an
  **exception**: `INDEX_HUNK = '    <a href="theme-preview.html">Theme preview</a>\n'` and
  `indexHtml.baselineSha256 = sha256(index.html − INDEX_HUNK)`.
- After Phase 28 regenerates `index.html`, `sha256(index − hunk)` no longer equals the recorded
  value → the test fails by design until the fixture is re-recorded with
  `KD_RECORD_BASELINE=1 node --test scripts/lib/byte-baseline.test.mjs` (PowerShell:
  `$env:KD_RECORD_BASELINE=1; node --test scripts/lib/byte-baseline.test.mjs`).
- Re-recording hashes every artifact from disk (all unchanged → identical hashes) and rewrites
  `indexHtml.baselineSha256` + `sourceCommit`. The fixture diff must be reviewed and limited to
  those fields (plus the `recordedFrom` note, which is authored text in the test source).
- Consequence for task order: the full suite is red between Task 1's regeneration and Task 3's
  re-pin. Task 2 verifies only `render.test.mjs`; the full `node --test scripts/lib/` gate runs
  in Task 3 after the re-pin.

## Measurement predicate (D-03, restated from the UI-SPEC)

Count anchors whose `href` references components:

```powershell
# index.html: raw served HTML (Pages serves the committed bytes under .nojekyll).
# The predicate is "anchor href references components"; on this page every href carrying
# components belongs to an anchor (measured 1 = 1 before), so the href count is the anchor count.
(Select-String -Path index.html -Pattern 'href="[^"]*components[^"]*"' -AllMatches).Matches.Count
# README.md: markdown links whose target contains components
(Select-String -Path README.md -Pattern '\]\([^)]*components[^)]*\)' -AllMatches).Matches.Count
```

Expected: `index.html` **1 → 3** (hero nav + `components.html` + `components.json`),
`README.md` **0 → 2** (`components.html` + `components.json`). The baked README markdown inside
`<template>` does not match the index predicate (it is text, not an `<a href>`), so the count is
not inflated by the template store.

The served-HTML check is the raw-file parse: the site is static and `.nojekyll` disables Jekyll,
so the committed `index.html` bytes are what Pages serves. A browser JS-disabled visual check
(and the 320 px overflow check from the UI-SPEC) are declared backstops, not the primary
evidence.

## Architecture Patterns

- **Generator-owned markup:** all root-page markup lives in `renderCatalogue`; never hand-edit
  `index.html` (the `GENERATED_MARK` header says so). Edit `render.mjs`, then
  `node scripts/catalog.mjs generate`.
- **Static, JS-off markup:** the pointer is plain server-rendered HTML outside `<noscript>` and
  outside every `<script>`; no client JS is added.
- **House CSS style:** single-line rules, custom properties (`--accent-2`, `--dim`, `--mono`),
  no media query when `flex-wrap` suffices (UI-SPEC styling lock).
- **Anti-patterns:** adding `data-readme` to non-baked anchors; a leading-slash href; a new
  panel/card/background; editing the mockups; "fixing" the baseline test by deleting the
  exception instead of re-pinning it.

## Common Pitfalls

### Pitfall 1: the byte baseline goes red on purpose

**What goes wrong:** after regeneration the executor sees `byte-baseline.test.mjs` fail and
"fixes" it by editing hashes by hand or removing the `index.html` exception.
**How to avoid:** re-record with `KD_RECORD_BASELINE=1`, review the fixture diff, and keep the
exception mechanism intact (Task 3).

### Pitfall 2: README is baked into index.html

**What goes wrong:** the executor regenerates after editing `render.mjs`, then edits
`README.md` and forgets to regenerate again → `generate --check` reports `index.html` stale.
**How to avoid:** edit both sources first, then regenerate once (Task 1).

### Pitfall 3: `data-readme` on the new anchors

**What goes wrong:** copying the hero nav's pattern or `attrs()` helper adds `data-readme`,
breaking the 46-anchor set-equality test and wiring a reader route to a page that is not baked.
**How to avoid:** plain `<a href>` markup exactly as the UI-SPEC writes it.

### Pitfall 4: leading-slash hrefs

**What goes wrong:** `/components.html` works locally at the server root but 404s on project
Pages.
**How to avoid:** `components.html` / `components.json` relative hrefs; a test asserts no
`href="/`.

### Pitfall 5: PowerShell quoting in the count commands

**What goes wrong:** regex quoting corruption under PowerShell 5.1.
**How to avoid:** single-quoted patterns, no backticks, no `||`; the exact commands above were
run successfully in this session.

### Pitfall 6: whitespace inside the flex paragraph

**What goes wrong:** someone "tidies" the markup onto one line or adds separator glyphs.
**How to avoid:** the UI-SPEC markup is the contract; whitespace text nodes between flex items
are not rendered, and spacing comes from `gap`, not glyphs.

## Test Matrix (frozen)

Additions to `scripts/lib/render.test.mjs` (Task 2):

1. **Placement** — `<p class="forward-note">` occurs once, after `</main>` and before
   `<p class="seed-note">` (manifest with a seed entry), and not inside `<noscript>`.
2. **Exact markup** — the two UI-SPEC anchor strings are present verbatim (primary link with
   `aria-hidden` arrow, JSON link with its `aria-label`, plain-text prefix).
3. **CSS locks** — each of the six exact UI-SPEC rule lines is in the rendered `<style>`.
4. **Anchor count** — exactly 3 anchors whose href contains `components` in the rendered root
   page; the two new ones have no `data-readme`, no `target`/`rel`/`download`, no leading `/`.
5. **README drift** — root `README.md` contains the exact index line and exactly two markdown
   links whose target contains `components` (`components.html`, `components.json`).

Byte-baseline (Task 3): re-record with `KD_RECORD_BASELINE=1`, review the diff, then the full
suite must be green.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|---|---|---|
| A1 | The measurement predicate is "anchor href contains components" for `index.html` and "markdown target contains components" for `README.md`; baseline is 1/0 today (v1.1 measured 0 on index) | Measurement | A different predicate would change the before/after numbers; the SUMMARY must state the predicate and both baselines |
| A2 | Re-recording the byte baseline is the documented refresh path, not a weakened test | Byte baseline | Hand-editing hashes would hide a regression; the recorder is the only sanctioned route |
| A3 | The committed `index.html` is the served HTML (static Pages, `.nojekyll`); the browser JS-off/320 px checks are backstops | Measurement | If a served check were required as primary evidence, a server + browser step would be needed |
| A4 | The UI-SPEC markup/CSS/copy are frozen verbatim | UI-SPEC | Deviating would break the approved contract |

## Open Questions (RESOLVED)

1. **Where exactly does the pointer go?** RESOLVED: between `</main>` (render.mjs line 259) and
   `${seedNote}` (line 261), per the UI-SPEC placement lock.
2. **How does `index.html` stay the only artifact?** RESOLVED: `renderCatalogue` feeds only the
   `index.html` artifact; README changes are baked only into that same page; regenerate once.
3. **How does the byte-baseline test stay honest?** RESOLVED: re-record via `KD_RECORD_BASELINE=1`
   and review the fixture diff (sourceCommit + indexHtml.baselineSha256 + recordedFrom).
4. **What evidence closes the coexistence warning?** RESOLVED: the measured anchor counts
   (index 1→3, README 0→2) plus the v1.1 measurement (0), recorded in the SUMMARY as resolved.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|---|---|---|---|---|
| Node.js | generator, tests | ✓ | v26.13.1 (floor 18) | — |
| `node:test` / `node:assert/strict` | test pins | ✓ | builtin | — |
| Git | baseline fixture `sourceCommit` | ✓ | repo checkout | — |

No missing dependencies. The GSD capability hooks (`loop render-hooks`) and the deterministic
plan-checker probes (`verify-command-paths`, `verify-failure-directions`,
`check.decision-coverage-plan`, `roadmap.annotate-dependencies`) are not registered in the
installed SDK build; those gates were performed in-context (decision coverage D-01..D-04 is
traced in the plan's `must_haves`).

## Security Domain

The change is static markup plus documentation: no input, no script, no storage, no network.
Both links are same-origin relative navigations to committed files. The only threat is a broken
or misleading link target, mitigated by exact-markup and anchor-count tests. No secrets, no
filesystem writes from the page, no privilege boundary.

## Sources

### Primary (HIGH confidence)

- `28-CONTEXT.md` D-01..D-04; `28-UI-SPEC.md` (approved 006c19b) markup/CSS/copy/measurement.
- `scripts/lib/render.mjs` lines 108–292 (template), 150–229 (CSS), 203 (seed-note rule),
  239 (hero nav); `scripts/lib/artifacts.mjs` lines 59–74.
- `scripts/lib/render.test.mjs` lines 119–140, 177–213 (pinned counts); `scripts/lib/byte-baseline.test.mjs`
  lines 36–96, 126–161; `scripts/lib/fixtures/artifact-baseline.json`.
- Root `README.md` lines 13–15 (insertion point); `components.html` line 155 (the house
  `aria-label="Open components.json, …"` pattern).
- `.planning/milestones/v1.1-phases/07-component-index/07-UI-REVIEW.md` (Priority Fix 1,
  Pillar 6) — the coexistence warning and its 0-anchor measurement.
- Live measurements in this session: anchor counts 1/0, `generate --check` 26 artifacts,
  `node --test scripts/lib/` 504 tests (502 pass, 2 skipped, 0 fail), `node --check
  scripts/lib/render.mjs` exit 0.

### Secondary / Tertiary

None needed — no external library, API, or version to verify.

## Metadata

**Confidence breakdown:**
- Placement/markup: HIGH — exact template lines and the approved UI-SPEC.
- Byte confinement: HIGH — one artifact maps to `renderCatalogue`; measured baseline pins.
- Byte-baseline re-pin: HIGH — documented recorder and exception mechanism read from source.
- Measurement: HIGH — commands run this session.

**Research date:** 2026-12-08
**Valid until:** stable (no external dependency to age out)
