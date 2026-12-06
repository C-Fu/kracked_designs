# Pitfalls Research

**Domain:** Adding discovery affordances (root nav, per-card theme links, live
component filtering, and a public-envelope count) to a frozen-ish generated
static site — stock-Node generators, committed artifacts, no build in CI
**Researched:** 2026-12-07
**Confidence:** HIGH for this-system pitfalls (all traced to current renderer /
test code named below); MEDIUM–HIGH for generic accessibility claims (MDN
verified)

> Scope note: v1.0/v1.1 architecture is **not** re-researched here. Every
> pitfall below is about *adding* v1.2's four features to the shipped system:
> `renderCatalogue()` + inline `CLIENT_JS` hash router (`scripts/lib/render.mjs`),
> script-free `renderComponentsHtml()` (`scripts/lib/components.mjs`),
> frozen-1.0 `buildCatalogue()` (`scripts/lib/catalogue.mjs`), and the
> 25-artifact byte gate (`scripts/lib/artifacts.mjs`).
>
> Phase labels below are by workstream, not number — map them onto whatever
> numbers the roadmap assigns:
> **NAV** = root hero links + per-card variants links ·
> **FILTER** = `components.html` live filter ·
> **ENVELOPE** = `catalogue.json` `componentCount` ·
> **GATE** = cross-cutting verification inside whichever phase touches the file.

---

## Critical Pitfalls

### Pitfall 1: Filtering quietly makes `components.html` JS-required (the no-JS break)

**What goes wrong:**
The filter is implemented the easy way — server-render only a shell and let JS
build/hide rows, or ship the search controls visible by default, or hide rows
in CSS that only JS un-hides. With JavaScript disabled (or the inline script
erroring, or served from `file://` where something differs), users get an
empty page or a dead search box. This breaks the page's deliberately
script-free, no-JS-usable contract: today `renderComponentsHtml()` emits the
full 203-record list as static HTML and a test pins *zero* `<script>` in the
output (`components.test.mjs`, renderer-contract test).

**Why it happens:**
"Filter the server-rendered list" is read as a rendering instruction rather
than an *enhancement* instruction. The natural React-ish pattern (controls +
list in markup, JS on top) inverts the dependency: markup starts depending on
JS having run.

**How to avoid:**
Progressive enhancement, strictly:
- The full grouped list (sections, rows, totals line) stays in the generated
  HTML exactly as now. The script may only *toggle* `hidden` on existing
  nodes — never create, remove, or re-render rows, and never `innerHTML` the
  list (see Pitfall 12).
- Render the filter controls **hidden** (`hidden` attribute on the filter
  container) and have the script unveil them only after it has verified its
  own wiring (elements found). JS-off / JS-broken ⇒ no dead control, full
  list present. This mirrors root `index.html`'s existing split: cards are
  server-rendered, the `<noscript>` list is the degraded path.
- Decide the no-JS story for the *controls* explicitly in the plan: a
  visible-but-inert `<input>` is a broken promise, not a fallback.
- Keep the script fetch-free (DOM-only), matching the root page's baked-data
  rationale — `fetch('components.json')` would break `file://` use.

**Warning signs:**
- Opening `components.html` with JS disabled shows controls but filtering does
  nothing, or an empty list.
