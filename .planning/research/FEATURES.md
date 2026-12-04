# Feature Research

**Domain:** Curated static catalogue of single-file HTML UI mockups (design-mockup gallery + design-system reference library)
**Project:** kracked_designs
**Researched:** 2026-12-05
**Confidence:** MEDIUM-HIGH

> Confidence notes up front: the *catalogue mechanics* (filter, search, preview, copy, deep-link) are well-evidenced from live design galleries (Curated.design, Land-book, MaxiBestOf, shadcn.io, ui-ux-pro-max) and GitHub Pages constraints — HIGH. The *AI-reference framing* (treating each mockup as a documented design system an AI can consume) is the author's own premise plus observed patterns (DESIGN.md files, `data-component` attributes, prompt-tagged catalogues) — MEDIUM. Where a recommendation is mostly project-fit judgment, it is flagged in Notes.

## Premise in One Line

The catalogue is **not** a component marketplace or a live app — it is a **browsable, deep-linkable, documented index of self-contained mockups** whose job is to take a visitor from "which mockup looks like what I need" to "prompt + palette + components + live preview, in one click" (PROJECT.md Core Value). Every feature below is judged against that sentence, and against the hard constraints: **static GitHub Pages, zero npm dependencies, no build step, no backend, no editing mockups**.

---

## Feature Landscape

### Table Stakes (Users Expect These)

The catalogue is not credible or not usable without these. Users don't praise them; they penalise their absence.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| **Every mockup is listed on the Pages index** | A gallery that doesn't enumerate its contents is not a gallery. ~21 folders must all appear. | S | Generated from the manifest so a new folder can't silently go missing. |
| **Card grid with name + one-line description + palette swatch** | Every gallery (Curated, Land-book, Dribbble) opens with a visual card grid. The swatch is the fastest style signal. | S | Swatch chips come straight from each README's colour tokens; can be hand-curated in the manifest. |
| **Live iframe preview of the mockup** | The whole point of these files is *interactivity*; a static screenshot undersells them and can't show hover/JS behaviour. PROJECT.md mandates it. | M | Mockups set no `X-Frame-Options`/`frame-ancestors` (verified in Context), so iframe embedding works. Embed `./<folder>/` on the same origin (Pages). |
| **"Open mockup" fallback link (new tab)** | Iframe preview **will** fail: offline, Tailwind CDN blocked, Google Fonts slow, mobile. A dead preview with no escape = broken catalogue. | S | PROJECT.md Constraint. Always render an explicit open-in-new-tab link beside the iframe, not just on error. |
| **Per-mockup detail view: prompt + description + components** | The documented prompt is the catalogue's unique asset ("here is its prompt" is literally in the Core Value). Each README already contains it. | M | Detail surface can be an in-page expanding panel (no routing) — see dependency note. Surfaced content comes from README/manifest. |
| **Link from index card → its folder README** | Users must be able to read the full house-format doc (Visual & Material Translation table, `CMP-01` list). | S | Trivial `href` to `<folder>/README.md` (GitHub-rendered if viewing repo; raw link target on Pages — see pitfall). |
| **Consistent house format across every folder** | The catalogue's core promise is consistency; one README missing a section breaks trust in every other. `gundam_ui`/`first_order_ui` are the proven template. | M | Already a requirement; feature-wise this is "every card links to a structurally identical doc". Validation is content work, not code. |
| **Root README explaining the prompt formula** | This is the teaching artefact half of the project (PROJECT.md). Without it the catalogue is just a pile of files. | M | Content feature: prompt style, each required phrase, and what each phrase does. Not an interactive feature — but it is a *table-stakes deliverable*. |
| **Responsive / mobile-degrading layout** | Most inspiration-gallery traffic is mobile; the mockups themselves are desktop-dense. | M | Iframes of dense enterprise mockups on a phone are unusable at full size — plan a scaled-down or "tap to open" mobile treatment. |

### Differentiators (Competitive Advantage)

