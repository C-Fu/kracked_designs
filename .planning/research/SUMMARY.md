# Project Research Summary

**Project:** kracked_designs (v2.3 Theme Expansion)
**Domain:** Static zero-dependency generated-artifact catalogue + design-token engine (GitHub Pages, no build step)
**Researched:** 2026-12-10
**Confidence:** HIGH

## Executive Summary

v2.3 is a data-and-content milestone on a mature, hand-validated static site, not a greenfield build. It does two things: (1) adds an "Upcoming themes" shelf backed by a new root `planned-themes.json` (16 concepts merged with the existing `abstract_brutalist_ui` seed), rendered both on the root catalogue page and as a new generated `upcoming.html`; and (2) promotes 17 themes into the live catalogue (the seed plus 16 new single-file HTML mockups), draining the shelf as each lands. Experts would build this exactly the way the repo already builds everything: hand-authored data validated by a pure leaf module with named failures, rendered by pure functions into committed artifacts, and drift-checked by `generate --check`. That is why the correct stack answer is **add no dependencies** - the milestone is an intake and a generator, not a tooling change.

The recommended approach, agreed across all four research streams: build the shelf infrastructure first (data contract + drift guards in a byte-inert phase, then the two shelf surfaces), then a pilot pair that proves both promotion paths (seed→live vs planned→live), then four themed batches of mockups, and exactly one attributed byte-baseline re-record at acceptance. Keep planned themes out of `mockups.json` and `themes.json` entirely - both are exact-shape contracts that a not-yet-real theme cannot satisfy without breaking a validated invariant. The planned `id` is the future folder name, and promotion is one atomic commit touching five things.

The dominant risks are mechanical, not conceptual. Seventeen promotions move literal counts pinned across roughly twenty test files, the byte baseline's core premise ("both JSON envelopes byte-identical") becomes false for the first time, and the zero-exemption contrast gate will bite hardest on the light themes. Add the qualitative risk - 17 themes authored by one person converging on the same look - and the mitigations write themselves: derived invariants over blind numeric sweeps, a pre-written attribution table, per-theme validation the moment each theme lands, wave-based review with a deliberate variety checklist, and one baseline record at the end.

## Key Findings

### Recommended Stack

No additions. v2.3 is a data + generator milestone: stock Node.js ESM built-ins only (`node:fs/promises`, `node:path`, `node:test`, `node:assert/strict`). Three new files carry the shelf - root `planned-themes.json` (schemaVersion 1), `scripts/lib/planned.mjs` (pure leaf: shape validation, merge, drift checks, one disk loader - mirrors `themes.mjs`), and `scripts/lib/upcoming.mjs` (one `renderPlannedShelf` shared by both surfaces plus `renderUpcomingPage`) - and `upcoming.html` joins the artifact registry. The 17 new mockups use the existing stack unchanged: Tailwind v3 Play CDN + Google Fonts, house README, `mockups.json` entry, 10-token `themes.json` set with sparse effects.

**Core technologies:**
- `planned-themes.json` (new root data) — single source for the 16 concepts — keeps the two frozen contracts (`mockups.json` folder parity, `themes.json` exact coverage) untouched
- `scripts/lib/planned.mjs` (new pure leaf) — schema constants, `loadPlanned`, `plannedEntries(manifest, plannedFile)` merge, `validatePlannedFile` drift checks — the `manifest.mjs`/`themes.mjs` pattern with named `PlannedError` codes
- `scripts/lib/upcoming.mjs` (new renderer) — one shelf renderer consumed by root page and `upcoming.html` so the two surfaces can never disagree
- `upcoming.html` (new artifact) — registered in `ROOT_GENERATED_NAMES` and `expectedArtifacts` so `generate --check` drift-checks it like the other 26
- Existing engine (`themes.mjs`, `validate.mjs`, `catalog.mjs`, `authoring.mjs`) — unchanged contracts; the 17 themes are data added through the existing engine

**Hard "do nots":** no npm package, no bundler/framework, no new CDN, no runtime `fetch()`, no new `status` in `mockups.json`, no planned entries in `themes.json`, no Tailwind v4 upgrade of any mockup.

### Expected Features

