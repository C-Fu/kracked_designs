# Phase 25: Broader CommonMark - Context

**Gathered:** 2026-12-08
**Status:** Ready for planning
**Mode note:** User delegated all grey-area choices ("pick recommended options"); decisions below are OpenCode's picks, single pass.

<domain>
## Phase Boundary

The baked markdown renderer covers more CommonMark (nested emphasis, reference links, HTML blocks) without weakening its no-raw-HTML policy or its determinism. Nested emphasis (`***x***`, `**a *b* c**`) and reference links (`[text][ref]`, collapsed `[ref][]`, shortcut `[ref]` with `[ref]: url` definitions) render correctly, pinned by fixture tests with expected escaped output. HTML blocks are recognised and rendered as escaped literal text with no raw HTML passthrough; a README containing `<script>` or `<style>` cannot execute or restyle the drawer. All 23 committed READMEs render deterministically (repeat renders identical), fences stay opaque, the ordered rule map still runs at token level, and existing house-subset output does not regress. Every generated page is regenerated and `generate --check` is green; `catalogue.json`/`components.json` stay byte-identical and the no-JS raw-markdown hrefs remain.

Requirement in scope: REND-04 (.planning/REQUIREMENTS.md). Depends on Phase 23 (the drawer's TOC/search tests must absorb the renderer's new constructs). No UI hint (rendering internals; visuals already established).

</domain>

<decisions>
## Implementation Decisions

### Nested emphasis
- **D-01:** Extend the inline scanner's emphasis handling to a delimiter-run stack (CommonMark-style left/right-flanking rules) so `***x***` and `**a *b* c**` nest correctly. Existing simple cases (`**bold**`, `*italic*`) must produce identical output to today; fixtures pin both the new nested forms and the unchanged simple forms.

### Reference links
- **D-02:** Link reference definitions (`[ref]: url`) are collected at block level (a definition line is consumed, never rendered) into a per-render map; full `[text][ref]`, collapsed `[ref][]` and shortcut `[ref]` forms resolve against it (case-insensitive labels, whitespace-collapsed). Unresolved references stay literal text. Resolution is a token-level step before the rule map.
- **D-03:** Reference URLs pass the same link policy as inline links (repo-relative resolution, `javascript:` and other unsafe schemes rejected exactly as today). Optional definition titles are ignored (never emitted as attributes) to keep a zero-attribute-injection surface.

### HTML blocks
- **D-04:** Block-level HTML (a line beginning with an HTML block tag after up to 3 spaces) is grouped into an html-block token and rendered as **escaped literal text inside a `<pre class="md-html-block">`** preserving line breaks — zero raw HTML passthrough. Inline HTML remains literal text as today. A `<script>`/`<style>` block in any README renders inert text and cannot execute or restyle the drawer.

### Regression & determinism
- **D-05:** The full gate proves no regression: the 23 README corpus renders deterministically (repeat renders byte-identical), fences stay opaque, the rule map still runs on tokens only, and every generated page is regenerated with `generate --check` green; `catalogue.json`/`components.json` byte-identical; no-JS raw-markdown hrefs unchanged. Any page byte change is confined to baked README fragments affected by genuinely new constructs.

### OpenCode's Discretion
- Exact delimiter-stack algorithm details and how many flanking rules to implement within D-01.
- Reference-label normalisation specifics beyond case-insensitivity/whitespace within D-02.
- The html-block tag list and exact `<pre>` markup/class within D-04.
- Fixture organisation: one expected-escaped-output fixture per construct plus adversarial cases.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Roadmap, requirements & research (this milestone)
- `.planning/ROADMAP.md` § Phase 25 — goal, success criteria 1–4
- `.planning/REQUIREMENTS.md` — REND-04 text
- `.planning/PROJECT.md` / `.planning/STATE.md` — constraints, gate

### Codebase
- `scripts/lib/markdown.mjs` (+ `markdown.test.mjs`) — block tokenizer, inline scanner, slugger, link policy; the whole change lands here
- `scripts/lib/html.mjs` — escaping
- `scripts/lib/reader.mjs` / `render.mjs` / `variants.mjs` / `components.mjs` — pages embedding rendered READMEs (regenerate all)
- `.planning/milestones/v1.3-phases/12-markdown-renderer-rule-map/12-CONTEXT.md` + `12-VERIFICATION.md` — the shipped renderer contract (D-01..D-10) this extends without weakening
- Root `README.md` + theme READMEs — the corpus

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- Inline scanner with code-span-first tokenisation: emphasis extension slots into its delimiter handling.
- Block tokenizer: definition lines and html-block grouping are new block rules alongside existing heading/fence/table/list/blockquote/hr/paragraph.
- Link policy function already centralises URL safety for inline links (D-03 reuses it).
- Slugger and rule-map token pipeline unchanged (D-05).

### Established Patterns
- No raw HTML passthrough ever; escaping at serialization.
- Deterministic bytes; fixtures with expected escaped output.
- Successor invariants for any changed corpus counts.

### Integration points
- `markdown.mjs` internals only; all 23 generated pages regenerate through the artifact map; `catalogue.json`/`components.json` unaffected.

</code_context>

<specifics>
## Specific Ideas

- The HTML-block decision is the safety-critical one: recognising blocks is about rendering them *obviously literal*, not about supporting embedded HTML.
- Reference links make the house READMEs more robust to authoring habits without touching their current bytes.

</specifics>

<deferred>
## Deferred Ideas

- Full CommonMark (inline HTML passthrough, setext, indented code) stays out.
- Reference titles as attributes (rejected for injection-surface reasons).

</deferred>

---

*Phase: 25-Broader CommonMark*
*Context gathered: 2026-12-08*
