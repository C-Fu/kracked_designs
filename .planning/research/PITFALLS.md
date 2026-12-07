# Pitfalls Research

**Domain:** Adding a baked markdown reader, a hash-routed drawer and a rule map
to an existing deterministic generated static site (stock-Node generators,
23 committed HTML artifacts, byte gate, zero deps, GitHub Pages root deploy)
**Researched:** 2026-12-07
**Confidence:** HIGH for this-system pitfalls (traced to current renderer,
corpus and test code named below); MEDIUM for browser/assistive-tech behaviour
(MDN-level claims, marked where they matter)

> Scope note: v1.0–v1.2 architecture is **not** re-researched here. Every
> pitfall below is about *adding* v1.3's features to the shipped system:
> `renderCatalogue()` + inline `CLIENT_JS` hash router (`scripts/lib/render.mjs`),
> `renderVariantsPage()` (`scripts/lib/variants.mjs`), `renderComponentsHtml()`
> (`scripts/lib/components.mjs`), and the 25-artifact byte gate
> (`scripts/lib/artifacts.mjs`).
>
> Phase labels below are by workstream, not number — map them onto whatever
> numbers the roadmap assigns:
> **MD** = markdown renderer + rule map ·
> **ROUTE** = hash routing + drawer shell ·
> **A11Y** = focus/inert/scroll-lock/keyboard ·
> **BAKE** = embedding into the 23 pages, duplication and determinism ·
> **GATE** = cross-cutting verification inside whichever phase touches the file.

## Grounding: what the real corpus actually contains

Scanned all 22 committed READMEs (root + 21 themes, ≈233 KB total) on
2026-12-07. These facts drive the pitfalls below; re-check them if the corpus
changes.

| Construct | Reality in this corpus | Why it matters |
|---|---|---|
| Size | 7.4–16 KB per README; ≈233 KB total | Baked into 23 pages naively ≈ 8–10 MB of HTML |
| Tables | 693 table rows; 680 three-column, root README has 2-column tables; delimiter rows use both `|---|` and `| :--- |` | Alignment colons and 2/3-column shapes must both parse |
| Pipes in table text | **4 rows** contain bare `|` outside code: `blueprint_cad_ui` L55/L74 (`\|<-- 15 USER SEATS -->\|`) and `cyberpunk_ui` L54/L76 (`\|\|\|`, `\|`) | `line.split('|')` produces 5, 6 and 9 cells for 3-column rows |
| Pipes outside tables | `# HomeLAB.my \| Industrial Appliance V8.2` (H1), `setTab('executive'\|'sysadmin')`, `\|`/`:` glyph prose | A "line with a pipe = table" detector corrupts headings and prose |
| Fenced code | 4 fences, all in root `README.md` (repository tree, tooling, publishing); one fence body contains `#`-comment lines | Fence-blind heading/list parsing turns `# check the tree` into an `<h1>` |
| Lists | 256 items; nested `   *` items in `first_order_ui`; wrapped continuation lines; ordered `1.` lists | Flat per-line list parsing breaks nesting and continuation paragraphs |
| Blockquotes | 44 lines; `harry_potter_moodboard_ui` L9–10 is a multi-line quote with an empty `>` line | Single-line `>` handling loses the quote body |
| Bold spanning lines | Root `README.md` L3–6 opens `**` on one line and closes four lines later | Per-line inline parsing leaves a literal `**` |
| Intraword underscores | `CYBER_SYS // LIGHT_HUD`, `ISOLATION_PROTOCOL`, `ITEM_SPEC`, `#barcodeStream` appear outside code spans | Naive `_…_` emphasis italicises `SYS // LIGHT` |
| Inline code | 727 spans; code inside link text (`[\`appliance_ui\`](appliance_ui/)`) | Link text must be inline-parsed; code wins over emphasis |
| Bracket text that is not a link | `[SCALE 1:1]`, `input[type=range]`, `[ARCHITECTURAL FORMULATION 01]`, `[1]` (70 occurrences, 13 files) | Shortcut-reference-link support would silently link some of these |
| Raw HTML in text | `<header>` (cyberpunk_ui L68, cyberpunk_light_ui L69), `<button …>` (wipeout L111), autolink `<https://…>`, escaped `\<subject\>` | The "no passthrough" rule must escape, not strip; autolinks and `\` escapes are separate grammar |
| Hex tokens | 248 `#RRGGBB` tokens, **220 of them inside code spans** | A chip rule that skips code spans produces almost no chips |
| Existing entities | none (`&amp;` etc. never appear), but bare `&` is everywhere (`Design Language & System`) | Escape `&` first; never decode entities after escaping |
| Headings | `## Original Prompt` ×21, `## Files` ×21; `first_order_ui` has the *same heading text at two levels* | Heading ids collide across READMEs and need GitHub-style `-1` dedupe |
| Line endings | All READMEs LF today, no BOM, no tabs, no `</script>` | Nothing guarantees that on another checkout (`core.autocrlf`) |

---

## Critical Pitfalls

### Pitfall 1: README text reaches the page as live HTML (escaping hole)

**What goes wrong:**
The renderer builds HTML by string concatenation and forgets one path:
paragraph text, a table cell, a blockquote body, link text, alt text, or an
attribute value. A README line like
`<img src=x onerror=alert(1)>` or `[x](javascript:alert(1))` then executes on
every generated page that bakes it. Because READMEs are editable by anyone
who can add a mockup, a README edit becomes a site-wide script injection.

**Why it happens:**
Markdown is "mostly text", so it is tempting to only escape `<` in code spans
and trust prose. Attribute contexts (`href`, `title`, `alt`, `id`, `style`)
are forgotten separately from text contexts. Escaping is also applied in the
wrong order (`<` before `&` turns `&lt;` into `&amp;lt;` and displays
`&lt;`).

