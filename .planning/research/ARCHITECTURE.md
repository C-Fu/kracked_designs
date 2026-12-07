# Architecture Research

**Domain:** Static generated-catalogue pipeline — integrating v1.3 Reader (baked markdown fragments, a shared right-sidebar drawer, `#readme/<folder>` routing and an extensible token rule map) into the shipped v1.2 architecture (kracked_designs v1.3)
**Researched:** 2026-12-07
**Confidence:** HIGH for existing-pipeline facts and integration seams (read directly from `scripts/`); MEDIUM for client-script composition details and page-weight estimates (markup inflation is estimated from raw README bytes — measure at the gate)

> Scope: **integration of the four v1.3 changes only.** The v1.0–v1.2 architecture (pure render modules in `scripts/lib/*.mjs`, thin CLI, stock Node, baked-JSON client in root `index.html`, `#/<folder>/<page>` hash routing, script-free `variants.html`, one guarded filter script on `components.html`, one artifact map byte-checked by `generate --check`, committed artifacts served as-is by GitHub Pages branch deploy) is taken as given and not re-researched. This document answers: where the markdown renderer lives, how baked fragments are keyed/injected, how one drawer implementation serves three page renderers, how `#readme/<folder>` coexists with the existing grammars, how the rule map extends, and the build order.

## TL;DR — the decisive choices

| Question | Answer |
|----------|--------|
| Where does the markdown renderer live? | **New leaf module `scripts/lib/markdown.mjs`** exporting `renderMarkdown(text, opts)` plus the ordered `RULE_MAP`. It imports nothing from `render.mjs`/`reader.mjs`. `esc` moves to a new leaf `scripts/lib/html.mjs`; `render.mjs` re-exports it (`export { esc } from './html.mjs'`) so every existing import site is untouched. Module graph stays acyclic: `html ← markdown ← reader ← render ← variants/components`. |
| How are baked fragments keyed? | **`<template data-readme="<key>">`** holding the rendered HTML fragment. Key is the theme folder (`gundam_ui`) or the sentinel `root` for the repo README. Triggers carry `data-readme="<key>"` and optionally `data-readme-section="<github-slug>"`. |
| How are they injected? | **`drawerBody.replaceChildren(template.content.cloneNode(true))`** at open time. Never `innerHTML`, never a baked JSON of markdown re-rendered in the browser. Templates are inert: no images/iframes/ids/focusables enter the live DOM until opened, and the fragment HTML is already byte-checked by `generate --check`. |
| How is the drawer shared across three renderers? | **New `scripts/lib/reader.mjs`** owns `READER_CSS`, `renderReaderShell()`, `renderReadmeStore()`, `READER_CORE_JS` (open/close/focus-trap/Esc/backdrop/mobile) and `README_ROUTE_JS` (minimal readme-only router). Each page emits **exactly one inline classic script** composed from those constants (`inlineScript(...parts)`), so the existing one-script assertions survive. Core owns dialog behaviour; page glue owns routing. |
| How does `#readme/<folder>` coexist with `#/<folder>/<page>`? | Root `parseHash()` becomes a **discriminated union** (`{kind:'viewer'|'readme', …}`). The literal first segment `readme` is unshadowable: every theme folder must match `FOLDER_RE` and end in `_ui` (validate.mjs:19), so it can never be a folder name. `#grid` and components' `#<folder>` section anchors never start with `readme/`. `popstate` remains the only listener. |
| Rule map structure? | **One exported ordered object `RULE_MAP`**, keys are rule ids, insertion order is precedence. Each rule declares `kind: 'inline' | 'block' | 'link'`, a `className`, and a `render`/`applies` function. One single-pass inline scanner tests rules in order at each text position (no nesting, no `lastIndex` hazards) and **never runs inside code spans or fenced blocks**. A test asserts every `className` has a matching rule in `READER_CSS`. |
| Build order? | **1. `html.mjs` extraction → 2. `markdown.mjs` → 3. `reader.mjs` → 4. variants → 5. components → 6. root → 7. gate.** Steps 4–6 regenerate disjoint artifacts (21 variants / `components.html` / `index.html`) and are dependency-independent, but share the `expectedArtifacts` signature and test files; ascending risk (simple page → existing script → existing router) is worth more than parallelism. |

## Standard Architecture

### System Overview

v1.3 adds **no new artifact and no new CLI command**. It adds three pure modules (one of which is a tiny escape helper) and changes the *inputs* and *contents* of the existing renderers. The one qualitative change: `expectedArtifacts` stops being a manifest-only projection for the HTML pages — README text joins `componentsIndex` as a second corpus input threaded through the same composition seam.

