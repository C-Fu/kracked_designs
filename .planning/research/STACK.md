# Stack Research

**Domain:** Static generated-catalogue site (kracked_designs v1.4 Theme Engine) — delta on the shipped v1.0–v1.3 stack
**Researched:** 2026-12-07
**Confidence:** HIGH for zero-dependency/platform facts and codebase measurements; MEDIUM for the exact visual mapping of the 21 palettes to the 10-token schema (an authoring judgement, not a stack question)

> **Scope.** This is a *delta* document. The existing stack is shipped and is **not
> re-researched here**: vanilla HTML/CSS/JS generated pages, zero npm dependencies,
> stock Node.js generator scripts (`scripts/lib/*.mjs` pure render modules +
> `scripts/catalog.mjs` CLI), one artifact map in `scripts/lib/artifacts.mjs` driving
> `generate`/`generate --check` (25 artifacts today), GitHub Pages branch deploy with
> no build step and no CI, an existing hash grammar (`#/<folder>/<page>`,
> `#readme/<key>[/<section>]`) with `popstate`-only routing, and the v1.3 markdown
> renderer. Everything below is only what the v1.4 Theme Engine adds: an authored
> token file, a pure theme-engine module, and one new generated preview page with a
> `#theme/<key>` route.

## TL;DR — the prescriptive answer

| New capability | Stack addition | New npm deps |
|---|---|---|
| Authored theme tokens (21 themes × 10 fixed tokens) | **Root `themes.json`** (authored source, sibling of `mockups.json`), validated by **hand checks** in `scripts/lib/themes.mjs` modelled on `validateManifestShape` — no JSON Schema, no validator library | **None** |
| Pure theme engine | **`scripts/lib/themes.mjs`**: `TOKEN_KEYS`/`TOKEN_SPEC` constants, `themeEntries(manifest, themes)` (manifest order), `validateThemes(...)`, `renderThemeCss(...)` | **None** |
| Live theme switching on one page | **`data-theme` attribute on `<html>` + CSS custom-property blocks** (`html[data-theme="<key>"]{--kd-…:…}`), switched by a native **`<select>`** `change` listener | **None** |
| `#theme/<key>` deep link | **History API** (`pushState` on change, `replaceState` seed on cold load, `popstate` only) with a page-local allowlist parser — the shared `parseHash` is left untouched | **None** |
| Preview page | **One new generated root artifact `theme-preview.html`**, rendered by `scripts/lib/theme-preview.mjs`, added to the artifact map (25 → 26 artifacts) and to the root hero nav | **None** |
| Tests | `node:test` + `node:assert/strict`, table-driven fixtures, `new Function(script)` parse check | **None** |

**No external library, framework or tool is needed for any v1.4 feature, at any
version.** The only new technologies are browser platform features that are
universally available (CSS custom properties, `data-*` attributes, `<select>`,
History API) plus roughly 150–200 lines of hand-written Node ESM and a
hand-written CSS/JS UI kit. There is no package to install and no build step to
add.

## Recommended Stack

### Core Technologies (inherited, unchanged)

| Technology | Version | Purpose | Why (unchanged) |
|---|---|---|---|
| GitHub Pages, branch deploy `master` / `(root)` + `.nojekyll` | n/a (GitHub-hosted) | Static hosting | v1.4 adds exactly **one new root artifact** (`theme-preview.html`). It is served automatically at `/kracked_designs/theme-preview.html`; the artifact map and orphan scan already know how to own a new root generated name. |
| Stock Node.js ESM (`.mjs`), built-ins only | ≥18 floor; **v26.13.1 verified on this machine** | All generation | No new built-in is required: `node:fs/promises.readFile` loads `themes.json`, `node:path.join` locates it, `node:test` tests it. |
| Vanilla HTML/CSS/JS, inline per page, no framework | HTML Living Standard | The preview page | The page is static markup plus one `<select>` listener and a ~40-line router. A framework would add a toolchain the project has explicitly ruled out. |

### Supporting technologies new to v1.4