**Must have (table stakes) — the shelf:**
- Planned-themes data source (one JSON file, validated) — without a single source of truth the shelf can never drain deterministically
- Merged shelf model (planned rows + manifest seeds, one ordered list, seed never duplicated) — the merge is the only place that knows a seed is also a concept
- Root shelf section on `index.html` (replacing the current seed note) and generated `upcoming.html` registered as an artifact
- Concept cards: title, slug, one-line concept, 4–6 palette swatches (the artwork), tags, status badge; no iframe, no fake screenshot, no dead buttons
- Status vocabulary `Planned` / `Seeded` / `Building` with a legend, **derived from the manifest** (`live` drains, `draft`=Building, `seed`=Seeded), never a second status field; no dates or ETAs
- Deep links: `#upcoming` on root, `id="<theme-id>"` per item on `upcoming.html`, plain anchors (no history writes)
- Permanent honest empty state on both surfaces, full no-JS rendering, deterministic generation
- Drain-integrity validation: `planned ∩ live = ∅`, unique + `_ui`-valid ids, valid hex palettes, density enum, unique order
- Documented + checked promotion workflow (one change set: mockup + README + manifest + themes entry + planned drain + validate + generate)

**Should have (competitive, P2):** per-concept component chips on `upcoming.html`; recently-shipped strip; progress meter ("5 / 17 promoted"); `llms.txt` pointer to the shelf; palette-driven mini compositions.

**Defer (v2+/P3):** public `planned.json` artifact (keep `catalogue.json`'s envelope frozen); "Building" staged drafts; shelf search/filter (16 items don't need it).

**Anti-features (do not build):** live iframe previews of planned themes, fake/AI screenshots, voting or notify-me (needs a backend), per-concept dates, a second status field, rendering planned items as normal catalogue cards, duplicating planned entries in `mockups.json`, auto-promotion inside generate, hiding the shelf when empty, embedding reference media in the shelf.

**The 17 themes** each carry a full table-stakes inventory in FEATURES.md (Part 2). At a glance: 6 HIGH-complexity enterprise consoles (`submarine_sonar`, `mission_control`, `nuclear_control`, `air_traffic`, `trading_terminal`, `icu_monitor`), 2 MEDIUM instrument panels (`synth_hardware`, `drum_machine`), 4 MEDIUM consumer themes (`watchmaker`, `evangelion`, `steampunk`, seed `abstract_brutalist`), and 5 LOW-MEDIUM consumer/editorial themes (`coffee_bar`, `bookshop`, `botanical`, `art_deco`, `system7` is HIGH for its drag-window chrome). Every one must clear the house floor first: single self-contained file, Tailwind v3, `data-component` hooks (required for these 17), ≥3 stateful behaviours, iframe-safe (no `window.parent`, no localStorage, no history writes), 320–360px responsive, house README with reconciled CMP list.

### Architecture Approach

v2.3 adds **one data source and one artifact** and otherwise only widens existing edges; the theme engine is not modified. `planned-themes.json` flows through `planned.mjs` (the only module that touches disk for it), which feeds `plannedEntries()` (seeds ∪ planned, sorted by `order` then `id`) consumed by `render.mjs` (root shelf) and `upcoming.mjs` (`upcoming.html`), both registered in `artifacts.mjs`. Promotion flows planned → (optional seed) → live, atomic across `mockups.json` and `themes.json`, guarded by named PLAN findings in `validate --strict`.

**Major components:**
1. `planned.mjs` — data contract + merge + drift checks; imports only `node:` builtins and optionally `manifest.mjs` constants (`ID_RE`, `HEX_RE`, `DENSITIES` exported additively); never imports the engine, and the engine never imports it
2. `upcoming.mjs` + `render.mjs` shelf section — shelf cards use a distinct `shelf-card` class, never `article.card`/`data-folder`/`data-density` (the filter script and viewer key off those), and link only to `upcoming.html#<id>`
3. `artifacts.mjs` registration + `catalog.mjs` threading (`plannedFile` appended after `themeFile` at every call site: `catalog.mjs:203`, `byte-baseline.test.mjs`, `artifacts.test.mjs`, `variants.test.mjs`, `page-effects.test.mjs`, `components.test.mjs`)
4. `validate.mjs` `checkPlanned` pass beside `checkThemes`, plus a `plannedThemes` summary counter
5. 17 theme folders (`<id>_ui/index.html` + `README.md`), `themes.json` 21→38, `mockups.json` seed→live + 16 entries

