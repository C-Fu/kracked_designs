---
phase: 07-component-index
plan: 01
subsystem: catalogue-generation
tags: [components.json, components.html, CATL-12, VAL-01]
requires:
  - phase: 05-artifact-registry-public-catalogue-data
    provides: Artifact registry, catalogue.json componentsUrl contract, determinism pattern
  - phase: 06-per-theme-variant-pages
    provides: Generated-listing precedents (shared inline CSS, GENERATED_MARK, static no-JS page)
provides:
  - Committed components.json envelope (203 records: 11 matched, 182 readme-only, 10 html-only, 0 ambiguous) generated from one corpus parse
  - Committed components.html static listing (22 theme sections, seed zero-count)
  - Corruption-only COMPONENT-01/02/03 validation with validate --strict green on the frozen corpus
affects: [phase-08-authoring-workflow]
tech-stack:
  added: []
  patterns:
    - Pure parser/builder + async corpus loader in scripts/lib/components.mjs (one parse feeding JSON, HTML, validation)
    - Registry closure seam: expectedArtifacts(manifest, componentsIndex) fails loud without an index
key-files:
  created:
    - scripts/lib/components.mjs
    - components.json
    - components.html
  modified:
    - scripts/lib/validate.mjs
    - scripts/lib/artifacts.mjs
    - scripts/catalog.mjs
    - scripts/lib/artifacts.test.mjs
    - scripts/lib/variants.test.mjs
key-decisions:
  - "Joins are exact only: normalized CMP-token equality (CMP- prefix required) or verbatim slug equality against the frozen slugify (parenthesized groups stripped); COMP- hooks and numeric UI offsets never join"
  - "Registry renders close over a prebuilt index; a missing index throws instead of rendering a silent empty listing"
requirements-completed: []
duration: same-session
completed: 2026-12-07
coverage:
  - id: D1
    description: "Tracer slice end to end: corpus (READMEs + manifest-page hooks) through one parse into committed components.json (203 = 11/182/10/0) and components.html (22 sections) via the artifact map, covered by generate --check (25 artifacts)"
    verification:
      - kind: tests
        ref: "node scripts/catalog.mjs generate (25 wrote lines) then generate --check exit 0 naming 25 artifacts up to date"
        status: pass
      - kind: tests
        ref: "buildComponentIndex on the real corpus: counts themes 22, components 203, readmeEntries 193, htmlHooks 21, matched 11, readmeOnly 182, htmlOnly 10, ambiguous 0; gundam CMP-01 token match; yumeroom CMP-04 slug match with both page sources; wipeout COMP-01 html-only; seed coverage row all zeros"
        status: pass
    human_judgment: false
  - id: D2
    description: "catalogue.json and index.html byte-identical through the phase generate (SHA-256 E5C1B24B...85B13 / 7235F917...70BA before and after); git diff lists neither file"
    verification:
      - kind: tests
        ref: "Get-FileHash catalogue.json = E5C1B24B6885512CB2974A789CFFACD98B22C61F8807B43A0026A52A69885B13; Get-FileHash index.html = 7235F91757BEDE45B379499151F7FD1357CCC48E0B1DC178DCFACAB094AB70BA (checked before edits and after generate)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Corruption-only validation: COMPONENT-01/02/03 checks exist and stay silent on the frozen corpus; validate --strict exits 0 with 0 errors and 0 warnings with components.html present (marker-generalized loose-root exemption proven live)"
    verification:
      - kind: tests
        ref: "node scripts/catalog.mjs validate --strict exit 0 (0 errors, 0 warnings); node --test scripts/lib/validate.test.mjs 23 pass unmodified"
        status: pass
      - kind: tests
        ref: "Full seven-file suite exit 0: 93 pass, 0 fail (host assertions updated to the 25-artifact set)"
        status: pass
    human_judgment: false
---

# Phase 7 Plan 01: Component Index Tracer Summary

