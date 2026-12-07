# Phase 18: Theme Preview Page & UI Kit - Research

**Researched:** 2026-12-08
**Domain:** Zero-dependency static site generator (stock Node ESM) + token-driven CSS UI kit
**Confidence:** HIGH

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

#### Kit inventory & copy
- **D-01:** Kit copy is project-flavoured and constant in the author's voice (mockup-card-like titles, a CMP row, a prompt excerpt, catalogue-like table rows, an alert about frozen mockups, an empty state for "no components indexed"). The exact same strings render under every theme (identical DOM requirement).
- **D-02:** The kit ships the roadmap's ten sections (type scale; buttons with hover/active/focus-visible/disabled; form controls incl. invalid; cards; badges/tags; data table; header/nav; alert; empty state; prompt block) **plus three extras**: a tooltip-ish element, a progress bar, and a breadcrumb. Each is a labelled section; the token strip comes last. Any new token pair these use must exist in the Phase 16 MATRIX (bidirectional kit↔matrix test governs).

#### Token strip
- **D-03:** One row per token in fixed `TOKEN_KEYS` order (10 rows): colour tokens show a swatch square + token name + hex value; radius shows a rounded-square sample + value; fonts show a specimen line rendered in that family + the family list. Plain text, **no copy buttons** (no JS beyond the switcher).

#### Layout & navigation
- **D-04:** Single column, max-width ~1100px; each section a labelled block (heading + content) stacked in roadmap order with the token strip last; sections carry ids for direct linking; **no in-page nav** (revisit only if the page proves too long).

#### Page chrome & responsive
- **D-05:** Header: `Theme preview` h1, short subtitle, back link to the catalogue (`index.html`), and the theme-select slot rendered statically at the top (Phase 18 renders the `<select>` markup with the default theme selected; Phase 19 makes it live). The generated marker comment sits in `<head>` within the first 2048 bytes. Responsive: 360 px → desktop, no page-level horizontal scroll, tables/code scroll locally.

### Claude's Discretion
- Exact class names, spacing, and structural markup within the UI-SPEC tokens.
- Exact constant sample strings within D-01's voice (planner/executor authors them).
- The extras' (tooltip-ish, progress, breadcrumb) exact markup within D-02.
- Responsive breakpoint details, focus-visible treatment, and heading hierarchy within the UI-SPEC.

### Deferred Ideas (OUT OF SCOPE)
- Sticky in-page section nav (revisit if page length demands it).
- Copy-token buttons (could become a v2 nicety; not this milestone).
- Live token editor (THEME-14 v2).
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| THEME-11 | `generate` emits a committed root `theme-preview.html` as a first-class artifact (registered in the artifact map and the root-generated names, `GENERATED_MARK` within the first 2048 bytes, covered by `generate --check`) linked from the root hero nav; the page shows a representative UI kit (type scale, buttons with states, form controls, cards, badges/tags, data table, header/nav, alert, empty state, prompt-block sample, and a token strip) with constant project-flavoured sample copy, identical DOM across themes and token-only CSS so every colour, radius and font comes from the active theme | Renderer shape, artifact registration, marker placement, purity test set and pinned-count updates are all specified below; the UI-SPEC supplies the 14-section content contract |
</phase_requirements>

## Summary

Phase 18 is a wiring-and-composition phase, not a discovery phase: the theme engine (`themes.mjs`), the authored data (`themes.json`) and the artifact machinery (`artifacts.mjs` / `catalog.mjs`) already exist and were verified in Phases 16-17. The only new production module is a pure page composer, `scripts/lib/theme-preview.mjs`, that turns `(manifest, themeFile)` into one deterministic HTML string; everything else is registration, pinned-count maintenance and regeneration.

