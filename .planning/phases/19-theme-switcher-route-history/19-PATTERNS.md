# Phase 19: Theme Switcher Route & History - Patterns

**Mapped:** 2026-12-08
**Sources:** 19-CONTEXT.md, 19-RESEARCH.md, 19-UI-SPEC.md

## File Classification

| File | Role | Closest analog | What to copy | What must differ |
|------|------|----------------|--------------|------------------|
| `scripts/lib/theme-preview.mjs` (modify) | Page composer + script text | Itself (Phase 18) + `scripts/lib/render.mjs` `CLIENT_JS` | Module shape: pure function, `String.raw` script constant, `esc()` at every HTML boundary, engine-derived data only | Adds two `inlineScript(...)` compositions and the bar markup/CSS; keeps zero disk/clock access |
| `scripts/lib/theme-preview.test.mjs` (modify) | Unit suite | Itself + `scripts/lib/render.test.mjs` | `node:test`, fixture manifest/theme file, `countOf()` helper, real-data determinism test | Succeeds the "no script/noscript" pins with exact script-count and invariant pins |
| `theme-preview.html` (regenerate) | Committed artifact | Itself | Byte-gated output of `node scripts/catalog.mjs generate` | Now carries the two scripts, the bar and the noscript note |

## Shared Patterns

### 1. Script emission through `inlineScript` (from `scripts/lib/reader.mjs:124-130`)

```js
export function inlineScript(...parts) {
  const body = parts.filter(...).join('\n').replace(/<\/script/gi, '<\\/script');
  return `<script>\n${body}\n</script>`;
}
```

- Import it into `theme-preview.mjs`; do not hand-write `<script>` tags.
- The head script and the body script are each one `inlineScript(...)` call.
- Keep comments in the emitted script free of `hashchange`, `localStorage`, `history.` (the invariants count raw text).

### 2. Popstate-only routing (from `scripts/lib/render.mjs:553-576`)

```js
// "popstate" alone: it fires for hash changes and for pushState, and
// listening to hashchange too would double-fire in Chrome.
window.addEventListener("popstate", route);
history.replaceState({ kd: "base" }, "", location.href);
```

- One `popstate` registration; no `hashchange`.
- The theme page does not seed on cold load (no `replaceState` on a valid/no-hash URL).

### 3. Allowlist lookup, never interpolation (from `scripts/lib/render.mjs:300-302` and PITFALLS Pitfall 2)

```js
var byFolder = {};
DATA.forEach(function (d, i) { d.index = i; byFolder[d.folder] = d; });
```

- Phase 19 uses `Object.create(null)` instead of `{}` so `__proto__`/`constructor` are misses.
- The hash key is only ever a property lookup, never a selector, attribute or HTML string.

### 4. Engine-derived option list (from `scripts/lib/theme-preview.mjs:415-423`)

```js
const entries = themeEntries(manifest, themeFile);
const options = entries.map((entry) =>
  `<option value="${esc(entry.key)}"${entry.key === themeFile.defaultTheme ? ' selected' : ''}>${esc(entry.title)}</option>`).join('\n');
```

- The head allowlist array must be `entries.map((entry) => entry.key)` from the same `entries` value.
- Option values stay manifest folder keys, manifest order.

### 5. Guarded history (new; no existing analog in the repo)

- One helper: `function safeHistory(fn) { try { fn(); } catch (e) {} }`.
- Two call sites only: `safeHistory(function () { history.pushState(...); });` and `safeHistory(function () { history.replaceState(...); });`.
- `apply()` is always called before the guarded write.

### 6. Hidden-until-wired control (from the components filter, v1.2)

- The wrapper carries `hidden`; the script verifies every node and the option set before `control.hidden = false`.
- CSS uses `.theme-control:not([hidden]){display:flex}` and never overrides the UA `[hidden]` rule.

## No Analog Found

- The head pre-paint script: no existing page sets a theme before first paint. Closest idea is the catalogue's baked JSON + body script, which is too late for D-01. Follow the 19-UI-SPEC head-script contract literally.
- The cold canonicalisation write: the reader seeds a state but never canonicalises an invalid hash. Keep it cold-only and guarded.

## Anti-Patterns for This Phase

- Extending `reader.mjs` `parseHash` with a `theme` kind.
- Registering `hashchange`.
- `localStorage`/`sessionStorage`.
- `history.back()` or any history write inside `popstate`.
- A `try { apply(); history.pushState(); }` block that lets the throw skip the visual switch.
- A `{}` allowlist.
- `select.value = key; select.dispatchEvent(new Event("change"))`.
- Keeping the old `.kit-theme-slot` CSS after the select moves.