**One corpus parse now produces committed `components.json` (203 records) and a static `components.html` through the Phase 5 registry, with corruption-only validation keeping `--strict` green and both prior public artifacts byte-identical**

## Performance

- **Started:** 2026-12-07
- **Completed:** 2026-12-07
- **Tasks:** 4 (parser/builder/renderers, validation, registry+CLI+first generate, host-test updates)
- **Files modified:** 8 tracked paths (1 new module, 2 generated artifacts, 3 source files, 2 host test files)

## Accomplishments

- `scripts/lib/components.mjs`: frozen exports `slugifyComponentName` (lowercase, parenthesized groups stripped, separator collapse), `parseReadmeComponents` (table rows greedy to the last pipe; gundam numbered list with bullet-joined descriptions; candidate/failure reporting, never throws), `parseHtmlHooks` (attribute-anchored regex excluding selectors, prose, and decoy attributes), `buildComponentIndex` (token/slug joins only, dedupe by namespaced key, first-wins duplicate tokens, D-10 ordering, per-theme coverage, cmpLessThemes/unmatchedHooks as data), `loadComponentCorpus` (non-seed only, missing files become null), both renderers, and `COMPONENTS_CSS` (root tokens verbatim, sizes 32/16/14/12, weights 400/600, spacing multiples of 4, accent confined to the matched badge, accent-2 to links/focus/ambiguous badge).
- Frozen-corpus outcome verified by direct build: **203 records = 11 matched (gundam 7 token + yumeroom 4 slug), 182 readme-only, 10 html-only (yumeroom 3 slugs + wipeout 7 COMP), 0 ambiguous**; 193 README entries, 21 hook groups; `cmpLessThemes` = harry_potter_moodboard_ui, metro_ui, shoes_ui, abstract_brutalist_ui.
- `scripts/lib/validate.mjs`: `checkComponents` emits only COMPONENT-01-duplicate-token / COMPONENT-02-unparseable-row / COMPONENT-03-zero-records errors (corruption only, gaps silent), wired into `collectFindings` as `componentsChecked`; the loose-root exemption is now marker-generalized for any root HTML filename using the imported `GENERATED_MARK` (no duplicated literal).
- `scripts/lib/artifacts.mjs`: expected set grows 23 → 25 (`index.html`, `catalogue.json`, `components.json`, `components.html`, then 21 variants); components renders throw loud when no index was supplied.
- `scripts/catalog.mjs`: generate branch loads the corpus snapshot and builds the index before `expectedArtifacts`; USAGE/header prose names the new artifacts; validate branch unchanged.
- One `generate` wrote `components.json` + `components.html` (25 wrote lines) and rewrote `index.html`, `catalogue.json`, and all 21 `variants.html` byte-identically (git diff lists none of them). `components.html` has exactly 22 `<section id="...">` blocks in manifest order, the GENERATED_MARK comment, seed empty-theme branch with no README link, and zero forbidden-element matches.

## Files Created/Modified

- `scripts/lib/components.mjs` — New corpus parser, join builder, loader, renderers, COMPONENTS_CSS.
- `scripts/lib/validate.mjs` — COMPONENT-01/02/03 corruption check + marker-generalized loose-root exemption.
- `scripts/lib/artifacts.mjs` — `expectedArtifacts(manifest, componentsIndex)` with fail-loud components renders.
- `scripts/catalog.mjs` — Generate-branch corpus wiring + prose.
- `components.json` — Generated envelope (203 records).
- `components.html` — Generated static listing (22 sections).
- `scripts/lib/artifacts.test.mjs` — Expected-set and CLI generate-twice tests updated to 25 artifacts; CLI orphan fixture moved to `seed_ui/variants.html` (see Deviations).
- `scripts/lib/variants.test.mjs` — Real-manifest live-set assertion updated 23 → 25 artifacts (see Deviations).

## Decisions Made

