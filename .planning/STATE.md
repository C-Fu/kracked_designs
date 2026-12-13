---
gsd_state_version: 1.0
milestone: v2.4
milestone_name: Design-System Atlas
status: milestone_complete
stopped_at: v2.4 Design-System Atlas shipped - ready for the next milestone
last_updated: "2026-12-13T02:40:21.909Z"
last_activity: 2026-12-13 -- quick task 261213-k21 complete (red pins refreshed; byte baseline expected-red)
progress:
  total_phases: 4
  completed_phases: 4
  total_plans: 9
  completed_plans: 9
  percent: 100
---

# Project State

## Project Reference

See: `.planning/PROJECT.md` (updated 2026-12-13)

**Core value:** Anyone (human or AI) can go from "which mockup looks like what I need" to "here is its prompt, design language, palette, components, and live preview" in one click.
**Current focus:** none - v2.4 shipped; next milestone not started

## Current Position

Phase: 50
Plan: Not started
Status: Milestone complete
Last activity: 2026-12-13 - Completed quick task 261213-g5r: 10 new theme mockups

## Performance Metrics

**Velocity:**

- Total plans completed: 148
- Plans per phase: 4 (P1), 3 (P2), 3 (P3), 4 (P4), 2 (P5), 2 (P6), 2 (P7), 2 (P8), 1 (P9), 1 (P10), 2 (P11), 3 (P12), 2 (P13), 3 (P14), 3 (P15), 3 (P16), 2 (P17), 2 (P18), 2 (P19), 3 (P20), 3 (P21), 2 (P22), 1 (P23), 2 (P24), 2 (P25), 1 (P26), 1 (P27), 1 (P28), 2 (P29), 3 (P30)

**By Phase:**

| Phase | Plans | Status |
|-------|-------|--------|
| 01 Foundation & Publishing Plumbing | 4 | verified |
| 02 Theme Reorganisation | 3 | verified |
| 03 Documentation & Prompt Formula | 3 | verified |
| 04 Catalogue, Live Preview & Discovery | 4 | verified |
| 05 Artifact Registry & Public Catalogue Data | 2 | complete (verified 12/12; digest stale at close — see Deferred Items) |
| 06 Per-Theme Variant Pages | 2 | complete (verified 12/12; digest stale at close — see Deferred Items) |
| 07 Component Index | 2 | complete (verified 13/13; digest stale at close — see Deferred Items) |
| 08 Authoring Workflow | 2 | complete (verified 14/14) |
| 09 Envelope — `componentCount` in `catalogue.json` | 1 | complete (verified 7/7) |
| 10 Root Discovery — Hero Nav & Per-Card Variants Links | 1 | complete (verified 8/8; S6 deviation accepted) |
| 11 Components Filter — Live Search on `components.html` | 2 | complete (verified 18/18; UAT-backed) |
| 12 Markdown Renderer & Rule Map | 3 | complete (verified 13/13; digest stale at close) |
| 13 Reader Drawer Component | 2 | complete (23/25 human_needed; human items validated "all good"; digest stale at close) |
| 14 Baked Integration Across 23 Pages | 3 | complete (verified 21/21) |
| 15 Deep-Link Routing & History | 3 | complete (verified 8/8; D-11 UAT matrix green) |
| 16 Theme Engine & Token Contract | 3 | complete (verified 13/13) |
| 17 The 21 Authored Theme Definitions | 2 | complete (verified 12/12) |
| 18 Theme Preview Page & UI Kit | 2 | complete (verified 16/16; 2 declared backstops covered by Phase 20 UAT; digest stale at close) |
| 19 Theme Switcher Route & History | 2 | complete (verified 27/28; first-paint filmstrip covered by Phase 20) |
| 20 Validation Gate & Acceptance Hardening | 3 | complete (verified 31/31; browser UAT + filmstrip accepted) |
| 21 Reference Comparison & CMP Backfill | 3 | complete (verified 30/30) |
| 22 Component Extras | 2 | complete (verified 7/7) |
| 23 Reader TOC & In-README Search | 1 | complete (verified 21/21) |
| 24 Live Token Editor | 2 | complete (verified 30/30) |
| 25 Broader CommonMark | 2 | complete (verified 13/13) |
| 26 URL-Synced Components Filter | 1 | complete (20/22 human_needed; UAT closed 2 pass / 1 accepted / 0 pending) |
| 27 Prompt-Formula Helper | 1 | complete (8/9 gaps_found frontmatter; closure appended `0d6fb50` and re-verified at the audit head) |
| 28 Root Forward Link | 1 | complete (verified 13/13) |
| 29 Shared Back-Link & Tap-Target Polish | 2 | complete (verified 16/16) |
| 30 v2.0 Acceptance | 3 | complete (verified 27/27; 12/12 browser UAT rows) |
| 31 Effect Vocabulary & Validation | 2 | complete (verified 13/13; digest stale at close — see Deferred Items) |
| 32 Effect Declarations, Base Layer & Preview Surfaces | 2 | complete (verified 17/17; digest stale at close — see Deferred Items) |
| 33 Page Application Wiring | 2 | complete (verified 5/5) |
| 34 Author Effects for All 21 Themes | 5 | complete (verified 4/4) |
| 35 Safety Proofs & Acceptance | 3 | complete (30/32 gaps_found; 2 residuals user-accepted at close — see Deferred Items) |