**How to avoid:**
- One `esc()` used for **every** text and attribute value, escaping `&` first,
  then `<`, `>`, `"`, `'` (the existing `esc()` in `scripts/lib/render.mjs:15`
  is exactly this and should be imported, not re-implemented).
- Escape at serialization time, per token type: text tokens, code-span
  contents, link text, link `href`, image `src`/`alt`. Never build a token
  from raw source and paste it.
- Treat "no raw HTML passthrough" as a security requirement, not a style
  choice: `<header>` in `cyberpunk_ui/README.md:68` must render as the visible
  text `<header>`, never as an element and never be dropped.
- Add injection tests for every context: `<script>`, `" onmouseover=`,
  `</script><script>`, `[x](javascript:alert(1))`, `![x" onerror="y](z)`.

**Warning signs:**
A helper named `renderInline()` that returns source substrings unchanged; a
test that only checks `<script>` in body text; any `+ '<' +` in the renderer.

**Phase to address:**
**MD** (renderer core), re-verified in **GATE**.

---

### Pitfall 2: "No raw HTML passthrough" implemented by stripping tags

**What goes wrong:**
The renderer strips `<...>` before rendering. README content silently loses
meaning: `The sticky <header>` becomes `The sticky`, `<button …> tag` becomes
`tag`, and the autolink `<https://…>` disappears entirely. The page is safe
but wrong, and the loss is invisible in review because the output is still
valid HTML.

**Why it happens:**
The requirement "no raw HTML passthrough" is easy to satisfy destructively,
and stripping feels simpler than escaping plus autolink/backslash handling.

**How to avoid:**
- Escape, never strip. The only `<…>` constructs the house subset recognises
  are the CommonMark autolink `<scheme:…>` and backslash escapes `\<` `\>`.
- Pin corpus cases in tests: `cyberpunk_ui` drawer contains the literal text
  `<header>`; root README `<https://c-fu.github.io/kracked_designs/>` is an
  anchor; `\<subject\>` renders `<subject>`.

**Warning signs:**
Diff of rendered output against the README source showing words missing.

**Phase to address:**
**MD**.

---

### Pitfall 3: The rule map runs as regex replacement over rendered HTML

**What goes wrong:**
The extensible rule map ("hex tokens → chips", "CMP ids → badges",
"`## Original Prompt` blockquote → prompt box") is implemented as
`html.replace(/#[0-9a-f]{6}/gi, chip)` on the final HTML string. It then
matches inside attributes the renderer itself emitted: `style="--c:#121315"`
on existing palette swatches, `id="CMP-01"`, `href="#..."`, code content,
even already-inserted chip markup. Output is corrupted, double-transformed
(not idempotent), and the chip rule becomes a CSS-injection surface
(`#fff;background:url(…)`).

**Why it happens:**
Post-processing HTML strings is the shortest path to "extensible rules", and
the corpus has 248 hex tokens so the rule visibly "works" on the happy path.

**How to avoid:**
- Apply rules to the **token stream before serialization** (text/inline-code
  tokens with a context flag), or to a narrow, generated AST node type.
  Never regex the serialized document.
- Give each rule an explicit scope: block type, token type, and whether it may
  fire inside `<code>` (for hex chips it must: 220/248 live in code spans) or
  never inside `<pre>`.
- Validate captured values before interpolating: hex
  `/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i`; CMP `/^CMP-\d{2,}$/`; page paths only
  when they came from the manifest, not from README text.
- Emit only classes from a fixed allowlist (`class="chip chip-color"`), and
  pass the colour as a validated custom property, not raw CSS text.
- Require rules to be idempotent (`apply(apply(x)) === apply(x)`) and test
  unknown/malformed rules are ignored, never throw.

**Warning signs:**
A rule function whose input and output are both `html`; chips appearing inside
`<style>` or `href`; the same token wrapped twice.

**Phase to address:**
**MD**.

---

### Pitfall 4: Router grammar collision (`#readme/<folder>` vs `#/<folder>/<page>` vs every other fragment)

**What goes wrong:**
`parseHash()` (`scripts/lib/render.mjs:389`) strips `#/` and treats the first
segment as a theme folder. `#readme/gundam_ui` parses as folder `readme` →
`null` → `route()` closes the viewer. If the drawer route is checked *after*
that, opening `#readme/…` first destroys viewer state (and `close()` pushes a
new history entry, see Pitfall 5). Symmetrically, arbitrary fragments the
page already uses (`#grid` from the hero nav) or that README content will
introduce (`#original-prompt`) hit the same `null` branch and can close
whatever is open.

**Why it happens:**
The v1.0 router was written when the only hash grammar was `#/<folder>/<page>`;
every non-matching hash was safely "nothing". A second grammar turns that
assumption into a collision.

**How to avoid:**
- Parse routes with an explicit ordered grammar and return a tagged result:
  `{kind:'readme', folder, anchor}` for `#readme/…` (check **first**),
  `{kind:'catalogue', folder, page}` for `#/…`, `{kind:'anchor', id}` for any
  other non-empty fragment, `{kind:'none'}` for empty.
- `route()` acts only on the matching kind; an unknown/anchor hash must never
  close an open surface.
- Reserve `readme` as a first segment forever (folders all end `_ui`, so this
  is cheap now but must be asserted/tested).
- Keep one pure `parseRoute(hash)` function, unit-tested against
  `#readme/gundam_ui`, `#readme/gundam_ui#original-prompt`, `#/gundam_ui/index.html`,
  `#grid`, `#`, `#readme/`, `#readme/%E0%A4%A` (malformed percent-encoding),
  and `#READMe/x` (case).

**Warning signs:**
Clicking `#grid` closes the drawer; opening a drawer hash closes the viewer;
`decodeURIComponent` throwing on a hand-typed hash.

**Phase to address:**
**ROUTE**.

---

