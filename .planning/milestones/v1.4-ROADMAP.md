# Roadmap: kracked_designs

**Created:** 2026-12-05
**Updated:** 2026-12-07 — v1.4 Theme Engine roadmap created (Phases 16–20)

## Overview

Turn a loose pile of single-file HTML mockups into a curated, documented, live-previewable catalogue on GitHub Pages.

**Core value:** Anyone — human or AI — can go from "which mockup looks like what I need" to "here is its prompt, design language, palette, components, and live preview" in one click.

Full phase detail for shipped milestones lives in the archives linked below; current status is in `.planning/STATE.md` and `.planning/PROJECT.md`.

## Milestones

- ✅ **v1.0 Curated Catalogue** — Phases 1–4 (shipped 2026-12-05)
- ✅ **v1.1 Catalogue Depth** — Phases 5–8 (shipped 2026-12-07)
- ✅ **v1.2 Discovery** — Phases 9–11 (shipped 2026-12-07)
- ✅ **v1.3 Reader** — Phases 12–15 (shipped 2026-12-07)
- 🚧 **v1.4 Theme Engine** — Phases 16–20 (in progress)

## Phases

<details>
<summary>✅ v1.0 Curated Catalogue (Phases 1–4) — SHIPPED 2026-12-05</summary>

- [x] Phase 1: Foundation & Publishing Plumbing (4 plans)
- [x] Phase 2: Theme Reorganisation (3 plans)
- [x] Phase 3: Documentation & Prompt Formula (3 plans)
- [x] Phase 4: Catalogue, Live Preview & Discovery (4 plans)

Archive: [milestones/v1.0-ROADMAP.md](milestones/v1.0-ROADMAP.md) · [milestones/v1.0-REQUIREMENTS.md](milestones/v1.0-REQUIREMENTS.md)

</details>

<details>
<summary>✅ v1.1 Catalogue Depth (Phases 5–8) — SHIPPED 2026-12-07</summary>

- [x] Phase 5: Artifact Registry & Public Catalogue Data (2/2 plans) — completed 2026-12-06
- [x] Phase 6: Per-Theme Variant Pages (2/2 plans) — completed 2026-12-07
- [x] Phase 7: Component Index (2/2 plans) — completed 2026-12-07
- [x] Phase 8: Authoring Workflow (2/2 plans) — completed 2026-12-07

Archive: [milestones/v1.1-ROADMAP.md](milestones/v1.1-ROADMAP.md) · [milestones/v1.1-REQUIREMENTS.md](milestones/v1.1-REQUIREMENTS.md) · [milestones/v1.1-MILESTONE-AUDIT.md](milestones/v1.1-MILESTONE-AUDIT.md) · Phase artifacts: [milestones/v1.1-phases/](milestones/v1.1-phases/)

**Requirements:** 8/8 satisfied (CATL-11, GEN-01, CATL-10, CATL-15, CATL-12, VAL-01, WORK-10, WORK-11). Audit status: tech debt, no gaps — debt accepted into backlog at close (see STATE.md Deferred Items).

</details>

<details>
<summary>✅ v1.2 Discovery (Phases 9–11) — SHIPPED 2026-12-07</summary>

- [x] Phase 9: Envelope — `componentCount` in `catalogue.json` (1/1 plans) — completed 2026-12-06
- [x] Phase 10: Root Discovery — Hero Nav & Per-Card Variants Links (1/1 plans) — completed 2026-12-06
- [x] Phase 11: Components Filter — Live Search on `components.html` (2/2 plans) — completed 2026-12-06

Archive: [milestones/v1.2-ROADMAP.md](milestones/v1.2-ROADMAP.md) · [milestones/v1.2-REQUIREMENTS.md](milestones/v1.2-REQUIREMENTS.md) · [milestones/v1.2-MILESTONE-AUDIT.md](milestones/v1.2-MILESTONE-AUDIT.md) · Phase artifacts: [milestones/v1.2-phases/](milestones/v1.2-phases/)

**Requirements:** 4/4 satisfied (CATL-21, CATL-19, CATL-20, CATL-17). Audit status: tech debt, no gaps — debt accepted into backlog at close (see STATE.md Deferred Items).

</details>

<details>
<summary>✅ v1.3 Reader (Phases 12–15) — SHIPPED 2026-12-07</summary>