**Gate (at v1.4 close):** `validate --strict` 0 errors, 0 warnings (themes 21 checked) · `generate --check` 26 artifacts up to date · `catalogue.json` + `components.json` byte-identical · 362 tests (360 pass, 2 expected skips).
**Gate (at v2.0 close):** `validate --strict` 0 errors, 0 warnings (themes 21 checked) · `generate --check` 26 artifacts up to date · `catalogue.json` + `components.json` byte-identical · 515 tests (513 pass, 2 expected skips) · 12/12 browser UAT rows over plain HTTP.
**Gate (at v2.1 close):** `validate --strict` 0 errors, 0 warnings (themes 21 checked) · `generate --check` 26 artifacts up to date · `catalogue.json` + `components.json` byte-identical · 595 tests (593 pass, 2 expected skips) · 13-row browser UAT over plain HTTP (12 PASS, 1 proxy for fullscreen).
| Phase 12 P01 | 5min | 2 tasks | 3 files |
| Phase 12 P02 | 25min | 4 tasks | 3 files |
| Phase 12 P03 | 20min | 3 tasks | 3 files |
| Phase 14 P01 | 12min | 2 tasks | 28 files |
| Phase 14 P02 | 10min | 2 tasks | 3 files |
| Phase 14 P03 | 15min | 3 tasks | 4 files |
| Phase 15 P01 | 45min | 3 tasks | 26 files |
| Phase 15 P02 | 30min | 2 tasks | 3 files |
| Phase 15 P03 | 20min | 3 tasks | 0 files |
**Per-Plan Metrics:**

| Plan | Duration | Tasks | Files |
|------|----------|-------|-------|
| Phase 29 P01 | 18min | 2 tasks | 32 files |
| Phase 29 P02 | 25min | 2 tasks | 3 files |
| Phase 35 P01 | 45min | 3 tasks | 2 files |
| Phase 35 P02 | 55min | 3 tasks | 5 files |
| Phase 35 P03 | 90min | 3 tasks | 5 files |
| Phase 36 P01 | 8min | 2 tasks | 28 files |
| Phase 36 P02 | 10min | 2 tasks | 25 files |
| Phase 36 P03 | 25min | 3 tasks | 39 files |
| Phase 37 P01 | 6min | 2 tasks | 29 files |
| Phase 37 P02 | 8min | 2 tasks | 3 files |
| Phase 37 P03 | 5min | 3 tasks | 15 files |
| Phase 38 P01 | 21min | 2 tasks | 1 files |
| Phase 38 P02 | 12min | 3 tasks | 3 files |
| Phase 38 P03 | 20min | 3 tasks | 1 files |

## Accumulated Context

### Decisions