- Generated HTML contains fewer than 203 `<li class="row">` (today's count) or
  rows only inside a JSON/script blob.
- The old "no script" test was deleted without being replaced by a "exactly
  one guarded enhancement script, list intact" test.

**Phase to address:** FILTER

---

### Pitfall 2: `[hidden]` loses to `.row { display:flex }` — invisible rows stay visible *and* focusable

**What goes wrong:**
The filter sets `row.hidden = true`, but `components.html`'s CSS declares
`.row { display:flex }` (and `.rows { display:flex }`). Author `display`
overrides the UA's `[hidden] { display:none }`, so "filtered out" rows keep
rendering. Worse variants: rows hidden via `opacity`/`visibility` hacks remain
in the tab order and screen-reader tree.

**Why it happens:**
`hidden` feels unconditional; it isn't — any author `display` on the element
beats it. Root `index.html` already learned this: it carries an explicit
`.card[hidden]{display:none}` rule.

**How to avoid:**
- Add `.row[hidden]{display:none}` (and check the section-level rule —
  `.theme` is block-level so `hidden` works there, but the filter container
  and any flex row wrappers need the same treatment; a scoped
  `[hidden]{display:none!important}` is acceptable only if the plan says why
  it can't leak).
- Verify in the *accessibility tree / tab order*, not just visually: a
  filtered-out row's links must be neither visible, focusable, nor announced.

**Warning signs:**
- Typing a query leaves non-matching rows on screen (display override), or
  Tab lands on invisible links (opacity hiding).
- Manual test was visual-only ("looks filtered") with no keyboard pass.

**Phase to address:** FILTER

---

### Pitfall 3: Unlabelled search/status controls (placeholder is not a label)

**What goes wrong:**
The search `<input>` ships with only `placeholder="Filter components…"` and
the status control (if a `<select>` or toggle buttons) with no label at all.
Screen-reader users land on an unnamed edit field; sighted users lose the
hint the moment they type.

**Why it happens:**
MDN's search-input guidance names this exact failure: omitting the label
because "search is obvious" confuses screen-reader users, who get no verbal
indication of what the field is. The root catalogue already has the correct
pattern — `<label class="visually-hidden" for="q">Search</label>` on
`#q` — but `components.html`'s CSS has no `.visually-hidden` utility yet, so
copying "the pattern" from memory produces a placeholder-only field.

**How to avoid:**
- `<label for="…">` (visually-hidden is fine) on the search input, phrased by
  the actual fields searched ("Filter by name, key, theme or status"), plus
  `type="search"`, `autocomplete="off"` (matching root `#q`).
- Every additional control gets a real label: `<label>` for a status
  `<select>`, `role="group"` + `aria-label` for button groups, and
  `aria-pressed` toggling if status is implemented as toggle buttons (the
  root density/tag buttons are the in-repo precedent).
- Don't fake a combobox/listbox (`role="combobox"`, `aria-expanded`,
  arrow-key handling) for a plain filter — a labelled input + live region
  (Pitfall 4) is the honest pattern here.

**Warning signs:**
- An `<input>` with placeholder but no associated `<label>`/`aria-label` in the
  generated HTML; axe/Lighthouse "label" violation; status control labelled
  only by its first option.

**Phase to address:** FILTER

---

### Pitfall 4: Result counts that are silent, spammy, or focus-stealing

**What goes wrong:**
Three failure modes, all common:
1. **Silent:** the count ("12 of 203 components") updates visually only; SR
   users typing in the filter hear nothing about results.
2. **Spammy:** a live region updates on *every keystroke*, announcing
   "2… 23… 231… 23 of 203…" while the user is still typing.
3. **Focus-stealing:** the script moves focus to the results/count, or the
   count element is `role="alert"` (assertive) and interrupts typing.

**Why it happens:**
The root catalogue's `#count` (`"shown + ' of ' + cards.length + ' mockups'"`)
is not a live region at all — copying its mechanism without the equivalent
announcement design inherits the silence. Adding `aria-live` reflexively
inherits the spam.

**How to avoid:**
- Use a **separate** count element with `role="status"` (implicit
  `aria-live="polite"`, `aria-atomic="true"` per MDN) — do **not** mutate the
  server-rendered totals line ("203 components indexed · 11 matched · …"),
  which must keep describing the whole index even while filtered.
- Debounce/coalesce announcements (e.g. announce on the settled value, not
  per keystroke) and word it completely: "12 of 203 components shown" — and
  an explicit "No components match" state (see Pitfall 11).
- Never move focus to the count/results on filter (MDN: status regions must
  not take focus). The live region element must exist in the server HTML from
  the start — a region created *by* JS at filter time is frequently not
  announced.
- Define what the number counts (rows/components, not sections) and keep it
  consistent with the empty-state text.

**Warning signs:**
- SR pass hears nothing after filtering; or hears an announcement per
  keystroke; or focus jumps out of the search field while typing.
- The totals line in the header changes number while a filter is active.

**Phase to address:** FILTER

---

### Pitfall 5: Focus loss when the focused element gets filtered out

**What goes wrong:**
Focus is on a link inside a row (or a status button) when a filter change
hides its ancestor. The browser drops focus to `<body>`; keyboard users lose
their place entirely. The same happens if the script rebuilds the list DOM
(`innerHTML`) under the user's focus, or if a "clear filter" control hides
itself on activation.

**Why it happens:**
Filtering is designed around the search *input* (which stays put), so the
designer never considers the moment focus is elsewhere — e.g. user tabs to a
result, tabs back to the status `<select>`, changes it, and their focused
option/button row vanishes.

**How to avoid:**
- The search input and any persistent controls must never be hidden or
  replaced by the filter (they live outside the filtered list; no re-render).
- Before hiding a subtree containing `document.activeElement`, move focus
  deliberately (back to the search input is the least surprising target) —
  or, at minimum, never hide the subtree that contains focus without a
  fallback. Test the sequence: focus a row link → change status filter →
  focus should be somewhere sane, not `<body>`.
- Toggle-only (`hidden`) updates preserve DOM identity; rebuilding rows
  destroys it (and focus with it). See Pitfall 12.

**Warning signs:**
- Keyboard-only test: after filtering, pressing Tab restarts from the top of
  the page.
- Focus outline disappears mid-interaction in manual testing.

**Phase to address:** FILTER

---

### Pitfall 6: Copy-pasting the root inline script (or its router) into `components.html`

**What goes wrong:**
`components.html` gains a script adapted from root `CLIENT_JS` — and inherits
`document.getElementById("catalogue-data")` (null here → throw → whole filter
dead), `byFolder` lookups, `revealFirst()` clicking `.card-main` (absent),
`history.replaceState` seeding, and a `popstate → route()` listener that
parses `#/<folder>/<page>` hashes. Symmetrically, adding filter code *inside*
root's single IIFE risks throwing before the terminal
`history.replaceState(...); apply(); route();` seeding — the viewer/hash
routing breaks as collateral damage. Sub-variants:
- **Double history wiring:** adding `hashchange` alongside root's deliberate
  `popstate`-only listener double-fires `route()` in Chrome (the code
  comments this exact trap).
- **History spam:** syncing filter state with `pushState` per keystroke makes
  Back step through every typed character — root search deliberately touches
  no history; or syncing via `location.hash` collides with components'
  theme-section fragment IDs (`<section id="cyberpunk_ui">` — `#wipeout_ui`
  is a real in-page anchor today) and, on root, with the public
  `#/<folder>/<page>` deep-link grammar that `catalogue.json` `previewUrl`s
  and variants-page Preview links depend on.
- **Fragment collision:** a hero "Themes" link to `#grid`/`#themes` on root
  fires `popstate → route() → parseHash() === null → close()`, closing an
  open preview out from under the user.

**Why it happens:**
The root script is the only in-repo example of a generated inline script, so
it becomes the template — including parts that are viewer-specific, not
filter-generic.

**How to avoid:**
- Write the components filter as its own small guarded IIFE (elements checked
  before use; missing pieces ⇒ leave the static page untouched). No router,
  no `popstate`, no history writes, no baked-data JSON — the DOM is the data.
- If root `CLIENT_JS` must change at all for NAV, keep additions after/outside
  the routing seed sequence and prove viewer, deep-link cold-load, Back/Close,
  and tag/density/search still work (the `oc-preview:` shim strips
  `location.hash` — test over a plain HTTP server, per STATE.md tooling notes).
- Filter state stays in-memory (like root `state.q`). If a shareable filter
  URL is ever wanted, design it as a separate query-param decision — not a
  hash grammar squatting on `#/<folder>` or section IDs.

**Warning signs:**
- Console errors on `components.html` load; filter dead but page fine.
- Root deep link `#/gundam_ui/index.html` cold-loads to a closed viewer, or
  Back from a preview misbehaves after the NAV change.
- Two `popstate`/`hashchange` listeners on one page.

**Phase to address:** FILTER (script isolation); NAV (root router untouched)

---

### Pitfall 7: The hero "Themes/Variants" link lands nowhere useful

**What goes wrong:**
Root hero nav gains a Themes link pointing at:
- a nonexistent `themes.html` / `variants.html` at repo root → 404 on Pages
  (there is no such artifact; variants pages are per-folder siblings);
- one arbitrary theme's `variants.html` (e.g. the first folder) → misleading
  destination wearing a general label;
- the seed folder → guaranteed 404 (seed has no `variants.html`; the artifact
  registry would even flag such a file as *orphaned*);
- a bare `#themes`/`#grid` fragment → collides with the hash router
  (Pitfall 6) and lands the user on the mockup grid they can already see,
  not on theme pages — a "fix" that still dead-ends;
- an absolute `/components.html`-style path (same family of mistake for the
  Components link) → breaks under the `/kracked_designs/` subpath and on
  forks/`file://`.

**Why it happens:**
The requirement names the *link*, not the *landing*. There is currently **no
root themes landing page** — the 21 `<folder>/variants.html` pages are the
theme surfaces, reachable per-card. An implementer who doesn't decide the
landing deliberately will invent a target (or a whole new page, see below) by
accident.

**How to avoid:**
Decide and record the landing in planning, judged by "one click from root to
a useful theme surface, one more click to a preview":
- **Preferred shape:** hero "Themes" scrolls to the catalogue grid (where
  every card now links its theme page — NAV's core change), labelled honestly
  ("Browse themes"); per-card links do the precise work. If a fragment target
  is used, test it with the viewer open/closed and via Back (router
  interaction, Pitfall 6) — or avoid the fragment entirely.
- **If** a new root `themes.html` index is chosen instead, it is a new
  generated artifact: it must join `expectedArtifacts()` **and**
  `ROOT_GENERATED_NAMES` in `artifacts.mjs`, or `generate --check` won't
  cover it and it will drift by hand. Artifact count moves 25 → 26 and every
  "25 artifacts" pin in tests/docs must move deliberately. A hand-written,
  stale-prone themes page is the worst of both worlds.
- All new hrefs repo-relative (no leading `/`), resolving to real files —
  assert with the same on-disk resolution pattern `components.test.mjs`
  already uses for every href in `components.html`.
- The Components hero link: `href="components.html"`, visible text matching
  the destination's own title ("Component index") rather than inventing a
  third name; do **not** hard-code a count ("Components (203)") in link text
  unless it is derived from the same component index used for
  `components.json` in the same generate run (see Pitfall 10 — a typed-in
  203 rots silently).

**Warning signs:**
- Hero link 404s on Pages subpath or `file://`; links the seed folder;
  lands on a random single theme.
- A new root HTML file exists that `generate --check` never mentions.
- Link text contains a component/theme count that no test derives.

**Phase to address:** NAV

---

### Pitfall 8: Per-card variants links — nested anchors, seed 404s, and "1 pages"

**What goes wrong:**
Extending today's badge ("2 pages"/"3 pages", multi-page themes only) to all
21 live themes goes wrong in system-specific ways:
- **Nested interactive content:** the new anchor is placed inside
  `.card-main` (`<a class="card-main">` wraps title/subtitle/prompt). Nested
  `<a>` is invalid HTML — browsers split the element and the card's click
  behaviour corrupts. The v1.1 test explicitly pins the badge *outside*
  `.card-main`, after its close.
- **Seed leak:** deriving links from *all* manifest entries instead of the
  card set's filter (`status !== 'seed' && pages.length > 0`, the same filter
  `expectedArtifacts` uses) emits `abstract_brutalist_ui/variants.html` → 404,
  contradicting `catalogue.json`'s deliberate `themePage: null` for the seed.
- **Copy bug:** naive `${pages.length} pages` renders "1 pages" — a string
  today's tests explicitly forbid for single-page themes.
- **Indistinguishable links:** 21 identical "Variants" link texts; SR link
  lists / tabbing give no idea which theme each belongs to.
- **JS-only reach:** the `<noscript>` list (the no-JS card equivalent) is
  forgotten, so no-JS users still can't reach any `variants.html` from root.
- **Click interception surprise:** placement inside `.card-main` or a
  `[data-copy]`/tag button lands inside handlers that `preventDefault` /
  `stopPropagation` (`CARD tag` buttons, copy buttons) — the link must live
  in inert territory (`card-meta`, beside the density badge, is where the
  current badge already sits safely).

**Why it happens:**
"Every card links its variants page" reads as a one-line template change
(drop the `pages.length > 1` guard in `renderCard`). The guard was load-bearing
for placement, copy, seed exclusion, and the noscript twin — none of which a
one-line change re-checks.

**How to avoid:**
- Keep the anchor sibling to `.card-main` (in `.card-meta`), reusing its
  class/CSS; singular/plural copy via a helper ("1 page" / "N pages") —
  `entryLabel` in `components.mjs` is the in-repo precedent for this exact
  pattern.
- Per-theme accessible name, following existing house style
  (`aria-label="Open the … README"`): e.g. visible text stays short, SR name
  carries the theme ("Variants — Cyberpunk HUD Inventory Interface").
- Add the same link to the `<noscript>` rows so the no-JS catalogue is
  complete (root precedent: noscript links every page + README).
- Replace — don't weaken — the three pinning tests in `variants.test.mjs`
  (badge outside `.card-main`; no badge for single-page; exactly-three set):
  new assertions = exactly 21 live-theme hrefs, each once, seed absent,
  none inside `.card-main`, hrefs resolve on disk, "1 page"/"N pages" copy.
  Asserting merely `html.includes('variants.html')` would pass while every
  invariant above is broken.

**Warning signs:**
- `grep -c 'variants.html' index.html` ≠ 21 (plus hero link if any), or the
  seed folder appears.
- Nested-anchor HTML invalidity; "1 pages" in output; SR links list is 21×
  "Variants".
- Hovering a card's variants link highlights/triggers `.card-main` behaviour.

**Phase to address:** NAV

---

### Pitfall 9: `componentCount` silently rewrites the frozen `1.0` public contract

**What goes wrong:**
`catalogue.json` ships a **frozen whitelist envelope**: `schemaVersion`
(string `"1.0"`), `baseUrl`, `counts {entries, live, seeds, pages}`,
`componentsUrl`, `entries` — exact key sets *and* key order pinned by tests,
with the recorded decision that after the first push publishes it, changes
need a `schemaVersion` bump. Adding a count field without an explicit,
recorded decision breaks one of two ways:
- **Additive-but-undeclared:** `counts.componentCount` (or a top-level
  `componentCount`) lands under `"1.0"` unchanged. Tolerant JSON consumers
  survive; strict shape-validating consumers (unknown external tooling is the
  stated audience — "AI/tooling consumption") reject or misread. The repo's
  own exact-keys tests fail and get rubber-stamped instead of *decided*.
- **Bump with blast radius:** `PUBLIC_SCHEMA_VERSION` is a **single shared
  constant** imported by both `catalogue.mjs` and `components.mjs`
  (`renderComponentsJson`). Bumping it for `catalogue.json` silently bumps
  `components.json` to the new version too — an unrequested contract change
  to a second public file, visible only if someone diffs it.

**Why it happens:**
Both temptations look small: "just add one integer" or "just bump the
string". The shared-constant coupling and the exact-shape test design are
invisible until the diff is read closely. There's also a genuine ambiguity to
resolve, not paper over: the milestone text says "additive-counts vs
`schemaVersion` bump resolved explicitly in planning" — and STATE.md records
*nothing has been pushed yet*, i.e. the "two-way door until first push"
window may still be open. Treating 1.0 as either absolutely frozen *or*
absolutely free without stating which — and why — is the pitfall.

**How to avoid:**
- Force the decision into the plan as a named choice with rationale:
  (a) pre-push window ⇒ additive `counts.componentCount`, `"1.0"` retained,
  decision recorded in PROJECT.md Key Decisions; or
  (b) treat v1.1 as de-facto published ⇒ bump catalogue to `"1.1"`.
- If bumping: **split the version constants** (catalogue vs components) or
  explicitly intend-and-test both files changing. "components.json
  byte-identical" is the expected diff in every other scenario — if it
  changes, that's a named, reviewed consequence, never a surprise.
- Pin the field's *location* (`counts.componentCount` grouped with the other
  counts is preferable to a new top-level key), exact name (`componentCount`,
  not the `components.json`-style `counts.components`), and key order — then
  update the exact-keys/counts tests as the *record* of the decision, with
  the arithmetic identity added (Pitfall 10).
