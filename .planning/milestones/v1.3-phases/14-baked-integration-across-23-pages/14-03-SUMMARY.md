---
phase: 14-baked-integration-across-23-pages
plan: 03
subsystem: ui
tags: [root-catalogue, viewer-coexistence, reader, cross-page-invariant, page-weight]

# Dependency graph
requires:
  - phase: 14-baked-integration-across-23-pages
    provides: corpus helpers, artifact-map threading and the components surface from 14-01/14-02
provides:
  - index.html with 23 manifest-ordered README templates, 46 enhanced anchors and the viewer/drawer coexistence guard
  - root successor contract and the cross-page artifact invariant over all 25 artifacts
  - measured page-weight evidence (D-08)
affects: [15-deep-link-routing-history]

actuals:
  tokens: 42000
  tasks: 3
  commits: 2

tech-stack:
  added: []
  patterns: [two-overlay-single-owner, chrome-scoped-counts, cross-page-invariant]

key-files:
  created: []
  modified:
    - scripts/lib/render.mjs
    - scripts/lib/render.test.mjs
    - scripts/lib/artifacts.test.mjs
    - index.html

key-decisions:
  - "Reader script is emitted first on root because guardEscape uses stopImmediatePropagation, which only stops listeners registered later; the viewer keydown handler also early-returns while #reader is open."
  - "The viewer Prompt anchor stays static-plain; data-readme/data-readme-section are set in open() from the manifest-backed folder, so the raw href remains the no-JS fallback."
  - "Every document-wide count and duplicate-id scan is scoped to the chrome slice before the template store; template content is inert and cloned one at a time."
  - "Page weight is recorded as accepted evidence, not capped: generate --check pins the exact bytes."

patterns-established:
  - "Two overlays, one owner per concern: reader owns Esc while open, viewer owns its shortcuts otherwise, refcounted lock restores the viewer's inline overflow."
  - "Cross-page invariant: one test renders all 25 artifacts from the same loaders as the CLI and proves the reader/template contract plus JSON byte identity."

requirements-completed: [READ-01, BAKE-02]

coverage:
  - id: D1
    description: "Root page bakes 23 READMEs in manifest order and turns all 46 page-level markdown links into data-readme anchors with their raw hrefs kept"
    requirement: READ-01
    verification:
      - kind: unit
        ref: "scripts/lib/render.test.mjs#real corpus: 23 manifest-ordered templates with page-relative raw paths, after the viewer, before the first script (D-03, D-04)"
        status: pass
      - kind: unit
        ref: "scripts/lib/render.test.mjs#real corpus: anchor/template set equality, markdown hrefs, dynamic Prompt wiring (D-01, D-02)"
        status: pass
      - kind: integration
        ref: "scripts/lib/artifacts.test.mjs#cross-page invariant: all 23 pages bake their reachable set and both JSON envelopes equal the committed bytes"
        status: pass
    human_judgment: false
  - id: D2
    description: "Viewer/drawer coexistence: reader first, viewer guarded, Prompt deep-links to original-prompt"
    requirement: READ-03
    verification:
      - kind: unit
        ref: "scripts/lib/render.test.mjs#real corpus: reader script before the catalogue script, JSON data between, viewer guarded (D-05)"
        status: pass
    human_judgment: false
  - id: D3
    description: "All retired root pins succeeded; counts and duplicate ids scoped to the chrome slice"
    verification:
      - kind: unit
        ref: "scripts/lib/render.test.mjs#real corpus: counts and duplicate ids are scoped to the chrome slice; per-template ids are inert (D-07)"
        status: pass
      - kind: unit
        ref: "node --test scripts/lib/ (280 tests: 279 pass, 1 host skip)"
        status: pass
    human_judgment: false
  - id: D4
    description: "Page weight measured and recorded; final gate green (validate --strict, generate --check, JSON byte identity)"
    requirement: BAKE-02
    verification:
      - kind: integration
        ref: "node scripts/catalog.mjs validate --strict + node scripts/catalog.mjs generate --check + git diff --exit-code -- catalogue.json components.json"
        status: pass
    human_judgment: false

duration: 15min
completed: 2026-12-07
status: complete
---

# Phase 14 Plan 03: Root + weight Summary

**The root catalogue now bakes all 23 reachable READMEs, every page-level markdown link opens the drawer in place, the viewer survives underneath with single-owner Esc, and the final gate records the accepted page weight.**

## Performance

- **Duration:** ~15 min
- **Started:** 2026-12-07T15:46:00+08:00
- **Completed:** 2026-12-07T16:01:00+08:00
- **Tasks:** 3
- **Files modified:** 3 source/test files + index.html

## Root wiring

- Template keys: `['root', 'references', ...21 live themes by order]` = 23; raw paths `README.md`, `references/INDEX.md`, `<folder>/README.md`; link bases `''`, `references`, `<folder>`.
- Anchors (46 static markdown hrefs over 23 unique targets): 3 hero links (the formula link carries `data-readme-section="the-prompt-formula"`), 21 card README links, 21 noscript README links, 1 seed-note references link. The viewer Prompt anchor is wired in `open()` with `data-readme=<folder>` and `data-readme-section="original-prompt"`.
- Layout: one style block (page CSS then `READER_CSS`); body page content, then 23 newline-separated templates, the drawer shell, the reader script, the JSON data script, then the catalogue script.
- Script order: reader (`inlineScript(READER_CORE_JS)`) → JSON data → catalogue client; the client keydown handler returns while `#reader` is open.

