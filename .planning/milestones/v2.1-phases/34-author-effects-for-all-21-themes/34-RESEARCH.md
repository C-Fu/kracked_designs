# Phase 34: Author Effects for All 21 Themes - Research

**Researched:** 2026-12-09
**Domain:** Authored per-theme effect data, data-acceptance gates, preview signature readout, a reviewed byte-baseline re-record and browser UAT in a zero-dependency static catalogue
**Confidence:** HIGH for the engine/pins/recorder mechanics (every file read this session); MEDIUM for the per-theme aesthetic assignment (design judgement, recorded with rationale)

## Summary

Phase 34 is the one byte-moving event of milestone v2.1: after Phases 31-33 shipped the effect vocabulary, declaration renderer, base layer, preview surfaces and complete page wiring while moving no bytes, this phase fills `themes.json` with authored `effects` for all 21 themes and lets the wired renderers move exactly the 24 HTML artifacts. The engine contract is already complete and frozen: `EFFECT_SPEC` declares 4 families / 9 fields, `EFFECT_PATHS` is the one ordered flatten every consumer iterates, `EFFECT_CAPS` carries the exported safety caps, `resolveEffects` canonicalises to 2 decimals and `renderEffectDeclarations` maps strengths linearly through the caps without clamping.

The work has five distinct halves, each with a measured seam: (1) the authored vectors themselves - a design statement per theme, README-led, with one strictly-greatest signature family, at most 3 active families, at most 0.60 strength and at least 3 flat themes including `metro_ui`; (2) the data-acceptance gates G1-G8 in a new `scripts/lib/effects.data.test.mjs`; (3) the existing pins that silently assume the real theme file is neutral - six assertion sites across three test files break the moment data is authored and must be superseded deliberately; (4) one signature caption in the preview's effects strip, derived from the already-baked `KD_EFFECTS` map and never from `KD_THEMES` (the editor/export path is token-only); (5) exactly one `KD_RECORD_BASELINE=1` recorder run whose reviewed diff names 24 HTML artifacts while `catalogue.json`/`components.json` stay byte-identical, plus the full 21-theme browser sweep.

**Primary recommendation:** Author all 21 vectors in one plan alongside the gates and the six successor pins, keep the signature caption in a parallel plan (no file overlap), regenerate and re-record in a third plan, and run the 21-theme browser sweep last. The per-theme family mix is judgement; the eight gates are the only objective acceptance - never weaken a gate to make an assignment pass.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Authored effect vectors | Static data (`themes.json`) | Theme engine (`themes.mjs` resolves/validates) | The data is the deliverable; the engine already owns derivation and caps (Phase 31/32). |
| Sparsity / signature / band gates | Test-time Node (`scripts/lib/effects.data.test.mjs`) | Real manifest + real theme file | D-03 says the gates ship as data in tests, driven by the real files. |
| Signature caption | Browser / Client (preview page script) | Static render (Node, default theme) | Constant DOM updated on switch; the default theme is server-rendered so the page is complete without JS. |
| Byte baseline | Test-time Node (`byte-baseline.test.mjs`) | Git working tree | One recorder run, reviewed diff; the fixture is the regression proof. |
| 21-theme browser sweep | Browser (Playwright) | Static HTTP server | D-05 is a measured demonstration; `file://` is not acceptable for the final QA. |

## User Constraints (from CONTEXT.md)

<user_constraints>

### Locked Decisions (verbatim, 34-CONTEXT.md)

