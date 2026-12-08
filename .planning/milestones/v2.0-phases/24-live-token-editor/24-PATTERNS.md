# Phase 24: Live Token Editor - Pattern Map

**Mapped:** 2026-12-08
**Phase directory:** `.planning/phases/24-live-token-editor`
**Padded phase:** 24
**Inputs read:** `24-CONTEXT.md`, `24-RESEARCH.md`, `scripts/lib/themes.mjs`, `scripts/lib/theme-preview.mjs`, `scripts/lib/themes.test.mjs`, `scripts/lib/theme-preview.test.mjs`, `scripts/lib/reader.mjs` (script-composition seam), `scripts/lib/byte-baseline.test.mjs`, `scripts/catalog.mjs`, `scripts/lib/artifacts.mjs`

## File Classification

| File | Role | Data Flow | Closest Analog | Notes |
|------|------|-----------|----------------|-------|
| `scripts/lib/themes.mjs` | Engine source | theme tokens -> grammar/contrast verdicts -> serialized source text | itself: `TOKEN_SPEC` + `validateTheme` + `contrastRatio`; serialization seam analog `scripts/lib/reader.mjs` (`parseHash.toString()`) | Modify: make grammar data explicit, extract pure cores, export `THEME_GRAMMAR_JS` / `THEME_CONTRAST_JS`. Existing exports and throws must keep working. |
| `scripts/lib/themes.test.mjs` | Engine test | fixtures -> Node verdicts vs embedded-text verdicts | itself: table loops over valid/invalid values + `assert.throws` predicates | Extend: parity tables, canonical parity, contrast parity, serialization invariants. Never weaken the existing grammar boundary tests. |
| `scripts/lib/theme-preview.mjs` | Page renderer | manifest + themes -> one HTML document | itself: `SECTION_ORDER`, `renderSection`, `KIT_CSS`, `THEME_ROUTE_JS` | Modify: add the editor section, CSS rules, baked data, editor logic in the existing IIFE, `data-fg`/`data-bg`. |
| `scripts/lib/theme-preview.test.mjs` | Page test | rendered HTML -> regex/string assertions | itself: `countOf`, `functionSource`, `pageScripts`, fake-row `updateBadges` harness | Extend: editor markup/data/script invariants; update masks and the section regex for the intentional `hidden`. Never delete a pin. |
| `theme-preview.html` | Generated artifact | renderer -> committed bytes | every generated page in the repo | Never hand-edit; regenerate with `node scripts/catalog.mjs generate`; `generate --check` is the gate. |
| `scripts/lib/byte-baseline.test.mjs` / fixture | Acceptance gate | artifacts -> hashes | itself | No change expected: `theme-preview.html` is in `newArtifacts`, not in the hashed baseline set. Only touch if the executor finds a drift finding that names it. |

## Per-File Patterns

### `scripts/lib/themes.mjs`

**Pattern A - frozen data constants as the contract.**
```js
// themes.mjs:16-42
export const TOKEN_KEYS = Object.freeze([...]);
export const TOKEN_SPEC = Object.freeze({
  background: Object.freeze({ kind: 'color' }),
  ...
  radius: Object.freeze({ kind: 'length' }),
});
```

**Pattern B - pure leaf validators throwing one named error.**
```js
// themes.mjs:180-194
function validateTokenValue(themeKey, token, raw) {
  assertNotBanned(themeKey, token, raw);
  const { kind } = TOKEN_SPEC[token];
  if (kind === 'color') { ... throw invalidToken(...) }
  ...
}
```

**Pattern C - contrast math is already pure and browser-compatible.**
```js
// themes.mjs:300-332
export const round2 = (value) => Math.round(value * 100) / 100;
export function hexToRgb(hex) { ... }
const channelLuminance = (channel) => { ... };
export function relativeLuminance(hex) { ... }
export function contrastRatio(a, b) { ... }
```

**Pattern D - the serialization seam lives in the reader, not the engine (yet).**
```js
// reader.mjs:423-429
${parseHash.toString()}
${readerTocEntries.toString()}
```
Use this idiom: keep the Node function as the source, embed `.toString()` in a composed script, and test the shipped text from Node.

**Constraint:** the serialized text must be built by concatenation, never pasted inside a `String.raw` template that also interpolates (a backtick or `${` in the source would break the page script). Keep the pure cores free of backticks and template syntax.

### `scripts/lib/themes.test.mjs`

**Pattern A - table-driven boundary pairs.**
```js
// themes.test.mjs:117-133
for (const value of ['0', '0.5px', '1px', ...]) assert.equal(validateTheme(...), true, value);
for (const value of ['0px', '-1px', '4', ...]) assert.throws(() => validateTheme(...), (err) => err instanceof ThemeError && err.code === ..., value);
```