- Never let the field land half-documented: `catalogue.json` consumers were
  promised a stable contract, so the README/PROJECT wording must move in the
  same change.

**Warning signs:**
- `components.json` bytes change in a catalogue-only change (shared-constant
  bump leaked).
- `schemaVersion` still `"1.0"` but counts gained a key with no recorded
  decision; or version bumped in one file, not the other, unexplained.
- Exact-shape tests edited to pass without new semantic assertions.

**Phase to address:** ENVELOPE (decision belongs at its start)

---

### Pitfall 10: `componentCount` computed from the wrong source — or a second parse that drifts

**What goes wrong:**
The count is hard-coded (`203`), or summed from the wrong fields
(`readmeEntries + htmlHooks` double-counts matched records → 213-ish, not
203), or computed by re-parsing READMEs/hooks inside `catalogue.mjs` —
inventing a second derivation that can disagree with `components.json`'s
`counts.components` (the number tooling actually gets from the other file).
Signature pressure makes this worse: `buildCatalogue(manifest)` /
`renderCatalogueJson(manifest)` are pure one-argument manifest projections,
and `artifacts.mjs` invokes every renderer as `render(manifest)`. Bolting a
count on via a parallel parse, a module-level cache, or an optional second
argument that existing synthetic-manifest tests call without (yielding
`undefined`, which `JSON.stringify` silently *drops*) all produce a
plausible-looking but wrong/absent field.

