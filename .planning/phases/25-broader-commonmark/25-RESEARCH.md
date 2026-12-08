# Phase 25: Broader CommonMark - Research

**Researched:** 2026-12-08
**Domain:** House-subset markdown renderer (`scripts/lib/markdown.mjs`) - nested emphasis, reference links, HTML blocks under a strict no-raw-HTML policy
**Confidence:** HIGH - every claim below is grounded in the shipped renderer, the 23-file corpus, the test suites and the Phase 12/23 contracts read during this pass

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-01:** Extend the inline scanner's emphasis handling to a delimiter-run stack (CommonMark-style left/right-flanking rules) so `***x***` and `**a *b* c**` nest correctly. Existing simple cases (`**bold**`, `*italic*`) must produce identical output to today; fixtures pin both the new nested forms and the unchanged simple forms.
- **D-02:** Link reference definitions (`[ref]: url`) are collected at block level (a definition line is consumed, never rendered) into a per-render map; full `[text][ref]`, collapsed `[ref][]` and shortcut `[ref]` forms resolve against it (case-insensitive labels, whitespace-collapsed). Unresolved references stay literal text. Resolution is a token-level step before the rule map.
- **D-03:** Reference URLs pass the same link policy as inline links (repo-relative resolution, `javascript:` and other unsafe schemes rejected exactly as today). Optional definition titles are ignored (never emitted as attributes) to keep a zero-attribute-injection surface.
- **D-04:** Block-level HTML (a line beginning with an HTML block tag after up to 3 spaces) is grouped into an html-block token and rendered as **escaped literal text inside a `<pre class="md-html-block">`** preserving line breaks - zero raw HTML passthrough. Inline HTML remains literal text as today. A `<script>`/`<style>` block in any README renders inert text and cannot execute or restyle the drawer.
- **D-05:** The full gate proves no regression: the 23 README corpus renders deterministically (repeat renders byte-identical), fences stay opaque, the rule map still runs on tokens only, and every generated page is regenerated with `generate --check` green; `catalogue.json`/`components.json` byte-identical; no-JS raw-markdown hrefs unchanged. Any page byte change is confined to baked README fragments affected by genuinely new constructs.

### OpenCode's Discretion
- Exact delimiter-stack algorithm details and how many flanking rules to implement within D-01.
- Reference-label normalisation specifics beyond case-insensitivity/whitespace within D-02.
- The html-block tag list and exact `<pre>` markup/class within D-04.
- Fixture organisation: one expected-escaped-output fixture per construct plus adversarial cases.

### Deferred Ideas (OUT OF SCOPE)
- Full CommonMark (inline HTML passthrough, setext, indented code) stays out.
- Reference titles as attributes (rejected for injection-surface reasons).
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| REND-04 | Broader CommonMark coverage (nested emphasis, reference links, HTML blocks) beyond the house subset | Delimiter-stack design (§ Architecture Patterns 1), definition collection + token-level resolution (§ 2), html-block grouping and escaping (§ 3), all pinned by fixture and corpus tests (§ Test strategy) |

</phase_requirements>

## Summary

Phase 25 extends the single shipped renderer `scripts/lib/markdown.mjs` in three directions without weakening its two house invariants: **no raw HTML ever reaches the output** and **deterministic bytes**. Measured against the current tree (2026-12-08): nested emphasis is only partly correct today (`***x***` renders `<strong>*x</strong>*`, `**bold *italic***` renders `<strong>bold *italic</strong>*`, while `**a *b* c**` happens to render right); reference definitions render as literal paragraphs; and HTML-block-looking lines render as escaped paragraph text (already inert, but not recognised as blocks).

A full-corpus scan of the 23 committed markdown files (`README.md`, `references/INDEX.md`, 21 `*_ui/README.md`) found **zero** `***` runs, **zero** genuinely nested strong/em spans, **zero** `[label]: url` definition lines and **zero** lines starting with an HTML tag outside fences. Therefore the expected generated-artifact delta for this phase is **zero bytes** - the proof is `generate --check`, not the scan - and no byte-baseline refresh is expected. The scan is evidence for planning, not a substitute for the gate.

