# Phase 12: Markdown Renderer & Rule Map - Research

**Researched:** 2026-12-07
**Domain:** Zero-dependency, hand-rolled markdown-subset renderer + token rule map for a deterministic static site
**Confidence:** HIGH (design fully constrained by locked context and v1.3 milestone research; corpus re-measured this session)

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-01:** New leaf module `scripts/lib/markdown.mjs`: a line-based block tokenizer (headings, fenced code, tables, blockquotes with lazy continuation, ordered/unordered lists nested by indent, hr, paragraphs) feeding a recursive inline scanner (code spans first, then emphasis, links). No regex replacement pipeline; no vendored renderer.
- **D-02:** Pragmatic house subset for blocks: ATX headings only, fenced code, tables (header + delimiter rows; greedy last-pipe splitting), lazy-continuation blockquotes, nested lists, hr, paragraphs. Not supported: setext headings, reference definitions/links, HTML blocks, indented code blocks.
- **D-03:** Core inline set: code spans (backtick runs), bold, italic, links, link-only images (plain link with alt text), backslash escapes. No strikethrough, no inline HTML, no reference links, no bare-URL autolinking.
- **D-04:** Tokens first, escape at serialization. Rules run on inline tokens (text and code contexts) before serialization and can only wrap tokens in elements with a known className. Rules never see markup as a string.
- **D-05:** Rule map is an ordered array of declarative rule objects `{ id, pattern, contexts: ['text','code'], className, wrap(tokens) }`. One left-to-right single pass per text token; first match wins per position. Prompt box is a block rule keyed by heading text. Every rule className needs a CSS rule asserted by a test. Initial rules: prompt box, hex chips, CMP pills, status hook, page-path hook.
- **D-06:** Hex table-cell tint uses a regex-validated hex `--cell-color` custom property plus a cell class (`<td class="hex-cell" style="--cell-color: #RRGGBB">`), never an arbitrary inline background value.
- **D-07:** GitHub-style slugs: lowercase; strip non-alphanumerics except spaces and hyphens; spaces to hyphens. Duplicates within one README get `-1`, `-2` suffixes in document order.
- **D-08:** Every heading h1-h4 gets an id in the rendered fragment. Phase 15 resolves `#readme/<key>/<slug>` by looking up the id inside the cloned template; no re-render.
- **D-09:** Tests are both per-construct unit fixtures (including adversarial escaping) and a real-corpus test that renders all 23 committed markdown files asserting structural invariants (no raw tag leak, every heading id'd, rules never change textContent, byte-deterministic repeated runs) rather than brittle golden snapshots.
- **D-10:** Per-rule generated tests: iterating RULE_MAP, each rule gets positive/negative fixtures, a contexts test, a CSS className existence assertion, and the textContent-invariant test automatically.

### OpenCode's Discretion (resolved in this research)
- Token type names and scanner internals.
- Table delimiter edge handling (alignment colons accepted or ignored).
- Status and page-path hook patterns/fixtures.
- Slug edge cases beyond D-07.
- Corpus test file-list source (manifest vs directory scan).

### Deferred Ideas (OUT OF SCOPE)
- Broader CommonMark coverage (reference links, HTML blocks, setext) - v2 REND-04.
- Search within the opened README and drawer TOC - v2 READ-04/READ-05.
</user_constraints>

<architectural_responsibility_map>
## Architectural Responsibility Map

Single-tier application - all capabilities reside in the static generation pipeline (stock Node ESM producing committed strings), with no server, database or client runtime in this phase.

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| `esc()` extraction | Generation library (`scripts/lib`) | - | Pure string function shared by every renderer; no artifact changes. |
| Markdown block/inline rendering | Generation library | - | Pure text to HTML string; consumed later by baked templates. |
| Rule map | Generation library | - | Operates on inline tokens before serialization; CSS is a string constant. |
| Corpus verification | Test runner (`node:test`) | Filesystem (read-only) | Reads the 23 committed markdown files; asserts structural invariants. |
</architectural_responsibility_map>

<research_summary>
## Summary

Phase 12 lands the pure rendering core of the v1.3 Reader and nothing else: no page is regenerated, no artifact changes, no client script is shipped. The work is two new leaf modules plus one test-visible extraction: `scripts/lib/html.mjs` (the existing `esc()` moved verbatim), `scripts/lib/markdown.mjs` (block tokenizer, inline scanner, slugger, ordered rule map, minimal CSS), and their `node:test` suites. The milestone research (STACK/ARCHITECTURE/PITFALLS) already settled the approach; this phase's research re-measured the corpus and resolved the open discretion points into a concrete contract the planner can encode.

The parser is a two-stage pipeline. Blocks are recognised line-by-line with an explicit precedence (fence, heading, table lookahead, blockquote, list, hr, paragraph), then each block's complete text is inline-scanned recursively (code span, escape, image/link/autolink, strong, emphasis, text). Every leaf text token is escaped only at serialization. The rule map runs over text and code tokens after inline parsing, one left-to-right pass, first rule wins per position; a rule may decline a match and the scanner tries the next rule. Fenced code is opaque to rules.

**Primary recommendation:** implement the contract in `12-RESEARCH.md` and `12-CONTEXT.md` exactly, with corpus tests as the real acceptance suite; do not add a dependency, a page integration, or a validator change to this phase.
</research_summary>

<standard_stack>
## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Stock Node.js ESM | >=18 floor; v26.13.1 on this machine | Modules and tests | Project hard constraint: zero npm dependencies. |
| `node:test` + `node:assert/strict` | Node built-in | Unit and corpus tests | Existing suite idiom in every `scripts/lib/*.test.mjs`. |
| `node:fs` (`readFileSync`, `readdirSync`) | Node built-in | Corpus test file discovery and reads | Tests may touch disk; the renderer may not. |
| `node:path` | Node built-in | Portable corpus paths | Never emit Windows separators into fixture paths. |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `scripts/lib/html.mjs` | new this phase | Single escaping boundary | Every serializer path and every rule attribute value. |
| `scripts/lib/render.mjs` | existing | Re-exports `esc` | Keeps `variants.mjs`, `components.mjs`, `catalogue.mjs` and tests importing from the same place. |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Hand-rolled parser | Vendored `marked`/`snarkdown` source | Foreign licence, raw-HTML default, no tables without plugins; rejected by CONTEXT D-01 and the milestone research. |
| `MARKDOWN_CSS` in `markdown.mjs` | A `reader.mjs` constant | `reader.mjs` is Phase 13; Phase 12 must still prove every rule className has CSS. |
| `esc` duplicated in `markdown.mjs` | A third copy of a security function | Extraction to a leaf is the locked integration design; duplication drifts. |

**Installation:** none - `node scripts/catalog.mjs generate --check` and `node --test scripts/lib/` are the only commands.
</standard_stack>

<architecture_patterns>
## Architecture Patterns

### System Architecture Diagram

```
README / INDEX markdown (23 files, CRLF/BOM possible)
        │
        ▼
 renderMarkdown(text, { key, linkBase, rules })
        │
        ├─ normalize: strip BOM, CRLF/CR -> LF, split lines
        ├─ block tokenizer (line state machine)
        │     fence -> heading -> table lookahead -> blockquote
        │     -> list -> hr -> paragraph
        ├─ per block: inline scanner over the block's complete text
        │     code span -> backslash escape -> image/link/autolink
        │     -> strong -> emphasis -> text
        ├─ rule map over text/code tokens (single pass, ordered)
        │     block rules after block parse (section-aware prompt box)
        └─ serializer: every text/attribute value through esc()
        │
        ▼
 escaped HTML fragment (heading ids, tables, lists, chips, pills)
```

### Recommended Project Structure
```
scripts/lib/
├── html.mjs              # esc() leaf, no imports
├── html.test.mjs         # esc semantics + render.mjs re-export identity
├── markdown.mjs          # renderMarkdown, RULE_MAP, MARKDOWN_CSS, slugify/createSlugger
├── markdown.test.mjs     # per-construct + adversarial fixtures + per-rule generated tests
└── markdown-corpus.test.mjs  # all 23 committed files, structural invariants
```

### Pattern 1: Two-stage parse, one escaping boundary
**What:** block structure first over lines; inline parsing second over each block's joined text; serialization last.
**When to use:** every render call.
**Example:**
```js
export function renderMarkdown(text, { key = '', linkBase = '', rules = RULE_MAP } = {}) {
  const lines = normalize(String(text)).split('\n');
  const blocks = parseBlocks(lines);
  const slugger = createSlugger();
  let section = '';
  return blocks.map((block) => {
    if (block.type === 'heading') section = slugger.slug(block.text);
    return renderBlock(block, { key, linkBase, rules, section });
  }).join('\n');
}
```

### Pattern 2: Token-level rule map
**What:** rules receive a matched token and a context; they return a wrapped token or `null` to decline.
**When to use:** every special treatment (prompt, hex, CMP, status, page).
**Example:**
```js
export const RULE_MAP = [
  { id: 'prompt', kind: 'block', className: 'md-prompt',
    applies: (block, ctx) => block.type === 'blockquote' && isPromptHeading(ctx.sectionText) },
  { id: 'hex', kind: 'inline', className: 'md-hex', contexts: ['text', 'code'],
    pattern: /#[0-9a-fA-F]{6}\b/,
    wrap: (m) => ({ type: 'rule', className: 'md-hex', attrs: { style: `--c:${m[0]}` },
                    children: [{ type: 'text', value: m[0] }] }) },
  // cmp, status, page ...
];
```

### Pattern 3: Slugger as a per-document object
**What:** `createSlugger()` owns the seen-count map; `slug(text)` returns the GitHub slug with `-1`, `-2` suffixes.
**When to use:** one slugger per rendered README, heading order.
**Example:**
```js
const slugger = createSlugger();
slugger.slug('Original Prompt'); // "original-prompt"
slugger.slug('Original Prompt'); // "original-prompt-1"
```

### Anti-Patterns to Avoid
- **Regex over rendered HTML:** rules must never see serialized markup (D-04, PITFALLS 3).
- **`line.split('|')` for tables:** it loses the four committed bare-pipe rows; split code-span-aware and merge extras into the last cell (D-02, PITFALLS 15).
- **Per-line inline parsing:** root README's `**` spans lines and blockquotes span lines; inline-scan the joined block text (PITFALLS 10).
- **`_` emphasis:** `CYBER_SYS // LIGHT_HUD` and `ISOLATION_PROTOCOL` must stay literal (PITFALLS 11).
- **Stripping tags instead of escaping:** `<header>` in `cyberpunk_ui` must render as visible text (PITFALLS 2).
</architecture_patterns>

<dont_hand_roll>
## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Escaping | A second escaper in `markdown.mjs` | `html.mjs`'s `esc` | One security boundary; order `&` first is already correct. |
| Slug algorithm | Ad-hoc `toLowerCase().replace(/\W+/g,'-')` | The GitHub slugger shape: strip punctuation, one hyphen per space, dedupe | Existing fragments `#the-prompt-formula` and `#original-prompt` must resolve (PITFALLS 12). |
| Table cell split | `split('|')` | Code-span/escape-aware splitter with last-cell merge | Four committed rows carry bare pipes (PITFALLS 15). |
| Markdown library | Vendored parser | The house subset | Zero deps is a hard constraint; the subset is closed and owned. |

**Key insight:** the only genuinely reusable pieces are Node built-ins and the repository's own escaping function. Everything markdown-shaped is deliberately owned by this phase.
</dont_hand_roll>

<common_pitfalls>
## Common Pitfalls

### Pitfall 1: Escaping hole in one serialization path
**What goes wrong:** a paragraph, table cell, link label, alt text or attribute value skips `esc`.
**Why it happens:** many leaf paths; attributes are forgotten separately.
**How to avoid:** every leaf goes through one serializer; injection fixtures per context (`<script>`, `" onmouseover=`, `</script>`, `javascript:`).
**Warning signs:** raw `<header>` becomes an element instead of text.

### Pitfall 2: Rule map corrupts markup or changes text
**What goes wrong:** rules regex the serialized string, double-wrap, or swallow the matched text.
**Why it happens:** post-processing HTML is the shortest path.
**How to avoid:** token-level rules only; fixed className allowlist; validated hex for `--cell-color`; textContent invariant per rule and per corpus.
**Warning signs:** chip inside `href`/`style`; `apply(apply(x)) !== apply(x)`.

### Pitfall 3: Line-based parser breaks on committed corpus
**What goes wrong:** multi-line bold, multi-line blockquote, nested lists, fences with `#` comments, bare pipes.
**Why it happens:** per-line regexes pass on simple input.
**How to avoid:** block pass joins complete block text before inline parsing; corpus structural test pins the traps.
**Warning signs:** literal `**`; heading from inside a fence; list items merged.

### Pitfall 4: Emphasis mangles identifiers
**What goes wrong:** `_` emphasis turns `CYBER_SYS // LIGHT_HUD` into `<em>`.
**How to avoid:** support only `*`/`**`; `_` stays literal (documented in the module header).
**Warning signs:** `<em>` inside identifiers.

### Pitfall 5: Slug mismatch
**What goes wrong:** existing deep links open the wrong heading or the top.
**How to avoid:** GitHub algorithm + per-document dedupe; test `Design Language & System` -> `design-language--system`, `Original Prompt` -> `original-prompt`, duplicates -> `-1`.
**Warning signs:** `original_prompt`; missing id on a heading.

### Pitfall 6: Non-determinism
**What goes wrong:** CRLF checkout or unordered iteration changes bytes.
**How to avoid:** normalize BOM/CRLF; explicit sort for corpus discovery; no dates/locale.
**Warning signs:** same input, different output across runs.
</common_pitfalls>

<code_examples>
## Code Examples

### Public API (contract for Phases 13-15)
```js
// scripts/lib/markdown.mjs - imports only ./html.mjs
export function renderMarkdown(text, { key = '', linkBase = '', rules = RULE_MAP } = {}) {}
export function slugify(text) {}          // one base slug, no dedupe
export function createSlugger() {}        // { slug(text) } with -1/-2 dedupe
export const RULE_MAP = [];               // ordered; insertion order is precedence
export const MARKDOWN_CSS = '';           // one rule per RULE_MAP className
```

### Link policy (resolved discretion)
```js
// relative -> path.posix.join(linkBase, href) (never a leading /)
// same-document '#slug' -> '#readme/<key>/<slug>'
// http:, https:, mailto: keep; javascript:, data:, vbscript: render label as text (no anchor)
```

### Table cell split (resolved discretion)
```js
// walk the row, tracking backtick spans and backslash escapes; split on bare '|';
// drop leading/trailing empty edge cells; if cells.length > header.length,
// merge the extras into the last cell (greedy last-pipe split, D-02).
```

### Hex cell tint (D-06)
```js
// first valid /#[0-9a-fA-F]{6}/ in the cell text:
// <td class="hex-cell" style="--cell-color:#RRGGBB"> ...chips... </td>
```
</code_examples>

<open_questions>
## Open Questions

All discretion points resolved by this research:

1. **Angle autolinks** - supported as links (`<https://...>`, `<mailto:...>`); bare URLs stay text. The corpus has one angle autolink and D-03 only forbids *bare-URL* autolinking.
2. **Alignment colons** - accepted by the delimiter-row check and ignored in output (no `align` attributes).
3. **Unclosed fence** - renders to end of input as code; a validator check is out of scope this phase (no `validate.mjs` change).
4. **Status hook** - fires only in a table cell under a `Status` header (zero corpus matches today; fixtures prove positive and negative).
5. **Page-path hook** - fires only inside code spans whose text matches a repo-relative path ending `.html|.md|.json`; wraps in `span.md-page`.
6. **Corpus file list** - directory scan: `README.md`, `references/INDEX.md`, then sorted `*_ui/README.md` (23 files today; the seed has no README).
7. **Prompt box** - a blockquote whose nearest preceding heading text matches `/^(?:original\s+)?prompt$/i`; the blockquote gains `class="md-prompt"`.
8. **CSS ownership** - `MARKDOWN_CSS` is exported from `markdown.mjs`; Phase 13 composes it into `READER_CSS`.
</open_questions>

<sources>
## Sources

### Primary (HIGH confidence)
- `.planning/phases/12-markdown-renderer-rule-map/12-CONTEXT.md` - locked D-01..D-10 and discretion.
- `.planning/research/SUMMARY.md`, `STACK.md`, `ARCHITECTURE.md`, `PITFALLS.md` - v1.3 milestone research (2026-12-07).
- `.planning/ROADMAP.md` Phase 12 success criteria; `.planning/REQUIREMENTS.md` REND-01/REND-02.
- Corpus re-measured this session: 23 files, 235,806 bytes, 701 table rows, 342 hex tokens (266 in code), 196 CMP ids (196 in code), 242 headings (8 h4), 44 blockquote lines, 8 fence markers, 2 images, 25 links, 147 hr.
- Baseline re-verified this session: `generate --check` green over 25 artifacts; `node --test scripts/lib/` = 155 tests (154 pass, 1 host skip).

### Secondary (MEDIUM confidence)
- GitHub slugger behaviour inferred from the documented algorithm (strip punctuation, one hyphen per space, dedupe suffix); corpus is ASCII so no Unicode edge is load-bearing.

### Tertiary (LOW confidence)
- None - every phase-12 decision is verifiable with strings and the committed corpus.
</sources>

---

*Phase: 12-markdown-renderer-rule-map*
*Research completed: 2026-12-07*
*Ready for planning: yes*
