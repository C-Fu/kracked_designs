# Roadmap: kracked_designs

**Created:** 2026-12-05
**Granularity:** Coarse (4 phases)
**Mode:** Interactive

## Overview

Turn a loose pile of single-file HTML mockups into a curated, documented, live-previewable catalogue on GitHub Pages. Four phases, ordered by hard dependency: the branch histories must be reconciled before files can move with history intact, the manifest must exist before a catalogue can be generated, and the themes must be in their final homes before documentation can be honest.

**Core value:** Anyone — human or AI — can go from "which mockup looks like what I need" to "here is its prompt, design language, palette, components, and live preview" in one click.

## Phases

- [x] **Phase 1: Foundation & Publishing Plumbing** — Make the repo safe to reorganise and publishable as-is
- [ ] **Phase 2: Theme Reorganisation** — Every mockup and its references in one `<subject>_ui/` folder
- [ ] **Phase 3: Documentation & Prompt Formula** — Every folder and the root explain their design
- [ ] **Phase 4: Catalogue, Live Preview & Discovery** — The published gallery with filtering

---

## Phase 1: Foundation & Publishing Plumbing

**Goal:** The two unrelated histories are joined so the repo is fully version-controlled on one branch, publishable byte-for-byte from the root, and has a manifest + validator that every later phase must pass — so reorganisation and catalogue generation are safe and drift-proof.

**Requirements:** FNDN-01, FNDN-02, FNDN-03, FNDN-04, FNDN-05, FNDN-06

**UI hint:** no

**Details:**

- **Reconcile the two unrelated histories (revised — replaces the original "baseline commit").** Finding: `origin/main` (7 commits, default branch) already tracks the mockups, theme folders and a `LICENSE` (MIT, © Adri 'C-Fu' Mansor); `origin/master` (8 commits, our GSD setup) tracks only `.planning/`, `AGENTS.md`, `scripts/` and the dotfiles. They share **no common ancestor**.
  - Merge `origin/main` into `master` with `--allow-unrelated-histories`, resolving every conflict **in favour of the local working tree** — the on-disk files are authoritative ("truth is always from here, not git").
  - After the merge, verify byte-for-byte (git blob hash) that all 17 root mockups, all 8 theme folders and every reference asset are unchanged from their pre-merge state, and that `LICENSE` is present.
  - Publish from `master`; the author flips GitHub's default branch to `master` in Settings → Branches.
  - `references/` (~105 MB) is untracked everywhere. Only the 8 JPGs plus the four **compressed** clips enter git; the originals stay out via `references/wip3out/*.mp4` with `!references/wip3out/*_compressed.mp4` re-included.
- **`.nojekyll` at the repo root.** Without it Jekyll would convert each folder's `README.md` into an `index.html` that collides with the mockup. Verified constraint: every theme folder has both files.
- **Handle internal planning visibility — decision forced by the hosting model.** Verified: GitHub Pages excludes dotfolders **only via Jekyll**; with `.nojekyll` present the tree is served verbatim, so `.planning/` **will be public** at `/.planning/`. Excluding it would require either a build step, a `gh-pages`-style published branch, or relocating it — all of which conflict with PROJECT.md's hosting constraints and GSD's hardcoded `.planning/` paths. Therefore the requirement is met by: guaranteeing `.planning/` contains **no secrets** (`.gitignore` + `.gitattributes` guard `git.env`), adding a `robots.txt` that disallows `/.planning/`, and documenting the exposure as accepted-by-design in the root README.
- **`mockups.json` manifest** — the single source of truth: one entry per theme folder with `folder`, title, subtitle, `density` (`consumer`|`enterprise`), `tags[]`, `palette[]` (hex), `prompt`, `prompt_reconstructed` (bool), `pages[]` (with `variant` + `default` for multi-page folders), `references[]`, order, status. POSIX paths only. Seeded from the 8 existing folders; the remaining entries are added in Phase 2.
- **`scripts/catalog.mjs` validator** (`validate` / `--check`): asserts folder naming, `index.html` presence, no stray root `.html`, manifest↔disk parity, README links resolve, and that every mockup is self-contained (no relative asset `src`/`href`, no `X-Frame-Options`/`frame-ancestors`, no `window.top`/`parent` access). Non-zero exit on failure.
- **`scripts/reorganize.mjs` skeleton**: reads moves from a declared move table, dry-run by default, `git mv` for tracked files via `execFile`, idempotent (re-running is a no-op), verifies byte-identity by hash.

**Success Criteria** (what must be TRUE):