- Registry seam by closure (RESEARCH Pattern 2): `catalog.mjs` builds the index once and the components renders close over it; no async registry refactor, no sync disk reads inside renders.
- Section elements render as `<section id="{folder}" class="theme">` so the UI-SPEC `<section id=` contract greps literally.

## Deviations from Plan

### Auto-fixed Issues

**[Rule 1 - Bug] List-candidate scoping tripped on a prose example line**
- **Found during:** Task 2 (validate suite)
- **Issue:** The frozen candidate regex flagged the existing healthy-test README's example line `1. \`CMP-01 // Header\`` (no bold entry marker) as an unparseable candidate, breaking two pre-existing validate tests that the plan requires to pass unmodified. Per the research scoping rule, a prose trap tripping corruption rule (b) is a scoping bug, not a corpus/test bug.
- **Fix:** List candidates now require the bold opening marker (`\d+[.)]\s+\*\*.*CMP-`) — the gundam entry shape. A row missing only its *closing* markers still counts as a candidate and fails parsing. Real-corpus outcome unchanged (193 entries, gundam 7 parsed, strict green).
- **Files modified:** `scripts/lib/components.mjs`
- **Verification:** `node --test scripts/lib/validate.test.mjs` 23 pass unmodified; real-corpus build still 203 = 11/182/10/0; `validate --strict` exit 0.
- **Committed in:** `0cb18be`

**[Rule 1 - Bug] `variants.test.mjs` pinned the pre-phase 23-artifact set**
- **Found during:** Task 4 (full suite)
- **Issue:** The variants live-set test asserted 23 artifacts and rendered every artifact without an index; both now fail by design (25 artifacts, fail-loud components renders). This host assertion encodes the pre-Phase-7 expected set, which Task 4 is charged with updating.
- **Fix:** Updated only that assertion (25 artifacts, components roots in the expected path list, fixture index built honestly via `buildComponentIndex`) so its variants/seed assertions run unchanged otherwise.
- **Files modified:** `scripts/lib/variants.test.mjs`
- **Verification:** Full seven-file suite 93 pass, 0 fail.
- **Committed in:** `52e5487`

**[Rule 1 - Bug] CLI orphan fixture named a now-expected artifact**
- **Found during:** Task 4 (full suite)
- **Issue:** The CLI missing/orphaned test used `components.json` as its orphan example; after expansion that file is expected, so the planted wrong bytes report as stale, not orphaned.
- **Fix:** The orphan fixture is now `seed_ui/variants.html`, preserving the test's intent (orphans named, plain generate leaves them in place). The fake-artifact-list orphan tests stay byte-identical, as planned.
- **Files modified:** `scripts/lib/artifacts.test.mjs`
- **Verification:** `artifacts.test.mjs` all pass; full suite 93 pass.
- **Committed in:** `52e5487`

---

**Total deviations:** 3 auto-fixed (all Rule 1 scoping/host-assertion corrections against the expanded registry)
**Impact on plan:** No contract change — frozen-corpus counts, hashes, and `--strict` green all hold. The list-candidate scoping refinement is the one judgment call: bold-opening required, missing closing bold still a corruption failure (pinned by Plan 02 fixtures).

## Issues Encountered

None beyond the deviations above. Pre-change hashes matched the plan exactly; post-generate hashes unchanged (`catalogue.json` E5C1B24B…85B13, `index.html` 7235F917…70BA).

## User Setup Required

None.

## Next Phase Readiness

- Ready for 07-02 (Wave 2): the dedicated `components.test.mjs` fixture suite pins both formats, refusals, ambiguity, corruption trio, seed behaviour, renderer contract, and the real-corpus envelope, then the final phase gate.
- Outstanding: CATL-12 / VAL-01 stay open until 07-02 completes (shared requirement IDs across both plans). Long-text visual backstop is deferred to verification phase per the plan.

---
*Phase: 07-component-index*
*Completed: 2026-12-07*

## Self-Check: PASSED