### Pitfall 5: A second history writer makes Back reopen what you closed

**What goes wrong:**
`close()` currently pushes a new entry to clear the hash
(`scripts/lib/render.mjs:452`: `history.pushState(…, location.pathname + location.search)`)
and `route()` calls `close()` from inside a `popstate` handler. With a drawer
added, closing via Back triggers a push *during* popstate, which can bounce
Back straight back into the previous view. Two overlays (viewer + drawer) each
pushing on close produces a history stack where Back alternates between them.
Opening the drawer from the viewer's "Prompt" link and closing it with the
same `close()` path also clears `#/folder/page`, closing the viewer too.

**Why it happens:**
Push-on-open plus push-on-close is a simple pattern that looks symmetric; it
only misbehaves when Back is used or when two surfaces share the writer.

**How to avoid:**
- Define a small state machine first: at most one overlay entry is active;
  open pushes one entry, user close uses `history.back()` (guarded so the
  resulting popstate does not re-open), or replaceState when there is nothing
  to go back to.
- Separate `close({push})`: user-initiated close may push/back; `route()`-initiated
  close must never write history.
- On cold load with a valid hash, open with `replaceState` (the existing seed at
  `render.mjs:518` must not be duplicated or skipped).
- Never add a `hashchange` listener next to `popstate` (double-fire; the code
  comment at `render.mjs:505` records this decision).
- Test the full matrix: open drawer → Back; open drawer → close → Back;
  viewer open → open drawer → close → Back; deep link cold start → Back;
  Forward in each case.

**Warning signs:**
Back "does nothing" once, then jumps two views; the hash reappears after
close; the viewer and drawer both close on one Back.

**Phase to address:**
**ROUTE** (design), **GATE** (matrix tests).

---

### Pitfall 6: Two overlays share one Esc handler, one focus trap and one scroll lock

**What goes wrong:**
The viewer already listens on `document` for Escape and sets
`document.body.style.overflow = "hidden"` (`render.mjs:495–502`, `436`,
`447`). The drawer adds its own listener and its own lock. With both open:
one Esc closes both; closing the top one restores `overflow` while the other
is still open (background scrolls under the modal); two focus traps
(`focusin` handlers) fight and focus ping-pongs; the lower dialog's
`aria-modal` lies to screen readers.

**Why it happens:**
Each feature is implemented in isolation against "there is one overlay", an
assumption that stops being true this milestone.

**How to avoid:**
- One overlay manager: an ordered stack of open surfaces. Esc, focus trap and
  the scroll lock all consult only the top of the stack.
- Reference-count the scroll lock (or lock once while the stack is non-empty
  and restore the saved value exactly once).
- Prefer the `inert` attribute on page siblings over `aria-hidden`; never set
  `aria-hidden` on an ancestor of the currently focused element (Chrome
  blocks it and warns). Remove `inert` on close.
- If the drawer opens above the viewer, inert the viewer too, and restore its
  focus state on close; otherwise define them as mutually exclusive (opening
  one closes the other) and test that choice.
- One document-level keydown dispatcher with explicit priority
  (`Escape` → top surface; arrows/`f` → viewer only when it is top).

**Warning signs:**
One Esc closes two things; page scrolls behind an open drawer; Tab escapes to
the grid; focus jumps to the viewer close button when the drawer is open.

**Phase to address:**
**A11Y** + **ROUTE**.

---

### Pitfall 7: Everything baked into one DOM at once → duplicate ids, wrong anchors, eager assets

**What goes wrong:**
Baking all 22 READMEs into hidden `<section hidden>` blocks on a page creates
21 duplicate `id="original-prompt"`, 21 `id="files"` and 21 `id="cmp-01"` (and
`first_order_ui` alone already repeats one heading text at two levels). Then:
`document.getElementById('original-prompt')` picks the first README for every
deep link; `README.md#original-prompt` opens the wrong document; `<img>`
tags inside hidden READMEs download immediately (the two README images, plus
any future giant reference like the 11 MB `shoes_ui` assets); `Ctrl+F`
finds text that is not visible on open.

**Why it happens:**
"Hiding" with `hidden`/`display:none` is the obvious way to swap drawer
content, but hidden elements are still in the document: ids, images and
accessibility relationships all apply.

**How to avoid:**
- Keep exactly **one** README in the live DOM: bake each README as an inert
  `<template data-readme="<folder>">` and on open
  `drawer.replaceChildren(tpl.content.cloneNode(true))`. Template content has
  no document ids, no eager image loads, no a11y exposure, and avoids
  `innerHTML` entirely (preserving the project's no-innerHTML precedent from
  the components filter).
- Namespace every generated id with the folder (`readme-gundam_ui-original-prompt`)
  and rewrite same-README anchor hrefs to the namespaced ids, so even the one
  live copy cannot collide with page ids (`components.html` already uses
  `id="cyberpunk_ui"` for its sections).
- Do not bake ids at all for elements that do not need anchors (CMP badges can
  be `data-cmp` instead of `id`).
- Test: count templates vs clones; open every README in turn and assert the
  live drawer contains exactly one `id="readme-…-original-prompt"`.

**Warning signs:**
Network panel shows README images before any drawer is opened; `getElementById`
returns a heading from another theme; two elements with the same id in the
generated HTML (a simple duplicate-id check in tests catches it).

**Phase to address:**
**BAKE** (embedding shape) + **A11Y** (template inertness).

---

### Pitfall 8: Relative URLs baked once, then reused on 23 pages at different depths

**What goes wrong:**
A README's links and images are relative to the README's folder
(`references/harry-potter-moodboard.jpg`, `appliance_ui/`, `references/INDEX.md`,
`index.html`). The baked fragment is pasted into the root page (depth 0),
`components.html` (depth 0) and 21 `<folder>/variants.html` (depth 1). A link
baked as `references/INDEX.md` resolves correctly only from the root; on a
variants page it points at `<folder>/references/INDEX.md`. Images 404 and links
navigate to the wrong place on 21 of 23 pages.

