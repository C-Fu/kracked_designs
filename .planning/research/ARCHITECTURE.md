# Architecture Research

**Domain:** Static, zero-dependency generated-artifact catalogue (vanilla HTML/JS + stock Node, GitHub Pages)
**Researched:** 2026-12-07
**Confidence:** HIGH (every integration point grounded in the existing modules on disk)

## Standard Architecture

### System Overview (build time)

```
Authored sources                 Pure engines / loaders              Page renderers                Artifact map            Committed output
─────────────────                ────────────────────                ──────────────                ────────────            ────────────────
mockups.json ────────────────┐
README corpus ───────────────┤
mockup HTML ─────────────────┤
                             ├──→ manifest.mjs ──→ render.mjs ───────────────┐
                             │                     variants.mjs ─────────────┤
                             │                     components.mjs ───────────┤──→ artifacts.mjs ──→ catalog.mjs generate ──→ index.html
                             │                        │  (also builds index)  │      (expected set)          │               catalogue.json
                             │                        └──→ reader.mjs ────────┘                              │               components.json
                             │                                                                              └─ generate ──→ components.html
themes.json (NEW) ───────────┤                                                                                   --check    21× variants.html
                             └──→ themes.mjs (NEW) ──→ theme-preview.mjs (NEW) ─────────────────────────────┘               theme-preview.html (NEW)
                                  validate / list / css      page composer                                                      = 26 artifacts
```

### System Overview (browser time, theme-preview.html)

```
location.hash ──→ parseThemeHash ──→ apply(key) ──→ <html data-theme="..."> ──→ matching token block overrides :root
       ▲                                  │
       │                                  └──→ <select>.value mirrored
       │
       └── history.pushState ◀── select "change" (user action only)

popstate (Back/Forward) ──→ parseThemeHash ──→ apply(key)        [no history writes]
cold load ──────────────→ history.replaceState(base) ──→ apply(hash or default)
```

### Component Responsibilities

| Component | Responsibility | Typical Implementation |
|-----------|----------------|------------------------|
| `themes.json` (NEW) | Authored token source for the 21 live themes + the default key (+ optional font-family specs). No order, no mockup metadata. | Hand-edited JSON at repo root, committed |
| `scripts/lib/themes.mjs` (NEW) | The pure engine: token schema validation, manifest coverage validation, ordered theme list, CSS custom-property block rendering. One async loader owns the only disk read. | ESM, imports only `node:fs/promises` + `node:path` for the loader; all other exports pure |
| `scripts/lib/theme-preview.mjs` (NEW) | Composes `theme-preview.html`: page shell, UI-kit markup, token-driven CSS, native `<select>`, `#theme/<key>` router script string. | ESM, imports `themes.mjs`, `html.mjs`, `inlineScript` + `GENERATED_MARK` |
| `scripts/lib/artifacts.mjs` (MODIFIED) | Registers `theme-preview.html` in the expected set and in the root orphan-scan names; threads the loaded theme file through. | Existing `expectedArtifacts(manifest, componentsIndex, readmes, themeFile)` |
| `scripts/catalog.mjs` (MODIFIED) | Loads `themes.json` for `generate`, passes it to `expectedArtifacts`, documents the new artifact in USAGE. | Existing command dispatch |
| `scripts/lib/render.mjs` (MODIFIED) | Hero nav gains `<a href="theme-preview.html">Theme preview</a>` on the root catalogue only. | One anchor in the existing `<nav>` |
| `scripts/lib/validate.mjs` (MODIFIED) | New `checkThemes()` finding when `themes.json` is missing/invalid/out of sync with the manifest. | Existing `collectFindings()` pipeline |
| `theme-preview.html` (NEW) | Generated, committed artifact: the milestone's live preview page. | Output of `generate`, drift-checked |

## Recommended Project Structure