#### Authoring method
- **D-01:** Per theme: read its README design-language section and mockup character, pick **one signature family** (the most characteristic), then at most 2 supporting families at low strength. Values justified per theme in the SUMMARY rationale table (like v1.4's token rationale).
- **D-02:** Authored strengths stay in the lower half of the scale (≤ 0.6), enforced as a test on the data: visual punch comes from *which* families are active, never from magnitude near the cap.

#### Sparsity & duplicates
- **D-03:** Data-driven sparsity gate in tests: exactly one signature family per non-zero theme (the family with its highest strength); active families ≤ 3 (active = any strength > 0 or non-default enum); at least N themes with zero effects (e.g. `metro_ui` + 2+ others); and a **duplicate-vector warning** that fails naming both themes when two themes' resolved effect vectors are identical.

#### Baseline diff & UAT
- **D-04:** One baseline re-record through the documented recorder at the end of the phase; the reviewed diff must name **exactly the 24 HTML artifacts** (root, components, theme-preview, 21 variants) and show `catalogue.json`/`components.json` byte-identical. Any extra path fails review.
- **D-05:** Browser UAT: Playwright over HTTP sweeping **all 21 themes** through the switcher, asserting `data-theme` changes, effect vars update, overlays present, zero console errors; captures for representative themes recorded gitignored.

### Claude's Discretion (verbatim)
- The actual per-theme family assignment and strength values (authoring judgement, recorded with rationale).
- Exact N for the zero-effect minimum and duplicate-vector comparison details within D-03.
- UAT harness details per STATE tooling notes.

### Deferred Ideas (OUT OF SCOPE)
- Legibility validator + pause control (Phase 35).
- Real CRT curvature (EFFECT-07, v2).

</user_constraints>

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| none | ROADMAP Phase 34 declares **Requirements: None (authored data; EFFECT-01..05 are delivered by the engine, layer, wiring and safety phases)**. | Plans carry `requirements: []`; the phase's acceptance is the eight data gates plus the byte event, not a requirement id. |

## Standard Stack

### Core

| Technology | Version | Purpose | Why Standard |
|------------|---------|---------|--------------|
| Stock Node.js ESM | v26.13.1 on this machine (project floor 18) | Authoring validation, gates, recorder, generation | Zero-dependency constraint; every script already runs on built-ins only. |
| `node:test` + `node:assert/strict` | built-in | Data gates, successor pins, byte baseline | The repo's only test framework (562 tests at HEAD). |
| Shipped theme engine (`scripts/lib/themes.mjs`) | HEAD `ec1da3f` | Vocabulary, resolve, render, caps, page slice | Never re-derive `EFFECT_SPEC`/caps in tests - import them. |
| Shipped preview kit (`scripts/lib/theme-preview.mjs`) | HEAD `ec1da3f` | Strip, baked `KD_EFFECTS`, route `apply()` | The caption extends this file only. |
| Playwright (MCP in this runtime) | session-provided | D-05 browser sweep over HTTP | Already the runtime's browser tooling; captures are scratch. |
| `git` | 2.55.0.windows.5 | The reviewed diff and the recorder's `sourceCommit` | The only review channel for the byte event. |

### Supporting

| Technology | Purpose | When to Use |
|------------|---------|-------------|
| `node:http` (inline one-liner) or any zero-config static server | Serve the repo root for UAT | D-05's "over HTTP" requirement; never `file://` for the final sweep. |
| `node:fs/promises`, `node:path`, `node:url` | Read/write JSON and README evidence | Every script. |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Inline gate helpers in `effects.data.test.mjs` | A shared `scripts/lib/effects-gates.mjs` module | A second production module for test-only logic violates the one-file data-suite pattern (`themes.data.test.mjs` is self-contained). |
| Deriving the caption in the page script | Baking a per-theme signature map | A baked map is simpler but departs from the UI-SPEC's "updated in `apply()` from a baked `KD_EFFECTS` map". A serialized single derivation keeps both consumers honest. |
| `npx playwright` ad hoc | Playwright MCP | Either is acceptable; the MCP is already present in this runtime, `npx` downloads a browser. |

**Installation:** nothing to install. Zero npm dependencies; no `package.json` is added.

## Measured Facts (read this session, HEAD `ec1da3f`)

### The effect vocabulary

From `scripts/lib/themes.mjs:389-407` (`EFFECT_SPEC`, verbatim values):

- `box.style`: enum `['hard', 'soft', 'bevel']`, default `soft`; `box.corner`: enum `['sharp', 'rounded']`, default `sharp`.
- `crt.scanlines` cap `{ alpha: 0.15 }`; `crt.glow` cap `{ blurPx: 10 }`; `crt.bloom` cap `{ alpha: 0.1 }`.
- `grain.noise` cap `{ alpha: 0.08 }`; `grain.vignette` cap `{ alpha: 0.25 }`.
- `motion.kind`: enum `['flicker', 'roll', 'pulse']`, default `pulse`; `motion.intensity` cap `{ opacitySwing: 0.05, maxHz: 0.5 }`.

That is 4 families and 9 paths (`EFFECT_PATHS`, `themes.mjs:416-420`). `EFFECT_CAPS` holds exactly the six strength paths (`themes.mjs:452-459`). `resolveEffects` returns the complete shape in `EFFECT_PATHS` order and validates by name (`themes.mjs:588`); `isNeutralEffects` compares every path to `EFFECT_DEFAULTS` (`themes.mjs:612`); `renderEffectDeclarations` emits each base value, every enum flag, rebaked tokens and cap-mapped paint/motion with no clamp (`themes.mjs:649-690`).

### The data at HEAD

`themes.json`: 21 themes, `defaultTheme: "imperial_ui"`, **zero themes carry an `effects` key**. `mockups.json` orders the 21 live folders; `themeEntries` returns them in that order. `node scripts/catalog.mjs validate --strict`: 0 errors, 0 warnings, `themes 21 checked`. `generate --check`: 26/26 up to date. Full suite: **562 tests, 560 pass, 2 expected skips**.

### The 26 artifacts

`byte-baseline.test.mjs:101-115` pins it: 26 artifacts = 2 JSON envelopes (`catalogue.json`, `components.json`) + **24 HTML** (`index.html`, `components.html`, `theme-preview.html`, 21 × `<folder>/variants.html`). The fixture hashes 24 `artifacts` entries (the 2 JSON + `components.html` + 21 variants), records `index.html` as an exception hunk, and lists `theme-preview.html` under `newArtifacts` (`artifact-baseline.json:6-40`).

## What Breaks When the Real Theme File Stops Being Neutral

Every row below is a live assertion in the tree today; each fails the moment `effects` is authored in the real `themes.json`. Successors are a planning requirement, not an option - a red suite between authoring and re-record is otherwise unattributable.

| # | File:lines | Today's assertion | Why it breaks | Successor |
|---|-----------|-------------------|---------------|-----------|
| 1 | `scripts/lib/themes.data.test.mjs:166-167` | `Object.keys(tokens)` deep-equals `[...TOKEN_KEYS]` | Every theme object now carries `effects` | Pin `[...TOKEN_KEYS, 'effects']` (the ARCHITECTURE.md:313 prediction); assert every theme has it |
| 2 | `scripts/lib/themes.test.mjs:1464-1466` | `renderPageEffectCss(realThemes, key)` is `''` for every key and `undefined` | The global gate is now open for the real file | Assert a non-empty slice with the right selector for a themed key and for a flat key (flat emits its complete defaults); the neutral proof stays on a neutral fixture (`themes.test.mjs:1513-1517`) |
| 3 | `scripts/lib/page-effects.test.mjs:153-160` | Variants page with the real theme file byte-equals the no-themeFile render and contains no `kdfx` | Real data now emits a slice | Run the same claim on a **neutral clone** (`structuredClone(ctx.themeFile)` with every `effects` deleted) |
| 4 | `scripts/lib/page-effects.test.mjs:177-185` | Every page render with the real file byte-equals the no-themeFile render | Same | Neutral clone |
| 5 | `scripts/lib/page-effects.test.mjs:199-203` | `renderThemePreview(manifest, realThemeFile)` equals the committed `theme-preview.html` | Committed bytes are stale until the phase's single regeneration | Keep byte identity as `generate --check` in the byte-moving plan; in the authoring plan assert determinism and the 21-block structure (a deliberate successor, never a silent weakening) |
| 6 | `scripts/lib/page-effects.test.mjs:276-284` | Real-file pages contain no `kdfx`; `pageTheme(realFile)` equals the default | Same | Neutral clone for the no-residue claim; `pageTheme` real-file assertion is still valid |

Also note: `theme-preview.test.mjs:656-674` reads the real file but only asserts structure (21 options/blocks) and determinism - it keeps passing. `variants.test.mjs` uses `realThemes` only for path lists - it keeps passing. `byte-baseline.test.mjs` fails by design until the single re-record.

## The One Byte-Moving Event (D-04) - recorder mechanics

1. `byte-baseline.test.mjs:62` is the recorder: it runs only under `KD_RECORD_BASELINE=1` and writes `scripts/lib/fixtures/artifact-baseline.json` with `sourceCommit` from `git rev-parse --short HEAD`, `algorithm`, `recordedFrom`, `refresh`, 24 hashed `artifacts`, the `indexHtml` exception hunk and `newArtifacts: ["theme-preview.html"]`.
2. `recordedFrom` is a **literal in the test source** (`byte-baseline.test.mjs:77-80`): it must be edited to describe this phase (the UI-SPEC's "recordedFrom/refresh notes describing this phase") *before* the single run, or the fixture diff carries a stale story.
3. `sourceCommit` advances at run time; `indexHtml.exceptionHunk` is unchanged (`    <a href="theme-preview.html">Theme preview</a>` occurs exactly once, asserted at line 90).
4. Exactly one run: `$env:KD_RECORD_BASELINE=1; node --test scripts/lib/byte-baseline.test.mjs` (PowerShell). A second run is a failed review, not a retry.
5. Review with `git diff`: 24 changed HTML paths plus the fixture and `recordedFrom` edit; `catalogue.json`/`components.json` must show zero diff. Then `generate --check` (26/26) and the full suite green.

## Signature Readout Design (UI-SPEC, one derivation)

- The caption is one `<p class="kit-note" id="effects-signature" data-signature="…" data-active="…">` directly after the `data-effect` rows inside the effects strip (`renderTokenStrip`, `theme-preview.mjs:377-407`). No new section, control or colour.
- `KD_EFFECTS` already bakes `path -> formatEffectValue` per theme (`theme-preview.mjs:1069-1094`) and `updateEffects` already reads it (`theme-preview.mjs:850-866`). The caption must read the same map; `KD_THEMES` stays token-only for the editor and its export.
- One pure derivation decides the signature: family strength = max numeric path in the family; a family is active if any strength > 0 or any enum differs from its default; signature = the active family with the strictly greatest positive strength, else the first active family in fixed order `box, crt, grain, motion`; flat = no active family. The same function source serves Node (server render of the default theme) and the page script (serialize it, like `THEME_CONTRAST_JS`), so there is no second implementation to drift.
- Exact copy: themed `Signature: <Family> · active: <Family>[, <Family>]`; flat `Signature: none · flat by design` with `data-signature="none"` and `data-active=""`. Family display names fixed: `Box`, `CRT`, `Grain`, `Motion`.
- `apply()` gains exactly one `updateSignature(next)` beside `updateEffects(next)` after the `data-theme` write (`theme-preview.mjs:1014-1023`). No new listener, history writer or storage.
- The editor note gains the one amendment: `Effects follow the selected theme, not these edits. The export covers tokens only.`

## Browser UAT Harness (D-05)

- Serve the repo root over plain HTTP (`node -e` one-liner or any static server) and open `/theme-preview.html` with the runtime's Playwright tooling.
- Execute the UI-SPEC's 12-row matrix: cold default, 21-theme sweep, `--kdfx-*` computed values vs baked emitted values and caps, strip agreement, overlay computed opacities (scanlines `html::before`, bloom `body::before`, grain+vignette `body::after`), motion `getAnimations()`, deep links, Back/Forward, console errors, 320px, five isolation captures, editor desync.
- Extend row 10 with a 200% zoom pass: the UI-SPEC's five `backstop` considerations (box specimen, CRT panel, grain card overflow; box/CRT label long-text) need wired visual evidence or they route to `human_needed`.
- The 21-row sweep table is generated from `themes.json` at execution time (never hand-typed) and appended to the UAT plan's SUMMARY. Captures and scratch scripts are gitignored - `.playwright-mcp/` is currently untracked and absent from `.gitignore`, so the plan adds it.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Enumerating effect fields | `Object.keys(authored.effects)` | `EFFECT_PATHS` | The schema can drift; the ordered flatten cannot (the repo's one canonical-flatten pattern). |
| Caps in tests | A second numeric table | `EFFECT_CAPS` | One exported source for CSS, tests and the Phase 35 legibility validator. |
| Resolution / canonicalisation | A test-local rounder | `resolveEffects`, `round2` | Same code the renderer runs; 2-decimal canonical form. |
| Signature derivation for the page | A second hand-written formula in the route body | One function, serialized for the page | Two implementations drift; the UI-SPEC's row 4 exists to catch exactly that. |
| Baseline recording | Copying hashes by hand | `KD_RECORD_BASELINE=1 node --test scripts/lib/byte-baseline.test.mjs` | The documented recorder is the only sanctioned path. |
| Browser driving | A hand-rolled driver | Playwright MCP | Already the runtime's tooling. |

## Common Pitfalls

1. **Leaving a real-file neutrality pin behind.** The suite goes red for two unrelated reasons (a stale pin and a stale baseline) and the failure becomes unattributable. Reconcile all six rows in the same plan as the authoring.
2. **A gate that passes vacuously.** With all-neutral data G2/G5/G6/G7 pass for the wrong reason. G6 must assert ≥ 3 distinct signatures, and G4 must name `metro_ui`; running the gate file against the pre-authoring data should fail G4/G6 (a deliberate red-before-green check the plan records).
3. **A signature tie or an accidental supporting-family signature.** A supporting family with a bigger numeric than the signature family flips the identity silently. Gate G2 must name both families.
4. **Clamping by stealth.** `motion.intensity = 1` hits the duration floor exactly; values above the cap would clamp. Authoring stays ≤ 0.60 and G7 compares emitted values to the cap formula, not to a magic constant.
5. **`effects` leaking into `KD_THEMES`.** The editor and export assume token-only. The caption reads `KD_EFFECTS`; a grep pin proves `updateSignature` never mentions `KD_THEMES`.
6. **A second recorder run or a weakened byte test.** Never edit hashes by hand; never lower `assert.equal(baselinePaths.length, 24)`.
7. **Rationale drift.** A quote that is not verbatim, longer than 140 chars, or elided fails review; a row that restates the numbers fails the "why this is the theme" intent. Self-check each row by grep against its README.
8. **Editing mockups or envelopes.** No mockup HTML is touched; `catalogue.json`/`components.json` must be byte-identical after the event.
9. **Flat themes judged twice.** All flat themes share the neutral vector; G5 must exempt them or it fails every pair of flat themes.

## Code Examples

Neutral clone for the successor pins (measured pattern, `page-effects.test.mjs` context helper):

```js
const neutralFile = structuredClone(ctx.themeFile);
for (const key of Object.keys(neutralFile.themes)) delete neutralFile.themes[key].effects;
```

Gate skeleton (imports the shipped engine, never re-declares the vocabulary):

```js
import { EFFECT_PATHS, EFFECT_SPEC, EFFECT_DEFAULTS, EFFECT_CAPS, resolveEffects, isNeutralEffects, round2, loadThemes } from './themes.mjs';

const themesFile = await loadThemes(root);
const resolvedOf = (key) => resolveEffects(key, themesFile.themes[key].effects);
const strengthOf = (resolved, family) => Math.max(0, ...EFFECT_PATHS
  .filter((path) => path.startsWith(`${family}.`) && EFFECT_SPEC[family][path.split('.')[1]].kind === 'strength')
  .map((path) => resolved[family][path.split('.')[1]]));
```

Recorder (PowerShell, exactly once):

```powershell
$env:KD_RECORD_BASELINE=1; node --test scripts/lib/byte-baseline.test.mjs
```

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | No subagent-spawning tool exists in this runtime, so the researcher, planner and checker roles run inline in one context (Phase 27/30/31/32/33 precedent, recorded in 33-01-PLAN assumptions). | All | Role separation lost; mitigated by writing RESEARCH.md before plans and running the checker pass adversarially afterwards. |
| A2 | Baseline suite is 562 tests (560 pass, 2 host skips) at HEAD `ec1da3f`. | Measured Facts | A stale count in a plan's assumption line only. |
| A3 | `themes.json` has 21 themes and zero `effects` keys at HEAD. | Measured Facts | The gates' red-before-green claim. |
| A4 | Playwright MCP is available in the executing session; otherwise `npx playwright` ad hoc (never committed). | UAT | The sweep needs a fallback; no repo dependency may be added. |
| A5 | The per-theme family assignment is judgement; the eight gates are the only objective acceptance. | Summary | A weak-but-legal assignment passes gates; the rationale table is the review surface. |

## Open Questions (RESOLVED)

1. **Which existing pins assume the real file is neutral?** RESOLVED: six assertion sites - `themes.data.test.mjs:166-167`, `themes.test.mjs:1464-1466`, `page-effects.test.mjs:153-160`, `:177-185`, `:199-203`, `:276-284`. Supersede with neutral clones plus real-file "now emitted" assertions; byte identity stays with `generate --check`.
2. **Where does the signature derivation live?** RESOLVED: one pure function in `theme-preview.mjs`, used by the Node server render and serialized into the route script; a test asserts its result for all 21 themes equals a fresh derivation from `KD_EFFECTS`.
3. **How many flat themes and which?** RESOLVED: at least 3 including `metro_ui` (locked example); the exact set is authored judgement whose READMEs must support flatness, recorded in the rationale table.
4. **Does every theme carry an `effects` key?** RESOLVED: yes - flat themes carry `{}` - so roadmap criterion 1's "all 21 themes carry authored effects" is literal and the exact-key pin is `[...TOKEN_KEYS, 'effects']`.
5. **Which UAT tooling?** RESOLVED: Playwright MCP over a plain HTTP server; `.playwright-mcp/` added to `.gitignore`; the 21-row table generated from `themes.json`.
6. **How is the fixture refresh kept to one run?** RESOLVED: edit the `recordedFrom` literal first, run the recorder once, review `git diff`, then `generate --check` + full suite.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | Everything | ✓ | v26.13.1 | Project floor 18 |
| git | Reviewed diff, recorder `sourceCommit` | ✓ | 2.55.0.windows.5 | - |
| Playwright tooling | D-05 sweep | ✓ (MCP in this runtime) | session-provided | `npx playwright` ad hoc, never committed |
| npm packages | - | not needed | - | Constraint: zero dependencies |

**Missing dependencies with no fallback:** none.
**Missing dependencies with fallback:** none blocking.

## Security Domain

No new trust boundary exists in this phase: effect values are authored data validated by the Phase 31 engine (`validateEffects` rejects unknown families/fields, out-of-range or non-finite strengths, injection canaries and `__proto__` by name, and enums map to engine-owned constants - never the authored string). Phase 34 adds tests and preview copy only; ASVS V5 (input validation) stays owned by the engine.

## Sources

### Primary (HIGH confidence - read this session)
- `scripts/lib/themes.mjs` - `EFFECT_SPEC` 389-407, `EFFECT_PATHS` 416-420, `EFFECT_DEFAULTS` 423-432, `EFFECT_VARS` 435-437, `EFFECT_FLAG_VARS` 440-449, `EFFECT_CAPS` 452-459, `validateTheme` 271-291, `renderEffectDeclarations` 649-690, `EFFECTS_CSS` 709-769, `renderThemeCss` 1106-1134, `renderPageEffectCss` 1175-1205.
- `scripts/lib/theme-preview.mjs` - strip 377-407, baked `KD_EFFECTS` 1069-1096, `updateEffects` 850-866, `apply` 1014-1023, route 1035-1062.
- `scripts/lib/themes.data.test.js` 158-174; `scripts/lib/themes.test.mjs` 1424-1539; `scripts/lib/page-effects.test.mjs` 153-284; `scripts/lib/byte-baseline.test.mjs` 62-176; `scripts/lib/fixtures/artifact-baseline.json`.
- `.planning/phases/34-author-effects-for-all-21-themes/34-CONTEXT.md`, `34-UI-SPEC.md`; `.planning/ROADMAP.md` § Phase 34; `.planning/phases/33-page-application-wiring/33-VERIFICATION.md`.
- `.planning/research/SUMMARY.md`, `ARCHITECTURE.md` (Pattern 6 at 183-189, `themes.data.test.mjs` successor at 313), `FEATURES.md`, `PITFALLS.md`.
- Local measurements: `node scripts/catalog.mjs validate --strict` (0/0, themes 21 checked); `generate --check` (26/26); full suite 562 tests (560 pass, 2 skips); 21 themes / 0 effects keys.

### Secondary (MEDIUM confidence)
- Per-theme README design-language sections (21 files) - the material-language evidence for the family assignment; the assignment itself is design judgement.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - zero dependencies, everything already shipped.
- Architecture / pins / recorder: HIGH - every line read and measured this session.
- Aesthetic assignment: MEDIUM - README-led judgement, gated by data tests.

**Research date:** 2026-12-09
**Valid until:** 30 days (stable repo, frozen engine).