The critical constraints are structural, not conceptual. `expectedArtifacts()` currently has the shape `(manifest, componentsIndex, readmes = {})` [VERIFIED: scripts/lib/artifacts.mjs:54] and eleven call sites across four test files depend on that shape. `ROOT_GENERATED_NAMES` is a four-name set [VERIFIED: scripts/lib/artifacts.mjs:27-32]. `validate.mjs` exempts a root HTML file only when the first 2048 characters contain `GENERATED_MARK` [VERIFIED: scripts/lib/validate.mjs:151]. Three separate tests pin counts that must move together: 25 artifacts [VERIFIED: scripts/lib/variants.test.mjs:64], 23 HTML pages [VERIFIED: scripts/lib/artifacts.test.mjs:313] and the CLI fixture's root file listing [VERIFIED: scripts/lib/artifacts.test.mjs:250-257]. Flipping the registry without regenerating `theme-preview.html` and `index.html` in the same change turns `generate --check` red; regenerating without updating the pinned tests turns the suite red.

The page itself is fully specified by the approved UI-SPEC (14 sections with fixed ids, 4 sizes / 2 weights, token-only CSS, no JavaScript). The main technical risk is test scoping: the rendered `<style>` element legitimately contains 21 themes' hex values (the engine CSS), so purity assertions must run against the exported `KIT_CSS` string alone, never against the whole document. The second risk is vocabulary drift: token property names must be read from `CSS_VARS`, never retyped.

**Primary recommendation:** Build one pure composer `theme-preview.mjs` exporting `SECTION_ORDER`, `KIT_CSS` and `renderThemePreview(manifest, themeFile)`; thread `themeFile` as a lazy fourth argument through `expectedArtifacts`; register the artifact in both registry structures; then regenerate and update every pinned count in one plan.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Token contract, validation, CSS blocks | Build-time library (`scripts/lib/themes.mjs`) | — | Phase 16 owns grammars and rendering; the page never re-implements them |
| Page composition (shell, kit, select, token strip) | Build-time library (`scripts/lib/theme-preview.mjs`) | — | Pure function `(manifest, themeFile) -> string`; no disk, no clock |
| Artifact registry and drift check | Build-time CLI (`scripts/lib/artifacts.mjs`, `scripts/catalog.mjs`) | — | One expected set drives both `generate` and `generate --check` |
| Loose-root exemption | Build-time validation (`scripts/lib/validate.mjs`) | — | Marker within 2048 chars is the existing rule; no change needed |
| Theme application | Browser / Client | — | `data-theme` on `<html>` + CSS custom properties resolve in the browser; Phase 19 adds the switcher JS |
| Visual states (hover / active / focus-visible) | Browser / Client | — | Real pseudo-classes in `KIT_CSS`; no JS and no fake state classes |
| Static delivery | CDN / Static (GitHub Pages) | — | `theme-preview.html` is a committed root file, live at `/kracked_designs/theme-preview.html` |

## Standard Stack

### Core

| Module | Version | Purpose | Why Standard |
|--------|---------|---------|--------------|
| `scripts/lib/themes.mjs` (existing) | Phase 16 | `TOKEN_KEYS`, `CSS_VARS`, `themeEntries`, `renderThemeCss`, `canonicalTokenValue` | The single token vocabulary and CSS renderer; importing it is what makes the page theme-driven instead of a second source of truth |
| `scripts/lib/html.mjs` (existing) | v1.0 | `esc()` | The single escaping boundary for text nodes and attribute values |
| `scripts/lib/render.mjs` (existing) | v1.0 | `GENERATED_MARK` | The marker `validate.mjs` looks for inside the first 2048 characters |
| `node:test` + `node:assert/strict` | Node 26 | Test runner and assertions | Zero-dependency house convention; 327 tests green at HEAD |

### Supporting