| Technology / API | Baseline | Used for | Notes |
|---|---|---|---|
| **CSS custom properties** (`--x: value`, `var(--x)`) | Universal (MDN: custom properties inherit from their parent and are resolved where used) | The entire theme mechanism | One `data-theme` attribute swap re-resolves every `var()` on the page. Verified against MDN's *Using CSS custom properties* guide (2026-12-07): a custom property declared on an ancestor inherits into every descendant; `:root` is the canonical global scope. No `@property` at-rule is needed. |
| **`data-*` global attribute** + attribute selector `[data-theme="…"]` | Universal | Selecting the active theme's token block | Attribute values in HTML are matched case-sensitively by default; theme keys are already lowercase `[a-z0-9_]`. |
| **Native `<select>` + `change` event** | Universal | Theme picker | Accessible, keyboard- and mobile-native for free. No combobox/listbox ARIA to hand-roll. |
| **History API** (`pushState`, `replaceState`, `popstate`, `history.state`) | Widely available | `#theme/<key>` deep links | Same contract the root viewer and reader drawer already use: `popstate` is the only listener, hash URLs are same-origin, the initial entry is seeded with `replaceState`. |
| **`decodeURIComponent`** (guarded) | Universal | Reading the key out of the hash | Keys never need encoding when written (`[a-z0-9_]`), but a hand-typed hash may contain `%`; the existing `parseHash` already wraps decode in try/catch and so should `parseThemeHash`. |
| **`node:fs/promises` `readFile`** | Node ≥18 | Loading `themes.json` once in the CLI | Same pattern as `loadManifest` / `loadReadmeCorpus`: render modules stay pure, only the CLI and validator touch disk. |
| **`node:test` + `node:assert/strict`** | Node ≥18 | Unit tests for validation, CSS rendering, hash parsing and page markup | Zero deps; the existing suite idiom. |

### Development Tools (unchanged)

| Tool | Purpose | Notes |
|---|---|---|
| `node scripts/catalog.mjs generate` / `generate --check` | Write/check all artifacts | v1.4 grows the map from 25 to 26 artifacts; `catalogue.json` and `components.json` must stay byte-identical as the regression proof. |
| `node scripts/catalog.mjs validate --strict` | Source checks | Gains `checkThemes`: `themes.json` shape plus cross-checks against the manifest. |
| `node --test scripts/lib/` | Test suite | New `themes.test.mjs`, `theme-preview.test.mjs`; updated `artifacts.test.mjs`, `render.test.mjs`. |
| `node --check scripts/lib/*.mjs` / `new Function(inlineScript)` | Syntax checks | No dependencies. |

## Installation

```powershell
# Nothing to install. Zero npm dependencies before and after v1.4.
# Author themes.json, then:
node scripts/catalog.mjs validate --strict   # themes.json shape + manifest parity
node scripts/catalog.mjs generate           # writes 26 artifacts incl. theme-preview.html
node scripts/catalog.mjs generate --check   # drift gate
node --test scripts/lib/                    # unit suite
```

## Feature-by-feature design

### 1. Authored token file — `themes.json` at the repo root, hand-validated

**Decision: a single authored root `themes.json` keyed by theme folder, validated by explicit hand checks in `scripts/lib/themes.mjs`. Do not add a JSON Schema validator, and do not put the tokens inside `mockups.json`.**

Why root `themes.json`: it mirrors the one existing authored source (`mockups.json` at root), it is picked up by the existing `*.json text eol=lf` gitattributes rule and by the UTF-8 encoding check, and it keeps the manifest a catalogue index rather than a mixed bag of catalogue data and design tokens. It is served by Pages but contains nothing private.

**Shape (recommended):**

```json
{
  "schemaVersion": 1,
  "defaultTheme": "cyberpunk_ui",
  "themes": {
    "cyberpunk_ui": {
      "displayName": "Cyberpunk HUD",
      "tokens": {
        "background": "#0B0E13",
        "surface": "#141A22",
        "border": "#2A3340",
        "text": "#E8EEF5",
        "textMuted": "#8B98A8",
        "accent": "#FFEE00",
        "accentAlt": "#B026FF",
        "radius": "10px",
        "fontSans": "\"Rajdhani\", system-ui, sans-serif",
        "fontMono": "\"Share Tech Mono\", ui-monospace, monospace"
      }
    }
  }
}
```

Design choices in that shape:

- **`themes` is an object keyed by folder**, not an array. A JSON object makes duplicate theme keys structurally impossible (a duplicate in raw JSON is collapsed by `JSON.parse` to one key, which the exact-count check against the manifest catches as a missing theme). Manifest order is the only order that matters, so the file must not try to encode order.
- **`displayName` is authored**, required, non-empty, single-line, ≤ 60 chars. The select needs a short label ("Cyberpunk HUD") that the full manifest title ("Cyberpunk HUD Inventory Interface") is not. It is HTML-escaped with `esc()` when emitted.
- **`defaultTheme` is explicit**, validated to be one of the theme keys. A positional default ("first in manifest order") is an invisible coupling: reordering `mockups.json` would silently change the preview's cold-load theme.
- **`schemaVersion: 1`** mirrors `mockups.json` and gives a future token-schema change a place to be announced.
- **Token order inside each object is irrelevant to output**: rendering iterates the `TOKEN_KEYS` constant, never `Object.keys(tokens)`.