```
themes.json                          # NEW  authored token source (root, beside mockups.json)
theme-preview.html                   # NEW  generated artifact (committed, drift-checked)
scripts/
├── catalog.mjs                      # MOD  loads themes.json for generate; USAGE
└── lib/
    ├── themes.mjs                   # NEW  pure engine + loadThemes()
    ├── theme-preview.mjs            # NEW  page renderer (HTML + CSS + router JS string)
    ├── themes.test.mjs              # NEW  engine unit tests (schema, coverage, order, CSS)
    ├── theme-preview.test.mjs       # NEW  page determinism, options, router invariants
    ├── artifacts.mjs                # MOD  ROOT_GENERATED_NAMES + expected set entry + 4th param
    ├── artifacts.test.mjs           # MOD  fixtures gain themes.json; new expected path
    ├── render.mjs                   # MOD  hero nav link
    ├── render.test.mjs              # MOD  hero nav assertion
    ├── validate.mjs                 # MOD  checkThemes() finding
    └── validate.test.mjs            # MOD  missing/invalid themes.json cases
```

### Structure Rationale

- **`themes.json` at the repo root:** it is authored data, like `mockups.json`, not code. Root keeps the "authored sources at root, generators under `scripts/lib/`" split that `manifest.mjs` already documents. It is served publicly by Pages exactly like `mockups.json`; it holds design tokens, never secrets.
- **Engine and page renderer in separate modules:** `themes.mjs` stays importable as a token engine (no reader/markdown/DOM knowledge), while `theme-preview.mjs` owns page composition. This mirrors the existing split between `render.mjs` (catalogue page) and `variants.mjs` (a different page), and avoids the `components.mjs`-style "everything in one file" growth.
- **Tests co-located as `scripts/lib/*.test.mjs`:** matches all 13 existing test files; there is no `package.json` and no test directory, the suite runs on `node --test`.

## Architectural Patterns

### Pattern 1: Authored source → pure engine → committed artifact (the house pattern)

**What:** A hand-edited root JSON file is loaded once by the CLI, validated by a pure module, projected into one or more deterministic strings, registered in the artifact map, and committed; `generate --check` byte-compares it forever after.
**When to use:** Every new generated surface in this repo. v1.4 is exactly `mockups.json → manifest/render → artifacts` with `themes.json → themes → artifacts`.
**Trade-offs:** Requires committing generated output (accepted: Pages has no build step), but makes drift impossible to hide.

### Pattern 2: One hash grammar per surface, one `popstate` listener each

**What:** Each page-level feature parses only its own hash prefix and ignores everything else; each registers its own `popstate` listener; nobody listens to `hashchange` alongside.
**When to use:** Composing routers on one page (the viewer + reader already do this on `index.html`).
**Trade-offs:** Duplicate listener count grows, but grammars stay independent and frozen code is untouched. The alternative — extending the shared `parseHash` union in `reader.mjs` — re-interpolates `parseHash.toString()` into **all 25 existing artifact scripts**, changes v1.3-frozen router semantics, and makes `#theme/x` count as a "live URL" for the root viewer's `liveUrl()` helper. That is a regression surface for zero gain.

### Pattern 3: Register in the artifact map, never write ad hoc

**What:** A new generated file is one `{ path, render }` entry in `expectedArtifacts()` plus its name in `ROOT_GENERATED_NAMES`.
**When to use:** Any new committed artifact. `ROOT_GENERATED_NAMES` is what makes the orphan scan able to say "theme-preview.html exists but is no longer expected" instead of silently ignoring it.

### Pattern 4: Static-first, JS enhances

**What:** The page is fully themed with JavaScript disabled: `<html data-theme="<default>">` is emitted in markup and `:root` carries the default token declarations. The script only switches themes and mirrors the URL.
**When to use:** All catalogue pages (the project constraint: degrade gracefully offline/mobile/slow CDN).

### Pattern 5: Token values are validated at the boundary, not escaped at the leaf

