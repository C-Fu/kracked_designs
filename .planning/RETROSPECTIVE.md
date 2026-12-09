# Project Retrospective

*A living document updated after each milestone. Lessons feed forward into future planning.*

## Milestone: v1.1 — Catalogue Depth

**Shipped:** 2026-12-07
**Phases:** 4 (5–8) | **Plans:** 8

### What Was Built

- One artifact registry driving every generated file: `generate --check` byte-compares all 25 artifacts (stale/missing/orphaned) deterministically.
- A frozen public `catalogue.json` (schema 1.0, 22 entries incl. seed, `componentsUrl` pointer) for AI/tooling consumption.
- 21 script-free per-theme `variants.html` listings with `#/<folder>/<page>` Preview deep links, plus CATL-15 root badge anchors on exactly the three multi-page themes.
- A cross-theme component index from one corpus parse: `components.json` + `components.html` (203 records — 11 matched, 182 readme-only, 10 html-only, 0 ambiguous), with corruption-only validation keeping `--strict` green.
- A scripted authoring workflow: `catalog.mjs add` (validate-before-write, atomic) and `scaffold` (house-format README skeleton whose `TODO(author):` holes fail `--strict`), proven by a temp-tree dogfood.

### What Worked

- Freezing the artifact registry and the public JSON envelope first (Phase 5) let Phases 6 and 7 land as pure registry expansions with byte-identical prior artifacts.
- The tracer-then-fixture-expansion plan pattern: each implementation plan was followed by a dedicated contract-test plan, and every phase gate ran green in one pass (78 → 93 → 123 → 151 tests).
- Byte-identity guards at every step: prior public artifacts (`index.html`, then `catalogue.json`) were hash-pinned through each phase, so regressions had nowhere to hide.
- Honest-status design for the component index: reporting gaps as data instead of forcing joins kept the frozen corpus green without inventing ids.

### What Was Inefficient

- The same generated-page UX warnings recurred in Phase 6 and Phase 7 UI reviews (back-link UA margin, text-height tap targets) because the shared pattern was copied per renderer instead of fixed once.
- 7 of 8 SUMMARY.md files under-listed `requirements-completed` in frontmatter, forcing manual cross-verification at audit time even though traceability and verification agreed.
- STATE.md progress bookkeeping lagged through the milestone (stale By Phase table, inconsistent counts) and needed correction at close.
- Verification digests for Phases 5–7 went stale at close by construction: later phases legitimately changed the same shared files, so the milestone audit had to re-verify the integrated head.

### Patterns Established

- Every generated file goes through the one artifact map in `scripts/lib/artifacts.mjs`; nothing is hand-written into the tree.
- Generated pages are siblings, never replacements: `variants.html`/`components.html` sit beside the frozen mockups, script-free where they list previews.
- Corruption is an error, coverage gaps are data: `validate` fails loudly on parse corruption while honest non-matches stay silent under `--strict`.
- Authoring writes sources only: validate-before-write, atomic rename, and never auto-generate or auto-commit.
- Scaffold placeholders cannot pass as documentation: unresolved `TODO(author):` markers fail `--strict` (`DOCS-02`).

### Key Lessons

1. Freeze the public contract early and treat it as a one-way door after first push — `catalogue.json` 1.0 was cheap to reverse before push and would need a `schemaVersion` bump after.
2. Fix shared generated-page patterns once, centrally, in the first renderer that introduces them; per-renderer copies propagate the same UI warnings milestone-wide.
3. Fill `requirements-completed` frontmatter in every SUMMARY as part of the plan template — audit-time manual verification is avoidable bookkeeping debt.
4. Expect verification staleness in sequential phases that share covered files; budget the milestone audit's live re-verification as the real close gate.

### Cost Observations