**Validation: hand checks, not JSON Schema.**

| Option | Verdict |
|---|---|
| JSON Schema document + `ajv` | **Reject.** New npm dependency, forbidden by the project constraint. |
| JSON Schema document + hand-written schema interpreter | **Reject.** A useful draft subset (type, enum, pattern, required, additionalProperties, properties) is ~150+ lines of generic indirection whose error messages are worse than direct checks. You would still write every constraint by hand, just in a second language. |
| `zod` / `joi` / `yup` | **Reject.** Same dependency problem; also a runtime type DSL for a 10-field shape. |
| **Explicit hand checks in `themes.mjs`** | **Recommended.** It matches the established precedent: `validateManifestShape` in `manifest.mjs` is exactly this style (~100 lines, precise messages, zero deps). The exact-set comparison needed here (`missing` and `extra` tokens both rejected) is one `Set` difference, and error messages can name the theme and the token. |

**Check list (all pure, no disk):**

1. Top level is a plain object (not array/null); `schemaVersion === 1` (number).
2. `themes` is a plain object with ≥ 1 entry; `defaultTheme` is a non-empty string present in `themes`.
3. Each theme entry is a plain object with **exactly** the keys `displayName` and `tokens` (any other key is an error, so a typo like `token` cannot pass silently).
4. `displayName` is a non-empty single-line string, ≤ 60 chars.
5. `tokens` is a plain object whose key set **equals** `TOKEN_KEYS` exactly: compute `missing = TOKEN_KEYS − keys` and `extra = keys − TOKEN_KEYS`; report both in one message. This is the milestone's "missing or extra tokens rejected".
6. Per-token value checks, driven by `TOKEN_SPEC`:
   - 7 colour tokens (`background`, `surface`, `border`, `text`, `textMuted`, `accent`, `accentAlt`): `/^#[0-9A-Fa-f]{6}$/` — the same hex rule `manifest.mjs` already uses for `palette`.
   - `radius`: `/^(?:0|\d+(?:\.\d+)?(?:px|rem))$/`.
   - `fontSans` / `fontMono`: non-empty, ≤ 200 chars, and **no `;`, `{`, `}`, `<`, `>` or control characters** (see §3 for why this is a security check, not a style preference).
7. Cross-file (`validateThemes(themes, manifest)`, returns findings like `validate.mjs`):
   - every catalogue-visible theme (same predicate as the other renderers: `status !== 'seed' && pages.length > 0`, currently the 21 live themes) has a token entry → `THEME-02-missing-theme`;
   - no token entry names a theme outside that set (seed or removed folder) → `THEME-03-unknown-theme`;
   - `defaultTheme` is in that set → `THEME-05-default`.

Split it like the existing code splits `loadManifest` (throws) from `validate.mjs` (findings): `loadThemes(root)` reads + parses + shape-checks and **throws** on the first structural error (so `generate` fails fast), while `validate.mjs` catches that throw into a `THEME-01-shape` finding and additionally runs the cross-file checks. `node:test` calls the pure shape validator with crafted objects for every failure branch.

Known JSON limitation: duplicate keys in the raw file are collapsed by `JSON.parse`; detecting them would need a raw-text scan. Not worth it — the manifest exact-count cross-check catches the realistic case (a duplicated theme leaves another theme missing).

### 2. The pure theme engine — `scripts/lib/themes.mjs`

**Decision: one leaf module holding the schema constants, the order-preserving theme list and the CSS renderer. The page renderer (`theme-preview.mjs`) imports it; nothing else does this milestone.**

