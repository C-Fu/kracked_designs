# Feature Research

**Domain:** In-place markdown reading on a static, generated catalogue (kracked_designs v1.3 Reader)
**Researched:** 2026-12-07
**Confidence:** HIGH for repo facts (22 READMEs and all generated pages surveyed directly), HIGH for standards (W3C APG dialog pattern, MDN `<dialog>`, NN/g modal/nonmodal), MEDIUM for UX conventions that are judgement calls, LOW for how real visitors behave (no user testing or analytics exists for this site).

> **Scope note.** v1.0–v1.2 features (root card grid/search/filters/hash-routed iframe viewer, 21 script-free `variants.html` pages, `components.html` filter, `catalogue.json`/`components.json`, authoring CLI) are **already built and are not re-researched**. They appear here only as precedents to copy and surfaces the reader must extend without breaking.
>
> **v1.3 target:** every page-level markdown link on the 23 generated pages (root `index.html`, 21 `variants.html`, `components.html`) opens a right sidebar drawer with the README rendered from baked HTML, deep-linkable by hash, with an extensible rule map for special treatments.

## The first decision: drawer vs modal vs new tab

| Option | Keeps catalogue context | Deep-link / Back | Accessibility | Mobile | Verdict |
|---|---|---|---|---|---|
| **Right sidebar drawer** (recommended) | Yes — page stays visible behind an overlay; the user can see which theme they are reading about | Hash route + `pushState`/`popstate` reuses the existing router pattern | Requires explicit focus trap + restore (APG modal-dialog contract while open) | Becomes a full-width sheet | **Recommended.** Matches the milestone and the "read in place" goal. |
| Centered modal | Partly, but blocks the page and hides where you were | Same | Same | Same | **Anti-feature on desktop.** NN/g: modals interrupt, block background content and cause context loss; they are for critical, short interactions, not for reading documentation. |
| New tab / raw `.md` | No | Native, free | Native | Native | **Fallback only** (no-JS, modifier-click, "open raw"). Not the primary experience. |
| Inline expand on the page | Yes | Harder (layout shift, multiple open at once) | Moderate | Poor | Not recommended — the README is 10–16 KB of prose; expanding it inside a card destroys the page layout. |
| `iframe` pointing at the README | Yes | Same as drawer | Poor (nested scroll, no shared styling, no rules) | Poor | **Anti-feature** — content height is unknowable, the rules cannot style inside, and it is a second document per open. |

NN/g's modal/nonmodal distinction supports the **reading** use case being nonmodal, while the milestone's explicit "focus trapped while open" requirement makes it **modal in behaviour while open**. That is the standard navigation-drawer compromise: visually a side panel that preserves context; semantically a modal dialog (inert background, trapped focus, Esc to close, focus returned on close).

## What the corpus actually contains (evidence for the renderer)

Surveyed all 22 `README.md` files (root + 21 themes; 233,261 bytes total, 7.4–16.1 KB each). `references/INDEX.md` is linked from the root page but is not a README.

| Construct | Occurrences | Notes for the renderer |
|---|---|---|
| Table rows (`^\|`) | 693 | Tables are the dominant content; 3-column translation tables are wide and long. Readability is the #1 success factor. |
| Inline code | 727 | Often inside table cells (`#FFFFFF`, `bg-white`, `CMP-01`). |
| Bold | 480 | Mostly component names and table labels. |
| Hex colours (`#RRGGBB`) | 248 | Real material for the colour-chip rule. |
| CMP ids (`CMP-0N`) | 195 | Real material for the CMP rule. |
| Horizontal rules (`---`) | 147 | Section separators everywhere. |
| Blockquotes (`> `) | 43 | 21 original prompts + multi-line quotes. |
| Nested bullets | 37 | **Beyond the stated subset** — must be supported or deliberately flattened. |
| Ordered lists | 29 | CMP lists (`1. **CMP-01 …**`). |
| Links (`](…)`) | 25 | **All relative**; 0 external, 0 anchor links today. Must still handle external safely. |
| Italic (single `*…*`) | 18 | Includes filenames like `*The Last Jedi*`. |
| H4+ headings | 8 | **Beyond the stated subset** — all 8 are in `first_order_ui` (`#### Prompt`, `#### Key Features…`). |
| Fenced code | 8 | Only in the root README. |
| Images (`![…](…)`) | 2 | **Not in PROJECT.md's stated subset**, but present in `harry_potter_moodboard_ui` and `metro_ui`. Dropping them silently loses content. |
| Raw HTML tags | 0 | "No raw HTML passthrough" costs nothing on today's corpus. |

