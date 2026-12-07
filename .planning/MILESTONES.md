# Milestones

## v1.4 Theme Engine (Shipped: 2026-12-08)

**Phases completed:** 5 phases, 12 plans, 35 tasks

**Key accomplishments:**
- Injection-proof 10-token theme contract with named-failure validation, exact manifest coverage and a single async loader
- Eight-pair contrast matrix with role-derived WCAG thresholds, a shrinking measured exemption budget and a bidirectional kit contract
- themes.json authored: 21 token sets keyed by live manifest folder, every one passing the Phase 16 grammar + 8-pair contrast matrix with zero exemptions, and an explicit dark defaultTheme (imperial_ui).
- Executable acceptance for the authored theme data: real-manifest validation, frozen D-04 spread minima with named failures, zero-exemption contrast, five corruption drills that must fail by name, and canonical byte determinism.
- A pure theme-preview composer that renders the 14-section token-only UI kit, the 21-option theme select and the 10-row token strip from engine data alone, pinned by 13 tests
- theme-preview.html registered as the 26th artifact and published from the hero nav, with every pinned count moved to 26 artifacts / 24 pages and the full 340-test suite green
- The theme-preview select is now a live URL-backed switcher: sticky token-only bar, render-blocking pre-paint apply, page-private #theme/<key> route with null-prototype allowlist and guarded history, pinned by a 21-test script-text invariant suite.
- theme-preview.html regenerated with the live switcher, the full phase gate green (26 artifacts, strict validation, only theme-preview.html changed), and all 10 D-08 UAT rows observed passing in Chromium 158 over HTTP, file:// and a JS-disabled context.
- validate now loads themes.json and blocks on four named error codes - THEME-01-invalid-token, THEME-02-theme-set-mismatch, THEME-03-contrast-fail, THEME-04-stale-exemption - mapped from the engine's own checks in a fixed deterministic order, with `themes 21 checked` in the report.
- A committed SHA-256 fixture proves all 24 pre-existing artifacts are still the v1.3 bytes (index.html differs only by its one hero line, reconstructed back to the verified baseline hash), successor pins hold at 26 artifacts / 24 pages, and the full 26-artifact set renders identically twice and under fully reversed themes.json key order with LF-only output.
- All ten UAT rows re-observed passing against the final 40,795-byte artifact, the first-paint filmstrip shows every sampled frame already in the target theme for imperial_ui, gundam_ui and blueprint_cad_ui (with a control proving the sampler can see the default), all 21 themes' token swatches follow, and the five ROADMAP criteria are accepted on evidence.

**Stats:** 5 phases, 12 plans, 35 tasks · 87 commits (`v1.3` → `b9a2e4f`) · 88 files changed (+14,823/−1,975, including `.planning/` docs and generated artifacts) · 362 tests at close (360 pass, 2 expected skips) · zero npm dependencies, zero mockup-HTML edits

**Audit:** TECH DEBT, no gaps — 5/5 requirements satisfied, 0 gaps ([`.planning/milestones/v1.4-MILESTONE-AUDIT.md`](milestones/v1.4-MILESTONE-AUDIT.md)). Closeout type: override closeout. Known verification overrides: 0 newly acknowledged, 1 carried forward from a prior close (see STATE.md Deferred Items) — Phase 18's verification digest was stale at close because later phases changed shared covered files; the milestone audit re-verified the integrated head at `46f0b3a`.

**Tech debt accepted into backlog** (user decision at close; full list in the audit): 13 INFO-level code-review notes across Phases 16–20, Phase 19 UI review 22/24 and the late Phase 18 UI review 20/24 (no blockers), no `*-SECURITY.md` records for Phases 16–20 (STRIDE mitigations in code/tests), stale STATE bookkeeping (corrected at this close), one host symlink-permission skip and one guarded baseline-recorder skip.

**Known gaps:** none.

---

## v1.3 Reader (Shipped: 2026-12-07)

**Phases completed:** 4 phases, 11 plans, 30 tasks