```js
// scripts/lib/themes.mjs  (leaf: imports nothing but node built-ins if it loads disk)
export const THEME_SCHEMA_VERSION = 1;

// Fixed order = render order. Never derive this from Object.keys().
export const TOKEN_KEYS = Object.freeze([
  'background', 'surface', 'border', 'text', 'textMuted',
  'accent', 'accentAlt', 'radius', 'fontSans', 'fontMono',
]);

export const TOKEN_SPEC = Object.freeze({
  background: { kind: 'color' }, surface: { kind: 'color' }, border: { kind: 'color' },
  text: { kind: 'color' }, textMuted: { kind: 'color' },
  accent: { kind: 'color' }, accentAlt: { kind: 'color' },
  radius: { kind: 'length' }, fontSans: { kind: 'font' }, fontMono: { kind: 'font' },
});

// Authored token name -> CSS custom property. Prefix avoids colliding with the
// existing page variables (--bg, --accent, --radius, ...) if a later milestone
// retrofits this CSS onto other pages.
export const CSS_VARS = Object.freeze({
  background: '--kd-bg', surface: '--kd-surface', border: '--kd-border',
  text: '--kd-text', textMuted: '--kd-muted',
  accent: '--kd-accent', accentAlt: '--kd-accent-alt',
  radius: '--kd-radius', fontSans: '--kd-font-sans', fontMono: '--kd-font-mono',
});

export async function loadThemes(rootDir) { /* read+parse+validateShape, throws */ }
export function validateThemesShape(themesFile) { /* throws Error naming theme/token */ }
export function validateThemes(themesFile, manifest) { /* returns findings[] */ }
export function themeEntries(manifest, themesFile) { /* manifest order */ }
export function renderThemeCss(manifest, themesFile) { /* deterministic string */ }
```

`themeEntries` is the "theme list" requirement:

```js
export function themeEntries(manifest, themesFile) {
  return manifest.mockups
    .filter((e) => e.status !== 'seed' && e.pages.length > 0)
    .sort((a, b) => a.order - b.order)          // never trust file iteration order
    .map((e) => ({
      key: e.folder,
      displayName: themesFile.themes[e.folder].displayName,
      tokens: themesFile.themes[e.folder].tokens,
    }));
}
```

It is pure and takes both documents, so tests can feed a 2-theme fake manifest instead of the real 21.

### 3. Deterministic CSS custom-property rendering

**Decision: `renderThemeCss` emits one `:root` fallback block (the default theme) followed by one `html[data-theme="<key>"]` block per theme, in manifest order, one declaration per line in `TOKEN_KEYS` order, using a single fixed template.**

```css
:root{
  --kd-bg: #0B0E13;
  --kd-surface: #141A22;
  --kd-border: #2A3340;
  --kd-text: #E8EEF5;
  --kd-muted: #8B98A8;
  --kd-accent: #FFEE00;
  --kd-accent-alt: #B026FF;
  --kd-radius: 10px;
  --kd-font-sans: "Rajdhani", system-ui, sans-serif;
  --kd-font-mono: "Share Tech Mono", ui-monospace, monospace;
}
html[data-theme="cyberpunk_ui"]{
  --kd-bg: #0B0E13;
  ...
}
```

Why exactly this:

- **Specificity makes cascade order irrelevant.** `:root` is a pseudo-class → specificity (0,1,0). `html[data-theme="x"]` is a type selector + attribute selector → (0,1,1), strictly higher. The active theme block always wins over the fallback no matter where a future edit inserts it. (If both were `:root`-based, equal specificity would make correctness depend on source order.)
- **The `:root` fallback duplicates the default theme deliberately.** If the attribute is ever stripped or misspelled, the page still renders the default palette instead of unstyled `var()` fallbacks. It is ~10 lines of duplication, not a second source of truth (both come from the same `themeEntries` result).
- **`html[data-theme]` on the document element**, not `<body>`: `color-scheme`, selection colours and the canvas background all belong to the root; and inheritance reaches every element including anything appended later.
- **Deterministic by construction:** fixed theme order (manifest `order`), fixed token order (`TOKEN_KEYS`), fixed indentation, no comments, no timestamps, no absolute paths, values emitted verbatim as authored. Two runs on the same inputs are byte-identical, so `generate --check` pins the page.
- **No CSS nesting, no `@property`, no `light-dark()`.** Plain flat rules and `var()`: the lowest-common-denominator CSS that works everywhere, including old mobile browsers.

**CSS injection is a real hazard here, which is why §1 validates values strictly.** The token text is interpolated into a `<style>` element in a generated HTML document. A `fontSans` value containing `}</style><script>…` would break out of the style block. Colour/length regexes and the font character ban (`; { } < >` + controls) make every emitted value inert. Belt-and-braces: `renderThemeCss` asserts no value contains `<`, `>`, `{`, `}` or `;` before returning, and throws on violation. Do **not** reach for `esc()` here: HTML-escaping is wrong inside CSS (it would mangle quotes in font stacks), and CSS-escaping is a second language for no benefit over strict value validation.

### 4. `theme-preview.html` — `data-theme` + native `<select>`, no framework

**Decision: one generated root page rendered by `scripts/lib/theme-preview.mjs`. The `<html>` element is baked with the default `data-theme`; the page carries the 21 token blocks plus a static UI-kit stylesheet; the select and the route are wired by one inline classic ES5 script, composed with the existing `inlineScript(...)` helper.**