**Drift guards:** `PLAN-01-invalid-data`, `PLAN-02-live-overlap`, `PLAN-03-duplicate-id`, `PLAN-04-id-convention`, optionally `PLAN-05-seed-overlap`. `generate` runs the same validation before building the artifact map, so a bad planned file can never reach `upcoming.html`.

**Target arithmetic at v2.3 close** (from PITFALLS, derived from the tree): `mockups.json` 22→38 entries (0 seeds), pages 25→42, `themes.json` 21→38, variants 21→38, generated artifacts 26→44, HTML artifacts 24→42, READMEs baked in root 23→40 and in components 21→38, theme-preview blocks 21→38. Component records (244 today) only grow.

### Critical Pitfalls

1. **C5: a blind count sweep across ~20 test files weakens the suite exactly when it matters** — enumerate every failing pin in one table (file:line, old, new, why), update each deliberately, convert to derived relations only where the relation is the real invariant (keep one literal milestone-fact per surface), never delete an assertion to go green, and run the full suite after each wave.
2. **C6: byte-baseline churn misread as regression** — the "both JSON envelopes byte-identical" proof is no longer true. Write the attribution table before authoring (which artifacts *must* change and why; which *must not* - the 21 old variants pages), decide the `index.html` single-hunk exception policy up front, classify new artifacts deliberately, keep the test excluded while expected red, and do exactly one `KD_RECORD_BASELINE=1` run at acceptance.
3. **C7: contrast failures at scale** — two zero-exemption gates (8-pair token matrix + composited-overlay worst case with an exact recorded residual). Aim ≥5:1 body / ≥3.5:1 UI pairs *before* effects, validate each theme as it lands, and shrink effect strengths rather than adding exemptions. Light themes (`bookshop`, `botanical`, `coffee_bar`, `art_deco`, `watchmaker`, `system7`) are the highest-risk set.
4. **C1/C9: planned/live drift and non-atomic promotion** — a promoted theme that doesn't drain renders twice; a half-promotion fails a different gate on each side. Enforce `planned ∩ live = ∅` in validation, use one commit per theme with the full checklist (drain → folder → manifest → themes entry → generate → `generate --check` → validate → test), and treat the seed as the pilot.
5. **C10: quality collapse across 17 themes** — the existing spread gate only enforces minima and cannot detect sameness. Author in waves of 3–4, write the one-line thesis and material language in the README *before* the HTML, force variety as data (light/dark intent, lead font pair, effect signature, layout skeleton), and run a UI review per wave.

Also tracked: C2 (seeds/`status` abuse), C3 (`themes.json` pre-staging), C4 (unregistered artifact / missing `GENERATED_MARK`), C8 (README/prompt/manifest drift), C11 (page weight/bandwidth), C12 (planned data under `.planning/` or runtime-fetched), M1–M10 (order collisions, seed duplication, missing hooks, encoding/EOL, Tailwind config order, hero-nav baseline), N1–N15 (prose counts, llms.txt, dead planned links, filter scope).

## Implications for Roadmap

Based on research, the recommended phase structure (ARCHITECTURE.md, reconciled with the PITFALLS phase themes P-SHELF / P-AUTHOR / P-CATALOG / P-GATE):

### Phase 1: Planned Data Contract + Drift Guards
**Rationale:** Byte-inert wiring first (the v2.1 "wiring before data" precedent). The guards must exist before the first promotion, or the first forgotten drain is only discovered at the end.
**Delivers:** `planned-themes.json` (16 rows), `scripts/lib/planned.mjs` + tests, PLAN findings wired into `validate --strict`, shared constants exported from `manifest.mjs`.
**Addresses:** planned data source, merged shelf model, drain-integrity validation.
**Avoids:** C1, C2, C3, M7, C12. **Artifact delta: zero.**

