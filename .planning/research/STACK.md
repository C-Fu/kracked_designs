# Stack Research

**Domain:** Static generated-catalogue site (kracked_designs v1.3 Reader) — delta on the shipped v1.0–v1.2 stack
**Researched:** 2026-12-07
**Confidence:** HIGH for zero-dependency/platform facts and corpus measurements; MEDIUM for client-history edge cases and page-weight inflation estimates

> **Scope.** This is a *delta* document. The existing stack is shipped and is **not
> re-researched here**: vanilla HTML/CSS/JS generated pages, zero npm dependencies,
> stock Node.js generator scripts (`scripts/lib/*.mjs` pure render/build modules +
> `scripts/catalog.mjs` CLI), one artifact map in `scripts/lib/artifacts.mjs` driving
> `generate`/`generate --check` (25 artifacts), GitHub Pages branch deploy with no
> build step and no CI. Root `index.html` already ships one inline vanilla client
> script (search/filters/viewer + hash router `#/<folder>/<page>`), `components.html`
> ships one guarded inline filter script, and `variants.html` pages are script-free.
> Everything below is only what the v1.3 Reader features add: a baked-at-generation
> markdown renderer, a token rule map, the drawer/overlay, and `#readme/...` routing.

## TL;DR — the prescriptive answer

| New capability | Stack addition | New npm deps |
|---|---|---|
| Markdown-subset renderer (house README subset, no raw HTML) | **Hand-rolled line-based block tokenizer + recursive inline scanner** in a new pure `scripts/lib/markdown.mjs`. No markdown parser exists in Node's standard library, so there is nothing to reuse. | **None** |
| Extensible token rule map (prompt box, hex chips, CMP ids, statuses, page paths) | **One ordered array of plain rule objects** in `markdown.mjs`, applied in a single left-to-right pass over text segments; per-rule opt-in for code spans; class names checked against `READER_CSS` by a test | **None** |
| Baked HTML into all 23 generated pages | **`<template data-readme="<key>">` fragments + `cloneNode(true)`**. README text is loaded once by the CLI (like the component corpus) and threaded through `expectedArtifacts(manifest, componentsIndex, readmes)` closures into the existing pure renderers. No `innerHTML`, no client-side renderer. | **None** |
| Right-side drawer with overlay, focus trap, Esc, click-outside, mobile sheet | **Native `<dialog>` + `showModal()` + `::backdrop`.** The platform supplies the modal top layer, background inertness, focus containment, Esc dismissal and initial focus. No focus-trap library, no polyfill. | **None** |
| Hash-routed popout reusing the router pattern | **Extend the existing hash grammar** to `#readme/<key>[/<section>]`, `popstate` only, `pushState` on open, guarded `history.back()` (or `replaceState`) on dismiss. One router per page. | **None** |
| Tests | `node:test` + `node:assert/strict`, golden fixtures, `new Function(script)` for inline-script parse checks | **None** |

**No external library, framework or tool is needed for any v1.3 feature, at any
version.** The only genuinely new technologies are browser platform APIs that are
Baseline widely available (`<dialog>`, `<template>`, History API) plus roughly
300 lines of hand-written Node ESM. There is no package to install and no build
step to add.

## Recommended Stack

### Core Technologies (inherited, unchanged)

| Technology | Version | Purpose | Why (unchanged) |
|---|---|---|---|
| GitHub Pages, branch deploy `master` / `(root)` + `.nojekyll` | n/a (GitHub-hosted) | Static hosting | v1.3 adds **no new artifact path**: the drawer is chrome inside the 23 existing HTML pages, and `catalogue.json` / `components.json` keep their bytes. The 25-artifact map and orphan scan keep their shape. |
| Stock Node.js ESM (`.mjs`), built-ins only | ≥18 floor; **v26.13.1 verified on this machine 2026-12-07** | All generation | No new built-in is required. Verified locally: `module.builtinModules` contains **no** module matching `/mark|md/i` — there is no stdlib markdown parser to reach for. |
| Vanilla HTML/CSS/JS, inline per page, no framework | HTML Living Standard | All 23 pages | The drawer is one `<dialog>`, one template store and ~60 lines of classic-script glue. A framework would add a toolchain the project has explicitly ruled out. |

### Supporting technologies new to v1.3

