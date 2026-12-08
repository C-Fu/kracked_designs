# Phase 23: Reader TOC & In-README Search - Research

**Researched:** 2026-12-08
**Domain:** In-drawer navigation and in-place search inside the shared vanilla-JS README reader (static catalogue, zero dependencies)
**Confidence:** HIGH - every claim below is grounded in the shipped reader, renderer and test source read during this pass

## Objective

Answer "what do I need to know to PLAN Phase 23 well?" for READ-04 (a table-of-contents nav in
the drawer) and READ-05 (search within the opened README), under the locked decisions
`23-CONTEXT.md` D-01..D-06 and the approved `23-UI-SPEC.md`.

Requirement text (`.planning/REQUIREMENTS.md`):

- **READ-04:** A table-of-contents nav inside the drawer for long READMEs
- **READ-05:** Search within the opened README

## Codebase Findings

### 1. The reader is one shared module embedded on 23 pages

`scripts/lib/reader.mjs` ships `READER_CSS` (line 16), `renderReaderShell()` (69-81),
`renderTemplateStore()` (95-116), `inlineScript()` (124-130), `READER_CORE_JS` (264-536) and
`README_ROUTE_JS` (543-564). The drawer shell is one `<dialog id="reader">` with a
`<header class="reader-bar">` and a single scrolling `<div class="reader-body" id="reader-body">`
- the search strip must be a `flex:none` sibling between them (UI-SPEC geometry lock), and the TOC
the body's first child.

Where it is embedded today:

| Page | Script composition | Source |
|------|--------------------|--------|
| root `index.html` | `inlineScript(READER_CORE_JS)` only (the root CLIENT_JS owns routing) | `render.mjs` 135-139, 283 |
| `components.html` | `inlineScript(READER_CORE_JS, README_ROUTE_JS)` | `components.mjs` 814-816 |
| 21 × `<theme>/variants.html` | `inlineScript(READER_CORE_JS, README_ROUTE_JS)` | `variants.mjs` 139-141 |

Every page gets identical TOC/search behaviour by construction because it lives in
`READER_CORE_JS`; no page renderer needs a change (D-06).

### 2. `READER_CORE_JS` state and seams

- One guarded IIFE; element refs at the top (`dialog`, `title`, `badge`, `closeBtn`, `body`) and a
  `return` when any is missing (264-272).
- Ordered template store `templates` keyed by `data-readme` (276-280).
- Overlay stack (`pushSurface`/`popSurface`/`topSurface`, 290-292), refcounted scroll lock
  (335-353), pointer-tracking backdrop dismiss (482-494).
- `routeUrl(key, section)` (294-298) is the single URL builder: `#readme/<encodeURIComponent(key)>`
  plus `/<encodeURIComponent(section)>`. TOC entry hrefs must reuse it (the heading ids are
  slug-safe anyway, so encoding is a no-op in practice).
- `writeRoute`/`pushEntry`/`replaceEntry` (309-321) are the only history writes; the existing
  body section-link handler (509-523) already owns in-drawer section navigation and calls
  `replaceEntry(...)` plus `revealSection(...)` - the TOC must ride it, never add a writer.
- `revealSection(section)` (399-418) removes a stale notice, finds `[id]` targets in the body and
  scrolls with `block:"start"`; unknown sections get the `.reader-notice` copy.
- `openReader(key, section, trigger, mode)` (420-454) clones `tpl.content`, derives the title,
  classifies `content`/`empty`/`missing`, shows the modal, writes the route, focuses the close
  button, reveals the section and dispatches `kd:reader-open`.
- `closeSurface()` (456-468) closes the dialog, pops the surface, unlocks scroll and restores
  focus; `guardEscape` (470-473) `stopImmediatePropagation()`s Escape while open and the dialog
  `cancel` handler (475-478) `preventDefault()`s and dismisses through the stack.
- `parseHash` is interpolated into both scripts with `${parseHash.toString()}` (274, 548) - the
  established pattern for shipping pure, unit-tested logic inside the inline script.

### 3. Heading ids already exist and are unique