```
┌──────────────────────────────────────────────────────────────────────────┐
│ SOURCES (read-only)                                                       │
│  mockups.json      <folder>/README.md      README.md      <folder>/*.html │
│  (manifest)        (21 theme docs)         (repo doc)     (frozen mockups)│
└──────┬─────────────────┬───────────────────────┬─────────────────┬───────┘
       │ loadManifest    │ loadComponentCorpus    │ readFile         │ hooks
       ▼                 ▼                        ▼                 ▼
┌──────────────────────────────────────────────────────────────────────────┐
│ PURE LIBS  scripts/lib/                                                   │
│  html.mjs      esc()                              ★ new leaf             │
│  markdown.mjs  renderMarkdown(text,opts)           ★ new pure renderer    │
│                RULE_MAP (ordered, extensible)     ★ token rule map       │
│  reader.mjs    READER_CSS / shell / readme store   ★ new shared UI       │
│                READER_CORE_JS / README_ROUTE_JS   ★ shared client code  │
│  render.mjs    renderCatalogue(manifest, readmes) ★ bakes 22 READMEs    │
│                CLIENT_JS router                    ★ readme grammar      │
│  variants.mjs  renderVariantsPage(m,e,readmes)     ★ bakes 1 README      │
│  components.mjs buildComponentIndex (same)                                 │
│                renderComponentsHtml(index,readmes)★ bakes 21 READMEs     │
│                COMPONENTS_FILTER_JS (same logic)  ★ composed script      │
│  artifacts.mjs expectedArtifacts(m, index, readmes)★ second corpus input │
│  catalogue.mjs / manifest.mjs / validate.mjs / authoring.mjs / moves.mjs  │
└──────┬───────────────────────────────────────────────────────────────────┘
       │ strings via artifact map (render(manifest) per artifact)
       ▼
┌──────────────────────────────────────────────────────────────────────────┐
│ CLI  scripts/catalog.mjs generate [--check]                                │
│      ★ loads the README corpus (root + themes) and passes it to           │
│        expectedArtifacts alongside the existing components index         │
└──────┬───────────────────────────────────────────────────────────────────┘
       ▼  ALL committed — Pages branch deploy runs no build
┌──────────────────────────────────────────────────────────────────────────┐
│ GENERATED OUTPUTS (25 artifacts — count unchanged)                        │
│  index.html ★ (22 templates)     catalogue.json (same bytes)             │
│  components.html ★ (21 tmpl)     components.json (same bytes)            │
│  <folder>/variants.html ×21 ★ (1 template each)                          │
└──────┬───────────────────────────────────────────────────────────────────┘
       │ generate --check: Buffer byte-compare per artifact (artifacts.mjs:101-122)
       │ + orphan scan of known locations only (ROOT_GENERATED_NAMES, unchanged)
       ▼
Browser (Pages, file://): drawer = progressive enhancement over real README.md
anchors; templates inert until cloned; one inline script per page.
```

### Component Responsibilities — new vs modified

| Component | Responsibility | v1.3 change |
|-----------|---------------|-------------|
| `scripts/lib/html.mjs` | `esc()` text/attribute escaping | **New leaf.** Moved out of `render.mjs` (render.mjs:15-22) so both `markdown.mjs` and `reader.mjs` can escape without importing `render.mjs` (which will import them). `render.mjs` re-exports it → zero changes at existing import sites (`variants.mjs:9`, `components.mjs:20`, `catalogue.mjs:20`). |
| `scripts/lib/markdown.mjs` | House-subset markdown → HTML fragment; ordered rule map | **New.** Block parser (headings, paragraphs, tables, blockquotes, fenced/inline code, ordered/unordered lists, hr), inline scanner, GitHub-compatible heading slugger, link rewriting (relative-to-folder, same-doc fragment → readme route), `RULE_MAP`. No raw HTML passthrough. No imports beyond `node:` builtins (none needed) and `html.mjs`. |
| `scripts/lib/reader.mjs` | Drawer presentation + behaviour + baked-fragment store | **New.** `READER_CSS`; `renderReaderShell()` (backdrop, panel, title, close); `renderReadmeStore(readmes, keys, titles)` (ordered `<template data-readme>` blocks); `READER_CORE_JS` (trigger click, open/close, focus trap, Esc, backdrop, scroll lock, `kd:reader-open` event); `README_ROUTE_JS` (minimal `#readme` router for pages without one); `inlineScript(...parts)`. |
| `scripts/lib/render.mjs` | Root page: cards, viewer, router, baked JSON | **Modify.** `renderCatalogue(manifest, readmes)`; hero nav / card README / viewer Prompt links gain `data-readme`(+section); drawer shell + 22-template store + `READER_CSS`; `READER_CORE_JS` composed into the existing classic script; `parseHash()` union; `route()` dispatches viewer vs readme; **split `close()` into DOM teardown and history mutation** (currently conflated, render.mjs:445-454, 507-514). Cards, iframe, `baked()` JSON unchanged. |
| `scripts/lib/variants.mjs` | Per-theme listing | **Modify.** `renderVariantsPage(manifest, entry, readmes)`; header + per-row README links gain `data-readme="<folder>"`; `READER_CSS` + shell + one template + `inlineScript(READER_CORE_JS, README_ROUTE_JS)`. Retires the script-free/no-button property (see Pattern 6). |
| `scripts/lib/components.mjs` | Component index + filter | **Modify renderer only.** `renderComponentsHtml(index, readmes)`; per-theme and per-source README links gain `data-readme="<folder>"`; `READER_CSS`; 21 templates; script becomes `inlineScript(READER_CORE_JS, README_ROUTE_JS, COMPONENTS_FILTER_JS)`. `buildComponentIndex`, `renderComponentsJson`, `COMPONENTS_FILTER_JS` logic untouched ⇒ `components.json` bytes unchanged. |
| `scripts/lib/artifacts.mjs` | Artifact registry | **Modify signature:** `expectedArtifacts(manifest, componentsIndex, readmes)`; closures pass `readmes` into root/variants/components renders. Paths, orphan scan, `ROOT_GENERATED_NAMES`: unchanged (25 artifacts). |
| `scripts/catalog.mjs` | CLI composition root | **Modify generate branch:** after `loadComponentCorpus`, load the root README (one `readFile`) and build the readme corpus, then pass it to `expectedArtifacts`. `--check`/write paths unchanged. |
| `scripts/lib/validate.mjs` | Source checks | **Unchanged** (optional follow-up: validate that `data-readme-section` fragments resolve to a heading slug). |
| `scripts/lib/catalogue.mjs`, `manifest.mjs`, `authoring.mjs`, `moves.mjs` | Public JSON, schema, authoring, moves | **Unchanged.** `catalogue.json` and `components.json` must stay byte-identical all milestone — the regression proof that README rendering never leaks into the data envelopes. |
| Tests | 9 suites today | **New:** `markdown.test.mjs`, `reader.test.mjs`. **Modify:** `render.test.mjs`, `variants.test.mjs`, `components.test.mjs`, `artifacts.test.mjs`. Several current assertions intentionally invert (see Pattern 6). |
| Generated artifacts | Committed outputs | All **23 HTML pages** regenerate. `catalogue.json` + `components.json` byte-identical. Artifact count stays **25**. |