- [x] Phase 12: Markdown Renderer & Rule Map (3/3 plans) — completed 2026-12-07
- [x] Phase 13: Reader Drawer Component (2/2 plans) — completed 2026-12-07
- [x] Phase 14: Baked Integration Across 23 Pages (3/3 plans) — completed 2026-12-07
- [x] Phase 15: Deep-Link Routing & History (3/3 plans) — completed 2026-12-07

Archive: [milestones/v1.3-ROADMAP.md](milestones/v1.3-ROADMAP.md) · [milestones/v1.3-REQUIREMENTS.md](milestones/v1.3-REQUIREMENTS.md) · [milestones/v1.3-MILESTONE-AUDIT.md](milestones/v1.3-MILESTONE-AUDIT.md) · Phase artifacts: [milestones/v1.3-phases/](milestones/v1.3-phases/)

**Requirements:** 11/11 satisfied (READ-01..03, REND-01..03, BAKE-01..02, ROUT-01..03). Audit status: tech debt, no gaps — debt accepted into backlog at close (see STATE.md Deferred Items).

</details>

### 🚧 v1.4 Theme Engine (Phases 16–20) — IN PROGRESS

**Milestone Goal:** Every catalogue theme becomes a switchable design token set rendered by one small engine, previewable live on a single page.

- [x] **Phase 16: Theme Engine & Token Contract** - A pure engine owns the 10-token schema, injection-proof value grammars, the contrast matrix and deterministic `--kd-*` CSS (completed 2026-12-07)
- [x] **Phase 17: The 21 Authored Theme Definitions** - `themes.json` defines all 21 live themes in manifest order, every value passing the engine and the settled contrast gate (completed 2026-12-07)
- [x] **Phase 18: Theme Preview Page & UI Kit** - `generate` emits `theme-preview.html` as a registered artifact: a ten-section token-only kit linked from the hero nav (completed 2026-12-07)
- [x] **Phase 19: Theme Switcher Route & History** - A native `<select>` switches themes live with `#theme/<key>` as the only state, Back-coherent and pre-paint on cold load (completed 2026-12-07)
- [x] **Phase 20: Validation Gate & Acceptance Hardening** - The theme checks block `validate --strict`, and determinism, byte regression and browser UAT accept the milestone (completed 2026-12-07)

## Phase Details

### Phase 16: Theme Engine & Token Contract

**Goal**: A pure `scripts/lib/themes.mjs` engine owns the 10-token contract: exact-set validation, per-token grammars that make CSS injection impossible, a contrast gate over the kit's real usage matrix, manifest-ordered theme listing and deterministic `--kd-*` CSS rendering.
**Depends on**: Nothing in v1.4 (first phase; builds on the shipped v1.3 codebase)
**Requirements**: THEME-09
**Success Criteria** (what must be TRUE):
  1. `scripts/lib/themes.mjs` exports the token keys, the validator, the ordered theme list (`themeEntries`, manifest order) and CSS rendering (`renderThemeCss`); it imports nothing from the reader, the catalogue renderer or the page composer, and only its async loader touches disk
  2. The validator rejects a missing token, an extra token, invalid per-token values (non-6-digit hex, bad radius, a font list not ending in a generic) and every banned character (`;`, `}`, `</style>`, `url(`) with a named error naming theme + token; adversarial values such as `Inter; } body{display:none}` and `</style><script>` are rejected, never sanitised
  3. The contrast check is computed over the preview kit's actual token-pair usage matrix (text pairs ≥ 4.5:1, large-text/UI/focus pairs ≥ 3:1) with named, measured exemptions; the exact matrix and thresholds are fixed before any theme is authored
  4. `renderThemeCss` emits a `:root` fallback followed by one `:root[data-theme="<key>"]` block per theme in manifest order using `--kd-*` names with `color-scheme` derived from background luminance; rendering twice, or from a shuffled JSON key order, yields identical bytes
  5. Table-driven `node:test` fixtures cover every token grammar boundary, the exact-set rejection, and one contrast pass/fail case per gate threshold

**Cross-cutting constraints:** Zero npm dependencies, stock Node only; reject, never sanitise (escaping is wrong inside CSS); one canonical 6-digit hex form so luminance math has a single parseable input; determinism is a contract, not an aspiration.

### Phase 17: The 21 Authored Theme Definitions