**Why it happens:**
The README's own folder is the natural base, and it happens to equal the page
directory for a theme's variants page and the repo root for root README links,
so the bug is invisible in the two most-tested views.

**How to avoid:**
- Decide explicitly: either rewrite every relative URL at generation time with
  `path.posix.relative(dirname(pagePath), resolveFromReadmeFolder(target))`
  (23 variants of the same fragment), or keep canonical repo-relative URLs and
  bake a per-page `data-root` that the drawer JS prepends at open time.
- Never hard-code a leading `/` (project Pages lives under `/kracked_designs/`).
- Apply the same resolution to images, page paths, and in-README anchor links.
- Test one non-root README link and one image from a variants page and from
  the root page.

**Warning signs:**
Works from root, 404 from `gundam_ui/variants.html`; `href` starting with `/`.

**Phase to address:**
**BAKE** (decide the base strategy before baking).

---

### Pitfall 9: Link interception erodes the no-JS fallback or hijacks the wrong clicks

**What goes wrong:**
Interception is implemented by replacing `href` with `#`/`data-readme` (JS-off
users lose README access, and the link cannot be copied), by intercepting every
`<a>` (external links, `#grid`, `mailto:`, `references/INDEX.md` open the
drawer and fail), or by ignoring modifier clicks (`Ctrl`/`Cmd`/`Shift`/middle
click no longer open a new tab). Components.html alone has **214 README
links**; one wrong selector affects all of them.

**Why it happens:**
`e.preventDefault()` is easy to add globally, and the drawer path is the only
tested path.

**How to avoid:**
- Keep the real `href` (README.md, folder/README.md, README.md#anchor) exactly
  as today; enhance with `preventDefault()` only when the drawer successfully
  opens.
- Intercept only anchors whose resolved target is a **baked** README, plus
  the same-page anchor fragments inside a baked README; delegate from one
  container with `closest('a')`.
- Skip when `event.defaultPrevented`, `button !== 0`, or
  `metaKey/ctrlKey/shiftKey/altKey`; respect `target="_blank"` deliberately
  (decide and test: the viewer's Prompt link has `target="_blank"`).
- Skips must still navigate: `references/INDEX.md` is not a baked README.
- On any open failure, fall through to the native navigation (no dead click).
- Test with the script removed: every README link still resolves.

**Warning signs:**
JS-off page has dead README links; Ctrl-click opens the drawer instead of a tab;
clicking a theme folder link opens the wrong drawer.

**Phase to address:**
**ROUTE**.

---

### Pitfall 10: A line-based regex markdown parser breaks on the actual corpus

**What goes wrong:**
Implementing block parsing line-by-line with independent regexes fails on
constructs that are already committed:
- root `README.md` L3–6: `**` opens and closes on different lines → literal `**`
- root `README.md` fences: `# check the tree` inside a fence becomes a heading
- `first_order_ui`: nested list items and wrapped continuation lines flatten
- `harry_potter_moodboard_ui` L9–10: multi-line blockquote
- tables: a delimiter row is required; `# HomeLAB.my | Industrial Appliance V8.2`
  is a heading, not a table

**Why it happens:**
Line regexes pass on simple paragraphs and fail exactly at the long tail that
the house format (tables, quotes, nested lists, code) exercises constantly.

**How to avoid:**
- Parse in two passes: block structure first (fence-aware, list-aware,
  table-aware, quote-aware), then inline parsing over the *complete text of
  each block* (never per line).
- Order matters: fenced code → blockquote/list containers → table → heading
  → hr → paragraph.
- Table detection requires a header line **and** a matching delimiter row
  (`^\s*\|?\s*:?-{3,}` per cell); a lone pipe never starts a table.
- Keep an explicit supported-subset document and fail `validate` (not silently
  render) on an unclosed fence or a table with a malformed delimiter.
- Add corpus-level golden tests: for every committed README, assert no output
  contains `**`, an unclosed `<code>`, or a heading originating from inside a
  fence.

**Warning signs:**
Literal asterisks/backticks in the drawer; `<h1>` for `# comment` lines; list
items merging into one paragraph.

**Phase to address:**
**MD**.

---

### Pitfall 11: Emphasis and code-span precedence mangles intraword underscores

**What goes wrong:**
A naive `_([^_]+)_` turns `CYBER_SYS // LIGHT_HUD` into
`CYBER<em>SYS // LIGHT</em>HUD` and `ISOLATION_PROTOCOL` into fragments.
`**` inside code spans gets bolded; `` `code` `` inside `**bold**` breaks;
link text ``[`appliance_ui`](appliance_ui/)`` fails if link parsing runs before
code-span parsing. Escaped `\*` and `\<` are mishandled.

**Why it happens:**
Inline parsing is a precedence puzzle; testing on plain prose hides it.

**How to avoid:**
- Code spans first, then backslash escapes, then links/autolinks, then
  emphasis (or a proper precedence-climbing inline parser).
- Either implement CommonMark's `_` flanking rules (intraword `_` is not
  emphasis) or explicitly **do not support `_` emphasis** in the house subset
  (the corpus uses `**bold**` and `*italic*`); document the choice.
- Test the exact corpus strings above.

**Warning signs:**
`<em>` inside identifiers; `<strong>` inside `<code>`.

**Phase to address:**
**MD**.

---

### Pitfall 12: Heading slugs don't match GitHub → existing deep links silently break

**What goes wrong:**
The viewer's Prompt link is `folder/README.md#original-prompt`
(`render.mjs:419`) and the hero nav links `README.md#the-prompt-formula`. If
the drawer generates `id="original_prompt"`, `original-prompt-1` for the second
README, or drops `&` differently from GitHub (GitHub: lowercase, strip
punctuation, spaces→`-`; `Design Language & System` → `design-language--system`
with a double hyphen), these existing links open the drawer at the top or the
wrong heading. Within one README, duplicate heading text needs the `-1`
suffix (`first_order_ui` repeats a heading at two levels).

**Why it happens:**
Slugging looks trivial, so it is implemented ad hoc instead of matched to the
algorithm the links were authored against.

**How to avoid:**
- Implement GitHub's slugger exactly (lowercase, remove punctuation except
  `-`/space, spaces → `-`, dedupe with `-1`, `-2`) and unit-test
  `Design Language & System` → `design-language--system`, `Original Prompt` →
  `original-prompt`, duplicates → `-1`.