1. `master` contains one joined history: every mockup, theme folder and `LICENSE` from `origin/main`, plus every planning artefact — with all local file bytes unchanged (git blob hashes identical before and after).
2. Visiting the live Pages URL serves the repo tree unmodified — no folder's mockup has been replaced by a rendered README.
3. `node scripts/catalog.mjs validate` exits 0 against the current (pre-move) tree and prints a manifest↔disk summary.
4. Deleting a manifest entry or renaming a mockup makes the validator exit non-zero with a message naming the offending folder.
5. No secret is committed to any published path, `robots.txt` disallows `/.planning/`, and the acceptance of `.planning/` being publicly readable is documented in the root README (corrected from the original "not reachable", which is unachievable under a `.nojekyll` root deploy).

**Plans:** 4 plans

- [x] 01-01-PLAN.md — Branch reconciliation, `LICENSE` intake, `.nojekyll` + planning-exclusion decision
- [x] 01-02-PLAN.md — Manifest schema and seed for existing folders
- [x] 01-03-PLAN.md — Validator with all assertion classes
- [x] 01-04-PLAN.md — Reorganisation script skeleton (dry-run, idempotent, hash-verified)

---

## Phase 2: Theme Reorganisation

**Goal:** Every mockup — the 17 still loose, the 18th you already moved to `teenage_engineering_ui`, and the existing folders — sits in exactly one lowercase `<subject>_ui/` folder with its reference material, and nothing is lost, duplicated or broken.

**Requirements:** THEME-01, THEME-02, THEME-03, THEME-04, THEME-05, THEME-06, THEME-07

**UI hint:** no

**Depends on:** Phase 1

**Details:**

- **Move table (agreed):**

  | Source | Destination folder | Notes |
  |--------|--------------------|-------|
  | `analog_audio_mastering_tape_deck_simulator.html` | `tape_deck_ui/index.html` | |
  | `architectural_blueprint_cad_spec_sheet.html` | `blueprint_cad_ui/index.html` | |
  | `brutalist_financial_audit_ledger.html` | `financial_audit_ui/index.html` | |
  | `neo-brutalist-dieter-rams.html` | `appliance_ui/index.html` | |
  | `warm_executive_editorial_hardware_briefing.html` | `executive_briefing_ui/index.html` | |
  | `wtrp_weather_telemetry_relay_platform.html` | `teenage_engineering_ui/` | **already moved by author** — add README + rename the hash-named `.avif` reference |
  | `cyberpunk_hud_inventory_interface_light.html` | `cyberpunk_light_ui/index.html` | dark variant stays in `cyberpunk_ui/` (light+dark index there) |
  | `cyberpunk_hud_inventory_interface_dark.html` | — | **delete** — byte-identical to `cyberpunk_ui/index.html` (SHA-256 verified) |
  | `imperial_bridge_tactical_console.html` | `imperial_ui/index.html` | own theme, distinct from First Order |
  | `industrial_telemetry_crt_phosphor_terminal_rack.html` | `telemetry_rack_ui/index.html` | |
  | `irix_6_5_4dwm_unix_workstation_simulator.html` | `irix_ui/index.html` | |
  | `japanese_industrial_plc_factory_hmi_simulator.html` | `plc_hmi_ui/index.html` | |
  | `strategic_defense_telemetry_scada_command_console.html` | `stratcom_ui/index.html` | |
  | `tactile-hardware-rackmount.html` | `rackmount_ui/index.html` | |
  | `wipeout_enterprise_dashboard.html` | `wipeout_ui/index.html` | default page |
  | `wipeout_enterprise_dashboard_dark_mode.html` | `wipeout_ui/dark-mode.html` | sibling variant |
  | `wipeout_enterprise_design_system_reference.html` | `wipeout_ui/design-system-reference.html` | sibling variant ("AI reference" separation) |
  | `yumeroom_2000_lo_fi_y2k_bedroom_sleep_tracker.html` | `yumeroom_ui/full-mockup.html` | existing `index.html` stays the components version |
  | `first_order_ui/first_order_bridge_tactical_console_*.html` | stays | rename to `bridge-console.html` for consistency |