| Technology / API | Baseline | Used for | Notes |
|---|---|---|---|
| **Hand-rolled markdown pipeline** (plain JS, no library) | n/a | README → HTML fragment at generation time | The house subset is small and closed; a general parser plus configuration plus sanitisation would be more code to own than the subset itself. See §1. |
| **`<template>` + `HTMLTemplateElement.content` + `cloneNode(true)`** | Universal | Transport of baked README fragments | Inert until cloned: no ids, links or focusables enter the live document; no `innerHTML`; works from `file://` and Pages. |
| **`<dialog>` + `HTMLDialogElement.showModal()` + `::backdrop`** | **Baseline widely available** (MDN, verified 2026-12-07) | Drawer element, overlay, modality | `showModal()` puts the dialog in the top layer and makes everything else inert; Esc is native; first focusable element (or `autofocus`) receives focus. No activation requirement (unlike Fullscreen). |
| **History API** (`pushState`, `replaceState`, `popstate`, `history.state`) | Widely available | Deep-linkable drawer state | Extends the existing `#/` router; `popstate` remains the only listener (the v1.0 double-fire reason is unchanged). |
| **`node:path` `posix.join` / `posix.relative` / `normalize`** | Node ≥18 | Rewriting README-relative hrefs per page | Never use `path` (Windows separators) for URLs. A variants page at `gundam_ui/` and the root page at `` need different prefixes for the same README link. |
| **`node:fs/promises` `readFile`** | Node ≥18 | Loading the README corpus once in the CLI | Mirrors `loadComponentCorpus` (`components.mjs:442-464`). Render modules stay pure; only the CLI touches disk. |
| **`node:test` + `node:assert/strict`** | Node ≥18 | Unit tests for renderer, rule map, drawer markup and routes | Zero deps. `new Function(scriptText)` parses an inline script without executing it — the existing no-DOM test idiom. |

### Development Tools (unchanged)

| Tool | Purpose | Notes |
|---|---|---|
| `node scripts/catalog.mjs generate` / `generate --check` | Write/check all 25 artifacts | v1.3 changes the *contents* of the 23 HTML artifacts only; the two JSON artifacts must stay byte-identical as the regression proof. |
| `node scripts/catalog.mjs validate --strict` | Source checks | Unchanged. Optional follow-up: validate that every page-level `data-readme-section` resolves to a heading in its README. |
| `node --test scripts/lib/` | Test suite | New `markdown.test.mjs`, `reader.test.mjs`; modified render/variants/components/artifacts suites. Several assertions invert deliberately (variants script-free). |
| `node --check scripts/lib/*.mjs` / `new Function(inlineScript)` | Syntax checks | No dependencies. |

## Installation

```powershell
# Nothing to install. Zero npm dependencies before and after v1.3.
node scripts/catalog.mjs generate            # rewrites the 23 HTML pages (25 artifacts total)
node scripts/catalog.mjs generate --check    # drift gate (README edits now stale three artifacts)
node scripts/catalog.mjs validate --strict   # unchanged gate
node --test scripts/lib/                     # unit suite
```

## Feature-by-feature design

### 1. Markdown-subset renderer — hand-rolled, line-based blocks + scanned inline

**Decision: write the subset parser by hand in `scripts/lib/markdown.mjs`. Do not
vendor a markdown library, do not call one over the network, and do not try to do
blocks with regex replacement passes.**

Why this and not the alternatives:

| Option | Verdict |
|---|---|
| Node standard library | **Does not exist.** Verified on v26.13.1: no built-in module matches `/mark|md/i`. |
| Regex-only `replace()` pipeline | **Reject as the block parser.** Fenced code must make every other rule inert; tables need a one-line delimiter lookahead; lists need grouping and nesting; `---` is only an hr after table detection. Sequential replaces also reprocess previously generated HTML unless placeholders are smuggled through, and placeholders collide with real text. |
| Vendor a tiny library (e.g. snarkdown/marked source, MIT) | **Reject.** It is *possible* with zero npm install, but a general parser emits raw HTML by default (must be neutered), does not do GFM tables without plugins, and adds foreign code + licence + upgrade ownership for a subset we can own in ~300 lines. |
| Official markdown spec suite (CommonMark) | **Reject.** Overkill: the house subset deliberately excludes setext headings, indented code, reference links, raw HTML and images. |
| Hand-rolled block tokenizer + inline scanner | **Recommended.** Line-based state machine for blocks (precedence is explicit and testable), recursive scanner for inline (code spans first, then emphasis/links), rule map for tokens. Deterministic by construction, no ReDoS surface, no raw-HTML path. |

**Recommended shape:**

```js
// scripts/lib/markdown.mjs  (leaf: imports only ./html.mjs)
export function renderMarkdown(text, { key, pageDir = '', rules = RULE_MAP } = {}) {
  const lines = String(text)
    .replace(/^\uFEFF/, '')      // BOM
    .replace(/\r\n?/g, '\n')     // CRLF/CR: checkout line endings must never change bytes
    .split('\n');
  const blocks = parseBlocks(lines); // fences first, then table lookahead, lists, quotes, headings, hr, paragraphs
  let section = null;
  return blocks.map((block) => {
    if (block.type === 'heading') section = slugify(block.plainText);
    return renderBlock(block, { key, pageDir, section, rules });
  }).join('\n');
}
```

Block precedence per line: **fence → heading → table (current line + delimiter lookahead)
→ blockquote → list → hr → paragraph**. Fenced content is collected verbatim and never
inline-parsed. A table cell splitter must track backtick spans and `\|` escapes (the
existing component parser already documents that real descriptions contain literal
pipes, `components.mjs:31-38`).

Inline order: **code span → link/autolink → strong `**` → emphasis `*` → backslash
escape → plain run**. Plain runs are escaped *first*, then passed to the rule map;
rules never see another rule's output.