| Module | Purpose | When to Use |
|--------|---------|-------------|
| `scripts/lib/artifacts.mjs` (existing) | Artifact map + drift check | One new entry and one new root name |
| `scripts/catalog.mjs` (existing) | CLI dispatch | Load `themes.json` in the `generate` branch and pass it through |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Pure composer module returning a string | A data-driven JSON kit spec + generic renderer | A second schema and validator for one page; the UI-SPEC already locks the structure, and hand-composed template literals match `render.mjs` / `variants.mjs` |
| One generated root artifact | A separate `theme-preview.css` or JS app | Violates the one-file artifact convention and the 26-artifact gate; the UI-SPEC forbids JS in this phase |
| Reusing the catalogue's CSS | A shared stylesheet module | The catalogue CSS is legacy-variable-driven (`--bg/--panel/...`); the kit must be `--kd-*`-only, so sharing would drag the legacy vocabulary in |

**Installation:** none — zero npm packages. Package Legitimacy Audit is not applicable this phase (no installs).

## Architecture Patterns

### System Architecture Diagram

```
themes.json ──┐
              ├──→ themes.mjs (pure engine: validate, order, render CSS)
mockups.json ─┘            │
                           ▼
                   theme-preview.mjs (pure composer)
                   imports CSS_VARS/TOKEN_KEYS/themeEntries/renderThemeCss,
                   esc from html.mjs, GENERATED_MARK from render.mjs
                           │ returns one HTML string
                           ▼
                   artifacts.mjs  expectedArtifacts(manifest, componentsIndex, readmes, themeFile)
                   └─ { path: 'theme-preview.html', render: (m) => themePreviewRender(m, themeFile) }
                           │
                           ▼
                   catalog.mjs generate ──→ theme-preview.html  (committed)
                                        └─→ index.html          (hero nav link)

Browser:  theme-preview.html  ──  <html data-theme="<default>">  ──  var(--kd-*) resolves
```

### Recommended Project Structure

```
scripts/
├── catalog.mjs                 # MODIFIED: loadThemes + pass + USAGE
└── lib/
    ├── theme-preview.mjs       # NEW: shell, 14 sections, KIT_CSS, token strip, select
    ├── theme-preview.test.mjs  # NEW: determinism, structure, purity, token strip, select
    ├── artifacts.mjs           # MODIFIED: 4th arg, 26th entry, ROOT_GENERATED_NAMES
    ├── artifacts.test.mjs      # MODIFIED: call sites, path lists, 24 pages, CLI fixture
    ├── render.mjs             # MODIFIED: hero nav anchor
    ├── render.test.mjs        # MODIFIED: hero nav order assertions
    ├── variants.test.mjs      # MODIFIED: 25 -> 26
    └── components.test.mjs    # MODIFIED: call sites
theme-preview.html              # NEW generated artifact (committed)
index.html                      # REGENERATED (hero nav link)
```

### Pattern 1: Pure composer, engine-owned vocabulary

**What:** `renderThemePreview(manifest, themeFile)` is a pure function returning a string. Every token property name comes from `CSS_VARS`, every ordered theme from `themeEntries`, every CSS block from `renderThemeCss`, every displayed token value from `canonicalTokenValue`. The composer owns only page structure, copy and `KIT_CSS`.
**When to use:** every interpolation on the page.
**Example (shape):**

```js
// source: scripts/lib/themes.mjs:45-56, 530-540, 546-549, 576-601 (read this session)
import { TOKEN_KEYS, CSS_VARS, themeEntries, renderThemeCss, canonicalTokenValue } from './themes.mjs';
import { esc } from './html.mjs';
import { GENERATED_MARK } from './render.mjs';

export function renderThemePreview(manifest, themeFile) {
  const entries = themeEntries(manifest, themeFile);          // manifest order, key+title+tokens
  const defaultTokens = themeFile.themes[themeFile.defaultTheme];
  const css = `${renderThemeCss(manifest, themeFile)}\n${KIT_CSS}`;
  // ... sections ...
}
```

### Pattern 2: Two-structure artifact registration

**What:** a new committed root artifact is one `{ path, render }` entry in `expectedArtifacts()` **and** its name in `ROOT_GENERATED_NAMES` [VERIFIED: scripts/lib/artifacts.mjs:27-32, 54-68].
**When to use:** exactly once for `theme-preview.html`.
**Why both:** the expected set drives `generate`/`--check`; the name set is what the bounded orphan scan can recognise, so a page that is no longer expected is named `orphaned` instead of silently ignored.

