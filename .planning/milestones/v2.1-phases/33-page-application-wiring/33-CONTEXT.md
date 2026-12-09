# Phase 33: Page Application Wiring - Context

**Gathered:** 2026-12-09
**Status:** Ready for planning

<domain>
## Phase Boundary

Every generated page receives its page theme's effects through one `pageTheme()` rule threaded from `artifacts.mjs`, while mockup iframes and reader content stay untouched. All 21 `variants.html` pages carry `data-theme="<folder>"` and exactly their own theme block; root `index.html` and `components.html` carry the `:root` default block (`imperial_ui`); `theme-preview.html` keeps all 21. With neutral defaults the wiring is provably inert (all 26 artifacts byte-identical under `generate --check`). A CSS-scanning test proves `filter`/`backdrop-filter`/`transform`/`will-change` are never set on `html`/`body` or any ancestor of the fixed viewer, reader drawer, sticky bars or theme select, and mockup iframes receive no effect CSS. Reader content carries a treatment reset; every `var()` the effect layer uses is defined on every page that ships it, with no residue on pages without effects.

Requirement in scope: EFFECT-03 (.planning/REQUIREMENTS.md). Depends on Phase 32. No UI hint (wiring only; the preview surface shipped in 32).

</domain>

## Implementation Decisions

### Wiring seam
- **D-01:** `themeFile` is a trailing optional argument to `renderCatalogue`, `renderComponentsHtml` and `renderVariantsPage`, passed from the three `artifacts.mjs` call sites; each renderer calls the shared `pageTheme(themeFile, key)` helper (own key else `defaultTheme`). Variants pass `entry.folder`; root/components pass nothing; `theme-preview.html` is unchanged (runtime selection).

### Isolation details
- **D-02:** Reader body and descendants explicitly reset inherited treatment: `text-shadow: none`, `animation: none`; the dialog's top-layer nature keeps it above overlays. README text stays plain and readable; the drawer keeps its shipped design.
- **D-03:** Mockup iframes stay untouched (separate documents; no effect CSS is injected into them).

### Test proofs
- **D-04:** A self-containment test parses each page's shipped effect CSS, extracts every `var(--kdfx-…)` reference, and asserts each is defined in that page's own emitted block (or documented fallback chain). Pages without effects must contain no effect CSS at all (no empty rules, no stray newlines) asserted by exact-slice comparison.
- **D-05:** Inert proof: with neutral defaults, all 26 artifacts stay byte-identical (`generate --check`); after authoring (Phase 34) the per-step delta stays attributable.

### OpenCode's Discretion
- Exact renderer signature details and where the `data-theme` attribute is emitted on variants pages.
- The reader-reset selector list and CSS placement within the shipped reader block.
- Parsing mechanics of the var-extraction test (regex over the effect slice only).
- How `:root` default block interacts with the existing `:root` base block ordering on root/components.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Roadmap, requirements & research (this milestone)
- `.planning/ROADMAP.md` § Phase 33 — goal, success criteria 1–5
- `.planning/REQUIREMENTS.md` — EFFECT-03 text
- `.planning/phases/32-effect-declarations-base-layer-preview-surfaces/32-CONTEXT.md` (+ shipped code once executed) — declarations/CSS layer contract this phase distributes
- `.planning/phases/31-effect-vocabulary-validation/31-CONTEXT.md` — `pageTheme` helper contract (D-01 here)
- `.planning/research/SUMMARY.md` / `ARCHITECTURE.md` / `PITFALLS.md` — containing-block ban, per-page self-containment, reader reset
- `.planning/PROJECT.md` / `.planning/STATE.md` — constraints, gate

### Codebase
- `scripts/lib/artifacts.mjs` (call sites), `scripts/lib/render.mjs`, `scripts/lib/components.mjs`, `scripts/lib/variants.mjs` (renderers), `scripts/lib/themes.mjs` (`pageTheme`), `scripts/lib/reader.mjs` (reset)
- `scripts/lib/*.test.mjs` — pins being succeeded
- `index.html`, `components.html`, 21 × `<folder>/variants.html` committed artifacts

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `pageTheme(themeFile, key)` from Phase 31/32 architecture (own key else default).
- Existing renderer signatures: trailing optional arg keeps all current call sites valid.
- Reader CSS constants in `reader.mjs`: the reset belongs there.

### Established Patterns
- Pure renderers, no I/O inside; determinism; no containing-block properties on ancestors.
- Successor invariants for changed pins.

### Integration Points
- `artifacts.mjs` is the only production caller; variants pages gain `data-theme`; root/components gain the default block.
- With neutral defaults nothing changes visually or byte-wise (inert proof); Phase 34 authors effects to move bytes.

</code_context>

<specifics>
## Specific Ideas

- This phase is the distribution plumbing: one rule, one helper, three call sites, and byte-level proof that wiring without data is inert.
- The self-containment test is the guard against half-shipped layers: a page either carries a complete effect block or no effect CSS at all.

</specifics>

<deferred>
## Deferred Ideas

- Authoring actual effect values for 21 themes (Phase 34).
- Legibility validator and pause control (Phase 35).

</deferred>

---

*Phase: 33-Page Application Wiring*
*Context gathered: 2026-12-09*