**Primary recommendation:** land all three constructs inside `markdown.mjs` as tokenizer-level features (delimiter stack in `scanInline`; definition map owned by `renderMarkdown` and threaded through `parseBlocks`; html-block block token serialized through `esc`), extend `markdown.test.mjs` with expected-escaped-output fixtures per construct plus adversarial cases, add corpus-level absorption invariants, and close with the full regenerate/gate task.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Nested emphasis | Inline scanner (pure lib) | Serializer | Delimiter runs are inline tokens; markup is produced only at serialization |
| Reference-definition collection | Block tokenizer (pure lib) | Inline scanner | Definitions are block-level lines consumed before any inline work; the map is per-render context |
| Reference-link resolution | Inline scanner (pure lib) | Link policy (`sanitizeHref`) | Resolution produces link tokens; the URL passes the existing policy before serialization |
| HTML-block grouping | Block tokenizer (pure lib) | Serializer (`esc`) | Grouping is a block rule; the only output path is escaped literal text |
| Rule map | Token pipeline (unchanged) | - | Rules keep seeing text/code tokens only, after resolution |
| Page regeneration | Stock-Node CLI (`scripts/catalog.mjs generate`) | Artifact map | No page is hand-edited; `--check` is the byte gate |
| Tests | `node:test` (zero deps) | - | Unit fixtures + corpus invariants + reader absorption |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Stock Node.js ESM | v26.13.1 on this machine, floor >= 18 | All modules and CLIs | Project constraint: zero npm deps; `.mjs` runs everywhere |
| `node:test` + `node:assert/strict` | built-in | Unit and corpus tests | Existing suite convention (445 tests at planning time, 443 pass, 2 expected skips) |
| `scripts/lib/markdown.mjs` | shipped | The renderer being extended | Single module owning block tokenizer, inline scanner, rule map, slugger, link policy |
| `scripts/lib/html.mjs` | shipped | The single escaping boundary | Every leaf/attribute passes `esc()`; html blocks must serialize through it |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `scripts/catalog.mjs` | shipped | `validate --strict`, `generate`, `generate --check` | Acceptance gate and artifact regeneration |
| `scripts/lib/reader.mjs` | shipped | Bakes rendered READMEs into 23 pages; runtime TOC/search | Absorption invariants (TOC from h2-h4, search walks text nodes) |
| `node --check <file>` | built-in | Syntax check of changed modules | Cheap pre-test gate |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Hand-rolled delimiter stack | Vendored CommonMark parser (`commonmark` npm) | Forbidden: zero deps, stock Node only, and the house subset (`_` never emphasis) would have to be reconfigured on top anyway |
| Delimiter stack | Regex post-pass over rendered HTML | Rejected in discussion log: cannot respect code spans/tokens and would violate "rules see tokens, never markup" |
| Token-level reference resolution | Pre-processing the raw text with replacements | Would corrupt code spans/fences and bypass the link policy; D-02 locks token-level resolution |
| Recognising HTML blocks | Raw passthrough / DOMPurify-style filtering | Forbidden (no raw HTML ever) and adds a dependency; escaped literal `<pre>` is inert by construction |

**Installation:** none - zero dependencies.

## Architecture Patterns

### Data flow (extended pipeline)

```
normalize(text) -> lines
  -> parseBlocks(lines, defs)          # consumes [label]: url into defs; groups html blocks;
                                      # eagerly parses blockquote children so ALL defs are known
  -> per block: serializeBlock(block, ctx)
       heading/paragraph/list/table -> renderInline(text, ctx)
          -> scanInline(text, ctx)    # code spans first; links (inline -> full/collapsed/shortcut ref);
                                      # '*' runs become delimiter tokens
          -> processEmphasis(tokens)  # delimiter stack -> strong/em containers
          -> applyInlineRules(tokens) # ordered rule map, text/code leaves only
          -> serializeInline(tokens)  # esc() at every leaf
       fence -> <pre><code>esc(...)</code></pre>
       html-block -> <pre class="md-html-block">esc(lines.join('\n'))</pre>
```