**Goal**: Root `themes.json` defines all 21 live themes with exactly the 10 tokens each plus an explicit `defaultTheme`, every value passing the engine's grammars and the contrast matrix settled in Phase 16.
**Depends on**: Phase 16 (schema, grammars and contrast matrix)
**Requirements**: THEME-08
**Success Criteria** (what must be TRUE):
  1. Root `themes.json` defines exactly the 21 previewable themes (`status !== 'seed' && pages.length > 0`), keyed by folder, ordered by the manifest, each with exactly the 10 tokens, plus one explicit `defaultTheme` key that exists in the set
  2. Every theme passes the engine's shape, coverage and contrast checks with no unnamed exemption; light and dark themes are both represented and the set has real radius and font-family spread rather than 21 near-duplicates
  3. A copy of `themes.json` with one token removed, one token added, or one value corrupted fails validation with a finding naming the theme and token; a theme/manifest set mismatch (one extra or one missing theme) fails with a finding naming the key

**Cross-cutting constraints:** Values are authored by eye from each mockup's real palette/README/type stack, not derived mechanically from the 4–5-colour manifest palette; local font stacks with generic fallbacks only (no webfonts); no mockup HTML is edited.

### Phase 18: Theme Preview Page & UI Kit

**Goal**: `generate` emits a committed `theme-preview.html` as a first-class artifact: a ten-section, token-only UI kit with constant copy and identical DOM across themes, linked from the root hero nav.
**Depends on**: Phase 16 (CSS rendering and contrast matrix) and Phase 17 (real theme data)
**Requirements**: THEME-11
**Success Criteria** (what must be TRUE):
  1. `generate` writes root `theme-preview.html`, `generate --check` covers it (25 → 26 artifacts) and names it when stale, missing or orphaned; `GENERATED_MARK` appears within the first 2048 bytes
  2. The page is registered in both `expectedArtifacts()` and `ROOT_GENERATED_NAMES`, and the root hero nav links to it (`index.html` regenerated in the same change)
  3. The page renders the ten-section kit (type scale, buttons with hover/active/focus-visible/disabled, form controls including invalid, cards, badges/tags, data table, header/nav, alert, empty state, prompt-block sample) plus a token strip of all 10 tokens, with constant project-flavoured copy and identical DOM across themes
  4. Every colour, radius and font in the kit comes from the active theme's `--kd-*` variables: no hardcoded palette values, no second token vocabulary, no redefinition of the legacy `--bg/--panel/...` names; no webfont or CDN is required, so the page is legible offline
  5. The page is responsive 360 px → desktop with no page-level horizontal scroll, has accessible semantics (labelled controls, visible focus) and the kit stays readable under every theme

**Cross-cutting constraints:** Zero npm dependencies, stock Node only; standalone preview (no reader integration, no drawer, no baked READMEs); no copied mockup/Tailwind kit; deterministic bytes under `generate --check`; `catalogue.json` and `components.json` stay byte-identical.

**UI hint**: yes

### Phase 19: Theme Switcher Route & History

**Goal**: A labelled native `<select>` switches themes live via `data-theme`, with `#theme/<key>` as the only state: push per switch, Back-coherent, pre-paint cold load, canonicalised unknown keys, and a page-private parser that never touches the shared `parseHash`.
**Depends on**: Phase 18 (the page and its baked theme blocks)
**Requirements**: THEME-12
**Success Criteria** (what must be TRUE):
  1. A labelled native `<select>` lists all 21 themes in manifest order; choosing one flips `data-theme` on `<html>` on the already-rendered page with no reload, no DOM re-render and no scroll or focus jump, and typed form values survive
  2. Every committed switch pushes exactly one `#theme/<key>` entry; Back/Forward walks the visited themes with the select following; `popstate` is the only hash listener (no `hashchange`), and nothing is stored in localStorage
  3. Cold load of `#theme/<key>` applies the theme before first paint via a tiny render-blocking head script with no history writes; an unknown or malformed cold key is canonicalised to the default with `replaceState`, and a `file://` history throw never blocks the visual switch (guarded try/catch)
  4. The page uses its own `parseThemeHash` plus an allowlist built from the baked option keys (the hash is never interpolated into a selector or markup); the shared `parseHash` in `reader.mjs` is unchanged and all 25 pre-existing artifacts stay byte-identical
  5. With JavaScript disabled the page renders the explicit default theme, the switcher is hidden/disabled with a `<noscript>` note, and every link still works