- Prefix ids per folder at serialization, and rewrite anchor hrefs from the
  unprefixed slug to the prefixed id.
- Deep-link test: `#readme/gundam_ui#original-prompt` cold-loads and scrolls
  to the heading, and `README.md#the-prompt-formula` from the hero opens the
  root README at that heading.

**Warning signs:**
Drawer opens at the top when the URL has an anchor; `#original-prompt-1` in
the DOM.

**Phase to address:**
**MD** (slugs) + **ROUTE** (anchor deep links).

---

### Pitfall 13: Determinism and test churn from large embedded fragments

**What goes wrong:**
- One README typo makes `generate --check` report **all 23** HTML artifacts
  stale at once, and the commit diff is tens of thousands of lines across 23 files.
- Platform-dependent inputs leak into the output: CRLF from a Windows checkout
  (`core.autocrlf`), `readdir` order, `localeCompare`, `Date`, absolute paths,
  `Map` insertion order. `generate --check` then passes locally and fails on
  another clone.
- Existing tests that encoded v1.1/v1.2 invariants break in ways that tempt a
  quick weakening: `variants.test.mjs:166` asserts variants pages have **no**
  `<script>`, and `components.test.mjs:534` asserts **exactly one** script.
  Whole-document string counts (e.g. `href="…/variants.html"`) can now match
  inside embedded README content.
- The `git hash-object` clean filter (`*.html text eol=lf`) already produces
  false byte differences on this machine (STATE.md); large generated fragments
  make that mistake easier to hit.

**Why it happens:**
The byte gate is strict by design, so any nondeterminism or broad test is
amplified by 23 copies of ~233 KB of source.

**How to avoid:**
- Thread a loaded README corpus through the artifact render closures (like
  `componentsIndex` today) instead of reading files inside `render(manifest)`.
  `checkArtifacts()` calls `artifact.render(manifest)`
  (`artifacts.mjs:114`); a corpus captured in the closure keeps render pure and
  avoids CWD-dependent reads.
- Normalize line endings in the loader (`text.replace(/\r\n/g, '\n')`) and/or add
  `*.md text eol=lf` to `.gitattributes`; sort folders with `readdir` + explicit
  sort; never use `localeCompare`; no timestamps.
- Memoize rendered READMEs per folder once per generate run (do not re-parse
  233 KB × 23).
- Update the old invariant tests **deliberately**: variants pages now contain
  exactly one inline reader script (assert no `src`, no `fetch`, no
  `innerHTML`), components.html exactly two (or one merged) with the same
  guarantees. Do not delete the assertions wholesale.
- Prefer structural assertions (`contains <table>`, heading count, no duplicate
  ids) over full-page snapshots; keep golden fixtures tiny (2–3 markdown
  snippets).
- Keep regression proof elsewhere: `catalogue.json` and `components.json`
  must stay byte-identical, and mockup HTML hashes must not change.

**Warning signs:**
`generate --check` green locally, red on another machine; test diffs dominated
by embedded README text; a "fix" that deletes an old invariant test.

**Phase to address:**
**BAKE** (loader/determinism) + **GATE** (test strategy).

---

## Moderate Pitfalls

### Pitfall 14: Two README parsers disagree (component index vs reader)

**What goes wrong:**
`parseReadmeComponents()` (`components.mjs`) already interprets README CMP
tables (keeping pipes in descriptions to the last pipe). The reader brings a
second, independent markdown parser. The same CMP table can be indexed one way
and displayed another (different cell splits, different bold handling), which
undermines the "components are honest data" promise.

**How to avoid:** Share the block/table scanner at least; where the reader must
differ (GFM-like cell truncation), document and test the 4 pipe-bearing rows
listed in the grounding table. Do not "fix" the index parser silently.

**Phase to address:** **MD**.

---

### Pitfall 15: Table cell splitting with bare pipes

**What goes wrong:** `line.split('|')` yields 5, 6 and 9 cells for 3-column rows
at `blueprint_cad_ui` L55/L74 and `cyberpunk_ui` L54/L76. GFM drops the extra
cells (losing text); a last-pipe-wins split keeps text but differs from GitHub.

**How to avoid:** Split on unescaped pipes outside code spans; choose explicitly
between GFM-exact truncation and merging extras into the last cell; pin the 4
rows in tests. Encouraging README authors to escape `\|` is a docs fix, not a
parser substitute.

**Phase to address:** **MD**.

---

### Pitfall 16: Setext heading vs horizontal rule

**What goes wrong:** A paragraph line followed by `---` is a setext `<h2>` in
CommonMark, not an `<hr>`. The corpus uses `---` heavily as a separator; none
currently sits directly under a paragraph line, but a future README will.
**How to avoid:** Decide explicitly (support or not), test both, and never let
`| :--- |` table delimiters reach the hr/setext rule.
**Phase to address:** **MD**.

---

### Pitfall 17: Unclosed fence swallows the rest of a README silently

**What goes wrong:** One missing closing fence renders everything after it as
code inside the drawer, with no error.
**How to avoid:** `validate` (which already checks house-format READMEs) should
report unbalanced fences per README as an error; the renderer should also be
tested with an unclosed-fence fixture.
**Phase to address:** **MD** + **GATE**.