**Consequences:**
- The "house subset" in PROJECT.md is a good baseline but **understates the real corpus**: nested lists, h4 headings and markdown images all occur. The renderer must either support them or the plan must state explicitly how they degrade (recommended: support nested lists and h4; render images as a safe `<img>` with escaped `src`/`alt`, or as a link).
- 21 of 22 READMEs use `## Original Prompt`; `first_order_ui` additionally uses four `#### Prompt` blocks. A rule keyed only to `## Original Prompt` misses those four; decide whether the prompt-box rule matches "any heading containing Prompt followed by a blockquote".
- Tables, not prose, decide whether the reader feels good. Every wide table must scroll horizontally inside the drawer without pushing the page sideways.

## Feature Landscape

### Table Stakes (Users Expect These)

Features users assume exist. Missing these = the reader feels broken.

| ID | Feature | Why Expected | Complexity | Notes |
|---|---|---|---|---|
| READ-01 | **Page-level markdown links open in place** — delegated click handling, no navigation | This is the milestone's whole promise; a link that still navigates is a bug | LOW | Guard modifiers/middle-click/non-left-click and let the browser handle those (new tab). Root page also has a README link **inside the iframe viewer**. |
| READ-02 | **Real anchors stay real anchors** — no-JS fallback, copy-link, open-in-new-tab | The catalogue must degrade gracefully offline; a JS-only link is invisible to all of those | LOW | `href="README.md"` is already correct. With JS off the user gets the raw file; acceptable and honest. |
| READ-03 | **Visible close button + Esc + click-outside** | APG: a visible close control is strongly recommended; keyboard users expect Esc; touch users need both a button and a backdrop tap | LOW | Milestone requires all three. Esc must close **only** the drawer, not the viewer underneath (see dependency notes). |
| READ-04 | **Focus moves into the drawer, is trapped while open, and returns to the invoking link on close** | APG modal-dialog contract; without it keyboard/screen-reader users tab into the inert page behind the overlay | MEDIUM manual / LOW-MEDIUM with native `<dialog>` | Native `<dialog>` + `showModal()` gives trap + inert background + Esc for free (MDN). Prefer it over a hand-rolled trap. |
| READ-05 | **Background scroll locked; drawer body scrolls independently; each open starts at the top** | Scroll bleed is the classic drawer bug; reopening at the previous README's scroll offset loses the reader | LOW | Existing viewer already uses `document.body.style.overflow = "hidden"`; the drawer needs a **refcount** so closing it cannot unlock scrolling while the viewer is still open. |
| READ-06 | **Hash-routed deep link with working Back/Forward and cold-load seed** | Shareable views are core value; Back must close the drawer, not leave the page; a cold load of `#readme/<folder>` must open it without adding a duplicate history entry | MEDIUM | Reuse the root router's proven pattern: `popstate` only, `replaceState` seed on load, one `route()` function. Milestone grammar: `#readme/<folder>`. |
| READ-07 | **Mobile: full-width sheet** | A 480 px sidebar on a 360 px phone is unusable; the milestone explicitly requires it | LOW | CSS breakpoint + `100dvh`, safe-area padding, close button always reachable. |
| READ-08 | **Baked renderer covers the real house subset** — headings h1–h4, paragraphs, tables, blockquotes, fenced/inline code, bold/italic, links, ordered/unordered/nested lists, hr; **everything escaped; no raw HTML passthrough** | Any construct that leaks as literal `**bold**` or `| a | b |` makes the reader look unfinished | HIGH | The single riskiest item: a hand-written parser (zero deps) with corpus edge cases, tests per construct, and a fixture built from real READMEs. |
| READ-09 | **Readable tables and code in a narrow column** | 693 table rows and long hex/class tokens will overflow a 480 px drawer | LOW | Wrap tables in `overflow-x:auto`; `min-width:0` on flex children; `overflow-wrap:anywhere` for paths/URLs; code blocks scroll, never wrap mid-token. |
| READ-10 | **Links inside rendered markdown stay normal anchors, resolved relative to the README's folder** | PROJECT.md requires it; a `references/x.jpg` link must point at the theme folder, not the catalogue root | LOW | Bake the correct relative prefix per page (root vs `<folder>/variants.html` vs `components.html`); never intercept these links. |
| READ-11 | **Drawer is titled and labelled** — README H1 or theme title, `aria-labelledby`, semantic headings/tables preserved | A drawer announced as "dialog" with no name is disorienting; tables need real `<th>`/`<td>` to be usable with a screen reader | LOW | APG: `aria-labelledby` pointing at a visible title; omit `aria-describedby` for structured content. |
| READ-12 | **One shared implementation across all 23 generated pages**, deterministic, covered by `generate --check` | Three renderers (`render.mjs`, `variants.mjs`, `components.mjs`) and one artifact map; per-page bespoke readers would drift | MEDIUM | Shared CSS/JS/HTML fragment module emitted by each renderer; `--check` already byte-compares all 23 artifacts. |
| READ-13 | **Instant open, no spinner or loading state** | Content is baked; a loading state would be a lie and a flash | LOW | Open should be a synchronous show + focus; no `fetch`, no skeleton. |
| READ-14 | **Deterministic README identity and safe unknown-slug handling** | `#readme/not-a-theme` or a stale link must not crash or open the wrong README | LOW | Slug → folder map at bake time; unknown slug closes/ignores and leaves a usable page. |