- Model mix: not tracked in phase summaries — recorded as unknown rather than estimated.
- Sessions: not tracked in phase summaries — recorded as unknown.
- Notable: eight plans landed in two calendar days (2026-12-06 → 2026-12-07, 58 commits) with zero npm dependencies added and zero mockup-HTML edits.

---

## Milestone: v1.2 — Discovery

**Shipped:** 2026-12-07
**Phases:** 3 (9–11) | **Plans:** 4

### What Was Built

- `catalogue.json` envelope gained `counts.componentCount` (203) appended last under a catalogue-only schema 1.1, threaded fail-fast from the single components parse; `components.json` stayed byte-identical at 1.0.
- Root hero nav now links `components.html` ("Component index") and `#grid` ("Browse themes"), and all 21 live cards carry sibling variants anchors with count labels and aria-labels, mirrored in `<noscript>`.
- `components.html`'s 203 server-rendered rows gained structured `data-*` search attributes and one guarded inline filter script (token-AND search, theme/status facets, settled live count, empty state with Clear, section auto-hide, focus discipline).
- Ten browser UAT scenarios over 127.0.0.1 HTTP (Playwright Chromium) proved JS-off completeness, keyboard behaviour, layout at six widths, and a clean console; two layout defects were fixed under Rule 1 (`9965a6e`).

### What Worked

- File-disjoint phases with an explicit byte gate per step: each phase changed exactly one artifact while `components.json` and the 21 `variants.html` files stayed byte-identical (SHA-256 proven).
- Reversibility checkpoints before schema changes: Phase 9's Task 0 re-verified the live publish state and took the recorded split-constant escape hatch.
- Runtime proofs over a throwaway `node:http` server instead of the hash-stripping `oc-preview:` shim; Playwright UAT with a JS-disabled context and real keyboard events.
- Successor invariants (P13) replacing retired pins in the same change, so test counts never fell (153 → 155) and no guarantee was dropped silently.

### What Was Inefficient

- STATE.md progress bookkeeping lagged again (percent 133, phases 9–11 listed as not started) and had to be corrected at close.
- No `*-SECURITY.md` records for any v1.2 phase despite the active verify:post security hook; STRIDE mitigations live only in code and tests.
- Phase 10's UI review surfaced small polish items (empty-state copy not implemented, 36×18 px tap target, stale noscript note) that were carried as debt rather than fixed.
- The `milestone complete` "dry run" in this runtime is not side-effect free (it already moved files and touched MILESTONES/STATE), so a pre-archive cleanup was needed after the preview.

### Patterns Established

- Per-file public schema versions: a catalogue-only change bumps only `CATALOGUE_SCHEMA_VERSION`; the shared `PUBLIC_SCHEMA_VERSION` is never bumped for one file.
- Derived envelope fields thread the primitive from the producing parse (fail-fast `TypeError`, never defaulted).
- Progressive enhancement is one guarded IIFE over generator-emitted attributes: verify every node first, unveil the toolbar last (fail-closed), and never `fetch`/`innerHTML`/write history.
- Per-region HTML slicing in tests (card slice vs noscript slice) to defeat double-counting.

### Key Lessons

1. Byte-identity gates turn "exactly one artifact changed" from a claim into evidence; keep them in every sequential milestone.
2. A published contract makes additive schema fields a minor bump by default; split constants so a single artifact can version alone.
3. Fix shared UI polish centrally while a renderer is fresh; carried advisories accumulate into audit debt.
4. Runtime UAT finds layout defects that unit tests cannot (S9 overflow) — budget it in any interactive phase.

### Cost Observations

- Model mix: not tracked in phase summaries.
- Sessions: not tracked.
- Notable: 4 plans across 3 phases in two calendar days (2026-12-06 → 2026-12-07), zero npm dependencies added, zero mockup-HTML edits, 155-test suite at close.

---

## Milestone: v1.3 — Reader

**Shipped:** 2026-12-07
**Phases:** 4 (12–15) | **Plans:** 11

### What Was Built