- One theme = one folder, lowercase `<subject>_ui` (matches `gundam_ui`/`metro_ui`/`shoes_ui`).
- Existing committed folders are not churned; `cyberpunk_ui` keeps its light+dark pair (root light variant becomes its own `cyberpunk_light_ui`).
- Variants live as sibling pages in the same folder (`wipeout_ui/dark-mode.html`, `design-system-reference.html`; `yumeroom_ui/full-mockup.html`; `first_order_ui/bridge-console.html`).
- Root cyberpunk dark HUD deleted (SHA-256 verified identical to `cyberpunk_ui/index.html`); Imperial console gets its own `imperial_ui`.
- Reference clips committed only as compressed cuts; originals (~91 MB) stay gitignored in place. Compressed clips are renamed on intake to drop `_compressed`.
- `shoes_ui` keeps all three `JORDANTRIANGLE*.png`; the Prism Folio prayer-times screenshot is parked for a future theme.
- `wtrp` → `teenage_engineering_ui/index.html` was done by the author; the engine verifies it as `skip-done`.
- `.planning/` is publicly readable under `.nojekyll`; accepted by design, mitigated with `robots.txt` and a no-secrets rule.
- **Manifest status `seed`**: a theme with references but no mockup. Seeds have empty `pages`, require ≥1 reference, and are skipped by the catalogue and the docs checks.
- **Catalogue is generated, not hand-written**: `renderCatalogue()` writes the root `index.html` from `mockups.json`; Pages runs no build, so the file is committed and `generate --check` is the drift gate.
- **Hash routing** (`#/<folder>/<page>`), one lazy iframe, fullscreen on the wrapper, iframe `src` removed on close.
- **One prompt per theme**: the README quote and the manifest prompt must be identical; `validate` enforces it (`DOCS-01-prompt-mismatch`).
- **v1.1 — one artifact map** (`GEN-01`): `generate` renders all 25 artifacts through `scripts/lib/artifacts.mjs`; `--check` byte-compares stale/missing/orphaned. Full decision log in PROJECT.md.
- **v1.1 — frozen public envelope** (`CATL-11`): `catalogue.json` schema `1.0` is a whitelist projection (`note`/`order`/`references` never leak), deterministic, with `componentsUrl`.
- **v1.1 — variants are generated siblings** (`CATL-10`/`CATL-15`): script-free `<folder>/variants.html` per live theme; Preview reuses `#/<folder>/<page>`; no mockup HTML edited.
- **v1.1 — component index** (`CATL-12`/`VAL-01`): one parse → `components.json` + `components.html` (203 records); exact-token/slug joins only; gaps are data, corruption-only errors.
- **v1.1 — authoring** (`WORK-10`/`WORK-11`): `add` validate-before-write/atomic, `scaffold` house skeleton whose `TODO(author):` holes fail `--strict` (`DOCS-02`); neither auto-generates or commits.
- **v1.2 roadmap** (Phases 9–11, coarse): envelope first (`CATL-21` additive `counts.componentCount` appended last under frozen `"1.0"`, escape hatch = split constants + catalogue-only `"1.1"` if already published) → root hero/card discovery (`CATL-19` "Browse themes" → `#grid`, no new landing artifact; `CATL-20` sibling variants anchors on all 21 live cards) → components filter (`CATL-17`). Each step regenerates exactly one artifact with `components.json` + 21 `variants.html` byte-identical as regression proof; byte-gate woven through every phase, not a standalone phase.
- **v1.2 — catalogue-only schema 1.1** (`CATL-21`): `catalogue.json` proved already published at 1.0, so `componentCount` shipped under split per-file constants (`CATALOGUE_SCHEMA_VERSION` 1.1, `PUBLIC_SCHEMA_VERSION` never bumped); threaded fail-fast from the single components parse; `components.json` stays 1.0 and byte-identical.
- **v1.2 — root discovery** (`CATL-19`/`CATL-20`): plain server-rendered hero anchors plus an unconditional sibling variants anchor on every live card (21 + noscript twins); no new landing artifact; the frozen hash router was proven over real HTTP (S1–S5 exact; S6 back-hash deviation accepted as deterministic `close()` behaviour).
- **v1.2 — components filter** (`CATL-17`): one guarded inline classic script over generator-emitted `data-*` attributes; toolbar stays `hidden` until the wiring is verified; no `fetch`, `innerHTML`, or history writes; the full list remains with JS off.
- **v1.3 roadmap** (Phases 12–15, coarse): renderer → drawer component → baked integration → routing. Reachable-set baking (root = linked READMEs + root README + `references/INDEX.md`; components = the 18 record-bearing theme READMEs; variants = its own theme), native `<dialog>` + `showModal()`, push-on-open with a state-guarded `history.back()` dismiss, CMP/hex rules opt into inline code spans while fences stay opaque, `catalogue.json` + `components.json` byte-identical as regression proof, page weight measured at the Phase 14 gate.
- **v1.3 — renderer & rule map** (`REND-01`/`REND-02`): two-stage pure renderer (block tokenizer → recursive inline scanner) over one shared `esc()` leaf; ordered token-level rule map (prompt → hex → cmp → status → page) that never sees serialized markup; fences opaque; a rule never changes textContent.
- **v1.3 — reader drawer** (`READ-02`/`READ-03`/`REND-03`): native `<dialog>` + `showModal()`, clone-only templates, three states, refcounted single-owner scroll lock; two overlays with one owner per concern so the viewer resumes cleanly.
- **v1.3 — baked integration** (`READ-01`/`BAKE-01`/`BAKE-02`): reachable-set baking (root 23, components 21, variants 1) from explicit key arrays; one shared reader script per page, emitted first; `variants.html` gains a script, succeeding its v1.1 script-free pin; page weight accepted as evidence, pinned by `generate --check`.
- **v1.3 — routing** (`ROUT-01`..`ROUT-03`): `parseHash` discriminated union (`readme`/`viewer`/`none`); one drawer-owned history session (push once, replace within, seed cold, guarded back on dismiss); `popstate` only; unknown keys/sections fail safely in textContent-built states.
- **v1.4 roadmap** (Phases 16–20, coarse): engine (`THEME-09`) → data (`THEME-08`) → preview (`THEME-11`) → route (`THEME-12`) → gate (`THEME-10`). The contrast matrix is settled in Phase 16 before the 21 themes are authored; routing/history is the highest-risk phase; the preview is standalone (no reader integration), uses a page-private `parseThemeHash` (the shared `parseHash` is never extended), `--kd-*` kit-scoped tokens, local font stacks only, push per switch, a blocking contrast gate with named exemptions, and canonicalises an unknown cold key.
- **v2.0 roadmap** (Phases 21–30, dependency-ordered, user-approved grouping): reference comparison + CMP backfill → component extras (`llms.txt`, contrast badges) → reader TOC/search → live token editor → broader CommonMark → URL-synced components filter → prompt-formula helper → root forward link → shared back-link/tap-target polish → v2.0 acceptance. Polish/acceptance phases carry no requirement ids; `catalogue.json` + `components.json` byte-identity is the regression proof carried through every phase.
- **v2.1 roadmap** (Phases 31–35, coarse, byte-gated order from research): effect vocabulary + validation (∅ artifact delta) → declaration renderer + `EFFECTS_CSS` base layer + preview surfaces (`theme-preview.html` only) → page application wiring (∅, proves inert) → author effects for all 21 themes (the one byte-moving event: exactly 24 HTML artifacts; `catalogue.json`/`components.json` byte-identical) → safety proofs & acceptance (composited worst-case contrast, "Reduce effects" pause control, no-`prefers-reduced-motion` grep pin, determinism, `sourceCommit`-only baseline diff). Effects use the `--kdfx-` namespace with complete per-theme blocks; caps are exported and shared with the legibility test; the reduced-motion deviation is accepted and mitigated by caps + pause control.
- [Phase 35]: D-01 proof implemented literally; it leaves one shipped pair below AA (first_order_ui/label-on-accent 4.43 < 4.5) - recorded and pinned, not re-thresholded. Cap-max limit 2.03:1 on 17/21 themes recorded. — No cap, threshold, theme or pair may be changed (plan prohibitions + sourceCommit-only baseline), so the measured residual is the honest record.
- [Phase 35]: Reduce effects ships on the preview only: presence attribute, one factor (0.35), pause + dim, no persistence. theme-preview.html is the only artifact that moved. — UI-SPEC D-02 locks; the preview is the only artifact excluded from the hashed baseline, keeping the re-record sourceCommit-only.
- [Phase 35]: v2.1 accepted on recorded evidence: sourceCommit-only re-record, full green gate (595 tests), 13-row UAT over plain HTTP (12 PASS, 1 human_needed for fullscreen), one pinned D-01 residual. — SourceCommit-only baseline rule plus per-pair contrast honesty; the residual and the fullscreen environment limit are recorded rather than waived.
- **v2.2 roadmap** (Phases 36–38, coarse, user-coalesced): unified vocabulary migration as one phase of three plans (M1 page token blocks emitted everywhere → M2 reader palette delete + rename → M3 variants→components→render renames + legacy block deletions + final grep gate; each step self-consistent at `generate --check` 26/26 with `catalogue.json`/`components.json` byte-identical, byte-baseline excluded while expected red) → CRT curvature (validated capped `crt.curvature` painted on `html::after`, overlay-source/contrast-proof integration, preview row + demo, cap tuning with residual sign-off) → v2.2 acceptance (full gate, browser UAT, exactly one attributed `KD_RECORD_BASELINE=1` re-record with byte-regression review). Rename by role, not by name; no alias layer. Phase numbering continues from v2.1 (starts at 36).
- [Phase 36]: M1 is emit-only: renderPageThemeCss appends the existing effect slice after the page's complete --kd-* token block, so the artifact delta is exactly +12 lines per page (23 HTML artifacts, +276 lines) with catalogue.json/components.json/theme-preview.html byte-identical. — One attributable block per page; legacy CSS keeps working until M2/M3, and appending (not merging) keeps the effect slice bytes provably unchanged.
- [Phase 36]: M2: READER_CSS :root palette deleted outright - reader CSS follows the page theme slice, so a local :root would shadow the inherited block
- [Phase 36]: M2: --accent-2 splits by role - links -> --kd-accent, focus/outline and the active search mark -> --kd-accent-alt
- [Phase 36]: M2: --dim splits by role - color: -> --kd-text-muted, border-color: -> --kd-border
- [Phase 36]: M3: all 131 legacy var() uses renamed by role (variants 37, components 37, render 57); four private :root palettes and html{color-scheme:dark} gone; legacy-name gate clean across 16 non-test modules — Role-first rename per the UI-SPEC ledger; the gate prevents reappearance
- [Phase 36]: M3: status badges neutral outlined (--kd-border/--kd-text/--kd-surface); links --kd-accent; focus/hover --kd-accent-alt; ::selection accent-on-background; only the four documented literals survive
- [Phase 36]: M3: light-theme proof from the emitted blocks - the engine classifies 7 light themes (docs said six; cyberpunk_light_ui is the seventh), all 56 page pairs pass; 8 console-clean screenshots committed under 36-03-proof/
- [Phase 37]: curvature cap {radiusPx:32, shadeAlpha:0.1, highlightAlpha:0.04}: keeps the recorded D-01 residual exactly first_order_ui/label-on-accent 4.43 over scanlines with zero per-theme curvature; G1-G8 pass — measured against the shipped engine this planning session; a stronger cap is a Phase 38 acceptance tuning decision, never a re-threshold here
- [Phase 37]: curvature shade RGB = theme background darkened 50% toward black (CURVATURE_DARKEN), 8-bit single rounding - never the raw background — raw background would be invisible on light themes (D-01)
- [Phase 37]: the contrast model's curvature pair reuses curvaturePaint, so painted and modelled values cannot drift — one derivation, two consumers (37-RESEARCH anti-drift rule)
- [Phase 37]: no per-theme curvature authored in 37-01 (that is 37-03): every curvature alpha is 0, so D01_RECORDED_RESIDUAL stays byte-identical — residual changes require explicit human sign-off
- [Phase 37]: The curvature caption is baked from a second map KD_CURVATURE built by curvaturePaint, not from KD_EFFECTS (formatted strengths only) - resolves the D-03 wording inside CONTEXT discretion; one apply still updates strip and caption — Re-implementing the paint formula in the page would let the display drift after tuning
- [Phase 37]: Per-theme curvature authored (cyberpunk 0.5, yumeroom 0.4, telemetry_rack 0.5, plc_hmi 0.3, stratcom 0.35, rackmount 0.4, irix 0.3, imperial 0.05; first_order and all others omitted): the recorded D-01 residual stays byte-identical at first_order_ui/label-on-accent 4.43 over scanlines - no re-record or sign-off needed; stratcom avoids the 0.3 G2 tie with motion — imperial 0.05 and the first_order omission are the user-confirmed residual-preserving path; any D-04-band value there would need a re-recorded residual with explicit human sign-off
- [Phase 38]: All five deferred UI observations accepted before the record - no byte-moving fix precedes the single re-record — Each row is an ACCEPT with a recorded reason in 38-01-SUMMARY.md; the 38-02 diff must stay attributable to Phases 36-37 only
- [Phase 38]: Attribution table frozen before the record: 22 changed HTML artifacts plus the index exception, each mapped to Phase 36/37 commits; both JSONs unchanged — D-01: the re-record diff must match the pre-written table exactly; any unattributable hash fails acceptance
- [Phase 38]: Exactly one KD_RECORD_BASELINE=1 run at HEAD 8c66f61: exit 0, 5 tests / 5 pass; env var cleared in the same shell invocation, no retry — A second run is a phase failure; the single log, exit code and the one-run statement are in 38-02-SUMMARY.md
- [Phase 38]: The record was reviewed against 38-01's pre-written table, never re-attributed after the fact: all 8 checker invariants PASS — 24 changed lines = 22 artifact hashes + index baseline + sourceCommit; catalogue.json/components.json byte-identical
- [Phase 38]: Nine-row D-02 UAT executed over the plain node:http harness in Playwright Chromium: rows 1-7 and 9 PASS with measured values; row 8 is a complete PROXY (served markup is exactly the JS-off DOM; the session exposes no JS-disabled context) — A row without an observed value is never PASS, and PROXY is allowed for row 8 only
- [Phase 38]: The 320px portrait inversion is recorded as ACCEPTED (measured 11.04px horizontal < 24.64px vertical), never fixed or failed — 38-01 disposition row 1: a fix would move 24 artifacts after the single record
- [Phase 38]: v2.2 ACCEPTED: all five ROADMAP Phase 38 criteria PASS, requirement trace 4/4 with no orphans, zero console errors on every cold load — Nine UAT rows (8 PASS + 1 complete PROXY), the trace table and the acceptance table are in 38-03-SUMMARY.md
- **v2.3 roadmap** (Phases 39–46, coarse, research-recommended 8-phase structure): planned data contract + drift guards (byte-inert) → upcoming shelf surfaces + `upcoming.html` → pilot pair (seed promotion + first planned promotion) → enterprise consoles batch (5) → hardware instruments batch (3) → consumer/editorial batch (3, light-theme contrast concentrated) → retro/period batch (4) → v2.3 acceptance (full gate, exactly one attributed `KD_RECORD_BASELINE=1` re-record, browser UAT). Phase numbering continues from v2.2 (starts at 39). Planned themes stay out of `mockups.json` and `themes.json`; promotion is one atomic commit (mockup + README + manifest + themes entry + planned drain + validate + generate).
- **v2.4 roadmap** (Phases 47–50, coarse): atlas artifact + card grid (ATLAS-01/02/04) → contrast mini-matrix + copy affordances (ATLAS-03/05) → discovery + contract tests (ATLAS-06/07) → v2.4 acceptance (ACCEPT-03). Phase numbering continues from v2.3 (starts at 47). `atlas.html` follows the `theme-preview.html`/`upcoming.html` registry pattern; contrast values ship the engine's own math from `scripts/lib/themes.mjs`; the page is complete with JavaScript off and the copy buttons are pure progressive enhancement.

