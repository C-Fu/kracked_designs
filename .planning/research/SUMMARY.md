# Project Research Summary

**Project:** kracked_designs
**Domain:** Static generated-catalogue site (zero-dependency Node generators → committed HTML artifacts → GitHub Pages branch deploy), adding an in-place markdown reader
**Milestone:** v1.3 Reader
**Researched:** 2026-12-07
**Confidence:** HIGH for the approach and pipeline integration; MEDIUM for client-history edge cases, rendered page weight and assistive-tech behaviour

## Executive Summary

kracked_designs v1.3 adds an in-place README reader to a site that is already fully static and generated: 23 HTML pages are produced by pure Node renderers from a manifest, byte-checked by `generate --check`, and served by GitHub Pages with no build step. All four research streams converge on one shape. Render the house markdown subset at generation time, bake each fragment into an inert `<template data-readme="<key>">`, and open a native `<dialog>` drawer that clones the template on demand. Extend the existing `#/` grammar to `#readme/<key>[/<section>]` with `popstate` as the only listener. No npm package, framework, bundler or build step is added at any point; the new code is three pure modules (`html.mjs`, `markdown.mjs`, `reader.mjs`) plus platform APIs.

The main risk is not library choice. It is the long tail of the real README corpus and the interaction between two overlays that share one history stack, one Esc key and one scroll lock. Corpus evidence says the renderer must handle 693+ table rows, multi-line bold, fenced code, nested lists, bare pipes in tables, intraword underscores, and links that resolve differently on the root page than on a per-theme page. The rule map must run on tokens before serialization, never as regex replacement over rendered HTML. The drawer should take the platform's modal semantics (`showModal()`) instead of hand-rolling a focus trap, and the root viewer's `close()` must be split so route-driven closes never write history.

Recommended build order: escape leaf → markdown renderer and rule map → reader module → variants integration → components integration → root integration (router union and viewer coexistence) → gate. The decisions requirements must settle before planning are baking scope, code-span rule contexts, `<dialog>` vs custom drawer, dismiss history semantics, whether the root README and `references/INDEX.md` join the reader corpus, and whether the status rule ships with zero matches today.

## Key Findings

### Recommended Stack

**No stack addition in the dependency sense: zero new npm packages, zero new Node built-ins.** The only new technologies are browser platform APIs that are Baseline widely available, plus roughly 300 lines of hand-written Node ESM. Node's standard library has no markdown parser (verified on v26.13.1: no built-in matches `/mark|md/i`), so the renderer is hand-written.

- **Hand-rolled markdown pipeline** (`scripts/lib/markdown.mjs`) — line-based block tokenizer (fence → heading → table lookahead → blockquote → list → hr → paragraph) plus a recursive inline scanner (code span → link/autolink → strong → emphasis → escape → plain run). Rejects vendored parsers, regex-replace pipelines and full CommonMark.
- **`<template>` + `cloneNode(true)`** — transports baked README fragments inertly: no live ids, no focusables, no eager assets, no `innerHTML`.
- **`<dialog>` + `showModal()` + `::backdrop`** — drawer element, overlay and modality. The platform supplies top-layer stacking, background inertness, focus containment, Esc dismissal and initial focus. No focus-trap library, no polyfill.
- **History API** (`pushState`, `replaceState`, `popstate`, `history.state`) — deep-linkable drawer state extending the existing hash router.
- **Stock Node ESM built-ins only** (`node:fs/promises`, `node:path` with `posix` for URLs, `node:test`, `node:assert/strict`) and `new Function(scriptText)` as the no-DOM inline-script parse check.

Existing stack (unchanged and not re-researched): GitHub Pages branch deploy from `master` / `(root)` with `.nojekyll`, vanilla HTML/CSS/JS inline per page, pure render modules in `scripts/lib/*.mjs`, one artifact map driving 25 artifacts, byte gate via `generate --check`.

### Expected Features

The corpus survey covered 22 READMEs (root + 21 themes, 233,261 B) and the root hero's `references/INDEX.md` link. Table rows dominate (693), followed by inline code (727), bold (480), hex colours (248), CMP ids (195), horizontal rules (147), blockquotes (43), nested bullets (37), ordered lists (29), links (25, all relative), italics (18), h4 headings (8, all in `first_order_ui`), fenced code (4 blocks, root only), images (2) and zero raw HTML tags. The stated house subset understates the real corpus: nested lists, h4 and images all occur.

