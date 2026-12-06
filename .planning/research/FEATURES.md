# Feature Research

**Domain:** Discovery/navigation on a static generated catalogue — hero-nav entry points, per-card variant links, live filter/search on a static index page, and a machine-readable count (kracked_designs v1.2 Discovery)
**Researched:** 2026-12-07
**Confidence:** MEDIUM overall — HIGH for everything grounded in this repo's shipped v1.0/v1.1 artefacts (`scripts/lib/render.mjs`, `scripts/lib/components.mjs`, `scripts/lib/catalogue.mjs`, `components.json`, live `catalogue.json`), MEDIUM for filter/empty-state/navigation conventions verified against NN/g, DWP Design System, and Apple HIG. No user testing exists for this site; behaviour claims are convention-backed, not measured.

> Scope note: v1.0/v1.1 features (root card grid, text search, density/tag filters, hash-routed viewer, per-theme `variants.html`, `components.json` + static `components.html`, `--check` drift gate) are **already built and are not re-researched here**. They appear only as (a) precedents the new features must copy for consistency, and (b) surfaces the new features must extend without breaking. This file covers only v1.2's four additions: hero-nav entry points, variants links on all live cards, live filter/search on `components.html`, and `componentCount` in `catalogue.json`.

## How users actually behave on catalogue/index pages (the evidence base)

Three findings from the research drive every recommendation below:

1. **Users scan, then click by information scent.** On arrival, users read hero text and link labels in seconds and click the label that best predicts their destination — specificity and sincerity of the label decide clicks, not click-count (NN/g "Information Scent", 2020-02-02; NN/g "Better Link Labels: 4 Ss", 2019-03-24 — *specific, sincere, substantial, succinct*). A link is a promise: label must accurately describe the destination, front-load the distinguishing words, and stand alone out of context (screen-reader link lists, browser find). Vague labels ("More", "Explore", format-only labels) are simply ignored.
2. **Filtering is expected to be instant, simultaneous, and reversible.** Apple HIG: "start search immediately when a person types… searching while someone types makes the search experience feel more responsive." NN/g's filter research: exploratory users (the norm on a browseable catalogue) need interactive filtering with results updating per selection, controls and results visible together. DWP Design System's filter research adds the state contract: at a glance users must see *which filters are applied, what effect they had (count), and how to reset* — in all three states (no filters / results found / no results).
3. **A filter feels "broken" through specific, avoidable failures, not through slowness.** The recurring killers across sources: blank area with no explanation (is it loading? error? zero results? — NN/g empty-states research, 2021-09-19), a short unexplained list (active filters invisible), no/late result count, no obvious way back to the full list, focus stolen or scrolled away, counts that don't match what is shown, and results that silently re-render/replace working content. On a 203-row static page performance is a non-issue (<10 ms); **all of v1.2's filter risk is feedback risk, not speed risk.**

What users look for first, concretely, on this site's two pages:

- **Root `index.html`:** hero title + one-line promise → hero nav (existing: README / prompt formula / Seeds) → search box + density/tags → card grid. Three arrival tasks: (a) *browse* themes visually (the grid is the destination), (b) *known-item* search ("the Gundam one", "neon HUD"), (c) *tooling* (fetch `catalogue.json`). v1.1's failure was structural: `components.html` had **zero** anchors from root, and 18 of 21 `variants.html` pages had none — correct content, no scent trail to it.
- **`components.html`:** header totals ("203 components indexed · 11 matched · 182 README-only · 10 HTML-only · 0 ambiguous") → theme sections → rows. Arrival tasks: (a) *known-item* lookup by name or key (`CMP-01`, `gundam_ui#CMP-01`, a slug), (b) *cross-theme pattern* search ("every toast/banner/KPI strip"), (c) *status audit* ("show me html-only gaps"). Today all three require Ctrl+F over 22 sections or reading `components.json` — the filter is the missing primary control, so it sits where the search box sits on the root page: directly under the header, not after it.

---

## DISC-01 — Hero-nav entry points (Components, Themes/Variants)

**Expected behaviour in one line:** two more real anchors in the existing hero `<nav>`, styled and placed exactly like the current three, whose labels sincerely predict their destinations — "Component index" → `components.html` in one click, and a Themes/Variants entry that lands on a real themes/variants surface, not a guess.

### The destination problem the label must solve (read first)

`components.html` is a single obvious destination. **There is no root "themes" or "variants" index page** — variants live only as per-theme siblings (`<folder>/variants.html`), and themes live only as the card grid itself. A hero link labelled "Themes/Variants" therefore has no sincere single destination today. Planning must pick one explicitly; the options, judged by promise-vs-deliver:

| Destination for hero "Themes/Variants" | Promise vs deliver | Verdict |
|---|---|---|
| `index.html` grid (`#grid` anchor / scroll to cards) | Label promises a themes listing; grid *is* the themes listing, variants badges included. Sincere but weak — user is already on this page, link just scrolls. | ✅ **Recommended within stated scope** — label it for what it does (see below). |
| A random/first theme's `variants.html` | Promises all themes/variants; delivers one theme. Insincere; teaches users hero links lie. | ❌ Never. |
| A new root themes-index page | Perfect scent, but a **new generated artefact** — outside the four stated features, adds `--check` surface. | Deferred — legitimate v1.3 candidate if the grid anchor proves unsatisfying. |
| No hero link; variants discovered only via card badges (DISC-02) | No false promise; discovery happens at point of need (on the card, in context — strongest scent). But contradicts the milestone's stated hero-nav scope. | Only if planning drops that requirement consciously. |