## Recommended Project Structure

No new folder and no new artifact. The deltas are intra-`scripts/lib` plus the regenerated pages:

```
scripts/lib/
├── html.mjs            # ★ esc() leaf; render.mjs re-exports it
├── markdown.mjs        # ★ block parser + inline scanner + RULE_MAP + slugger + link rules
├── reader.mjs          # ★ drawer CSS/shell/template store/core JS/route glue/script composer
├── render.mjs          # ★ root page: templates, drawer, data-readme links, router union, close split
├── variants.mjs        # ★ per-theme page: template, drawer, data-readme links, one script
├── components.mjs      # ★ all-README templates, drawer, data-readme links, composed script
├── artifacts.mjs       # ★ expectedArtifacts gains the readme corpus
└── html.test.mjs / markdown.test.mjs / reader.test.mjs   # ★ new suites
scripts/catalog.mjs     # ★ loads root README and threads the corpus
index.html              # ★ regenerated (22 templates + drawer + router)
components.html         # ★ regenerated (21 templates + drawer + filter)
<folder>/variants.html  # ★ regenerated ×21 (1 template + drawer each)
catalogue.json          # unchanged bytes
components.json         # unchanged bytes
```

### Structure Rationale

- **Why `markdown.mjs` is a leaf and only `reader.mjs` imports it:** the three page renderers need *drawer markup + script + templates*, not just fragments. Putting template assembly in each renderer would triplicate it. `reader.mjs` is the single composition point; `markdown.mjs` stays trivially testable with strings in/strings out.
- **Why `esc` moves to `html.mjs` rather than being duplicated:** both new modules need escaping, and `render.mjs` will import both. A local copy in `markdown.mjs` would work but creates three copies of a security-relevant function. The re-export keeps the existing public surface of `render.mjs` intact, so no existing module or test changes.
- **Why no new artifact:** the drawer is chrome on pages that already exist; there is nothing new to publish. That keeps `ROOT_GENERATED_NAMES`, the orphan scan and the 25-artifact registry tests untouched.

## Architectural Patterns

### Pattern 1: One composed inline script per page (core + page glue)

**What:** `reader.mjs` exports two self-contained IIFEs:

- `READER_CORE_JS` — finds the drawer shell and every `template[data-readme]`, attaches a delegated click handler on `a[data-readme]`, and exposes a small API (`open(key, section, {push})`, `close()`, `isOpen()`). It owns: cloning the template, title/section scroll, `[open]` toggling, `aria-modal` dialog semantics, focus save/restore, Tab cycling, Esc, backdrop click, body scroll lock, and `history.pushState({kdReader:true}, '', '#readme/<key>[/<section>]')` on open. It dispatches `document.dispatchEvent(new CustomEvent('kd:reader-open'))` before opening so a page with another overlay can close it.
- `README_ROUTE_JS` — for pages with no router of their own (`variants.html`, `components.html`): parse `#readme/<key>[/<section>]`, call `kdReader.open(..., {push:false})` on cold load/`popstate`, close otherwise, and seed the initial entry with `replaceState`.

Each page then emits exactly one classic script:

```js
// reader.mjs
export function inlineScript(...parts) {
  return `<script>\n${parts.join('\n')}\n</script>`;
}

// variants.mjs
inlineScript(READER_CORE_JS, README_ROUTE_JS)
// components.mjs
inlineScript(READER_CORE_JS, README_ROUTE_JS, COMPONENTS_FILTER_JS)
// render.mjs (root keeps its own router)
`<script>\n${READER_CORE_JS}\n${CLIENT_JS}\n</script>`
```

**Why one script element:** `components.test.mjs:534-537` asserts exactly one classic inline script on `components.html`; composing constants preserves that invariant and keeps the filter's "no fetch / no innerHTML / no history writes" assertions scoped to `COMPONENTS_FILTER_JS` alone. It also means one `</script>`-safety check per constant.

**Trade-off:** `window.kdReader` is a single global namespace. Accepted because there is no build system and two IIFEs in one script must share state somehow; the namespace is one-purpose and the alternative (refactoring `CLIENT_JS` from an IIFE into a body fragment) is more invasive.

**Root coordination:** when the viewer is open and the user clicks its Prompt link, `kd:reader-open` lets root's `CLIENT_JS` close the viewer *without* touching history before the drawer pushes its own entry. When the drawer opens from the grid, the event is a no-op.

### Pattern 2: Templates are the baked-fragment transport

**What:** `renderReadmeStore()` emits, in explicit order:

```html
<template data-readme="root" data-readme-title="kracked_designs">
  <h1 data-section="kracked-designs">kracked_designs</h1>
  …
</template>
<template data-readme="gundam_ui" data-readme-title="HOME-SPEC …">
  …
</template>
```

Triggers are ordinary anchors with the real fallback href plus data:
`<a href="gundam_ui/README.md" data-readme="gundam_ui">README ↗</a>`,
`<a href="README.md#the-prompt-formula" data-readme="root" data-readme-section="the-prompt-formula">`.

**Why templates, not alternatives:**

| Option | Verdict |
|--------|---------|
| `<template data-readme>` + `cloneNode` | **Recommended.** Inert fragment, no `innerHTML`, no JSON escaping of HTML, no duplicate ids/focusables in the live DOM, works from `file://`, and the fragment bytes are covered by `--check`. |
| Baked JSON of markdown + client-side renderer | **Reject.** Ships a second renderer to the browser, needs `innerHTML`, doubles the JS, and `--check` would no longer cover the rendered output. |
| Hidden `<div>` per README | **Reject.** All README headings/links/images enter the live DOM at once: duplicate ids, focusable links in the tab order, eager image loads. |
| `<script type="text/html">` | **Reject.** Requires `innerHTML` to consume and re-introduces `</script>` escaping hazards. |

**Determinism:** keys and template order come from explicit arrays, never incidental object iteration: root page = `root` then manifest order (21 themes); variants = its own folder; components = manifest order (21). The corpus loader normalises `\r\n → \n` before parsing so checkout line endings can never change generated bytes. Missing READMEs (`readmes[key] == null`) bake no template and the matching anchors keep no `data-readme` — `validate` already reports the real problem, and `generate` stays runnable on a damaged tree.

**Page weight (accepted by the milestone):** 233,261 bytes of README markdown today (root 11,550 + themes 221,711). Rendered HTML inflates roughly 1.5–2.2× (tags + entity escaping) ⇒ root adds ~350–510 KB to its current 96,721 B, components adds ~330–490 KB to its current 201,793 B, each variants page adds ~8–16 KB to its current ~5 KB. All well inside the Pages 1 GB site limit; each theme README is embedded three times site-wide (root, its variants, components). Measure at the gate; treat these as estimates, not facts.

### Pattern 3: Router grammar coexistence

**Root `parseHash()`** (render.mjs:389-397) becomes:

```js
function parseHash() {
  var h = location.hash.replace(/^#\/?/, "");
  if (!h) return null;
  var parts = h.split("/");
  if (parts[0] === "readme") {
    var key = parts[1];
    if (!key || !(key in READMES)) return null;      // READMES keys: 'root' + folders
    return { kind: "readme", key: key, section: parts.slice(2).join("/") || null };
  }
  var folder = parts[0];
  if (!byFolder[folder]) return null;
  return { kind: "viewer", folder: folder, pagePath: parts.slice(1).join("/") || byFolder[folder].pages[0].path };
}
```

`route()` dispatches: `viewer` ⇒ close drawer silently, open viewer; `readme` ⇒ close viewer silently, open drawer; `null` ⇒ close both. `popstate` stays the only listener (the v1.0 double-fire reason is unchanged).

**Why no ambiguity:** `FOLDER_RE = /^[a-z0-9]+(_[a-z0-9]+)*_ui$/` (validate.mjs:19) guarantees no folder is literally `readme`. `#grid` (hero) and `#gundam_ui` (components section anchors) have a first segment that is neither `readme` nor a manifest folder, so both parsers return `null` and leave native anchor scrolling alone. Canonical form is `#readme/<key>` with no leading slash; `parseHash` strips an optional `/`, so `#/readme/<key>` is tolerated but not generated.

