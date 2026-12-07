# Phase 20: Validation Gate & Acceptance Hardening - Context

**Gathered:** 2026-12-07
**Status:** Ready for planning
**Mode note:** User delegated the remaining grey-area choices ("Choose recommended answers"); decisions below are OpenCode's picks against the research recommendations.

<domain>
## Phase Boundary

The theme checks are a blocking gate in `validate --strict`, and the milestone is accepted by determinism, byte-regression and browser UAT evidence rather than by unit tests alone. `node scripts/catalog.mjs validate --strict` runs the same theme checks as `generate`: an unvalidated token, a theme/manifest set mismatch, or a contrast failure fails with a named finding (theme, token or pair, measured ratio). Determinism: two consecutive `generate` runs byte-identical, CRLF/BOM normalisation pinned, shuffled `themes.json` key order producing the same output. Byte regression: `catalogue.json`, `components.json` and every pre-existing generated artifact except the deliberately regenerated `index.html` are byte-identical to the v1.3 close; the only new artifact is `theme-preview.html`; pinned counts (artifacts 25 → 26, HTML pages 23 → 24) updated deliberately with successor invariants. Browser UAT over plain HTTP covers cold `#theme/<key>`, live switch, Back/Forward, unknown key, no-JS, `file://`, 320 px, focus ring, `color-scheme`/native controls, and a first-paint filmstrip showing no flash of the wrong theme. Full suite green with new coverage for engine, page renderer and router invariants (one classic script, no fetch/localStorage/hashchange, baked default option).

Requirement in scope: THEME-10 (.planning/REQUIREMENTS.md). Depends on Phases 16–19. No UI hint. Cross-cutting: contrast gate blocking with named measured exemptions only; no silent regeneration; byte identity is the regression proof and browser behaviour is proven in a browser.

</domain>

<decisions>
## Implementation Decisions

### Validate integration
- **D-01:** New validate finding codes are error-level (always failing, strict-independent since they are errors): `THEME-01-invalid-token` (grammar/shape/banned chars, names theme + token), `THEME-02-theme-set-mismatch` (themes.json vs manifest live set, names key), `THEME-03-contrast-fail` (names theme + pair + measured ratio), `THEME-04-stale-exemption` (names theme + pair). No warn-level theme findings: contrast and corruption are blocking by decision. Findings flow through the existing `collectFindings()` findings array and `--json` output unchanged in shape.
- **D-02:** Theme checks run once per validate/generate invocation, right after manifest/disk parity (they depend on the manifest), in a fixed order (shape → set → contrast → exemptions) so output ordering is deterministic.

### Browser UAT & filmstrip
- **D-03:** First-paint filmstrip: Playwright Chromium over a throwaway 127.0.0.1 server, cold-loading `#theme/<key>` with JS enabled, capturing earliest-available frames for 3 representative themes (default dark, one light, one high-contrast dark); each captured frame's sampled page background must equal that theme's background token (no flash of the default). Captures are gitignored under `.planning/ui-reviews/`; results recorded in SUMMARY.
- **D-04:** Mandatory UAT rows: all Phase 19 D-08 rows plus 320 px, `file://` (history throws, visual switch applies), JS-off, native `color-scheme` match. A per-theme spot check of all 21 themes on the token strip is a nice-to-have recorded if performed.

### Determinism & successor pins
- **D-05:** Successor pins replace, never delete: artifact count 25 → 26 and HTML page count 23 → 24; root script composition pin unchanged (catalogue + reader scripts; the hero link adds no script); variants stay script-free and components keep their filter+reader pair; cross-page template invariants unchanged (theme-preview bakes no README templates).
- **D-06:** Determinism tests: two consecutive `generate` runs byte-identical; `themes.json` with shuffled top-level and per-theme key order renders identical bytes; CRLF/BOM-normalised input pinned.

### Byte regression proof
- **D-07:** A committed test fixture records the SHA-256 baseline of every artifact that must stay byte-identical (catalogue.json, components.json, components.html, all 21 variants.html) as measured at the v1.3 close, and a test asserts they still match. Root `index.html` is the single deliberate exception: its diff is confined to the hero-nav hunk (asserted), and `theme-preview.html` is the only new artifact.

### OpenCode's Discretion
- Exact fixture file location/shape for D-07 and how the baseline is refreshed at a future milestone (documented in the fixture).
- Filmstrip frame-sampling mechanics within D-03.
- Exact error message wording/code ordering within D-01/D-02.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Roadmap, requirements & research (this milestone)
- `.planning/ROADMAP.md` § Phase 20 — goal, success criteria 1–5, cross-cutting constraints
- `.planning/REQUIREMENTS.md` — THEME-10 text
- `.planning/phases/16-theme-engine-token-contract/16-CONTEXT.md`, `.planning/phases/17-the-21-authored-theme-definitions/17-CONTEXT.md`, `.planning/phases/18-theme-preview-page-ui-kit/18-CONTEXT.md`, `.planning/phases/19-theme-switcher-route-history/19-CONTEXT.md` (and their shipped code/data once executed)
- `.planning/research/SUMMARY.md` / `STACK.md` / `ARCHITECTURE.md` / `PITFALLS.md` (determinism, first paint, byte gate, pinned-count churn)
- `.planning/PROJECT.md` / `.planning/STATE.md` — gate definition, tooling notes

### Codebase
- `scripts/lib/validate.mjs` (findings model and where theme checks wire in), `scripts/lib/artifacts.mjs` (expected set), `scripts/lib/themes.mjs` (Phase 16 engine), `scripts/lib/theme-preview.mjs` (Phase 18 renderer), `scripts/catalog.mjs` (CLI)
- `scripts/lib/*.test.mjs` — pins being succeeded (artifact/page counts, script composition, variants script-free, components script pair, template invariants)
- `catalogue.json`, `components.json`, `components.html`, `<folder>/variants.html` ×21, `index.html` (repo root) — the byte-regression set

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `collectFindings()` error path + `--json` output (D-01) with existing named-code conventions (`DOCS-01-prompt-mismatch`, `COMPONENT-01…`).
- `generate --check` expected-set scan for stale/missing/orphaned artifacts (theme-preview already covered from Phase 18).
- Existing UAT harness patterns from Phases 10, 11, 14, 15 (throwaway 127.0.0.1 server, Playwright, gitignored captures).

### Established Patterns
- Byte identity as regression proof; pinned counts updated deliberately with successor invariants (P13-style).
- Browser behaviour proven in a browser; unit tests pin invariants on generated text.
- Findings are named and honest: theme/token/pair/ratio in every message.

### Integration Points
- `validate` and `generate` share the engine (THEME-09) so the two can never disagree (D-02).
- Phase 20 closes the milestone; no requirement beyond THEME-10, but it touches every prior phase's acceptance evidence.

</code_context>

<specifics>
## Specific Ideas

- The byte-regression fixture is the milestone's honesty anchor: it proves four phases of theming left every previously shipped artifact untouched except the one hero-link line.
- The filmstrip is the only proof of "no flash of the wrong theme" that unit tests cannot fake.

</specifics>

<deferred>
## Deferred Ideas

- Contrast badges as visible UI (THEME-15 v2).
- Live token editor (THEME-14 v2).

</deferred>

---

*Phase: 20-Validation Gate & Acceptance Hardening*
*Context gathered: 2026-12-07*