### Pattern 3: Lazy render-time throw for the new dependency

**What:** `expectedArtifacts(manifest, componentsIndex, readmes = {}, themeFile)` keeps the existing idiom: the render closure throws a named error when its dependency is absent, instead of `expectedArtifacts` throwing eagerly [VERIFIED: scripts/lib/artifacts.mjs:34-46].
**When to use:** the theme-preview entry.
**Why:** existing tests assert the path list is intact without an index and that only the dependent renders throw (`assert.throws(() => artifact.render(manifest), /components index/)`) [VERIFIED: scripts/lib/artifacts.test.mjs:123-129, scripts/lib/components.test.mjs:963-968]. An eager throw would force those tests to change semantics rather than extend them.

### Anti-Patterns to Avoid

- **Extending `parseHash` or adding any `<script>`:** Phase 19 owns the switcher; the UI-SPEC says zero script elements in this phase.
- **A second token vocabulary (`--kit-*: var(--kd-*)`) or redefining legacy `--bg/--panel/...`:** the kit declares no custom properties at all; it only consumes `--kd-*`.
- **Typing `--kd-background` strings by hand:** read `CSS_VARS[key]`; a hand-typed name drifts silently.
- **Per-theme markup or copy:** identical DOM across themes is a hard requirement; `data-theme` is the only runtime switch.
- **Purity grep over the whole rendered document:** the engine CSS legitimately contains hex values for 21 themes; scope purity tests to `KIT_CSS`.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Theme CSS blocks | Manual `:root[data-theme=...]` emission | `renderThemeCss(manifest, themeFile)` | Already validates keys/tokens and derives `color-scheme`; a second emitter would drift |
| Theme ordering / titles | Sorting `themes.json` keys yourself | `themeEntries(manifest, themeFile)` | Manifest order is the contract; the engine handles seed exclusion |
| CSS variable names | Literal `--kd-*` strings | `CSS_VARS` | One vocabulary |
| Colour canonicalisation | `toLowerCase()` at the call site | `canonicalTokenValue(token, value)` | One canonical emitted form |
| HTML escaping | Manual replace chains | `esc()` from `html.mjs` | Single boundary, tested |
| Artifact drift comparison | A second `readFile`/compare loop | `checkArtifacts()` | Buffer equality, orphan scan and finding order already pinned by tests |
| Test runner | Anything npm | `node:test` | Zero-dependency constraint |

## Common Pitfalls

### Pitfall 1: Purity test scoped to the page instead of `KIT_CSS`
**What goes wrong:** a grep for `#[0-9a-f]{6}` over `renderThemePreview(...)` fails immediately because the engine's `<style>` contains 21 themes' hex values and the token strip prints the default theme's hex as text.
**Why it happens:** the page legitimately contains hex; only the kit stylesheet must be literal-free.
**How to avoid:** export `KIT_CSS` and run every purity assertion against that string only.
**Warning signs:** a test that needs an allow-list of hex values.

### Pitfall 2: Marker after the style block
**What goes wrong:** `validate --strict` reports `theme-preview.html` as a loose root mockup (`CHK-03-pending-move`).
**Why it happens:** `validate.mjs` reads only `html.slice(0, 2048)` [VERIFIED: scripts/lib/validate.mjs:151].
**How to avoid:** place `<!-- ${GENERATED_MARK} from themes.json. Edit the theme data, not this file. -->` immediately after `<title>` and before `<style>`; assert `html.indexOf(GENERATED_MARK) < 2048` in the page test.
**Warning signs:** marker only after the engine CSS.

### Pitfall 3: Registry flipped without regeneration (or vice versa)
**What goes wrong:** `generate --check` reports `theme-preview.html` missing/stale, or `index.html` stale after the hero nav change.
**Why it happens:** the registry, the hero nav and the committed bytes are three separate surfaces.
**How to avoid:** in the same plan: flip the registry, add the hero anchor, run `node scripts/catalog.mjs generate`, then `generate --check` green over 26 artifacts, then update pinned tests.
**Warning signs:** `--check` naming the new file.