- **Reference placement (agreed):**
  - `references/wip3out/*` (8 JPG + 4 MP4) → `wipeout_ui/references/` — **MP4s only after the author has compressed them**; until then they are excluded from git and listed in `references/INDEX.md`.
  - `references/neo-brutalist/*` (7 webp + 5 screenshots) → split between `appliance_ui/references/` (neo-brutalist tiles) and `financial_audit_ui/references/` (orange/black utilitarian dossier) — judge by content at execution time and record the reasoning.
  - `references/JORDAN+TRIANGLE+PF.webp` → `shoes_ui/references/` (confirms the VECTRA shoe material palette).
  - `references/257599_Microsoft_50_47_METRO.webp` → `metro_ui/references/` (confirms Metro/Drupidal tiles).
  - `references/D9785234-…jpg` (Harry Potter moodboard) → `harry_potter_moodboard_ui/references/`.
  - `references/84efb748…jpg` (MetroDrupal screenshot) → `metro_ui/references/`.
  - `references/600f21a7…jpg` (isometric tinkercad city render) → `blueprint_cad_ui/references/` **only if** the CAD spec sheet's palette/logic matches; otherwise park in `references/INDEX.md`.
  - `references/798215114_…jpg` (flat teal/mint geometric art) → `teenage_engineering_ui/references/` **only if** it matches that mockup's palette; otherwise park.
  - `shoes_ui/JORDANTRIANGLEPF{a,b,c}.png` → `shoes_ui/references/` (all three kept by author decision).
  - `shoes_ui/dashboard.png` (Prism Folio prayer-times dashboard) → `references/parking/` + logged in `references/INDEX.md` as a candidate future theme.

- **Per-theme tidy-up** (full tidy-up chosen): every folder normalises to `index.html` + sibling variant pages + `README.md` + `references/`; descriptive filenames replace hash-named or stale ones; hash-named reference images get human-readable names.
- **Fix broken links:** e.g. `shoes_ui/README.md` points at `vectra-tread-landing.html`, which has never existed.
- **Manifest completion:** every moved theme gets its manifest entry; validator green before the phase closes.

**Success Criteria:**

1. `git status` shows no `.html` file in the repo root except the future catalogue index; `node scripts/catalog.mjs validate` exits 0.
2. Every theme folder listed in the manifest exists, contains `index.html`, and every mockup's bytes are unchanged from the baseline (hash comparison, not eyeball).
3. No file that existed in the baseline has been lost without an explicit, recorded decision (duplicate deleted, screenshot parked).
4. Every theme folder's references sit inside that folder, and every path in every README resolves on disk.
5. Re-running `node scripts/reorganize.mjs` changes nothing (idempotent), proving the move is reproducible.

**Plans:** 4 plans

- [ ] 02-01-PLAN.md — Move the 16 loose mockups + delete duplicate + finish `teenage_engineering_ui`
- [ ] 02-02-PLAN.md — Normalise multi-page folders and rename variants
- [ ] 02-03-PLAN.md — Place reference assets, compress-clip intake, parking log
- [ ] 02-04-PLAN.md — Manifest completion, link repairs, validator green

---

## Phase 3: Documentation & Prompt Formula

**Goal:** Every theme folder and the repo root explain the design in the established house format — its prompt (or a clearly-flagged reconstruction), its design language and tokens, the reference→UI translation, and its isolated components.

**Requirements:** DOCS-01, DOCS-02, DOCS-03, DOCS-04, DOCS-05, DOCS-06, DOCS-07, DOCS-08

**UI hint:** no

**Depends on:** Phase 2

**Details:**