### Pattern 1: Delimiter-run stack for `*` (D-01)
**What:** Replace the current `**` `indexOf` / single-`*` `findEmClose` pairing with CommonMark-style delimiter processing.
**When to use:** Every `*` run in `scanInline`; `_` stays non-special (house rule, `CYBER_SYS // LIGHT_HUD` must stay literal).

Rules to implement:
- **Flanking** (per run, using the character before/after; start/end and `\n` count as whitespace):
  - left-flanking = next not whitespace AND (next not punctuation OR prev whitespace OR prev punctuation)
  - right-flanking = prev not whitespace AND (prev not punctuation OR next whitespace OR next punctuation)
  - for `*`: `canOpen = leftFlanking`, `canClose = rightFlanking`
- **Matching:** a closer pairs with the nearest preceding opener of the same char that canOpen, subject to the "rule of 3": skip when `(opener.canClose || closer.canOpen) && (opener.length + closer.length) % 3 === 0 && !(opener.length % 3 === 0 && closer.length % 3 === 0)`.
- **Use:** 2 delimiters from each side when both runs have >= 2 (strong), otherwise 1 (em). Remaining delimiters stay on the stack.
- **Tree building:** wrapping splices the token range between opener and closer into one `strong`/`em` token; delimiter tokens between become literal text children; adjacent text tokens are merged so rule scanning sees identical text boundaries as today.

**Expected pinned outputs:**
| Input | Today | After |
|-------|-------|-------|
| `***x***` | `<p><strong>*x</strong>*</p>` | `<p><em><strong>x</strong></em></p>` |
| `**a *b* c**` | `<p><strong>a <em>b</em> c</strong></p>` | identical (pinned) |
| `*a **b** c*` | `<p><em>a <strong>b</strong> c</em></p>` | identical (pinned) |
| `**bold *italic***` | `<p><strong>bold *italic</strong>*</p>` | `<p><strong>bold <em>italic</em></strong></p>` |
| `**bold**`, `*italic*`, `**unclosed`, `a * b`, multi-line `**A\nB**` | - | byte-identical to today (pinned) |

### Pattern 2: Reference definitions and resolution (D-02, D-03)
**What:** A per-render `Map` of normalized label -> raw destination; consumed definition lines never render.
**When to use:** Definitions at block start (outside fences); resolution whenever `[` is not an inline link.

Decisions:
- **Recognition:** `^ {0,3}\[label\]:\s*(<dest>|dest)(\s+title)?$` at a block boundary in `parseBlocks`. First definition wins (`Map` keeps the first). A definition line does **not** interrupt a running paragraph (CommonMark-consistent): `startsBlock` deliberately excludes it, so `[x]: y` mid-paragraph stays literal text.
- **Title handling:** a same-line title (`"..."`, `'...'`, `(...)`) is discarded; a title on the following line is consumed only when that line is exactly a complete quoted/parenthesised string. Never serialized.
- **Normalisation:** `label.trim().replace(/\s+/g, ' ').toLowerCase()` - case-insensitive, whitespace-collapsed; used identically for definitions and lookups.
- **Resolution order in `scanInline` at `[`:** inline `(dest)` wins -> full `[text][ref]` -> collapsed `[text][]` -> shortcut `[text]` only when the next char is neither `[` nor `(`. Unresolved stays literal text (whole construct), so `[SCALE 1:1]` and `input[type=range]` remain unchanged.
- **Link policy:** resolved destination goes through the existing `sanitizeHref(dest, ctx)`; `javascript:`/`data:` produce the label as text with no anchor and no scheme text, exactly like inline links.
- **Images:** the existing link-only image form (`md-img`, never `<img>`) shares the same resolver so `![alt][ref]` cannot degrade into `!` + shortcut link; alt stays escaped.
- **Where definitions can be collected:** top level and blockquotes (blockquotes are parsed eagerly into child blocks so every definition is known before any inline serialization). Limitation, documented in the plan: a definition inside a list item's text is not collected (the list model stores item text as inline text, not blocks).