### Pitfall 4: Pinned counts updated in one place only
**What goes wrong:** the suite goes red on `25 !== 26`, `23 !== 24`, an unexpected `theme-preview.html` in a CLI listing, or `ENOENT themes.json` in the CLI fixture.
**Why it happens:** counts and fixture trees are pinned in four files: `variants.test.mjs:64` (25 artifacts), `artifacts.test.mjs:313` (23 pages), `artifacts.test.mjs:250-257` (CLI root listing), `makeCliTree` (`artifacts.test.mjs:76-81`, writes only `mockups.json`).
**How to avoid:** enumerate every pinned site in the task and update them together; `makeCliTree` must also write a valid `themes.json`.
**Warning signs:** one green test file and one red.

### Pitfall 5: Token strip shows "active" values
**What goes wrong:** the hex text cannot follow the switched theme without changing the DOM; a test that expects it to change contradicts the identical-DOM rule.
**Why it happens:** D-03 bakes values as text.
**How to avoid:** values come from `themeFile.themes[themeFile.defaultTheme]` and the muted note says `Values show the default theme. Swatches follow the active theme.`
**Warning signs:** any attempt to render per-theme token values.

### Pitfall 6: `data-theme` count asserted over the whole document
**What goes wrong:** a test `(html.match(/data-theme=/g) ?? []).length === 1` fails because the engine CSS has 21 `:root[data-theme="..."]` selectors.
**How to avoid:** strip the `<style>` block first, or assert on `KIT_CSS` (must contain no `[data-theme`) plus the `<html ...>` open tag.
**Warning signs:** count mismatch by exactly the theme count.

### Pitfall 7: Import creep from the catalogue/reader
**What goes wrong:** the standalone constraint breaks and the page drags in `reader.mjs`, `READER_CSS` or README corpus logic.
**Why it happens:** `GENERATED_MARK` lives in `render.mjs`, which already imports `reader.mjs`.
**How to avoid:** import only `GENERATED_MARK` from `render.mjs` (the established architecture contract), `esc` from `html.mjs`, and the engine from `themes.mjs`; never `READER_CSS` or the reader shell.
**Warning signs:** `reader` anywhere in `theme-preview.mjs`'s imports other than the transitive one.

### Pitfall 8: Options or token text injected unescaped
**What goes wrong:** a manifest title containing `"` or `<` breaks the select markup; a token value is data too.
**Why it happens:** keys come from the manifest, values from `themes.json`.
**How to avoid:** `esc()` every interpolated key, title and token value; validate-only is not a reason to skip escaping at the HTML boundary.
**Warning signs:** a title with quotes renders a broken attribute.

## Code Examples

### Registering the 26th artifact (shape)

```js
// scripts/lib/artifacts.mjs (MODIFIED)
const ROOT_GENERATED_NAMES = new Set([
  'index.html', 'catalogue.json', 'components.json', 'components.html', 'theme-preview.html',
]);

export function expectedArtifacts(manifest, componentsIndex, readmes = {}, themeFile) {
  // ... existing entries unchanged ...
  return [
    { path: 'index.html', render: (m) => renderCatalogue(m, readmes) },
    { path: 'catalogue.json', render: (m) => catalogueRender(m, componentsIndex) },
    { path: 'components.json', render: () => componentsRender(componentsIndex, 'json') },
    { path: 'components.html', render: () => componentsRender(componentsIndex, 'html', readmes) },
    { path: 'theme-preview.html', render: (m) => themePreviewRender(m, themeFile) },
    ...themes.map((entry) => ({ path: `${entry.folder}/variants.html`, render: (m) => renderVariantsPage(m, entry, readmes) })),
  ];
}

// themePreviewRender in theme-preview.mjs throws when themeFile is undefined:
// Error('renderThemePreview requires a theme file (loadThemes result)')
```

