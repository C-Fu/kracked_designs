# Pitfalls Research

**Domain:** Adding an authored design-token theme system (21 themes, fixed 10-token schema),
a pure Node theme engine, and a generated root `theme-preview.html` with a live-switching
`<select>` and `#theme/<key>` hash route to an existing deterministic generated static site
(stock-Node generators, committed HTML artifacts, byte gate, zero deps, GitHub Pages root deploy,
file:// support, one reader drawer + one viewer router already sharing the hash stack)
**Researched:** 2026-12-07
**Confidence:** HIGH for this-system pitfalls (traced to the current renderer, reader, artifact
registry and test code named below); HIGH for the WCAG and History API claims (W3C/MDN sources at
the end); MEDIUM for assistive-tech behaviour and first-paint timing, which need browser UAT.

> Scope note: v1.0–v1.3 architecture is **not** re-researched here. Every pitfall below is about
> *adding* v1.4's features to the shipped system: the shared hash grammar in
> `scripts/lib/reader.mjs`, the root router in `scripts/lib/render.mjs`, the 25-artifact registry in
> `scripts/lib/artifacts.mjs`, and the reader drawer that already owns part of the history stack.
>
> Phase labels below are by workstream, not number — map them onto whatever numbers the roadmap
> assigns:
> **ENGINE** = token schema, validation, CSS rendering, theme list, contrast math ·
> **DATA** = authoring the 21 theme definitions ·
> **PREVIEW** = `theme-preview.html` shell, UI kit, select markup, head script, scoping ·
> **ROUTE** = `parseHash` extension, history session, coexistence with the reader ·
> **A11Y** = select semantics, focus, announcements, no-JS ·
> **GATE** = artifact registry, determinism, tests, byte regression, validate coverage.

## Grounding: the shipped system this milestone plugs into

Everything below was read from the current tree on 2026-12-07, not assumed.

| Area | What exists today | Why it constrains v1.4 |
|---|---|---|
| Shared hash grammar | `parseHash(hash, byFolder)` is a discriminated union `readme` / `viewer` / `none` (`reader.mjs:237–258`). Its **exact source** is interpolated into the root client script (`render.mjs:411`), the drawer core (`reader.mjs:274`) and the readme route glue (`reader.mjs:548`). | A `theme` branch changes every page at once. Collision and per-page ownership must be designed, not improvised. |
| Root router | `route()` on `popstate` only; seeds `history.replaceState({kd:"base"})` on load; closes the viewer only when the hash is empty or a `data-closing` marker is set (`render.mjs:552–576`). `#grid` is deliberately a no-op fragment (accepted S6 deviation). | The theme route must not disturb this frozen behaviour, and must not add a second `popstate`/`hashchange` listener. |
| Reader history | Drawer owns its history session: push on open, replace within, seed on cold load, guarded `history.back()` on dismiss (`reader.mjs:300–333`). Seeded dismiss replaces the URL with `pathname+search`, dropping any hash (`reader.mjs:331`). Readme route glue closes only on empty hash or `data-closing` (`reader.mjs:550–560`). | A theme router is a second URL owner on the same page. Seed clobber and "drawer stays open over `#theme`" are real, not hypothetical. |
| Artifact registry | 25 artifacts: 4 root files + 21 `variants.html` (`artifacts.mjs:54–68`). `ROOT_GENERATED_NAMES` has exactly `index.html`, `catalogue.json`, `components.json`, `components.html` (`artifacts.mjs:27–32`). Orphan scan only knows those names (`artifacts.mjs:71–100`). `--check` byte-compares Buffers (`artifacts.mjs:106–127`). | `theme-preview.html` must be added to **both** structures or it is half-registered. |
| Loose-root detection | `validate` exempts a root HTML file only if its first **2048 characters** contain `GENERATED_MARK` (`validate.mjs:143–159`, marker check at 150–151). | The new page must carry the marker early, or `validate --strict` fails it as a loose mockup. |
| Existing token vocabulary | Three copies of a 10-variable root block with names `--bg --panel --line --text --dim --accent --accent-2 --radius --mono --sans` (`reader.mjs:16`, `variants.mjs:21–26`, `components.mjs:476–481`). | The v1.4 schema uses different names (`background surface border text textMuted accent accentAlt radius fontSans fontMono`). Two vocabularies on one page is a collision waiting to happen. |
| Hero nav | Server-rendered anchors only; order is asserted by tests (`render.mjs:235–241`, `render.test.mjs:119–127`). | The theme-preview link is a one-line server-rendered addition, and its position is pinned by a test. |
| Test pins | `variants.test.mjs:64` asserts **25** artifacts; `artifacts.test.mjs:313` asserts **23** HTML pages and branches on classic-script/template counts (317–328); `render.test.mjs:119–127` pins hero anchor order. | Adding one page with 2–3 classic scripts deliberately breaks existing assertions. That churn must be planned, not "loosened". |
| Determinism conventions | LF via `.gitattributes` for `*.html`, `*.json`, `*.mjs`; byte gate over raw Buffers; manifest ordered by numeric `order` (`artifacts.mjs:55–57`); `normalize()` strips BOM/CRLF (`markdown.mjs:20–24`). | The new page and token file inherit every one of these constraints. |

---

## Critical Pitfalls

### Pitfall 1: Token values are interpolated into `<style>` without a CSS-safe grammar

**What goes wrong:**
The engine builds a stylesheet by string concatenation. A token value such as
`fontSans: "Inter; } body { display:none } x {"` escapes its declaration and block;
`"</style><script>…` terminates the raw-text element; a backslash or `@import` starts new CSS
constructs. Even a benign typo silently breaks a theme: `radius: "10"` (no unit) is invalid for
`border-radius`, `background: "#FFF"` is accepted by browsers but unparseable by the contrast
checker, a trailing `;` creates an empty declaration. `esc()` is **not** a fix for CSS: HTML
entities are not decoded inside `<style>` (`&quot;` stays literal), so HTML-escaping a CSS value
corrupts it while doing nothing for `</style`.

**Why it happens:**
JSON values are "just strings", and the repo's existing habit is `esc()` at the HTML boundary
(`html.mjs:9–16`). The manifest validates hex for `palette` (`manifest.mjs:24`), but the new token
file has no equivalent yet. The engine is written by someone thinking about colours, not parsers.

**How to avoid:**
Validate every value against a per-token grammar before any rendering, and reject, never
sanitise:

| Token kind | Grammar |
|---|---|
| 7 colour tokens | `^#[0-9a-fA-F]{6}$` only (6-digit hex; normalise case or reject non-canonical). No named colours, `rgb()`, alpha, `transparent` or `currentColor` — the contrast math needs a parseable value. |
| `radius` | A single non-negative length or percentage: `^(?:0|\d+(?:\.\d+)?(?:px|rem|em|%))$`; cap absurd values (e.g. ≤ 999px) as a warning. |
| `fontSans`, `fontMono` | Comma-separated family list; each family a plain identifier with spaces/hyphens or a double-quoted name; must end in a generic (`sans-serif`, `monospace`, `system-ui`, …); reject `url(`, `@`, `;`, `{`, `}`, `\`, `<`, `>`, `!`. |

In addition, one shared defence-in-depth check over every value: reject control characters,
`<`, `>`, `{`, `}`, `;`, `\`, `@`, `!important`, `url(`, `expression(`, `var(`, `</`, and values
longer than ~200 chars. Render by iterating the **fixed schema array**, never by spreading the
parsed object (Pitfall 3 covers extras). The theme key is validated separately (Pitfall 2).

**Warning signs:**
- A theme "works" except one property, and `getComputedStyle(el).getPropertyValue('--text')` is empty.
- The generated `<style>` contains an HTML entity such as `&quot;`.
- Counting declarations per theme block yields ≠ 10.
- A value contains whitespace-delimited CSS at all.

**Phase to address:** ENGINE (grammar + validator) and GATE (malicious/typo fixtures, generated-output assertions).

---

### Pitfall 2: The theme key from the URL is treated as trusted text

**What goes wrong:**
`#theme/<key>` is user input. If the decoded key is interpolated into
`[data-theme="${key}"]`, an `<option value="${key}">`, a `data-theme` attribute, or used to index
a plain object, then a crafted hash can break the selector/markup (`"`, `]`, `{`, `}`,
`</option>`), index prototype properties (`__proto__`, `constructor`), or create duplicate state
for casing/encoding variants (`#theme/GUNDAM_UI`, `#theme/gundam_ui`, `#theme/gundam_ui%2F`).
A `select.value = key` for a key that has no option silently blanks the control.

**Why it happens:**
Theme keys look like repo-owned identifiers, so they get treated as constants. But they arrive
through the same channel as the readme key, and the readme parser deliberately decodes almost
anything and fails safely later (`reader.test.mjs:328–364`).

**How to avoid:**
- One canonical key form: the manifest `folder` (e.g. `gundam_ui`), lowercase, matching
  `^[a-z0-9][a-z0-9_-]*$`. Do not mix `id` and `folder`; do not invent a display-derived key.
- Resolve with a `Map` (or `Object.create(null)` plus `hasOwnProperty`), never `map[key]` on a
  plain object.
- Never interpolate the hash value. Interpolate only keys taken from the already-validated theme
  map/array; the hash only *selects*.
- `parseHash` returns the decoded string; the route validates it and falls back. Keep the
  existing decode try/catch (`reader.mjs:241–247`).
- Test `#theme/%22%5D%7B`, `#theme/__proto__`, `#theme/constructor`, `#theme/GUNDAM_UI`,
  `#theme/a%2Fb`, `#theme/`, `#theme`.

**Warning signs:**
- A generated selector exists that is not in the theme list.
- The select contains an option whose value is not a theme block key.
- A weird hash produces a console error instead of a fallback.

**Phase to address:** ROUTE (parsing/validation) and ENGINE (map shape).

---

### Pitfall 3: The theme set silently drifts from the manifest

**What goes wrong:**
There are now two hand-maintained lists: `mockups.json` and the theme token file. A theme added
with `catalog.mjs add` or renamed during a reorganisation has no token entry; the engine iterates
"themes it knows" and the preview quietly shows 20. Or a seed/removed folder keeps its entry, or a
theme is declared twice (JSON duplicate key → last one wins silently), or the file's object order
differs from manifest order and the select is scrambled. `generate --check` cannot catch a missing
theme if the engine silently skipped it: the gate only compares the bytes the engine chose to
render.

**Why it happens:**
A join with no owner. The seed entry (`abstract_brutalist_ui`) exists in the manifest, `order` is
not array order, and object iteration is easy to mistake for "manifest order".

**How to avoid:**
- The engine validates **exact set equality** against the same previewable set the artifact
  registry uses (`status !== 'seed' && pages.length > 0`, `artifacts.mjs:55–57`), and the error
  names every missing and extra key.
- Canonical order comes from `manifest.mockups` sorted by numeric `order`, tie-broken by
  code-unit folder compare. Never `readdir`, never `localeCompare`, never object insertion order.
- Display names come from the manifest title only. Do not author a second name in the token file.
- Reject duplicate keys (custom JSON parse/reviver, or a schema that forbids them) and duplicate
  display names.
- Add a `validate` finding (new code, e.g. `THEME-01-missing-tokens`) that loads the theme file, so
  `validate --strict` fails before `generate` has a chance to skip.
- Do **not** cross-validate token colours against `manifest.palette`: the palette is a 1–6 colour
  identity swatch (often accent-first), not a background/surface contract. Coupling them produces
  false failures.

**Warning signs:**
- Select option count ≠ 21, or a theme block exists with no option.
- Adding a theme passes validate but the preview doesn't change.
- `generate --check` is green after a theme rename that never regenerated the page.

**Phase to address:** ENGINE + DATA + GATE (validate coverage, set-equality test pinned at 21).

---

### Pitfall 4: Syntactically valid tokens that render a broken theme (no contrast gate tied to actual use)

**What goes wrong:**
Every value is valid CSS, but the theme is unusable: `text` on `background` or `surface` fails
4.5:1; `textMuted` is unreadable at body size; `accent` is used as a button fill with `text` on top;
`border` disappears; the focus ring vanishes. The fixed 10-token schema has no
success/warning/danger tokens, so the kit hardcodes red/green for alerts and statuses and those
stop following the theme. Conversely, an over-strict checker rejects authentic neon themes and the
author disables it.

**Why it happens:**
"It renders" is mistaken for "it works". Contrast is invisible in code review, tokens are picked
by eye from the mockups, and the schema's token names are semantic-sounding enough to assume any
combination is legal.

**How to avoid:**
- Write the kit's **usage matrix first**: every place a token is used as foreground on a background
  (text/background, text/surface, textMuted/background, textMuted/surface, accent-as-text/background,
  text-on-accent-fill, border/background, border/surface, focus-ring/background and /surface).
- Then validate exactly those pairs with WCAG relative luminance: normal text ≥ 4.5:1, large text
  and UI boundaries/focus indicators ≥ 3:1 (W3C 1.4.3 and 1.4.11).
- Report theme + pair + measured ratio. A boolean is not actionable.
- Derive state colours from tokens (`color-mix()`, opacity, or accent-only alerts) rather than
  adding hex literals; if the kit truly needs a fifth semantic colour, that is a schema decision
  to raise, not a silent hardcode.
- If a real theme fails, fix the authored token or record a named, reviewed exemption with the
  measured ratio. Never blanket-downgrade to a warning.
- Test the select itself under every theme: its text/background pair is part of the matrix.

**Warning signs:**
- Any literal hex in the kit CSS.
- A theme where the select, table header or secondary text disappears.
- Review comments quoting contrast numbers.
- "It looks fine in the dark themes."

**Phase to address:** ENGINE (contrast math) + DATA (fix the 21 sets) + PREVIEW (usage matrix).

---

### Pitfall 5: `#theme/<key>` is grafted onto the shared `parseHash` union without an ownership table

**What goes wrong:**
`parseHash` is injected into three browser scripts. Adding a `theme` branch changes every page at
once. Naive orderings collide: a future readme key or folder named `theme`; `#theme/x` versus
`#/theme_ui/index.html`; `#grid` accidentally matching; `#theme` with an empty key. Each page must
also define what it does with a `theme` kind: the root page ignores it (or worse, `liveUrl()`
starts returning true for it, changing card-reveal behaviour at `render.mjs:347,413`), the variants
page ignores it, and the preview page applies it. A catch-all "else → reset to default" in the
preview route makes opening a README (`#readme/...`) wipe the theme.

**Why it happens:**
`parseHash` was designed as "the first segment decides the grammar", with `readme` reserved only
because folders end in `_ui` (`reader.mjs:230–236`). A second reserved word needs the same explicit
invariant and a per-page switch, but the function is shared as opaque source text.

**How to avoid:**
- Extend the union table in `reader.test.mjs:328–364` with theme rows (`#theme/<key>`, `#theme`,
  `#theme/`, `#theme/a/b`, `#theme/%E0%A4%A`, `#theme/gundam_ui%2Fdark`, `#theme/readme/x`,
  uppercase) and re-assert **every existing row unchanged** (`#grid` none, readme rows, viewer rows).
- Document the reserved-first-segment invariant next to `parseHash`: `readme`, `theme`; folders
  always end `_ui`; reserved words are lowercase and exact.
- Give every page an explicit `switch (kind)` with a defined `none` branch; never a catch-all that
  resets state.
- One `popstate` listener per page. Never add `hashchange` alongside (the project already proved
  that double-fires in Chrome).
- Decide what extra segments mean (`#theme/a/b`): reject to fallback, or treat `a/b` as the key and
  then fail key validation. Test it either way.

**Warning signs:**
- The root viewer opens for a `#theme/...` hash.
- Back from a README changes the theme, or `#theme` throws.
- An existing `parseHash` row in the test table changes expected value.
- Tag toggling on root no longer reveals the first card under `#theme/...` (the `liveUrl()` side effect).

**Phase to address:** ROUTE.

---

### Pitfall 6: Two history writers on one page, and a drawer that never closes on the theme route

**What goes wrong:**
On cold load, `READER_CORE_JS` seeds `history.state` with `{kd:'readme'}` via `replaceState`
(`reader.mjs:317–321`), and a theme router seeds `{kd:'theme'}`. The later seed clobbers the
earlier one, so `dismissReader()`/`originOf()` see the wrong owner and Back becomes
unpredictable. On `popstate` from `#readme/...` to `#theme/<key>`, the readme route glue sees kind
`theme`, is neither readme nor empty/`data-closing`, and does nothing (`reader.mjs:550–560`): the
drawer stays open over a theme URL. A theme route that calls `pushState`/`replaceState` while
handling `popstate` creates loops or skipped entries. And `dismissReader()` on a seeded entry
replaces the URL with `pathname+search` (`reader.mjs:331`), dropping `#theme/<key>` entirely.

**Why it happens:**
v1.3 deliberately gave the drawer sole ownership of drawer history. v1.4 adds a second URL-owned
surface to the same page without a written ownership rule.

**How to avoid:**
- One owner per concern, written down:
  - **Head script:** applies DOM only. No history writes.
  - **Theme router:** owns theme writes.
  - **Drawer core:** owns drawer writes.
- Seed only when `history.state` is null or its `kd` is your own kind. Never overwrite another
  `kd`.
- On `popstate` to a theme hash, apply the theme, sync the select, and close an open drawer via
  the existing `kd:reader-route-close` event (or unify both surfaces in one `route()` like
  `render.mjs:557–569`).
- Select `change`: apply + push (call apply directly; `pushState` fires no `popstate`). Never push
  the same URL twice (the root router already checks `location.hash !== url`, `render.mjs:457`).
- `popstate`: apply only, never push/replace.
- Back to a foreign or empty hash: keep the current theme; do not reset.
- If `#theme/default` is canonical, seed it once on cold load with `replaceState`; never seed on
  `popstate`.
- Add a state-table test: cold `#theme`, cold `#readme`, open readme from `#theme`, Back, Forward,
  close button, Esc, unknown key, empty hash.

**Warning signs:**
- Two Back presses needed to leave a theme.
- The drawer is open while the URL is `#theme/...`.
- `history.state.kd` changes without a matching URL change.
- One selection creates two history entries.

**Phase to address:** ROUTE + PREVIEW integration.

---

### Pitfall 7: Flash of wrong theme and select desync on cold load

**What goes wrong:**
All 21 blocks are in the CSS, but `data-theme` is set by the body-end script. A cold load of
`#theme/metro_ui` paints the default (dark) page first and then flips to the light theme: a visible
flash (FOWT/FOUC), with the select still showing the default until it is synced. If the base
`:root` block is not exactly the default theme, even a no-hash load flashes. Any colour transition
animates the flip and makes it worse.

**Why it happens:**
The standard localStorage recipe does not apply (the requirement forbids storage), so the hash must
be read before paint. A script at the end of `<body>` is too late; browsers paint once the head is
parsed.

**How to avoid:**
- Emit a tiny **render-blocking inline classic script in `<head>`, before the `<style>`**: read
  `location.hash` in try/catch, validate against an inlined key array generated from the same
  source as the options and CSS blocks, then
  `document.documentElement.setAttribute('data-theme', key)` and set the derived
  `color-scheme`. No history writes.
- Generate the base `:root` defaults from the same default theme data (not hand-typed), so no-hash
  and no-JS match.
- Render the select with the default option selected; then either a 3-line script immediately
  after the select (still before first paint) sets `select.value` from the already-applied dataset,
  or accept a brief text desync. Never dispatch a synthetic `change`.
- No colour transitions until after load (or none at all). Respect `prefers-reduced-motion` if any
  are added.
- Verify with a real browser (throttled CPU/network filmstrip); `node:test` cannot see paint.

**Warning signs:**
- A screen recording shows the flip.
- First-frame select text ≠ stage theme.
- `color-scheme` stays `dark` on a light theme (native select/scrollbars look wrong).
- A transition runs on initial load.

**Phase to address:** PREVIEW (head script + select markup), verified in browser UAT.

---

### Pitfall 8: Two token vocabularies, a specificity fight, and theme bleed into the reader drawer

**What goes wrong:**
The repo already has a 10-variable root set with **different names** (`--bg --panel --line --text
--dim --accent --accent-2 --radius --mono --sans`) in three files. If the engine emits
`--background/--surface/...` but the kit CSS uses the legacy names (or vice versa), switching does
nothing. If the engine emits the legacy names on `:root`, the reader drawer (which consumes them)
changes appearance with every theme and its markdown link/accent styles can fail contrast. And
`:root{...}` and `[data-theme="x"]{...}` have equal specificity (0,1,0 each), so whichever comes
later wins: a base block placed after the theme blocks silently overrides every theme.

**Why it happens:**
Three lookalike copies already exist, so everyone assumes "the tokens are already there". The new
schema was named semantically and doesn't match the old shorthand.

**How to avoid:**
- One vocabulary for the preview, with an explicit mapping table in a comment if both must exist.
- Emit theme blocks as `:root[data-theme="<key>"]` (0,2,0), after the base `:root` block.
- Decide deliberately whether the page chrome follows the theme:
  - **Recommended:** the kit and select follow the theme; the reader drawer keeps its neutral
    legacy tokens (do not redefine `--bg/--panel/...` on `:root` from the theme engine). Scope kit
    variables under a container if needed.
  - If the whole page follows the theme, then the drawer is part of the theme: add its pairs to the
    contrast matrix and UAT it, because v1.3's drawer styling was never designed for 21 palettes.
- Test that every `var(--x)` in the kit CSS is declared by the engine, and every engine token is
  used at least once.

**Warning signs:**
- The select changes but the cards don't.
- The drawer turns pink in one theme.
- `--bg` and `--background` both appear in the same page.
- `getComputedStyle(document.documentElement).getPropertyValue('--background')` is empty.

**Phase to address:** PREVIEW + ENGINE.

---

### Pitfall 9: The UI kit is copied instead of derived (and collides with page CSS)

**What goes wrong:**
The fast path is to copy a mockup's HTML/CSS (Tailwind Play CDN + Google Fonts + bespoke classes)
or to copy the catalogue hero/card CSS. The first imports a runtime CDN (breaks offline/file://,
makes 21 themes impossible, and mockup HTML is frozen anyway); the second creates a fourth drifting
copy of the page chrome, and generic class names (`.card`, `.badge`, `.tag`, `.row`) collide between
kit, page and reader CSS, producing style-order-dependent hybrids. Hand-writing the same button six
times gives inconsistent and inaccessible one-offs. Hardcoded colours mean the "theme preview"
previews nothing.

**Why it happens:**
Copying is faster than extracting, the existing CSS is right there, and "representative" is
mistaken for "pixel-identical to the mockups".

**How to avoid:**
- Namespaced, token-only `KIT_CSS` (`.kit-btn`, `.kit-card`, `.kit-badge`, …) built from the
  10 variables; no Tailwind, no Google Fonts, no iframes, no reads of mockup HTML.
- A data-driven section builder (array of `{id, title, html}`) so repeated components come from
  one function, not repeated markup.
- Reuse the page shell CSS by importing `READER_CSS` for the drawer rather than retyping it. If
  extracting the triplicated root block is cheap, do it as one small shared module; do **not**
  refactor all pages this milestone.
- Keep kit samples inside `<main>` with exactly one `h1`; use `h2`/`h3` for sections (no second
  `h1`), no nested `<main>`, no unlabelled second `<nav>` landmark, no `role="alert"` on static
  samples, no `<form>` that can submit, and no `href="#"` demo links (they mutate the hash and
  fight the router).
- Sample copy is escaped like any other generated text (`esc()`), including prompts containing
  quotes, `&` and backticks.

**Warning signs:**
- `cdn.tailwindcss.com` or `fonts.googleapis.com` appears in `theme-preview.html`.
- A hex literal in `KIT_CSS`.
- Two components that look the same but have different markup.
- Clicking a demo button or link changes the URL.
- A heading outline with two `h1`s.

**Phase to address:** PREVIEW.

---

### Pitfall 10: Non-determinism and a half-registered artifact on the new large page

**What goes wrong:**
The page is the largest hand-generated root file and joins a byte gate. Non-determinism makes
`generate --check` flap: object iteration of the theme map, `localeCompare`, unsorted `Set`,
`Date`, CRLF, Windows separators, template-literal indentation. The artifact is generated but not
registered: absent from `ROOT_GENERATED_NAMES` (`artifacts.mjs:27–32`) the orphan scan never sees a
stale copy; absent from `expectedArtifacts` (`artifacts.mjs:54–68`) `--check` never validates it.
Without `GENERATED_MARK` in the first 2048 characters, `validate` reports it as a loose root mockup
(`validate.mjs:150–151`). Existing pins break: `variants.test.mjs:64` (25 artifacts),
`artifacts.test.mjs:313` (23 HTML pages) and its script/template branch (317–328),
`render.test.mjs:119–127` (hero order). A theme page with head script + reader + theme router has
**three** classic scripts and does not fit the "reader only" else branch.

**Why it happens:**
Generated-page work feels done when the file appears; the registry, marker and pinned counts are invisible.

**How to avoid:**
- Order themes from the manifest (numeric `order`, code-unit tie-break), never `localeCompare`.
- Normalise token text on load (trim, LF, lowercase hex, reject newlines).
- No timestamps or environment values in the output.
- Test purity: render twice → identical bytes; shuffle the token object's keys → identical bytes
  (if order is manifest-driven); CRLF input → identical output.
- Add the artifact to **both** registry structures in the same commit as its renderer.
- Put `GENERATED_MARK` in the head comment, before the big style block.
- Update pinned counts deliberately (25→26, 23→24) and add an explicit `theme-preview.html`
  branch to the cross-page invariant with its expected classic-script count and template-key set,
  rather than loosening the assertion.
- At the gate, prove the other artifacts are byte-identical (hash or `git diff --stat`) so the new
  page is the only generated change.

**Warning signs:**
- `--check` passes locally, fails on another checkout.
- The page is reported as an orphan after a rename.
- `validate` says "loose root mockup theme-preview.html".
- Only the artifact-count assertion fails.
- Unrelated artifacts appear in the diff.

**Phase to address:** GATE, woven through every phase that touches the artifact map.

---

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|---|---|---|---|
| Token values as free strings validated only by "browser didn't complain" | Fast authoring | Broken theme ships; contrast checker can't even parse it | Never |
| Hardcoded hexes in the kit for success/warning/danger | Alert looks right today | Themes stop controlling the page; light themes break; schema quietly grows | Only if the kit is relabelled a static demo and the alert uses no colour semantics |
| Leaving the reader drawer on legacy tokens while the kit themes | No drawer redesign | Two vocabularies forever; confusion when someone retires the legacy block | Acceptable for v1.4 if documented and tested |
| `replaceState` on every select change | No history spam | Back no longer returns to the previous theme (not Back-coherent) | Never for the primary control; acceptable inside a debounced burst |
| No `validate` check for the token file | One less code path | Broken/missing theme reaches `generate` as a stack trace, or silently skips | Never |
| A giant snapshot test of `theme-preview.html` | Obvious diff | Unreviewable churn; fails on every copy tweak; hides the invariant that broke | Never |
| Baking all 23 READMEs into the new page because the reader is included by habit | "Consistency" | +~340 KB page weight for links the page may not even have | Never; use an explicit reachable set |
| Copying the hero/card CSS for a fourth time | Fast | Fourth drift point; class collisions | Only if the copy is namespaced and the milestone records the duplication as debt |

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|---|---|---|
| `<select>` → history | Handling `input` (fires per arrow key on some platforms) or both `input` and `change`, pushing several entries per choice | `change` only; push one entry; coalesce/debounce if per-arrow `change` is observed |
| `pushState` → router | Expecting the router to run after `pushState` | `pushState` fires no `popstate`; apply the theme directly, and let `popstate` handle Back/Forward |
| `popstate` → select | Setting `select.value` then dispatching `change`, causing a push loop | Assign `.value` only (fires no event) and guard with an `applying` flag |
| Reader seed → theme seed | Both call `replaceState` on cold load; last wins and `history.state.kd` lies | One seed owner; never overwrite another `kd` |
| Reader close → theme URL | Back from `#readme` to `#theme` leaves the drawer open | Theme branch closes an open drawer via `kd:reader-route-close` (or one unified route) |
| Reader seeded dismiss | `dismissReader()` replaces to `pathname+search`, dropping `#theme` (`reader.mjs:331`) | Treat empty hash as "keep current theme"; do not push a default entry on `popstate` |
| Hero nav | `href="/theme-preview.html"` (breaks project Pages subpath) or wrong relative depth from `variants.html` | Root-level page: `theme-preview.html` from root; `../theme-preview.html` from a theme folder |
| Artifact registry | Adding the renderer but not `ROOT_GENERATED_NAMES` or `expectedArtifacts` | Add to both; orphan scan and `--check` need different structures |
| Loose-root detection | Putting the marker after a big style block | `GENERATED_MARK` in the head comment, within the first 2048 chars |
| `color-scheme` | Leaving `dark` for a light theme | Derive from background luminance (or a documented rule) and set it in the head script and theme block |
| file:// | Using `fetch()` for the theme data or an external ES module import | Inline generated CSS/JS; the theme file is read at generation time by Node, never by the browser |
| Script order | Registering the theme router before the reader's Esc guard | Reader body script first (v1.3 rule), theme router after; the head script registers no key handlers |
| Inline JSON | Embedding keys/names with `</script>` unescaped | `</` → `<\/` or `\u003c`; keys are validated but names come from the manifest |

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|---|---|---|---|
| One live iframe per theme to "show" the theme | Page loads 21 × Tailwind (~400 KB) + fonts; mobile RAM blows up | Never; the preview is a token-driven kit, not iframes | Immediately on mobile |
| Baking every README into the new page | Page grows ~340 KB for no reachable links | Explicit reachable key array (root README only if the hero links it) | At first `generate --check` size review |
| 21 separate `<style>` elements or per-element inline styles | Hard to switch atomically; duplicated CSS; specificity mess | One `<style>` with 21 attribute-scoped blocks; one attribute flip on `<html>` | As soon as two themes are toggled |
| Replacing stylesheets or re-rendering the kit DOM on switch | Visible jank, lost focus, reflow | Set one attribute; CSS does the rest | With any re-render |
| Loading Google Fonts for theme fonts | Offline/file:// breaks; extra requests per theme | System/local font stacks only, with generic fallbacks | Offline |
| A 21-option select with multi-line titles on mobile | Horizontal overflow / clipped control | `max-width:100%`, short-enough display text or a documented truncation, test at 320 px | At small widths |
| Hundreds of kit rows/table rows | Large artifact, slow byte compare, noisy test expectations | 3–5 representative rows; byte gate is the size guard | If the kit becomes a full design system |

## Security Mistakes

| Mistake | Risk | Prevention |
|---|---|---|
| Interpolating token values into `<style>` | CSS injection: restyle/hide the page, `</style>` breaks out into HTML/script | Strict per-token grammar + defence-in-depth character ban (Pitfall 1) |
| Interpolating the hash key into CSS/HTML/state | Selector/markup injection, prototype pollution, duplicate state | Validate key, look up in a `Map`, only interpolate validated keys (Pitfall 2) |
| Indexing a plain object with a URL-derived key | `__proto__`/`constructor` pollution | `Map` or `Object.create(null)` + `hasOwnProperty` |
| Embedding theme data in inline `<script>` JSON | `</script>` terminates the script element | Escape `</` in JSON payloads |
| Trusting manifest titles in generated markup | Broken markup if a title ever contains `</option>` or a quote | Always `esc()` text and attributes (`html.mjs:9–16`) |
| Executing the theme file as JS | Arbitrary code at generate time | Keep it JSON data parsed by the engine |
| Allowing `url(...)`/`@import` in font tokens | External request, privacy/offline break, potential tracking | Reject `url(`, `@`, backslashes in token values |
| Publishing the token file with something sensitive | Pages serves root files publicly | Tokens are design data only; no secrets in any published source |

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---|---|---|
| Select without a visible label, or a placeholder option as the label | Screen reader/voice users don't know what the control is | `<label for="theme-select">Theme</label>`; no placeholder option |
| Custom-styled select with `appearance:none`, no chevron, no focus ring | Users can't tell it's a select or where focus is | Keep the native control; if restyling, keep a visible indicator and `:focus-visible` ring ≥ 3:1 |
| Auto-switching on `input` / arrow keys | History spam; theme flickers while browsing options | `change` only |
| Moving focus into the preview on change | Keyboard users lose their place | Keep focus on the select |
| Silent theme change | SR users may not know anything changed | The select's own value announcement is usually enough; add a polite status only if not |
| Unknown key applies nothing or blanks the page | Broken shared link looks like a broken site | Apply the defined default, keep the page readable, show the select on default, and either normalise the URL on cold load or show a short notice |
| Resetting to default when the drawer opens/closes | Theme jumps while reading | Theme route acts only on theme hashes |
| `color-scheme` not following the theme | Native select popup, scrollbars and form controls look inverted | Derive and set it with the theme |
| Transition on theme switch | Disorienting flash/anim; worse with vestibular sensitivity | No transition by default; respect `prefers-reduced-motion` if added |
| Long manifest titles in options | Clipped control on mobile; unwieldy menu | Test at 320 px; define a documented short-name rule or truncation if needed |
| No-JS: select looks active but does nothing | Users think the site is broken | `<noscript>` note ("theme switching needs JavaScript; showing the default theme") and a readable default |
| Demo controls that navigate/submit | Hash mutates, page reloads, theme lost | `type="button"`, no `<form>`, no `href="#"`; inert samples clearly labelled |

## "Looks Done But Isn't" Checklist

- [ ] **Theme set:** 21 options, 21 CSS blocks, 21 entries in the head key list, and 21 manifest live themes — all the same set, asserted in one test.
- [ ] **Schema:** every theme has exactly 10 tokens; a missing token and an extra token both fail with a named error.
- [ ] **Value grammar:** a malicious `;`, `}`, `</style>`, `url(...)`, 3-digit hex, unitless radius and unquoted multi-word font each fail validation.
- [ ] **Contrast:** the usage matrix is computed for all 21 themes and every pair passes or has a documented exemption.
- [ ] **Cold load:** `#theme/<key>` applies before first paint (filmstrip), and the select text matches.
- [ ] **No hash:** default theme applied, readable with JS off, select shows default.
- [ ] **Unknown key:** page readable, select shows default, no crash, URL policy is the documented one.
- [ ] **Back/Forward:** one select change = one entry; Back returns to the previous theme; Forward re-applies; no writes during `popstate`.
- [ ] **Reader coexistence:** opening a README from `#theme/x` and closing it returns to `#theme/x` with the theme intact; Back from the README to `#theme/x` closes the drawer.
- [ ] **Seed ownership:** cold `#readme/...` does not get its `history.state` clobbered by the theme router (and vice versa).
- [ ] **Select a11y:** visible label, native keyboard behaviour, focus ring, 44 px target, no autofocus, `change` only.
- [ ] **Colour scheme:** native controls/scrollbars match every theme.
- [ ] **Scoping:** switching a theme does not change the reader drawer's readability (or the drawer is in the matrix and UAT).
- [ ] **No hardcoded colours:** kit CSS contains no hex/rgb literals; grep proves it.
- [ ] **No external runtime:** no Tailwind CDN, no Google Fonts, no fetch, no module import; works from file://.
- [ ] **Markup a11y:** one h1, ordered headings, no nested landmarks, no live roles on static samples, no submit-capable form, table with caption/headers.
- [ ] **Artifact registration:** in `expectedArtifacts` *and* `ROOT_GENERATED_NAMES`; `generate --check` detects stale, missing and orphaned copies.
- [ ] **Marker:** `GENERATED_MARK` within the first 2048 bytes; validate does not call it a loose mockup.
- [ ] **Byte gate:** all pre-existing artifacts byte-identical; only the new page and intended sources changed.
- [ ] **Determinism:** two renders identical; shuffled input keys identical; CRLF input identical; no timestamps/paths in output.
- [ ] **Pinned counts:** the 25→26 and 23→24 updates are deliberate, with the new page explicitly branched in the cross-page invariant.
- [ ] **Weight:** the page's size is stated and accepted, not discovered at the gate.

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---|---|---|
| CSS injection / broken token | LOW–MEDIUM | Tighten the validator, fix the authored value, regenerate; if `<style>` escaped, inspect the generated page for a second `<style>`/script before trusting it |
| Key injection / prototype pollution | MEDIUM | Replace object indexing with `Map`, validate keys, regenerate; audit generated selectors and options |
| Theme drift | LOW | Add the missing entry or remove the extra, regenerate, re-run the set-equality test; add the validate finding so it cannot recur |
| Contrast failure | MEDIUM | Adjust the authored colour, re-run the matrix; if the kit's usage is wrong, fix the component and the matrix together |
| Hash collision | MEDIUM | Add the reserved-segment invariant, fix the branch order, extend the union table, re-run every page scenario |
| History incoherence | HIGH | Write the state table from observed behaviour, reduce to one writer per concern, remove writes from `popstate`, re-test cold/Back/Forward/close |
| FOWT | LOW–MEDIUM | Move the apply script before the style, inline the key list, disable transitions, verify on a throttled profile |
| Vocabulary / specificity clash | MEDIUM | Decide the page's token vocabulary, scope or rename, put theme blocks after the base with `:root[data-theme]`, test computed values |
| Kit duplication | MEDIUM | Namespace classes, delete copied CSS, rebuild from tokens; if chrome was copied, note the extraction debt |
| Determinism / registry gap | LOW–MEDIUM | Fix the sort/normalisation, register in both structures, update pinned counts, re-run the byte gate and diff |

## Pitfall-to-Phase Mapping

| Pitfall | Prevention workstream | Verification |
|---|---|---|
| 1. CSS injection via token values | ENGINE + GATE | Malicious/typo fixtures rejected; generated page has one `<style>` and 10 declarations per block |
| 2. Untrusted theme key | ROUTE + ENGINE | Adversarial hash rows fall back; no non-generated selector/option; `Map` lookup |
| 3. Theme/manifest drift | ENGINE + DATA + GATE | Set equality pinned at 21; validate finding on a missing/extra theme |
| 4. Contrast / semantic misuse | ENGINE + DATA + PREVIEW | Usage matrix computed for 21 themes; every pair passes or is exempted; no literal hex in kit CSS |
| 5. `parseHash` collision | ROUTE | Extended union table; all old rows unchanged; per-page kind switch |
| 6. Two history writers / drawer | ROUTE + PREVIEW | State-table test (cold, open, Back, Forward, close, Esc) |
| 7. FOWT / select desync | PREVIEW | Head script before style; browser filmstrip; select matches applied theme |
| 8. Vocabulary / specificity / drawer bleed | PREVIEW + ENGINE | Computed-value test per token; drawer neutral or in the matrix |
| 9. Kit duplication / collisions | PREVIEW | No CDN/fonts/hex in kit; namespaced classes; one builder function; a11y outline test |
| 10. Determinism / artifact registry | GATE | Double render equal; shuffled keys equal; `--check` stale/missing/orphan; marker; pinned counts updated |
| Select a11y | A11Y | Label association, keyboard UAT, focus ring, no autofocus, `change` only |
| No-JS / offline | PREVIEW + A11Y | file:// load; JS-off default readable; noscript note; no fetch/module import |
| Scope creep (public schema, mockups, localStorage) | GATE | `catalogue.json`/`components.json` byte-identical; no mockup diff; grep for localStorage |

## Decisions to settle before planning

These are the choices that determine which pitfalls above apply:

1. **Key identity:** theme key = manifest `folder` (recommended) or `id`? One canonical form everywhere.
2. **Default:** explicitly marked in the theme file (recommended) or derived from manifest order? Never implicit array[0].
3. **Unknown key:** keep the hash + show default + notice, or normalise to the default hash on cold load? Define both cold-load and `popstate` behaviour.
4. **Canonical URL:** always `#theme/<key>` including default, or empty hash for default? Two URLs for one state creates duplicate entries.
5. **History granularity:** push per `change`, or coalesce a burst into one entry? Back-coherence is the requirement; spam is the risk.
6. **Reader on the new page:** include it (then define the reachable README set) or omit it (then no `data-readme` links and no drawer script)?
7. **Theme scope:** engine variables on `:root` for the whole page (drawer included in the contrast matrix), or kit-scoped with the drawer left neutral (recommended)?
8. **Token value grammar:** hex-only colours (recommended, required for contrast math), radius grammar, font-stack grammar.
9. **Contrast thresholds and the exact usage matrix:** decide before authoring 21 themes, or the data will be rewritten.
10. **`color-scheme`:** derive from background luminance (recommended) or a documented per-theme rule? It is not one of the 10 tokens.
11. **Token file location/format:** JSON at the root or under `scripts/`; duplicate-key policy; canonical hex case.
12. **Display names:** manifest title only (recommended), or a documented short-name derivation?
13. **Validate coverage:** should `validate --strict` load the theme file and report findings (recommended), or is `generate` the only consumer?

## Sources

- W3C WCAG 2.2, Understanding 1.4.3 Contrast (Minimum) and 1.4.11 Non-text Contrast; MDN colour-contrast guide (4.5:1 normal text, 3:1 large text and UI components) — https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast — HIGH
- MDN History API and `popstate`/`pushState` docs (same-origin URL; `pushState` fires no `popstate`; Back/Forward fire it; state serialisation limits) — https://developer.mozilla.org/en-US/docs/Web/API/History_API/Working_with_the_History_API https://developer.mozilla.org/en-US/docs/Web/API/Window/popstate_event https://developer.mozilla.org/en-US/docs/Web/API/History/pushState — HIGH
- MDN `change` event and `HTMLSelectElement` (`change` is not fired for every alteration; programmatic value assignment) — https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/change_event https://developer.mozilla.org/en-US/docs/Web/API/HTMLSelectElement — HIGH
- Next.js "preventing flash before hydration" and Chrome's dark-mode guidance (inline render-blocking head script sets the theme before first paint; `color-scheme` affects native UI) — https://nextjs.org/docs/app/guides/preventing-flash-before-hydration https://developer.chrome.com/docs/modern-web-guidance/guides/ui-components/dark-mode-toggle — HIGH
- Design-token literature on drift, single source of truth, semantic layers and "raw values leak back" (Figma, zeroheight, USWDS/VA) — https://www.figma.com/resource-library/design-token-architecture/ https://zeroheight.com/blog/when-design-tokens-become-technical-debt/ https://design.va.gov/foundation/design-tokens/ — MEDIUM (industry guidance; the mitigations here are derived from this repo's own gates)
- Repository inspection on 2026-12-07: `scripts/lib/reader.mjs` (parseHash, reader history, READER_CSS root block), `scripts/lib/render.mjs` (hero nav, root route/seed), `scripts/lib/variants.mjs`, `scripts/lib/components.mjs`, `scripts/lib/artifacts.mjs`, `scripts/lib/validate.mjs`, `scripts/lib/manifest.mjs`, `scripts/lib/html.mjs`, `scripts/lib/markdown.mjs`, `tests` pinning 25 artifacts / 23 pages, `.gitattributes`, `mockups.json` (22 entries, 21 previewable + 1 seed) — HIGH

---
*Pitfalls research for: kracked_designs v1.4 Theme Engine*
*Researched: 2026-12-07*
