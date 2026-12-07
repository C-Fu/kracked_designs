# Phase 16: Theme Engine & Token Contract - Research

**Researched:** 2026-12-07
**Domain:** Zero-dependency Node ESM design-token engine: schema validation, injection-proof value grammars, WCAG 2.2 contrast gate, deterministic CSS custom-property rendering
**Confidence:** HIGH for the engine shape, validation style and determinism mechanics (all grounded in this repo); MEDIUM for the discretion defaults recorded below (radius cap, font grammar details, `color-scheme` threshold, exemption matching)

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

- **D-01:** The matrix is exactly the pairs the preview kit actually uses, declared once in an exported `MATRIX` constant: text-on-background, text-on-surface, muted-on-background, muted-on-surface, accent-as-text, accent-as-fill with inverse label, border-on-background, focus-ring-on-background. A test asserts every matrix pair appears in the kit CSS and every kit token usage appears in the matrix, so kit and matrix can never drift.
- **D-02:** Thresholds are per-role WCAG 2.2: body-text pairs >= 4.5:1; large text, UI component edges (border), and focus indicators >= 3:1. Each matrix pair declares its role so the threshold is data, not a guess.
- **D-03:** Exemptions are declared in an exported constant carrying theme key, pair id, reason, and the **measured ratio**; only exact matches are honoured (no wildcard, no silent skip). A stale exemption whose pair now passes is itself an error, so the exemption list can only shrink.

### Claude's Discretion (not discussed; research defaults)

- Radius cap value, font-stack rules (quoted families allowed? generic required?), hex case policy (accept both, emit canonical lowercase), whitespace trimming.
- Error model (throw vs findings array with codes), exact export names beyond the four required, engine fallback when the requested theme key is unknown.
- Table-driven fixture layout and the shuffled-key determinism test; engine tests in `scripts/lib/themes.test.mjs`.
- `--kd-*` name derivation (e.g. `textMuted -> --kd-text-muted`), `color-scheme` luminance threshold, and the `:root` fallback's source theme (research: default theme).

### Deferred Ideas (OUT OF SCOPE)