**Supported subset (the closed house set):**

| Construct | Support | Notes |
|---|---|---|
| ATX headings `#`–`####` | Yes | `<h1>`–`<h4>`, prefixed unique `id` + `data-md-anchor="<github-slug>"` |
| Paragraphs | Yes | Soft-wrapped lines joined with spaces |
| Tables | Yes | Alignment from the delimiter row (the corpus uses `:---`); code-span-aware cell split |
| Blockquotes | Yes | Consecutive `>` lines; prompt box via block rule |
| Fenced code (backticks) | Yes | Opaque; escaped; info string ignored |
| Inline code | Yes | Escaped; token rules opt-in per rule |
| Bold / italic | Yes for `**` / `*`; `_` stays literal | 503 `**` tokens, 0 inside code, 0 underscore-emphasis candidates in the corpus; `_` would mangle `gundam_ui` / `snake_case` |
| Inline links `[label](href)` | Yes | Label inline-rendered (may contain code); href scheme-allowlisted |
| Autolinks `<https://…>` | Yes (http/https/mailto only) | Root README has one |
| Ordered / unordered lists | Yes | Nested by indent (corpus only has 2–3-space nesting), `<ol start>` |
| Horizontal rule | Yes | `---` always an hr (no setext support) |
| Backslash escapes | Yes | `\*`, `\|`, `\<`, … |
| Images `![alt](src)` | **Link only** | Render `<a class="md-img" href="…">alt</a>`; never `<img>` (references are 100 MB+ and must not load in the drawer) |
| Raw HTML | **No passthrough** | Every source `<`, `>`, `&`, `"`, `'` is escaped; the only tags are the renderer's |
| Setext headings, indented code, reference links, footnotes, task lists, math | No | Literal text |

**Corpus evidence** (measured 2026-12-07 over the exact 23-file drawer corpus:
root `README.md` + `references/INDEX.md` + the 21 live theme READMEs; 235,806 bytes):

| Construct | Occurrences | Consequence |
|---|---|---|
| Table rows | 701 | Table parser is mandatory, not optional |
| Inline code spans | central (966 lines contain one across all non-planning md) | Code-span handling is the core of the inline scanner |
| `**bold**` | 503, **0 inside code** | Emphasis can safely ignore code spans |
| Blockquote lines | 44 | Prompt box rule has 21 `## Original Prompt` targets |
| Unordered / ordered / nested list items | 231 / 29 / 37 | One nesting level in practice; recursive parser handles N |
| Horizontal rules | 147 | Trivial but frequent |
| Headings | h1 23, h2 154, h3 57, h4 8 | Slug/dedup logic needed |
| Raw tag-looking text outside code | 11 | Escaped as text (some are intentionally unclosed, e.g. `<button …>`); never parsed |
| Images | 2 | Link-only decision affects exactly 2 lines |

**One escaping boundary.** `esc()` (moved to a new leaf `scripts/lib/html.mjs`,
re-exported from `render.mjs` so existing imports are untouched) escapes `&` first,
then `<`, `>`, `"`, `'`. Every text node, code span, code block, table cell and
attribute goes through it. No entity decoding, no raw HTML passthrough.

**Heading anchors.** GitHub-compatible slug (lowercase ASCII, strip punctuation,
spaces → `-`, suffix duplicates `-1`, `-2`). The two existing page-level fragments
(`README.md#the-prompt-formula`, `folder/README.md#original-prompt`) must resolve;
`generate` should fail if a page-level fragment has no matching heading rather than
shipping a dead drawer link.

**Link rewriting (per page, because the same README is baked into three page types):**

```js
// README lives at <readmeDir>/README.md, page at <pageDir>/...
// repo-relative target:
const abs = path.posix.normalize(path.posix.join(readmeDir, href));
// page-relative href:
const rel = path.posix.relative(pageDir || '.', abs);
// same-document fragment:
'#original-prompt' -> '#readme/<key>/original-prompt'
// schemes:
http:, https:, mailto: keep; javascript:, data:, vbscript: render as inert text
```

`pageDir` is `''` for root/components pages and `'gundam_ui'` for that theme's variants page,
so the same `references/x.jpg` becomes `gundam_ui/references/x.jpg` or `references/x.jpg`
respectively.

### 2. Token rule map — one ordered array, single pass, per-rule code opt-in

**Decision: an ordered array of plain objects exported from `markdown.mjs`; insertion
order is precedence; a single left-to-right scan applies it to text segments and never
to fenced code. Code spans are opt-in per rule.**