### CLI wiring (shape)

```js
// scripts/catalog.mjs generate branch
const themeFile = await loadThemes(root);
const artifacts = expectedArtifacts(manifest, componentsIndex, readmes, themeFile);
```

### Purity assertion set over `KIT_CSS`

```js
const css = KIT_CSS;
assert.equal((css.match(/#[0-9a-fA-F]{3,8}\b/g) ?? []).length, 0);          // no hex literal
assert.ok(!/\b(?:rgba?|hsla?)\(/.test(css));                                // no rgb/hsl
assert.equal((css.match(/(?:^|[;{]\s*)--[a-z0-9-]+\s*:/gm) ?? []).length, 0); // declares no custom properties
for (const m of css.matchAll(/var\(\s*(--[a-z0-9-]+)/gi)) assert.ok(m[1].startsWith('--kd-'), m[1]);
for (const m of css.matchAll(/font-family\s*:\s*([^;}]+)/gi)) assert.match(m[1], /^var\(--kd-font-(sans|mono)\)$/);
for (const m of css.matchAll(/border-radius\s*:\s*([^;}]+)/gi)) assert.match(m[1], /^(?:var\(--kd-radius\)|calc\([^)]*var\(--kd-radius\)[^)]*\))$/);
assert.ok(!/\[data-theme/.test(css) && !/color-scheme/.test(css));
assert.ok(!/@font-face|@import|url\(/.test(css));
assert.ok(!/(?:box-shadow|filter\s*:|linear-gradient|transition\s*:|animation\s*:)/.test(css));
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Legacy root palette (`--bg/--panel/...`) hard-coded in page CSS | `--kd-*` theme tokens + `data-theme` attribute | v1.4 (Phases 16-17) | The kit must consume only the new vocabulary; the two never mix |
| Per-phase ad-hoc HTML pages | Pure renderer + artifact registry + byte gate | v1.0-v1.3 pattern | `theme-preview.html` is just another registered artifact |

**Deprecated/outdated:**
- Fetching local JSON from the page: fails under `file://`; not relevant here (no JS at all this phase).

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | The UI-SPEC's fixed sample copy (e.g. `Showing 5 of 203 component records.`) is intentionally constant sample text, not live data | Copy contract | The number drifts from the real component count; it is sample copy inside a specimen, so the page stays honest as a kit but the number ages |
| A2 | Visual backstops (360 px overflow, 200 % zoom, longest theme title) cannot be proven by `node:test` and are deferred to the Phase 20 browser UAT | UI Considerations | A layout regression would only surface at the milestone acceptance, not per-phase |

## Open Questions (RESOLVED)

1. **Should `expectedArtifacts` take `themeFile` eagerly (throw immediately) or lazily (throw at render)?**
   RESOLVED: lazily, inside the render closure, matching the existing `componentsIndex` idiom [VERIFIED: scripts/lib/artifacts.mjs:34-46] and the tests that rely on path lists surviving a missing index [VERIFIED: scripts/lib/artifacts.test.mjs:123-129].
2. **How do swatches, radius samples and font specimens reference tokens?**
   RESOLVED: explicit classes in `KIT_CSS` (`.kit-swatch-background { background: var(--kd-background) }`, etc.) with a sync test asserting exactly one rule per `TOKEN_KEY` via `CSS_VARS`; every token usage then lives inside the purity-tested stylesheet.
3. **The kit ships 14 sections but `KIT_SECTIONS` lists 10 - does the engine change?**
   RESOLVED: no. `themes.mjs` stays frozen (Phase 16 contract). The page test maps the 10 engine sections to page ids (`form-controls`→`forms`, `badges-tags`→`badges`, `data-table`→`table`, others identical) and asserts the 4 extras (`tooltip`, `progress`, `breadcrumb`, `tokens`) only use token pairs already declared in `MATRIX`.
4. **Where does the hero nav link go?**
   RESOLVED: between `Component index` and `Browse themes` so `Browse themes` stays last; update the existing order test [VERIFIED: scripts/lib/render.test.mjs:119-130].
