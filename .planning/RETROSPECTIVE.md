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

## Cross-Milestone Trends

### Process Evolution

| Milestone | Sessions | Phases | Key Change |
|-----------|----------|--------|------------|
| v1.0 | — | 4 | Manifest + generated catalogue established; `generate --check` drift gate introduced |
| v1.1 | — | 4 | One artifact registry for all generated files; public data contract (`catalogue.json`) frozen; authoring CLI added |
| v1.2 | — | 3 | Every v1.1 surface linked from root; guarded inline filter with progressive enhancement; per-file schema versions |

### Cumulative Quality

| Milestone | Tests | Coverage | Zero-Dep Additions |
|-----------|-------|----------|-------------------|
| v1.0 | 56-suite (per v1.0 archive) | — | 0 |
| v1.1 | 151 (150 pass, 1 host skip) | — | 0 |
| v1.2 | 155 (154 pass, 1 host skip) | — | 0 |

### Top Lessons (Verified Across Milestones)

1. Generated-and-committed artifacts plus a local `--check` gate replace CI builds without losing drift protection (v1.0 catalogue → v1.1 25-artifact registry).
2. Frozen mockup HTML is a feature, not a constraint to work around: every milestone since v1.0 has added value around the mockups without editing them.
3. Byte-identity gates plus successor invariants (P13) keep regressions and silently dropped guarantees visible while artifacts are regenerated one at a time (v1.2).