```js
export const RULE_MAP = [
  { id: 'prompt', kind: 'block', className: 'md-prompt',
    applies: (block, ctx) => block.type === 'blockquote' && ctx.section === 'original-prompt' },

  { id: 'hex', kind: 'inline', className: 'md-hex', contexts: ['text', 'code'],
    pattern: /#[0-9a-fA-F]{6}\b/,
    render: (m, esc) =>
      `<span class="md-hex" style="--c:${esc(m[0])}"><span class="md-hex-dot" aria-hidden="true"></span>${esc(m[0])}</span>` },

  { id: 'cmp', kind: 'inline', className: 'md-cmp', contexts: ['text', 'code'],
    pattern: /\bCMP-\d{2}\b/, render: (m, esc) => `<span class="md-cmp">${esc(m[0])}</span>` },

  { id: 'status', kind: 'inline', className: 'md-status', contexts: ['text'],
    pattern: /\b(?:matched|readme-only|html-only|ambiguous)\b/,
    applies: (ctx) => ctx.tableHeader === 'Status' },
    // fixture-only today: the corpus has 0 status tokens

  { id: 'page', kind: 'inline', className: 'md-page', contexts: ['code'],
    pattern: /^[\w.-]+(?:\/[\w.-]+)+$/,
    render: (m, esc) => `<code class="md-page">${esc(m[0])}</code>` },
];
```

**Scanner contract (what makes extension safe):**

1. **Leftmost match wins; ties go to rule order.** No rule ever sees another rule's output.
2. **Patterns never match the empty string** and are re-instantiated per segment (no shared `lastIndex`, no `g`-flag state bug).
3. **`render` receives `esc` and must echo text through it.** A test renders hostile input through every rule and asserts no raw source tag survives.
4. **`textContent` is preserved:** a rule may add elements/classes/`aria-hidden` decoration, but stripping tags from its output must equal the matched source text. This keeps copy-paste honest.
5. **Block rules run after block parsing** and receive `{ section, tableHeader, columnIndex }`.
6. **Every `className` must appear in `READER_CSS`** (test-enforced), and ids/classes are unique.
7. Extending = one rule entry + one CSS rule + one fixture test.

**The code-span question is settled by corpus evidence, not taste.** A rules-only-outside-code
design would make the requested features nearly no-ops:

| Token | Total | Inside code spans | In tables | In tables *and* code |
|---|---|---|---|---|
| `#RRGGBB` hex | 342 | **266 (78%)** | 216 | **196** |
| `CMP-NN` | 196 | **196 (100%)** | 188 | **188** |
| `**bold**` | 503 | 0 | — | — |

CMP ids appear **only** inside backticks; hex values are mostly backticked. Therefore
token rules get `contexts: ['text', 'code']` opt-in, while structural markdown (emphasis,
links) stays outside code. Fenced code blocks remain completely opaque.

**Proposed rule set for v1.3:** `prompt` (block), `hex`, `cmp`, `page`, `status`
(hook + fixture only until a surface produces status tokens), plus a `link` rewrite
rule handled by the link scanner. No syntax-highlighting rule: fenced code renders
plain `<pre><code>`.

### 3. Injecting baked fragments into 23 pages through the pure render modules

**Decision: render markdown at generation time; bake the resulting HTML into inert
`<template>` elements; clone on open. Thread the README corpus through the artifact
map exactly like `componentsIndex`.** No new artifact, no new CLI command, no fetch.

```
catalog.mjs generate
  loadManifest
  loadComponentCorpus -> buildComponentIndex -> components.json (unchanged bytes)
  loadReadmeCorpus(root, manifest)                <- 23 files, 235,806 B, once
  expectedArtifacts(manifest, componentsIndex, readmes)
    index.html          <- renderCatalogue(m, readmes)
    catalogue.json      <- unchanged
    components.json     <- unchanged
    components.html     <- renderComponentsHtml(index, readmes)
    <folder>/variants.html ×21 <- renderVariantsPage(m, entry, readmes)
  write-all | --check byte-compare-all (artifacts.mjs:101-122 unchanged)
```

**Corpus loader.** New pure-ish `scripts/lib/readme-corpus.mjs`:
`readmeSources(manifest)` returns the ordered `{ key, path, title }` table (single
source of truth for keys, paths, titles and template order), and
`loadReadmeCorpus(rootDir, manifest)` reads each file once, normalises CRLF/BOM,
and returns `{ <key>: text | null }`. Recommended keys: `root` → `README.md`,
`references` → `references/INDEX.md`, `<folder>` → `<folder>/README.md` for every
non-seed theme. Missing files yield `null` (the trigger simply falls through to its
real href) rather than crashing `generate`; `validate --strict` already gates missing
READMEs. Alternative: reuse `loadComponentCorpus(...).readmeTexts` and only read the
root README extra — efficient, but couples the drawer's hash allowlist to the
component index's read set; a dedicated loader is the explicit contract.

**Why templates, not JSON + `innerHTML`:** templates are inert (no duplicate ids,
no focusable links, no eager media in the live DOM), need no `</script>` escaping,
and never hand README-derived HTML to `innerHTML`. The rendered fragment is already
covered byte-for-byte by `--check`.

**Trigger markup (real href preserved for no-JS and modified clicks):**

```html
<a href="gundam_ui/README.md#original-prompt"
   data-readme="gundam_ui" data-readme-section="original-prompt">Prompt</a>
```