### Differentiators (Competitive Advantage)

Features that set the product apart. Not required for a working reader, but valuable.

| ID | Feature | Value Proposition | Complexity | Notes |
|---|---|---|---|---|
| DIFF-01 | **Prompt box for the original prompt, with a Copy button** | The prompt is the teaching artefact's centrepiece; copying it is the reason many visitors open the README | MEDIUM | Rule-map treatment + `navigator.clipboard` with a textarea fallback; must announce "Copied" politely. |
| DIFF-02 | **Hex colour chips with the hex text always visible** | Turns a wall of `#RRGGBB` into the actual palette, which is the catalogue's visual promise | MEDIUM | Chip swatch + monospace label; contrast-aware text/border; never colour-only information. |
| DIFF-03 | **CMP id pills linking to the component index** | Closes the loop between a README's component list and `components.html` | LOW-MEDIUM | Relative link per page (`components.html` from root, `../components.html` from a theme folder). |
| DIFF-04 | **Status treatments** | Makes coverage gaps (`matched`, `readme-only`, `html-only`, `ambiguous`) legible at a glance | MEDIUM | **Spec ambiguity:** the exact status vocabulary that appears inside READMEs is not defined; planning must name the tokens before this can be a rule. |
| DIFF-05 | **Page-path tokens as links** | A path like `index.html` or `references/foo.jpg` becomes one click from prose | MEDIUM | High false-positive risk (see anti-features); restrict to a known corpus vocabulary or explicit code-span shapes. |
| DIFF-06 | **In-drawer section navigation / TOC** | Long READMEs (10–16 KB) are hard to scan; a sticky mini-TOC is a real reading aid | MEDIUM | Must not write to `location.hash` (see anti-features); scroll-spy needs care with the drawer's own scroll container. |
| DIFF-07 | **Section deep links encoded under the reader route** (`#readme/<folder>/<section>`) | Share "the prompt section" without fighting the router | MEDIUM | Optional; only if DIFF-06 or the prompt box proves section links are wanted. |
| DIFF-08 | **"Open raw" / "View on GitHub" escape hatch in the drawer header** | Trust and utility: lets a reader grab the file or use GitHub's renderer when the house renderer is not enough | LOW | Keep the existing `README.md` URL; a GitHub link needs the repo URL baked in or a relative link that cannot work on Pages — prefer raw. |
| DIFF-09 | **Remember per-README scroll position within a session** | Makes flipping between two READMEs feel like tabs instead of amnesia | LOW | Session-only; reset on close-all. |
| DIFF-10 | **Resizable / wide drawer on desktop** | Wide translation tables benefit from more width; power users can read without horizontal scrolling | MEDIUM | Pointer Events drag handle; persist in `localStorage`; always keep a sensible default. |
| DIFF-11 | **Copy affordances for code blocks and hex values** | Small, cheap, useful for a design-system reference | LOW | Delegated click; polite live-region feedback. |
| DIFF-12 | **Prev/next README navigation inside the drawer** | Lets a visitor sweep all 21 READMEs without closing and hunting | LOW | Order from the manifest; disabled at ends; must `pushState`, not replace. |