**Cross-cutting constraints:** Zero npm dependencies, stock Node only; page-private parser (never extend shared `parseHash`); one history owner for this page; push per change, replace only to seed/canonicalise; no localStorage; no `hashchange` alongside `popstate`.

**UI hint**: yes

### Phase 20: Validation Gate & Acceptance Hardening

**Goal**: The theme checks are a blocking gate in `validate --strict`, and the milestone is accepted by determinism, byte-regression and browser UAT evidence rather than by unit tests alone.
**Depends on**: Phases 16–19
**Requirements**: THEME-10
**Success Criteria** (what must be TRUE):
  1. `node scripts/catalog.mjs validate --strict` runs the same theme checks as `generate`: an unvalidated token, a theme/manifest set mismatch, or a contrast failure fails with a named finding (theme, token or pair, measured ratio) before `generate` is ever needed
  2. Determinism: two consecutive `generate` runs are byte-identical, CRLF/BOM normalisation is pinned, and a shuffled `themes.json` key order produces the same output
  3. Byte regression: `catalogue.json`, `components.json` and every pre-existing generated artifact except the deliberately regenerated `index.html` are byte-identical to the v1.3 close; the only new artifact is `theme-preview.html`, and pinned counts (artifacts 25 → 26, HTML pages 23 → 24) are updated deliberately with successor invariants
  4. Browser UAT over plain HTTP covers the matrix: cold `#theme/<key>`, live switch, Back/Forward, unknown key, no-JS, `file://`, 320 px, focus ring, `color-scheme`/native controls, and a first-paint filmstrip showing no flash of the wrong theme
  5. The full `node --test` suite is green (host skips excepted) with new coverage for the engine, the page renderer, and the router invariants (one classic script, no fetch/localStorage/hashchange, baked default option)

**Cross-cutting constraints:** Zero npm dependencies, stock Node only; the contrast gate is blocking with named measured exemptions only; no silent regeneration; byte identity is the regression proof, and browser behaviour is proven in a browser.

## Coverage

### v1.4 requirements (5/5 mapped)

| Requirement | Phase | Title |
|-------------|-------|-------|
| THEME-09 | Phase 16 | Pure theme engine: token keys, validator (exact set, per-token grammars, contrast matrix), ordered theme list, `--kd-*` CSS rendering |
| THEME-08 | Phase 17 | Authored `themes.json`: 21 live themes × 10 tokens + explicit `defaultTheme`, rejected when missing/extra/invalid |
| THEME-11 | Phase 18 | Registered `theme-preview.html` artifact: ten-section token-only kit, hero-linked, covered by `generate --check` |
| THEME-12 | Phase 19 | Native `<select>` + `#theme/<key>` state: push per switch, cold-load pre-paint, canonical fallback, page-private parser |
| THEME-10 | Phase 20 | `validate --strict` runs the same theme checks before `generate` |

**Coverage:** 5/5 v1 requirements mapped to exactly one phase · 0 orphans · 0 duplicates. v2 requirements (THEME-13..15, READ-04/05, REND-04, CATL-13/14/16/18/22, WORK-12) are not in this roadmap.

**Ordering rationale:** The phases follow the research build order ENGINE → DATA → PREVIEW → ROUTE → GATE. The engine lands first (Phase 16) because it defines the token contract, the injection-proof grammars and the contrast matrix the 21 authored themes must satisfy; authoring the data next (Phase 17) is the long pole and is reviewable on the token strip. The preview page (Phase 18) is the only consumer and registers as a first-class artifact in the same change as its entry, its root name and the hero link, because a half-registered artifact cannot be checked. Routing and history (Phase 19) is the highest-risk phase and can only be exercised on the rendered page. The validation gate and acceptance hardening land last (Phase 20) because `validate` must run the same engine checks, and first paint, a11y and 21-theme contrast need a real browser, not unit tests. `catalogue.json` + `components.json` byte-identity is the regression proof carried through every phase.

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 16. Theme Engine & Token Contract | 3/3 | Complete    | 2026-12-07 |
| 17. The 21 Authored Theme Definitions | 2/2 | Complete    | 2026-12-07 |
| 18. Theme Preview Page & UI Kit | 2/2 | Complete    | 2026-12-07 |
| 19. Theme Switcher Route & History | 2/2 | Complete    | 2026-12-07 |
| 20. Validation Gate & Acceptance Hardening | 3/3 | Complete    | 2026-12-07 |
