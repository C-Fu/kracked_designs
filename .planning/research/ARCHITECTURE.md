# Architecture Research: v2.3 Theme Expansion

**Domain:** Static generated-artifact catalogue (zero-dependency Node generators, one pure theme engine, GitHub Pages from the repo root) extended with a planned-theme shelf and a 17-theme intake
**Researched:** 2026-12-10
**Confidence:** HIGH for the integration points, invariants and count pins (read from the committed source); MEDIUM for the planned-file schema details and the batch grouping (design proposals, to be pinned in phase planning)

This document covers **only the new v2.3 integration**: the planned-theme data source, the root shelf, `upcoming.html`, and the promotion of 17 themes (16 planned concepts + the `abstract_brutalist_ui` seed) into the live catalogue. The existing architecture is taken as given and unchanged: pure render modules in `scripts/lib/`, a thin CLI in `scripts/catalog.mjs`, stock Node only, and 26 committed artifacts drift-checked by `generate --check` (`scripts/lib/artifacts.mjs:61-76`). The data-file naming (`planned-themes.json`, `planned.mjs`, `upcoming.mjs`) follows the parallel stack research (`.planning/research/STACK.md`).

---

## Standard Architecture

### System Overview

v2.3 adds **one data source and one artifact**, and otherwise only widens existing edges. The theme engine is not modified.

```
                 planned-themes.json                mockups.json
                 (16 concepts + order)          (38 entries: live + seed)
                          │                              │
                          ▼                              ▼
        ┌──────────────────────────────────────────────────────────┐
        │  planned.mjs  (pure leaf, mirrors themes.mjs)            │
        │    validatePlannedShape / validatePlannedFile            │
        │    plannedEntries(manifest, plannedFile)                 │
        │      = seeds (manifest status "seed") ∪ planned rows     │
        │        sorted by order, then id                          │
        └────────────┬────────────────────────────┬────────────────┘
                     │                            │
                     ▼                            ▼
              render.mjs                   upcoming.mjs
        (root shelf section)          (upcoming.html renderer)
                     │                            │
                     ▼                            ▼
        ┌──────────────────────────────────────────────────────────┐
        │  artifacts.mjs  expectedArtifacts(...)                    │
        │   index.html · catalogue.json · components.json ·        │
        │   components.html · theme-preview.html · upcoming.html ·  │
        │   <live folder>/variants.html  × N live themes            │
        └──────────────────────────┬───────────────────────────────┘
                                   │
                     generate ─────┴───── generate --check
                                   │
                                   ▼
              fixtures/artifact-baseline.json  (re-recorded ONCE)
```

**Acyclic invariant (unchanged):** `planned.mjs` imports only `node:` builtins (and, if it reuses them, `manifest.mjs` constants); `render.mjs` and `upcoming.mjs` may import it; it never imports them back. `themes.mjs` stays a leaf and knows nothing about planned themes.

### Component Responsibilities (what v2.3 adds or changes)