- **House format** (from `gundam_ui` / `first_order_ui`): `# Title` → one-line description → `## Original Prompt` (blockquote) → `## Design Language & System` (colour tokens with hex, type stack, density, materials) → `## Visual & Material Translation` table (Reference Element → Visual/Material Attribute → UI System Translation) → `## Key Features & Isolated UI Components` (numbered, individually addressable) → `## Reference Material` (inline images or links, clips by link only) → `## Files`.
- **Prompts:** existing 9 folders keep their recorded prompts; the 12+ reverse-written ones carry an explicit `> ⚠️ Reconstructed prompt — written from the mockup's code and palette. Correct with the original if it differs.` note.
- **Root README:** premise (these are the author's own designs, generated from prompts + references), a table of all themes, and the **prompt formula** section: the template plus a `phrase → effect` table for *for a/the subject*, *personal/consumer/home → lots of negative space*, *enterprise → packed, no negative space*, *preserve colour/style/everything else necessary*, *have some interactivity / be interactive*, *clear separation between UI components*, *for AI reference*, *one page*, *dark/light version*, *component kit split*, *DESIGN.md generation* — each with a real example from this repo.
- **Encoding:** author all new prose as UTF-8, and rewrite the existing mojibake (`�?"`) in `shoes_ui/README.md`, `metro_ui/README.md` and any other affected file rather than re-saving through an editor.
- **Component uniformity audit** (informs v2 CATL-12): report how consistently `CMP-0N` / `data-component` is used across themes.

**Success Criteria:**

1. Every folder in the manifest has a README containing all house sections, validated by a docs check in `catalog.mjs`.
2. Every reverse-written prompt is visibly flagged as reconstructed; every recorded prompt is quoted verbatim.
3. The root README's phrase→effect table names at least 10 prompt phrases, each with a real example folder from this repo.
4. No README contains a mojibake sequence or a dead relative link; all are valid UTF-8.
5. A reader who has never seen the repo can reproduce the style of at least one mockup using only the root README.

**Plans:** 3 plans

- [ ] 03-01-PLAN.md — Root README: premise, formula, phrase table, theme index
- [ ] 03-02-PLAN.md — Folder READMEs, first half (existing 9 themes + teenage_engineering)
- [ ] 03-03-PLAN.md — Folder READMEs, second half (new 12 themes) + encoding + component audit

---

## Phase 4: Catalogue, Live Preview & Discovery

**Goal:** The published Pages site lets a visitor browse every mockup as a card, preview any of them live and interactively, jump by deep link, filter by style and density, and get straight to the prompt — and it is all generated from the manifest.

**Requirements:** CATL-01, CATL-02, CATL-03, CATL-04, CATL-05, CATL-06, CATL-07, CATL-08, CATL-09

**UI hint:** yes

**Depends on:** Phase 3 (README anchors exist for the prompt/docs action)

**Details:**

- **Generator** (`node scripts/catalog.mjs generate`): writes the root `/index.html` — header-marked as generated, deterministic, byte-identical on re-run, `--check` exits non-zero on drift.
- **Layout:** hero explaining the catalogue + a card grid (title, theme folder, density badge, palette swatches, tags, one-line prompt) + a viewer region. Cards are static HTML; **exactly one lazy iframe** exists.
- **Viewer behaviour:** full-viewport preview, prev/next traversal matching manifest order, fullscreen via `requestFullscreen()` on the **wrapper** (not the iframe) with rejected-promise handling, `Esc` and back/next in the chrome.
- **Routing:** hash routing — `#/<folder>/<page>` — seeded on cold load with `replaceState`, updated with `pushState`, restored on `popstate` (back/forward), so every preview is shareable and restores on reload.
- **Fallbacks:** every card always shows "Open ↗" and "README ↗"; the viewer shows an explicit open-in-new-tab link; `<noscript>` renders a plain list of all links. Iframe previews must not trap page scroll and must not be over-sandboxed (same-origin, no `sandbox`, no `allow` beyond `fullscreen`/`autoplay` if needed).
- **Discovery:** style/tag filter, density facet (consumer/home vs enterprise) and text search across titles, prompts and tags — all client-side over baked manifest data.
- **Mobile:** single column, tap-to-open preview (decision pending a real-device check), no horizontal scroll.
- **Verification on the live subpath** `https://c-fu.github.io/kracked_designs/` — not `file://`, not localhost, because relative paths behave differently.

**Success Criteria:**

1. The live Pages URL shows every manifest entry as a card, each opening a working, interactive preview.
2. Reloading a preview's URL cold restores that exact preview; browser Back/Forward walk the preview history correctly.
3. Every card exposes its prompt and its README without opening the mockup, and the prompt is copyable in one click.
4. With JavaScript disabled, every mockup file and README is still reachable from the page.
5. Filtering by a tag and by density returns the correct subset, and search matches a phrase from a prompt.
6. On a phone, the catalogue is usable single-column and a preview can be opened without scroll trapping.
7. Editing `mockups.json` and re-running `generate` updates the site with no hand-edits to `index.html`; `--check` fails when generated output is stale.

**Plans:** 4 plans

- [ ] 04-01-PLAN.md — Generator: card grid + baked data + `--check`
- [ ] 04-02-PLAN.md — Viewer: single iframe, fullscreen, prev/next, hash routing
- [ ] 04-03-PLAN.md — Discovery: tags, density facet, search, copy-prompt, docs links
- [ ] 04-04-PLAN.md — Mobile + no-JS fallbacks, live-subpath verification

---

## Progress

| Phase | Status | Plans | Progress |
|-------|--------|-------|----------|
| 1 | ● Complete | 4/4 | 100% |
| 2 | ● Complete | 3/3 | 100% |
| 3 | ● Complete | 3/3 | 100% |
| 4 | ● Complete | 4/4 | 100% |

---

*Roadmap created: 2026-12-05*
*Last updated: 2026-12-05 — all four phases executed and verified (see `v1.0-MILESTONE-AUDIT.md`)*