5. **Does `validate.mjs` need a change?**
   RESOLVED: no. The marker-in-2048 rule already exempts the new page [VERIFIED: scripts/lib/validate.mjs:143-159]; add a real-tree assertion alongside the existing catalogue-page test [VERIFIED: scripts/lib/validate.test.mjs:213-221].
6. **Where exactly does `GENERATED_MARK` sit?**
   RESOLVED: in `<head>`, after `<title>` and before `<style>`, per the approved UI-SPEC; the whole prefix is < 512 bytes.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | All scripts/tests | ✓ | v26.13.1 | Node >= 18 supported by the codebase |
| Git | `generate --check` drift/branch workflow | ✓ | 2.55.0.windows.5 | — |
| npm packages | none | — | — | Zero-dependency constraint: none needed |
| Browser automation | Phase 20 UAT only | not required this phase | — | Manual check |

**Missing dependencies with no fallback:** none.
**Missing dependencies with fallback:** none.

## Validation Architecture

Skipped: `workflow.nyquist_validation` is explicitly `false` in `.planning/config.json`, so no VALIDATION.md is produced for this phase. The test story is still concrete: `node --test scripts/lib/theme-preview.test.mjs` per task, `node --test` at the phase gate, plus `node scripts/catalog.mjs generate --check` and `node scripts/catalog.mjs validate --strict`.

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | Static page, no accounts |
| V3 Session Management | no | No state this phase (Phase 19 adds history) |
| V4 Access Control | no | Public static artifact |
| V5 Input Validation | yes | `themes.mjs` grammars (Phase 16) validate every token before CSS interpolation; `esc()` at the HTML boundary; theme keys validated by `THEME_KEY_RE` inside `renderThemeCss` |
| V6 Cryptography | no | No secrets, no crypto |

### Known Threat Patterns for this stack

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| CSS injection via token values into `<style>` | Tampering | Engine grammars reject `; { } < > \ @ !`, `url(`, `var(` and control chars; reject never sanitise |
| Markup/attribute injection via manifest titles or theme keys | Tampering | `esc()` every interpolation; keys validated by `THEME_KEY_RE` in the engine |
| Untrusted URL input (`#theme/<key>`) | Tampering | Out of scope this phase (no JS); Phase 19 validates against the baked option list |
| Drift between theme data and page | Tampering | `generate --check` byte gate + `validate --strict` |

## Sources

### Primary (HIGH confidence)
- Repository files read this session: `scripts/lib/themes.mjs`, `scripts/lib/artifacts.mjs`, `scripts/lib/render.mjs`, `scripts/lib/validate.mjs`, `scripts/catalog.mjs`, `scripts/lib/html.mjs`, `scripts/lib/themes.test.mjs`, `scripts/lib/artifacts.test.mjs`, `scripts/lib/variants.test.mjs`, `scripts/lib/components.test.mjs`, `scripts/lib/render.test.mjs`, `scripts/lib/validate.test.mjs`, `scripts/lib/themes.data.test.mjs`, `themes.json`, `mockups.json`, `.planning/config.json`
- `.planning/research/SUMMARY.md`, `ARCHITECTURE.md`, `PITFALLS.md` (v1.4 milestone research)
- `.planning/phases/18-theme-preview-page-ui-kit/18-CONTEXT.md` and `18-UI-SPEC.md` (approved design contract)
- Baseline measured this session: `node --test` → 327 tests, 326 pass, 1 skipped, 0 fail

### Secondary (MEDIUM confidence)
- WCAG 2.2 contrast guidance already encoded in the Phase 16 matrix

### Tertiary (LOW confidence)
- None used.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — every module exists and was read this session.
- Architecture: HIGH — integration points traced to exact lines.
- Pitfalls: HIGH for the in-repo test/count pitfalls; the visual backstops are deferred to Phase 20 by design.

**Research date:** 2026-12-08
**Valid until:** 30 days (stable, in-repo contract)