**Key accomplishments:**
- esc() extracted verbatim into the leaf html.mjs and re-exported from render.mjs - all 25 generated artifacts byte-identical and the suite grown from 155 to 161 tests.
- A pure two-stage markdown renderer (block tokenizer + recursive inline scanner) that renders all 23 committed READMEs deterministically with every leaf escaped through one shared esc().
- An ordered, token-level rule map (prompt, hex, cmp, status, page) with generated collateral proving each rule's contexts, CSS and textContent invariant - fences stay opaque and no rule ever sees serialized markup.
- Shared reader library with a scoped 720px drawer CSS, an accessible dialog shell, an ordered inert template store and a breakout-safe inline-script composer
- One native-dialog reader IIFE with stack-owned Esc, refcounted scroll lock, clone-only content, three states and a DOM-event route bridge that never writes history
- README corpus threaded from the CLI through the artifact map, with one inert README template, a shared reader script and data-readme anchors on every variants page.
- components.html now bakes all 21 theme READMEs it links, every one of its 214 README anchors opens the shared drawer in place, and the untouched filter script runs beside the reader as a second independent IIFE.
- The root catalogue now bakes all 23 reachable READMEs, every page-level markdown link opens the drawer in place, the viewer survives underneath with single-owner Esc, and the final gate records the accepted page weight.
- Union hash parser plus a single drawer-owned history session: push once per drawer session, replace within it, seed on cold load, guarded back on dismiss, section links that replace, and textContent-only failure states across all 23 baked pages.
- Root now speaks one hash grammar: README routes open the drawer over an untouched viewer, viewer routes close the drawer and reconcile forward, and the viewer close is a guarded history move instead of a hash-less push - Back/Forward replay works again.
- The D-11 matrix ran green in Chromium over plain HTTP: every route row on root, variants and components observed the expected history state, and the instrumented log recorded zero pushes during popstate.

**Stats:** 4 phases, 11 plans, 30 tasks · 71 commits (`f09fe4c` → `84288ce`) · 97 files changed (+25,190/−1,953, including `.planning/` docs and generated artifacts) · 290 tests at close (289 pass, 1 host skip) · zero npm dependencies, zero mockup-HTML edits

**Audit:** TECH DEBT, no gaps — 11/11 requirements satisfied, 0 gaps ([`.planning/milestones/v1.3-MILESTONE-AUDIT.md`](milestones/v1.3-MILESTONE-AUDIT.md)). Closeout type: override closeout. Known verification overrides: 1 newly acknowledged, 0 carried forward from a prior close (see STATE.md Deferred Items) — Phase 13's VERIFICATION stays `human_needed` (all human items validated "all good" by the user in-session), and Phases 12–13 verification digests were stale at close because later phases legitimately changed shared covered files; the milestone audit re-verified the integrated head at `62ebd6b`.

**Tech debt accepted into backlog** (user decision at close; full list in the audit): Phase 13 UI review 20/24 (5 advisories, no blocker), 16 INFO-level code-review notes (Phase 12: 5, 13: 5, 14: 4, 15: 2), no `*-SECURITY.md` records for Phases 12–15 (STRIDE mitigations in code/tests), the accepted page weight (root +341,145 B, components +327,693 B, ≈5.5×), 15-02-SUMMARY frontmatter not parseable as YAML, STATE.md progress bookkeeping inconsistency (corrected at this close), and one host symlink-permission test skip.

**Known gaps:** none.

---

## v1.2 Discovery (Shipped: 2026-12-07)

**Phases completed:** 3 phases, 4 plans, 12 tasks

**Key accomplishments:**

- `catalogue.json` now carries `counts.componentCount` (203) appended last under a catalogue-only schemaVersion 1.1, threaded fail-fast from the same single components parse — while `components.json` stays byte-identical at 1.0
- Generated root catalogue gains a 'Component index' → components.html and 'Browse themes' → #grid hero scent trail plus unconditional per-card variants anchors (21 cards + noscript twins) with the frozen hash router proven live over real HTTP
- 203 server-rendered component rows gain structured search attributes plus one guarded inline filter script, sticky toolbar and empty state; components.html is the only regenerated artifact and the retired script-free pin is succeeded by its P13 invariant
- Ten browser scenarios over 127.0.0.1 HTTP prove JS-off completeness, folded token-AND search, literal facets, `[hidden]` tab-order removal, a settled-only live announcement with an immutable totals line, focus discipline, sticky/wrapping layout and a clean console