```html
<!doctype html>
<html lang="en" data-theme="cyberpunk_ui">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Theme preview — kracked_designs</title>
<!-- Generated by `node scripts/catalog.mjs generate` from mockups.json + themes.json. Edit the sources, not this file. -->
<style>
  /* renderThemeCss output: :root fallback + 21 html[data-theme] blocks */
  /* static UI-kit CSS: every declaration consumes var(--kd-*) */
</style>
</head>
<body>
<header class="tp-bar">
  <h1>Theme engine</h1>
  <label for="theme-select">Theme</label>
  <select id="theme-select">
    <option value="cyberpunk_ui" selected>Cyberpunk HUD</option>
    <!-- ... 20 more, manifest order ... -->
  </select>
  <a href="index.html">← Catalogue</a>
</header>
<main class="tp-kit">
  <!-- type scale, buttons, form controls, cards, badges/tags, data table,
       header/nav, alert, empty state, prompt-block sample -->
</main>
<noscript><p class="tp-note">Theme switching needs JavaScript. The default theme is shown.</p></noscript>
<script>/* THEME_SWITCH_JS */</script>
</body>
</html>
```

- **No `fetch('themes.json')` at runtime.** The token CSS and the select options are baked at generation time. This keeps the page working from `file://`, offline, and under the Pages subpath with no request waterfall — the same reasoning that made `gallery.js` baked data in the original stack. `themes.json` remains the authored source; the page is derived.
- **The `<select>` is the allowlist.** The script builds its known-key set from `select.options` at init instead of a second baked JSON map. One copy of the theme list in the page, no duplication to drift, no JSON-in-script injection surface.
- **The default lives in the DOM.** `DEFAULT = document.documentElement.getAttribute('data-theme')` is the baked default; no extra data attribute or inline JSON is needed.
- **`selected` is baked on the default option** so the no-JS page shows the right choice.
- **Kit CSS uses only `var(--kd-*)`** for colour/typography/radius. Layout constants (spacing, widths) are literals: the token schema is deliberately 10 tokens, and inventing layout tokens would silently widen it.
- **No FOUC workaround script in `<head>`.** The default theme is painted immediately; a cold load with a different `#theme/<key>` re-applies before meaningful paint on a page this size. A pre-paint hash reader would duplicate routing logic for a single-frame colour flash.
- The `GENERATED_MARK` comment must stay in the first 2048 bytes of the file: `checkCoverage` in `validate.mjs` exempts generated root HTML by that marker, and a `theme-preview.html` without it would be reported as a loose root mockup.

### 5. `#theme/<key>` hash state under the popstate-only convention

**Decision: a page-local grammar `#theme/<key>` parsed by an exported `parseThemeHash(hash)` in `theme-preview.mjs`, with `popstate` as the only listener. Do not add a `theme` branch to the shared `parseHash`.**

Why not extend the shared `parseHash`: it is the one hash grammar consumed by the routers on all 23 existing pages. Adding a `theme` kind would change the meaning of `#theme/x` on those pages from `none` (which today closes the viewer/drawer) to an unhandled kind, for zero benefit outside the new page. The v1.3 decision is "one hash grammar **per page**"; the preview page's grammar is `#theme/<key>`. Keeping the shared table untouched also keeps its unit table a proof of shipped behaviour.

```js
// exported so its exact source can be interpolated and unit-tested, like parseHash
export function parseThemeHash(hash) {
  var h = String(hash || "").replace(/^#\/?/, "");
  if (h.indexOf("theme/") !== 0) return "";
  var key = h.slice(6);
  try { key = decodeURIComponent(key); } catch (e) {}
  return key;
}
```