- A pure two-stage markdown renderer (`esc()` leaf in `html.mjs`, block tokenizer + recursive inline scanner) covering the house README subset, plus an ordered token-level rule map (prompt box, hex chips + table tint, CMP pills, status/page hooks) that never touches serialized markup.
- One shared reader implementation in `reader.mjs`: scoped drawer CSS, an accessible native `<dialog>` shell, an ordered inert template store, a breakout-safe inline-script composer, route glue, and a refcounted single-owner scroll lock.
- All 23 generated pages bake exactly their reachable READMEs as `<template data-readme>` fragments and emit one reader script; every page-level markdown link is a `data-readme` anchor that opens in place and still navigates to the raw markdown without JS.
- `#readme/<key>[/<section>]` joined the hash grammar as a discriminated union with one drawer-owned history session (push once, replace within, seed cold, guarded back), proven by a 30-row D-11 browser UAT matrix.

### What Worked

- Tracer-first plans per phase (shell → core → route), each followed by contract tests, kept every phase gate green in one pass (237 → 262 → 280 → 290 tests).
- Byte-identity gates on `catalogue.json` and `components.json` plus `generate --check` made "only the intended artifacts changed" evidence, not a claim.
- Interpolating the shipped source (`Function.prototype.toString()`) into unit tests proved the exact script text that ships, not a re-implementation.
- Runtime browser UAT over a plain `node:http` server (Playwright Chromium) exposed history/back-forward defects that unit tests could not (two Rule-1 repairs in 15-02).
- The viewer/drawer single-owner rule (reader owns Esc while open, viewer otherwise) avoided double-handling and kept the refcounted lock honest.

### What Was Inefficient

- Verification digests for Phases 12–13 went stale at close by construction again (shared covered files changed later), so the close needed an override and the milestone audit carried the re-verification.
- STATE.md progress bookkeeping was internally inconsistent again (5/4 phases, 125%) and needed correction at close.
- No `*-SECURITY.md` records for any v1.3 phase despite the active verify:post security hook; STRIDE mitigations exist only in code and tests.
- Phase 13's UI review landed at 20/24 with five small advisories (focus ring, glued state links, chip font size, empty-state copy, bare `#`) carried as debt rather than fixed centrally.
- 15-02-SUMMARY's frontmatter was unparseable YAML (unquoted `: ` in a list item), breaking machine extraction at audit time.

### Patterns Established

- Rules run on tokens before serialization; never regex-replace rendered HTML.
- Reachable-set baking with explicit key arrays (never object iteration) and `cloneNode`-only content.
- One shared reader composition per page via `inlineScript`, emitted first so its Esc guard registers before other handlers.
- One history writer per surface: route handlers reconcile the DOM only; close marks intent and lets `popstate` do the DOM work.
- `origin` markers in `history.state` (`push`/`seed`) instead of session variables.

### Key Lessons

1. A cold-loaded route needs an origin marker: seeding state without one makes dismiss indistinguishable from a real push.
2. Test the shipped source text, not a copy of the logic, when a script is interpolated into 23 pages.
3. Sequence overlays by ownership (one owner per concern) and refcount the shared lock; otherwise Esc and scroll restoration fight.
4. Browser history bugs hide from unit tests: a back-forward matrix over real HTTP belongs in any routing phase.
5. Keep summary frontmatter machine-parseable (quote any value containing `: `); audit and close tooling depend on it.

### Cost Observations

- Model mix: not tracked in phase summaries.
- Sessions: not tracked.
- Notable: 11 plans across 4 phases, zero npm dependencies added, zero mockup-HTML edits, suite 155 → 290 tests.

---

## Milestone: v1.4 — Theme Engine

**Shipped:** 2026-12-08
**Phases:** 5 (16–20) | **Plans:** 12

### What Was Built