Only anchors carrying `data-readme` are intercepted; links *inside* rendered markdown
stay ordinary anchors. If a template is absent, the handler does not `preventDefault`,
so the raw README opens exactly as today.

**Page matrix (23 HTML pages, 25 artifacts total):**

| Page class | Count | Renderer | Templates per page | Script composition |
|---|---|---|---|---|
| Root `index.html` | 1 | `renderCatalogue` | `root` + `references` + 21 themes (23) | one `<script>`: `READER_CORE_JS` + `CLIENT_JS` |
| `<folder>/variants.html` | 21 | `renderVariantsPage` | 1 (its theme) | one `<script>`: `READER_CORE_JS` + `README_ROUTE_JS` |
| `components.html` | 1 | `renderComponentsHtml` | 21 themes | one `<script>`: `READER_CORE_JS` + `README_ROUTE_JS` + `COMPONENTS_FILTER_JS` |

**Script composition.** Export static JS constants from `reader.mjs` and concatenate
them into exactly one classic inline `<script>` per page (`inlineScript(...parts)`).
No README text is ever interpolated into JS; the client reads keys from DOM data
attributes and templates. Therefore the inline script has no injection vector and
`new Function(script)` is a sufficient parse check.

**Determinism.** Explicit arrays, never object iteration, for template order; ASCII-only
slugs; `path.posix` for all hrefs; CRLF/BOM normalised; no timestamps or absolute paths.
README edits now intentionally stale three artifacts (root page, components page, that
theme's variants page) and `generate --check` names all of them.

**Page weight (accepted).** 235,806 B of markdown; rendered HTML inflates roughly
1.5–2.2× (tags + entity escaping). Estimated additions: root ~350–510 KB on top of its
current 96,721 B; components ~330–490 KB on top of 201,793 B; each variants page
~8–16 KB on top of 5,083 B. All far inside the Pages 1 GB site limit. Measure at the
gate; the escape hatch is a per-theme drawer artifact in a later milestone, never a
runtime `fetch`.

### 4. Drawer + overlay — native `<dialog>`, not a hand-rolled focus trap

**Decision: `<dialog>` + `showModal()` + `::backdrop`. Do not hand-roll a focus trap,
do not add `inert` manually, and do not add a polyfill.**

| Approach | Focus trap | Background inert | Esc | Overlay | Code | Verdict |
|---|---|---|---|---|---|---|
| **`<dialog>` + `showModal()`** | **Platform** (modal dialogs keep focus inside) | **Platform** (MDN: everything except the dialog and descendants becomes inert) | **Platform** (modal dialogs close on Esc; multiple dialogs close last-first) | **Platform** `::backdrop` in the top layer | ~15 lines markup + CSS | **Recommended** |
| `<div role="dialog" aria-modal="true">` (the existing viewer idiom) | Hand-rolled Tab/Shift+Tab cycling + sentinels | Hand-rolled `inert` on every sibling | Hand-rolled keydown | Hand-rolled backdrop div + z-index | 80+ lines and many edge cases | Only for consistency with the frozen viewer, not for the new drawer |
| `<div popover>` | None | None | Native light dismiss | Native | Small | Reject: popovers are non-modal and do not trap focus |

Facts verified against MDN on 2026-12-07: `<dialog>` and `showModal()` are **Baseline
widely available**; `showModal()` displays in the top layer with a `::backdrop`
pseudo-element and makes the rest of the document inert; the initial focus goes to
the first nested focusable element or the element with `autofocus`; Esc closes a modal
dialog and fires `cancel` then `close`; `@starting-style` + `transition-behavior:
allow-discrete` is the supported way to animate entry/exit. No user activation is
required, so a cold deep link can open the drawer.

**Shape:**

```html
<dialog id="reader" class="reader" aria-labelledby="reader-title">
  <div class="reader-panel">
    <header class="reader-bar">
      <h2 id="reader-title">README</h2>
      <a id="reader-raw" href="#" target="_blank" rel="noopener">Open raw ↗</a>
      <button id="reader-close" type="button" autofocus aria-label="Close README">✕</button>
    </header>
    <div class="reader-body" id="reader-body"></div>
  </div>
</dialog>
```

```css
.reader{position:fixed;inset:0 0 0 auto;margin:0;width:min(560px,100%);max-width:100%;
  height:100dvh;max-height:100dvh;padding:0;border:0;background:var(--panel);color:var(--text)}
.reader::backdrop{background:rgba(6,8,10,.66)} /* hard-code: ::backdrop inheritance is historically quirky */
.reader-panel{display:flex;flex-direction:column;height:100%}
.reader-body{overflow:auto;overscroll-behavior:contain;padding:16px 20px 48px}
@media (max-width:640px){.reader{width:100%}}
@media (prefers-reduced-motion:no-preference){
  .reader{transform:translateX(100%);transition:transform .2s ease,overlay .2s allow-discrete,display .2s allow-discrete}
  .reader:open{transform:none}
  @starting-style{.reader:open{transform:translateX(100%)}}
}
```

- **Click-outside:** give the dialog `padding:0` and one inner `.reader-panel` that fills
  it; then a click on the backdrop targets the dialog itself (`e.target === dlg`) while
  every click inside targets a descendant. Do not rely on the newer `closedby="any"`
  attribute (support is not assumed).
- **Focus:** `autofocus` on the close button; no Tab handler. On close, add a two-line
  `lastFocus.focus()` fallback if you want to guarantee restoration in every browser
  (initial focus behaviour is documented by MDN; restoration is spec behaviour but not
  stated on the fetched page).
- **Scroll lock:** toggle `html.kd-reader-open{overflow:hidden}` rather than touching
  `body.style.overflow` (the viewer already owns that inline style; clearing it on
  drawer close would unlock the page under an open viewer).
- **No `hidden` toggling:** use `dialog.open`/`showModal()`/`close()`; never a
  `display:flex` element with the `hidden` attribute (the v1.2 `.row[hidden]` lesson).
- **Open at a section:** after cloning, find `[data-md-anchor="<section>"]` and
  `scrollIntoView({block:'start'})` inside `.reader-body`.

### 5. Hash routing — extend the existing grammar, one router per page

**Decision: canonical route `#readme/<key>[/<section>]`; `popstate` remains the only
listener; the root router becomes a discriminated union; non-root pages get a minimal
readme-only router.**

| Hash | Owner | Result |
|---|---|---|
| `#readme/gundam_ui` | readme | Drawer opens `gundam_ui/README.md` |
| `#readme/gundam_ui/original-prompt` | readme | Drawer opens, scrolls to that heading |
| `#readme/root/the-prompt-formula` | readme | Root README at that section |
| `#/gundam_ui/index.html` | viewer | Existing iframe viewer |
| `#grid` / `#gundam_ui` | neither | Native anchor scrolling; both routers return `null` and leave it alone |

Why no ambiguity: `FOLDER_RE` (`validate.mjs:19`) requires every theme folder to end
in `_ui`, so no folder can literally be `readme`. `#grid` and components section
anchors never start with `readme/`. `parseHash` may strip an optional leading `/`, so
`#/readme/<key>` is tolerated but never generated.

**History contract (the part that makes Back feel right):**

```js
// open
if (!dlg.open) dlg.showModal();
if (push) history.pushState({ kdReader: true }, '', '#readme/' + key + (section ? '/' + section : ''));

// any dismissal (Close, Esc's native close event, backdrop click)
dlg.addEventListener('close', () => {
  if (suppressHistory) { suppressHistory = false; return; }   // route-driven close
  if (history.state && history.state.kdReader) history.back(); // we pushed it: unwind
  else history.replaceState(null, '', location.pathname + location.search); // cold deep link
});

// route-driven close (popstate)
function closeFromRoute() {
  if (!dlg.open) return;          // idempotent; also prevents a stuck suppress flag
  suppressHistory = true;
  dlg.close();
}
```

- `pushState` on open gives a shareable URL and a Back entry.
- The guarded `history.back()` avoids creating a forward entry that reopens the drawer,
  and never leaves the site on a cold deep link (state check). If the team prefers the
  simpler v1.2-style semantics, `replaceState(base)` on every close is acceptable but
  Back will not return to the pre-drawer view.
- **Coexistence with the viewer:** keep the viewer open under the drawer (the dialog is
  top-layer). Opening the drawer from the viewer's Prompt link pushes one entry; closing
  with Back returns to the viewer hash with the iframe still loaded and focused.
  If instead the plan chooses mutual exclusion, the root route must call
  `closeViewer({push:false})` before opening the drawer.
- **Required refactor:** the current viewer `close()` conflates DOM teardown with
  `history.pushState` (`render.mjs:445-454`). Split it into `closeViewer({push,
  restoreFocus})`; the user-facing Close keeps today's behaviour (and the accepted S6
  back-hash quirk), while route-driven closes pass `push:false`.