---

### Pitfall 18: Embedding rendered HTML inside a `<script>` JSON payload

**What goes wrong:** If the baked fragment is carried as JSON (for runtime
`innerHTML`), a README containing `</script>` (none today) or `<` terminates the
script tag. The existing `baked()` fix (`render.mjs:102`) escapes only `<`.
**How to avoid:** Prefer `<template>` over script-carried HTML; if JSON is used,
escape `<` as `\u003c` (and test with `</script>`).
**Phase to address:** **BAKE**.

---

### Pitfall 19: Giant or missing images in the drawer

**What goes wrong:** `shoes_ui` is 11.1 MB and README image links are relative;
a future README could embed a huge image that the drawer loads full-size.
**How to avoid:** Resolve image paths per page (Pitfall 8); consider rendering
images as links (or `loading="lazy"`, `max-width:100%`) rather than eager `<img>`;
verify the 2 existing images resolve from a variants page.
**Phase to address:** **MD** + **BAKE**.

---

### Pitfall 20: Drawer hidden with transform/opacity and still tabbable

**What goes wrong:** A slide-in drawer left in the DOM with
`transform: translateX(100%)` keeps its links in the tab order and the a11y tree.
**How to avoid:** Closed state = `hidden`/`display:none` (or `inert`) plus
`aria-hidden` toggled only when not focused; open state moves focus into the
drawer (close button or `tabindex="-1"` heading) and restores it to the exact
trigger on close (components.html has 214 candidates).
**Phase to address:** **A11Y**.

---

### Pitfall 21: Scroll lock jumps the page and fails on iOS

**What goes wrong:** `body{overflow:hidden}` on iOS Safari does not stop
rubber-band scrolling; setting `position:fixed` without saving scrollY jumps to
top on lock and loses position on unlock; hiding the scrollbar shifts layout.
**How to avoid:** One lock helper that saves/restores scroll position (if using
fixed body), `overscroll-behavior: contain` on the drawer, `scrollbar-gutter:
stable` where supported, and a test at mobile width.
**Phase to address:** **A11Y**.

---

### Pitfall 22: Click-outside fires on drag-selection

**What goes wrong:** User starts selecting text inside the drawer and releases
over the overlay; the `click` lands on the overlay and closes the drawer.
**How to avoid:** Track `pointerdown` target: close only when both pointerdown
and click originate on the overlay; ignore when `getSelection()` is non-empty.
**Phase to address:** **A11Y**.

---

### Pitfall 23: Mobile sheet and long tables overflow

**What goes wrong:** README tables are wide (3 columns of long prose); a
full-width sheet on a phone clips them or forces the whole drawer to scroll
horizontally. `100vh` hides the close button behind the iOS URL bar.
**How to avoid:** Wrap each table in `overflow-x:auto`; `overflow-wrap:anywhere`
for long inline code; drawer `height:100dvh` with `env(safe-area-inset-*)`;
close button always visible (sticky header).
**Phase to address:** **A11Y**.

---

### Pitfall 24: Generate-time cost and page-weight multiplication

**What goes wrong:** Parsing 233 KB of markdown once per artifact (23×) and
embedding the full corpus in every page adds seconds to `generate` and ~8–10 MB
to the repo. `components.html` is already 202 KB.
**How to avoid:** Parse each README once per run (memoized), bake only the
reachable set per page (all on root/components; one on each variants page),
and measure `index.html`/`components.html` size before/after in the phase's
verification. Page weight is accepted by the milestone, but not unmeasured.
**Phase to address:** **BAKE**.

---

## Minor Pitfalls

| Pitfall | Detail | Prevention |
|---|---|---|
| Emoji/variation selectors | `⚠️`, arrows, box-drawing chars must pass through byte-stable | Never normalize/strip non-ASCII; test a fixture with `⚠️` |
| Trailing whitespace | None in the corpus today; trailing spaces are CommonMark hard breaks | Decide: strip or honour; test |
| Ordered-list start | `1.` lists in root README | Preserve `start` attribute or accept 1-based renumbering |
| Empty blockquote line | `>` alone continues a quote (harry potter L10) | Treat as quote continuation |
| Link titles | `[x](url "title")` not in corpus yet | Escape title attribute; test |
| Alt text | 2 images today | Escape `"`/`<`/`&` in alt |
| README H1 contains `\|` | `# HomeLAB.my \| Industrial Appliance V8.2` | Heading parser must not table-split |
| `References` folder links | `appliance_ui/references/...` in list items | Resolve per page (Pitfall 8) |

---

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|---|---|---|---|
| Runtime markdown parser in the drawer instead of baked HTML | One copy of the source, smaller pages | Contradicts the baked requirement; JS-off loses content; parser shipped 23× anyway | Never for this milestone |
| All READMEs in every page as hidden sections | Simplest generator | Duplicate ids, eager images, ~10 MB, every README edit stales all pages | Never |
| Rule map as regex on final HTML | Fast to write, "works" | Corruption, CSS injection, non-idempotent rules | Only if rules are text-node-scoped and validated |
| Reusing `close()` for the drawer | Less code | Clears the viewer's hash, pushes during popstate | Never without a `{push:false}` split |
| Embedding the README source and re-rendering client-side | Smaller baked payload | Client parser must mirror server parser; drift | Only if drawer is JS-only by design (it is) *and* size forces it — not now |
| Weakening the variants no-script test to make the suite green | Unblocks immediately | Loses the invariant that justified script-free variants | Never; replace with an equally strict reader-script contract |