Where this catalogue beats a plain folder listing or a screenshots-only gallery. Aligned to the Core Value (one-click prompt→preview) and to the "AI reference library" premise.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| **Copy-prompt button** | Turns any mockup into a reproducible starting point in one click. No screenshot gallery does this because they don't own the prompt. | S | `navigator.clipboard.writeText()` with a `document.execCommand('copy')` fallback; must work on `http(s)` Pages (clipboard API needs secure context — Pages is HTTPS, fine). Store prompt text in the manifest, not scraped from README at runtime. |
| **Style/tag filter (e.g. `cyberpunk`, `editorial`, `brutalist`, `skeuomorphic`, `enterprise`, `consumer`)** | Solves the actual user question: "show me the warm-paper ones" / "show me dense enterprise HUDs". Curated.design & Land-book compete on exactly this. | S–M | Driven by a controlled vocabulary in the manifest (see "tag vocabulary" below). Pure client-side filter, no server. |
| **Density / tone facet (personal-consumer vs enterprise)** | The authoring prompt itself branches on "personal/consumer (negative spacing) vs enterprise (no negative space)". Surfacing that axis is uniquely native to this project. | S | Two-value facet; could be a toggle chip row. High value, low cost because it's already the author's mental model. |
| **Keyword search over name + description + tags** | Faster than scrolling once the catalogue grows past ~20–30. | S–M | Client-side substring/alias match over manifest fields. No index needed at this size. |
| **Controlled tag vocabulary (fixed set, documented)** | A wild tag soup (users can't filter reliably) is worse than none. A small, documented vocabulary is itself the "design-system" of the catalogue. | S | Define once in a `TAGS` doc/section; validate in the Node script that every folder's tags are in the set. Pairs with filter + search. |
| **Component index / "components shipped" cross-list** | Every README has a `CMP-01…CMP-0N` list. Aggregating them ("which mockups ship a data table? a stepper? a KPI strip?") is exactly the "AI reference library" use case. | M–L | Requires parsing/curating component lists into the manifest. Strong differentiator, but justified only after core is proven — see MVP. |
| **Deep-linkable state (filter/search/mockup encoded in URL)** | Lets the author share "here's the brutalist set" or a specific mockup; standard for modern galleries where previews are also linkable. | M | `?tag=brutalist` / `#gundam_ui` via `history.replaceState`. Enables back/forward. Depends on filter/search existing. |
| **Before/after density comparison (consumer ↔ enterprise, or light ↔ dark)** | Directly showcases the author's signature move (same subject, opposite density/tone). `cyberpunk_ui` already keeps light+dark HUD together. | M–L | Only meaningful where a real pair exists; do NOT synthesise pairs. Treat as an optional per-mockup "variants" link, not a generic slider. |
| **Palette / typography at a glance (colour chips + font names on the card)** | The card itself communicates the design system before opening it; speeds the "which looks like what I need" scan. | S | Derivable from README colour sections; goes in manifest, not live-extracted. |
| **"Reference images" thumbnail strip per mockup** | Shows the moodboard→interface translation the author cares about (references are co-located). | M | Only where reference assets exist locally (some folders have none). Lazy-load; watch repo size. |
| **Machine-readable manifest (`catalogue.json`)** | Makes the catalogue an *API* for AI tools — the literal "reference library for AI" promise. | M | Already a PROJECT.md requirement (manifest + Node script). The public JSON is the differentiator; the generating script is infrastructure. |
| **Keyboard-accessible filtering + visible focus** | Galleries that respect power-users and a11y stand out; also makes it usable without a mouse. | S–M | Native `<button>` chips, focus rings, `/` to focus search. Cheap polish with outsized perceived quality. |

### Anti-Features (Deliberately Do NOT Build)

These seem reasonable for a "gallery" but directly violate the static, zero-dependency, non-destructive constraints in PROJECT.md, or add cost without serving the Core Value.

| Anti-Feature | Why Requested | Why Problematic | Alternative |
|--------------|---------------|-----------------|-------------|
| **Accounts / login / saved favourites server-side** | "Let users save mockups" feels like standard gallery UX. | Requires a backend; PROJECT.md forbids server-side. Also gates the content behind a wall, killing the share-one-link use case. | URL deep-links + browser bookmarks. (Optional purely-client `localStorage` "star" is a maybe, not table stakes.) |
| **CMS / admin panel** | "Easier to add mockups without touching files." | Contradicts "content is the repo"; adds build/deploy and auth surface. Authors edit folders + manifest, run the script. | Manifest + `git mv` + zero-dep Node script (already required). |
| **Analytics / tracking** | "Know what's popular." | Adds a third-party dependency, privacy concerns, and zero value to a personal teaching artefact. | GitHub Pages built-in traffic stats if ever needed. |
| **Comments / ratings / reactions** | "Community engagement." | Needs backend; invites moderation; not a community product (single author's curation). | None needed. |
| **CI build pipeline / bundler / framework (Next, Vite, etc.)** | "Let's make it a real app." | PROJECT.md forbids; reintroduces lockfiles/versions that rot; complexity dwarfs the content. | Static HTML/CSS/vanilla JS; optionally Jekyll-free raw HTML served as-is (note Pages' Jekyll quirks below). |
| **Static screenshot gallery instead of live iframe** | "Screenshots are more reliable/faster." | Undersells the interactivity that *is* the product; screenshots go stale and must be regenerated. | Live iframe + explicit open-link fallback. |
| **Editing/redesigning the mockups for aesthetics** | "Clean them up to look consistent in cards." | Violates non-destructive constraint; the mockups are the artefact. | Frame them in consistent card chrome; never touch the HTML. |
| **Full-text code viewer / syntax-highlighted source per mockup** | "Show the code." | The value is prompt + design language + preview, not a code dump (code is already in the repo). Adds heaviness. | Link to the raw file on GitHub. |
| **Auto-generating tags/descriptions by scraping the README at runtime** | "Stay in sync automatically." | Fragile, slow, and breaks the moment a README's prose changes; markup-derived data is brittle. | Curate tags/description in the manifest; validate in the Node script that every folder has an entry. |

---

## Feature Dependencies

```
Manifest (catalogue.json + Node generator)            [foundation]
    ├──requires──> every folder has one entry (folder, title, description, tags, palette, prompt)
    │
    ├──enables──> Card grid / index listing
    │                 └──requires──> Live iframe preview + Open-fallback link
    │                 └──requires──> Detail view (prompt/description/components)
    │
    ├──enables──> Tag filter ──requires──> Controlled tag vocabulary
    │                 └──requires──> Search (shares the same data fields)
    │
    ├──enables──> Deep-linkable state ──requires──> Filter/Search (needs something to encode)
    │
    └──enables──> Palette/typography at-a-glance ──requires──> manifest palette fields

Copy-prompt button ──requires──> Detail view (or card) with prompt text present

Component index ──requires──> curated per-folder component lists in manifest
                            ──enhances──> Search / filter (component becomes another facet)

Before/after comparison ──requires──> per-mockup "variants" field (only where a real pair exists)
                            ──conflicts──>  (with) inventing pairs; do not synthesise

Machine-readable public JSON ──shares artifact with──> Manifest (same file, published)
```

### Dependency Notes

- **Card grid requires Manifest:** every other feature reads one source of truth. Hand-editing the HTML per mockup is the thing the script exists to prevent; building the grid off the manifest is what makes "add a folder → rebuild" a one-liner.
- **Live preview requires same-origin path:** the iframe `src` must point at `./<folder>/` (which resolves to `index.html`), so the "every mockup is `index.html`" folder convention is a *dependency of the preview feature*, not just a nicety.
- **Open-fallback link is required by live preview, not optional:** treat it as part of the preview component, not a separate nice-to-have.
- **Filter and search share the manifest data model:** build them together from the same fields (name, description, tags, density) so they don't drift.
- **Deep-links require filter/search to exist first:** no point encoding state before there is state.
- **Component index requires extra curation effort**, so it depends on the manifest existing *and* on the author doing per-folder component-list clean-up — a content task that must be sequenced *after* the READMEs are finalised.
- **Before/after comparison conflicts with the non-destructive + no-synthesis rules:** only reuse pairs that already coexist (e.g. `cyberpunk_ui` light/dark); never fabricate a "comparison" by generating new mockups.

---

## MVP Definition

### Launch With (v1)

Minimum to validate "one click from shape → prompt → preview". All are P1.

- [ ] **Manifest (`catalogue.json`) + zero-dependency Node generator** — foundation; every folder represented; regenerates the Pages index. *Why essential: without it there is no list, and hand-listing rots.*
- [ ] **Card grid listing every mockup** (name, one-line description, palette swatch, folder link). *Why essential: the gallery itself.*
- [ ] **Live iframe preview + explicit open-in-new-tab fallback.** *Why essential: the interactivity is the product; fallback honours the graceful-degradation constraint.*
- [ ] **Per-mockup detail view exposing the prompt (copy-prompt button), description, and `CMP-0N` component list.** *Why essential: "see its prompt" is in the Core Value verbatim; copy is the differentiator that makes the prompt actionable.*
- [ ] **Link to each folder's house-format README.** *Why essential: full docs must be reachable in one click.*
- [ ] **Root README explaining the prompt formula.** *Why essential: teaching artefact half of the project.*
- [ ] **Responsive layout that degrades to "open in new tab" on small screens.** *Why essential: dense mockups in a phone-sized iframe are unusable.*

### Add After Validation (v1.x)

Trigger: v1 ships, the author uses it to browse their own catalogue and finds scrolling insufficient. All P2.

- [ ] **Controlled tag vocabulary + style/density filter** — add when the grid exceeds ~1 screenful or the author keeps scrolling to find a vibe.
- [ ] **Keyword search** — add when filter alone isn't enough; cheap once the manifest fields exist.
- [ ] **Deep-linkable state (`?tag=…` / `#folder`)** — add when the author wants to share a filtered view or a specific mockup.
- [ ] **Palette + typography at-a-glance on cards** — add if palette info proves useful before opening a card.
- [ ] **Keyboard-accessibility pass (focus, `/` to search)** — add alongside search.

### Future Consideration (v2+)

Defer until the core is proven and the READMEs are finalised.

- [ ] **Component index / cross-list of shipped components** — high value for AI-reference use, but needs curation; defer until component lists are stable. (P2/P3 boundary.)
- [ ] **Reference-image thumbnail strip** — defer; only benefits folders that actually have local references, and adds asset-weight concerns.
- [ ] **Before/after density (consumer↔enterprise) / light↔dark comparison** — defer; only where real pairs exist; do not synthesise.
- [ ] **Published public `catalogue.json` as a small "API"** — defer formal packaging until the fields have stabilised (the artifact already exists as the manifest).

---

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Manifest + Node generator | HIGH (foundation) | MEDIUM | P1 |
| Card grid of all mockups | HIGH | MEDIUM | P1 |
| Live iframe preview + open-fallback | HIGH | MEDIUM | P1 |
| Detail view: prompt + copy-prompt | HIGH | MEDIUM | P1 |
| Link to folder README | HIGH | LOW | P1 |
| Root README prompt formula | HIGH | MEDIUM (writing) | P1 |
| Responsive / mobile "open" degradation | HIGH | MEDIUM | P1 |
| Controlled tag vocabulary | MEDIUM | LOW | P2 |
| Style/tag filter | HIGH | MEDIUM | P2 |
| Density facet (consumer vs enterprise) | MEDIUM-HIGH | LOW | P2 |
| Keyword search | MEDIUM | MEDIUM | P2 |
| Deep-linkable state | MEDIUM | MEDIUM | P2 |
| Palette/typography at-a-glance | MEDIUM | LOW | P2 |
| Keyboard accessibility | MEDIUM | LOW-MEDIUM | P2 |
| Component index (cross-list) | MEDIUM-HIGH (AI use) | HIGH | P3 |
| Reference-image strip | LOW-MEDIUM | MEDIUM | P3 |
| Before/after comparison | LOW-MEDIUM | MEDIUM | P3 |

**Priority key:** P1 = must have for launch · P2 = should have, add when possible · P3 = nice to have, defer.

---

## Competitor / Neighbour Analysis

| Mechanism | shadcn.io / shadcn registries | Curated.design / Land-book | ui-ux-pro-max (skill) | Our Approach |
|-----------|-------------------------------|----------------------------|-----------------------|--------------|
| Discovery | Search + category groups (17 groups) | Search + industry/style/typeface/colour filters | Searchable CSV across domains (style, colour, typography) | Card grid + controlled tag/density filter + search (P2) |
| Preview | Live rendered demos per component | Desktop screenshot/video of full site | None (data + prompt keywords) | **Live iframe of the actual mockup** + open-fallback |
| "Take it away" | Copy install command / copy code | Links to live site | Copy AI prompt keywords | **Copy-prompt button** (we own the prompt) |
| Reference metadata | Anatomy/API per component | Tags + screenshots | Style + palette + font pairing + CSS keywords | Palette chips + fonts + Visual/Material table + `CMP-0N` list |
| Machine use | MCP server / registry API (Pro) | — | Skill/CLI search | `catalogue.json` manifest (zero-dep, static) |
| Hosting model | Account + CLI/registry | Dynamic site | Local skill | **Static GitHub Pages, no build, no deps** |

Takeaway: the differentiators that fit THIS project and its constraints are **copy-prompt, live iframe, a density facet, and a public manifest** — precisely because we own the source prompts and the mockup files, which screenshot galleries and component marketplaces do not.

---

## Sources

- PROJECT.md (Core Value, Out of Scope, Constraints) — HIGH (internal, authoritative for scope).
- `gundam_ui/README.md`, `first_order_ui/README.md`, `metro_ui/README.md`, `shoes_ui/README.md`, `harry_potter_moodboard_ui/README.md` — HIGH (establish the house format / `CMP-0N` component convention / prompt sections).
- shadcn.io components catalogue (https://www.shadcn.io/ui) — HIGH (live gallery: search, category groups, live demos, copy/install command, DESIGN.md/AI angle).
- Curated.design, Land-book, MaxiBestOf summaries via adhamdannaway "Best free web design inspiration sites" and Magic UI blog — MEDIUM (filter sets: industry/style/colour/typeface; section-level filtering; live vs screenshot preview debate).
- ui-ux-pro-max skill docs (style domain, palettes, prompt keywords) — MEDIUM (design-language-as-searchable-catalogue pattern; prompt-keyword reuse).
- GitHub Pages / Jekyll docs (https://docs.github.com/en/pages/...) — HIGH (static hosting constraints; Jekyll quirks e.g. underscore/dot-prefixed paths and `.md` serving behaviour that affect README/link targets).
- Assumption flagged: mockups are self-contained & frameable is taken from PROJECT.md Context ("None set `X-Frame-Options` or `frame-ancestors`") — MEDIUM-HIGH; re-verify if any new mockup is added.

---
*Feature research for: kracked_designs curated HTML mockup catalogue*
*Researched: 2026-12-05*