**Why it happens:**
The component index is built in the CLI (`catalog.mjs` builds **one**
`componentsIndex` and hands it to `expectedArtifacts`, whose components
renderers close over it). `catalogue.json`'s renderer sits outside that
closure pattern, so the path of least resistance is deriving the number
again, locally, wrong.

**How to avoid:**
- Single source of truth: in the same generate run, `componentCount` =
  `componentsIndex.counts.components` — the exact value serialized into
  `components.json` (`matched + readmeOnly + htmlOnly + ambiguous`, i.e.
  `index.components.length`; 203 today, 0 on an empty corpus).
- Plumb the index through explicitly, following the existing
  `componentsRender` closure precedent in `artifacts.mjs` (or extend the
  artifact render signature deliberately, updating `checkArtifacts`/
  `writeArtifacts` and every synthetic caller in lockstep). Fail closed: a
  missing index is an error, not an absent key — synthetic tests must pass a
  fixture index.
- Test the cross-file identity, not just the literal: for the real corpus,
  `catalogue.counts.componentCount === components.counts.components` and
  `=== matched + readmeOnly + htmlOnly + ambiguous`; empty-corpus fixture
  yields `0` (key still present).

**Warning signs:**
- `203` (or any literal count) in renderer code; a second README/hook parse
  added to `catalogue.mjs`.
- Synthetic-manifest catalogue output missing the key entirely; real-corpus
  count ≠ `components.json` count at any commit.

**Phase to address:** ENVELOPE

---

### Pitfall 11: Filter semantics that don't match the spec — empty sections, lying totals, description false-positives

**What goes wrong:**
The filter "works" in a demo but its matching model diverges from the
requirement (name, key, theme, status):
- **DOM-text haystack:** searching `row.textContent` also matches the
  description prose, coverage-adjacent words, and link labels — so a
  description-only word "matches" though it is none of the four fields;
  conversely a user typing `readme only` (space) misses status `readme-only`,
  and `CMP-01` matches every theme's CMP-01 (maybe intended, maybe not —
  currently undecided-by-accident).