### Pattern 3: HTML blocks rendered obviously literal (D-04)
**What:** Group block-level HTML lines into one `html-block` token; serialize as `<pre class="md-html-block">${esc(lines.join('\n'))}</pre>`.
**When to use:** A line with up to 3 spaces of indent starting an HTML block, outside fences.

Start conditions (pragmatic CommonMark subset; the tag list is discretion):
1. `<script`, `<pre`, `<style`, `<textarea` (case-insensitive) - ends at the matching closing tag line.
2. `<!--` - ends at a line containing `-->`.
3. `<?` - ends at `?>`.
4. `<!` + ASCII letter - ends at `>`.
5. `<![CDATA[` - ends at `]]>`.
6. `</?` + one of the standard block tag names (`div`, `table`, `details`, `summary`, `p`, `ul`, `ol`, `li`, `section`, `header`, `footer`, `nav`, `h1`-`h6`, `script`... full list in the plan) - ends at a blank line.
7. A complete open/close tag alone on the line - ends at a blank line.

Consequences to pin:
- `<script>alert(1)</script>` renders as escaped text inside the pre; output contains neither `<script` nor `</script>`.
- `<style>...</style>` cannot restyle the drawer (escaped, inside pre).
- Inline HTML mid-line (`a <span>b</span> c`) stays escaped paragraph text exactly as today.
- A fence containing `<div>` stays a code fence (fences are checked first and stay opaque).
- Inside a blockquote the html block serializes inside the quote; inside a list item text it stays inline literal (documented limitation).
- Rule map never runs on html-block content (no hex chip inside `<div>#ffee00</div>`), because it is not inline-tokenized.
- No new CSS: `.reader-body pre` already ships `overflow-x:auto`, border, padding and background, so `MARKDOWN_CSS` stays untouched and every artifact stays byte-identical.

### Anti-Patterns to Avoid
- Multiplying escaping paths: html-block text must go through `esc()` exactly once, at serialization.
- Building markup strings inside the scanner: the scanner emits tokens only.
- Treating `_` as a delimiter: house rule; corpus identifiers depend on it.
- Letting definitions render at all (not even an empty paragraph).
- Regex-replacing emphasis over raw markdown: code spans and fences must win first.
- Adding a second source of truth for the tag list in tests: the plan exports the list (or tests derive from behavior).

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| HTML escaping | A second escaper | `esc()` from `html.mjs` | Single boundary invariant (Phase 12 REND-01) |
| URL safety | A new scheme check | `sanitizeHref()` | One policy for inline and reference links (D-03) |
| Slugging | A new id scheme | `createSlugger()` | Heading ids feed the drawer TOC/deep links |
| Rule application | Inline special cases | `RULE_MAP` + `applyInlineRules` | Rules must see tokens, never markup (D-04 of Phase 12) |
| Artifact writing | Hand edits | `node scripts/catalog.mjs generate` | `--check` is the byte gate; orphan scan included |

## Common Pitfalls

### Pitfall 1: Forward references
**What goes wrong:** `[x][ref]` before `[ref]: url` renders literal because definitions were collected lazily.
**Why it happens:** blockquote content (and any deferred parse) collected after earlier blocks already serialized.
**How to avoid:** collect all definitions during the initial block parse (eager blockquote children) before any inline serialization; fixture pins definition-after-use.

### Pitfall 2: Emphasis regression on the corpus
**What goes wrong:** the delimiter rewrite changes one of the hundreds of existing `**bold**`/`*italic*` spans and every baked page goes stale.
**Why it happens:** flanking rules and the rule of 3 differ from the old greedy `indexOf` pairing on odd star runs.
**How to avoid:** keep the old simple cases as explicit expected-output fixtures; run `generate --check` immediately after the emphasis change; any corpus diff must be investigated, not re-pinned silently.

### Pitfall 3: Definition lines swallowed from paragraphs
**What goes wrong:** prose like `[note]: this is not a definition` mid-paragraph disappears.
**Why it happens:** recognising definitions as paragraph-interrupting blocks.
**How to avoid:** definitions are recognised only at block start; `startsBlock` excludes them; fixture pins mid-paragraph literal text.