**History contract (mirrors the reader's session model):**

| Event | Behaviour |
|---|---|
| Cold load, no hash | Apply `defaultTheme`; `replaceState({kd:"theme", key:default, origin:"seed"}, "", location.href)` (URL stays clean). |
| Cold load, `#theme/<known>` | Apply it; seed the entry with `replaceState` (never push on cold load). |
| Cold load, `#theme/<unknown>` | Apply `defaultTheme`; `replaceState` canonicalises to `#theme/<default>` so the URL never lies. |
| Select `change` | Apply the theme **first**, then `pushState({kd:"theme", key, origin:"push"}, "", "#theme/"+key)`. Every explicit switch is a Back target, so Back walks the themes the user visited. |
| `popstate` | Parse the hash; known → apply; unknown/absent → apply default. **Write no history in response to popstate** (the URL is whatever the browser restored; rewriting it during traversal confuses Back/Forward). |
| Back from `#theme/b` to `#theme/a` | Applies `a` and syncs `select.value`. |
| Back to the pre-switch entry | Applies the default, select returns to it. |
| `#theme/x` on any other page | Nothing: the existing routers still treat it as `none` because the shared grammar is untouched. |

Implementation invariants:

- `popstate` only, never `hashchange` alongside it (the documented Chrome double-fire).
- Apply the theme before any history write, and wrap history writes in `try { … } catch {}`: `pushState`/`replaceState` can throw on exotic origins (some `file://` configurations). A history failure must never prevent the visible theme switch; the deepest fallback is "theme changes, URL does not".
- Allowlist lookup, never selector/path construction: `known[key] === true` from the option values.
- The select is the only writer; the route is the only reader. Both call the same `apply(key)`.

### 6. Integration points (the complete delta)

| File | Change |
|---|---|
| `themes.json` (new, root) | Authored token source. |
| `scripts/lib/themes.mjs` (new) | Schema constants, shape/cross-file validation, `themeEntries`, `renderThemeCss`, `loadThemes`. |
| `scripts/lib/theme-preview.mjs` (new) | `renderThemePreviewPage(manifest, themes)`, static kit CSS, `parseThemeHash`, `THEME_SWITCH_JS`. |
| `scripts/lib/artifacts.mjs` | `expectedArtifacts(manifest, componentsIndex, readmes, themes)` gains `{ path: 'theme-preview.html', render: … }`; `ROOT_GENERATED_NAMES` gains `'theme-preview.html'` (25 → 26 artifacts). |
| `scripts/catalog.mjs` | `generate` loads themes (alongside components/readmes) and threads them into the artifact map. |
| `scripts/lib/validate.mjs` | `checkThemes(rootDir, manifest, findings)` + a `themesChecked` summary field; catches shape throws as `THEME-01-shape`. |
| `scripts/lib/render.mjs` | Hero nav gains `<a href="theme-preview.html">Theme preview</a>` → root `index.html` bytes change and must be regenerated. |
| Tests | `themes.test.mjs` (validation table, exact-set missing/extra, deterministic CSS, real `themes.json` passes), `theme-preview.test.mjs` (`parseThemeHash` table, 21 options in manifest order, baked default, one script, no `fetch`/`localStorage`, script parses via `new Function`), updated `artifacts.test.mjs` (26) and `render.test.mjs` (hero link). |

`catalogue.json` and `components.json` must remain **byte-identical** after v1.4: the theme data is not part of the frozen public envelopes, and the byte gate proves it.

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|---|---|---|
| Root `themes.json` object keyed by folder | Per-theme `theme.json` inside each `<folder>_ui/` | If tokens should travel with a theme folder when it is copied out. Costs 21 file reads, 21 validation sites and a folder walk; the single root file keeps the engine a one-file load and the manifest the only theme registry. |
| Root `themes.json` | Tokens embedded in `mockups.json` | Never: mixes catalogue index with design tokens, bloats every manifest consumer, and makes the frozen public `catalogue.json` projection harder to keep clean. |
| Hand checks | JSON Schema + `ajv` | Never under the zero-dependency constraint. |
| Hand checks | JSON Schema + hand-written interpreter | Only if a second consumer of the same schema appears (e.g. an editor extension); today there is one 10-field shape. |
| `html[data-theme="<key>"]` blocks + `:root` fallback | Inline `style.setProperty('--kd-…')` per token in JS | If tokens must be computed at runtime (they are authored constants) or animated individually. Inline writes bypass the declarative CSS, make no-JS rendering impossible beyond the default, and lose the single `data-theme` source of truth. |
| `data-theme` on `<html>` | Class on `<body>` (`body.theme-x`) | Rarely: classes collide with utility-style class names and do not reach the root canvas/`color-scheme`. |
| Native `<select>` | Row of `<a href="#theme/x">` chips | If you want zero-JS navigation between themes. It works with JS off only as URL changes (the theme still cannot apply without JS), and 21 chips are noisy. A select is the compact, accessible default. |
| Native `<select>` | Radio group / custom listbox | Only if the option list needs rich per-option previews (swatches). Then a `<fieldset>` of radios is the accessible choice; a custom listbox means reimplementing keyboard behaviour. |
| Page-local `parseThemeHash` | Extending shared `parseHash` | If more pages ever consume `#theme/`, promote it into the shared union then, with an explicit `theme → none` mapping in the other routers. |
| `pushState` per change | `replaceState` per change | If Back should leave the page in one step instead of walking themes. Simpler, but the milestone says Back-coherent; replace makes Back skip every intermediate theme. |
| Inline CSS in the generated page | Separate generated `themes.css` artifact | If a second page starts consuming the theme CSS, or the block size matters (≈300 B × themes). Then it becomes its own artifact in the map, not a runtime fetch. |
| `--kd-*` variable names | Reusing the existing `--bg`, `--accent`, `--radius` names | Only if the theme CSS is retrofitted onto the existing pages and you deliberately want to override their variables. Keeping `--kd-*` now leaves that decision open without collisions. |

## What NOT to Use

| Avoid | Why | Use Instead |
|---|---|---|
| Tailwind / Bootstrap / any CSS framework for the preview | The project forbids build tooling and the page must work from `file://` with no CDN; the mockups' Tailwind is content being catalogued, not stack. The kit is a few hundred lines of hand-written CSS. | Hand-written static kit CSS over `var(--kd-*)` |
| `next-themes`, `theme-ui`, `styled-components`, `css-vars-ponyfill`, any theme library | Solves React/SSR/IE problems this project does not have, adds a dependency, and hides a mechanism that is one attribute swap. | `data-theme` + custom properties + 40 lines of JS |
| `ajv`, `zod`, `joi`, `yup`, or a JSON Schema interpreter | New dependency (or a second generic language) for a 10-token shape that `manifest.mjs` already proves can be validated in ~60 explicit lines. | Hand checks in `themes.mjs` |
| `chroma-js`, `culori`, `color` | Tokens are authored literals; nothing computes or converts colours. | Store the hex values as authored |
| Runtime `fetch('themes.json')` in the browser | Breaks `file://`, adds a request waterfall and a second live source of truth; the page must render offline. | Bake the CSS and options at generation time |
| `localStorage` / `sessionStorage` / cookies for the chosen theme | Explicitly out of scope; the hash is the shareable, Back-coherent state. | `#theme/<key>` |
| `prefers-color-scheme` auto-selection | Makes the cold-load theme non-deterministic and conflicts with the explicit default; the schema has no light/dark field. | Explicit `defaultTheme`, user switches via hash |
| `@property` at-rules for the tokens | Unnecessary: plain custom properties already inherit (verified on MDN). `inherits:false` would break the whole mechanism, and typed syntax adds nothing for authored literals. | Plain `--kd-*` declarations |
| `light-dark()` / `color-scheme`-driven tokens | Requires a light/dark model the 10-token schema does not have. | Literal token values per theme |
| CSS nesting, `@layer`, container queries for the kit | Generated CSS should be the flattest thing that works; nesting support is the newest moving part. | Flat rules |
| Inline per-element styles or `element.style.setProperty` per token | Bypasses the declarative theme block, drifts from the CSS, and leaves no-JS users without a themed page. | One `data-theme` attribute swap |
| Web Components / shadow DOM for the switcher | A select and a function do not need a lifecycle; shadow DOM would also complicate token inheritance into the kit. | Plain `<select>` + IIFE |
| A bundler, TypeScript, or a CSS preprocessor | Unchanged project constraint; the whole feature is static strings. | Plain `.mjs` and inline CSS |
| Webbing fonts for all 21 themes | 21 font pairs is heavy, needs network, and the page must degrade offline; font tokens already carry full fallback stacks. | System/family fallback stacks; optionally one Google Fonts link if the author insists |

## Stack Patterns by Variant

**If the theme count grows well past 21:**
- Keep the inline blocks but consider extracting a generated `themes.css` artifact (still committed, still no build).
- Because every theme adds ~300 bytes to the page header; at ~50 themes the inline block starts to dominate the kit.

**If the author wants automatic light/dark later:**
- Add a non-token `colorScheme: "light" | "dark"` field (a schema bump to 2) and consult `prefers-color-scheme` only when the URL has no theme hash.
- Because the 10 tokens stay fixed; the hash must remain the explicit override.

**If other pages are retrofitted in a later milestone:**
- Reuse `renderThemeCss` verbatim and keep `--kd-*` names; map the existing `--bg`/`--panel`/… variables to `--kd-*` at the top of each page rather than renaming the tokens.
- Because the theme engine must stay one implementation, and the existing page variables have 25 artifacts' worth of CSS depending on them.

**If no-JS theme browsing is ever required:**
- Generate one static section per theme on the preview page (or per-theme anchors) instead of a select.
- Because without JS only the default theme can be applied; a no-JS requirement is really a "show all themes at once" requirement.

**If `pushState` proves problematic under `file://`:**
- Keep the apply-first ordering and the `try/catch`; theme switching still works, only the URL stops tracking.
- Because the visual state is the product, the URL is the shareability layer.

## Version Compatibility

| Component | Compatible with | Notes |
|---|---|---|
| CSS custom properties (`--x`, `var()`) | All modern browsers | Verified via MDN 2026-12-07: inherits from parent, resolved where used. No polyfill. |
| Attribute selectors `[data-theme="…"]` | Universal | Case-sensitive value match in HTML; keys are lowercase. |
| `<select>` + `change` | Universal | Native mobile pickers; no ARIA needed for a labelled select. |
| History API (`pushState`/`replaceState`/`popstate`) | Widely available | Already proven by the shipped viewer/reader routers. Guard writes with `try/catch` for exotic `file://` origins. |
| `decodeURIComponent` in try/catch | Universal | Same guarded idiom as `parseHash`. |
| Node ≥18 (floor) / v26.13.1 (this machine) | All new scripts | No new built-in module; `.mjs` ESM unchanged. |
| GitHub Pages branch deploy | Unchanged | One new root artifact served automatically; `.nojekyll` still serves it as-is; no CI. |
| `.gitattributes` `*.json text eol=lf` | `themes.json` | Already covers the new file; LF keeps `--check` stable across Windows checkouts. |
| Frozen mockup HTML + Tailwind 3 Play CDN | Untouched | v1.4 edits no mockup. |

## Open Decisions (for requirements/roadmap, not stack blockers)

| Question | Recommendation | Why |
|---|---|---|
| Which theme is the default? | An explicit `defaultTheme` in `themes.json` (author picks) | Deterministic and immune to manifest reordering. |
| Push or replace per select change? | **Push** | Makes Back walk through visited themes; matches "Back-coherent". Replace is the simpler fallback if the author dislikes long Back stacks. |
| Canonicalise an unknown cold-load hash? | **Yes** (`replaceState` to the default hash); no writes on `popstate` | The URL never lies on first load; traversal is never mutated mid-flight. |
| Are webfonts loaded on the preview? | **No** for v1.4 | Offline-safe, zero network, and font tokens already express fallback stacks. Revisit if the author wants exact faces. |
| Do draft themes require tokens? | Use the same catalogue-visible predicate as the other renderers (`status !== 'seed' && pages.length > 0`) | One definition of "theme shown in the catalogue" across every surface; currently exactly the 21 live themes. |
| Where do the 21 palettes→tokens mappings come from? | Author each theme by eye from its mockup palette/README, in `themes.json` | `palette` has only 4–5 colours; 7 colour tokens + radius + 2 fonts is an authored design decision, not derivable. |

## Sources

- **MDN, *Using CSS custom properties*** (inheritance from parent, `:root` scope, `var()` resolution, invalid-at-computed-value time): https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties — **HIGH** (fetched 2026-12-07)
- **MDN, *Working with the History API*** (`pushState` same-origin URL, `popstate` on Back/Forward, `replaceState` to seed the initial entry): https://developer.mozilla.org/en-US/docs/Web/API/History_API/Working_with_the_History_API — **HIGH** (verified in v1.3 research; behaviour unchanged)
- **Local repository inspection** (2026-12-07): `mockups.json` = 22 entries (21 `live` + 1 `seed` `abstract_brutalist_ui`), `id === folder` for all 22, palettes 4–5 hexes; `scripts/lib/manifest.mjs` hand-validated shape (`HEX_RE`, POSIX path rules); `scripts/lib/validate.mjs` `collectFindings` check list and `checkCoverage` generated-marker exemption; `scripts/lib/artifacts.mjs` `expectedArtifacts` (25 artifacts) and `ROOT_GENERATED_NAMES`; `scripts/lib/render.mjs` hero nav + `parseHash`/`popstate` viewer router; `scripts/lib/reader.mjs` `parseHash` grammar and history-session model; `scripts/catalog.mjs` generate pipeline. — **HIGH** (read)
- `.planning/PROJECT.md` (v1.4 goal, target features, constraints) and `.planning/STATE.md` (accumulated routing/artifact decisions) — **HIGH**
- `.planning/research/STACK.md` (v1.3 stack research: `<dialog>`, templates, history conventions) — **HIGH** (prior milestone, unchanged facts)

---

*Stack research for: kracked_designs v1.4 Theme Engine (delta on the shipped zero-dependency static stack)*
*Researched: 2026-12-07*