**Recommendation:** hero entry labelled **"Browse themes"** (or "Themes & variants" only if planning insists on the milestone wording) pointing at the grid. Honest label, honest destination, zero new artefacts. The real variants discovery work is done by DISC-02's uniform card badges, where context (this theme, this card) makes scent strongest. What planning must **not** do is ship the words "Themes/Variants" pointing at an unspecified or arbitrary page — that recreates, in miniature, the exact invisibility bug this milestone exists to fix.

### Table Stakes

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Both hero entries are real `<a href>` anchors in the existing `.hero nav`, same dotted-underline style, in the same visual row as README / Prompt formula / Seeds | Users scan the hero nav first for "where else can I go"; anchors work with no JS, in new tabs, from keyboard, and are copyable/shareable for free. A JS-only toggle or hover-menu would be invisible to all four. | LOW | `render.mjs` hero block (lines 216–220). No new CSS needed — reuse `.hero nav a`. Order: place the two new entries **first** (they are destinations a visitor came for; README/formula are meta) or grouped after existing three — either is fine, but keep all five in one row that wraps gracefully at 360 px (existing `flex-wrap`). |
| "Component index" label matches the destination's `<h1>` verbatim | NN/g link-label rule: label must predict destination. Destination H1 and `<title>` are both "Component index"; a label "Components" is close but weaker — matching words exactly removes all doubt for scanning users and screen-reader link lists. Front-load: distinctive word first ("Component…"), not "See the component…". | LOW | `components.html` H1 = "Component index" (rendered by `renderComponentsHtml`). |
| Components entry lands on `components.html` (relative path, same tab) | One click from root hero to the index is the milestone's core promise ("reach every v1.1 surface in one click"). Relative `components.html` works on Pages, `file://`, and any static server — never root-absolute `/components.html` (project subpath `/kracked_designs/`). | LOW | Same-tab navigation matches the existing hero links (README etc. have no `target`). |
| Themes/Variants entry has a *named, sincere* destination decided in planning (recommended: grid anchor, label "Browse themes") | An undefined destination is how the v1.1 invisibility happened — pages existed with no trail. The label must say what the click delivers (see options table). | LOW | If grid anchor: give the grid wrapper an `id` and link `#grid`-style **without colliding with the viewer hash grammar** `#/<folder>…` — a non-slash hash (`#themes`) parses to "unknown folder" in `parseHash()` and safely no-ops the viewer. Verify in phase that cold-load with that hash does not open a preview. |
| Header meta counts stay truthful everywhere the link appears | The components header already prints generated totals; hero link must not introduce a second, hand-typed number that can drift. | LOW | If a count cue is added to the hero label ("Component index · 203"), it must be rendered from the same `componentsIndex.counts` — generated, never hard-coded in the template. See Differentiators. |

### Differentiators

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Count cue in the Components hero label ("Component index · 203") | Adds scent: tells the user the destination is substantial before clicking, and sets the size expectation the page header then confirms. | LOW | Only as generated text from `counts.components`; must update automatically or not exist at all. Stale-count risk if hand-written — see Anti-Features. |
| `aria-label` on the Components anchor describing the destination ("Component index — 203 indexed components across themes") | Screen-reader users get the count + scope without visiting. | LOW | Accessible name must *contain* the visible label text (WCAG label-in-name): start with "Component index". Existing hero anchors carry no `aria-label`; acceptable to leave the new one bare too — visible text already suffices. |

### Anti-Features

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Hero "Themes/Variants" → arbitrary/first `variants.html`, or → nowhere decided | "Just link it somewhere" | Insincere promise — the exact trust erosion NN/g warn about; user gets one theme when promised all. | Grid anchor with honest "Browse themes" label (above), or defer a real themes index to a later milestone. |
| JS-driven nav (button that injects/fetches the components view into the root page) | "Keep users on one page" | Breaks no-JS, deep-linking, middle-click, and the static generated model; duplicates components rendering on root. | Plain anchor to `components.html`. |
| Hand-typed "203" (or any count) in hero copy/template | Cheap scent | First component added/removed makes the hero lie while `generate --check` stays green — a silent broken promise. | Generate from `componentsIndex.counts`, or omit the count. |

**Dependencies:** extends shipped v1.0 hero/`renderCatalogue()`; Components count cue (if adopted) depends on DISC-04's plumbing of `componentsIndex` into renderers.

---

## DISC-02 — Variants link on all 21 live theme cards

**Expected behaviour in one line:** every live theme card (21; seed has no card) carries the same variants affordance in the same meta slot today's 3 multi-page badges occupy — a real anchor to `<folder>/variants.html` whose visible text is the true page count.

