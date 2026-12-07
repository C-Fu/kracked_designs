# Phase 16: Theme Engine & Token Contract - Context

**Gathered:** 2026-12-07
**Status:** Ready for planning

<domain>
## Phase Boundary

A pure `scripts/lib/themes.mjs` engine owns the 10-token contract: exact-set validation, per-token grammars that make CSS injection impossible, a contrast gate over the preview kit's real usage matrix, manifest-ordered theme listing and deterministic `--kd-*` CSS rendering. The engine exports the token keys, the validator, the ordered theme list (`themeEntries`, manifest order) and CSS rendering (`renderThemeCss`); it imports nothing from the reader, the catalogue renderer or the page composer, and only its async loader touches disk. The validator rejects missing/extra tokens, invalid per-token values and every banned character with a named error naming theme + token, never sanitising. `renderThemeCss` emits a `:root` fallback followed by one `:root[data-theme="<key>"]` block per theme in manifest order, `--kd-*` names, luminance-derived `color-scheme`, byte-deterministic under repeat rendering and shuffled JSON key order. Table-driven `node:test` fixtures cover every grammar boundary, exact-set rejection, and one pass/fail case per contrast threshold.

Requirement in scope: THEME-09 (.planning/REQUIREMENTS.md). No UI hint (no visual surface shipped in this phase; the kit renders in Phase 18). Cross-cutting constraints: zero npm deps, stock Node; reject, never sanitise (escaping is wrong inside CSS); one canonical 6-digit hex form so luminance math has a single parseable input; determinism is a contract.

</domain>

<decisions>
## Implementation Decisions

### Contrast matrix
- **D-01:** The matrix is exactly the pairs the preview kit actually uses, declared once in an exported `MATRIX` constant: text-on-background, text-on-surface, muted-on-background, muted-on-surface, accent-as-text, accent-as-fill with inverse label, border-on-background, focus-ring-on-background. A test asserts every matrix pair appears in the kit CSS and every kit token usage appears in the matrix, so kit and matrix can never drift.
- **D-02:** Thresholds are per-role WCAG 2.2: body-text pairs ≥ 4.5:1; large text, UI component edges (border), and focus indicators ≥ 3:1. Each matrix pair declares its role so the threshold is data, not a guess.
- **D-03:** Exemptions are declared in an exported constant carrying theme key, pair id, reason, and the **measured ratio**; only exact matches are honoured (no wildcard, no silent skip). A stale exemption whose pair now passes is itself an error, so the exemption list can only shrink.

### OpenCode's Discretion (not discussed; research defaults)
- Radius cap value, font-stack rules (quoted families allowed? generic required?), hex case policy (accept both, emit canonical lowercase), whitespace trimming.
- Error model (throw vs findings array with codes), exact export names beyond the four required, engine fallback when the requested theme key is unknown.
- Table-driven fixture layout and the shuffled-key determinism test; engine tests in `scripts/lib/themes.test.mjs`.
- `--kd-*` name derivation (e.g. `textMuted → --kd-text-muted`), `color-scheme` luminance threshold, and the `:root` fallback's source theme (research: default theme).

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Roadmap, requirements & research (this milestone)
- `.planning/ROADMAP.md` § Phase 16 — goal, success criteria 1–5, cross-cutting constraints
- `.planning/REQUIREMENTS.md` — THEME-09 text (and THEME-08's schema wording it implements)
- `.planning/research/SUMMARY.md` / `STACK.md` / `ARCHITECTURE.md` / `PITFALLS.md` — v1.4 research: token grammars, `--kd-*` vocabulary, specificity (`:root[data-theme]` after base `:root`), contrast matrix tied to kit usage, reject-not-sanitise, determinism
- `.planning/PROJECT.md` / `.planning/STATE.md` — constraints, gate, tooling notes

### Codebase
- `scripts/lib/manifest.mjs` — `validateManifestShape` style (hand checks, named failures) the theme validator should mirror; manifest order is the theme order source
- `scripts/lib/catalogue.mjs` / `scripts/lib/html.mjs` / `scripts/lib/markdown.mjs` / `scripts/lib/reader.mjs` — sibling pure modules (import-pattern precedent; the engine must import none of reader/catalogue renderer)
- `scripts/lib/validate.mjs` — findings model (Phase 20 wires theme checks; this phase keeps the engine standalone)
- `scripts/lib/*.test.mjs` — `node:test` conventions for the table-driven fixtures
- `mockups.json` — 22 entries (21 live + 1 seed); the catalogue-visible predicate `status !== 'seed' && pages.length > 0` defines the 21 themes

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `validateManifestShape()` (manifest.mjs): exact pattern of hand-rolled, named-failure validation with no deps to mirror for `validateThemeFile`.
- Pure-module convention (no writes on import, `node:` builtins only, thin CLI elsewhere): the engine is another leaf module with one async loader.
- `node:test` table-driven style from existing suites.

### Established Patterns
- Honest, named failures over silent defaults (validate finding codes; "reject, never sanitise" here).
- Deterministic bytes: fixed key order, no Date/locale; `--check` gate downstream.
- Successor invariants rather than weakened pins.

### Integration Points
- Consumed by Phase 17 (authoring the data), Phase 18 (`renderThemeCss` into the preview page), Phase 19 (`themeEntries` for select options/allowlist), Phase 20 (`validate` wiring).
- Reads manifest only (order/live predicate); never disk except through `loadThemes`.

</code_context>

<specifics>
## Specific Ideas

- The contrast matrix is kit-usage-driven by design: the pair list is the kit's actual token usage, and the bidirectional test makes adding a kit section without a matrix entry (or vice versa) fail loudly.
- Exemptions are a shrinking budget: each entry records its measured ratio and dies (with an error) the moment the pair passes.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope. (Contrast badges as UI = THEME-15 v2; retrofit of catalogue/reader onto the engine = THEME-13 v2.)

</deferred>

---

*Phase: 16-Theme Engine & Token Contract*
*Context gathered: 2026-12-07*