---

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|---|---|---|
| Artifact registry (`artifacts.mjs`) | Reading README files inside `render(manifest)` | Load the corpus once in the CLI and capture it in the render closures (same shape as `componentsIndex`) |
| `generate --check` | Assuming only manifest edits stale artifacts | READMEs are now build inputs; document `generate` after any README edit |
| Existing tests | Deleting the variants "no script" test | Replace with "exactly one inline reader script; no src/fetch/innerHTML" |
| Existing tests | Whole-document counts that now match embedded content | Scope assertions to slices (`noscript`, drawer template) |
| `components.html` | Reusing `id="<folder>"` or unprefixed CMP ids in drawer content | Prefix generated ids (`readme-<folder>-…`) |
| Root viewer | `vcode.href = folder + "/README.md#original-prompt"` (`render.mjs:419`) | Intercept to the drawer and scroll to the prefixed `#original-prompt` id |
| Hero nav | `#grid` is both an anchor and a would-be route | Explicit route grammar; unknown fragments are left alone |
| file:// support | Using `fetch()` for README data | Bake it; inline scripts; `<template>`, no fetch |
| Windows checkout | Assuming LF READMEs | Normalize `\r\n` in the loader and/or `.gitattributes` |
| `git hash-object` | Comparing generated bytes with the clean filter applied (STATE.md) | Use `Get-FileHash`/`--no-filters` when verifying |

---

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|---|---|---|---|
| Re-parsing READMEs per artifact | `generate` takes seconds longer per page | Parse once per folder per run | Immediately at 23 pages |
| Full corpus in every page | 8–10 MB repo growth; slow page parse on mobile | Reachable-set baking | As soon as one page gets all 22 |
| Eager README images | Image requests on page load though drawer closed | `<template>` / lazy images | When a README embeds a large image |
| Rendering markdown at open time | Drawer jank on low-end phones | Baked HTML, clone only | Large READMEs |
| Re-running rule map on already-rendered HTML | Repeated work and double markup | Token-level, idempotent rules | As soon as 2 rules overlap |

---

## Security Mistakes

| Mistake | Risk | Prevention |
|---|---|---|
| Unescaped README text in HTML | Stored XSS on every generated page | Single `esc()` for text and attributes; injection tests per context |
| `javascript:`/`data:` link href accepted | Script execution from a README edit | Scheme allowlist (relative, `http:`, `https:`, `mailto:`); reject after trimming/decoding |
| Hex token injected into `style` unfiltered | CSS injection (`#fff;background:url(…)`) | Strict hex regex; fixed classes; validated custom property |
| Heading text used as an `id` | Attribute injection / broken anchors | Restrict slugs to `[a-z0-9-]`, prefix with folder |
| Raw HTML passthrough | Full XSS | Escape everything; autolink/backslash only |
| Baked HTML in `<script>` JSON | `</script>` breakout | Escape `<` as `\u003c` |
| `target="_blank"` without `rel="noopener"` | Reverse tabnabbing | Add `rel="noopener"` to generated links |
| Duplicate ids across baked READMEs | Anchor/`getElementById` confusion (not XSS, but integrity) | One README in DOM; prefixed ids |

---

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---|---|---|
| Back reopens the drawer | Feels broken; user fights history | One entry per view; user close uses Back; test matrix |
| Esc closes drawer + viewer | Loses preview context | Top-of-stack priority |
| Focus dumped on `<body>` after close | Keyboard users restart from the top | Restore to the exact trigger link |
| Anchor deep link opens at top | Core "one click to its prompt" promise fails | Scroll to heading after the drawer content is visible |
| Drawer links navigate away from the catalogue | Loses browsing state | Intercept only baked READMEs; leave the rest normal (documented) |
| Tables clipped on mobile | README unreadable | Per-table `overflow-x:auto` |
| No visible close on mobile sheet | Trap | Sticky header with close button; overlay + Esc still work |
| JS-off dead README links | Regression from today | Keep real hrefs |
| Background scrolls behind drawer | Disorientation | Correct scroll lock |

---

## "Looks Done But Isn't" Checklist

- [ ] **Esc:** closes only the top surface; with both open, one press does not close two.
- [ ] **Back:** after closing a drawer, Back does not reopen it; deep link cold start → Back returns to grid.
- [ ] **Route grammar:** `#grid` still scrolls to the grid, `#/folder/page` still previews, `#readme/<folder>` opens the drawer, `#readme/<folder>#anchor` scrolls to the heading.
- [ ] **Fallback:** with JavaScript disabled, every README link still navigates to the README file.
- [ ] **Modifier clicks:** Ctrl/Cmd/middle click on a README link still opens a new tab.
- [ ] **All 214 components.html README links** open the correct theme's drawer.
- [ ] **Escaping:** a README line with `<header>` shows the text; `<script>alert(1)</script>` in a fixture is inert.
- [ ] **No stripping:** rendered text still contains every word of the README (compare textContent to a naive strip of markdown).
- [ ] **Emphasis:** root README L3–6 is one `<strong>`; `CYBER_SYS // LIGHT_HUD` contains no `<em>`.
- [ ] **Fences:** `# check the tree` inside root README's tooling block is not a heading.
- [ ] **Tables:** the 4 pipe-bearing rows render all their text; delimiter colons supported; `| HomeLAB.my | …` heading is not a table.
- [ ] **Brackets:** `[SCALE 1:1]` and `input[type=range]` are not links.
- [ ] **Ids:** no duplicate id in any generated page; only one README clone lives in the DOM at a time.
- [ ] **Assets:** README images resolve from both root and a variants page; no README image request before the drawer opens.
- [ ] **Determinism:** `generate` twice is byte-identical; `generate --check` passes; after editing one README it reports stale (and the suite still passes after regenerate).
- [ ] **Frozen things:** `catalogue.json`, `components.json` and every mockup HTML byte-identical.
- [ ] **Latitude:** `file://` open of index.html and a variants page works (no fetch, no CORS).
- [ ] **A11y:** Tab cycles inside the drawer; Shift+Tab wraps; focus returns to the trigger; `inert` removed on close; page scroll restored.
- [ ] **Responsive:** 320 px wide, 200% zoom, long table scrolls inside the drawer, close button reachable.