| Component | v2.3 status | Responsibility | Integration point |
|-----------|-------------|----------------|-------------------|
| `planned-themes.json` | **NEW (root data)** | The 16 planned concepts: `{ schemaVersion: 1, planned: [...] }`; each row `{ id (= future folder), title, subtitle, density, tags, palette, order }` | Read only by `planned.mjs` |
| `scripts/lib/planned.mjs` | **NEW (pure leaf)** | Shape constants, named failures (`PlannedError`), `loadPlanned(rootDir)` (the one disk access), `plannedEntries(manifest, plannedFile)` merge, `validatePlannedFile` drift checks | Exported into `render.mjs`, `upcoming.mjs`, `validate.mjs`, `catalog.mjs` |
| `scripts/lib/upcoming.mjs` | **NEW (renderer)** | `renderPlannedShelf(entries)` (shared by root and upcoming page) and `renderUpcomingPage(manifest, plannedFile, themeFile)` | Called from `render.mjs` and `artifacts.mjs` |
| `upcoming.html` | **NEW artifact** | Standalone shelf page with per-theme `id="<id>"` anchors, back link to `index.html` | Registered in `ROOT_GENERATED_NAMES` (`artifacts.mjs:29-35`) and `expectedArtifacts` (`:61-76`) |
| `scripts/lib/render.mjs` | **MODIFIED** | New optional `plannedFile` parameter; renders the shelf section into `index.html`; replaces the seed note | `renderCatalogue` (`render.mjs:109-135`), body (`:264-272`) |
| `scripts/lib/artifacts.mjs` | **MODIFIED** | Add `'upcoming.html'` to the root names; append the `upcoming.html` entry; thread `plannedFile` into `renderCatalogue` | `artifacts.mjs:29-35, 61-76` |
| `scripts/lib/validate.mjs` | **MODIFIED** | One `checkPlanned` pass beside `checkThemes` (`validate.mjs:577+`), a `plannedThemes` summary counter, named PLAN findings | `collectFindings` (`:643-684`) |
| `scripts/catalog.mjs` | **MODIFIED** | Load `planned-themes.json` in `generate` and thread it through `expectedArtifacts` (`catalog.mjs:195-224`); optional `--from-planned` drain in `add` (`:226-347`) | generate / add |
| `themes.json` | **MODIFIED (data)** | 21 → 38 entries: 10 tokens + effect vector per new theme | Must cover exactly the live set (`themes.mjs:1132-1168`) |
| `mockups.json` | **MODIFIED (data)** | `abstract_brutalist_ui` seed → live; 16 new live entries (orders 23-38) | Manifest shape (`manifest.mjs:57-162`) |
| `<id>_ui/index.html` × 17 | **NEW** | Single-file mockups (Tailwind v3 Play CDN + Google Fonts, `data-component` hooks) | CHK-04 self-containment (`validate.mjs:169-203`) |
| `<id>_ui/README.md` × 17 | **NEW** | House-format READMEs (`scaffold` skeleton, holes filled) | CHK-08 (`validate.mjs:332-400`) |
| `scripts/lib/planned.test.mjs`, `upcoming.test.mjs` | **NEW** | Contract, merge, guard and renderer tests | `node --test scripts/lib/` |
| Count-pin tests (12 files, listed under Staging) | **MODIFIED** | 21→38 themes, 26→44 artifacts, 22→38 entries, 244→N components | see Staging invariants |
| `index.html`, `catalogue.json`, `components.json`, `components.html`, `theme-preview.html`, 38 `variants.html` | **REGENERATED** | Drift-checked output | `generate --check` |
| `README.md`, `references/INDEX.md`, `llms.txt` | **MODIFIED (docs)** | Theme table + seed paragraph; seed row status; `upcoming.html` link | house docs |
| `scripts/lib/fixtures/artifact-baseline.json` | **RE-RECORDED ONCE** | Milestone acceptance fixture | `byte-baseline.test.mjs:70-107` |

**No engine change is warranted.** `themes.mjs` already has the exact-coverage contract that keeps planned themes out; the shelf is a data + page concern.

---

## Recommended Project Structure

```
/
├── planned-themes.json           # NEW: the 16 planned concepts (hand-authored)
├── mockups.json                  # MODIFIED: seed promoted, 16 new entries
├── themes.json                   # MODIFIED: 38 token sets
├── upcoming.html                 # NEW generated artifact
├── scripts/
│   └── lib/
│       ├── planned.mjs           # NEW: data contract + merge + drift checks
│       ├── planned.test.mjs      # NEW
│       ├── upcoming.mjs          # NEW: shelf + upcoming page renderer
│       ├── upcoming.test.mjs     # NEW
│       ├── render.mjs            # MODIFIED: shelf section
│       ├── artifacts.mjs         # MODIFIED: upcoming artifact
│       ├── validate.mjs          # MODIFIED: checkPlanned
│       └── fixtures/
│           └── artifact-baseline.json   # RE-RECORDED once, at acceptance
├── submarine_sonar_ui/           # NEW theme folders (16) + abstract_brutalist_ui/index.html
│   ├── index.html
│   └── README.md
└── abstract_brutalist_ui/        # MODIFIED: gains index.html + README.md
```

### Structure Rationale