### Anti-Features (Commonly Requested, Often Problematic)

Features that seem good but create problems.

| ID | Anti-Feature | Why Requested | Why Problematic | Alternative |
|---|---|---|---|---|
| ANTI-01 | **Runtime markdown parser / npm package** (`marked`, `micromark`, …) | "Just render it in the browser" | Violates the zero-dependency constraint; ships a parser to 23 pages; needs sanitisation; adds runtime error states | Bake at generation with a small house parser in `scripts/lib/` (stock Node). |
| ANTI-02 | **`fetch()`/read the `.md` at runtime** | Keeps the page small | Breaks under `file://` (the project's explicit self-contained constraint), adds loading/error/offline states, and content is invisible to crawlers | Bake rendered HTML into each generated page. |
| ANTI-03 | **Raw HTML passthrough** | "Markdown allows HTML; GitHub renders it" | XSS in the site's own origin from authored/public content; non-deterministic output; breaks the subset promise | Escape everything; render only the whitelisted markdown subset. |
| ANTI-04 | **Full CommonMark/GFM compliance** (footnotes, task lists, autolinks, tables extensions, raw HTML) | "Properly" supporting markdown | Enormous test surface and plugin decisions for a corpus that uses none of it; every extension becomes a rule-map conflict | House subset + explicit "unsupported syntax" tests. |
| ANTI-05 | **Centered modal instead of a drawer on desktop** | Familiar dialog look | Blocks the page, hides which theme you are reading, interrupts (NN/g) | Right drawer with overlay; modal semantics only while open. |
| ANTI-06 | **New tab as the primary interaction** | Zero code | Loses context, shows raw `.md`, no styling/rules | Drawer; keep new tab for modifier-click/no-JS. |
| ANTI-07 | **`iframe` for the README** | Isolation | Unknown height, nested scrolling, no rule styling, poor a11y, second document | Baked HTML in the drawer. |
| ANTI-08 | **Auto-open on hover or focus** | "Feels fast" | Surprising, steals focus, inaccessible, opens random READMEs while tabbing | Open on click/Enter only. |
| ANTI-09 | **Nested drawer-on-drawer** (open a README link from inside the drawer) | "Everything should open in place" | Two focus traps, ambiguous Back order, Esc precedence bugs | One drawer layer; links inside the drawer navigate normally (PROJECT.md rule). |
| ANTI-10 | **In-drawer heading anchors that write to `location.hash`** | GitHub READMEs have heading anchors | The hash **is** the router here; a heading anchor would be parsed as a route, close/reopen the drawer or the viewer, and pollute history | Scroll within the drawer without changing the hash, or encode sections under `#readme/<folder>/<section>`. |
| ANTI-11 | **Scroll hijacking / full-screen overlay on desktop** | "Immersive reading" | Hides the catalogue the reader came from; feels like a navigation, not a peek | Side drawer that leaves the page visible. |
| ANTI-12 | **JS-rendered content with nothing baked** | Simpler template | No-JS users, crawlers and the iframe viewer would see nothing; violates the graceful-degradation constraint | Bake HTML; JS only opens/closes. |
| ANTI-13 | **`pushState` on both open and close** | "Keep the URL honest" | Back reopens the drawer after closing it (history loop) | `pushState` on open; `replaceState`/`history.back()` discipline on close; seed initial entry. |
| ANTI-14 | **Rule styling applied globally** (every hex anywhere, inside code spans/fences) | "More magic" | Styling inside code examples corrupts exactly the snippets people copy; noise in prose | Rules scoped as specified (hex only in table cells), never inside code, one ordered map. |
| ANTI-15 | **Colour-only chips** | Prettier | Unreadable for colour-blind users, unhelpful for copying | Swatch + always-visible hex label. |
| ANTI-16 | **Root-absolute links** (`/components.html`) | Looks clean | Breaks on the project Pages subpath `/kracked_designs/` and under `file://` | Relative paths baked per page location. |
| ANTI-17 | **Search / edit / save inside the drawer** | "It's a document, make it an editor" | Scope creep; editing a generated artefact is meaningless; search duplicates Ctrl+F | Read-only reader; Ctrl+F works. |
| ANTI-18 | **Per-page bespoke reader implementations** | Faster to hack each renderer | Drift across 23 pages, triple the tests, inconsistent behaviour | One shared module, three renderers only emit it. |
| ANTI-19 | **Absolute GitHub links for in-README relative links** | "GitHub renders them" | Turns local assets into network dependencies and breaks `file://` | Keep links relative to the README's folder. |

## Expected behaviour: open / read / close

The contract a good in-place reader should meet. This is the checklist UAT can test directly.

| Moment | Expected behaviour | Failure it prevents |
|---|---|---|
| Click a page-level README link | Drawer opens from the right, content already rendered, URL becomes `#readme/<folder>`, focus lands in the drawer title/close region | Navigation away or a blank flash |
| Modifier/middle click | Browser default (new tab with `README.md`) | Hijacking the user's intent |
| Open a second README while one is open | Content replaces, scroll resets to top, route updates, no second drawer instance | Stacked drawers / stale scroll |
| Read long content | Drawer body scrolls; page behind does not; tables scroll horizontally inside the drawer | Scroll bleed and page-wide horizontal scroll |
| Click a link inside the README | Normal navigation (same tab), resolved against the README's folder | Broken relative links or a drawer-in-drawer |
| Press Esc | Drawer closes; if it was opened from the iframe viewer, the viewer stays open | Closing two layers at once |
| Click the overlay | Drawer closes | Trap with no mouse exit |
| Click the close button | Drawer closes | Touch users stranded |
| Press Back | Drawer closes and the catalogue state is restored; a second Back does not reopen it | History loop / losing the page |
| Press Forward | The same README reopens | Broken router |
| Cold load `#readme/<folder>` | Page loads with the drawer open and no extra history entry; closing leaves the page clean | Back immediately leaving the site |
| Unknown slug | Drawer does not open; the page remains usable | Crash / wrong README |
| Mobile | Full-width sheet, close reachable, safe-area respected, body locked | Sidebar unusable on a phone |
| Keyboard | Tab cycles only inside the drawer; focus returns to the link on close | Focus escaping behind the overlay |
| Screen reader | Announced as a named dialog; headings and tables navigate normally | "Dialog" with no name or a flat text blob |
| JS disabled | Link navigates to the raw `README.md` | Dead links |

## What makes it feel broken

Ranked by how often a reader would hit it and how bad it looks. Each is a concrete test case.

1. **Back doesn't close the drawer (or closes the whole page).** Router loop or one-way hash handling. Fix: `popstate`-only router, seed with `replaceState`, close on route removal.
2. **Focus stays behind the overlay.** Tab goes to cards under the drawer; screen reader reads the page, not the README. Fix: native `<dialog>`/`showModal()` or a tested trap, restore on close.
3. **Scroll bleed on iOS / body stays locked after close.** Fix: refcounted scroll lock shared with the viewer.
4. **Wide tables push the drawer or the page sideways.** 3-column README tables with long cells. Fix: `overflow-x:auto` wrapper, `min-width:0`, wrapped long tokens.
5. **Esc closes the viewer underneath as well.** The viewer's document-level keydown handler also sees Esc. Fix: one owner of Esc per top-most layer.
6. **Raw markdown leaks** (`**bold**`, `| a | b |`, fence markers, `####`). Fix: corpus fixture tests.
7. **Broken relative links inside the drawer** (`references/x.jpg` resolved against the catalogue root instead of the theme folder). Fix: per-page base prefix at bake time.
8. **Reopening a README keeps the old scroll offset** or opens scrolled to the middle. Fix: reset scroll on every open.
9. **No visible close on mobile** (only Esc/backdrop). Fix: always-visible close button.
10. **Chips unreadable** (white text on a pale colour, or colour alone). Fix: contrast-aware label + hex text.
11. **Drawer covers the whole screen on desktop** so the reader loses which theme they were on. Fix: side drawer, not full-screen.
12. **Duplicate history entries**: open pushes, close pushes, Back reopens. Fix: push on open, replace/back on close.
13. **Deep link opens the raw markdown** instead of the drawer (route not recognised on cold load). Fix: route on `DOMContentLoaded` before user interaction.
14. **Two overlays, one scroll lock**: opening the drawer from the viewer then closing the drawer unlocks the page while the viewer is still open. Fix: shared lock counter.
15. **In-drawer anchor click closes the drawer** (hash interpreted as route). Fix: never write section anchors to the hash.
16. **Stale route after close**: URL keeps `#readme/...` so refresh reopens a README the user thought they closed. Fix: route is the single source of truth, close updates it.
17. **Layout shift / flash** when the drawer opens because content is injected after show. Fix: content baked, show synchronously.
18. **The same README link inside the viewer opens a drawer behind the viewer** (z-index/top-layer mistake). Fix: explicit stacking decision; `<dialog>` top layer sits above the custom viewer overlay.

## Rule map: treatments ranked

The rule map is one ordered map of `{ match, render }` applied to the renderer's output (never to raw markdown blindly). It is table stakes that the **mechanism** is single, documented, testable and extensible; the individual treatments rank as follows.

### Rule map table stakes

| Rule need | Why expected | Complexity | Notes |
|---|---|---|---|
| Rules never fire inside fenced/inline code | Code examples are exactly where hex/`CMP-`/paths are meant to be literal | LOW | Apply rules on parsed text nodes outside `code`, or per construct (hex only in table cells). |
| Everything escaped before styling | The repo is public and content is authored elsewhere; a malformed README must never inject markup | LOW | Reuse `esc()`; attributes escaped too. |
| One ordered map, one place to add a rule | PROJECT.md's explicit ask; multiple ad-hoc regex passes drift | LOW | Array of `{ id, where, pattern, render }`; tests per rule. |
| Unknown/unsupported syntax degrades to text, never throws | One bad README must not fail generation | LOW | Renderer returns escaped text for anything unmatched. |
| Deterministic output (stable ordering, no timestamps) | `generate --check` byte-compares all 23 pages | LOW | Same input → same bytes. |

### Rule map differentiators

| Rule | Value | Complexity | Notes |
|---|---|---|---|
| `## Original Prompt` blockquote → prompt box | The prompt is the product's centrepiece | MEDIUM | 21/22 READMEs match; `first_order_ui` also has four `#### Prompt` blocks — decide whether to match them. |
| `#RRGGBB` in table cells → colour chip | 248 occurrences, immediately useful | MEDIUM | Only in table cells (milestone), label always visible. |
| `CMP-0N` → pill linking to `components.html` | 195 occurrences; connects the two surfaces | LOW-MEDIUM | Relative link per page. |
| Statuses → badges | Makes coverage gaps legible | MEDIUM | Vocabulary must be defined first; do not invent statuses not in the data. |
| Page paths → links | One-click from prose to file | MEDIUM | False-positive risk high; restrict to a known list or code-span shapes. |

### Rule map anti-features

| Anti-rule | Why problematic | Instead |
|---|---|---|
| Global regex restyling of every hex/word | Corrupts code samples and prose | Scope by construct and position; skip code. |
| Chaining rules so one rule's output is re-scanned by another | Unpredictable nesting, double-wrapping | Single pass over the map; rules operate on text tokens, not generated HTML. |
| Rules that emit links with root-absolute paths | Breaks Pages subpath and `file://` | Bake a per-page relative prefix. |
| A plugin/registration system for rules | Over-engineering for 5 rules | Plain array in one module; add an entry, add a test. |
| Rule output containing raw HTML from the README | XSS | Rules generate a fixed whitelist of elements with escaped content. |
| Styling statuses that are not data-backed | Lies about coverage | Derive only from `components.json`/manifest vocabulary. |

## Feature Dependencies

```
Baked README HTML
    └──requires──> House markdown renderer
                        └──requires──> README corpus read at generation time
                                            └──requires──> Artifact map / generate --check (existing)

Rule map ──enhances──> Baked README HTML
    └──requires──> Renderer token/construct output
    └──requires──> Per-page relative base path

Right drawer UI
    └──requires──> Baked README HTML
    └──requires──> Focus management (native <dialog> or trap)
    └──requires──> Refcounted scroll lock
    └──requires──> Hash router

Hash router (#readme/<folder>)
    └──requires──> Drawer UI
    └──conflicts──> In-drawer heading anchors (same hash namespace)
    └──coexists with──> Root iframe viewer router (#/<folder>/<page>)
    └──coexists with──> components.html filter script (no history writes there today)

No-JS fallback ──conflicts──> JS-only drawer; resolved by leaving links as real anchors
```

### Dependency notes

- **The root page already has a router.** `scripts/lib/render.mjs`'s `parseHash()` treats `#readme/gundam_ui` as folder `readme`, returns `null`, and `route()` then **closes the viewer**. If the drawer is opened from the viewer's README link, the current router would close the viewer underneath it. The readme route must be recognised before the viewer route on every page that has both.
- **Two overlays on the root page.** The viewer is a custom `#viewer[open]` overlay with `body.style.overflow = "hidden"`, a document-level Esc handler and focus-to-close. A `<dialog>`-based drawer stacks above it in the top layer, but Esc will hit both handlers unless one is guarded, and the scroll lock must be refcounted or shared.
- **`variants.html` pages are deliberately script-free today** (v1.1 decision). READ-01/04/06 add script to all 21. Tests or docs asserting "no script on variants pages" must be updated; the no-JS fallback (READ-02) is what preserves the original promise.
- **`components.html` already has an inline filter script.** The reader script must coexist without shared globals, duplicate ids, or history writes (the filter deliberately has none).
- **README links are everywhere on the 23 pages:** root cards (21), root viewer (`README.md#original-prompt`), root hero (`README.md`, `references/INDEX.md`), each variants page header + row (2 × 21 = 42), and components.html per theme + per CMP source (many). The delegated handler must work identically in all of them.
- **Generation currently takes a manifest, not README text.** `expectedArtifacts(manifest, componentsIndex)` renders from the manifest; baking READMEs means reading files during generation and passing the content through (or pre-reading into a map). `generate --check` still byte-compares all 23 artifacts, so determinism is enforced.
- **Artifact scope decision:** how much README content is baked into each page determines page weight and which deep links resolve. Raw corpus is 233 KB; rendered HTML is larger. Baking all READMEs into all 23 pages multiplies that by 23. Recommended: bake exactly the READMEs a page links to (variants: 1; components: 21 theme READMEs; root: 21 theme READMEs + root README + references INDEX), and define what `#readme/<folder>` does on a page that did not bake that folder (recommended: ignore or open the raw link, and document it).

## MVP Definition

### Launch With (v1.3 first phase)

- [ ] House markdown renderer with corpus fixtures — READ-08 (highest risk, build first)
- [ ] Baked README data plumbed through the shared artifact renderers for all 23 pages — READ-12
- [ ] Drawer shell: open/close/Esc/backdrop, `<dialog>`-based focus trap and restore, refcounted scroll lock, mobile sheet — READ-03/04/05/07/11
- [ ] Link interception with modifier/no-JS fallback preserved — READ-01/02/10
- [ ] Hash route `#readme/<folder>` with `popstate`, cold-load seed, Back/Forward, unknown-slug safety — READ-06/14
- [ ] Rule map mechanism + prompt box + hex chips — the two rules with the most corpus material

### Add After Validation (v1.3.x)

- [ ] CMP pills, status treatments, path links once the status/path vocabularies are defined — DIFF-03/04/05
- [ ] Copy prompt button — DIFF-01
- [ ] "Open raw" escape hatch in the drawer header — DIFF-08
- [ ] Section TOC and encoded section deep links if readers ask for them — DIFF-06/07
- [ ] Per-README scroll memory, copy code/hex, prev/next — DIFF-09/11/12

### Future Consideration (v2+)

- [ ] Resizable/wide drawer with persisted width — DIFF-10
- [ ] URL-synced filter state on `components.html` (existing backlog CATL-22) interacting with the reader route
- [ ] Search inside READMEs (only if the corpus grows much larger)

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---|---|---|---|
| Baked house renderer + corpus tests | HIGH | HIGH | P1 |
| Drawer shell + focus + scroll lock + mobile | HIGH | MEDIUM | P1 |
| Hash route + Back/Forward + cold load | HIGH | MEDIUM | P1 |
| Link interception + no-JS fallback | HIGH | LOW | P1 |
| Shared module across 23 pages + `--check` | HIGH | MEDIUM | P1 |
| Rule map mechanism | HIGH | LOW-MEDIUM | P1 |
| Prompt box + copy | HIGH | MEDIUM | P1/P2 |
| Hex colour chips | HIGH | MEDIUM | P1/P2 |
| CMP pills | MEDIUM | LOW-MEDIUM | P2 |
| Status badges | MEDIUM | MEDIUM | P2 (define vocabulary first) |
| Path links | LOW-MEDIUM | MEDIUM | P3 |
| Section TOC / deep links | MEDIUM | MEDIUM | P3 |
| Open-raw escape hatch | MEDIUM | LOW | P2 |
| Prev/next, scroll memory, copy code | LOW-MEDIUM | LOW | P3 |
| Resizable drawer | LOW | MEDIUM | P3 |

**Priority key:** P1 must ship in v1.3; P2 should ship in v1.3 if the phase budget allows; P3 defer.

## Open Questions Planning Must Resolve

1. **Baking scope and deep-link contract** per page (all READMEs everywhere vs only linked ones). This determines page weight, route behaviour and tests.
2. **Overlay stacking on the root page**: drawer above viewer (recommended, `<dialog>` is top layer) vs viewer closes when the drawer opens. Decide the Esc owner and scroll-lock ownership.
3. **Images**: render safely, render as a link, or explicitly drop (2 occurrences; not in the stated subset).
4. **`#### Prompt`**: does the prompt-box rule match only `## Original Prompt` or any prompt heading followed by a blockquote? `first_order_ui` has four extra prompt blocks.
5. **Status vocabulary**: which exact tokens appear in READMEs and where the status data comes from. Without this, DIFF-04 cannot be specified.
6. **Path rule scope**: known-path list vs code-span shape vs regex. False positives are the risk.
7. **Native `<dialog>` vs custom drawer**: `<dialog>` is recommended (focus trap, inert, Esc, top layer are browser-provided); confirm it can be styled as a right sidebar with `closedby`/backdrop click and that `cancel`/`close` events sync the hash.
8. **`variants.html` becomes scripted**: record the decision reversal and update any "script-free" assertions.
9. **Route grammar edge cases**: `#readme/<folder>` vs `#/<folder>/<page>` precedence, trailing slashes, unknown folders, and what happens to the hash when the drawer closes (replace vs back).
10. **No-JS fallback target**: raw `README.md` (current href) vs GitHub-rendered URL. Raw keeps it local and honest; GitHub is prettier but a network dependency.
11. **Page weight acceptance**: how large may a generated page become before the approach is reconsidered?

## Sources

- W3C WAI-ARIA Authoring Practices Guide, **Dialog (Modal) Pattern** (focus enters dialog, Tab containment, Esc closes, focus returns to invoker, `aria-modal`, `aria-labelledby`, omit `aria-describedby` for structured content): https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/ — HIGH
- MDN, **`<dialog>` HTML dialog element** (`showModal()` gives modal semantics, inert background, Esc; `closedby` light dismiss; `::backdrop`; `cancel`/`close` events; `autofocus` guidance; `inert`): https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog — HIGH
- NN/g, **Modal & Nonmodal Dialogs: When (& When Not) to Use Them** (modals interrupt, block context, cause forgetting; nonmodal for non-critical reading/context switching): https://www.nngroup.com/articles/modal-nonmodal-dialog/ — HIGH for the distinction, MEDIUM for applying it to this site (no user testing)
- Repository corpus survey, 2026-12-07: 22 READMEs, 233,261 bytes; 693 table rows, 727 inline code, 480 bold, 248 hex colours, 195 CMP ids, 147 hr, 43 blockquotes, 37 nested bullets, 29 ordered lists, 25 relative links (0 external, 0 anchors), 18 italics, 8 h4+, 8 fenced code blocks, 2 images, 0 raw HTML tags; 21 `## Original Prompt` headings + 4 `#### Prompt` in `first_order_ui` — HIGH
- Existing generated surfaces: root `index.html` (21 card README links + hero README/references links + viewer `README.md#original-prompt`), 21 `variants.html` (2 README links each), `components.html` (per-theme README links and per-CMP source links) — HIGH
- `scripts/lib/render.mjs` router (lines 385–521): `parseHash()` on `#/<folder>/<page>`, `pushState` on open, `popstate`-only routing, `replaceState` seed, `body.style.overflow` lock, document-level Esc/arrow handler, focus-to-close and last-focus restore — HIGH
- `scripts/lib/artifacts.mjs`: one artifact map for all 23 generated pages, byte-compared by `generate --check` — HIGH
- PROJECT.md v1.3 target features and constraints (house subset, no raw HTML passthrough, rule map, drawer accessibility, page weight accepted, zero npm deps) — HIGH
- No user testing, analytics or search-index data exists for this site; all behavioural expectations above are convention-backed (APG/MDN/NN/g + GitHub README norms), not measured. Web search was unavailable during this research; claims were grounded in fetched official docs and direct corpus inspection.

---

*Feature research for: kracked_designs v1.3 Reader (in-place markdown drawer)*
*Researched: 2026-12-07*
