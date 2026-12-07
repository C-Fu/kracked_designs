# Milestones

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