**Pattern B - real data through real loaders.**
```js
// themes.test.mjs:35
const realManifest = JSON.parse(readFileSync(join(root, 'mockups.json'), 'utf8'));
```

**Extension:** evaluate `THEME_GRAMMAR_JS` / `THEME_CONTRAST_JS` with `new Function` and run the same fixture tables through both paths; assert identical accept/reject and identical canonical/ratio text.

### `scripts/lib/theme-preview.mjs`

**Pattern A - one section list owns order.**
```js
// theme-preview.mjs:20-36
export const SECTION_ORDER = Object.freeze([... 'tokens', 'contrast']);
```
Insert `'editor'` between them; the existing test derives the h2 count from this array.

**Pattern B - a generic section renderer plus constant copy.**
```js
// theme-preview.mjs:451-465
function renderSection(id, defaultTokens, contrastDemo) {
  const demo = id === 'tokens' ? renderTokenStrip(defaultTokens) : ...;
  return `<section class="kit-section" id="${id}" data-component="kit-${id}" aria-labelledby="${id}-title"> ...`;
}
```
The editor needs a `hidden` attribute and a dedicated demo, so either special-case the attribute/demo here or add `renderEditorSection` and route to it; keep one section-list source.

**Pattern C - token-only KIT_CSS.**
```js
// theme-preview.mjs:125-132
.kit-field{display:grid;gap:4px;min-width:0}
.kit-field > label,.kit-fieldset legend{font-size:14px;font-weight:600}
.kit-error{font-size:12px;color:var(--kd-accent)}
```

**Pattern D - one route IIFE owns apply/updateBadges.**
```js
// theme-preview.mjs:592-636
function apply(key) {
  var next = allowed[key] ? key : def;
  document.documentElement.setAttribute("data-theme", next);
  updateBadges(next);
  if (select.value !== next) select.value = next;
}
```
Add `syncEditor(next)` after `updateBadges(next)`; all editor listeners go in the editor init block outside `apply`.

**Pattern E - script composed with `inlineScript(THEME_ROUTE_JS)`; the head script stays inert.**
```js
// theme-preview.mjs:699
${inlineScript(THEME_ROUTE_JS)}
```

### `scripts/lib/theme-preview.test.mjs`

**Pattern A - occurrence counting.**
```js
// theme-preview.test.mjs:86
const countOf = (haystack, needle) => haystack.split(needle).length - 1;
```

**Pattern B - extract a function from the shipped script and execute it against fakes.**
```js
// theme-preview.test.mjs:130-143, 642-695
function functionSource(script, name) { ... brace balancing ... }
const run = new Function('rows', 'def', `return (${source});`)([fake.row], 'demo_ui');
```

**Pattern C - structural pins that must be extended, not weakened.**
```js
// theme-preview.test.mjs:232-245 (section regex - allow the editor's hidden attr)
// theme-preview.test.mjs:163-186 (two classic inline scripts)
// theme-preview.test.mjs:442-466 (script-text invariants)
// theme-preview.test.mjs:539-546 (single reveal, fail closed)
```

### `theme-preview.html`

Generated by `expectedArtifacts` (`scripts/lib/artifacts.mjs:68` via `renderThemePreview`). Never edit by hand. After the renderer change, `node scripts/catalog.mjs generate` rewrites it and `node scripts/catalog.mjs generate --check` proves byte-identical regeneration from `themes.json`.

## Shared Patterns

- **Token-only CSS:** every colour/radius/font is `var(--kd-*)`; no hex/rgb/hsl literal, no theme selector, no webfont.
- **Escape at the boundary:** `esc()` for HTML text/attributes; `textContent` for browser-written text; `JSON.stringify` for JSON-shaped export values.
- **No hidden writers:** no storage, no network, no new history calls; the existing two history call sites stay the only ones.
- **Determinism:** LF, constant copy, fixed `TOKEN_KEYS` order; two renders must be byte-identical.
- **Fail closed:** `hidden` in markup; reveal only after the wiring check; no dead controls.

## No Analog Found

| Concern | Why no analog | Planner guidance |
|---------|---------------|------------------|
| Serializing an engine's grammar/contrast core into a page | The reader ships small standalone helpers, not a data-driven grammar | Follow the reader's `.toString()` idiom; keep the serialized core free of module-level free variables by passing the grammar data as a literal argument |
| Live inline custom-property override scope | No existing code writes `element.style` | Pin the one-writer rule by script-text test (`document.documentElement.style` zero; set/remove only on `#kit`) |
| Editable token fields with per-kind error lines | The kit's form sample has one static invalid field | Reuse `.kit-field`, `.kit-help`, `.kit-error`, `.kit-grid-2`; add only the seven UI-SPEC rules |