### Pitfall 4: Raw HTML leak through the new block path
**What goes wrong:** `<script>` reaches the page because the html block bypassed `esc` or was emitted as `<pre><code>` with a raw slice.
**How to avoid:** the serializer has exactly one path: `esc(lines.join('\n'))`; tests assert the output has no `<script`/`<style` substrings and the corpus allowlist test keeps passing.

### Pitfall 5: Fences no longer opaque
**What goes wrong:** a `<div>` or `[ref]: url` inside a fence is grouped/collected.
**How to avoid:** fence handling stays first in `parseBlocks`; fixtures pin both cases inside fences.

### Pitfall 6: Rule map sees html-block content
**What goes wrong:** hex chips or status pills appear inside escaped HTML blocks.
**How to avoid:** html blocks are block tokens serialized directly; only text/code leaves go through the rule engine; fixture pins no `md-hex` inside the block.

### Pitfall 7: Non-determinism
**What goes wrong:** Map iteration or locale-dependent lowercasing changes bytes between runs.
**How to avoid:** lookups only (no map-order output); `toLowerCase()` on ASCII labels; the corpus determinism test renders each file twice, CRLF and BOM variants.

## Code Examples

### Current emphasis failure (measured on this tree)
```js
renderMarkdown('***x***')          // '<p><strong>*x</strong>*</p>'      (wrong)
renderMarkdown('**bold *italic***')// '<p><strong>bold *italic</strong>*</p>' (wrong)
renderMarkdown('**a *b* c**')      // '<p><strong>a <em>b</em> c</strong></p>' (already right - pin it)
```

### Current reference/definition behaviour (measured)
```js
renderMarkdown('[x][ref]\n\n[ref]: https://e.test/u')
// '<p>[x][ref]</p>\n<p>[ref]: https://e.test/u</p>'  - definition rendered, link unresolved
```

### Current HTML-block behaviour (measured - safe but not recognised)
```js
renderMarkdown('<script>alert(1)</script>') // '<p>&lt;script&gt;alert(1)&lt;/script&gt;</p>'
renderMarkdown('<div>hi</div>')             // '<p>&lt;div&gt;hi&lt;/div&gt;</p>'
```

### Link policy reuse (existing, shipped)
```js
sanitizeHref('javascript:alert(1)')        // null  -> label as text, no anchor
sanitizeHref('evil.html', { linkBase: '../' }) // '../evil.html' (no leading '/')
sanitizeHref('#original-prompt', { key: 'gundam_ui' }) // '#readme/gundam_ui/original-prompt'
```

## Test Strategy (REND-04)

| Layer | File | What it proves |
|-------|------|----------------|
| Unit fixtures | `scripts/lib/markdown.test.mjs` | Each construct's exact escaped output; simple emphasis byte-identical; adversarial escaping; unresolved refs literal; titles never emitted; unsafe ref schemes; fences opaque; no rule inside html blocks |
| Corpus invariants | `scripts/lib/markdown-corpus.test.mjs` | 23 READMEs render deterministically; allowlisted tags only; every heading id unique; rules never change textContent; repeat renders identical |
| Reader absorption | `scripts/lib/reader.test.mjs` | `MARKDOWN_CSS` unchanged/embedded; the search walker's skip selector does not exclude html blocks; TOC still derives from headings in a fragment containing all new constructs |
| Acceptance | plan task 2 of 25-02 | `node --test` green; `validate --strict`; `generate --check`; JSON envelopes byte-identical |

Baseline at planning time: **445 tests, 443 pass, 2 expected skips, 0 fail**; `validate --strict` 0/0; `generate --check` 26 artifacts up to date. Plans must not hardcode a count another phase can raise - gate on zero failures beyond the expected skips.

## Security Domain

Security enforcement is active for this phase (plan:pre security contribution present; ASVS L1, block on high).

### Applicable ASVS Categories
| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | static catalogue, no auth |
| V3 Session Management | no | no sessions |
| V4 Access Control | no | no privileged surface |
| V5 Input Validation | yes | markdown is untrusted input: escape at serialization (`esc`), scheme allowlist (`sanitizeHref`), no attribute emission from titles |
| V6 Cryptography | no | none |