`scripts/lib/markdown.mjs` emits `<h{level} id="{slug}">` (779-781) from `createSlugger()`
(36-46): lowercase GitHub-style base slug, duplicates suffixed `-1`, `-2` in document order.
In-content `#slug` links are rewritten to `#readme/<key>/<slug>` by `sanitizeHref` (601-617),
the same grammar `parseHash` decodes. The TOC therefore needs no re-parse: it reads `id` +
`textContent` from the cloned `h2`-`h4` elements (the README `h1` is the drawer title).

### 4. Test surface and existing pins

`scripts/lib/reader.test.mjs` (37 tests) is a string/table harness, no DOM:

- `READER_CSS` invariants: geometry (45-57), no self `display` override (59-63), markdown rule
  map verbatim (91-93), no bare-tag selector leakage (95-101), **exact 4-size/2-weight type
  scale** (103-110), heading rules (112-117), local table/pre scroll + wrap (119-124), entry-only
  motion **plus the retired pin** `!READER_CSS.includes('var(--accent)')` (126-131).
- `renderReaderShell` hooks/escape (65-89); template store (133-164); `inlineScript` (166-179).
- `READER_CORE_JS` structure: parses + guarded IIFE (181-193), **no innerHTML family, exactly one
  push/replace/back** (195-211), overlay stack/Esc routing (213-229), refcounted lock (231-248),
  backdrop (250-255), three states + DOM copy (257-268), route bridge (292-296).
- `README_ROUTE_JS` (270-290); `parseHash` union table + source shipment (328-369); one-writer
  rules (371-377); dismiss (379-390); **body section links replace, never push** (392-400);
  failure copy (402-411); corpus/title/template/anchor units (413-508).

The retired pin at 126-131 is the one Phase 23 supersedes: the UI-SPEC gives `--accent` two new
semantic jobs (match fill, TOC-active rail) and requires an **allowlist assertion** in its place,
in the same change that first uses the token.

### 5. Artifact pipeline and the byte baseline

- `expectedArtifacts` (`artifacts.mjs` 59-74) generates 26 files: `index.html`, `catalogue.json`,
  `components.json`, `components.html`, `theme-preview.html` and 21 `variants.html`.
- Phase 23 changes only reader output, so `index.html`, `components.html` and all 21
  `variants.html` regenerate (23 pages); `catalogue.json`, `components.json` and
  `theme-preview.html` must stay byte-identical.
- `scripts/lib/byte-baseline.test.mjs` pins the 24 pre-existing artifacts to the v1.3 fixture
  `scripts/lib/fixtures/v13-artifact-baseline.json` (plus an `index.html` single-hunk exception,
  lines 104-114 and 143-151). A deliberate reader change therefore requires a **reviewed baseline
  refresh** (`KD_RECORD_BASELINE=1`), and the record block's provenance text (v1.3 wording,
  hardcoded `sourceCommit`) must be made truthful for the refresh - otherwise the suite stays
  green while the fixture lies.
- Measured at planning time (2026-12-08, tree carrying concurrent uncommitted work from other
  sessions): full suite **403 tests, 401 pass, 2 expected skips, 0 fail**; `reader.test.mjs` 37/37.
  The v1.4-close baseline documented in STATE.md is 362. The plan must not hardcode a count that
  another phase can raise: gate on zero failures beyond the two expected skips.

## Architectural Responsibility Map

| Capability | Primary tier | Where |
|------------|--------------|-------|
| Shell markup + scoped CSS | Static build (string composer) | `renderReaderShell`, `READER_CSS` |
| TOC derivation, nesting, active tracking | Browser client script | `READER_CORE_JS` |
| Search matching, marking, cycling, status | Browser client script | `READER_CORE_JS` |
| Section hash history | Browser, existing single writer | body click handler -> `replaceEntry` |
| Invariant tests | Node test runner (no DOM) | `reader.test.mjs` |
| Artifact regeneration + byte baseline | Stock-Node CLI + fixture | `scripts/catalog.mjs generate`, `byte-baseline.test.mjs` |

## Design Decisions Locked by the Inputs