- **Root data file, not a manifest extension:** `mockups.json` entries must exist on disk (CHK-02, `validate.mjs:88-133`), and a seed must carry ≥1 reference (CHK-03-seed-empty, `:121-131`). A planned concept has neither a folder nor references. A new `status: "planned"` would ripple through `STATUSES` (`manifest.mjs:21`), the live predicate, the public catalogue counts and every docs check for a purely display concern.
- **Not in `themes.json`:** its envelope is exact-set `{ defaultTheme, themes }` (`themes.mjs:1098-1125`) and its keys must exactly cover the live set (`:1132-1148`). A planned theme there fails `THEME-02` immediately and can never be switched to (there is no manifest entry to preview).
- **Two modules, not one:** `planned.mjs` is the data contract (mirrors `manifest.mjs`/`themes.mjs`), `upcoming.mjs` is page rendering (mirrors `variants.mjs`/`theme-preview.mjs`). One shelf renderer shared by root and `upcoming.html` guarantees the two surfaces cannot disagree.
- **`id` is the future folder name:** the house convention is `id === folder` (`mockups.json:5-6`); one field now means the planned id validates against `FOLDER_RE` (`validate.mjs:20`) so promotion can always create that folder.

---

## Data Flow

### Shelf data flow (planned source → root shelf + upcoming.html)

```
planned-themes.json ──loadPlanned──┐
                                   ├─► plannedEntries() ──► [{ id, title, subtitle, density,
mockups.json (status:"seed") ──────┘                          tags, palette, source, order }]
                                                                    │
                     ┌──────────────────────────────────────────────┤
                     ▼                                              ▼
       render.mjs → <section class="shelf" id="upcoming">   upcoming.mjs → upcoming.html
       inside index.html (server-rendered anchors)         (one anchored card per entry)
                     │                                              │
                     ▼                                              ▼
             baked into index.html                        registered artifact:
             (no fetch, works file:///JS-off)              checked by generate --check
```

- The shelf is **static server-rendered HTML** (plain anchors), like the existing cards and `<noscript>` list (`render.mjs:74-89`). No `fetch`, no baked JSON, no filter/search participation.
- Shelf cards must **not** reuse `article.card` / `data-folder` / `data-density` (`render.mjs:53`): the root filter script and the iframe viewer key off those, and a planned theme has no previewable page. Use a distinct `shelf-card` class and link `upcoming.html#<id>`, never `#/<folder>/<page>`.
- The seed source is the manifest (`status === "seed"`), so when `abstract_brutalist_ui` is promoted its shelf card disappears with no bookkeeping. The planned rows drain explicitly.
- `upcoming.html` uses the default page theme (`renderPageThemeCss(themeFile)` with no key) and the shared link chrome. It must emit `GENERATED_MARK` (`render.mjs:25`) in its first 2 KB, or CHK-03 reports it as a loose root mockup (`validate.mjs:147-163`).

### Promotion data flow (planned → seed → live)

```
planned-themes.json row
      │ 1. author <id>_ui/index.html (+ optional references/)
      │ 2. catalog.mjs scaffold  → README skeleton (TODO(author): holes)
      ▼
<id>_ui/ on disk
      │ 3. catalog.mjs add --folder <id>_ui ...   → mockups.json entry (status live)
      │ 4. delete the planned row                  (same commit)
      │ 5. author themes.json entry (10 tokens + effects)
      ▼
validate --strict ──► generate ──► generate --check
      │
      ▼
index.html · upcoming.html · theme-preview.html · components.html/json ·
catalogue.json · <id>/variants.html   (all regenerated)
```

- **Seed step is optional.** A planned theme becomes a seed only if reference material arrives before the mockup (`abstract_brutalist_ui` is already there). The seed path is already scripted: `catalog.mjs add` on a seed folder with pages present flips `status` to `live` (`authoring.mjs:401-402`).
- **Promotion is atomic across two files:** `mockups.json` (pages + status) and `themes.json` (token set). Doing one without the other fails by name: missing theme → `THEME-02 ... missing theme`, extra theme → `THEME-02 ... extra theme` (`validate.mjs:520-530`).
- **Generation is read-only over sources.** Never drain the planned row inside `generate`; that would make `--check` meaningless.

### Artifact-map registration

| Concern | Change |
|---------|--------|
| `ROOT_GENERATED_NAMES` (`artifacts.mjs:29-35`) | add `'upcoming.html'` so the orphan scanner knows it |
| `expectedArtifacts` (`artifacts.mjs:61-76`) | add `{ path: 'upcoming.html', render: (m) => renderUpcomingPage(m, plannedFile, themeFile) }`; pass `plannedFile` into `renderCatalogue` |
| Signature | append `plannedFile` after `themeFile`; every call site updates: `scripts/catalog.mjs:203`, `byte-baseline.test.mjs:64,155,167`, `artifacts.test.mjs:125,147,151,166-167,350`, `variants.test.mjs:69,335,489`, `page-effects.test.mjs:81`, `components.test.mjs:1068,1078` |
| `checkArtifacts` (`artifacts.mjs:114-135`) | unchanged: byte-compares the expected set and flags orphans |