---

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---|---|---|
| XSS escaping hole | HIGH | Re-render all 23 pages after the fix; add injection tests; grep generated HTML for unescaped `<script`; regenerate |
| Rule map corrupting HTML | MEDIUM | Move rules to token level; re-render; diff; add idempotence test |
| Router collision / history bounce | MEDIUM | Extract pure `parseRoute`; rewrite route/reconcile; replay Back/Forward matrix |
| Duplicate ids from multi-README DOM | MEDIUM | Switch to `<template>` + single clone; prefix ids; re-render |
| Relative URLs wrong on variants pages | LOW–MEDIUM | Fix base strategy; re-render; click-through from a variants page |
| Parser gaps on corpus | MEDIUM | Add corpus regression test first (fail), then fix parser construct by construct |
| Determinism failure across machines | MEDIUM | Normalize line endings, sort inputs, remove clocks/locale; reproduce with a CRLF fixture |
| Old invariant test weakening | LOW | Restore strict assertion in the new form (inline script contract) before merging |

---

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---|---|---|
| 1 Escaping hole | MD | Injection fixtures per context; generated HTML has no raw `<script` from README text |
| 2 Strip-not-escape | MD | `<header>` text present; autolink works; `\<subject\>` renders |
| 3 Rule map over HTML | MD | Idempotence test; chips only in drawer text/code, never in attributes |
| 4 Router collision | ROUTE | `parseRoute` unit table incl. `#grid`, malformed `%`, nested anchor |
| 5 History bounce | ROUTE + GATE | Back/Forward matrix test |
| 6 Overlay stack | A11Y | Both-open scenario: one Esc closes one surface; scroll lock restored once |
| 7 Duplicate ids / eager assets | BAKE + A11Y | Duplicate-id scan; template count vs clone count; no image requests before open |
| 8 Relative URLs | BAKE | Click every drawer link/image from root and a variants page |
| 9 Interception overreach | ROUTE | JS-off link test; Ctrl-click; non-README link still navigates |
| 10 Line-based parser | MD | Corpus golden test over all 22 READMEs |
| 11 Emphasis precedence | MD | Exact corpus strings (`CYBER_SYS // LIGHT_HUD`, multi-line bold) |
| 12 Slug mismatch | MD + ROUTE | `#original-prompt` and `#the-prompt-formula` deep links |
| 13 Determinism/churn | BAKE + GATE | Generate twice; CRLF fixture; check old invariants updated not deleted |
| 14 Two parsers disagree | MD | Same CMP table rendered and indexed consistently |
| 15 Table pipes | MD | 4 known rows pinned |
| 16 Setext vs hr | MD | Fixture both ways |
| 17 Unclosed fence | MD + GATE | `validate` errors on unbalanced fence |
| 18 `</script>` embedding | BAKE | Fixture with `</script>` |
| 19 Giant images | MD + BAKE | Image resolves; no eager load |
| 20 Hidden but tabbable | A11Y | Tab from closed state never enters drawer |
| 21 Scroll lock | A11Y | Mobile width; scroll position preserved |
| 22 Drag-select close | A11Y | Pointer-down inside, release outside → stays open |
| 23 Mobile tables | A11Y | 320 px; table scrolls inside drawer |
| 24 Generate cost / weight | BAKE | Measure before/after sizes and generate time |

---

## Sources

- Local code (read 2026-12-07): `scripts/lib/render.mjs` (router `parseHash` 389, `close` 445–454, routing 504–520, escaping 15–22), `scripts/lib/variants.mjs`, `scripts/lib/components.mjs` (`parseReadmeComponents`), `scripts/lib/artifacts.mjs` (`checkArtifacts` byte compare 101–122), `scripts/catalog.mjs` (generate pipeline 190–216)
- Local tests encoding old invariants: `scripts/lib/variants.test.mjs:166` (no script/iframe/handlers on variants pages), `scripts/lib/components.test.mjs:534` (exactly one script on components.html), `scripts/lib/render.test.mjs:86` (embedded JSON cannot close the script tag)
- Corpus scan of all 22 committed READMEs (this session): 693 table rows, 4 rows with bare pipes, 727 inline-code spans, 44 blockquote lines, 4 fences (root only), 256 list items incl. nested, multi-line bold at root L3–6, intraword underscores, 248 hex tokens (220 in code spans), 21 duplicate `## Original Prompt`, no entities/BOM/tabs/`</script>`, LF endings
- CommonMark specification (block/inline precedence, setext headings, autolinks, backslash escapes): https://spec.commonmark.org/ — HIGH
- GitHub Flavored Markdown spec (tables, pipe splitting, extra-cell handling): https://github.github.com/gfm/ — HIGH
- MDN — `inert` (baseline, 2023): https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/inert — MEDIUM
- MDN — `<template>` (inert content, not in the document): https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/template — HIGH
- MDN — History API (`pushState`/`popstate`/`replaceState`): https://developer.mozilla.org/en-US/docs/Web/API/History_API/Working_with_the_History_API — HIGH
- MDN — `overscroll-behavior`: https://developer.mozilla.org/en-US/docs/Web/CSS/overscroll-behavior — MEDIUM
- OWASP XSS Prevention Cheat Sheet (context-specific escaping, URL schemes): https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html — HIGH
- Project history: `.planning/PROJECT.md` Key Decisions (frozen hash router, S6 back-hash deviation, artifact byte gate, `.planning` visibility), `.planning/STATE.md` Tooling notes (PowerShell quoting, `git hash-object` clean filter)

---

*Pitfalls research for: v1.3 Reader (baked markdown drawer on a deterministic generated site)*
*Researched: 2026-12-07*