| Topic | Decision | Source |
|-------|----------|--------|
| TOC source | Cloned template `h2`-`h4`, existing ids + `textContent`, nested by level | D-01 / UI-SPEC |
| TOC form | `<details>` summary `Contents (N)`, open iff `1 <= N <= 10`, omitted at 0 | D-01 / UI-SPEC |
| TOC click | Scroll + `replaceState` section + active entry, via the existing handler | D-02 / UI-SPEC |
| Active section | One IntersectionObserver per open session, `root` = body, `rootMargin: "0px 0px -70% 0px"`, `threshold: 0` | D-02 / UI-SPEC |
| Search matching | Case-insensitive substring over cloned text nodes, per text node, non-overlapping | D-03 / UI-SPEC |
| Highlight | `<mark data-reader-match>` in the clone via TreeWalker; clear unwraps + `normalize()` | D-04 / UI-SPEC |
| Cycling | Prev/next wrap; steppers disabled iff zero matches | D-03 / UI-SPEC |
| Esc order | Input with text: clear (preventDefault + stopPropagation). Empty: fall through to the Phase 13 stack | D-05 / UI-SPEC |
| Scope | `reader.mjs` only; template source immutable; no viewer changes | D-06 / UI-SPEC |
| Accent | `--accent` allowed only in the match fill and TOC-active rail; the Phase 13 pin is replaced by an allowlist in the same change | UI-SPEC supersession |

## Recommended Implementation Approach

### 1. A pure-helper seam, shipped like `parseHash`

Declare small ES5 functions at module top level, export them for `node:test`, and interpolate
`${helper.toString()}` into `READER_CORE_JS`. This is the only way to unit-test the logic with no
DOM and no dependency, and it mirrors the shipped `parseHash` precedent.

Planned helpers (all self-contained, no outer references):

| Helper | Contract |
|--------|----------|
| `readerTocEntries(headings)` | Array-like of heading elements -> `[{ level, id, text }]`: only `H2/H3/H4`, skip an empty/missing id, `textContent.trim()` with the id as fallback label |
| `readerTocNest(entries)` | `[{ entry, children }]` - an entry of level k nests under the nearest preceding entry with a smaller level (a skip h2->h4 nests directly) |
| `readerTocOpen(count)` | `count >= 1 && count <= 10` |
| `readerMatchRanges(text, query)` | `[{ start, end }]` - trim + lowercase the query once, non-overlapping left-to-right `indexOf`; `[]` for an empty query or no match |
| `readerMatchLabel(query, count)` | `""` when the trimmed query is empty; `"No matches"` at 0; `"1 match"`; `"{N} matches"` |
| `readerStepIndex(index, count, delta)` | Wrapping index `((index + delta) % count + count) % count`; `-1` when count is 0 |

**Hard constraint on helper source:** `READER_CORE_JS` is a `String.raw` template literal, so a
helper's source is pasted into it. Helpers must contain **no backticks and no `${`** (no template
literals, no such string content), or the reader module itself fails to parse. Keep them
`var`/`function` ES5, consistent with the rest of the core.

### 2. TOC in the core

State: `tocEl`, `tocLinks` (parallel arrays with headings), `tocObserver`.

- `buildToc(key)`: run **before** the TOC is inserted (derive from the clone only), create
  `<details class="reader-toc">`, summary `Contents (N)`, `<nav class="reader-toc-nav"
  aria-label="README sections">`, nested `<ul class="reader-toc-list">`; each entry is
  `<a class="reader-toc-link" href=routeUrl(key, entry.id)>label</a>` built with
  `createElement`/`textContent`/`setAttribute`; set `details.open = readerTocOpen(n)`; omit the
  block at n = 0; insert with `body.insertBefore(tocEl, body.firstChild)`.
- `activateToc(index)`: remove `aria-current` from every link, set `aria-current="location"` on
  exactly one (or none for -1).
