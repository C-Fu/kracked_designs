# Project Research Summary

**Project:** kracked_designs
**Domain:** Static, zero-dependency generated-artifact catalogue (pure Node theme engine, GitHub Pages from the repo root)
**Milestone:** v2.2 Unified Themes
**Researched:** 2026-12-09
**Confidence:** HIGH overall for repository integration and ordering; MEDIUM for the CRT curvature recipe, cap numbers and final look.

## Executive Summary

v2.2 is two changes made of material the project already owns: a vocabulary swap (the ten legacy page tokens → the engine's `--kd-*`, deleting the four private `:root` blocks) and one new effect strength (`crt.curvature`) that paints an overlay-only CRT illusion on a fourth fixed `html::after` layer. Nothing is installed and no new module is warranted. The engine (`themes.mjs`) owns the vocabulary and the cap table; pages only consume.

The recommended path is emission-first, then rename-by-role, one module per step, with **no alias layer**: M1 makes the engine emit a complete page token block everywhere; M2 migrates the shared reader; M3 variants; M4 components; M5 render; M6 curvature; M7 acceptance with exactly one attributed baseline re-record. The rename is not mechanical: `--accent-2` splits by role (links/actions → `--kd-accent`, focus/non-text → `--kd-accent-alt`) because `accentAlt` as text fails 4.5:1 on 4 of 21 themes; `--dim` splits by text vs border; `--radius`/`--mono`/`--sans` are same-name-different-meaning renames that deliberately change output.

The risks concentrate in three places: a half-migrated page (legacy block deleted while consumers remain), the reader (shared by 23 pages, emitted last, historically the winning cascade), and curvature escaping the composited-contrast proof or clipping fixed chrome. Mitigation is structural: one declaration site, a repo-wide no-legacy-var pin, an extended ancestor mask/clip ban, curvature as a modelled overlay source under a conservative cap, and one reviewed re-record at acceptance.

## Key Findings

### Recommended Stack

**Stack additions: none to install.** The milestone is a rename of 186 `var()` references across four CSS string constants (`reader.mjs`, `render.mjs`, `variants.mjs`, `components.mjs`) plus one closed-schema effect field. Platform features only: CSS custom properties, `radial-gradient()`, inset `box-shadow`, elliptical `border-radius` (`x / y`), `calc()`, per-theme `color-scheme`, and existing Node built-ins (`node:test`, `node:assert`, `node:fs/promises`, `node:path`).

**The decisions that matter:**
- **Rename by role, not by name.** `--accent-2` (30 refs) splits: link/action text → `--kd-accent` (min 4.83:1); focus rings and non-text → `--kd-accent-alt` (3:1 role, min 3.04). `--dim` (43 refs): `color:` → `--kd-text-muted`; `border-color:` → `--kd-border`.
- **No compatibility aliases, not even temporarily.** Artifacts are generated and regenerate atomically; aliases keep two vocabularies alive, hide a page that missed the engine block, and need a second deletion pass.
- **Same name, different meaning is the real trap.** `--radius` (fixed 10px) → `--kd-radius` (authored 0–16px, often 0–2px) and `--mono`/`--sans` system chains → `--kd-font-mono`/`--kd-font-sans` theme families. Do not preserve the old values.
- **`themeFile` becomes required for visually correct output.** No hidden fallback palette; tests that assert CSS must pass a theme file.
- **Delete `html{color-scheme:dark}`** from all three page modules; the engine block owns per-theme `color-scheme`.
- **Keep** `--c` and `--cell-color` (per-item data), the `::backdrop` literal scrim, the neutral viewer stage and iframe base.
- **Curvature** is gradients + elliptical radius + inset shadow on `html::after`: no filter, transform, mask, clip-path, image, canvas or JS. Keep alpha conservative (≈0.2–0.3) and let geometry carry the effect.

### Expected Features

**Must have (table stakes):**
- Unified `--kd-*` on all 24 HTML artifacts; every referenced token declared by that page's engine block.
- Legacy `:root` block deleted from all four source sites with **zero remaining references** (repo-wide pin).
- Semantic role mapping audited per selector, not a mechanical rename.
- `pageTheme` policy applied everywhere: variants → own theme, root/components → default (`imperial_ui`), preview → all 21.
- Reader drawer follows the page theme (the largest surface a visitor reads).
- Hard-coded literals removed or token-derived (light themes exist: `gundam_ui` is white).
- Contrast preserved for the **real page pairs**, not just the kit's 8 gated pairs.
- Determinism and drift gates stay green; `catalogue.json`/`components.json` byte-identical.
- Curvature: validated capped strength with neutral default `0`; elliptical overlay-only rounding; edge falloff; no clipping or pointer capture; composited contrast proof; neutral default emits nothing; preview row + demo; reduce-effects contract.

**Should have (differentiators):** theme personality on catalogue chrome, per-theme typography on chrome, themed reader drawer, focus ring in `accent-alt` everywhere, a documented `--kd-*` role table, palette swatch meta line on variants pages; for curvature: glass highlight, curvature-coupled vignette, scanline edge-fade, demo-only bezel, sparse identity-led authoring, slight asymmetry.

**Defer (v2.2.x / v2.3+):** glass highlight, scanline edge-fade, bezel, chrome polish and the README role table to v2.2.x; per-theme typography on chrome, RGB phosphor mask in the demo only, and EFFECT-06 (`prefers-reduced-motion`) to v2.3+.

### Architecture Approach

The theme engine stays a pure leaf. v2.2 **adds no new module**: it widens one existing seam (the page-theme edge) and one existing contract (the effect vocabulary).

**Major components:**
1. `themes.mjs` (MODIFIED) — new `renderPageThemeCss(themeFile, key)` emitting one block (tokens + effects + `color-scheme`); `crt.curvature` in `EFFECT_SPEC`; curvature declarations; `html::after` rule in `EFFECTS_CSS`; curvature as a fifth source in `effectOverlaySources`.
2. `reader.mjs` (MODIFIED, CSS only) — `READER_CSS` renamed to `--kd-*`, its `:root` palette deleted; `MARKDOWN_CSS` untouched.
3. `render.mjs` / `variants.mjs` / `components.mjs` (MODIFIED) — same call site switch, per-module renames, legacy block and `color-scheme` deletion; variants sets `data-theme` unconditionally.
4. `theme-preview.mjs` (MODIFIED, curvature only) — CRT demo sample, `capLabel` cap shape, `REDUCE_EFFECTS_CSS` selector; already a pure `--kd-*` consumer.
5. `artifacts.mjs` / `validate.mjs` / `catalog.mjs` (UNCHANGED) — `themeFile` already threads through; curvature rides the existing named-failure path.
6. `fixtures/artifact-baseline.json` (RE-RECORDED ONCE) — at acceptance only.

**Key patterns:** emission before consumption; one seam / one selector policy (`:root` for keyless pages, `:root[data-theme]` for variants); the static effect layer consumes only variables; paint over, never clip an ancestor; attributed byte events with a single baseline re-record.

### Critical Pitfalls

1. **Accent families do not map 1:1 (C1)** — legacy `--accent` meant "positive match" and `--accent-2` meant "action/link/focus", while the engine preview uses `accent` for links. Avoid by writing a role ledger per selector first (status / link-action / focus / decoration), keeping the per-token selector allowlists, and checking red- and yellow-accent themes for status meaning.
2. **Incomplete usage inventory (C2)** — grep for `var(--bg)` misses inline aliases (`--c`, `--cell-color`), JS-set styles (toast `cssText`, editor `setProperty`), `color-mix()` operands, attribute-only consumers, and hard-coded literals. Avoid by building the inventory as data and pinning the exact alternation (longest-first, exempting local aliases).
3. **Cascade fights while both vocabularies coexist (C3)** — the reader block is emitted last and wins the legacy names today; a reader `:root` fallback would repaint every page. Avoid by making the engine block the **sole declarer**, deleting each module's block in the same step as its last consumer re-points, and pinning composition order.
4. **Curvature masks clip fixed UI or hide corner content (C5)** — the containing-block guard does not cover `mask`/`clip-path`/`overflow`, and a hard rounded clip hides the 44px back link and theme select. Avoid by masking only overlay pseudo-elements, extending the ancestor ban, and capping radius (UAT at 320px and 1280px).
5. **Curvature escapes the composited-contrast proof (C6)** — gradients are position-dependent; model the **max** alpha text can sit under, model the highlight (lightening can also fail), add both sources to `effectOverlaySources` and `ALPHA_CAP`, and lower the cap rather than re-thresholding.

Also critical: **C7** fixed-count consumers (literal `9`, `CAP_VAR`, `ALPHA_CAP`, `capLabel`, print/forced-colors/reduce lists, reader-reset-last pin), **C8** determinism and 24-artifact churn (canonical iteration orders, LF only, exact-string pins, `INDEX_HUNK`), **C9** baseline provenance (generate → check → validate → record → review; never record a mixed tree).

## Implications for Roadmap

Based on research, the suggested phase structure is the five-phase build order from ARCHITECTURE (seven machine steps M1–M7):

### Phase A: Page token blocks everywhere (M1)
**Rationale:** A rename can never reference an undefined variable if the definition already exists everywhere; this buys a proof at every later step.
**Delivers:** `renderPageThemeCss` in the engine, three call sites switched, variants `data-theme` unconditional, new engine tests. No renames.
**Addresses:** pageTheme policy; effects and colours from the same theme object.
**Avoids:** C4 (conditional attribute), the "renamed before emitted" anti-pattern.
**Artifact delta:** 23 HTML (index, components, 21 variants), additive block only; both JSON envelopes and `theme-preview.html` unchanged.

### Phase B: Reader adopts `--kd-*` (M2)
**Rationale:** The reader is shared by 23 pages and is the last legacy block in emission order; settle the one layer every page depends on first.
**Delivers:** `READER_CSS` renames; `:root` palette deleted; drawer inherits the page block; reader test pins updated.
**Avoids:** C3 (reader palette poisoning), "drawer from another site".
**Artifact delta:** 23 HTML.

### Phase C: Page modules migrate (M3–M5)
**Rationale:** Run from the most theme-specific page to the least: variants (already keyed) → components (sticky bar) → render (bespoke viewer).
**Delivers:** three plans, each with its own renames, legacy-block + `color-scheme` deletion, literal mapping, exact-string pin updates, and the final repo-wide grep gate.
**Addresses:** legacy block deleted with zero references; literal removal; light-theme correctness.
**Avoids:** C2, C8, M2 dark literals.
**Artifact delta:** 21 variants, then components, then index.

### Phase D: Curvature (M6)
**Rationale:** Sequenced after all renames so its diff (new field + new overlay) is not entangled with the vocabulary diff.
**Delivers:** `EFFECT_SPEC.crt.curvature`, derived declarations, `html::after` rule, overlay source, safety/data test updates (`CAP_VAR`, `ALPHA_CAP`, residual), `themes.json` values, preview demo + reduce selector.
**Addresses:** curvature table stakes.
**Avoids:** C5, C6, C7, M1, M5, M6.
**Artifact delta:** all 24 HTML; `themes.json` as source.

### Phase E: Acceptance (M7)
**Rationale:** One place to prove the whole tree and record the baseline under a written rule.
**Delivers:** full suite green, one baseline re-record, browser UAT (light-theme drawer, sticky filter bar, viewer fullscreen, curvature high/low, reduce effects), final `generate --check` 26/26.

### Phase Ordering Rationale

- Emission must precede any rename (A → B).
- The shared reader goes first among renames so every later page diff is single-layer (B → C).
- Curvature depends on the token block existing and is kept in its own phase so each phase's artifact delta has a single cause (A → D; D and C may overlap in source but should not).
- Acceptance is last by construction; the byte-baseline test is expected red from M1 to M6 and is excluded from interim gates by design.

### Research Flags

Phases likely needing deeper research during planning:
- **Phase D (curvature):** the visual recipe and cap are the only MEDIUM-confidence area; exact gradient stack, cap numbers and residual movement must be tuned against the gate and browser UAT.
- **Phase C (page-pair audit):** thresholds for `color-mix()`-derived shades and the active-search-mark pair are not yet specified.

Phases with standard patterns (skip research-phase):
- **Phase A:** pure wiring, fully documented by the committed engine.
- **Phase B / C:** renames with an explicit inventory and pin checklist.
- **Phase E:** the baseline/UAT process is already established from v1.4–v2.1.

### Cross-Research Contradictions Resolved

1. **Overlay count.** PITFALLS C7/M1 warn about a possible "fifth overlay"; STACK and ARCHITECTURE place curvature on `html::after` as the **fourth of the ≤4 budget** (scanlines, bloom, grain+vignette, curvature). Resolution: it is the fourth and last; the budget is unchanged; a fifth layer would require an explicit budget change.
2. **Curvature shade colour.** ARCHITECTURE's sketch derives the shade from `paint('background')`, which STACK shows is invisible on light themes (white background). Resolution: darken the background's RGB before painting (or deliberately choose another token), derive the highlight direction from background luminance, and feed the same values to `effectOverlaySources` so the proof and CSS cannot drift.
3. **Regeneration cadence.** STACK says "regenerate once"; ARCHITECTURE stages per-step commits with regeneration at every step. Resolution: one vocabulary flip with no aliasing (STACK), executed as attributed per-step commits each ending self-consistent at `generate --check` 26/26 (ARCHITECTURE); only the **baseline** re-record is once.
4. **Reader typography.** FEATURES/PITFALLS M4 warn that theme sans (`Arial Narrow`, `Comic Sans MS`) hurts long README prose, while ARCHITECTURE decides full palette inheritance. Resolution: inherit the palette; decide the reader body font separately and pin it.
5. **Reduce effects.** FEATURES leaves curvature exemption open; STACK and ARCHITECTURE say add `html::after` to the dimmed selector list. Resolution: include it and record the decision.
6. **Cap value.** ARCHITECTURE proposes `{ radiusPx: 36, shadeAlpha: 0.3, highlightAlpha: 0.12 }`; STACK recommends ≈0.2–0.3 and lowering it if the composited model fails. Resolution: provisional only; the final cap is gate-tuned after implementation.

### Open Decisions the Requirements Step Must Settle

1. **Accent role split for links vs focus (and status).** Recommended: links/actions → `--kd-accent`; focus rings → `--kd-accent-alt`; matched/ambiguous badges → a documented decision that keeps them distinguishable and avoids a red "error" read. `accent-alt` as text fails 5/21 themes on surface, so status text may need `accent` or `text`. Pin per-token selector allowlists.
2. **Reader palette: deletion vs scoped fallback.** Recommended: delete `READER_CSS`'s `:root` and inherit the page block. A `.reader`-scoped block generated by the engine from the default theme's tokens is a recorded contingency only if UAT finds a real legibility failure — never hand-written literals.
3. **Curvature cap value and residual decision.** Exact `{ radiusPx, shadeAlpha, highlightAlpha }`; whether `D01_RECORDED_RESIDUAL` changes; and the rule if it does: lower the cap rather than record a new residual, or record one only with an explicit human decision. Never re-threshold. Also choose the recipe variant (oversized inset overlay vs `100vmax` corner-mask spread) and the per-theme authoring set within G1–G8.
4. **Migration phase granularity.** Five phases A–E (M1–M7) as recommended, or fewer/more: whether Phase C is one phase with three plans or three phases, and where the final grep gate lands (last migration plan vs acceptance).
5. **Baseline re-record rule.** One re-record at acceptance only; the acceptance rule ("every changed hash attributable to a planned byte event, both JSON envelopes unchanged, index exception hunk still occurs exactly once with an updated hash, theme-preview remains the only unhashed new artifact"); the byte-baseline test stays out of interim gates.
6. **Conventions to pin.** Variants keyed `:root[data-theme]` vs root/components plain `:root` (recommended: keep as decided, do not add `data-theme` to root/components); theme radius/fonts accepted on chrome and reader while the viewer's 12px and fullscreen's 0 stay literals; whether `::selection` is themed.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Repository integration and the measured contrast table are read/computed from committed source; the curvature recipe is MEDIUM (platform CSS certain, final look is browser UAT). |
| Features | MEDIUM | Repo-integration claims HIGH; CRT techniques MEDIUM-HIGH from independent implementations; noticeability ordering and aesthetic ranges MEDIUM-LOW (not user-tested). |
| Architecture | HIGH | Integration points and migration facts read from source; the curvature CSS mechanism and cap numbers are a design proposal, not yet implemented or browser-verified. |
| Pitfalls | HIGH | Every count, selector, line reference and test pin inspected in this tree; browser performance magnitudes reasoned, not measured. |

**Overall confidence:** HIGH for *what to do and in what order*; MEDIUM for curvature's final numbers and look.

### Gaps to Address

- **Curvature look and cap:** needs browser UAT at high/low strength, 320px and 1280px, on dark and light themes; cap may move the residual.
- **Page-pair audit:** the engine gate covers only the kit's 8 pairs; decide the ledger's pairs, thresholds and how `color-mix()` values are computed.
- **Light-theme UAT:** six light backgrounds; the drawer, pressed states, form controls, toast and viewer must be checked on at least one light theme per page type.
- **Performance:** masked/shadowed fixed-layer cost on `components.html` and a media-heavy variants page is unmeasured; measure before finalising the recipe.
- **Reader font:** whether theme sans is acceptable for long-form prose on the `Arial Narrow` and `Comic Sans MS` themes.
- **Accent status semantics:** red-accent (`first_order_ui`) and yellow-accent (`cyberpunk_ui`) themes need a deliberate matched/ambiguous treatment.

## Sources

### Primary (HIGH confidence)
- Repository inspection (2026-12-09): `scripts/lib/themes.mjs` (token contract, `EFFECT_SPEC`, caps, `EFFECTS_CSS`, overlay sources, `pageTheme`, reader reset), the four page modules, `theme-preview.mjs`, `artifacts.mjs`, `catalog.mjs`, the effect/safety/page-effect/byte-baseline test suites, `themes.json`, `.planning/PROJECT.md`, `.planning/STATE.md`.
- Measured contrast table computed with the engine's own `contrastRatio` + `round2` over all 21 themes (accentAlt 3.04–4.40 on background for 4 themes; accent min 4.83; textMuted min 4.58; muted-on-accent min 1.01).
- `11-UI-SPEC.md` accent reservation (`--accent` = matched badge, `--accent-2` = link/focus/ambiguous).
- MDN: containing block rules (`filter`, `transform`, `will-change`, `contain`), `mask`, `::backdrop`; W3C WCAG 2.2 flicker/pause.

### Secondary (MEDIUM confidence)
- Independent CSS CRT implementations (HorizonX, Glitch Ezolab, Bob's Blog, GlassMarshmallow, Effect.Labs, s11a, Imetomi) — converge on elliptical radius + edge falloff + faint highlight + scanlines; none is an official spec.
- Browser performance magnitudes for masked fixed layers on long pages — reasoned from layer compositing/GPU memory, needs measurement.

### Tertiary (LOW confidence)
- Noticeability ordering and aesthetic cap ranges — reasoned from visual salience and contrast math, not user-tested on this repo.
- `ckorhonen` CRT reference notes — single low-detail source; corroborated by the others.

---
*Research completed: 2026-12-09*
*Ready for roadmap: yes*