- **Identity mismatch:** html-only rows display the fallback slug
  (`record.sourceId`) when `name` is null (`renderRow` logic). A data
  attribute built from `record.name` alone makes those rows unfindable by
  their displayed name.
- **Empty-section litter:** rows hide but theme `<section>`s remain — 22
  headings + per-theme coverage lines ("11 README entries · 0 matched…")
  announcing themes with zero visible components, interleaved in the SR
  heading list; the page reads as "everything filtered out" everywhere.
- **Crash on list-less sections:** seed and CMP-less themes render
  `<p class="empty-theme">` with **no `<ul class="rows">`**; code assuming a
  list per section throws. The whole-corpus-empty branch similarly has no
  sections at all.
- **No empty state:** a query matching nothing leaves a blank page with just
  a count — no "no matches, clear filter" path.
- **Status vocabulary trap:** record statuses are `matched | readme-only |
  html-only | ambiguous`, but `components.json` counts keys are
  `readmeOnly | htmlOnly`. Generating filter options from counts keys
  produces values that never equal a record's status — filter matches
  nothing, silently.

**Why it happens:**
"Filter by name/key/theme/status" is implemented against whatever text is
handiest (the rendered DOM), instead of against the structured record fields
the index already has. The grouped-by-theme server markup then interacts with
filtering in ways a flat-list mental model doesn't predict.

**How to avoid:**
- Build the haystack from structured fields, server-side: per-row
  `data-*` attributes (name **with the null→sourceId fallback mirrored**,
  key, rawIds, folder + theme title, status), all passed through the existing
  `esc()` for attribute context. Precompute/normalise once at generation;
  JS only compares.
- Normalise both sides identically: lower-case, and collapse `[-_\s]+` to a
  single space (so `readme-only`, `readme_only`, `readme only` all match),
  preserving the full `folder#CMP-01` key as a searchable literal too.
  Decide — and test with fixtures — whether description text is in or out;
  "out" is the spec-faithful default.
- Hide a theme section when it has zero visible rows (and restore on clear);
  guard sections without lists instead of assuming structure. Render filter
  controls only when `counts.components > 0` (server-side conditional), so
  the empty-corpus branch gets no dead control.
