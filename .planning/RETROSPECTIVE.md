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

## Cross-Milestone Trends

### Process Evolution

| Milestone | Sessions | Phases | Key Change |
|-----------|----------|--------|------------|
| v1.0 | — | 4 | Manifest + generated catalogue established; `generate --check` drift gate introduced |
| v1.1 | — | 4 | One artifact registry for all generated files; public data contract (`catalogue.json`) frozen; authoring CLI added |

### Cumulative Quality

| Milestone | Tests | Coverage | Zero-Dep Additions |
|-----------|-------|----------|-------------------|
| v1.0 | 56-suite (per v1.0 archive) | — | 0 |
| v1.1 | 151 (150 pass, 1 host skip) | — | 0 |

### Top Lessons (Verified Across Milestones)

1. Generated-and-committed artifacts plus a local `--check` gate replace CI builds without losing drift protection (v1.0 catalogue → v1.1 25-artifact registry).
2. Frozen mockup HTML is a feature, not a constraint to work around: every milestone since v1.0 has added value around the mockups without editing them.
