# Phase 12: Markdown Renderer & Rule Map - Context

**Gathered:** 2026-12-07
**Status:** Ready for planning

<domain>
## Phase Boundary

One pure, deterministic renderer turns the house README subset into fully escaped HTML, and an ordered rule map adds the special treatments (prompt box, hex chips, CMP pills, status/path hooks) without ever corrupting markup. Rendering every committed markdown file (root README, 21 theme READMEs, `references/INDEX.md`) is deterministic from CRLF/BOM-normalised input; adversarial fixtures render inert with no raw HTML passthrough; the rule map applies after tokenization and never changes a record's textContent; extracting `esc()` into `scripts/lib/html.mjs` leaves all 25 generated artifacts byte-identical (`generate --check` green) and the suite green.

Requirements in scope: REND-01, REND-02 (.planning/REQUIREMENTS.md). No UI hint on this phase (visual styling lands in Phase 13's drawer context; Phase 12 ships markup + class names + minimal CSS-ready structure). Milestone-level locks already decided (still binding): CMP and hex rules may run inside inline code with fenced blocks always opaque; all prompt headings (`## Original Prompt`, `#### Prompt`) get the prompt box; hex chips apply in all text + inline code with table cells additionally tinted; markdown images render as links only.

</domain>

<decisions>
## Implementation Decisions

### Parser architecture
- **D-01:** New leaf module `scripts/lib/markdown.mjs`: a **line-based block tokenizer** (headings, fenced code, tables, blockquotes with lazy continuation, ordered/unordered lists nested by indent, hr, paragraphs) feeding a **recursive inline scanner** (code spans first, then emphasis, links). No regex replacement pipeline; no vendored renderer.
- **D-02:** **Pragmatic house subset** for blocks: ATX headings only, fenced code, tables (header + delimiter rows; greedy last-pipe splitting so bare `|` inside cells survives), lazy-continuation blockquotes, nested lists, hr, paragraphs. Explicitly *not* supported: setext headings, reference definitions/links, HTML blocks, indented code blocks.
- **D-03:** **Core inline set**: code spans (backtick runs), bold, italic, links, link-only images (rendered as plain link with alt text), backslash escapes. No strikethrough, no inline HTML, no reference links, no bare-URL autolinking.

### Rule map & escaping
- **D-04:** **Tokens first, escape at serialization.** The tokenizer emits typed text tokens; every token's text is escaped when serialized. Rules run on inline tokens (text and code contexts) *before* serialization and can only wrap tokens in elements with a known className. Rules never see markup as a string.
- **D-05:** The rule map is an **ordered array of declarative rule objects** `{ id, pattern, contexts: ['text','code'], className, wrap(tokens) }`. One left-to-right single pass per text token; first match wins per position. The prompt box is a **block rule** keyed by heading text. Every rule className must have a corresponding CSS rule asserted by a test. Initial rules: prompt box (all prompt headings), hex chips, CMP pills, status hook, page-path hook.
- **D-06:** Hex table-cell tint uses a **regex-validated hex `--cell-color` custom property** plus a cell class (`<td class="hex-cell" style="--cell-color: #RRGGBB">`), never an arbitrary inline background value. The chip renders inline within the cell.

### Heading ids & anchors
- **D-07:** **GitHub-style slugs**: lowercase; strip non-alphanumerics except spaces and hyphens; spaces → hyphens. Duplicates within one README get `-1`, `-2` suffixes in document order (deterministic). E.g. the second `## Original Prompt` becomes `original-prompt-1`.
- **D-08:** **Every heading h1–h4 gets an id** in the rendered fragment. Phase 15 resolves `#readme/<key>/<slug>` by looking up the id inside the cloned template; no re-render.

### Test strategy
- **D-09:** Tests are **both** per-construct unit fixtures (including adversarial escaping: `<script>`, quote-breaking attribute values, `javascript:` links, `</script>`) **and** a real-corpus test that renders all 23 committed markdown files asserting structural invariants (no raw tag leak, every heading id'd, rules never change textContent, byte-deterministic repeated runs) rather than brittle golden snapshots.
- **D-10:** **Per-rule generated tests**: iterating `RULE_MAP`, each rule gets positive/negative fixtures, a contexts test, a CSS className existence assertion, and the textContent-invariant test automatically.

### OpenCode's Discretion
- Exact token type names and scanner internals; emphasis delimiter matching details within D-03.
- Table delimiter edge handling (alignment colons accepted or ignored) within D-02.
- The status and page-path hook patterns/fixtures (status vocabulary currently has zero corpus matches), as long as they are hooks with fixtures and never fire falsely on the corpus.
- Exact slug edge cases beyond D-07 (e.g. punctuation runs, non-ASCII) as long as output is stable and GitHub-comparable for the corpus.
- Where `md-corpus.test.mjs`-style corpus tests read the file list from (manifest vs directory scan) within D-09.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Roadmap, requirements & research (this milestone)
- `.planning/ROADMAP.md` — Phase 12 goal, success criteria 1–4, cross-cutting constraints (token-before-serialization, no cycles, byte-identical public artifacts, successor invariants)
- `.planning/REQUIREMENTS.md` — REND-01 and REND-02 text
- `.planning/research/SUMMARY.md` — synthesized consensus (hand-rolled renderer, per-rule contexts, escape-first design)
- `.planning/research/STACK.md` — zero-dep rationale; code-span measurements (CMP 196/196, hex 266/342 inside backticks); `<template>`/`<dialog>` platform choices
- `.planning/research/ARCHITECTURE.md` — module graph `html ← markdown ← reader ← render ← variants/components`; RULE_MAP design; test collateral map
- `.planning/research/PITFALLS.md` — corpus traps (4 bare-pipe table rows, multi-line bold/blockquote, duplicate headings, 220 hex in code spans), XSS and rule-map-over-HTML pitfalls
- `.planning/PROJECT.md` — constraints (zero deps, stock Node, frozen mockup HTML)
- `.planning/STATE.md` — gate (`validate --strict`, `generate --check` 25 artifacts, 155-test baseline), tooling notes

### Codebase (renderer integration)
- `scripts/lib/render.mjs` — `esc()` (to be extracted to `html.mjs`), `GENERATED_MARK`, existing pure-render conventions
- `scripts/lib/*.test.mjs` — existing `node:test` fixture conventions
- Theme READMEs (`<folder>/README.md`), root `README.md`, `references/INDEX.md` — the 23-file corpus the renderer must handle (read-only)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `esc()` in `scripts/lib/render.mjs`: extracted to `scripts/lib/html.mjs` and re-exported from `render.mjs` so no existing import site changes (ARCHITECTURE).
- Pure-module conventions in `scripts/lib/*.mjs`: no writes on import, no CLI, `node:` builtins only.
- `node:test` fixtures pattern in existing `*.test.mjs` files.

### Established Patterns
- Deterministic output is the contract: same input → byte-identical bytes, which makes `--check` meaningful. The renderer must normalize CRLF/BOM and avoid locale-dependent sorting.
- Honesty over completeness: unsupported constructs stay literal text rather than being silently mis-parsed.
- Successor invariants, never deleted pins (PITFALLS P13).

### Integration Points
- `render.mjs` re-exports `esc` from the new `html.mjs` (no import-site churn; all 25 artifacts byte-identical after extraction).
- `markdown.mjs` is a leaf importing only `html.mjs`; Phases 13–15 build `reader.mjs` on top of it.
- The rule map and slugger are exported for Phase 13/15 consumption (section ids).

</code_context>

<specifics>
## Specific Ideas

- The rule map is the extensibility promise: adding a new treatment must mean adding one declarative rule plus its CSS and a fixture, with the generated per-rule tests picking it up automatically.
- The corpus is the real test suite for the parser: 4 table rows with bare `|`, multi-line bold, multi-line blockquote, nested lists, and 21 duplicate `## Original Prompt` headings are known traps that must render correctly.

</specifics>

<deferred>
## Deferred Ideas

- Broader CommonMark coverage (reference links, HTML blocks, setext) — v2 REND-04.
- Search within the opened README and drawer TOC — v2 READ-04/READ-05.

</deferred>

---

*Phase: 12-Markdown Renderer & Rule Map*
*Context gathered: 2026-12-07*