### Pending Todos

- Rotate the GitHub PAT once cataloguing is finished (it appeared in earlier tool output).
- Re-encode `wipEout…25398` — the compressed cut (22.0 MB) is *larger* than its 14.7 MB source (`references/INDEX.md`).
- Optionally replace the 16 reconstructed prompts with the author's originals.
- `first_order_ui` has no `data-component` hooks despite being a component kit — deferred to v2.

### Blockers/Concerns

- **GitHub settings need one manual visit:** set the default branch to `master`, and Pages source to `master` / `(root)`. Not automatable.
- `master` and all tags are pushed (2026-12-13, `ab42e93`); the public `catalogue.json` envelope is now schema 1.1 (`components.json` stays 1.0). Pages still needs the setting above.
- On this machine `git hash-object` applies the `*.html text eol=lf` clean filter; use `Get-FileHash` or `hash-object --no-filters` for byte comparisons, or CRLF files (13 of the mockups) report false differences.

### Quick Tasks Completed

| # | Description | Date | Commit | Directory |
|---|-------------|------|--------|-----------|
| 261213-g5r | add 10 more themes, and mockups (preferably something we haven't done yet) | 2026-12-13 | ff48997 | [261213-g5r-add-10-more-themes-and-mockups-preferabl](./quick/261213-g5r-add-10-more-themes-and-mockups-preferabl/) |
| 261213-ipw | per-card slideshow: colour-bars plate -> interface screenshot on every root theme card | 2026-12-13 | 93184db | [261213-ipw-for-every-theme-card-on-the-root-catalog](./quick/261213-ipw-for-every-theme-card-on-the-root-catalog/) |
| 261213-k21 | fix the 7 fixable red pins left by the 10-theme quick task (count pins, atlas re-pin, effect data) | 2026-12-13 | add2e38 | [261213-k21-fix-the-7-fixable-red-pins-left-by-the-1](./quick/261213-k21-fix-the-7-fixable-red-pins-left-by-the-1/) |

## Deferred Items

Items accepted as tech debt at the v1.1/v1.2/v1.3/v1.4/v2.0/v2.1/v2.2 closes (2026-12-07/08/09/10), most recent first. Full lists: `.planning/milestones/v2.2-MILESTONE-AUDIT.md`, `.planning/milestones/v2.1-MILESTONE-AUDIT.md`, `.planning/milestones/v2.0-MILESTONE-AUDIT.md`, `.planning/milestones/v1.4-MILESTONE-AUDIT.md`, `.planning/milestones/v1.3-MILESTONE-AUDIT.md`, `.planning/milestones/v1.2-MILESTONE-AUDIT.md` and `.planning/milestones/v1.1-MILESTONE-AUDIT.md` (`tech_debt` blocks).

| Category | Item | Status | Deferred At | Milestone |
|----------|------|--------|-------------|-----------|
| tech_debt | v2.2 accepted debt: UI-review advisories P36 21/24 and P37 20/24 accepted with rationale at acceptance (portrait radius inversion at 320px, color-scheme declared only on the preview, .md-prompt purple literal, caption alpha formatting, dark-theme curvature subtlety, active search-match contrast under 4.5 on four themes); conservative curvature cap and per-theme values (imperial 0.05, first_order 0); IN-02 .md-prompt follow-up; 2 expected test skips; publishing still pending | accepted into backlog | 2026-12-10 | v2.2 |
| verification_gaps | 35-VERIFICATION.md | gaps_found acknowledged at close (2 residuals user-accepted: pinned contrast residual first_order_ui/label-on-accent 4.43:1 under scanlines; fullscreen UAT row as proxy evidence) | 2026-12-09 | v2.1 |
| verification_gaps | 26-VERIFICATION.md | human_needed acknowledged at close (carried from v2.0; UAT complete on disk: 2 pass, 1 accepted, 0 pending) | 2026-12-09 | v2.1 |
| verification_gaps | 27-VERIFICATION.md | gaps_found acknowledged at close (carried from v2.0; closure re-verified at the audit head) | 2026-12-09 | v2.1 |
| tech_debt | v2.1 accepted debt: no UI review for Phases 34/35 (Phase 32 UI review 24/24, advisories only); pinned contrast residual + cap-max model limit (global min 2.03:1 at absolute caps); recorded prefers-reduced-motion deviation (mitigated: caps + Reduce effects pause); 18 INFO code-review notes across 31-35; no `*-SECURITY.md` for v2.1 phases; 2 expected host test skips; untracked `.playwright-mcp/`; publishing still pending (push master+tags, Pages settings, PAT rotation) | accepted into backlog | 2026-12-09 | v2.1 |
| verification_gaps | 26-VERIFICATION.md | human_needed acknowledged at close (UAT complete on disk: 2 pass, 1 accepted, 0 pending; the 200% zoom half of the drawer backstop stays accepted debt, 320px covered by Phase 30 UAT) | 2026-12-08 | v2.0 |
| verification_gaps | 27-VERIFICATION.md | gaps_found acknowledged at close (closure appended at `0d6fb50`; re-verified at the audit head: `generate --check` 26/26, byte baseline green, README example retained and drift-pinned) | 2026-12-08 | v2.0 |
| tech_debt | v2.0 accepted debt: 22 INFO code-review notes (P21/22/25/27/28/29) + 3 deferred INFO (P30) + inline info notes (P23/24/26); no UI-REVIEW.md for the 7 v2.0 UI phases (21/22/23/24/26/28/29); no `*-SECURITY.md` for Phases 21-30; 200% zoom half of the P26 drawer backstop unobserved; stale STATE/state.json bookkeeping (STATE corrected); untracked `.playwright-mcp/`; 2 expected skips | accepted into backlog | 2026-12-08 | v2.0 |
| tech_debt | v1.4 accepted debt: Phase 19 UI 22/24 and late Phase 18 UI 20/24 (no blockers); 13 INFO code-review notes (P16: 3, P17: 2, P18: 3, P19: 4, P20: 1); no `*-SECURITY.md` for Phases 16-20; stale STATE bookkeeping (corrected); 1 host symlink skip + 1 guarded baseline-recorder skip | accepted into backlog | 2026-12-08 | v1.4 |
| verification_gaps | 13/13-VERIFICATION.md | human_needed (human items validated "all good"; digest stale at close) | 2026-12-07 | v1.3 |
| tech_debt | v1.3 accepted debt: Phase 13 UI 20/24 (5 advisories); 16 INFO code-review notes (P12: 5, P13: 5, P14: 4, P15: 2); no `*-SECURITY.md` for Phases 12-15; page weight accepted (root +341 KB, components +328 KB); 15-02 SUMMARY YAML unparseable; STATE bookkeeping (corrected); 1 host symlink skip | accepted into backlog | 2026-12-07 | v1.3 |
| tech_debt | v1.2 UI-review advisories (Phase 10 23/24; Phase 11 24/24 + 3 observations): defensive empty-state copy not implemented, 36×18 px variants tap target, stale noscript note, wrapped desktop toolbar, duplicate visible-count/live-region string | accepted into backlog | 2026-12-07 | v1.2 |
| tech_debt | 5 INFO-level code-review notes (Phase 9: 2, Phase 10: 3); no `*-SECURITY.md` for Phases 9-11 (STRIDE mitigations in code/tests); S6 back-hash router deviation accepted as frozen behaviour | accepted into backlog | 2026-12-07 | v1.2 |
| tech_debt | Housekeeping: stray v1.0-era `.planning/phases/03-04-VERIFICATION.md`; one host symlink-permission test skip | accepted into backlog | 2026-12-07 | v1.2 |
| verification_overrides | Phases 05-07 verification digests stale at close (later phases changed shared covered files); superseded by the v1.1 milestone audit re-verification at `5085633` | override closeout | 2026-12-07 | v1.1 |
| tech_debt | Phase 6/7 UI-review warnings (18/24, 19/24, no blockers): back-link UA margin, text-height tap targets, no root forward link to `components.html` (deliberate freeze) | accepted into backlog | 2026-12-07 | v1.1 |
| tech_debt | 13 INFO-level code-review notes (Phases 5-8); no `*-SECURITY.md` for Phases 5-8 (STRIDE mitigations in code/tests); SUMMARY-frontmatter under-listing (7/8) | accepted into backlog | 2026-12-07 | v1.1 |
| tech_debt | Publishing pending: push `master`, GitHub default-branch/Pages settings, PAT rotation | accepted into backlog | 2026-12-07 | v1.1 |

## Session Continuity

**Last session:** 2026-12-13
**Stopped at:** v2.4 Design-System Atlas shipped - ready for the next milestone
**Resume file:** None

### Tooling notes for this machine

- `gsd-sdk` cannot receive JSON args through PowerShell (quoting corruption). Use `node scripts/gsd.mjs query …` instead.
- Git identity + remote are repo-local via `scripts/load-git-env.ps1` (`. .\scripts\load-git-env.ps1`). Never commit `git.env`.
- `Start-Process -ArgumentList` splits values containing spaces — quote commit messages explicitly or use a message file.
- `git ls-files --error-unmatch` writes to stderr and aborts PowerShell loops; capture into a `HashSet` from `git ls-files` instead.
- PowerShell 5.1 mangles `||`, `??`, `&&` and backticks inside inline `node -e` strings. Put non-trivial checks in a `.cjs` file under `%TEMP%\opencode\` and run that.
- The in-app browser's `oc-preview:` shim strips `location.hash`; serve the repo over a plain `http.createServer` to test routing.

## Operator Next Steps

- Plan Phase 47 with `/gsd-plan-phase 47` (v2.4 roadmap is ready).
- Publishing remains: set GitHub default branch/Pages to `master` / `(root)`, rotate the exposed PAT.