**Must have (table stakes):**
- Page-level markdown links open in place, delegated, with modifiers/middle-click passed through to the browser (READ-01)
- Real anchors stay real anchors: no-JS fallback, copy-link, open-in-new-tab (READ-02)
- Visible close button + Esc + click-outside (READ-03)
- Focus enters the drawer, is trapped while open, returns to the invoking link (READ-04)
- Background scroll locked; drawer body scrolls independently; each open starts at the top; lock refcounted with the viewer (READ-05)
- Hash-routed deep link with working Back/Forward and a cold-load seed that adds no duplicate entry (READ-06)
- Mobile full-width sheet with a reachable close control and safe-area handling (READ-07)
- Baked renderer covers the real house subset, everything escaped, no raw HTML passthrough (READ-08)
- Readable tables and code in a narrow column (horizontal scroll inside the drawer) (READ-09)
- Links inside rendered markdown stay normal anchors resolved against the README's folder (READ-10)
- Drawer titled/labelled with semantic headings and tables (READ-11)
- One shared implementation across all 23 pages, deterministic, covered by `generate --check` (READ-12)
- Instant open with no spinner or loading state (READ-13)
- Deterministic README identity and safe unknown-slug handling (READ-14)

**Should have (differentiators):**
- Prompt box for the original prompt, with a Copy button (DIFF-01)
- Hex colour chips with the hex text always visible (DIFF-02)
- CMP id pills linking to the component index (DIFF-03)
- Status treatments once the vocabulary is defined (DIFF-04)
- Page-path tokens as links, restricted to a known vocabulary (DIFF-05)
- In-drawer section navigation/TOC and encoded section deep links (DIFF-06/07)
- "Open raw" escape hatch in the drawer header (DIFF-08)
- Session scroll memory, copy code/hex, prev/next README navigation (DIFF-09/11/12)
- Resizable/wide drawer with persisted width (DIFF-10)

**Defer (v1.3.x / v2+):**
- Status badges until a real status vocabulary exists in READMEs (today: 0 tokens)
- Path links until a known-path list or code-span shape is agreed
- Section TOC, deep links, scroll memory, prev/next, copy affordances
- Resizable drawer, URL-synced filter state, search inside READMEs

### Architecture Approach

v1.3 adds no new artifact and no new CLI command. It changes the inputs and contents of the existing renderers. `expectedArtifacts(manifest, componentsIndex, readmes)` gains a second corpus input threaded exactly like `componentsIndex`; the CLI loads the README corpus once and captures it in the render closures so `render(manifest)` stays pure. The 25-artifact count, orphan scan and `catalogue.json`/`components.json` bytes must not change.

**Major components:**
1. **`scripts/lib/html.mjs`** (new leaf) — `esc()` moved out of `render.mjs` and re-exported there, so `markdown.mjs` and `reader.mjs` can escape without creating an import cycle. Zero byte diff when extracted.
2. **`scripts/lib/markdown.mjs`** (new pure module) — block parser, inline scanner, GitHub-compatible slugger, per-page link rewriting (`path.posix.relative`), and the ordered `RULE_MAP` with a single-pass scanner contract. Imports only `html.mjs`.
3. **`scripts/lib/reader.mjs`** (new shared UI module) — `READER_CSS`, `renderReaderShell()`, `renderReadmeStore()`, `READER_CORE_JS` (open/close, dialog behaviour, template clone, focus, scroll lock, `kd:reader-open` event), `README_ROUTE_JS` (minimal readme-only router), and `inlineScript(...parts)`.
4. **`scripts/lib/render.mjs`** (modified) — root page: 22 templates (`root` + 21 themes + `references` recommended), drawer shell, `data-readme` triggers on hero/card/viewer links, `parseHash()` becomes a discriminated union, `route()` dispatches viewer vs readme, and `close()` splits into DOM teardown and history mutation.
5. **`scripts/lib/variants.mjs`** (modified) — one template per theme, `data-readme` links, one composed script; retires the script-free property deliberately.
6. **`scripts/lib/components.mjs`** (modified renderer only) — 21 templates, `data-readme` links, script composed as `inlineScript(READER_CORE_JS, README_ROUTE_JS, COMPONENTS_FILTER_JS)`; `buildComponentIndex` and `components.json` bytes untouched.
7. **`scripts/lib/artifacts.mjs` + `scripts/catalog.mjs`** (modified) — thread the corpus; byte gate and write paths unchanged.