**Required refactor:** root `close()` currently both tears down the viewer and calls `history.pushState(base)` (render.mjs:445-454). A router that closes the viewer *because a readme route arrived* must not push a competing entry. Split into `closeViewer({push, restoreFocus})`; the Close button keeps today's behaviour (preserving the locked tests and the accepted S6 back-hash quirk), the route path passes `push:false`. For the **new** drawer, `close()` uses `history.replaceState(null, '', base)` instead of push: no forward entry that reopens the drawer on Back, and no `history.back()` that could leave the site on a cold deep link.

**Non-root pages:** `README_ROUTE_JS` is a ~15-line readme-only router (parse → open/close, `popstate`, seed). `components.html` keeps its filter untouched: the filter never reads or writes the hash, and its `#<folder>` section anchors are outside the `readme/` grammar. `variants.html` gains its first script; its page lives beside its README, so `linkBase` is `''` there (see Pattern 5).

### Pattern 4: The rule map is an ordered, CSS-checked extension point

**What:** one exported object in `markdown.mjs`; insertion order is precedence:

```js
export const RULE_MAP = {
  prompt: {                       // block rule: blockquote right after "## Original Prompt"
    kind: 'block', className: 'md-prompt',
    applies: (block) => block.type === 'blockquote' && block.section === 'original-prompt',
  },
  hex: {
    kind: 'inline', className: 'md-hex',
    pattern: /#[0-9a-fA-F]{6}\b/g,
    render: (m) => `<span class="md-hex" style="--c:${m[0]}"><span class="md-hex-dot" aria-hidden="true"></span>${m[0]}</span>`,
  },
  cmp:    { kind: 'inline', className: 'md-cmp',    pattern: /\bCMP-\d{2}\b/g, … },
  status: { kind: 'inline', className: 'md-status', pattern: /\b(?:matched|readme-only|html-only|ambiguous)\b/g, … },
  page:   { kind: 'inline', className: 'md-page',   pattern: /\b[a-z0-9_-]+_ui\/[\w./-]+\.(?:html|md|json)\b/g, … },
  link:   { kind: 'link',   className: null, rewrite: rewriteHref },
};
```

**Scanner contract (this is what makes extension safe):**