- **Allowlist, not selector:** parse the key, then look it up in the baked `READMES`
  map. Never build an id/selector from the hash and never path-join it. Unknown keys →
  `null` → drawer closes.
- Seed the initial entry with `replaceState` on every page that uses pushState.
- No `hashchange` listener: `popstate` fires for hash navigation and pushState, and
  listening to both double-fires in Chrome (the existing comment in `CLIENT_JS`).

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|---|---|---|
| Hand-rolled markdown subset | Vendored `marked`/`snarkdown` source | Only if the subset grows toward CommonMark (footnotes, reference links, nested blockquotes) and a licence review is acceptable. Not now. |
| Generation-time render + `<template>` | Baked JSON of markdown + browser renderer, or `innerHTML` of baked HTML | Never for this project: two renderers, `--check` no longer covers what users see, and `innerHTML` reopens injection/escaping hazards. |
| `<dialog>` + `showModal()` | `<div role="dialog">` + hand-rolled trap + `inert` | If visual parity with the frozen viewer matters more than platform correctness. The trap is then mandatory, not optional. |
| `<dialog>` | Popover API (`popover`) | Only if you want non-modal light dismiss without focus trapping — not this drawer. |
| Per-page inline templates | One shared `readmes.js` artifact loaded by all pages | If page weight ever dominates: a shared classic script caching all READMEs would cut duplication, but it breaks "each page self-contained under `file://`" and needs `innerHTML` to consume strings. Later milestone at best. |
| Folder keys (`gundam_ui`, `root`, `references`) | Repo-relative path keys (`gundam_ui/README.md`) | If the corpus grows to arbitrary `.md` files; paths generalise but make section grammar ambiguous because paths contain `/`. |
| `#readme/<key>/<section>` | `#readme/<key>?at=<section>` | Either is fine; slash form matches the existing `#/<folder>/<page>` grammar. Pick one and never mix. |
| Guarded `history.back()` on dismiss | `replaceState(base)` on every dismiss | If simpler history semantics are preferred and losing the pre-drawer entry is acceptable. |
| One composed script per page | Two `<script>` elements | If composing constants ever becomes unreadable; no correctness difference. |