## Task Commits

1. **Task 1: tracer - root page bakes 23 READMEs and wires every markdown anchor plus the viewer Prompt** - `252f478` (feat)
2. **Task 2: successor invariants - root contract and the cross-page artifact invariant** - `264258b` (test)
3. **Task 3: final gate - validate strict, measure page weight and record the evidence** - this SUMMARY commit (docs; no source edits)

## Successor pin map (old pin -> new pin)

| Retired pin | Successor |
|---|---|
| one classic root script (+ JSON) | exactly two classic scripts: reader first, catalogue second; JSON data between; order pinned by `showModal` < `catalogue-data` < `JSON.parse(...)` |
| whole-document h1/badge/id/href counts | same counts on the chrome slice before the template store; per-template ids asserted inert and legal |
| duplicate-id scan over the document | chrome slice must have no duplicate id; each theme template has one `original-prompt`; `first_order_ui`'s repeated `Prompt` h4s legally yield `prompt-1` |
| hero nav exact anchors | unchanged text/href, now also carrying `data-readme` |
| one iframe exists | unchanged: the template store is inert, still exactly one lazy viewer iframe |
| empty manifest smoke | plus the empty corpus render: no template, no dialog, exactly one classic script |
| expected-set paths only | cross-page invariant renders all 25 artifacts from the CLI loaders and pins per-page script/template counts, anchor/template equality and JSON byte identity against the committed files |

## Measurements (D-08, final)

Command used (run from the repo root, Node v26.13.1):

```
node C:\Users\C-Fu\AppData\Local\Temp\opencode\sizes.cjs
```

with the script:

```js
const fs = require('fs');
const path = require('path');
const manifest = JSON.parse(fs.readFileSync('mockups.json', 'utf8'));
const sizes = [];
const add = (label, file) => sizes.push([label, fs.statSync(file).size]);
add('index.html', 'index.html');
add('components.html', 'components.html');
add('gundam_ui/variants.html', 'gundam_ui/variants.html');
add('wipeout_ui/variants.html', 'wipeout_ui/variants.html');
add('README.md', 'README.md');
add('references/INDEX.md', 'references/INDEX.md');
let themes = 0;
for (const e of manifest.mockups) {
  if (e.status === 'seed') continue;
  const f = path.join(e.folder, 'README.md');
  if (fs.existsSync(f)) { const n = fs.statSync(f).size; themes += n; sizes.push([f, n]); }
}
for (const [k, v] of sizes) console.log(`${k}\t${v}`);
console.log(`theme README total\t${themes}`);
```

| Artifact / input | 14-RESEARCH baseline | Measured now | Delta |
|---|---|---|---|
| `index.html` | 96,721 B | **437,866 B** | **+341,145 B** |
| `components.html` | 201,793 B | **529,486 B** | **+327,693 B** |
| `gundam_ui/variants.html` | 5,083 B | **28,711 B** | **+23,628 B** |
| `wipeout_ui/variants.html` (largest variants page) | 7,286 B | **35,584 B** | **+28,298 B** |
| README corpus | 235,806 B | **235,806 B** | 0 (unchanged) |

Per-README raw sizes (bytes): `README.md` 11,550; `references/INDEX.md` 2,545; themes 221,711 total - cyberpunk_ui 10,614, first_order_ui 16,082, gundam_ui 7,460, harry_potter_moodboard_ui 7,600, metro_ui 7,424, shoes_ui 7,933, teenage_engineering_ui 9,908, yumeroom_ui 11,005, tape_deck_ui 10,975, blueprint_cad_ui 11,089, financial_audit_ui 12,080, appliance_ui 12,164, executive_briefing_ui 11,353, imperial_ui 11,713, telemetry_rack_ui 11,029, irix_ui 11,242, plc_hmi_ui 11,229, stratcom_ui 10,674, rackmount_ui 9,264, wipeout_ui 12,043, cyberpunk_light_ui 8,830.

No cap is imposed: the weight is accepted and `generate --check` pins the exact bytes from here on.

## Final gate

| Gate | Result |
|---|---|
| `node --test scripts/lib/` | **280 tests: 279 pass, 1 skip** (above the 262 baseline) |
| `node scripts/catalog.mjs generate --check` | **25/25 artifacts up to date** |
| `node scripts/catalog.mjs validate --strict` | **0 errors, 0 warnings** |
| `git diff --exit-code -- catalogue.json components.json` | **0** (byte-identical) |
| `git diff --exit-code -- mockups.json` | **0** |
| `git status --porcelain` | only the three source/test files, the 23 regenerated HTML pages and phase-14 planning files - no mockup HTML, no mockups.json |

## Decisions Made

- Reader first is load-bearing on root, not cosmetic.
- Prompt wiring stays dynamic in `open()`; static markup keeps the raw href only.
- Weight is evidence, not a budget.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- All 23 generated pages integrate the shared reader; Phase 15 can build history routing on top of the existing `#readme/...` contract without re-baking.
- Weight grew ~5.5x on root/components; accepted by D-08. If it ever matters, READMEs can be trimmed or the drawer could load fragments on demand - both are content/product decisions, not correctness gaps.

---
*Phase: 14-baked-integration-across-23-pages*
*Completed: 2026-12-07*