Router grammar is unambiguous by construction: `FOLDER_RE` requires every theme folder to end in `_ui`, so no folder can literally be `readme`; `#grid` and components section anchors never start with `readme/`. One router per page, `popstate` only, canonical `#readme/<key>[/<section>]`.

### Critical Pitfalls

Top risks pulled from the 24 documented pitfalls (full list in PITFALLS.md):

1. **README text reaches the page as live HTML** (escaping hole) — one `esc()` for every text and attribute context, escaping `&` first; injection fixtures for `<script>`, quotes, `javascript:` links, `</script>`; never strip tags (escape, don't strip).
2. **The rule map runs as regex replacement over rendered HTML** — apply rules to tokens before serialization, give each rule an explicit scope and validated capture, fixed class allowlist, idempotence test. Hex/CMP must be allowed inside code spans per corpus evidence (see contradictions below), but never inside `<pre>`/fences.
3. **Router collision and history bounce** — `#readme/...` currently parses as folder `readme` and closes the viewer; `close()` pushes history during `popstate`. Parse with an ordered tagged grammar (`readme` first), split `close({push})`, never add `hashchange` next to `popstate`, test the full Back/Forward matrix.
4. **Two overlays share one Esc handler, one focus trap and one scroll lock** — one overlay manager consulting only the top of the stack; refcount the scroll lock; `showModal()` supplies inertness and focus containment; decide explicitly whether the viewer stays open under the drawer or closes (see open decisions).
5. **Everything baked into one DOM at once** — hidden `<section>` stores create duplicate ids, eager image loads and wrong anchors. Use one `<template>` per README, clone one at a time, namespace generated ids with the folder, and never bake ids that don't need anchors.

Additional high-value watch-outs: relative URLs baked once and reused at different page depths (rewrite per page); interception eroding the no-JS fallback or hijacking modifier clicks (intercept only baked `a[data-readme]`); a line-based parser breaking on the real corpus (multi-line bold, fences, nested lists, multi-line quotes, tables requiring delimiter lookahead); emphasis/underscore precedence; slug mismatch with existing deep links (`#original-prompt`, `#the-prompt-formula`); determinism/test churn (normalize CRLF/BOM, memoize, update old invariants deliberately rather than deleting them).

### Cross-Research Contradictions Resolved

| Contradiction | Positions | Resolution |
|---|---|---|
| Token rules inside code spans | ARCHITECTURE and FEATURES say rules never run inside code; STACK and PITFALLS measure 266/342 hex and 196/196 CMP tokens inside backticks | **Per-rule `contexts` opt-in.** Structural markdown (emphasis, links) stays outside code; hex/CMP/page rules may opt into inline code spans; fenced blocks stay opaque. A text-only design makes CMP styling match 0 tokens. Requirements confirms. |
| Drawer dismissal history | STACK prefers guarded `history.back()`; ARCHITECTURE recommends `replaceState` for the new drawer; FEATURES/PITFALLS demand never pushing on close | Both agree on push-on-open and no push-on-close. Pick one: guarded back preserves the pre-drawer view; `replaceState` is simpler and loses it. Requirements decides. |
| Viewer under drawer | STACK keeps the viewer open underneath; ARCHITECTURE closes it via `kd:reader-open`; FEATURES wants the drawer above the viewer with one Esc owner | Unresolved. Either keep both open (refcounted lock, Esc scoped to the top layer) or make them mutually exclusive (close viewer without a history write). Must be decided before root integration. |
| Section grammar | STACK/ARCHITECTURE: `#readme/<key>/<section>`; PITFALLS' test list shows `#readme/gundam_ui#original-prompt` | Slash form is canonical (matches the existing `#/<folder>/<page>` grammar). The nested-anchor form is only a parser edge case to tolerate or reject explicitly. |
| Images in README | STACK: link-only; FEATURES: support a safe `<img>` or a link; PITFALLS: consider link or lazy `<img>` | Link-only is recommended (2 occurrences; references are 100 MB+). Requirements confirms. |
| Hex rule scope | FEATURES: table cells only; STACK: all text + code contexts | Evidence favours broader scope (most hex is in table cells *and* code). Table-only would still cover 216, but misses prose hex. Requirements decides. |
| `references/INDEX.md` in the corpus | STACK recommends including it as key `references`; PITFALLS treats it as "not a baked README" that must still navigate | Open. Including it satisfies "every markdown link"; excluding it keeps the corpus to READMEs but leaves one link navigating raw. Requirements decides. |
| Corpus counts differ across streams | STACK: 701 table rows, 342 hex, 196 CMP; FEATURES/PITFALLS: 693, 248, 195 | Not substantive: STACK's 23-file corpus includes `references/INDEX.md`; the others scanned 22 READMEs. The qualitative conclusions are identical. |

## Implications for Roadmap

Suggested phase structure, derived from the architecture build order and the pitfall-to-phase mapping:

### Phase 1: Markdown Renderer and Rule Map
**Rationale:** The renderer is pure, independently testable with strings, and the highest-risk item; every later phase consumes its contract. It has no page dependency, so it can land with zero artifact changes.
**Delivers:** `html.mjs` escape leaf (zero byte diff), `markdown.mjs` block parser + inline scanner + slugger + link rewriting + ordered `RULE_MAP`, corpus golden fixtures, injection fixtures.
**Addresses:** READ-08, rule map mechanism, prompt box, hex/CMP rules.
**Avoids:** Pitfalls 1, 2, 3, 10, 11, 12 (slugs), 14, 15, 16, 17.

### Phase 2: Reader Module
**Rationale:** One implementation of the drawer before three integrations; tests cover dialog semantics, route glue and escaping as text plus parseability.
**Delivers:** `reader.mjs` with `READER_CSS`, shell, template store, `READER_CORE_JS`, `README_ROUTE_JS`, `inlineScript`, `reader.test.mjs`.
**Uses:** Native `<dialog>` + `showModal()`, `<template>` + `cloneNode`, History API.
**Implements:** The shared drawer component from ARCHITECTURE.md.
**Avoids:** Pitfalls 6, 20, 21, 22, 23.

### Phase 3: Variants Integration
**Rationale:** Simplest page: one template, no pre-existing script or router. Proves corpus threading through `expectedArtifacts` and the deliberate script-free test inversion on the smallest surface.
**Delivers:** `readmes` threaded through `artifacts.mjs` and `catalog.mjs`; 21 regenerated `variants.html`; updated variants/artifacts tests.
**Addresses:** READ-01/02/06/10/12 on the smallest surface.
**Avoids:** Pitfalls 8, 13, 18, 24.

### Phase 4: Components Integration
**Rationale:** Second-simplest: no router, but an existing filter script whose one-script contract and whole-document count assertions must be preserved or scoped.
**Delivers:** 21 templates, `data-readme` on per-theme and per-source links, composed script, scoped assertions.
**Addresses:** READ-01 across 214 README links, READ-12.
**Avoids:** Pitfalls 7, 9, 13.

### Phase 5: Root Integration
**Rationale:** Riskiest page: two hash grammars, an iframe viewer, a frozen router, and the close/history conflation. Land last against an already-green drawer.
**Delivers:** 22+ templates including `root` (and `references` if approved), drawer shell, `data-readme` on hero/card/viewer links, `parseHash()` union, `route()` dispatch, `closeViewer({push, restoreFocus})`, `render.test.mjs` updates.
**Addresses:** READ-06, router coexistence, cold-load seed, unknown-slug safety.
**Avoids:** Pitfalls 4, 5, 6, 9, 12.

### Phase 6: Gate and UAT
**Rationale:** Cross-cutting verification after all 23 pages regenerate; the byte gate and the Back/Forward matrix cannot be judged per-page.
**Delivers:** `node --test`, `validate --strict`, `generate --check`, `git diff --stat` review (only 23 HTML pages + generators/tests), `catalogue.json`/`components.json` byte-identity proof, measured page sizes, manual browser QA from `file://` and a local server (open/close/Back/Esc/focus trap/mobile/no-JS), and the "looks done but isn't" checklist.
**Avoids:** Pitfalls 5, 13, and the whole UX checklist.

### Phase Ordering Rationale

- Pure modules before page integrations: the rule-map and router contracts are settled before any generated artifact changes.
- Each step ends with `generate`, `node --test` and a commit of generator + regenerated artifact together, so `--check` stays green between phases.
- Steps 3–5 touch disjoint artifacts and could be parallel branches, but they share the `expectedArtifacts` signature and test helpers; sequential landing keeps each step's `--check` failure set to exactly its own artifacts.
- Root lands last because it is the only page with two overlays and two hash grammars.

### Research Flags

Phases likely needing a deeper planning pass (not necessarily new external research):
- **Phase 5:** the Back/Forward matrix, cold-load seed, dismiss semantics and viewer coexistence must be specified as a contract before coding; this is the one area with genuine ambiguity across the research streams.
- **Phase 2:** the drawer's visual contract (title, close copy, mobile sheet height, transition, focus-restoration fallback) is UI-spec territory and should be settled via a UI phase or explicit spec.

Phases with standard patterns (skip research-phase):
- **Phase 1:** the parser design is fully specified by STACK.md and the corpus fixtures; implementation risk is in tests, not unknowns.
- **Phase 3 and 4:** mechanical integration of an already-specified component; the existing test suite defines the constraints.
- **Phase 6:** verification checklist is fully enumerated across PITFALLS and the milestone constraints.

## Open Decisions for Requirements

| Decision | Options | Recommendation | Why it matters |
|---|---|---|---|
| **Baking scope** | All READMEs on every page vs reachable set per page | Reachable set: root = `root` + `references` + 21 themes (23); components = 21 themes; variants = its theme (1) | Determines page weight, deep-link behaviour and tests. Full corpus in every page is ~8–10 MB and is rejected. |
| **Code-span rule-map contexts** | Never inside code vs per-rule opt-in | Per-rule `contexts: ['text','code']` for hex/CMP/page; structural markdown outside code; fenced blocks always opaque | 100% of CMP ids and ~78% of hex tokens are backticked; a text-only rule is nearly a no-op. |
| **Dialog vs custom drawer** | Native `<dialog>` + `showModal()` vs `div[role=dialog]` + hand-rolled trap | Native `<dialog>` | Platform supplies focus trap, inertness, Esc and top layer; a hand-rolled trap is 80+ lines with many edge cases. |
| **Dismiss history** | Guarded `history.back()` vs `replaceState(base)` | Guarded `history.back()` when `history.state.kdReader`, else `replaceState`; route-driven closes never write history | Back must not reopen the drawer, and a cold deep link must not leave the site. The simpler `replaceState` is an acceptable fallback. |
| **Reader corpus** | `root` README + `references/INDEX.md` + theme READMEs vs theme READMEs only | Include `root` and `references`; keys `root`, `references`, `<folder>` | The root hero links both; excluding them leaves markdown links unhandled. Key spelling must be fixed before routing tests. |
| **Status rule** | Ship hook + fixture now vs defer | Ship the rule hook with a fixture OR defer to v1.3.x | The corpus has 0 status tokens today; a status badge rule matches nothing. The vocabulary must be defined before it can be meaningful. |
| Hex rule scope | Table cells only vs all text+code | All text+code, per STACK | Table-only covers 216 of 342 tokens but misses prose hex. |
| Images | Link-only vs safe `<img>` | Link-only | 2 occurrences; reference assets are 100 MB+ and must not load in the drawer. |
| Prompt box matching | Only `## Original Prompt` vs any prompt heading followed by a blockquote | Any heading containing "Prompt" followed by a blockquote | `first_order_ui` has four additional `#### Prompt` blocks that a strict match misses. |
| Viewer coexistence | Keep viewer open under drawer vs mutually exclusive | Keep open under drawer, refcount lock, one Esc owner; closing the viewer is the fallback | Both are defensible; the contract must be explicit and tested. |
| Viewer Prompt link | Intercept into the drawer vs leave as new-tab link | Intercept with `kd:reader-open` coordination, or leave it alone deliberately | It currently has `target="_blank"`; intercepting it changes behaviour and touches the frozen viewer. |
| Section grammar | `#readme/<key>/<section>` vs `#readme/<key>#anchor` | Slash form | Matches the existing `#/<folder>/<page>` grammar; do not mix forms. |
| No-JS fallback target | Raw `README.md` vs GitHub-rendered URL | Raw README | Local, honest, no network dependency; GitHub is prettier but external. |
| `variants.html` script-free reversal | Keep script-free vs add reader script | Add exactly one inline reader script and record the decision reversal | READ-01/04/06 require it on all 21 variants pages; the no-JS fallback preserves the original promise. |
| Page-weight acceptance | Measure threshold | Measure at the gate; revisit per-theme drawer artifacts if root exceeds ~1 MB | The milestone accepts weight, but not unmeasured weight. |

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Zero-dependency facts, MDN platform behaviour and corpus measurements verified directly; MEDIUM only for client-history edge cases and page-weight inflation estimates. |
| Features | HIGH for repo facts and standards (APG, MDN, NN/g); LOW for visitor behaviour | No user testing or analytics exists for this site; behavioural expectations are convention-backed, not measured. |
| Architecture | HIGH for pipeline facts and integration seams (read from `scripts/`); MEDIUM for script composition details and page weight | Rendered-HTML inflation (1.5–2.2×) is an estimate to be measured at the gate. |
| Pitfalls | HIGH for this-system pitfalls traced to real code/corpus; MEDIUM for browser/assistive-tech behaviour | MDN-level claims for `inert`, scroll behaviour, dialog semantics; no AT testing yet. |

**Overall confidence:** HIGH that the recommended approach is correct and feasible; MEDIUM on the exact client-history semantics, page weight and AT experience until implemented and tested.

### Gaps to Address

- **Page weight:** rendered README inflation is estimated, not measured. Measure `index.html` and `components.html` sizes at the gate; if root exceeds ~1 MB, revisit a per-theme drawer artifact split in a later milestone.
- **Status vocabulary:** no status tokens exist in READMEs today. Define the vocabulary or defer the rule; do not invent statuses.
- **Client-history semantics:** the Back/Forward matrix (open → Back, open → close → Back, viewer + drawer, cold deep link) must be written down before Phase 5 and tested at the gate.
- **Viewer coexistence:** decide whether the viewer stays open under the drawer; whichever choice, one Esc owner and a refcounted scroll lock are mandatory.
- **Focus restoration:** `showModal()` documents initial focus but not restoration; add a `lastFocus.focus()` fallback if UAT shows otherwise.
- **Assistive-tech behaviour:** dialog announcement, focus trapping and table navigation have not been tested with a screen reader; include a manual pass at the gate.
- **Section anchors:** the two existing fragments (`README.md#the-prompt-formula`, `folder/README.md#original-prompt`) must resolve; an optional `validate` check could enforce that every `data-readme-section` has a matching heading slug.
- **Two parsers disagree:** the component index's `parseReadmeComponents()` and the reader's markdown parser interpret the same CMP tables; share the block/table scanner at least, and pin the four pipe-bearing rows in tests.

## Sources

### Primary (HIGH confidence)
- MDN — `<dialog>`, `showModal()`, `close()`, `<template>`, History API, `inert`, `overscroll-behavior`: platform semantics, inertness, Esc/cancel/close, `::backdrop`, `@starting-style`
- W3C WAI-ARIA APG — Dialog (Modal) Pattern: focus enters, Tab containment, Esc closes, focus returns to invoker, `aria-labelledby`
- NN/g — Modal & Nonmodal Dialogs: when to use each (HIGH for the distinction, MEDIUM for applying it here)
- CommonMark and GitHub Flavored Markdown specs: block/inline precedence, tables, pipe splitting, autolinks, backslash escapes
- Repository evidence: `scripts/lib/render.mjs`, `variants.mjs`, `components.mjs`, `artifacts.mjs`, `catalog.mjs`, `validate.mjs`, the test suite, and a direct scan of all 22 committed READMEs (2026-12-07)
- Local Node check (v26.13.1): no built-in markdown module

### Secondary (MEDIUM confidence)
- Browser/AT behaviour around `inert`, scroll locking on iOS, `@starting-style`/`allow-discrete` support, `closedby` support (not assumed)
- Page-weight inflation estimate 1.5–2.2× from raw README bytes (to be measured)

### Tertiary (LOW confidence)
- How real visitors behave: no analytics, no user testing, no search-index data exists for this site; all UX expectations are convention-backed inference.

---
*Research completed: 2026-12-07*
*Ready for roadmap: yes*