## What NOT to Use

| Avoid | Why | Use Instead |
|---|---|---|
| `marked`, `markdown-it`, `micromark`, `remark`, `commonmark` (npm or CDN) | Adds a dependency/toolchain the project forbids, emits raw HTML by default, and needs plugins just for tables | The hand-rolled subset |
| `DOMPurify` / `sanitize-html` | Unnecessary: the renderer never emits source HTML, so there is nothing to sanitise at runtime | Escape at generation time (`esc`) |
| `jsdom` / `happy-dom` for tests | Heavy dependency to assert strings that are already plain strings | `node:test` + `new Function(script)` |
| Client-side markdown renderer | Duplicate logic, uncovered by `--check`, needs `innerHTML` | Baked templates |
| `innerHTML` for README content | Re-parses markup, can resurrect attributes, bypasses the template inertness story | `template.content.cloneNode(true)` + `replaceChildren` |
| `dialog-polyfill`, `focus-trap`, `a11y-dialog`, `body-scroll-lock` | All reinvent platform behaviour that `<dialog>` provides | Native `<dialog>` |
| `closedby="any"` as the only outside-click handler | Newer attribute, support not assumed | `e.target === dialog` check |
| Manual `inert` on the page + a div drawer | Reimplements what `showModal()` already does (MDN: rest of document becomes inert) | `showModal()` |
| A second `hashchange` listener / a second router | Double-fires with the existing `popstate` router in Chrome; open/close races | One router per page, `popstate` only |
| Intercepting every anchor | README-internal links must navigate normally (relative to their folder) | Intercept only `a[data-readme]`, with modifier-click passthrough |
| `hidden` on the drawer | Author `display:flex` beats the UA `[hidden]` rule (v1.2 lesson) | `dialog.open` / `showModal()` / `close()` |
| Bundler (Vite/esbuild/Rollup), Tailwind for catalogue chrome, Web Components/shadow DOM | Unchanged project constraints; adds a build step for a few hundred lines | Inline strings + native modules |
| Syntax highlighting (`highlight.js`, Prism) | Extra weight for fenced code that is rare (8 fence lines) | Plain `<pre><code>` |
| Network markdown rendering (GitHub API) at generation | Breaks offline determinism and zero-dependency generation | Local parser |
| `<img>` for README images | References are 100 MB+; the drawer must not load them | Link-only (`alt` text as anchor) |

## Stack Patterns by Variant

**If the README corpus grows beyond the current 23 files:**
- Switch from folder keys to repo-relative path keys and keep the section as a query (`?at=`), because paths contain `/`.
- Because `<key>/<section>` becomes ambiguous when the key itself has slashes.

**If page weight becomes a problem on the root page:**
- Split the template store into per-theme drawer artifacts (a new artifact class), not a runtime fetch.
- Because the no-server/no-fetch/no-`file://`-break constraint is the point of the architecture; weight is the accepted trade.

**If hex/CMP chips are judged too noisy inside code spans:**
- Keep `contexts: ['text']` for those rules and accept that CMP styling matches 0 of 196 tokens today.
- Because that is the honest cost of the choice; do not silently claim the feature works.

**If `<dialog>` is ever rejected for visual-parity reasons:**
- Reuse the viewer's `[open]` div pattern **and** hand-roll the trap (Tab/Shift+Tab cycling, `inert` on siblings, Esc, backdrop, scroll lock, focus restore) with tests.
- Because the platform only gives those behaviours for free through `showModal()`.

**If a future README needs a construct outside the subset:**
- Add a block or inline rule to the map with a fixture test; never add raw HTML passthrough.
- Because the rule map is the extension point, and passthrough would end the escaping guarantee.

## Version Compatibility