### Table Stakes

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Uniform badge-link on **all 21** live cards, in the existing `.card-meta` slot between density badge and folder code | Inconsistent affordance is the bug that triggered this milestone: today the badge appears only when `pages.length > 1` (`render.mjs` lines 46–49), teaching users "no badge = no variants page" for 18 themes that have one. Uniformity beats per-card judgement — users learn one pattern and stop checking. | LOW | Change is one condition in `renderCard()`: render for every entry the catalogue cards (status ≠ seed, pages > 0). Seed excluded automatically (no card, no `variants.html` — existing orphan rules in `artifacts.mjs` already enforce this). |
| Badge text is the **count**, not the word "Variants": `1 page` / `2 pages` / `3 pages` → `<folder>/variants.html` | Promise-vs-deliver: for 18 single-page themes the destination lists exactly **one** variant (verified: `gundam_ui/variants.html` renders one row, "Household Inventory — default"). The word "Variants" promises multiplicity the page doesn't deliver; "1 page" is perfectly sincere and still tells the user a theme page exists. For multi-page themes the existing "N pages" text already works — keep one vocabulary. | LOW | Existing 3 badges already say "2 pages"/"3 pages" — extending the pattern verbatim is the lowest-scent-risk option. Count comes from `pages.length`, already computed. |
| Badge is a sibling anchor in `.card-meta`, **never nested** inside `.card-main` | Interactive-inside-interactive is invalid and breaks clicks: the card-main anchor intercepts, and current tests already assert the badge is not nested (`variants.test.mjs` line 341). Users must be able to click "1 page" without opening the preview. | LOW | Keep badge outside `<a class="card-main">`, exactly as today. Plain same-tab navigation (no `target`), matching existing badge behaviour. |
| `aria-label` naming the destination theme, e.g. `View variants for Gundam… — 1 page` | Out of context, a link list reads "1 page, 1 page, 2 pages…" — meaningless. SR users navigating by links need the theme in the name. | LOW | Accessible name must contain visible text ("1 page") per label-in-name; put visible text at the end or keep it verbatim inside. Apply uniformly to all 21 (today's 3 badges have no `aria-label` — fix all at once in the same render change). |
| Link target exists for every card: `<folder>/variants.html` for all 21 live themes | A badge pointing at a 404 is worse than no badge. All 21 pages already generate (v1.1) and are `--check`-covered; this feature adds links, not pages. | LOW | Relative path `${folder}/variants.html` (existing form). No new artefacts; `generate` re-renders `index.html` only (plus any DISC-01/04 changes), drift gate covers it. |

### Differentiators

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Visually strengthen multi-page badges (e.g. accent colour) while single-page badges stay muted | At-a-glance scent: "this theme has more to see" without reading. The count text already carries the information; colour is redundant coding, not new information. | LOW | Optional polish; must not make single-page badges look disabled/broken. Text remains the carrier. |

### Anti-Features

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Link only when `pages.length > 1` (status quo) | "Only real variant pages deserve a link" | This conditional *is* the v1.2 trigger bug: 18 orphaned pages, users conclude absent badge = absent page. | Uniform link on all live cards (table stakes). |
| Badge labelled "Variants" on single-page themes | Matches milestone wording | Overpromise: destination lists one default variant row; user feels baited, trust in all card affordances drops. | Count label ("1 page") — sincere at every N. |
| Variants link for the seed theme | Uniformity | Seed has no `variants.html` by design (zero pages to list; tests assert exclusion) → guaranteed 404, and contradicts shipped seed rules. | Seeds stay card-less and link-less; seed note already exists on root. |
| Badge inside the card-main click target / whole-card link | Bigger click area | Nested anchors break keyboard/AT semantics and the viewer-open handler; clicking "variants" would preview instead of navigate. | Sibling anchor in `.card-meta` (existing structure). |
| `target="_blank"` on the badge | "Keep catalogue open" | Inconsistent with existing badge + hero links; users lose Back-button return to their filtered grid position. | Same-tab, like today's 3 badges. |

**Dependencies:** requires shipped v1.1 `variants.html` for all 21 live themes (done) and `renderCard()` (v1.0). Independent of DISC-01/DISC-03/DISC-04 — can land in any order, cheapest win in the milestone.

---

## DISC-03 — Live filter/search on `components.html`

**Expected behaviour in one line:** a small inline script filters the already server-rendered 203 rows **in place, per keystroke, AND-combining** a text query (name / key / theme / status / description), a theme selector, and a status selector — with a always-visible result count, an explicit empty state with a one-click reset, and the full unfiltered list intact when JavaScript is absent.

This is the milestone's only genuinely interactive piece, and the one where "feels instant vs feels broken" is decided entirely by feedback design (see evidence base §3). The root catalogue already ships the house pattern to copy: `input` event → `apply()` → toggle `hidden` → update `"N of M mockups"` count (`render.mjs` lines 289–307). Components filtering should be recognisably the same idiom, extended with theme/status facets and the empty/clear states the root page lacks.

### What the data actually looks like (constraints the filter must respect)

Local evidence (`components.json`, `renderComponentsHtml` in `scripts/lib/components.mjs` lines 526–617):

- **203 records**: 11 `matched`, 182 `readme-only`, 10 `html-only`, 0 `ambiguous`. Status is a *data* axis, not a quality grade — filtering by it is an audit task.
- **10 html-only records have `name: null` and `description: null`**; their rendered identity falls back to `sourceId` (the hook slug, e.g. `bedroom-header-bar`). A name-only search makes these unfindable — the haystack must include key + rawIds.
- **22 theme sections render, only 18 contain components** (3 CMP-less live themes + the seed render an "empty-theme" paragraph). A theme facet derived blindly from catalogue themes (21) or sections (22) offers guaranteed-empty choices.
- Rows are `<li class="row">` inside `<ul class="rows">` per `<section class="theme" id="<folder>">`, with `.row{display:flex}` in CSS — note **`[hidden]` loses to author `display:flex`** unless an explicit `.row[hidden]{display:none}` rule is added (the root page already carries this lesson: `.card[hidden]{display:none}`, render.mjs line 42).
- Section headers carry per-theme coverage lines ("7 README entries · 7 HTML hooks · 0 matched…") that describe the *unfiltered* theme. Filtering rows out from under a header while the header still claims full counts is one of the "broken" tells — filtered-out sections must hide entirely (below).

### Table Stakes

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Filter the server-rendered DOM in place on the `input` event (per keystroke, synchronous); no fetch, no re-render from `components.json` | Instant-on-type is the platform expectation (Apple HIG; NN/g interactive filtering for exploratory intent), and 203 rows filter in milliseconds locally — no debounce needed for performance, and debouncing only adds perceived lag. Filtering rendered nodes preserves the no-JS full list, `file://` use, and one-render-path truth with `components.json`. | MEDIUM | Mirror root `apply()` idiom. Debounce, if used at all, applies only to the *announcement* (below), never to the visual update. |
| Text query matches **name (or sourceId fallback), key, theme folder+title, status, rawIds, and description** — case-insensitive substring; whitespace-split tokens AND-combined | Users type what they remember: a name fragment ("toast"), a key (`CMP-01`, `gundam_ui#CMP-01`), a theme word ("yumeroom"), a status ("html-only"), or description vocabulary ("barcode ticker"). Every-token-must-match makes "gundam header" work. Key/rawId coverage is what keeps the 10 name-less html-only records findable. | MEDIUM | Haystack assembled per-row at render time into `data-search` (lowercased) or read from row text — prefer explicit `data-*` attributes emitted by `renderRow()` (name/sourceId, key, folder, status) + description text. Explicit attributes survive future markup changes; scraping `textContent` couples filtering to presentation. Tokens: `query.trim().toLowerCase().split(/\s+/)`, every token `includes` in haystack. |
| Placeholder/label text **states the search scope honestly** ("Search names, keys, themes, statuses, descriptions…") | Placeholder is the only in-context teaching the control gets; DWP/NN/g both stress labelling filters in users' terms. If description is in the haystack, say so; if it isn't, don't imply it. | LOW | Visible `<label>` (or visually-hidden label matching root's `.visually-hidden` pattern) + placeholder carrying scope. Scope bar principles (Apple HIG): default broad, refine by facets. |
| Theme facet: single-select `<select>` ("All themes" default) offering only themes that **have components** (18), labelled by theme title | 21/22 options where 3–4 guarantee "0 results" trains distrust and wastes the control. Options generated server-side from the rendered sections *that contain rows* — the facet mirrors the page's real structure. Single-select matches "pick a theme" intent; users wanting cross-theme results use "All themes" + text (the common pattern-search task). | MEDIUM | Option values = folder slugs; text = theme titles (+ folder code if space allows). Derive from `coverage.themes` filtered to ≥1 component — same source that renders sections, so facet and page cannot drift. The 3 CMP-less themes remain honestly visible in the *unfiltered* list (their empty-theme paragraphs); they are simply not offered as filters. |
| Status facet: pressed-button group **All · Matched · README-only · HTML-only · Ambiguous** (root density-button idiom, `aria-pressed`), default All | Mirrors the shipped root density control (All/Consumer/Enterprise) — one filter vocabulary across the site. Single-select with an explicit "All" is *clearable* by construction; radios without an All option are a known trap (DWP). Status values are mutually exclusive per record, so multi-select adds nothing. | MEDIUM | Buttons, not checkboxes: none-checked≡all ambiguity avoided. `role="group"` + `aria-label="Status"` like root's density group. |
| Facet counts on status buttons (and result count always visible): "Matched · 11", "Ambiguous · 0" — generated from the same index | Counts are scent at the control: "Ambiguous · 0" tells the user clicking it yields the empty state *by design* (honest data), instead of reading as breakage. DWP: result count always displayed; stale/wrong counts worse than none — these are generated, so always right. | LOW–MED | Counts are *global* facet counts (of 203), not live-recomputed per query — label semantics must be obvious; recomputing intersection counts per keystroke is possible (203 rows) but not required for v1.2 honesty. Result count (below) is the live number. |
| **Result count line, always visible, updated synchronously**: "203 components" unfiltered → "12 of 203 components" filtered — inside an `aria-live="polite"` / `role="status"` region | The count is the feedback loop: it proves the filter ran, quantifies narrowing, and is the first sign of zero-results. Root precedent: "N of M mockups" (`countEl`). Announce on change; if SR verbosity is a concern, debouncing the *announcement* ~300 ms after last keystroke is acceptable — the visual count updates instantly regardless. | MEDIUM | `role="status"` element present in static HTML (so AT binds to it from first paint). Update text only when the number changes. |
| **Empty state**: when count = 0, a message in the results area naming the active query/filters ("No components match “xyz” in theme … with status …") **plus a Clear filters button** | NN/g empty-states + DWP no-results state + Algolia clear-refinements: a blank list reads as loading/error/broken. The message must prove the system worked (echo the constraints) and offer the direct pathway out in the same place. | MEDIUM | One empty-state element, toggled by the same `apply()` that sets the count. Never leave 22 orphaned section headings as the "empty" experience (next row). |
| Theme sections with **zero visible rows are hidden** (`hidden` on `<section>`), restored when filters clear | Orphaned headings + coverage lines claiming unfiltered counts over an empty list is the single most "broken-looking" outcome available here. Section visibility is derived in `apply()`: section shown iff ≥1 visible row *under current filters* (unfiltered: empty-theme sections show their honest paragraphs — preserve that default state exactly). | MEDIUM | Edge: selecting a theme facet only lists themes with components, so chosen-theme ⇒ its section always has rows; zero-state then occurs only via text/status combos — handled by the empty-state row above. |
| **Clear/reset**: a "Clear filters" button, visible whenever any filter differs from default, restoring query + theme + status to defaults and the full list; individual facets clearable independently (delete text / "All themes" / "All" button) | DWP anatomy of filter state: applied filters + reset affordance near results. Pinch point: users who typed a dead-end query must escape in one action without hunting each control. Button appears next to the count (state summary location spec'd by DWP). | MEDIUM | Clearing returns focus sensibly (keep focus on the button if it remains, else move to search input — never strand focus on a removed element, WCAG 2.4.3). Clear also re-shows empty-theme sections (full default state). |
| **Keyboard/AT correctness**: native controls with real labels; filtering never moves focus or scrolls; hidden rows/sections use `hidden` (removed from tab order + accessibility tree); focus-visible styles on inputs/buttons | WCAG: on-input changes must be predictable (no context change, no focus theft — SC 3.2.2); filter groups programmatically labelled (fieldset/legend or labelled group, SC 1.3.1); removing a control must not strand focus (2.4.3). Root precedent: visually-hidden labels, `aria-pressed` groups, `a:focus-visible` (components CSS already has link focus style — extend to controls). | MEDIUM | Tab order = DOM order: search → theme → status group → clear → result links. `Esc` inside the search input clears the query (native expectation for `type="search"`, and stock Chrome's clear-x doesn't exist everywhere) — recommended, tested in phase. **Do not** copy root's tag-filter `revealFirst()` auto-open behaviour here: filtering components must never navigate or open anything. |
| **No-JS degradation**: with scripting off, the page is exactly today's static list; filter controls must not present as functional-but-dead | PROJECT.md hard constraint: "the full list remains usable with JavaScript disabled." A visible search box that does nothing is a broken promise worse than no box. | LOW | Standard progressive enhancement: controls container starts `hidden`, the inline script unhides it on init (one line). No-JS users get today's page byte-for-byte in behaviour. Script must also `preventDefault` any form submit if a `<form>` wraps controls — or use a plain `<div>`/`<search>` with `type="button"`s and no submit path at all (preferred; nothing to reload). |
| Drift-gated generation: `renderComponentsHtml` emits the new controls + per-row `data-*` from the same parse; `generate` writes it, `generate --check` byte-compares | Every generated artefact in this repo lives under the `--check` contract; a hand-patched `components.html` would rot on the next README edit. Rows' data attributes emitted from record fields — no second source of truth, no hand-maintained search index. | LOW–MED | Extends the v1.1 contract; existing 151-test suite gains filter-markup assertions (controls present, data attrs per row, counts rendered). |

### Differentiators

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Shareable filter state in the URL (`?q=…&theme=…&status=…` via `history.replaceState`, read on load) | "Show me all html-only gaps" becomes a link the author can send/save/bookmark; reload-safe. Aligns with the site's existing deep-link ethos (root viewer hashes). | MEDIUM | **Not** root-catalogue precedent (root search state is in-memory only) — hence differentiator, not table stake. If adopted, `replaceState` (not `pushState` per keystroke) to avoid history spam; parse defensively (unknown theme/status ignored). |
| Matched-term highlighting (`<mark>` on name/key in visible rows) | Shows *why* each row matched — scent per result, especially for description matches. | MEDIUM | Requires text-node surgery on render or a light DOM walk; risky with existing escaped markup. Defer unless description-matching proves confusing in use. |
| Live intersection counts on facet controls (status/theme counts recomputed against current text query) | Prevents dead-end selections entirely (count 0 disables/annotates the option before clicking). | MEDIUM | 203 rows make recompute trivial computationally; complexity is UI-state bookkeeping. Global counts (table stakes) already make the one known zero (Ambiguous) honest. |
| Card → filtered components deep link (e.g. root card "N components" → `components.html?theme=<folder>`) | Point-of-need discovery: on the theme card, straight to its components. Depends on URL-state differentiator above. | MEDIUM | Also a DISC-02-adjacent scent gain. Only after URL state exists; otherwise set the theme facet via in-page state is impossible cross-page. |

### Anti-Features

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Fetch `components.json` + JS re-render of rows | "Single source of truth in JSON" | Breaks `file://` (fetch CORS), breaks no-JS list (hard constraint), duplicates `renderRow()` logic in client JS (two renderers drift apart), and adds a load-failure mode where today there is none. | Filter server-rendered DOM in place (table stakes). JSON remains the machine artefact; HTML remains the human one. |
| Fuzzy/typo-tolerant matching (Fuse.js etc.) or a search library | "Forgiving search" | New dependency (violates zero-dep constraint); fuzzy scoring on IDs surfaces wrong neighbours (`CMP-01`≈`CMP-02`) and unpredictable result sets on a 203-row exact-key dataset where users mostly paste exact keys. | Case-insensitive substring + token AND (above). Exactness is a feature for keys. |
| Autocomplete/combobox dropdown with arrow-key virtual cursor | "Modern search feel" | Highest-complexity pattern (aria-activedescendant, focus management) for a page whose results are *already visible in place*; partial ARIA implementations are worse than none (multiple sources warn explicitly). | Filter-in-place list; Tab reaches real links in rows. |
| Apply/Search button (batch filtering) or filtering on `change` instead of `input` | "Avoid list jumping while typing" | Violates the instant expectation and root-page precedent; batch mode desyncs controls from results (DWP/NN/g: exploratory users need per-selection feedback). The list jumping *is* the feedback. | Live `input`-event filtering; the count line makes each step legible. |
| Auto-opening/highlighting the first match, or scrolling to results on filter | "Get me to the answer fast" | Focus theft + context change on input (WCAG 3.2.2 failure); root's `revealFirst()` exists for the viewer idiom and must not be ported here. | Leave focus and scroll untouched; user Tabs/Enter from the visible list. |
| Relevance ranking / reordering rows by match score | "Best first" | Destroys the grouped-by-theme structure users scan by; on exact-key lookups ranking is noise. Order stays manifest/theme order, always. | Stable grouped order; narrowing is the relevance mechanism at n=203. |
| Pagination or virtual scrolling | "203 rows is long" | The unfiltered page is already a long scroll by design (grouped sections); filtering is the length remedy. Pagination hides the "of 203" denominator and complicates counts/deep links. | Full list + filters (table stakes). |
| Searching only `name` | "Simplest haystack" | 10 html-only components have no name → permanently unfindable by their only identifier (slug/key); recreates an invisibility bug inside the fix. | Haystack includes key + rawIds + sourceId fallback (table stakes). |

**Dependencies:** requires shipped v1.1 `components.html`/`components.json` and `renderRow()`/`renderComponentsHtml()` (extend in place); copies root `render.mjs` `apply()`/count idiom (v1.0). No dependency on DISC-01/02/04. URL-state differentiator, if adopted, becomes a dependency for any future card→components deep link.

---

## DISC-04 — `componentCount` in `catalogue.json` (CATL-17 remainder)

**Expected behaviour in one line:** the public `catalogue.json` gains an additive, generated **`componentCount`** (today: 203) so tooling can size the component index from the catalogue alone, without fetching `components.json` — byte-deterministic under the existing `--check` gate.

### Table Stakes

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| `componentCount` present in `catalogue.json`, equal to `components.json`'s `counts.components` (203), derived from the **same parse in the same `generate` run** | The field's entire promise is "index size without a second fetch" — that promise is only kept if the number cannot drift from `components.json`. One parse (`buildComponentIndex`) feeds both artefacts in `expectedArtifacts()` (which already receives `componentsIndex`). | LOW–MED | Plumbing: `renderCatalogueJson(manifest, componentsIndex)` (signature change mirroring `componentsRender`), envelope gains the field. Pure-function determinism preserved. |
| Placement in the existing `counts` envelope: `counts.componentCount` | Consumers already read `counts.{entries,live,seeds,pages}`; numbers live there. A new top-level key or per-entry fields would scatter the "size at a glance" contract. Exact name `componentCount` per CATL-17. | LOW | Shape: `"counts": { "entries": 22, "live": 21, "seeds": 1, "pages": 25, "componentCount": 203 }`. Additive — see schemaVersion row. |
| Deterministic bytes, no timestamp/hash fields; covered by `generate --check` | The frozen-envelope contract (v1.1): same inputs → byte-identical file, `--check` fails on any drift. A derived count is naturally deterministic; nothing time-based may sneak in. | LOW | Existing serializer (`JSON.stringify(…, null, 2)` + LF) unchanged. |
| **`schemaVersion` decision resolved explicitly in planning** (additive field ⇒ stay `1.0`, or bump — decided, not defaulted) | PROJECT.md flags this exact fork. Precedent from v1.1: envelope frozen at `1.0` with additive-fields-free evolution ("additive fields are free" in v1.1 FEATURES; reversal after push needs a bump). Nothing has been pushed yet (STATE.md), so the two-way-door argument cuts toward whichever planning chooses consciously. | LOW | Research recommendation: **stay `1.0`** — pure addition breaks no consumer. Whichever way planning decides, record it; do not let the field land undecided. |
| A test asserting `catalogue.json` count ≡ `components.json` count | Cross-artefact equality is the feature's correctness condition; a golden-file test alone would pass with both wrong-in-agreement only if generated from same parse — equality test pins the semantic contract. | LOW | Sits beside existing catalogue/components tests; runs in the stock-Node suite, no new deps. |

### Differentiators

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Per-entry `componentCount` (`entries[].componentCount`, incl. 0 for CMP-less/seed) | Ranking/filtering consumers can prefer component-rich themes from the catalogue alone (the v1.1 research already floated this as a P2). | LOW | 22 small integers from the same parse (`coverage.themes[folder]`). Additive like the envelope count. Adopt only if a consumer need appears; the milestone asks for index *size*, which the envelope field delivers. |

### Anti-Features

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Hand-maintained count in the template/manifest | "Simpler than plumbing the parse through" | Guaranteed silent drift from `components.json` the first time a README gains a CMP row; `--check` stays green because the wrong number is stably rendered. | Derived from `componentsIndex.counts` in the same run (table stakes). |
| `generatedAt`/freshness fields alongside the count | "Signal freshness" | Breaks byte-determinism and trains authors to ignore drift failures (v1.1 ruling, unchanged). | Freshness = git history; count equality test = correctness. |
| Count via fetching/parsing `components.json` at generate time from disk | "Reuse the file" | Couples generation to a previously generated artefact's freshness (stale-file trap) instead of the in-memory parse both renders share. | Thread `componentsIndex` into both renderers (already the `expectedArtifacts` shape). |

**Dependencies:** requires the v1.1 component parse (`buildComponentIndex`, shipped) and the frozen `1.0` envelope conventions (`catalogue.mjs`). The `componentsIndex` threading mirrors existing `componentsRender` — no new architecture. Independent of DISC-01/02/03 except that DISC-01's optional hero count cue would reuse the same number.

---

## Feature Dependencies

```
<v1.0 root catalogue: renderCatalogue(), CLIENT_JS apply()/countEl idiom> ── copied by ──> DISC-03 filter
<v1.1 components parse + renderComponentsHtml()/renderRow()>            ── extended by ──> DISC-03 (data-* attrs, controls, count, empty state)
<v1.1 variants.html ×21 + artifacts registry/--check>                    ── required by ──> DISC-02 (targets exist), DISC-01 (honest labels)
<v1.1 componentsIndex threaded through expectedArtifacts()>              ── extended by ──> DISC-04 (componentCount), DISC-01 count cue (optional)

DISC-02 badges ──independent──> DISC-01, DISC-03, DISC-04        (cheapest; land any time)
DISC-03 filter ──independent──> DISC-01, DISC-02, DISC-04        (largest piece; no cross-deps)
DISC-04 count  ──enhances──>    DISC-01 hero count cue (optional differentiator only)
DISC-03 URL-state (diff.) ──enables──> future card→components deep link (not in v1.2 scope)
```

### Dependency Notes

- **DISC-03 is renderer-bound, not parser-bound.** The parse already exists and is trusted; the work is `renderComponentsHtml` emitting controls + per-row data attributes, one inline script, and CSS (`[hidden]` fixes, control styles). Reuse root's `apply()` shape deliberately — two pages, one filter idiom.
- **DISC-02 depends on nothing new.** All 21 targets generate today; the change is a condition removal in `renderCard()` plus `aria-label` uniformity. Existing tests asserting "badge only when multi-page" invert — expect test updates, not test loss.
- **DISC-04's plumbing pattern already exists** (`componentsRender(componentsIndex, kind)` throws if the index is missing). `renderCatalogueJson` gains the same second parameter; `buildCatalogue` stays pure.
- **DISC-01 is the only feature with an unresolved product decision** (Themes/Variants destination). It blocks on a planning choice, not on code. Components half is unblocked and trivial.
- **Everything extends through `generate --check`** (index.html, components.html, catalogue.json) — no new artefacts, so the 25-artefact count is unchanged unless planning chooses a new themes-index page under DISC-01 (flagged there as out-of-scope-unless-decided).

## MVP Definition (v1.2 — all four features are milestone scope; MVP = their table stakes)

### Launch With (v1.2 core)

- [ ] DISC-01: hero anchors — "Component index" → `components.html`; Themes entry → grid with planning-chosen honest label ("Browse themes")
- [ ] DISC-02: count-labelled variants badge-link on all 21 live cards, sibling of card-main, theme-named `aria-label`, seed excluded
- [ ] DISC-03: in-place live filter on `components.html` — text (name/key/theme/status/rawIds/description, token-AND) + theme select (18 component-bearing themes) + status button group with generated counts; always-visible live count (`role="status"`); zero-hit empty state with Clear; section auto-hide; no-JS = today's static page
- [ ] DISC-04: `counts.componentCount` in `catalogue.json` from the same parse, `schemaVersion` decision recorded, cross-artefact equality test

### Add After Validation (within v1.2 if capacity allows)

- [ ] DISC-03: URL-synced filter state (`replaceState`) — shareable filtered views
- [ ] DISC-01: generated count cue in hero Component-index label; DISC-04: per-entry `componentCount`

### Future Consideration (v2+ — do not pull into v1.2)

- [ ] Root themes-index page (only if the hero grid anchor proves to be a broken promise in real use)
- [ ] Card→filtered-components deep links ("N components" on theme cards) — needs URL state first
- [ ] Matched-term highlighting; live intersection facet counts

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| DISC-02 variants badge on all 21 cards | HIGH | LOW | P1 — the trigger bug's cheapest half; one condition + labels |
| DISC-01 hero Components anchor | HIGH | LOW | P1 — one anchor; closes the zero-link gap |
| DISC-01 hero Themes entry | MEDIUM | LOW (code) / decision needed | P1 with planning decision — destination must be chosen honestly, not defaulted |
| DISC-03 live filter/search (table stakes incl. empty state, count, clear, no-JS) | HIGH | MEDIUM | P1 — the milestone's substance; all risk is feedback design, enumerated above |
| DISC-04 `componentCount` | MEDIUM | LOW | P1 — small plumbing, closes CATL-17; schemaVersion call recorded in planning |
| DISC-03 URL state; per-entry counts; hero count cue | MEDIUM | LOW–MED | P2 — differentiators behind the same plumbing |
| Themes-index page; card→components links; highlighting | LOW (now) | MEDIUM | P3 — revisit on observed behaviour |

**Suggested phase shape implied by dependencies:** (1) DISC-02 + DISC-01 + DISC-04 — three small render-side changes, each independently shippable and testable; (2) DISC-03 — the one MEDIUM piece, absorbing the full filter-state contract (count/empty/clear/keyboard/no-JS). DISC-03 could equally go first if the planner prefers risk-early; nothing in (1) depends on it.

## Competitor / Analogue Analysis

| Capability | Analogues | Our approach |
|---|---|---|
| Hero/primary nav entry points | NN/g information-scent + 4 Ss link labels; docs-site anchors for persistent top-level destinations | Plain anchors in existing hero nav; destination-matched labels ("Component index" = H1); honest grid anchor for themes |
| Per-card section link | Pattern-library collection pages; uniform card affordances (Storybook-style indexes) | One template, one slot, count-labelled badge on every live card — uniformity as the lesson of the trigger bug |
| Instant static search/filter | Apple HIG search fields (immediate, scoped, clearable); Algolia InstantSearch no-results + ClearRefinements; DWP filter-state anatomy (count + applied + clear, three states) | In-place DOM filtering of server-rendered rows; root catalogue's own `input`→`apply()`→count idiom extended with facets, empty state, and clear |
| Empty/no-results state | NN/g empty-state guidelines (status message + pathway, never blank); DWP no-results state | Echo-the-constraints message + Clear button in the results area; auto-hidden empty sections |
| Machine-readable size/count | Static-catalogue JSON envelopes (`counts` blocks, schema-store style) | `counts.componentCount` inside the frozen `1.0` envelope, same-parse derived, equality-tested |

## Sources

- Local (HIGH): `.planning/PROJECT.md` (v1.2 target features; constraints), `.planning/STATE.md` (v1.1 shipped state, 203 records, gate), `scripts/lib/render.mjs` (hero nav, card badge condition lines 46–49, CLIENT_JS `apply()`/count/input lines 289–307, `.card[hidden]`), `scripts/lib/components.mjs` (`renderRow`/`renderComponentsHtml` lines 526–617, null-name fallback, grouped sections), `scripts/lib/catalogue.mjs` (frozen envelope, `counts`, pure projection), `scripts/lib/artifacts.mjs` (`componentsIndex` threading, 25-artefact `--check`), `components.json` (status distribution 11/182/10/0; 18 component-bearing of 22 sections; 10 name-less html-only records), `catalogue.json` (current `counts` shape, `schemaVersion "1.0"`), `gundam_ui/variants.html` (single-page theme listing = one default row — the DISC-02 label evidence), `index.html`/`components.html` (current shipped surfaces).
- Web (MEDIUM–HIGH, fetched primary pages): NN/g "Information Scent: How Users Decide Where to Go Next" (2020-02-02) — https://www.nngroup.com/articles/information-scent/ ; NN/g "Better Link Labels: 4Ss" (2019-03-24) — https://www.nngroup.com/articles/better-link-labels ; NN/g "Designing Empty States" (2021-09-19) — https://www.nngroup.com/articles/empty-state-interface-design ; NN/g "User Intent Affects Filter Design" (2016-02-07) — https://www.nngroup.com/articles/applying-filters ; Apple HIG "Search fields" (immediate search, scope, clear button) — https://developer.apple.com/design/human-interface-guidelines/search-fields ; DWP Design System "Designing a filter component" (state anatomy: count + applied filters + clear; three states; radio-with-All rule; updated 2026-01-30) — https://design-system.dwp.gov.uk/contribute/filters/design-notes ; Algolia InstantSearch conditional-display docs (no-results message + clear refinements) — https://www.algolia.com/doc/guides/building-search-ui/going-further/conditional-display/react
- Web (LOW, corroboration only): UI Coach / Pencil & Paper / Interface Lab filter-UX write-ups on visible active filters, clear-all, zero-result prevention (consistent with DWP/NN/g; no claim rests solely on these).

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| DISC-02 badge uniformity + count label | HIGH | Fully determined by shipped markup + verified single-page variants content |
| DISC-01 Components anchor | HIGH | One anchor to a shipped page; label-match rule is well-established |
| DISC-01 Themes destination | MEDIUM | Options analysed; recommendation (grid anchor, honest label) needs a planning decision — product call, not research gap |
| DISC-03 filter behaviour (instant, count, empty, clear, keyboard, no-JS) | MEDIUM–HIGH | Behaviour contract well-corroborated (NN/g, DWP, Apple); exact widget choices (select vs buttons, tokenisation) are judgement fitted to local data, flagged as such |
| DISC-04 placement/shape | HIGH (local), schemaVersion fork explicitly deferred to planning | Additive-in-`counts` follows the shipped envelope contract |
| Differentiators (URL state, highlighting, per-entry counts) | MEDIUM | Sound but scope-optional by design |

---
*Feature research for: kracked_designs v1.2 Discovery (hero-nav entry points, all-card variants links, components.html live filter/search, catalogue.json componentCount)*
*Researched: 2026-12-07*