1. Inline rules run only on text segments **outside code spans and fenced blocks**. READMEs are full of `` `#FFFFFF` `` and `` `CMP-01` `` in backticks; a chip inside a code token would corrupt the meaning.
2. One left-to-right pass, at each position testing rules in `RULE_MAP` order; a match emits its rendered fragment and advances past it. No rule ever sees another rule's output, so precedence is explicit and there is no nesting/overlap ambiguity.
3. Every `render` must escape any text it echoes (use `esc`), and every `pattern` must be non-empty (a rule matching `''` would loop forever) and must be tested with a fresh regex or `matchAll` (no shared `lastIndex`).
4. Block rules run after block parsing and can read the current section slug (the GitHub-compatible heading slug), which is how the prompt box is recognised without string-matching the whole document.
5. `link` rules rewrite hrefs: same-document `#fragment` → `#readme/<key>/<fragment>` (otherwise a normal anchor click would wipe the drawer route); relative paths → `linkBase + href` (`gundam_ui/references/x.jpg` on root/components, `references/x.jpg` on that theme's variants); external `http(s)`, `mailto:` and absolute paths stay; `javascript:`/`data:`/`vbscript:` render as inert text or `href="#"` (no raw HTML passthrough includes links).
6. Extending = add one property to `RULE_MAP` and one CSS rule to `READER_CSS`. A test enforces every rule's `className` appears in `READER_CSS` and rule ids/class names are unique.

**Heading slugs:** GitHub-compatible (lowercase, strip punctuation, spaces → `-`, de-duplicate with numeric suffixes). The two existing generated anchors (`README.md#the-prompt-formula`, `README.md#original-prompt`) must resolve. `validate.mjs` CHK-05 strips fragments today (validate.mjs:202-208), so nothing else guards this.

### Pattern 5: No raw HTML, one escaping boundary

The renderer never passes source HTML through: `<`, `>`, `&`, `"`, `'` are escaped in text, code spans, code blocks, table cells and attribute values via `html.mjs`'s `esc`. The only tags in the output are the renderer's own. This is both a security property (the catalogue advertises itself as AI-consumable) and a determinism property (no source markup can perturb structure). A test renders hostile markdown (`<script>`, `</template>`, quotes, backticks) and asserts the output contains no raw source tag and escapes correctly.

### Pattern 6: Determinism and deliberate test inversions

All output remains a pure function of manifest + README texts. No clock, no `process.cwd()` leakage, no unordered iteration. Per-artifact byte identity is still the gate (artifacts.mjs:101-122).

The v1.3 changes deliberately retire three locked properties; each replacement must be a constrained contract, not a deleted test:

| Surface | Test today | v1.3 replacement |
|---------|-----------|------------------|
| `variants.html` script-free | variants.test.mjs:166-183: no `<script>`, no `<button>`, no handlers, no `javascript:`, no external href | Exactly **one** classic inline script (no `src`, no `type=module`), still no iframe, no `on*` handlers, no `javascript:`, no external href/src; the close control is the only `<button>`; script constants parse via `new Function`. |
| `variants.html` exact href list | variants.test.mjs:185-208: `hrefsOf(html)` exact array | Pass an **empty readme corpus** to keep this chrome-only assertion, then add a separate template-aware assertion (README links present inside the template slice, chrome hrefs unchanged outside it). |
| `components.html` one script / empty branch no script | components.test.mjs:534-537, :709 | One script element stays true via composition; the empty-corpus branch must now expect the drawer script when README templates exist (the drawer is independent of component records) — scope the assertion to "no *filter* script" via `COMPONENTS_FILTER_JS` absence from the composed text. |

Also expect **content-count collateral**: baked READMEs contain prompts, hex codes, CMP tokens and status words. Global assertions such as variants.test.mjs:156-164 (prompt appears exactly once) and components.test.mjs:524-532 (`>matched</span>` counts) will double-count template content. Fix by slicing the page chrome (everything before the template store) or by asserting on the chrome slice; do not weaken the counts to "at least".

**Byte-identity regression proof:** `catalogue.json` and `components.json` must not change across the whole milestone. Any diff there means README rendering leaked into the index builders.

## Data Flow

### Generate flow (★ = v1.3 change)

```
catalog.mjs generate:
  loadManifest(root)
  loadComponentCorpus(root, manifest) ──► buildComponentIndex ──► components.json (same bytes)
                                     └──► readmeTexts ─┐
  readFile(root/README.md) ────────────────────────────┴─► readme corpus { root, <folder>: text }
                                                           │
  expectedArtifacts(manifest, componentsIndex, readmes) ◄───┘
    ├─ renderCatalogue(m, readmes) ──────────► index.html        ★ 22 templates + drawer + router
    ├─ renderCatalogueJson(m, count) ────────► catalogue.json    (same bytes)
    ├─ renderComponentsJson(index) ──────────► components.json   (same bytes)
    ├─ renderComponentsHtml(index, readmes) ─► components.html   ★ 21 templates + drawer + filter
    └─ renderVariantsPage(m, entry, readmes) ► <folder>/variants.html ×21 ★ 1 template + drawer
  all 25 ─► write-all │ --check byte-compare-all (+ orphan scan unchanged)
```

A README edit now stales its theme's `variants.html`, `components.html` **and** root `index.html`; a root README edit stales `index.html`. That is the intended coupling of `generate --check` and should be stated in the README/CLI help, not discovered as a surprise.

### Browser flows

1. **Root, card/viewer (unchanged):** card click → `open()` → `#/<folder>/<page>` → viewer. Back/Forward → `popstate` → `route()`.
2. **Root, README link (new):** click `a[data-readme]` → core dispatches `kd:reader-open` (root closes viewer silently if open) → core clones template, opens drawer, focus to Close, `pushState(#readme/<key>[/<section>])`. Close/Esc/backdrop → `replaceState(base)` + focus restore. Back → `popstate` → `route()` re-opens or closes accordingly.
3. **Components/variants, README link (new):** same core; `README_ROUTE_JS` handles cold loads and `popstate`. The components filter is untouched and never sees the hash.
4. **No JS:** every README trigger remains a real `href` to the raw `README.md` (with fragment) — today's behaviour, no drawer shell visible (`.reader{display:none}` until `[open]`).
5. **Modified click (Ctrl/Cmd/Shift/middle):** not intercepted; opens the raw README as today.

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| Today: 21 themes, 233 KB READMEs, 25 artifacts | Everything above. Templates are inert; cloning one fragment on open is O(README). |
| 2× themes (~44) | Root bakes 44 READMEs → roughly 0.8–1 MB HTML. Still fine for Pages, but the root page becomes the weight hotspot; if it ever matters, split the root store into lazy per-theme artifacts (new artifact class) rather than re-introducing fetch. |
| 10× README size | Markdown renderer is linear; `--check` hashes/compares bigger buffers only. No architectural change. |

**First bottleneck:** page weight on `index.html` (all READMEs) and `components.html` (all theme READMEs), not computation. The milestone explicitly accepts this; the escape hatch (per-theme drawer artifacts) is a future milestone, not v1.3.

## Build Order (roadmap recommendation)

Each step ends with `node scripts/catalog.mjs generate`, `node --test scripts/lib/`, and a commit of generator + regenerated artifact together, so `--check` is green between steps.

| Step | Delivers | Files touched | Artifacts regenerated | Depends on | Why this position |
|------|----------|---------------|----------------------|------------|-------------------|
| **0. Escape leaf** | `html.mjs` with `esc`; `render.mjs` re-exports | `html.mjs`, `render.mjs` (export line only), `html.test.mjs` | none (bytes unchanged) | — | Removes the future `render ↔ markdown/reader` cycle before it exists, with a zero-byte-diff proof. |
| **1. Markdown renderer** | Block parser, inline scanner, `RULE_MAP`, slugger, link rewriting | `markdown.mjs`, `markdown.test.mjs` | none | 0 | Pure and independently testable with strings; the rule-map contract is settled before any page consumes it. |
| **2. Reader module** | `READER_CSS`, shell, template store, core JS, route glue, script composer | `reader.mjs`, `reader.test.mjs` | none | 1 | One implementation of the drawer before three integrations; tests cover focus-trap/route/escaping logic as text + parseability. |
| **3. Variants integration** | Thread readmes through artifact map; bake 1 template; one composed script | `artifacts.mjs`, `catalog.mjs`, `variants.mjs`, `variants.test.mjs`, `artifacts.test.mjs` | 21 × `variants.html` | 2 | Simplest page: single template, no pre-existing script or router. Proves the corpus threading and the script-free test inversion on the smallest surface. |
| **4. Components integration** | Bake 21 templates; `data-readme` on README links; compose filter + reader script | `components.mjs`, `components.test.mjs` | `components.html` | 3 (shares threading) | Second-simplest: no router, but an existing script whose one-script contract and global count assertions must be preserved/scoped. |
| **5. Root integration** | 22 templates incl. `root`; drawer shell; `data-readme` on hero/card/viewer links; router union; close split | `render.mjs`, `render.test.mjs` | `index.html` | 4 (shares core) | Riskiest: the only page with two hash grammars, an iframe viewer and a frozen router. Land last against an already-green drawer. |
| **6. Gate** | Full verification | — | all 25 | 0–5 | `node --test`, `validate --strict`, `generate --check`; `git diff --stat` must show only the 23 HTML pages + generators/tests; `catalogue.json`/`components.json` byte-identical; measure page sizes; manual browser QA (`file://` + local server) for drawer open/close/Back/Esc/focus trap/mobile sheet and no-JS fallback. |

Steps 3–5 touch disjoint artifacts and could be parallel branches, but they share `artifacts.mjs`'s signature and overlapping test helpers; sequential landing keeps each step's `--check` failure set to exactly its own artifacts. If parallelism is wanted, merge 3 first, then branch 4 and 5.

## Anti-Patterns

### Anti-Pattern 1: Re-rendering markdown in the browser (or `innerHTML`-injecting fragments)

**What people do:** bake the markdown source as JSON and ship a client renderer, or bake HTML strings and assign `innerHTML`.
**Why it's wrong:** two renderers to keep in sync, `--check` no longer covers what the user sees, `innerHTML` re-introduces injection and `</script>`/template escaping hazards, and it duplicates the rule map.
**Do this instead:** render at generation time; bake `<template>` fragments; clone.

### Anti-Pattern 2: A second hash listener / a second router

**What people do:** add `hashchange` for the drawer alongside the existing `popstate` router, or two independent popstate handlers that both react to every hash.
**Why it's wrong:** Chrome double-fires when both listeners exist (the v1.0 reason `CLIENT_JS` uses `popstate` only); two routers fighting over one hash produce open/close races.
**Do this instead:** one router per page; extend root's `parseHash`/`route`; give non-root pages the minimal readme router. Core never reads `location.hash`; the router glue does.

### Anti-Pattern 3: Copying the drawer markup/script into each renderer

**What people do:** paste the drawer HTML and JS into `render.mjs`, `variants.mjs`, `components.mjs` "because they differ a little".
**Why it's wrong:** three copies of focus-trap/Esc/backdrop logic drift immediately; the a11y contract is the hardest part to re-verify.
**Do this instead:** `reader.mjs` exports the constants; page glue differs only in routing and the template key set.

### Anti-Pattern 4: Running token rules inside code

**What people do:** regex the whole rendered string for `#[0-9a-f]{6}` / `CMP-\d+`.
**Why it's wrong:** READMEs quote exactly those tokens in backticks and fenced blocks (`tailwind.config`, palettes, CMP ids); chips inside code corrupt the documentation's meaning and can break copy-paste.
**Do this instead:** the scanner operates on text segments only; code spans/blocks are opaque.

### Anti-Pattern 5: Intercepting every anchor, including links inside rendered READMEs

**What people do:** delegate `click` on all `a` elements to the drawer.
**Why it's wrong:** the README's own links to `references/x.jpg`, `index.html` or external URLs must navigate normally (relative to that README's folder); hijacking them traps the user in the drawer.
**Do this instead:** intercept only anchors carrying `data-readme` (emitted on page chrome), with modifier-click passthrough.

### Anti-Pattern 6: `hidden` on an element with a `display` rule

**What people do:** toggle `hidden` on a drawer whose CSS sets `display:flex`.
**Why it's wrong:** the author rule beats the UA `[hidden]` rule — the v1.2 `.row[hidden]` lesson (components.mjs:518), which would ship a drawer that never hides.
**Do this instead:** follow the viewer's `[open]` pattern (`.reader{display:none} .reader[open]{display:flex}`), and assert it in a test.

### Anti-Pattern 7: Hand-editing generated pages or regenerating everything unreviewed

**What people do:** patch `index.html`/`components.html`/`variants.html` directly, or commit a full `generate` diff without inspecting it.
**Why it's wrong:** the byte gate reverts hand edits on the next `--check`, and an unreviewed full diff hides collateral changes to the two JSON envelopes.
**Do this instead:** edit only `scripts/lib/*.mjs`; regenerate; require `catalogue.json`/`components.json` to be byte-identical and the per-step diff to name exactly the expected HTML artifacts.

## Integration Points

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| `catalog.mjs` ↔ `artifacts.mjs` ↔ page renderers | `expectedArtifacts(manifest, componentsIndex, readmes)` → closures capture both corpora → `render(manifest)` | The one new data edge in v1.3; mirrors the v1.2 `componentsIndex` threading exactly. `checkArtifacts`/`writeArtifacts` need no change. |
| `markdown.mjs` ↔ `reader.mjs` | `renderMarkdown(text, { readmeKey, linkBase })` → HTML fragment | Renderer knows nothing about the drawer; reader knows nothing about markdown syntax. |
| `reader.mjs` ↔ page renderers | Exported constants: CSS, shell, store, core JS, route glue, `inlineScript` | String composition only; each renderer decides template keys and trigger placement. |
| `READER_CORE_JS` ↔ `CLIENT_JS` | Global `window.kdReader` API + `kd:reader-open` DOM event | Root glue owns mutual exclusivity with the viewer; non-root glue owns only the readme route. |
| `CLIENT_JS` ↔ `location` | `parseHash()` discriminated union; `popstate`; `pushState`/`replaceState` | Must split viewer teardown from history mutation before routing two grammars. |
| `renderCatalogue` ↔ `expectedArtifacts` | Duplicated live-entry predicate (`status !== 'seed' && pages.length > 0`, render.mjs:109 / artifacts.mjs:50) | Pre-existing duplication; unchanged. The readme key set must use the same predicate so every intercepted anchor has a baked template. |
| Generated pages ↔ Pages | Static files, relative hrefs | `.nojekyll` branch deploy serves the larger bytes as-is; no config change. |

### External Services

None new. GitHub Pages serves the same 25 paths; only the bytes of the 23 HTML pages change.

## Sources

- `scripts/lib/render.mjs` — `esc` (:15-22), card README link (:64), viewer markup and Prompt link (:244-260), `baked()` (:88-103), `CLIENT_JS` (:275-521), `parseHash` (:389-397), `open` (:406-443), `close` pushState conflation (:445-454), `route` (:507-520). HIGH (read 2026-12-07)
- `scripts/lib/variants.mjs` — `VARIANTS_CSS` (:11-47), header README link (:70), per-row README links (:113), no script in output. HIGH
- `scripts/lib/components.mjs` — `COMPONENTS_CSS` + `.row[hidden]` (:466-523), `COMPONENTS_FILTER_JS` (:525-642), README/source links (:686-695, :775-777), `renderComponentsHtml` (:700-814). HIGH
- `scripts/lib/artifacts.mjs` — `expectedArtifacts` (:49-63), byte-compare + orphan scan (:101-122). HIGH
- `scripts/lib/catalogue.mjs` — version split and public envelope (:30-32, :42-94). HIGH
- `scripts/lib/validate.mjs` — `FOLDER_RE` (:19), CHK-05 README link resolution (:210-262), house sections (:318-325), `checkReadmes` (:328-396). HIGH
- `scripts/lib/manifest.mjs` — `normalisePath` (:30-43), manifest shape checks (:57-120). HIGH
- `scripts/catalog.mjs` — generate composition, corpus before artifacts (:190-216), usage text (:35-67). HIGH
- Tests — variants no-script/no-button (:166-183), exact href list (:185-208), prompt-once (:156-164); components one script (:534-549), status counts (:524-532), empty branch (:709); render iframe (:62-66), JSON escaping (:86-89). HIGH
- `.planning/PROJECT.md` — v1.3 goal and target features (:11-22, :43-48, constraints :73-81). HIGH
- Measured (2026-12-07): README markdown 233,261 B (root 11,550 + 21 themes 221,711); `index.html` 96,721 B; `components.html` 201,793 B; `gundam_ui/variants.html` 5,083 B. HIGH (sizes), LOW (rendered inflation estimate 1.5–2.2×)
- House README format in practice: a theme README (`gundam_ui/README.md`) and root `README.md` (sections, tables, code spans, blockquoted prompt). HIGH

### Open gaps for phase planning

- **Drawer control set/copy and visual spec** (title, Close label, mobile sheet height, transition) — UI-spec territory; the architecture only fixes `[open]` toggling, focus trap and route.
- **Prompt link inside the viewer:** recommended intercept with `kd:reader-open` coordination; alternatively leave it a plain new-tab link to avoid touching the frozen viewer. Decide explicitly.
- **Root README key spelling:** `root` recommended (folders can never be `root` because of `_ui`); confirm in the router tests.
- **Fragment validation:** optional `validate` check that every `data-readme-section` resolves to a heading slug in its README.
- **Page-weight measurement:** record actual generated sizes at the gate; if root exceeds ~1 MB, revisit the per-theme drawer artifact split in a later milestone.

---

*Architecture research for: kracked_designs v1.3 Reader (integration into the shipped manifest → pure renderers → artifact map → committed-artifacts pipeline)*
*Researched: 2026-12-07*