- `observeToc()`: guarded on `typeof IntersectionObserver === "function"`; observe each heading;
  in the callback recompute from geometry - first heading whose rect intersects the band
  (`rect.bottom > rootTop && rect.top - rootTop < 0.3 * body.clientHeight`), else the last heading
  with `rect.top <= rootTop`, else none. Recomputing is simpler and more deterministic than
  bookkeeping `isIntersecting` deltas. No fallback listener when IO is absent (documented
  degradation: TOC renders and navigates, no active indication).
- `revealSection` gains one call to a TOC-only `activateTocForSection(section)` after the scroll,
  so cold deep links and TOC clicks highlight immediately and IO maintains it afterwards. The
  helper no-ops when no observer exists.
- `teardownReaderUi()`: disconnect and null the observer, drop the TOC element, reset search.
  Called at the start of every `openReader` and from `closeSurface`.

### 3. Search in the core

State: `marks` (array), `matchIndex`.

- `collectTextNodes()`: `document.createTreeWalker(body, NodeFilter.SHOW_TEXT, null)`, collect
  first (never mutate mid-walk), skipping nodes whose parent element matches
  `.reader-toc, mark[data-reader-match]` via `closest`.
- `markTextNode(node)`: ranges from `readerMatchRanges`; build a DocumentFragment of
  before-text / `<mark data-reader-match>` (textContent = matched slice) / after-text and
  `replaceChild` the fragment for the node. No `innerHTML`, no template access.
- `clearMarks()`: replace every mark with a text node, then `body.normalize()` (merges the
  restored text back), reset `marks`/`matchIndex`.
- `resetSearch()`: `clearMarks()` + input value `""` + count `""` + steppers disabled.
- `runSearch()`: `clearMarks()`; trimmed query empty -> idle (no count, no steppers); else mark
  every collected node, re-query the marks in document order, set the count via
  `readerMatchLabel`, enable steppers when non-empty, activate the first match.
- `activateMatch(index)`: remove `data-reader-match-active` from the previous mark, set it on the
  wrapped index, `scrollIntoView({ block: "center" })`.
- `cycle(delta)`: `activateMatch(readerStepIndex(matchIndex, marks.length, delta))`.
- Listeners: input `input` -> `runSearch`; input `keydown` -> Escape (only when
  `searchInput.value !== ""`: `preventDefault()` + `stopPropagation()`, `resetSearch()`, keep
  focus) and Enter/Shift+Enter -> cycle; stepper clicks -> cycle.
- Missing/empty states set `searchRow.hidden = true`; content sets it false. The CSS rule
  `.reader-search[hidden]{display:none}` is required because the row is `display:flex`.

### 4. Esc order interaction

The input listener runs during bubbling before the document-level `guardEscape`. Stopping
propagation only when the input has text keeps the documented order deterministic: clear first,
then (empty input) the native `cancel` event reaches the Phase 13 stack. `guardEscape` must keep
its no-`preventDefault` shape.

## Validation Architecture

`nyquist_validation_enabled` is false for this project, so no VALIDATION.md is produced. The
plan-level verification story:

- **Unit invariants (Node, no DOM):** the helper tables above; helper sources ship in the core;
  TreeWalker scope; mark/clear mechanics; steppers; Esc order; no innerHTML; no new history
  writer; template never written; IO options; teardown.
- **CSS invariants:** exact type scale and weights still pass; the accent allowlist replaces the
  retired pin; search row `flex:none`, `.reader-search[hidden]` rule, mark rules add no
  font-size/weight.
- **Page-level:** existing render/variants/components pins keep passing because script
  composition and counts do not change.
- **Artifact acceptance:** regenerate 23 reader pages; `catalogue.json` / `components.json` /
  `theme-preview.html` byte-identical; byte-baseline fixture refreshed with truthful provenance;
  `generate --check` green.
- **Browser UAT (Playwright MCP over plain HTTP, house precedent Phases 10/11/13/14/15):** TOC
  click/scroll/active, deep link, IO on scroll, search count/wrap/no-match, Esc order, reset on
  reopen, identical behaviour on root/components/variants, template immutability, focus trap,
  320 px no horizontal scroll, viewer undisturbed underneath. Rows recorded in the SUMMARY;
  unconfirmed rows are honestly recorded as backstops, never claimed passed.