- A pure `scripts/lib/themes.mjs` engine owning the fixed 10-token contract: exact-set validation, injection-proof per-token grammars behind a shared character ban, an 8-pair contrast matrix with role-derived WCAG thresholds, manifest-ordered theme listing and deterministic `--kd-*` CSS with `color-scheme` derived from background luminance.
- `themes.json`: all 21 live themes authored by eye (10 tokens each) plus an explicit `defaultTheme` (`imperial_ui`), every value passing the engine with zero contrast exemptions and frozen spread minima.
- `theme-preview.html` as the 26th registered artifact: a 14-section token-only UI kit with identical DOM and constant project-flavoured copy under every theme, linked from the hero nav and covered by `generate --check`.
- A labelled native `<select>` switcher whose only state is `#theme/<key>`: push per committed change, render-blocking pre-paint cold load, unknown keys canonicalised with `replaceState`, a page-private `parseThemeHash` with a null-prototype allowlist, guarded history calls and no localStorage.
- A blocking gate: `validate --strict` runs the same theme checks (`THEME-01`..`THEME-04`) in a fixed order, a committed SHA-256 baseline proves the 24 pre-existing artifacts are still the v1.3 bytes, determinism holds under double render and reversed key order, and 10 browser UAT rows plus a first-paint filmstrip accept the milestone on evidence.

### What Worked

- Contract-first sequencing: the engine and contrast matrix were settled before any theme was authored, so the data phase had an executable target and landed with zero exemptions on the first pass.
- The byte-identity baseline carried through every phase: `theme-preview.html` is the only new artifact and `index.html` differs by exactly one hero hunk, reconstructed back to the v1.3 blob hash.
- Successor pins (25 → 26 artifacts, 23 → 24 pages) moved deliberately in one commit together with the artifact registration and hero link.
- Runtime UAT over a throwaway `node:http` server for the routing phase, with the filmstrip sampling every rAF frame and a no-hash control proving the sampler is non-vacuous.
- Testing the shipped script text (interpolated from the source) rather than a re-implementation: 21 router invariants pinned the exact bytes that ship.

### What Was Inefficient