### Phase 2: Upcoming Shelf + `upcoming.html`
**Rationale:** First phase that moves counts; its byte diff is exactly one changed page plus one new page, proving artifact registration before 17 themes add noise.
**Delivers:** `renderPlannedShelf` in `upcoming.mjs`, shelf section replacing the seed note, `upcoming.html` in `ROOT_GENERATED_NAMES` + `expectedArtifacts`, `render.mjs` optional 4th parameter, count pins converted to derived relations where justified, hero-nav + index-exception decision.
**Addresses:** all P1 shelf features (cards, palettes, legend, deep links, no-JS, empty state).
**Avoids:** C4, M2, M10, N4, and starts C5 deliberately.

### Phase 3: Pilot Pair - Seed Promotion + First Planned Promotion
**Rationale:** The two promotion paths differ (seed: status/pages/README/theme flip; planned: manifest add + row drain). Prove both once before batching 15 more. `submarine_sonar_ui` is representative complexity.
**Delivers:** `abstract_brutalist_ui` seed→live (full README, theme tokens, shelf card disappears via the merge), `submarine_sonar_ui` authored + promoted + drained.
**Addresses:** promotion workflow; first `data-component` inventories.
**Avoids:** C9, C8, M1, M8, first C7 check.

### Phase 4: Batch A - Remaining Enterprise Consoles (5)
`mission_control`, `nuclear_control`, `air_traffic`, `trading_terminal`, `icu_monitor`.
**Rationale:** Dense control-room family with shared animation/state patterns; establishes the house pattern early and de-risks the largest batch.
**Avoids:** C7, C10, C11 per wave; one atomic promotion commit per theme.

### Phase 5: Batch B - Hardware Instruments (3)
`synth_hardware`, `drum_machine`, `watchmaker`.
**Rationale:** Tactile/skeuomorphic family; the `box` effect vocabulary gets exercised together.

### Phase 6: Batch C - Consumer/Editorial Light Themes (3)
`coffee_bar`, `bookshop`, `botanical`.
**Rationale:** Deliberately concentrates the contrast-gate risk in one batch where it gets full attention; author tokens early and run `validate --strict` before mockup polish.

### Phase 7: Batch D - Retro/Period Themes (4)
`system7`, `evangelion`, `steampunk`, `art_deco`.
**Rationale:** Most distinct palettes and the heaviest effect-vector authoring; isolates the effects risk last.

### Phase 8: v2.3 Acceptance
**Rationale:** Exactly one baseline re-record after every artifact is final; per-batch records destroy attribution.
**Delivers:** one literal milestone-fact assertion per surface updated, pre-written attribution table matched, single `KD_RECORD_BASELINE=1` run, browser UAT (desktop + mobile, light + dark, iframe preview, open-in-new-tab, JS-off shelf, no console errors), prose counts updated in PROJECT.md/README/llms.txt.
**Avoids:** C6, C11 final record, C10 final review.

### Phase Ordering Rationale

- **Shelf first, not last:** the shelf is the tracking mechanism the milestone asks to drain; built last it never drains anything and its guard is never exercised by the 17 promotions it exists to protect.
- **Pilot before batches:** one representative of each promotion path prevents the same mistake repeated 15 times.
- **Batch order is risk-first, not dependency-forced:** batches are independent; the order front-loads the dense enterprise set (shared techniques), then concentrates light-theme contrast risk, then effects risk.
- **Counts are converted once (Phase 2) and then updated per batch:** seventeen rounds of editing twelve files is how a gate gets weakened by fatigue.
- **The baseline is excluded from interim gates from Phase 2 onward** (v2.2 precedent) and re-recorded once.

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 3:** first exercise of both promotion paths - pin the exact artifact deltas and the `catalog.mjs add`/drain mechanics against the real tree.
- **Phases 4–7 (per theme):** the per-theme component inventories are MEDIUM confidence (domain knowledge; no mockup exists). Each theme's brief should be validated/designed at its own phase planning - especially `system7` pointer-drag inside an iframe, canvas/rAF perf for the six consoles, and the light-theme palettes.
- **Phase 6:** contrast-gate planning with real candidate palettes before authoring.
- **Phase 8:** baseline policy decisions (index exception, new-artifact classification) must be settled, not discovered at re-record time.

