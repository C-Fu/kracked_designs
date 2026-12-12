# Phase 48: Contrast Mini-Matrix & Copy Affordances - Context

**Gathered:** 2026-12-13
**Status:** Ready for planning
**Mode:** Autonomous smart discuss (recommended options auto-accepted by user instruction)

<domain>
## Phase Boundary

Every atlas card gains the 8-pair contrast mini-matrix with engine-measured ratios, and per-theme copy buttons copy the CSS block and the design-tokens JSON (W3C DTCG shape) as progressive enhancement. The page stays complete with JavaScript off. No hero-nav/llms links (Phase 49) and no baseline re-record (Phase 50).

</domain>

<decisions>
## Implementation Decisions

### Contrast Mini-Matrix
- Rendered server-side from the engine's own MATRIX data and contrast math (the same serialized source the theme preview uses); never re-implemented in the page.
- One row/cell per token pair with the measured ratio to 2 decimals; a compact grid inside each card, keeping the fixed order so pair N is always in the same position.
- Below-threshold pairs are visibly marked (text + non-colour cue), not colour-only.

### Copy Affordances
- One small guarded script adds per-theme "Copy CSS" and "Copy tokens JSON" buttons; with JS off the buttons are absent or inert and every card field is still visible.
- CSS payload: the theme's complete `--kd-*` block as the engine renders it (plus the effect slice if the engine's page block form is the natural unit).
- Tokens payload: design-tokens JSON in the W3C DTCG shape (`$value`/`$type` per token), built from the same data attributes.
- Clipboard via `navigator.clipboard` with a `document.execCommand` fallback caught safely; a brief "Copied" acknowledgement per button, text not colour alone.
- No `innerHTML`: payloads are built as strings/textContent.

### Tests & Pins
- Contract tests: matrix ratios equal the engine for every theme x pair; DTCG JSON shape per theme; no-JS completeness (page contains every card/token/matrix/metadata field with zero script elements' output needed).
- Count pins move deliberately; byte baseline stays expected-red until Phase 50.

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `scripts/lib/atlas.mjs` (Phase 47), `scripts/lib/themes.mjs` (MATRIX, contrastRatio, renderThemeCss, EFFECT slice), `scripts/lib/theme-preview.mjs` (serialized browser-side math precedent).
- `scripts/lib/html.mjs` (`esc`), `scripts/lib/reader.mjs` conventions.

### Established Patterns
- Guarded inline script that verifies its nodes before unveiling; textContent-only UI; named data attributes.

### Integration Points
- `atlas.html` artifact, `page-effects` vocabulary allowlist, count pins.

</code_context>

<specifics>
## Specific Ideas

- The copy JSON should be valid enough to paste into a design-tokens pipeline: `{"color":{"background":{"$value":"#040507","$type":"color"},...}}`.
- Matrix ratios and chip inks must agree: both come from `contrastRatio`.

</specifics>

<deferred>
## Deferred Ideas

- Hero-nav and llms.txt links, expanded contract suite (Phase 49).
- Byte-baseline re-record (Phase 50).

</deferred>