### Known Threat Patterns for this stack
| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| HTML/script injection through markdown | Tampering / XSS | No raw passthrough; html blocks escaped into `<pre>`; corpus allowlist test |
| `javascript:`/`data:` URL injection via reference definitions | Tampering | Same `sanitizeHref` policy for reference and inline links |
| Attribute injection through reference titles | Spoofing | Titles discarded, never serialized |
| Escaping bypass via nested constructs | Tampering | Single serializer path; adversarial fixtures (`</script>`, quote-breaking labels) |
| DoS via pathological emphasis/definition input | Denial of Service | Bounded input (READMEs), linear scans, no recursion added beyond existing blockquote recursion |

## Sources

### Primary (HIGH confidence)
- `scripts/lib/markdown.mjs` (864 lines, read in full) - block tokenizer, inline scanner, rule engine, serializer
- `scripts/lib/markdown.test.mjs` (301 lines, read in full) - existing fixtures and generated per-rule collateral
- `scripts/lib/markdown-corpus.test.mjs` (110 lines, read in full) - corpus discovery and invariants
- `scripts/lib/html.mjs` - the single `esc()` boundary
- `.planning/milestones/v1.3-phases/12-markdown-renderer-rule-map/12-CONTEXT.md` + `12-VERIFICATION.md` - shipped renderer contract (D-01..D-10, 13/13 verified)
- `.planning/phases/23-reader-toc-in-readme-search/23-VERIFICATION.md` - reader TOC/search contract absorbing headings/text nodes
- `.planning/phases/25-broader-commonmark/25-CONTEXT.md` - D-01..D-05
- `.planning/ROADMAP.md` § Phase 25, `.planning/REQUIREMENTS.md` REND-04
- Corpus scan over the 23 committed markdown files (fence-aware): 0 `***`, 0 nested strong/em spans, 0 definition lines, 0 line-start HTML tags
- Measured baseline: `node --test` 445 tests; `generate --check` all 26 artifacts up to date; `validate --strict` 0 errors/0 warnings

### Secondary (MEDIUM confidence)
- CommonMark 0.31 emphasis algorithm (§6.2 delimiter stack, flanking, rule of 3) and HTML block types 1-7 - recalled from the spec shape, implemented pragmatically; exact tag list is discretion and is pinned by fixtures, not by claiming full spec compliance.

### Tertiary (LOW confidence)
- None - no unverified external claims are load-bearing for this phase.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | The 23-README corpus contains no construct that the new tokenization changes | Summary | A page diff appears; the acceptance task then reviews and re-pins the byte baseline instead of pretending green |

## Open Questions (RESOLVED)

1. **Should html-block recognition cover all seven CommonMark types?**
   - RESOLVED: implement types 1-7 with the documented end conditions, but compliance is fixture-defined, not claimed. The safety property (escaped, inert) holds for every line starting with `<` regardless of classification, because inline text is already escaped.
2. **Does adding `.md-html-block` require new CSS?**
   - RESOLVED: no. `.reader-body pre` already ships overflow, border, padding and background; `MARKDOWN_CSS` stays untouched so all generated pages remain byte-identical.
3. **Where do blockquote definitions belong?**
   - RESOLVED: blockquotes are parsed eagerly into child blocks during the initial block parse, so their definitions join the per-render map before any inline serialization (forward references work).
4. **Do reference forms extend to images?**
   - RESOLVED: yes, through the same resolver, keeping images as escaped-alt links only (never `<img>`); this prevents `![alt][ref]` from degrading into `!` plus a shortcut link.

## Environment Availability

Step 2.6: SKIPPED (no external dependencies identified - stock Node, no installs, no services).

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - zero-dependency constraint and shipped modules verified in the repo
- Architecture: HIGH - grounded in the shipped pipeline and Phase 12 contract
- Pitfalls: HIGH - derived from measured current behaviour and the no-raw-HTML invariant

**Research date:** 2026-12-08
**Valid until:** 30 days (stable local codebase)