**What:** `themes.mjs` validates each token value against a per-token grammar before any string concatenation; the renderer can then emit `--token:value;` without an escaping layer.
**When to use:** CSS text generation. (HTML attribute contexts still use `esc()` from `html.mjs`.)

## Data Flow

### Build-time flow

```
themes.json ──readFile──→ JSON.parse ──→ validateThemeFile(themeFile, manifest)
                                              │  throws: schema, missing/extra token, coverage, default
                                              ▼
                                     listThemes(manifest, themeFile)
                                              │  [{ key, title, tokens }]  in manifest order, seed excluded
                                              ▼
                               renderThemeCss(manifest, themeFile)
                                              │  :root{default decls} + html[data-theme="k"]{...} for the rest
                                              ▼
                          renderThemePreview(manifest, themeFile)
                                              │  full HTML document string
                                              ▼
                   expectedArtifacts(...) ──→ { path: 'theme-preview.html', render }
                                              ▼
                   writeArtifacts (generate)  |  checkArtifacts (generate --check)
```

### Browser-time flow

```
cold load:  location.hash ──→ parseThemeHash ──→ valid? apply(key) : apply(default)
            history.replaceState({kd:"base"}, "", location.href)   // seed, URL unchanged
select:     change ──→ apply(value) ──→ history.pushState({kd:"theme",key}, "", "#theme/"+key)
Back/Fwd:   popstate ──→ parseThemeHash ──→ apply(key or default)     // no writes
unknown key: apply(default) and leave the URL alone (no silent rewrite)
```

### Key Data Flows

1. **Token source → CSS:** `themes.json` tokens → validation → `--<kebab-name>:<value>;` declarations → one `html[data-theme="<key>"]` block per theme → inlined in the page `<style>`. No runtime fetch: the page works from `file://`, a static server and Pages identically.
2. **Selection → URL → selection:** the `<select>` is the writer, `popstate` is the reader, and `history.state` (`{kd:"theme"}`) marks the session. No `localStorage`, so the URL is the only persisted state.
3. **Manifest → coverage:** every non-seed manifest entry must have exactly one token entry; the reverse must also hold. Adding a theme to `mockups.json` without tokens fails `validate` and `generate` (fail fast).

## Integration Points

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| `themes.json ↔ themes.mjs` | `loadThemes(rootDir, manifest)` via `node:fs/promises` | Mirrors `loadManifest`; all other engine exports are pure. |
| `themes.mjs ↔ theme-preview.mjs` | Direct function imports (`listThemes`, `renderThemeCss`, `TOKEN_KEYS`) | Engine never knows about HTML pages; renderer never parses tokens. |
| `theme-preview.mjs ↔ render.mjs` | Import `GENERATED_MARK` only | The mark must appear within the first **2048 bytes** because `validate.mjs`'s loose-root-HTML check only reads that slice; without it `theme-preview.html` is reported as a loose root mockup. |
| `theme-preview.mjs ↔ reader.mjs` | Import `inlineScript` only | Reuses the single `<script>` emission/escaping boundary; does **not** import `READER_CSS`, the shell, templates or route JS. |
| `theme-preview.mjs ↔ artifacts.mjs` | `expectedArtifacts(manifest, componentsIndex, readmes, themeFile)` returns the entry | `checkArtifacts`/`writeArtifacts` stay generic; the render closure captures `themeFile`. |
| `artifacts.mjs ↔ catalog.mjs` | CLI loads themes before building the expected set | Same shape as the existing components-index/readme-corpus loads. |
| `validate.mjs ↔ themes.mjs` | `checkThemes()` calls the loader and converts a throw into one finding | Keeps `validate` and `generate` disagreeing never: both use the same engine. |
| `render.mjs ↔ theme-preview.html` | Plain hero-nav anchor | No `data-readme` attrs; generated-page links are plain anchors (like `components.html`). |
| `theme-preview.html ↔ mockup HTML` | None | No iframe, no mockup edits, no `data-component` scanning. |

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| Google Fonts (optional) | One `<link>` in the preview head built from an authored `fontFamilies` array | Theme `fontSans`/`fontMono` stacks reference the same families the mockups load. Without the link the page still works with fallback stacks (`display=swap`), satisfying the offline-degradation constraint. Omit the field and the links entirely if fidelity is not wanted. |
| GitHub Pages | Branch deploy from `master` root | `theme-preview.html` is immediately live at `/kracked_designs/theme-preview.html`; nothing to configure. |