Phases with standard patterns (skip research-phase):
- **Phase 1:** a pure module mirroring `themes.mjs`/`manifest.mjs` - fully specified by existing code.
- **Phase 2:** a renderer following the `variants.mjs`/`theme-preview.mjs` conventions plus registry registration - fully specified.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Grounded in the committed codebase; no new external library, so nothing needs external verification |
| Features | HIGH (shelf) / MEDIUM (per-theme inventories) | Shelf conventions verified against repo + current design-system docs; inventories are domain knowledge with no mockup yet to verify against |
| Architecture | HIGH (integration) / MEDIUM (schema details, batch grouping) | Integration points, invariants and count pins read from committed source; planned-file schema fields and batch grouping are proposals to pin in phase planning |
| Pitfalls | HIGH (repo claims) / MEDIUM (page-weight magnitudes) | Every count/gate/pin inspected in this tree; weight estimates derived from the measured 437,866 B root page and Pages limits |

**Overall confidence:** HIGH

### Gaps to Address

- **Planned-row field name:** STACK/ARCHITECTURE say `subtitle`; FEATURES says `concept`. Pin one schema (recommend `subtitle` per card, rename at planning if desired) and freeze it.
- **`PLAN-05-seed-overlap` policy:** STACK has seed-wins de-duplication; ARCHITECTURE recommends a hard error. Decide once in Phase 1 and document it in the schema.
- **`index.html` baseline exception:** single-hunk (`INDEX_HUNK`) is fragile once the shelf adds chrome and possibly a hero link. Decide in Phase 2: extend to an ordered hunk list, or retire the exception and hash index fully.
- **New-artifact classification at baseline:** 24 recorded paths vs ~41; whether `upcoming.html` and new variants join `newArtifacts` or get hashed. Recommend hashing both and shrinking the exclusion list, keeping `index.html` as the only exception - decide at Phase 8 planning.
- **Seed density at promotion:** `abstract_brutalist_ui` is `enterprise` today; the type-led poster reads consumer/editorial. Author decision; affects only badge and filter.
- **Hero-nav "Upcoming themes" link:** expected in FEATURES, but it adds a second `index.html` delta (M10). Decide in Phase 2 with the exception policy.
- **Per-theme component inventories:** MEDIUM confidence - treat FEATURES Part 2 as design briefs to validate when each phase is planned, not as settled specs.
- **Public planned JSON:** deliberately deferred; do not touch `catalogue.json`'s frozen 1.1 envelope in v2.3.
- **Page weight:** no test budgets bytes; measure root/components/theme-preview/upcoming at each wave and treat a large jump as a design question.

## Sources

### Primary (HIGH confidence)
- Repository evidence: `.planning/PROJECT.md`, `mockups.json`, `themes.json`, `scripts/lib/` (`manifest.mjs`, `themes.mjs`, `artifacts.mjs`, `validate.mjs`, `render.mjs`, `catalogue.mjs`, `authoring.mjs`, `byte-baseline.test.mjs`), `README.md`, `references/INDEX.md`, `llms.txt`, `.gitattributes`, `robots.txt`
- USWDS component status + lifecycle — https://designsystem.digital.gov/components/status · https://designsystem.digital.gov/components/lifecycle
- Carbon Design System roadmap — https://github.com/carbon-design-system/roadmap
- MOJ Design System roadmap — https://design-patterns.service.justice.gov.uk/roadmap
- Catppuccin ports registry — https://github.com/catppuccin/catppuccin
- Apple Macintosh Human Interface Guidelines 1992 / system7.css — https://vintageapple.org/inside_r/pdf/Human_Interface_Guidelines_1992.pdf · https://system7.style

### Secondary (MEDIUM confidence)
- shadcn/ui third-party roadmap (shadcnui-blocks.com) and public-roadmap practice surveys (WishKit, Theodore, Featul) — shelf conventions
- Domain references for the mockup inventories: subsonar displays (Smithsonian, TWZ, waterfall research), NASA MCC tour/history, ICU monitor reading guide + Mindray manual, Roland TR-808 manual/lexicon, FAA human-factors + TSB conflict-alert reports, NERV/MAGI terminal repos, Bloomberg terminal lineage and student guide
- Page-weight and bandwidth magnitudes: derived from the measured 437,866 B root page and the 100 GB/month Pages soft limit, not re-measured in a browser

### Tertiary (LOW confidence)
- None. Every claim above resolves to repo evidence or a named external source; the only estimates are the post-expansion page weights, flagged MEDIUM.

---
*Research completed: 2026-12-10*
*Ready for roadmap: yes*