- Add the zero-results state (server-rendered, `hidden` until JS shows it):
  plain-language message + the count text agrees with it ("handled by the
  same empty-state the variants/components renderers already use").
- Status options from the literal status vocabulary, in index order — never
  derived from camelCase counts keys.

**Warning signs:**
- Typing a description-only word matches rows; typing `readme only` matches
  nothing; html-only slugs unfindable; filtering leaves a wall of empty
  theme headings.
- Console error when the query matches nothing in a CMP-less/seed section;
  status filter shows `readmeOnly` as an option.

**Phase to address:** FILTER

---

### Pitfall 12: Inline-script injection of record text — escaping the wrong context

**What goes wrong:**
To feed the filter, generated JS/`application/json` embeds component names,
keys, or descriptions (README-sourced text containing `<header>`, quotes,
`#soundToggle`, …). Embedded carelessly:
- a literal `</script>` (or `<!--`) sequence in record text terminates the
  script block mid-string → broken page / injection;
- HTML-`esc()` applied to JS string literals (or vice versa) corrupts text
  containing quotes/apostrophes — records are *filtered by* names that then
  don't match their displayed forms;
- rebuilding rows with `innerHTML` from record text reintroduces every
  README string as markup.

**Why it happens:**
The codebase already solved this once — root `baked()` embeds JSON with
`.replace(/</g, '\\u003c')` precisely so data can't close the script tag — but
that solution lives in `render.mjs` for a different page, and the
components renderer has never needed it (it emits pure HTML text via `esc()`).

**How to avoid:**
- Prefer **no embedded data at all**: the DOM already carries every field;
  `data-*` attributes (attribute-escaped via existing `esc()`) plus
  `textContent` reads keep all record text in HTML context where the current
  escaping is proven. If a baked JSON block is ever introduced, it must use
  the `\u003c` replacement (copy the *rule*, not just the code) and a fixture
  test with a record containing `</script>` and quotes.
- Filter by toggling existing nodes only — `textContent` for any
  JS-written strings (counts, empty state), never `innerHTML` concatenation.
- Keep `javascript:` hrefs and inline `on*` handlers out (the existing
  renderer-contract test bans them; its replacement must keep banning them
  while allowing the one filter script).

**Warning signs:**
- Record text appearing verbatim inside a `<script>` block; names with
  apostrophes searchable only in mangled form; `innerHTML` in the filter
  script.

**Phase to address:** FILTER

---

### Pitfall 13: Byte-determinism and test churn — relaxing the hash pin too far, or not at all

**What goes wrong:**
v1.1's discipline was per-phase SHA-256 pins: `index.html` and
`catalogue.json` byte-identical through phases that shouldn't touch them.
v1.2 *intentionally* relaxes this for root nav/card links — the failure modes
are symmetric:
- **Over-relaxation:** "index.html changes anyway" becomes licence for the
  whole file to churn — accidental `CLIENT_JS` edits, baked-data reordering,
  whitespace changes in untouched regions — with `generate --check` happily
  green because it only compares against the *new* renderer output. The
  viewer/hash-routing behaviour changes ride along undetected.
- **Under-relaxation / churn blindness:** regenerating all 25 artifacts for a
  nav change produces diffs nobody reads; a renderer change in
  `render.mjs`/`components.mjs` quietly rewrites e.g. the noscript list or
  CSS locks for all 21 variants pages. On this Windows machine, CRLF clean
  filters (`git hash-object` without `--no-filters`) add false-positive byte
  diffs that teach people to ignore real ones (STATE.md blocker).
- **Determinism leaks in new code:** `localeCompare` sorting of statuses/
  themes (locale-dependent bytes), `Date`/timestamps in generated counts or
  "last updated" text, `Object.keys` over an unordered map for filter
  options, counts derived from filesystem enumeration order — each makes
  same-input bytes differ by machine/run and `--check` flaky-by-construction.
- **Test-weakening ratchet:** the suites pin today's behaviour in exactly the
  places v1.2 changes (script-free components HTML; 3-badge set; exact
  catalogue keys; components CSS size/weight/accent locks). Deleting/gutting
  those assertions to get green — instead of replacing them with the *new*
  invariants (Pitfalls 1, 8, 9) — loses the guardrails the next milestone
  inherits. Note the CSS locks specifically: filter styling that introduces
  a new `font-size`, a non-{400,600} weight, or `--accent-2` on a selector
  not containing `:focus-visible`/`a`/`badge-ambiguous` fails
  `components.test.mjs` — plan the styles (e.g. `font:inherit` on inputs
  follows root `#q` precedent) or amend the lock deliberately with rationale.

**Why it happens:**
`generate --check` proves output matches the renderer; it cannot prove the
renderer still implements yesterday's untouched behaviour. That proof was
the hash pins + narrow hunks, and this milestone trades the pins away.

**How to avoid:**
- Replace byte-pins with **scoped diff discipline**: after `generate`, the
  `index.html` diff must be confined to hero-nav lines + card-meta/card-actions
  lines (+ noscript rows if NAV adds them there); `CLIENT_JS` and baked data
  byte-identical. `catalogue.json` diff confined to the counts block
  (+ version line iff ENVELOPE chose a bump). `components.json` and all 21
  `variants.html` byte-identical unless the phase explicitly owns them.
  Review with `git diff` hunk-by-hunk; use `Get-FileHash` /
  `hash-object --no-filters` for byte comparisons on Windows.
- New generated code: fixed vocabulary arrays in index/manifest order, plain
  codepoint compares (no `localeCompare`), no clocks, no absolute paths,
  LF-only output (existing tests already assert LF/no-timestamp on
  `catalogue.json` — extend the same assertions to the filter's generated
  script and options).
- Every weakened pin is replaced in the same commit by its successor
  invariant (counts of hrefs, seed absence, one-script rule, cross-file count
  identity, CSS locks). A test *count* that drops is a review flag.

**Warning signs:**
- `git diff --stat` after generate touches files/hunks outside the phase's
  owned surfaces; `generate --check` green but diff unreviewed.
- `index.html` diff includes script/viewer lines; `components.json` diff in a
  catalogue-only change.
- Tests deleted without successor assertions; suite count falls.

**Phase to address:** GATE (all phases; enforced at each phase's verification)

---

## Technical Debt Patterns

Shortcuts that seem reasonable but create long-term problems.

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Filter controls rendered visible; hide rows from CSS default | Less JS unveiling logic | JS-off users get a dead control / hidden-until-JS list — breaks the page's core contract (Pitfall 1) | Never |
| Search `row.textContent` instead of structured fields | Zero new markup | Description false-positives; status/key misses; semantics drift from spec and from `components.json` (Pitfall 11) | Never — records already structured server-side |
| Rebuild filtered list via `innerHTML` from a baked JSON copy | Familiar rendering code | Loses focus/DOM identity, re-escapes everything, duplicates data (Pitfall 12) | Never on this page |
| Copy root `CLIENT_JS` and trim what's unused | Fast start | Router/`replaceState`/`fetch`-assumptions leak into a script-free page; one throw kills the filter (Pitfall 6) | Never |
| Hero "Themes" → first theme's `variants.html` to ship the link | Link exists today | Mislabelled destination; users land on an arbitrary theme thinking it's the index (Pitfall 7) | Never |
| Hand-written root `themes.html` outside the artifact registry | No generator plumbing | Undrift-checked duplicate of the catalogue; `--check` gives false confidence (Pitfall 7) | Never — if wanted, register it properly |
| Hard-code `203` / "Components (203)" from today's corpus | No plumbing of the index into catalogue/nav renderers | Silent rot on the next README/Mockup change; two truths (Pitfall 10) | Never |
| Add `componentCount` and bump nothing, decision unrecorded | Smallest diff | Frozen-contract ambiguity exported to unknown consumers; next change can't tell what 1.0 means (Pitfall 9) | Only with the recorded pre-push rationale |
| Change shared `PUBLIC_SCHEMA_VERSION` to bump catalogue only | One-line version bump | `components.json` version silently changes too (Pitfall 9) | Only if both bumps are intended and tested |
| Weaken pinning tests to `includes(...)` to get green | Suite passes fast | Seed/404/nesting/count invariants become unenforceable (Pitfalls 8, 13) | Never |

## Integration Gotchas

Common mistakes when connecting to external services — here, the "external"
systems are the already-shipped surfaces v1.2 must not disturb.

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| Root viewer hash grammar `#/<folder>/<page>` (also `catalogue.json` `previewUrl` + variants Preview links) | Reusing `#…` for filter state or a `#grid` hero fragment; adding `hashchange` beside `popstate` | Viewer grammar untouched; filter state in-memory; `popstate` only (Pitfall 6) |
| `components.json` (public, shared version constant) | Bumping `PUBLIC_SCHEMA_VERSION` for catalogue and unknowingly re-versioning components | Split constants or intend both; cross-file count identity test (Pitfalls 9–10) |
| Artifact registry (`expectedArtifacts` + orphan scan) | New themes landing page not registered; seed `variants.html` linked/generated | Register any new root artifact in both places; derive link sets from the `status !== 'seed' && pages.length > 0` filter (Pitfalls 7–8) |
| GitHub Pages subpath `/kracked_designs/` + `file://` | Absolute `/components.html` hrefs; `fetch()`-based filter data | Repo-relative hrefs only; DOM/baked data only — works on Pages, forks, and double-click (Pitfalls 1, 7) |
| Frozen mockup `<folder>/index.html` files | "Improving" a mockup so its variants/card looks better | Read-only forever; all changes live in generators (project constraint) |
| Windows checkouts (CRLF clean-filter) | Trusting `git hash-object` / diffs for byte-identity claims | `Get-FileHash` or `hash-object --no-filters`; LF assertions in tests (Pitfall 13) |

## Performance Traps

Patterns that work at small scale but fail as usage grows. Scale here is tiny
(203 component rows, 21 cards) — the traps are about *announcement and
repaint behaviour*, not CPU.

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Live-region announcement per keystroke | SR users hear a stuttering count stream; typing lag in announcements | Debounce/coalesce to settled value (Pitfall 4) | Immediately, for SR users — scale-independent |
| Rebuilding haystack strings per keystroke over full descriptions | Jank on low-end devices as corpus grows | Precompute normalised field strings once at load (Pitfall 11) | Only at ≫10k rows; precompute anyway — it's free |
| Per-card live iframes to "preview themes" from cards/nav | N×(Tailwind CDN + fonts) loads; bandwidth/RAM blowup on mobile | Keep one-iframe-per-document discipline; `variants.html` stays iframe-free (v1.1 precedent) | At 21 cards it already hurts; never adopt |
| `innerHTML` list rebuild per keystroke | Focus loss, layout thrash, state loss (Pitfalls 5, 12) | Toggle `hidden` on existing nodes | Immediately (focus), regardless of size |

## Security Mistakes

Domain-specific security issues beyond OWASP basics — here: record text
escaping and the public-contract surface.

| Mistake | Risk | Prevention |
|---------|------|------------|
| Record text (README-sourced) interpolated into inline `<script>` / JSON without `\u003c` escaping | `</script>` breakout breaks the page; crafted README text injects markup | DOM/`data-*` attributes with existing `esc()`; if baking JSON, copy root `baked()`'s `\u003c` rule + fixture test (Pitfall 12) |
| Rows rebuilt with `innerHTML` from record fields | Every name/description becomes live HTML | Toggle `hidden` only; `textContent` for JS-written strings |
| `javascript:` hrefs or inline `on*` handlers creeping in with the filter script | Existing renderer test bans these deliberately | Replacement test keeps the bans, allows exactly one guarded script (Pitfall 1) |
| `catalogue.json` count added by widening the projection to manifest fields | Internal `note`/`order`/`references` leak risk returns with any plumbing change | Count comes from the component index's counts object only; existing no-internal-keys test stays (extend key scan to the new field's neighbours) |
| Focus-visible/accent styling copied loosely | contrast/focus regressions fail locked CSS tests — or worse, pass after locks are gutted | Style within existing locks or amend locks with rationale (Pitfall 13) |

## UX Pitfalls

Common user experience mistakes in this domain.

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| Hero "Themes/Variants" with no useful landing (404, arbitrary theme, or back-to-same-grid) | Discovery feature that teaches users the nav is unreliable | Decided landing judged by clicks-to-preview; honest label (Pitfall 7) |
| Visible search box that does nothing without JS | Dead-end control; trust loss on the one page for non-JS users | Controls hidden until JS proves itself; full list always rendered (Pitfall 1) |
| 21 identical "Variants" link texts | SR/keyboard users can't tell destinations apart without reading surrounding card | Short visible text + per-theme `aria-label`, house style (Pitfall 8) |
| Filter leaves empty theme headings + wrong per-theme coverage lines | Page looks broken/emptied theme-by-theme; SR heading navigation is noise | Hide zero-result sections; clear restores them (Pitfall 11) |
| No zero-results state | Blank page, user can't tell "no matches" from "page broken" | Server-rendered empty-state message toggled by JS, count text agrees (Pitfall 11) |
| Status filter as bare `<select>` with first option acting as label | Unlabelled control; "All statuses" ambiguity | Real `<label>` + explicit "All statuses" option (Pitfall 3) |
| Per-card variants link for single-page themes labelled identically to multi-page ("N pages") | Users expect multiple pages, land on a 1-row page that's a loop back to the same preview — perceived dead end | "1 page" copy; landing page contributes prompt/palette/tags context (it already does) — don't oversell it as a multi-page index |
| Card tab order grows by 21 stops with no grouping | Keyboard traversal through catalogue gets longer for every discovery add | Acceptable at 21; keep new stops inside the existing card order (meta before tags/actions), don't prepend |
| Hero nav grows but link names drift from page titles ("Components" vs "Component index", "Themes" vs "Variants") | Users can't predict the landing; find-in-page/link-matching fails | Visible text ≈ destination `<h1>`; one vocabulary (Themes vs Variants) picked and used in hero + cards |

## "Looks Done But Isn't" Checklist

Things that appear complete but are missing critical pieces.

- [ ] **Components filter:** full list present with JS disabled, controls absent (not dead) — verify by disabling JS, not by reading code
- [ ] **Filtering:** non-matching rows *and* their links are out of tab order + SR tree (`.row[hidden]` rule present) — verify by keyboard, not screenshot
- [ ] **Result count:** separate `role="status"` region exists in server HTML, announces settled value, server totals line unchanged while filtering
- [ ] **Labels:** search + status controls have `<label for>`; placeholder is redundant hint only
- [ ] **Focus:** filtering with focus inside a row doesn't strand focus on `<body>`
- [ ] **Empty states:** zero-result message appears; zero-count sections hidden; clear-filter restores everything including seed/CMP-less sections without console errors
- [ ] **Status vocabulary:** `readme only` (space) and `readme-only` both match; options are record statuses, not camelCase counts keys
- [ ] **Hero links:** Components + Themes resolve on Pages subpath *and* `file://`; Themes landing is useful within ≤1 further click; no router `close()` side-effect
- [ ] **Card links:** exactly 21 live-theme `variants.html` hrefs, once each, outside `.card-main`, seed absent, "1 page" singular, noscript rows include them
- [ ] **`componentCount`:** present in `catalogue.json`, equals `components.json` `counts.components` and the matched+… sum; empty-corpus fixture = 0 with key present
- [ ] **Contract decision:** additive-vs-bump recorded; if bumped, both files' versions are as intended (split constants or deliberate joint bump)
- [ ] **Byte hygiene:** `generate --check` green *and* diff reviewed — `index.html` hunks confined to nav/card surfaces (+noscript), `CLIENT_JS`/baked data untouched, `components.json` + 21 `variants.html` untouched unless owned
- [ ] **Tests:** every retired pin (script-free, 3-badge, exact-keys, CSS locks) replaced by its successor invariant in the same phase; suite count does not silently fall

## Recovery Strategies

When pitfalls occur despite prevention, how to recover.

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| No-JS break / hidden-by-default list (1) | LOW | Re-render with controls `hidden` + list intact; the generator change is small and `--check` re-pins bytes. No consumer impact (HTML page). |
| `[hidden]` overridden (2) | LOW | Add scoped `[hidden]` display rule; one-line CSS + regeneration. |
| A11y gaps — labels, live region, focus (3–5) | LOW–MED | Markup/script edits in the generator; re-verify with keyboard + SR pass. No data contract involved. |
| Router/history collisions (6) | MED | Revert filter script to isolated IIFE; restore `popstate`-only wiring; re-test deep links over HTTP. Viewer behaviour is user-visible, so verify Back/Close/cold-load explicitly. |
| Dead-end hero target (7) | LOW (HTML) | Repoint href once landing is decided; if a stray hand-written `themes.html` was created, either register it properly or delete it (orphan scan will name it). |
| Card-link defects — nesting, seed, copy (8) | LOW | Fix `renderCard` placement/copy/filter; tests already locate the invariants. |
| Wrong contract call (additive vs bump) (9) | HIGH if published, LOW if pre-push | If still unpublished: record the corrected decision and amend. If consumers exist: the schemaVersion bump *is* the recovery — never silently mutate a shipped 1.0 meaning; version the correction. |
| Wrong/drifted count (10) | MED | Recompute from the single index, add cross-file identity test; if the wrong value shipped in `catalogue.json`, treat as a contract correction (see above), not a quiet byte-fix. |
| Byte-churn accident (13) | LOW | `generate` is deterministic from sources: revert the offending renderer hunk, regenerate, re-diff. Committed artifacts make rollback a normal commit. |

## Pitfall-to-Phase Mapping

How roadmap phases should address these pitfalls. (Workstream labels per the
scope note; GOVERNANCE row = the ENVELOPE decision gate.)

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| 1. JS-required components list | FILTER | JS-disabled load shows full list, no dead controls; row-count assertion in tests |
| 2. `[hidden]` vs `display:flex` | FILTER | Keyboard/SR-tree check that filtered rows are unreachable; CSS rule present |
| 3. Unlabelled controls | FILTER | Generated HTML has `<label for>` per control; axe/manual SR pass |
| 4. Result-count announcements | FILTER | SR pass: one settled polite announcement; totals line immutable under filter |
| 5. Focus loss on filter | FILTER | Keyboard scenario: focus in row → change filter → focus sane |
| 6. Script/router copy-paste collisions | FILTER + NAV | Console clean on both pages; cold-load deep link, Back, Close re-tested over HTTP |
| 7. Themes hero dead end | NAV | Click-through from root (JS on/off, `file://`, subpath) reaches useful landing; hrefs resolve on disk |
| 8. Card variants link defects | NAV | Exactly-21/once/outside-`.card-main`/seed-absent/singular-copy assertions; noscript rows linked |
| 9. Frozen-contract semantics | ENVELOPE (decision first) | Recorded additive-vs-bump decision; version constant(s) as intended; `components.json` diff explained or absent |
| 10. Count source/plumbing | ENVELOPE | Cross-file identity test on real corpus + empty fixture = 0; no literal counts in code |
| 11. Filter semantics/empty sections | FILTER | Fixture queries: description-only no-match, `readme only` matches, html-only slug matches, zero-result state, list-less sections don't throw |
| 12. Inline-script escaping | FILTER | `</script>`/quote fixture record renders and filters correctly; no `innerHTML` rebuild |
| 13. Byte determinism / test churn | GATE (every phase) | Post-generate diff confined to owned surfaces; retired pins replaced, suite count holds; LF/no-timestamp assertions |

## Sources

- Local system (primary, read 2026-12-07): `.planning/PROJECT.md` (v1.2 target
  features; frozen-1.0 envelope decision; "additive-counts vs schemaVersion
  bump resolved explicitly in planning"), `.planning/STATE.md` (25-artifact
  gate, 151-test suite, hash-routing decisions, Windows CRLF/`oc-preview`
  tooling notes, "nothing has been pushed yet" blocker)
- `scripts/lib/render.mjs` — `renderCard` badge guard + placement,
  `renderNoscript`, `baked()` `\u003c` rule, `CLIENT_JS` (`popstate`-only
  routing, `replaceState` seed, `#q` labelled-search precedent,
  `.card[hidden]` rule)
- `scripts/lib/components.mjs` — `renderComponentsHtml` (script-free today),
  `renderRow` name→sourceId fallback, `COMPONENTS_CSS` (`.row{display:flex}`),
  shared `PUBLIC_SCHEMA_VERSION`, counts keys (`readmeOnly`) vs record
  statuses (`readme-only`), list-less empty-theme sections
- `scripts/lib/catalogue.mjs` — one-arg pure projection, envelope/count key
  order, seed `themePage: null`, "changes need a schemaVersion bump" contract
- `scripts/lib/artifacts.mjs` + `scripts/catalog.mjs` — one `expectedArtifacts`
  map, `ROOT_GENERATED_NAMES` orphan scan, single `buildComponentIndex` per run
- `scripts/lib/*.test.mjs` — pins this milestone must consciously replace:
  script-free components HTML + href resolution + CSS locks
  (`components.test.mjs`), 3-badge set / no-"1 pages" (`variants.test.mjs`),
  exact envelope & counts keys (`catalogue.test.mjs`)
- MDN — ARIA `status` role (implicit polite/atomic live region; never move
  focus to it): https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/status_role
- MDN — `<input type="search">` (label requirement; placeholder ≠ label;
  `<search>`/landmark guidance):
  https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/search
- MDN — `HTMLElement.hidden` (hidden semantics; author `display` interaction):
  https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/hidden

---
*Pitfalls research for: kracked_designs v1.2 Discovery (adding nav entry
points, card affordances, live filtering, and a public-envelope count to the
frozen generated catalogue)*
*Researched: 2026-12-07*