## Anti-Patterns

### Anti-Pattern 1: Duplicating manifest order or titles inside themes.json

**What people do:** Store an ordered array of themes (or a `label` per theme) in `themes.json`.
**Why it's wrong:** Two sources of truth for order and names drift the moment a theme is reordered or renamed; the drift is only caught by regenerating the artifact.
**Do this instead:** Key themes by folder and derive order/display name from `mockups.json` at list time (`order` sort, `title` label, seed excluded).

### Anti-Pattern 2: Extending the shared `parseHash` union with a `theme` kind

**What people do:** Add `if (parts[0] === "theme") ...` to `reader.mjs`'s `parseHash`.
**Why it's wrong:** The function's source text is interpolated into every page script, so all 25 artifacts rebake, and the root viewer's `liveUrl()` starts treating `#theme/x` as a live viewer URL. It edits v1.3-frozen code to serve a page that does not use it.
**Do this instead:** A private `parseThemeHash` inside `THEME_ROUTE_JS`, ignoring anything that is not `theme/<key>`.

### Anti-Pattern 3: Listening to both `hashchange` and `popstate`

**What people do:** "Belt and braces" routing.
**Why it's wrong:** Chrome fires both for hash navigations, so the theme applies twice and any history guard double-executes. v1.3 already settled on `popstate` only.
**Do this instead:** `popstate` only, with a single `route()` that reads `location.hash`.

### Anti-Pattern 4: Runtime `fetch('themes.json')` to re-theme the preview

**What people do:** Load tokens client-side instead of inlining them.
**Why it's wrong:** `fetch()` of a local file fails under `file://`, adds a request waterfall, and makes theming dependent on JS + network. The token set is tiny and known at build time.
**Do this instead:** Inline every theme block in the generated `<style>`; JS only flips `data-theme`.

### Anti-Pattern 5: Adding tokens to `mockups.json` or bumping the public catalogue schema

**What people do:** Put `tokens` on each manifest entry, or add `themePreviewUrl` to `catalogue.json`.
**Why it's wrong:** The manifest is a curation contract validated by `manifest.mjs`; `catalogue.json` is a frozen public envelope whose schemaVersion bumps are reserved for published-contract changes. The milestone needs neither.
**Do this instead:** Keep `themes.json` separate; leave `catalogue.json` at 1.1.

### Anti-Pattern 6: Adopting the reader drawer just to show a prompt sample