| Component | Compatible with | Notes |
|---|---|---|
| Node ≥18 (floor) / v26.13.1 (this machine) | all new scripts | No new built-in module is used; `.mjs` ESM unchanged. |
| `<dialog>` / `showModal()` | Baseline widely available (MDN, 2026-12-07) | No polyfill. Works from `file://`. |
| `::backdrop` | Widely available | Hard-code colours; historical custom-property inheritance quirks. |
| `@starting-style` + `allow-discrete` | Modern browsers only | Optional animation; drawer still opens/closes without it. |
| `closedby` attribute | Not assumed | Do click-outside in JS. |
| `inert` attribute | Not used directly | `showModal()` applies inertness implicitly (MDN). |
| `100dvh` | Modern | Provide `height:100vh` before it for older mobile browsers. |
| `<template>` | Universal | No issue. |
| `Element.replaceChildren` | Broadly available | One-line fallback: `textContent = ''` + `appendChild`. |
| GitHub Pages branch deploy | Unchanged | Same 25 artifact paths; only the 23 HTML files' bytes change. `.nojekyll` still serves them as-is. |
| Frozen mockup HTML + Tailwind 3 Play CDN | Untouched | v1.3 edits no mockup. |

## Open Decisions (for requirements/roadmap, not stack blockers)

| Question | Recommendation | Why |
|---|---|---|
| Is `references/INDEX.md` in the drawer corpus? | **Yes** (key `references`) | The root hero links it; "every markdown link" includes it. Architecture research that bakes only theme READMEs + root leaves one markdown link unhandled. |
| Is the root `README.md` in the corpus? | **Yes** (key `root`) | Root hero links it twice, including a fragment. |
| Key spelling | `root`, `references`, `<folder>` | Readable URLs, no slashes in keys, matches `#readme/<folder>`. |
| Section syntax | `#readme/<key>/<section>` | Matches existing `#/<folder>/<page>` grammar. |
| Drawer vs viewer on the root page | **Keep viewer open underneath; dismiss with guarded `history.back()`** | Preserves preview context and keeps the URL truthful; `replaceState` is the simpler fallback if accepted. |
| Rule contexts for hex/CMP | **Include code spans** | 100% of CMP and 78% of hex tokens are backticked; text-only makes them no-ops. |
| Status rule | Ship the hook + fixture only | 0 status tokens in the corpus today. |
| Images | Link-only | 2 occurrences; references are too heavy to load. |
| Focus restoration | Rely on dialog semantics; add a `lastFocus` fallback if UAT shows otherwise | MDN documents initial focus, not restoration. |

## Sources

- **MDN `<dialog>`** — modal semantics, `showModal()` inertness, `::backdrop`, Esc/`cancel`/`close`, `autofocus`, animation via `@starting-style`, `closedby`: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog — **HIGH** (fetched 2026-12-07)
- **MDN `showModal()`** — top layer, rest of document inert, `InvalidStateError`, no activation requirement: https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/showModal — **HIGH**
- **MDN `close()`** — `close` event fires after closing; `requestClose()` is cancelable: https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/close — **HIGH**
- **Local Node check** (v26.13.1, 2026-12-07): `module.builtinModules.filter(m => /mark|md/i.test(m))` → `[]` — **HIGH**
- **Corpus measurement** (2026-12-07): 23-file drawer corpus = `README.md` + `references/INDEX.md` + 21 live theme READMEs = **235,806 bytes**; table rows 701; blockquote lines 44; ul/ol/nested 231/29/37; hr 147; hex 342 (266 in code, 216 in tables, 196 both); CMP 196 (196 in code, 188 in tables); bold 503 (0 in code); images 2; links 25; raw tag-looking text outside code 11; status tokens 0; `## Original Prompt` 21. Scripted over `git ls-files "*.md"` minus `.planning/` and the seed README. — **HIGH** (measured), counts are corpus-specific
- **Existing generated sizes** (2026-12-07): `index.html` 96,721 B; `components.html` 201,793 B; `gundam_ui/variants.html` 5,083 B; `catalogue.json` 30,936 B; `components.json` 119,627 B. Rendered-README inflation estimate 1.5–2.2× is an **estimate** to be measured at the gate. — **HIGH** (sizes), **LOW** (inflation)
- `scripts/lib/render.mjs` — `esc` (:15-22), card README link (:64), viewer Prompt link (:419), `CLIENT_JS` (:275-521), `parseHash` (:389-397), `open` (:406-443), `close` pushState conflation (:445-454), `route` (:507-520) — **HIGH** (read)
- `scripts/lib/variants.mjs` / `components.mjs` / `artifacts.mjs` / `catalog.mjs` — existing renderers, `loadComponentCorpus` (:442-464), one-script filter (:767-769), `expectedArtifacts` (:49-63), byte gate (:101-122), CLI composition (:190-216) — **HIGH** (read)
- `.planning/PROJECT.md` (v1.3 goal/features/constraints) and `.planning/STATE.md` (gate, accumulated decisions) — **HIGH**
- House README format in practice: root `README.md` and `gundam_ui/README.md` (tables, prompt blockquote, inline code, CMP ids) — **HIGH**

---

*Stack research for: kracked_designs v1.3 Reader (delta on the shipped zero-dependency static stack)*
*Researched: 2026-12-07*