---

## Theme Engine Coverage: Exact-Set Interaction With Planned Themes

The engine's coverage rule is the reason planned themes can never live in `themes.json`:

1. **The live predicate** (`themes.mjs:1087-1096`): `status !== 'seed' && pages.length > 0`. Planned themes are not manifest entries, so they are invisible to it. A seed is invisible until its `pages` array is non-empty.
2. **Exact coverage** (`themes.mjs:1132-1168`): `themes.json` keys must equal the live folder set. Missing and extra are reported together. This is the atomicity enforcer for promotion.
3. **Enumeration** (`themes.mjs:1200-1210`): `themeEntries` feeds the preview's `<select>` and per-theme blocks. Planned themes never appear there, which is correct: they have nothing to preview.
4. **`pageTheme` falls back silently to the default** for an unknown key (`themes.mjs:1286-1289`). Therefore `upcoming.html` must call `renderPageThemeCss(themeFile)` with no key (explicit default). Never pass a planned id as a page key: it would look themed while proving nothing.

**Consequences to encode in phase plans:**

- Do **not** pre-author token sets for planned themes "so they're ready". That fails `THEME-02 extra` today and gains no rendering.
- The contrast gate has zero exemptions (`MATRIX` at `themes.mjs:306-315`, `CONTRAST_EXEMPTIONS` empty at `:323`). Every new theme must pass all 8 pairs by design. Light concepts (bookshop, botanical, coffee bar, art deco) are the highest-risk batch; author tokens early in their batch and run `validate --strict` before the mockup polish.
- Adding a theme entry for a planned id and forgetting its manifest entry produces exactly one named failure, which is the guard working as intended.

---

## Drift Guards

`planned.mjs` owns named failures (same style as `ThemeError`), and `validate.mjs` classifies them into findings:

| Code | Rule | Why |
|------|------|-----|
| `PLAN-01-invalid-data` | File missing, unparseable, or shape-invalid (exact top-level keys `{schemaVersion, planned}`; per-row required fields; density enum; hex palette; string tags; numeric order) | `upcoming.html` cannot render without it; fail loudly like `THEME-01` |
| `PLAN-02-live-overlap` | `planned ids ∩ live theme folders = ∅` | The milestone guard: a promoted theme must drain in the same commit |
| `PLAN-03-duplicate-id` | Planned ids are unique within the file | Two shelf cards for one future folder is ambiguous |
| `PLAN-04-id-convention` | Every id matches `FOLDER_RE` (`validate.mjs:20`) | The id becomes a real folder at promotion |
| `PLAN-05-seed-overlap` (recommend) | `planned ids ∩ seed folders = ∅` | The merge already includes seeds; a planned row for a seed would double-render. If the author prefers rows to survive seedification, replace this error with deterministic seed-wins de-duplication (STACK.md's variant) and document it once |

- **PLAN-02/05 reuse `liveThemeFolders(manifest)` and the manifest seed filter**, so the guard and the renderer share one definition of each set.
- **Existing checks already cover the rest of the lifecycle:** a planned folder on disk without a manifest entry is `CHK-03-unlisted-folder` (`validate.mjs:136-145`); a manifest entry without its folder is `CHK-02-missing-folder` (`:88-97`); a live folder without tokens is `THEME-02`.
- **`generate` runs the same `validatePlannedFile` before building the artifact map** (like `validateThemeFile` is shared by generate and validate), so a bad planned file can never reach `upcoming.html`.
- **No auto-drain in `generate`.** If the manual drain proves error-prone across 17 promotions, add a thin `catalog.mjs promote --folder <id>` (or `add --from-planned`) that writes `mockups.json` then drains the planned file with a rollback. The guard makes a forgotten drain a hard error naming the id, so the workflow is self-enforcing without it.

---

## Staging Invariants (what must stay byte-identical per phase)

These are the regression proofs that make each phase attributable:

| After | Expected byte movement | Expected byte-identical |
|-------|------------------------|--------------------------|
| Phase 1 (data contract + guards) | none | all 26 artifacts |
| Phase 2 (shelf + `upcoming.html`) | `index.html`; `upcoming.html` new | `catalogue.json`, `components.json`, `components.html`, `theme-preview.html`, all 21 `variants.html` |
| Each promotion phase | `index.html`, `upcoming.html`, `theme-preview.html`, `components.html`, `components.json`, `catalogue.json`, the promoted theme's new `variants.html` | every other existing `variants.html` (per-theme pages depend only on their own theme) |
| Acceptance | the recorded baseline diff | both JSON envelopes reviewed, not assumed |

The per-theme `variants.html` invariance is especially useful: if an existing variants page moves during a promotion, an unrelated cross-theme dependency leaked into `variants.mjs`.

---

## Build Order

### Shelf first, then a pilot pair, then batches (recommended)

```
Phase 1  Planned data contract + drift guards            (∅ artifact delta)
Phase 2  Upcoming shelf + upcoming.html                    (27 artifacts)
Phase 3  Pilot pair: abstract_brutalist_ui seed→live
                    + submarine_sonar_ui planned→live      (29 artifacts)
Phase 4  Batch A: remaining enterprise consoles (5)        (34)
Phase 5  Batch B: hardware instruments (3)                 (37)
Phase 6  Batch C: consumer/editorial light themes (3)      (40)
Phase 7  Batch D: retro/period themes (4)                  (44)
Phase 8  v2.3 acceptance: gate, UAT, ONE baseline re-record
```

**Why shelf first (not mockups first):**

1. The shelf is the tracking mechanism the milestone asks to "drain as each theme lands". Built last, it never drains anything and its guard is never exercised by the 17 promotions it exists to protect.
2. Phase 1 is deliberately byte-inert (v2.1's "wiring before data" precedent, recorded in PROJECT.md), so the data contract and guards are reviewable in isolation.
3. Phase 2's byte diff is exactly one changed page plus one new page, which makes the artifact-map registration provable before 17 themes add noise.
4. The guards must exist *before* the first promotion, or the first forgotten drain is only discovered at the end.

**Why a pilot pair in Phase 3:** the two promotion paths are different (seed: status/pages flip; planned: manifest add + row drain). Proving both once before batching 15 more prevents the same mistake repeated 15 times. Pick one moderately complex enterprise theme (`submarine_sonar_ui`) so the pilot is representative.

### Batch grouping

| Batch | Themes | Grouping rationale |
|-------|--------|--------------------|
| A (6) | submarine_sonar, mission_control, nuclear_control, air_traffic, trading_terminal, icu_monitor | Dense enterprise control-room family: shared information density, dark CRT palettes, the largest count. Sets the house pattern early. |
| B (3) | synth_hardware, drum_machine, watchmaker | Physical-instrument family: tactile materials, skeuomorphic boxes; effects vocabulary (box/bevel) gets exercised together. |
| C (3) | coffee_bar, bookshop, botanical | Consumer/editorial **light** themes: concentrates the contrast-gate risk in one batch where it gets full attention. |
| D (4) | system7, evangelion, steampunk, art_deco | Retro/period visual systems: the most distinct palettes and the heaviest effect-vector authoring; isolate the effects risk. |

- Batches are independent of each other (no data dependencies); the order above is risk-first, not dependency-forced. Within a batch, one theme = one atomic promotion commit; the batch gate runs at its end.
- Each promotion's checklist: mockup + README + `catalog.mjs add` + planned drain + `themes.json` entry + `generate` + pin updates + `validate --strict`.

### Byte-baseline re-record placement

- **Exactly one re-record, in Phase 8**, after the last promotion and after every artifact is final: `KD_RECORD_BASELINE=1` run once, preceded by a pre-written attribution table mapping every changed hash to its phase/commit. This is the v2.1/v2.2 discipline recorded in PROJECT.md.
- **From Phase 2 onward the byte-baseline test is expected red and stays out of interim gates** (the v2.2 precedent: "byte-baseline excluded while expected red"). Do not re-record per batch: five records would destroy attribution.
- Fixture-shape decisions to settle at acceptance: `index.html`'s single-hunk exception (`INDEX_HUNK`, `byte-baseline.test.mjs:47-49`) is fragile once the shelf adds chrome; either update the hunk deliberately or hash `index.html` fully. `theme-preview.html` is the only `newArtifacts` entry today; decide once whether `upcoming.html` joins it or both become hashed now that they are no longer new (recommended: hash both and shrink the exclusion list, keeping `index.html` as the only exception).

---

## Count Pins: the Cross-Cutting Churn

Seventeen promotions touch roughly a dozen test files with literal counts. This is the milestone's biggest mechanical risk.

| File | Pins today |
|------|-----------|
| `manifest.test.mjs` | `:58,121` 22 entries |
| `themes.test.mjs` | `:579` 21 themes, `:673` 21 entries, `:737,1171` 22 blocks |
| `themes.data.test.mjs` | `:33,36` 21 themes / exact live folders |
| `variants.test.mjs` | `:67-70` 26 artifacts / 21 variants, `:486-508,650` 21 links |
| `theme-preview.test.mjs` | `:751-755` 21 options, `:1457,1580` all-theme derivations |
| `effects.safety.test.mjs` | `:113` 21 themes |
| `page-effects.test.mjs` | `:269,296` 21 blocks, `:371` 26 artifacts |
| `artifacts.test.mjs` | `:343-353` 24 pages, 21 baked READMEs |
| `catalogue.test.mjs` | `:84` counts, `:249` cross-artifact pin |
| `components.test.mjs` | `:453,758` 244 components |
| `byte-baseline.test.mjs` | `:70-120` 24 baseline paths, 26 artifacts |
| `render.test.mjs` | `:239` 21 |

**Recommendation:** in Phase 2 (the first phase that moves a count), convert literal counts to derived relations where the relation is the real invariant (`artifacts = rootArtifacts + liveVariants`, `themes = live themes`, every live folder has exactly one variants artifact), and keep exactly **one literal milestone-fact assertion per surface** (artifact count, live theme count, component count) in its natural home test, updated once per batch. Seventeen rounds of editing twelve files is how a gate gets weakened by fatigue; derived invariants are stronger as the set grows, and the one literal per surface is the deliberate checkpoint.

---

## Scale & Weight Considerations

| Concern | Today | After v2.3 | Mitigation |
|---------|-------|-----------|------------|
| Root `index.html` baked READMEs | 23 templates | 40 (root + references + 38 themes) | Accepted as evidence (v1.3 decision); measure page weight at acceptance |
| `components.html` baked READMEs | 21 | 38 | same |
| `theme-preview.html` theme blocks | 21 | 38 | same; it is one of the heaviest pages already |
| Artifacts drift-checked | 26 | 44 | `generate --check` runtime grows linearly; still seconds |
| Pages-catalogue bandwidth | 100 GB/month soft | unchanged per iframe load (one at a time) | new mockups use the same Tailwind CDN; no N-iframe regression |
| Test count | 610 tests | grows with 17 themes | fine; the pin churn is the real cost, addressed above |

---

## Anti-Patterns

### Anti-Pattern 1: Planned themes as manifest entries

**What people do:** add `status: "planned"` (or seed entries with empty folders) for the 16 concepts.
**Why it's wrong:** CHK-02 requires the folder on disk, seed requires references, `STATUSES` is a closed list (`manifest.mjs:21`), and the public `catalogue.json` counts (`catalogue.mjs:80-86`) change meaning under a frozen envelope.
**Do this instead:** `planned-themes.json`, merged at render time only.

### Anti-Pattern 2: Theme tokens for planned themes

**What people do:** "pre-author" all 16 token sets in `themes.json`.
**Why it's wrong:** `THEME-02 extra` fails immediately; nothing can preview them; and it muddies the contrast gate's meaning.
**Do this instead:** author tokens in the promotion commit, after the mockup's palette exists.

### Anti-Pattern 3: Reusing the catalogue card for the shelf

**What people do:** render planned themes with `renderCard` / `data-folder`.
**Why it's wrong:** the filter script and viewer treat every `data-folder` as previewable; clicking opens an iframe with no page.
**Do this instead:** a distinct `shelf-card` class linking `upcoming.html#<id>`.

### Anti-Pattern 4: Editing generated artifacts by hand during the batches

**What people do:** patch `index.html` or a `variants.html` to fix a count.
**Why it's wrong:** `generate --check` will flag it stale; the byte baseline can never be attributed.
**Do this instead:** edit the source module or data, run `generate`, review the diff.

### Anti-Pattern 5: Re-recording the baseline per batch

**What people do:** re-record whenever the byte test goes red.
**Why it's wrong:** attribution collapses; the final record cannot distinguish intended from accidental movement.
**Do this instead:** keep it excluded while expected red, record once at acceptance with a pre-written table.

### Anti-Pattern 6: Draining the planned row inside `generate`

**What people do:** auto-remove planned entries that are now live.
**Why it's wrong:** generation stops being a pure function of sources; `--check` becomes meaningless.
**Do this instead:** drain in the promotion commit; the guard enforces it.

---

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| GitHub Pages (root deploy) | new `upcoming.html` is served at `/kracked_designs/upcoming.html` | relative links only; no redirects |
| Tailwind v3 Play CDN + Google Fonts | used by the 17 new mockups exactly like the existing 21 | do not upgrade existing or new mockups to v4 (`@theme {}` would break `tailwind.config`) |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| `planned.mjs ↔ themes.mjs` | none | planned must not import the engine; engine must not know planned themes |
| `planned.mjs ↔ manifest.mjs` | shared constants (`ID_RE`, `HEX_RE`, `DENSITIES`) | export them additively from `manifest.mjs` rather than duplicating literals |
| `upcoming.mjs ↔ render.mjs` | `renderPlannedShelf(entries)` | one shelf renderer, two pages |
| `planned.mjs ↔ validate.mjs` | named failures classified to PLAN findings | same shape as `collectThemeFindings` |
| `catalog.mjs add ↔ planned-themes.json` | optional drain (`--from-planned`) | guard makes a forgotten drain loud; no drain inside `generate` |
| `artifacts.mjs ↔ all renderers` | `expectedArtifacts` parameter threading | planned appended after `themeFile`; every call site listed above |

---

## Sources

- `.planning/research/STACK.md` (parallel stack research: data-file naming, `planned.mjs`/`upcoming.mjs` split, PLAN code sketch, promotion workflow) — HIGH for naming alignment, MEDIUM for schema details
- `.planning/PROJECT.md` (v2.3 goal, constraints, current state, one-re-record discipline) — HIGH
- `scripts/lib/artifacts.mjs:29-35,61-76,114-135` (root names, artifact map, check/scan) — HIGH
- `scripts/lib/themes.mjs:1087-1096,1132-1168,1200-1210,1286-1289,306-323` (live predicate, exact coverage, enumeration, pageTheme fallback, contrast matrix/exemptions) — HIGH
- `scripts/lib/manifest.mjs:16-24,57-162` (closed enums, grammars, pages/defaults rules) — HIGH
- `scripts/lib/validate.mjs:20,88-164,169-203,332-400,577-601,643-684` (folder parity, seed rule, coverage, self-containment, house READMEs, theme pass, llms links) — HIGH
- `scripts/lib/render.mjs:25,39-135,230-300` (card class contract, catalogue renderer, page body) — HIGH
- `scripts/lib/catalogue.mjs:30-90` (public envelope and counts) — HIGH
- `scripts/catalog.mjs:195-224,226-347` (generate call site, add modes) and `scripts/lib/authoring.mjs:224-347,401-402` (entry builder, seed→live flip) — HIGH
- `scripts/lib/byte-baseline.test.mjs:47-49,70-120` (index exception hunk, record gate, successor pins) — HIGH
- Count pins: `manifest.test.mjs`, `themes.test.mjs`, `themes.data.test.mjs`, `variants.test.mjs`, `theme-preview.test.mjs`, `effects.safety.test.mjs`, `page-effects.test.mjs`, `artifacts.test.mjs`, `catalogue.test.mjs`, `components.test.mjs`, `byte-baseline.test.mjs`, `render.test.mjs` (line references in the Count Pins table) — HIGH
- `README.md:111-164`, `references/INDEX.md`, `llms.txt`, `.gitattributes:18-27` (theme table, seed register, machine surfaces, LF policy for the new JSON/HTML) — HIGH

No Context7 lookup was needed: v2.3 introduces no external library.

---
*Architecture research for: kracked_designs v2.3 Theme Expansion (Upcoming shelf + 17-theme intake)*
*Researched: 2026-12-10*