**What people do:** Bake READMEs and wire `READER_CORE_JS` + `README_ROUTE_JS` into the preview so the prompt-block sample "looks real".
**Why it's wrong:** The reader's CSS hardcodes its own dark palette on `:root` (`--bg`, `--panel`, `--line`, ...) and the markdown CSS hardcodes accents (e.g. the prompt box's `#7c6df2` border), so it would *not* follow the selected theme without refactoring v1.3 code. It also adds a dialog, a focus trap, a second history session and a large baked README payload for zero milestone requirement.
**Do this instead:** Hand-authored sample markup driven by the theme tokens. If a README link is ever added, the v1.3 invariant forces the reader in; compose `inlineScript(READER_CORE_JS, README_ROUTE_JS, THEME_ROUTE_JS)` with separate `popstate` listeners and alias the reader's legacy vars to the token vars.

## Build Order

Dependencies are strictly "engine before page, page before artifact, artifact before the link that points at it".

1. **Token source + engine** — `themes.json`, `themes.mjs`, `themes.test.mjs`.
   - Depends on: nothing (manifest loader already exists).
   - Gate: `node --test scripts/lib/themes.test.mjs`; `node scripts/catalog.mjs validate` unchanged so far.
2. **Preview renderer** — `theme-preview.mjs` (+ router JS string), `theme-preview.test.mjs`.
   - Depends on: 1 (engine API).
   - Gate: deterministic HTML; 21 `<option>`s in manifest order; `<html data-theme="<default>">`; no `<dialog>`/reader, no `localStorage`, no `hashchange`, `popstate` present.
3. **Artifact + CLI wiring** — `artifacts.mjs` (4th param, entry, `ROOT_GENERATED_NAMES`), `catalog.mjs` (load + USAGE), update `artifacts.test.mjs` fixtures (they run the real CLI against temp trees that currently only write `mockups.json`).
   - Depends on: 1-2.
   - Gate: `node scripts/catalog.mjs generate` writes `theme-preview.html`; second run `generate --check` is clean over **26** artifacts.
4. **Hero nav link** — `render.mjs` anchor + `render.test.mjs` assertion; regenerate.
   - Depends on: 3 (the link target must exist in the expected set).
   - Gate: `index.html` contains the anchor; `generate --check` clean.
5. **Validate integration** — `checkThemes()` + summary counter in `validate.mjs`, `validate.test.mjs` cases for missing/invalid/coverage.
   - Depends on: 1 (engine). Can be done in parallel with 3-4, but last keeps one file stream.
   - Gate: `node scripts/catalog.mjs validate --strict` exits 0 on the real tree and reports a THEME finding on a fixture tree without `themes.json`.
6. **Full gate + docs** — `node --test`, `validate --strict`, `generate --check`; optional README mention.

## Decisions (answers to the milestone questions)

### D1. Token source file: location and shape

`themes.json` at the repo root, parallel to `mockups.json`, committed and public.

```json
{
  "schemaVersion": 1,
  "default": "cyberpunk_ui",
  "fontFamilies": ["Rajdhani:wght@400;500;600;700", "Share+Tech+Mono"],
  "themes": {
    "cyberpunk_ui": {
      "tokens": {
        "background": "#0B0B12",
        "surface": "#141420",
        "border": "#33304A",
        "text": "#F2F0FF",
        "textMuted": "#8B85A1",
        "accent": "#FFEE00",
        "accentAlt": "#B026FF",
        "radius": "10px",
        "fontSans": "Rajdhani, system-ui, sans-serif",
        "fontMono": "\"Share Tech Mono\", ui-monospace, monospace"
      }
    }
  }
}
```

Rules:
- Keyed object by folder (not an array): order and display names come from the manifest, so reordering `themes.json` keys never changes output. One entry per non-seed manifest theme, no entry for the seed or unknown folders.
- Exactly the 10 tokens per theme; missing **and** extra tokens are errors naming the theme and token.
- Value grammars: color tokens `#` + 3/4/6/8 hex digits; `radius` a length (`<number><px|rem|em>`); fonts non-empty stacks. All values reject `;`, `{`, `}`, `<`, `>`, newline (CSS/HTML injection guard). HTML attribute use (`data-theme`, `<option value>`) still goes through `esc()`.
- `default` is an explicit key (validated to exist) so the applied theme is stable even if manifest order changes. Fallback for unknown hash keys = `default`.
- `fontFamilies` is optional envelope metadata (Google Fonts css2 family specs); the 10-token schema is untouched. Without it, fonts fall back to the stacks.

### D2. Engine API and purity

```js
// scripts/lib/themes.mjs
export const THEME_SCHEMA_VERSION = 1;
export const TOKEN_KEYS = Object.freeze(['background','surface','border','text','textMuted','accent','accentAlt','radius','fontSans','fontMono']);

export function validateThemeFile(themeFile, manifest)   // pure; true or throws Error naming theme/token
export function listThemes(manifest, themeFile)           // pure; [{ key, title, tokens }] manifest order, seed excluded
export function renderTokenDeclarations(tokens)           // pure; '--background:#...;--surface:...'
export function renderThemeCss(manifest, themeFile)       // pure; ':root{...default...}\nhtml[data-theme="k"]{...}'
export async function loadThemes(rootDir, manifest)       // the only disk read: readFile+JSON.parse+validate
```

Purity contract: no DOM, no `process`, no clock, no randomness, no writes; string in → string out; same input → byte-identical output. `themes.mjs` imports only `node:fs/promises` and `node:path` (for the loader) and nothing from the render layer, so it cannot cycle. CSS variable names are derived mechanically from `TOKEN_KEYS` (`textMuted → --text-muted`, `accentAlt → --accent-alt`, `fontSans → --font-sans`, `fontMono → --font-mono`).

`validateThemeFile` throws on the first structural/token error (manifest.mjs precedent) but reports coverage as one batched message listing every missing/extra theme key, so one run shows all sync gaps.

### D3. Artifact registration; templates/reader

- Add `{ path: 'theme-preview.html', render: (m) => themePreviewRender(m, themeFile) }` to `expectedArtifacts()` and `'theme-preview.html'` to `ROOT_GENERATED_NAMES`. The render closure captures the loaded theme file because `checkArtifacts`/`writeArtifacts` call `render(manifest)` with the manifest only. Require the 4th argument with the same explicit throw style as the components index.
- `catalog.mjs generate` gains `const themes = await loadThemes(root, manifest);` before `expectedArtifacts`, and the USAGE text lists the new artifact.
- **No templates, no reader, no README corpus:** the preview renderer does not receive `readmes`, does not call `readmeTemplateEntries`, and emits no `<template data-readme>`, no `<dialog>`, no reader CSS/JS. Its only shared reader-layer import is the generic `inlineScript` helper.

### D4. Dropdown + `#theme/<key>` router

- Markup: native `<select id="theme-select" data-default="<default>">` with one `<option value="<key>"[ selected]>` per theme in manifest order (label = manifest title), preceded by a real `<label for="theme-select">Theme</label>` and followed by a visually-hidden `role="status"` live region updated on apply.
- Script: `inlineScript(THEME_ROUTE_JS)` only. Its IIFE: builds the valid-key list from the options, `parseThemeHash(hash)` accepts only `theme/<key>` (decodes one segment, ignores a trailing `/section`), `apply(key)` sets `documentElement.dataset.theme` and mirrors the select (unknown → `data-default`), `route()` reads the hash, `change` applies then `pushState` if the URL differs, `popstate` routes, cold load seeds `replaceState({kd:"base"}, "", location.href)` then routes.
- Router union vs separate listener: **separate listener, private parser**. Never extend `reader.mjs`'s `parseHash` (see Anti-Pattern 2). If the page ever carries the reader, both listeners coexist: the reader's route ignores non-`readme` hashes and the theme route ignores non-`theme` hashes; scripts compose as `inlineScript(READER_CORE_JS, README_ROUTE_JS, THEME_ROUTE_JS)` in that order (reader first, preserving its document-level Esc guard precedence), each with its own `popstate` listener and no `hashchange`.
- History policy: one entry per deliberate selection (Back walks theme history, like viewer opens); no entry on cold-load or popstate replay; no `localStorage`; unknown keys leave the URL untouched.

### D4b. Page composition of `theme-preview.html`

```
<html lang="en" data-theme="<default>">
  <head> meta, title, GENERATED_MARK (within the first 2048 bytes), <style>
    :root { <default theme declarations> }          ← no-JS + unknown-key safety net
    html[data-theme="k"] { ... } × non-default themes ← manifest order
    PREVIEW_CSS (kit styles on canonical token vars only)
  </style></head>
  <body>
    header: back link → index.html, h1, subtitle, theme picker
    main: type scale · buttons · form controls · cards · badges/tags · data table ·
          header/nav sample · alert · empty state · prompt-block sample
    <noscript> note: switching needs JS, the default theme is shown
    <script> THEME_ROUTE_JS </script>
  </body>
</html>
```

No iframe, no viewer, no baked data. `color-scheme` per theme block is recommended hardening: derive `light`/`dark` from the background hex's luminance inside the engine so native controls match the theme deterministically.

### D5. Reader drawer for the sample markdown: standalone

Stay standalone. The prompt-block sample is hand-authored markup styled from tokens (blockquote + mono code), not the markdown pipeline: the reader/markdown CSS does not follow theme tokens, so rendering real markdown would demonstrate the *house* palette rather than the selected theme. Adopting the drawer would also drag in a second history session and a dialog for no requirement. If a README link is added later, the v1.3 invariant ("every page-level markdown link opens the drawer") means adopting the reader then — with the composition and aliasing described in D4.

### D6. Build order

See the **Build Order** section above (engine → page → artifact wiring → hero link → validate → full gate).

## New vs Modified (explicit)

**New files**

| Path | Kind |
|------|------|
| `themes.json` | Authored source |
| `scripts/lib/themes.mjs` | Pure engine + loader |
| `scripts/lib/theme-preview.mjs` | Page renderer + router JS |
| `scripts/lib/themes.test.mjs` | Tests |
| `scripts/lib/theme-preview.test.mjs` | Tests |
| `theme-preview.html` | Generated artifact (committed) |

**Modified files**

| Path | Change |
|------|--------|
| `scripts/lib/artifacts.mjs` | 4th `expectedArtifacts` param; `theme-preview.html` entry; `ROOT_GENERATED_NAMES` |
| `scripts/catalog.mjs` | `loadThemes` in `generate`; USAGE text |
| `scripts/lib/render.mjs` | Hero nav anchor only |
| `scripts/lib/validate.mjs` | `checkThemes()` + summary counter |
| `scripts/lib/artifacts.test.mjs` | Fixtures must write `themes.json` (CLI runs fail fast without it); new expected path; orphan case |
| `scripts/lib/render.test.mjs` | Hero nav assertion |
| `scripts/lib/validate.test.mjs` | Missing/invalid/coverage theme cases |

**Deliberately untouched**

| Path | Why |
|------|-----|
| `mockups.json` | Curation contract; tokens live in `themes.json` |
| `scripts/lib/reader.mjs`, `markdown.mjs` | v1.3-frozen; `parseHash` must not gain a theme kind |
| `scripts/lib/catalogue.mjs`, `components.mjs`, `variants.mjs` | No schema or page changes needed |
| `catalogue.json` / `components.json` envelopes | No public-contract change this milestone |
| 21 mockup `index.html` files | Non-destructive constraint |

## Sources

- Repository inspection (local, 2026-12-07): `scripts/lib/render.mjs`, `reader.mjs`, `artifacts.mjs`, `catalogue.mjs`, `manifest.mjs`, `variants.mjs`, `components.mjs`, `validate.mjs`, `markdown.mjs`, `html.mjs`, `scripts/catalog.mjs`, `mockups.json`, `.planning/PROJECT.md` — HIGH
- Existing milestone decisions recorded in `.planning/PROJECT.md` Key Decisions (one hash grammar per page; `popstate` only; artifact map drift gate; reader composition; native dialog) — HIGH
- v1.4 milestone context supplied with this task (21 live themes, 10-token schema, `#theme/<key>` routing, hero nav link) — HIGH

---

*Architecture research for: v1.4 Theme Engine integration*
*Researched: 2026-12-07*