- STATE bookkeeping was inconsistent again (6/5 phases, 120%) and `milestone.lock` still named an old phase; corrected at close. Third milestone in a row with this drift.
- No `*-SECURITY.md` records for any v1.4 phase, the fifth milestone running; STRIDE mitigations exist only in code and tests.
- Phase 18's UI review was missed during the phase and ran late, retroactively, at 20/24 with three fixes still open (accent used outside its reserved roles, 36px select at 360px, two `h3` line-heights); Phase 19's UI review landed 22/24 with two warnings (scroll-padding undershoot, arrow-key history fan-out).
- Verification digests went stale at close again by construction (Phase 18's covered files changed later), so the close needed an override and the milestone audit carried the integrated re-verification.
- 13 INFO-level code-review notes accumulated across the five phases.

### Patterns Established

- Token-only CSS is a self-proving contract: purity assertions run against the exported stylesheet, never the rendered document (which legitimately carries every theme's hex values).
- Reject, never sanitise: a shared character ban runs before every per-token grammar, and each failure is named (theme + token).
- Contrast is a measured usage matrix with a shrinking, named exemption budget; zero exemptions is the goal state, not an aspiration.
- Page-private route parsers for new surfaces; a frozen shared parser is never extended.
- A render-blocking head script applies the theme before first paint with no history writes; the body route owns history.
- Filmstrip sampling via `addInitScript` + rAF: assert every frame, and include a control that proves the sampler can see a difference.

### Key Lessons

1. Settle the token/contrast matrix before authoring the data; zero exemptions was achievable because the thresholds existed first.
2. A stale verification digest is structural in sequential milestones that share covered files; budget the milestone audit's integrated re-verification instead of chasing per-phase freshness.
3. UI review belongs inside its phase: a late retroactive review still finds real issues, but they land as debt instead of being fixed.
4. STATE/milestone bookkeeping drifts every milestone; either automate the correction or treat it as a routine close step.
5. Test the shipped source text, not a copy of the logic, when one script is composed into many pages.

### Cost Observations

- Model mix: not tracked in phase summaries.
- Sessions: not tracked.
- Notable: 12 plans across 5 phases in two calendar days (2026-12-07 → 2026-12-08), zero npm dependencies added, zero mockup-HTML edits, suite 290 → 362 tests.

---

## Milestone: v2.0 — Completion

**Shipped:** 2026-12-08
**Phases:** 10 (21–30) | **Plans:** 18

### What Was Built

- Reference metadata (INDEX notes, intrinsic image sizes, per-segment URL encoding) plus a before/after comparison section on the 10 reference-bearing variants pages, with the 11 reference-less pages byte-identical; 41 authored CMP entries took the component index from 203 to 244 records.
- Root `llms.txt` with five absolute Pages links guarded by `CHK-09`, and 8 engine-baked contrast badge rows on `theme-preview.html` that update through the existing `apply()` with zero client-side contrast math.
- Drawer TOC with IntersectionObserver tracking and in-README search (count, wrap cycling, Esc-first clearing) in the one shared `reader.mjs` across all 23 reader pages.
- A live editor for all 10 tokens (engine validation, badge feedback, reset, export; page memory only) built on serialized grammar/contrast cores.
- Broader CommonMark (delimiter-stack emphasis, reference links, escaped inert HTML blocks) with no raw-HTML passthrough.
- URL-synced filter state `?q=&theme=&status=` merging with the reader's `#readme` session; a stock-Node prompt helper with 22 tests; the root forward link; and one shared small-link geometry (44px back links, 24px chrome minimum) across 24 generated pages.
- Acceptance: full gate green, SHA-256 baseline re-recorded with a reviewed `sourceCommit`-only diff, determinism under double render and reversed key order, and 12 browser UAT journeys over plain HTTP.

### What Worked

- Byte-identity gates carried through every phase: each one proved "only the deliberate artifacts changed" (26 artifacts, `catalogue.json` + `components.json` byte-identical).
- Serializing the engine cores (GRAMMAR/MATRIX data plus pure functions) instead of re-implementing them in the page made Node-vs-browser parity provable over every token kind and all 8 pairs.
- Merge-preserving URL writers on both sides (filter and reader) let two features own one address bar without a `hashchange` listener.
- Acceptance ran as a recorded-evidence phase: a baseline re-record accepted only for an explainable diff, a determinism proof, and a browser UAT matrix with real JS-off checks.
- Running the acceptance gate in a detached worktree at HEAD kept a concurrent session's in-flight edits from producing false reds.

### What Was Inefficient

- STATE bookkeeping drifted again (progress said 15 plans / 14 complete while 18 plans executed; `state.json` still listed phases as pending) and was corrected at close — the fifth milestone in a row.
- No `*-SECURITY.md` records for any v2.0 phase, the sixth milestone running; STRIDE mitigations live only in code and tests.
- No `UI-REVIEW.md` for the seven v2.0 UI phases despite approved UI-SPECs; UI review debt accumulated instead of being closed inside each phase.
- 22 INFO-level code-review notes across six phases plus 3 in Phase 30 accumulated as deferred debt.
- Two phase VERIFICATION frontmatters were not literally `passed` (26 `human_needed`, 27 `gaps_found`) and needed explicit closeout overrides even though both were satisfied on evidence.

### Patterns Established

- Serialize the engine's data and pure math to the page; never re-implement it in the browser.
- One address bar, two owners: each writer parses and preserves the other's state (query for the filter, hash for the reader).
- Compose a merged core only where needed (`components.html`); every other page stays byte-identical.
- Shared chrome geometry is one CSS source pinned by ownership + distribution tests.
- Acceptance is a written evidence phase: gate table, byte regression with an explainable baseline diff, determinism proofs, and a browser UAT matrix with JS-off checks.

### Key Lessons

1. Carry the byte-identity regression proof through every phase; it turns "only the intended artifact changed" into evidence.
2. Drift in STATE/milestone bookkeeping recurs every milestone; automate its correction or budget it as a routine close step.
3. Record verification overrides explicitly at close; a satisfied-on-evidence phase with a non-passed frontmatter must never be silently rounded up.
4. A re-recorded baseline is only trustworthy when the diff is reviewed and explainable (`sourceCommit`-only, no artifact hash changed).
5. UI and security records must be produced inside the phase, or they compound into milestone debt.

### Cost Observations

- Model mix: not tracked in phase summaries.
- Sessions: not tracked.
- Notable: 18 plans across 10 phases in one calendar day of milestone work, zero npm dependencies added, zero mockup-HTML edits, suite 362 → 515 tests.

---

## Milestone: v2.1 — Theme Effects

**Shipped:** 2026-12-09
**Phases:** 5 (31–35) | **Plans:** 14

### What Was Built

- A closed 4-family/9-field `effects` vocabulary in `scripts/lib/themes.mjs`: exact-set validation, named failures through the same path as tokens, own-property resolution with neutral defaults, injection canaries, and `EFFECT_PATHS`-driven exhaustive tables.
- Capped deterministic `--kdfx-*` declarations (exported per-family `EFFECT_CAPS`) plus one static `EFFECTS_CSS` layer of at most four fixed `pointer-events:none` overlays with leaf-only treatments; four Effects sections and a nine-row `data-effect` strip on `theme-preview.html`.
- One `pageTheme()` seam threaded from `artifacts.mjs`: all 21 `variants.html` pages carry their own theme block, root/components the `:root` default, and the wiring landed byte-inert before any data moved.
- Authored effect vectors for all 21 themes (README-led, sparse, identity-led, G1–G8 data gates) — the milestone's single byte-moving event: exactly 24 HTML artifacts, both JSON envelopes byte-identical, one reviewed `sourceCommit`-only baseline re-record.
- Safety proofs: composited worst-case-overlay contrast over the engine's own math, flash caps, a test pinning the deliberate absence of a `prefers-reduced-motion` guard, determinism under double render and reversed key order; a preview-only "Reduce effects" pause control (presence attribute, 0.35 tone, no persistence); and a 13-row browser UAT over plain HTTP (12 PASS, 1 proxy for fullscreen).

### What Worked

- The byte-gated dependency order: vocabulary inert → renderer on the one allowed page → wiring proven inert → the single data event → safety measured on real data. Every artifact delta had exactly one attributable cause.
- One exported cap table shared by the CSS renderer, the unit tests and the legibility validator, so what ships cannot drift from what is checked.
- Recording the measured residual (one pair at 4.43:1) instead of re-thresholding kept the contrast gate honest, and pinning the absence of a reduced-motion guard makes the accepted deviation impossible to change silently.
- The `sourceCommit`-only baseline rule: the re-record was accepted only when every artifact hash was unchanged and only the source pointer moved.
- Preview-only pause control hidden until wired: no dead switch ever ships.

### What Was Inefficient

- STATE bookkeeping drifted again (6 completed phases of 5, percent 120) and needed correction at close — the sixth milestone running.
- No `*-SECURITY.md` records for any v2.1 phase, the seventh milestone running; STRIDE mitigations live only in code and tests.
- No UI review for the two UI-hint phases (34 and 35); Phase 32's landed at 24/24 with advisories only.
- Verification digests for Phases 31/32/35 were stale at close again (later phases changed shared covered files), so the close needed recorded overrides.
- 18 INFO-level code-review notes accumulated across the five phases.
- The literal D-01 proof model leaves one shipped pair below AA (4.43:1) and 20/21 themes failing some pair at absolute caps; recorded as debt rather than resolved.

### Patterns Established

- Complete per-theme blocks behind one global completeness gate: a neutral theme emits nothing, but once any theme has effects every block is complete so nothing bleeds across switches.
- Closed allowlists with own-property lookups and canary keys (`__proto__`, `</style>`, `;`, `url(`) as a named-failure contract.
- A fixed overlay budget plus leaf-only treatments: effects never form a containing block for fixed UI.
- Exported safety caps as the single source for renderer, tests and legibility math.
- A deliberate absence gets its own pinning test (no `prefers-reduced-motion` guard) alongside the mitigation (caps + pause control).

### Key Lessons

1. A safety proof that measures honestly will sometimes fail: record and pin the residual instead of moving the threshold.
2. Pin deliberate absences with a test, so an accepted deviation cannot drift silently.
3. Export limits once and consume them everywhere; a second copy of a cap table is a future contradiction.
4. The byte gate turns a data-authoring event into reviewable evidence: exactly 24 HTML artifacts moved and the JSON envelopes stayed identical.
5. Scope a new control to the surface that needs it (preview-only pause) to keep the byte-moving set as small as possible.

### Cost Observations

- Model mix: not tracked in phase summaries.
- Sessions: not tracked.
- Notable: 14 plans across 5 phases in two calendar days (2026-12-08 → 2026-12-09), 84 commits, zero npm dependencies added, zero mockup-HTML edits, suite 515 → 595 tests.

---

## Milestone: v2.2 — Unified Themes

**Shipped:** 2026-12-10
**Phases:** 3 | **Plans:** 9 | **Sessions:** not tracked

### What Was Built
- One page-theme block emitter (`renderPageThemeCss`) composing the engine's complete `--kd-*` block with the effect slice on all 24 artifacts; the four private `:root` palettes deleted (reader inherits its page block) and 186 legacy `var()` uses renamed by role with no alias layer.
- Accent role-split ledger enforced by tests (links `--kd-accent`, focus `--kd-accent-alt`, neutral outlined badges), light-theme literals removed, and the light-theme legibility proof (engine-math contrast over 7 light themes, 56/56 pairs, plus screenshots of the four page types).
- `crt.curvature`: validated capped parameter, one `curvaturePaint` derivation shared by the CSS renderer and the six-source composited contrast model, fourth fixed `html::after` overlay, tenth preview strip row + CRT demo + live caption, per-theme authored values and ancestor bans.
- Acceptance on recorded evidence: pre-record snapshot, 26-row attribution table written before the single `KD_RECORD_BASELINE=1` re-record (24 changed fixture lines, both JSONs unchanged, index exception re-verified), post-record green gate, nine-row browser UAT (8 PASS, 1 complete PROXY), 4/4 requirement traceability.

### What Worked
- Emit → rename in separate plans: every artifact delta had one cause and `generate --check` stayed 26/26 at each intermediate step.
- Writing the attribution table before the re-record turned acceptance into a prediction that the diff had to match, not a story told afterwards.
- The plan checker caught two verifies that could never pass (a complementary-guard pair and a double-escaped regex) before any executor wasted a run; revising plans in place was cheaper than discovering it at execution.
- Conservative cap/authoring choice kept the recorded 4.43:1 residual byte-identical and avoided a second sign-off path.

### What Was Inefficient
- The byte-baseline test was intentionally red for two phases, so interim gates had to carry an exclusion and every executor had to be told not to run it.
- UI-review priority items (portrait radius inversion, `color-scheme` only on preview, `.md-prompt` purple) were accepted rather than fixed, so they carry into the backlog.
- Inline `node -e` checks with embedded double quotes repeatedly break PowerShell 5.1; scratch `.cjs` files are the only reliable form.

### Patterns Established
- One derivation, two consumers: any value used by both CSS text and the contrast model comes from a single exported function.
- Role-led rename with a ledger and no alias layer; a repo-wide grep gate plus per-module pins as successor invariants.
- Fixed-count pins are succeeded by name in the same change that moves the count (EFFECT_PATHS 9→10, overlay selectors, cap vars).
- Acceptance writes its attribution table first and mechanically checks the diff against it; exactly one baseline re-record per milestone.

### Key Lessons
1. A plan's verify command is code: it must be run mentally against the real repo state before dispatch, or it silently blocks execution.
2. Prefer a conservative parameter that preserves a pinned residual over a stronger visual that forces a re-threshold and a sign-off.
2. In PowerShell 5.1, put non-trivial node checks in a `.cjs` file - quoting corruption is not worth fighting.
4. One complete token block per page beats scattered fallbacks: deleting the private palettes made the cascade single-owner.

### Cost Observations
- Model mix: not tracked in phase summaries.
- Sessions: not tracked.
- Notable: 9 plans across 3 phases in two calendar days (2026-12-09 → 2026-12-10), 70 commits since the v2.1 tag, zero npm dependencies added, zero mockup-HTML edits, suite 595 → 610 tests.

---

## Cross-Milestone Trends

### Process Evolution

| Milestone | Sessions | Phases | Key Change |
|-----------|----------|--------|------------|
| v1.0 | — | 4 | Manifest + generated catalogue established; `generate --check` drift gate introduced |
| v1.1 | — | 4 | One artifact registry for all generated files; public data contract (`catalogue.json`) frozen; authoring CLI added |
| v1.2 | — | 3 | Every v1.1 surface linked from root; guarded inline filter with progressive enhancement; per-file schema versions |
| v1.3 | — | 4 | Baked markdown reader shared across 23 pages; token-level rule map; one history writer per surface; overlay ownership refcounted |
| v1.4 | — | 5 | Theme engine + authored token data; token-only preview kit as a registered artifact; URL-backed switcher with a page-private route; contrast gate and byte baseline as acceptance |
| v2.0 | — | 10 | Reference comparison data; serialized engine cores for badges and a live token editor; reader TOC/search and broader CommonMark; URL-synced filter merging with the reader session; recorded-evidence acceptance |
| v2.1 | — | 5 | Effect vocabulary + capped renderer + one page-application seam; one byte-moving authoring event; safety proofs with a pinned residual and a preview-only pause control |
| v2.2 | — | 3 | Unified `--kd-*` vocabulary under one page-theme block; role-led rename with a ledger; one derivation shared by CSS and the contrast model; acceptance as a pre-written attribution table matched by a single re-record |

### Cumulative Quality

| Milestone | Tests | Coverage | Zero-Dep Additions |
|-----------|-------|----------|-------------------|
| v1.0 | 56-suite (per v1.0 archive) | — | 0 |
| v1.1 | 151 (150 pass, 1 host skip) | — | 0 |
| v1.2 | 155 (154 pass, 1 host skip) | — | 0 |
| v1.3 | 290 (289 pass, 1 host skip) | — | 0 |
| v1.4 | 362 (360 pass, 2 expected skips) | 21 themes checked / 26 artifacts | 0 |
| v2.0 | 515 (513 pass, 2 expected skips) | 21 themes checked / 26 artifacts | 0 |
| v2.1 | 595 (593 pass, 2 expected skips) | 21 themes checked / 26 artifacts | 0 |
| v2.2 | 610 (608 pass, 2 expected skips) | 21 themes checked / 26 artifacts | 0 |

### Top Lessons (Verified Across Milestones)

1. Generated-and-committed artifacts plus a local `--check` gate replace CI builds without losing drift protection (v1.0 catalogue → v1.1 25-artifact registry).
2. Frozen mockup HTML is a feature, not a constraint to work around: every milestone since v1.0 has added value around the mockups without editing them.
3. Byte-identity gates plus successor invariants (P13) keep regressions and silently dropped guarantees visible while artifacts are regenerated one at a time (v1.2).