## Edge Coverage (spec-less fallback)

No phase SPEC exists, so the deterministic edge probe ran over READ-04/READ-05
(`edge-probe.cjs`, this pass). Both requirements classified `unclassified` -> `status:
unresolved`, `coverage: { applicable: 2, resolved: 0, unresolved: 2 }`. Per the protocol these
are surfaced as flagged assumptions, never auto-resolved; the UI-SPEC's UI Considerations
(empty / partial / overflow / long-text / zero-one-many) supply the concrete edge coverage that
lands in `must_haves`.

## Risks and Pitfalls

1. **`String.raw` interpolation breakage** - a backtick or `${` in a helper's source kills
   `reader.mjs` at import. Keep helpers template-literal-free; `new Function(READER_CORE_JS)`
   catches syntax, but the import itself fails first.
2. **Double-marking** - the TreeWalker must skip existing `mark[data-reader-match]` and the TOC
   subtree, and every query must clear first; otherwise marks nest and the count inflates.
3. **Mutating while walking** - collect text nodes first, then replace; never `splitText` during
   `nextNode()`.
4. **Template mutation** - only `tpl.content.cloneNode(true)` is ever touched; no
   `content.appendChild/textContent/...` on the template.
5. **A second history writer** - TOC entry clicks must ride the existing body section handler
   (`replaceEntry`); search must write nothing. Keep `history.pushState(`/`replaceState(` counts
   at exactly 1/1.
6. **IO leaks** - disconnect on close *and* before every re-open; a callback firing after
   teardown must no-op (guard on the observer variable).
7. **IO fallback scope creep** - no scroll-math fallback listener when IntersectionObserver is
   absent; documented degradation only.
9. **TOC self-inclusion** - derive entries before inserting the TOC (and never match the drawer
   header h2, which is outside the body anyway).
10. **Accent pin** - the old `!includes('var(--accent)')` assertion must be replaced by the
   allowlist in the same change that first uses the token; leaving it fails the suite, deleting
   it without a successor violates the retired-pin rule.
11. **Type-scale pin** - new CSS may only use 12/14/16/32 px and 400/600; `font:inherit` is fine
   (the test only reads `font-size`/`font-weight` declarations).
12. **Byte-baseline drift** - regeneration changes 23 pinned artifacts; refresh the fixture and
   its provenance text deliberately, never weaken the test.
13. **Esc regression** - the input handler must not `preventDefault` when the input is empty, or
   the native cancel (drawer dismiss) stops working.
14. **`revealSection` coupling** - adding the TOC as the body's first child must not break the
   `[id]` lookup (TOC nodes carry no ids) or the notice insertion.
15. **Concurrent dirty tree** - this repo is shared; gates must be scoped to the files this phase
   owns (`git diff --exit-code -- catalogue.json components.json mockups.json themes.json`,
   explicit HTML path checks), never `git status`-wide assertions.

## Open Questions (RESOLVED)

1. **Where does the search strip live in the DOM?** RESOLVED: between the header and
   `.reader-body`, as a `flex:none` child of `.reader-panel` (UI-SPEC geometry lock).
2. **How is the TOC active entry maintained?** RESOLVED: one IntersectionObserver per open
   session, `root` body, `rootMargin: "0px 0px -70% 0px"`, `threshold: 0`; geometry recompute on
   callback; immediate `aria-current` on reveal; no fallback listener without IO.
3. **How is search testable without a DOM?** RESOLVED: pure helpers interpolated into the core
   exactly like `parseHash`, with string-level invariants for the DOM half and browser UAT for
   real pointer/focus/scroll behaviour.
4. **What replaces the Phase 13 accent pin?** RESOLVED: a selector allowlist assertion that
   `var(--accent)` appears only in `.reader-body mark[data-reader-match]` and
   `.reader-toc-link[aria-current="location"]`, with both required present.
5. **What is the artifact blast radius?** RESOLVED: the 23 reader-embedding pages regenerate;
   `catalogue.json`, `components.json` and `theme-preview.html` stay byte-identical; the v1.3
   byte-baseline fixture is refreshed as a reviewed change.