---

## v1.1 Catalogue Depth (Shipped: 2026-12-07)

**Delivered:** The shipped catalogue made browsable by theme variant, consumable as data, and searchable by component — with a one-command authoring workflow for the next mockup.

**Phases completed:** 5–8 (8 plans total)

**Key accomplishments:**

- Deterministic public `catalogue.json` (frozen 1.0 envelope, 22 entries incl. seed) generated through one artifact map alongside a byte-identical `index.html`
- 20 new stock-Node tests pin the frozen catalogue envelope, the D-08 previewUrl grammar, and stale/missing/orphaned drift naming at unit and CLI level — full gate 78/78 green
- 21 script-free per-theme `variants.html` listings generated through the Phase 5 artifact map, plus CATL-15 root badge anchors on exactly the three multi-page themes, with `catalogue.json` byte-identical
- 15 dedicated contract tests pin every locked Phase 6 behaviour, the code-review gate passed with no critical/warning findings, and the full phase gate (93 tests, strict validation, artifact check, hashes, diff scope, visual backstop) is green
- One corpus parse now produces committed `components.json` (203 records) and a static `components.html` through the Phase 5 registry, with corruption-only validation keeping `--strict` green and both prior public artifacts byte-identical
- 30 new fixture tests pin every locked Phase 7 decision, and the final gate is green end to end: 123 tests pass, `--strict` clean, 25 artifacts drift-checked, frozen corpus untouched
- `add`/`scaffold` now write honest sources end to end — disk-derived `mockups.json` entries via validate-before-write atomic rename, a house-format README skeleton whose `TODO(author):` holes fail `--strict` until filled, and a temp-tree dogfood proving the filled theme flows through `generate` — with the real repo byte-untouched
- The full D-01..D-15 refusal/edge matrix is now executable evidence — every frozen exit code with byte-unchanged proofs, dry-run/JSON parity, DOCS-02 count semantics, Phase 7 zero-candidate tolerance, and the filled-skeleton house contract — and the final gate proves the real repo byte-untouched at 151 tests green

**Stats:**

- 125 files changed (21,247 insertions, 4,895 deletions vs v1.0 — including `.planning/` docs and generated artifacts; ~6,500 lines of stock-Node `.mjs` under `scripts/`)
- 4 phases, 8 plans, 26 tasks
- 58 commits from `fb24962` to `48d4b85`, 2026-12-06 → 2026-12-07
- Final gate at audit: `validate --strict` 0/0, `generate --check` 25 artifacts up to date, 151 tests (150 pass, 1 host symlink-permission skip)

**Git range:** `fb24962` (start v1.1) → `48d4b85` (milestone audit)

**Audit:** TECH DEBT, no gaps — 8/8 requirements satisfied, 0 gaps ([`.planning/milestones/v1.1-MILESTONE-AUDIT.md`](milestones/v1.1-MILESTONE-AUDIT.md)). Closeout type: override closeout — Phases 5–7 verification digests were stale at close because later phases legitimately changed the shared covered files (`index.html`, `scripts/catalog.mjs`, `scripts/lib/artifacts.mjs`, `scripts/lib/render.mjs`, `scripts/lib/validate.mjs`); the milestone audit re-verified the integrated head at `5085633` (12/12, 12/12, 13/13, 14/14 plus live gates). Pre-close open-artifact audit: all clear, 0 newly acknowledged, 0 carried forward.

**Known gaps:** none.

**Tech debt accepted into backlog** (user decision at close; full list in the audit): Phase 6/7 UI-review warnings (18/24 and 19/24, no blockers — back-link UA margin, text-height tap targets, no root forward link to `components.html` by deliberate Phase 7 freeze), 13 INFO-level code-review notes across Phases 5–8, no `*-SECURITY.md` records for Phases 5–8 (STRIDE mitigations in code/tests), SUMMARY-frontmatter under-listing (7 of 8 summaries), and the pre-existing publishing steps (push, GitHub default-branch/Pages settings, PAT rotation).

**What's next:** Next milestone to be defined (`/gsd:new-milestone`); candidates are the remaining v2 requirements (CATL-13/14/16/17/18, WORK-12) and/or the accepted tech debt above.

---