None - discussion stayed within phase scope. (Contrast badges as UI = THEME-15 v2; retrofit of catalogue/reader onto the engine = THEME-13 v2.)
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| THEME-09 | A pure engine module (`scripts/lib/themes.mjs`) exports the token keys, the validator (exact-set comparison, per-token grammar, and a contrast check computed over the preview kit's actual token-pair usage matrix with named measured exemptions), the ordered theme list, CSS custom-property declaration rendering, and full theme CSS (`:root` fallback followed by one `:root[data-theme="<key>"]` block per theme in manifest order, `--kd-*` names, `color-scheme` derived from background luminance); only its async loader touches disk, and output is deterministic | Sections "Standard Stack", "Architecture Patterns", "Common Pitfalls" and "Code Examples" below; contrast matrix in "Contrast gate design"; determinism in "Determinism contract" |
</phase_requirements>

## Summary

Phase 16 is one pure leaf module plus one `node:test` suite. The module owns the 10-token theme contract (7 colours + radius + 2 font stacks), validates `themes.json` against `mockups.json`, runs a WCAG contrast gate over an exported pair matrix, lists themes in manifest order and renders deterministic `--kd-*` CSS. Nothing in this phase ships a page: the kit that consumes the CSS is Phase 18, and `themes.json` itself is authored in Phase 17, so the engine must be exercisable entirely with in-memory fixtures.

The repo already has the exact idiom to mirror. `validateManifestShape()` in `scripts/lib/manifest.mjs` is a hand-rolled, named-failure validator with zero deps; `scripts/lib/*.test.mjs` are plain `node:test` + `node:assert/strict` suites; `mockups.json` supplies manifest order through a numeric `order` field and the catalogue-visible predicate `status !== 'seed' && pages.length > 0` that every renderer already uses. The engine should look like another one of those leaf modules, not a new subsystem.

The load-bearing risk is not feasibility but honesty: token values are interpolated into a `<style>` element, so any value that reaches rendering must be provably inert text (strict full-match grammars plus a shared character ban, reject never sanitise); contrast math is easy to get subtly wrong (sRGB linearisation, channel order, rounding) and must be pinned by golden values; and every output byte must be independent of JSON key order, array iteration order and platform line endings.

**Primary recommendation:** implement `scripts/lib/themes.mjs` as a pure leaf (only `loadThemes` touches disk), with a fixed `TOKEN_KEYS` order, anchored full-match grammars, a `ThemeError` carrying code + theme + token, a `MATRIX` of exactly the eight D-01 pairs with per-role thresholds, measured exemptions matched at 2 decimal places, and rendering that iterates `TOKEN_KEYS`/manifest order and never `Object.keys()`.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Token schema + value grammar validation | Build-time Node module (`scripts/lib/themes.mjs`) | CDN / Static (inert CSS output) | Validation runs at generation time; the browser only receives already-inert bytes |
| Contrast gate over the kit matrix | Build-time Node module | CDN / Static | A failing theme must fail generation, not render a broken page |
| Manifest-ordered theme listing | Build-time Node module | CDN / Static | Order comes from `mockups.json`, the authored source |
| `--kd-*` CSS rendering + `color-scheme` | Build-time Node module | Browser / Client (consumes `data-theme`) | The engine emits static blocks; the Phase 18/19 page flips one attribute |
| `themes.json` loading | Build-time Node module (`loadThemes`) | Database / Storage (the file) | The only disk read in the module |

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Stock Node.js ESM (`.mjs`) | >= 18 (v26.13.1 on this machine) | The engine and its tests | Zero-dependency constraint: no package.json at the repo root, no node_modules |
| `node:fs/promises` (`readFile`), `node:path` (`join`) | Node built-ins | The async loader's only disk access | Same imports `manifest.mjs` uses for `loadManifest` |
| `node:test` + `node:assert/strict` | Node built-ins | Table-driven fixtures | The existing suite idiom, verified across `scripts/lib/*.test.mjs` |
| `node:crypto` | Node built-in | Not needed this phase | Determinism is structural, not hash-based |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `mockups.json` | schemaVersion 1, 22 entries | Live-theme set (21) and manifest order | Any test that needs the real theme key set |
| `scripts/lib/manifest.mjs` | shipped | `loadManifest`, `normalisePath`, `ID_RE` style | Tests load the real manifest; the engine mirrors its validator style |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Hand checks | JSON Schema + `ajv` | Forbidden: npm dependency; also worse error messages for a 10-field shape |
| Hand-rolled WCAG math | An npm contrast library | Forbidden: zero deps. Mitigate with golden values (`#000`/`#fff` = 21, symmetry, known grey) |
| `node:test` | Any test framework | Forbidden: dependency; built-in runner is stable on Node >= 18 |

**Installation:** none. Nothing is installed in this phase.

## Package Legitimacy Audit

No external packages are installed in this phase. The zero-dependency constraint stands, so there is nothing to audit.

## Architecture Patterns

### System Architecture Diagram

```
mockups.json ----------+
                       +--> themes.mjs ------------------------------------+
themes.json -----------+    validateThemeFile(file, manifest)               |
                            |  schema -> coverage -> token grammar       |
                            |  -> contrast(MATRIX, exemptions)             |
                            +--> themeEntries(manifest, file) -------------+
                            |      [{ key, title, tokens }] in order      |
                            +--> renderThemeCss(manifest, file) -----------+
                                   :root{...} + :root[data-theme]{...}       |
                                                                            v
                                                    (Phase 18) theme-preview.html
```

### Recommended Project Structure

```
scripts/lib/
├── themes.mjs          # NEW: engine (pure leaf + one async loader)
├── themes.test.mjs     # NEW: table-driven fixtures
└── manifest.mjs        # existing analog for validator style
```

### Pattern 1: Hand-rolled named-failure validator

**What:** Validate one documented shape with explicit checks, throwing an error that names the offending entry and field.
**When to use:** Every structural check in this phase (mirrors `validateManifestShape`, `manifest.mjs:57-162`).
**Example:** `[VERIFIED: scripts/lib/manifest.mjs:78-84]` - `if (typeof entry.id !== 'string' || !ID_RE.test(entry.id)) fail(...)`.

### Pattern 2: Fixed-order rendering

**What:** Iterate a frozen `TOKEN_KEYS` array for output, never `Object.keys(tokens)`.
**When to use:** Every rendered byte (declarations, theme blocks).
**Why:** JSON key order is author input and must not be able to change output bytes.

### Pattern 3: Exact-set comparison with both directions reported

**What:** `missing = expected - actual`, `extra = actual - expected`; report both in one named error.
**When to use:** Theme coverage against the manifest and token sets against `TOKEN_KEYS`.

### Pattern 4: Validate before interpolate

**What:** Every value passes its grammar before it is concatenated into CSS; the renderer re-asserts the shared ban as belt-and-braces.
**When to use:** `renderThemeCss` / declaration rendering (the injection boundary).

### Anti-Patterns to Avoid

- **Sanitising or escaping token values:** `esc()` is an HTML boundary and is wrong inside CSS; CSS escaping is a second language. Reject instead.
- **Regex without anchors:** `/; }/` searches while `/^#[0-9a-f]{6}$/` proves. Every grammar is a full-match anchored expression.
- **Iterating object keys:** `Object.keys(tokens)` makes output depend on author key order.
- **Interpolating a theme key without a grammar:** selectors are a second injection surface; validate the key even though the manifest validated it.
- **Silent defaults:** an unknown theme key or a missing token must throw, not fall back to "something reasonable".

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Contrast math | A bespoke "brightness" heuristic | WCAG relative luminance + contrast ratio, with golden fixtures | The WCAG formula is the contract; a heuristic makes pass/fail unexplainable. It is ~10 lines, so implement it once, tested against `#000/#fff = 21` and a known grey |
| JSON schema language | A generic schema interpreter | The explicit hand checks in `validateThemeFile` | `manifest.mjs` proves direct checks are shorter and give better errors |
| CSS parser | A full CSS tokenizer to find kit usages | The `KIT_USAGE` contract (see below) | A real CSS parser is a second language; the kit contract keeps this phase data-driven |

**Key insight:** this phase's "don't hand-roll" exception is contrast math: zero deps force hand-rolling it, so correctness must come from golden values, not from library trust.

## Contrast gate design

The matrix is exactly D-01's eight pairs. The discretion choices that make it executable:

| Pair id | Foreground token | Background token | Role | Threshold |
|---------|------------------|------------------|------|-----------|
| `text-on-background` | `text` | `background` | body-text | 4.5 |
| `text-on-surface` | `text` | `surface` | body-text | 4.5 |
| `muted-on-background` | `textMuted` | `background` | body-text | 4.5 |
| `muted-on-surface` | `textMuted` | `surface` | body-text | 4.5 |
| `accent-on-background` | `accent` | `background` | body-text | 4.5 |
| `label-on-accent` | `background` | `accent` | body-text | 4.5 |
| `border-on-background` | `border` | `background` | ui-component | 3 |
| `focus-on-background` | `accentAlt` | `background` | focus-indicator | 3 |

- `ROLE_THRESHOLDS = { 'body-text': 4.5, 'large-text': 3, 'ui-component': 3, 'focus-indicator': 3 }`. No pair currently needs the `large-text` relaxation because large kit text shares the pairs already gated at 4.5 (stricter); the role stays in the table so the Phase 18 kit can add a pair without inventing a threshold.
- `label-on-accent` uses `background` as the inverse label; `focus-on-background` uses `accentAlt` so the focus ring is distinguishable from `accent` links. These two mappings are `[ASSUMED]` from the D-01 pair names and must be honoured by the Phase 18 kit.
- Exemptions: `CONTRAST_EXEMPTIONS = []` now; an entry is `{ theme, pair, reason, ratio }`, honoured only when theme and pair match exactly, the pair actually fails, and `round2(measured) === ratio`. A stale entry (pair now passes), a ratio mismatch, an unknown pair or an unknown theme is an error.
- Bidirectional kit-matrix guard: because the kit ships in Phase 18, the engine carries `KIT_USAGE` - one record per ten kit sections (`type-scale`, `buttons`, `form-controls`, `cards`, `badges-tags`, `data-table`, `header-nav`, `alert`, `empty-state`, `prompt-block`) listing the MATRIX pair ids it uses. The test asserts both directions: every MATRIX pair appears in at least one section, and every section pair exists in MATRIX. Phase 18's kit is then rendered from the same contract and adds the CSS-text parse. This keeps D-01 enforceable today without shipping UI.

## Determinism contract

- Render iterates `TOKEN_KEYS` and manifest order; never object key order.
- Theme order: filter the catalogue-visible predicate, then sort by numeric `order` with a bytewise folder tie-break (same convention as `catalogue.mjs:47` and `artifacts.mjs:56`).
- Hex is canonicalised to lowercase on output; whitespace is trimmed at the edges and internal control characters are rejected.
- Tests: render twice -> strict equal; shuffle every token object's key order -> strict equal; no `\r`, no timestamps, no absolute paths in output.
- `:root` fallback duplicates the default theme deliberately; `:root[data-theme="<key>"]` (specificity 0,2,0) always outranks `:root` (0,1,0), so source order cannot invert the cascade.

## Common Pitfalls

### Pitfall 1: CSS injection through token values
**What goes wrong:** `fontSans: "Inter; } body{display:none}"` or `"</style><script>"` breaks the page.
**Why it happens:** String concatenation into a `<style>` element with only "the browser didn't complain" validation.
**How to avoid:** Anchored full-match grammars per token plus a shared ban on `; { } < > \ @ !`, control characters and `url(`/`var(`/`expression(`; reject, never sanitise; re-assert in the renderer.
**Warning signs:** A token grammar that uses `.test()` without `^...$`; an `esc()` call inside CSS.

### Pitfall 2: Contrast math that looks right
**What goes wrong:** Wrong channel order, missing sRGB linearisation, or comparing without the +0.05 offsets produces ratios that disagree with WCAG.
**How to avoid:** Golden values (`#000000`/`#ffffff` = 21 exactly, `relativeLuminance('#ffffff') === 1`), a symmetry case, and a known-grey boundary that fails 4.5 but passes 3.
**Warning signs:** A ratio of exactly 1 for two different colours, or `#777` on white passing 4.5.

### Pitfall 3: Non-deterministic bytes
**What goes wrong:** `Object.keys()` or unstable sorts change output between runs.
**How to avoid:** Fixed arrays, total sort order, canonical value forms, double-render and shuffled-key tests.

### Pitfall 4: Theme/manifest drift
**What goes wrong:** A theme exists in one list and not the other; generation silently skips it.
**How to avoid:** Exact set equality against the catalogue-visible predicate, both directions in one error.

### Pitfall 5: Over-permissive font grammar
**What goes wrong:** A family list that does not end in a generic leaks an external or unavailable font, and a lax charset lets a quote break the declaration.
**How to avoid:** Restricted family charset, quoted-or-bare families, mandatory final generic from a closed set, length caps.

## Code Examples

### Exact-set comparison

```js
const missing = TOKEN_KEYS.filter((k) => !Object.prototype.hasOwnProperty.call(tokens, k));
const extra = Object.keys(tokens).filter((k) => !TOKEN_KEYS.includes(k)).sort();
if (missing.length || extra.length) {
  throw new ThemeError('theme-token-set', `theme "${key}": missing [${missing}] extra [${extra}]`);
}
```

### WCAG contrast

```js
const channel = (c) => { const s = c / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
const luminance = ({ r, g, b }) => 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
export function contrastRatio(a, b) {
  const [hi, lo] = [luminance(parse(a)), luminance(parse(b))].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
```

### Fixed-order declaration rendering

```js
export function renderDeclarations(tokens) {
  return TOKEN_KEYS.map((k) => `  ${CSS_VARS[k]}: ${canonicalValue(k, tokens[k])};`).join('\n');
}
```

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Focus ring uses `accentAlt`; inverse label uses `background` | Contrast gate design | Kit would need a different pair mapping; matrix id names stay stable, mapping is one line |
| A2 | Radius cap = 128px / 8rem | Discretion | A theme with a larger pill radius is rejected; cap is one constant |
| A3 | `color-scheme` threshold = relative luminance 0.5 (>= 0.5 light, else dark) | Discretion | Mid-tone backgrounds may pick the less comfortable native control set |
| A4 | Trim outer whitespace; accept hex in either case; emit lowercase | Discretion | None for security; affects byte output only |
| A5 | `KIT_USAGE` is the bidirectional bridge until the Phase 18 kit exists | Contrast gate design | If Phase 18 does not consume it, the drift guard weakens to a contract test |
| A6 | Exemption ratios match at 2 decimal places | Discretion | A borderline ratio must be recorded exactly as measured |

## Open Questions (RESOLVED)

1. **How can the kit-matrix bidirectional test exist before the kit?**
   RESOLVED: the engine declares `KIT_USAGE` for the ten roadmap-named kit sections; the test is bidirectional against it. Phase 18 renders the kit from the same contract and adds a CSS-text parse of the real kit.
2. **Throw or findings?**
   RESOLVED: structural and token errors throw `ThemeError` (fail fast, manifest style); contrast produces a findings array from `checkContrast` and `validateThemeFile` aggregates them into one `ThemeError` whose message names every failing pair.
3. **What is the `:root` fallback's source theme?**
   RESOLVED: the explicit `defaultTheme`, validated to be a live key.
4. **What happens for an unknown requested theme key?**
   RESOLVED: `themeEntries`/`renderThemeCss` throw a `ThemeError`; the Phase 19 page decides the URL fallback, the engine never guesses.
5. **Where does the theme key grammar come from?**
   RESOLVED: the manifest already restricts folders (`_ui` suffix); the engine additionally validates `/^[a-z0-9][a-z0-9_-]*$/` before any selector interpolation.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | Engine + tests | yes | v26.13.1 | none needed (>= 18 floor) |
| npm packages | - | not used | - | - |

**Missing dependencies with no fallback:** none.

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | - |
| V3 Session Management | no | - |
| V4 Access Control | no | - |
| V5 Input Validation | yes | Anchored per-token grammars + shared character ban + exact-set checks; reject never sanitise |
| V6 Cryptography | no | - |

### Known Threat Patterns for this stack

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| CSS injection via token value | Tampering | Full-match grammar, character ban, render-time re-assertion |
| Selector/markup injection via theme key | Tampering | Key grammar before interpolation; keys only from the validated manifest |
| Prototype pollution via JSON keys | Tampering | Iterate `Object.keys`, use `hasOwnProperty`, never assign untrusted keys onto objects |
| External fetch via `@import`/`url()` | Information disclosure | Ban `@`, `\`, `url(` in every token value |

## Sources

### Primary (HIGH confidence)
- Repository inspection this session: `mockups.json` (22 entries, 21 live, 1 seed, orders 1..22), `scripts/lib/manifest.mjs:57-162`, `scripts/lib/manifest.test.mjs`, `scripts/lib/validate.mjs:29-32` (finding model), `scripts/lib/catalogue.mjs:47` (order sort), `scripts/lib/artifacts.mjs:56` (live predicate), `.planning/REQUIREMENTS.md:12-13`, `.planning/ROADMAP.md:89-101`, `.planning/phases/16-theme-engine-token-contract/16-CONTEXT.md`.
- `.planning/research/SUMMARY.md`, `STACK.md`, `ARCHITECTURE.md`, `PITFALLS.md` (project research corpus, 2026-12-07).

### Secondary (MEDIUM confidence)
- W3C WCAG 2.2 - Understanding 1.4.3 Contrast (Minimum) and 1.4.11 Non-text Contrast (thresholds).
- MDN - CSS custom properties; `color-scheme`.

### Tertiary (LOW confidence)
- None.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - no new technology; built-ins only.
- Architecture: HIGH - mirrors shipped leaf modules.
- Pitfalls: HIGH - traced to this repo's own research and code.

**Research date:** 2026-12-07
**Valid until:** 30 days (stable domain).
