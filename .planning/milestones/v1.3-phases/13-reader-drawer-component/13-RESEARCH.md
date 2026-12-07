# Phase 13: Reader Drawer Component - Research

**Researched:** 2026-12-07
**Domain:** Native `<dialog>` reading drawer + single-owner overlay/scroll-lock ownership in a zero-dependency static site
**Confidence:** HIGH for the DOM/platform contract and the module shape (locked by CONTEXT D-01–D-09 and the approved UI-SPEC); MEDIUM for assistive-tech behaviour (no screen reader available in this environment).

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-01:** Desktop right-edge drawer `width: min(720px, 100vw)`, full height; mobile (`≤640px`) is full-screen `inset:0` (no bottom sheet, no drag gesture).
- **D-02:** Sticky header: README title (first h1, else folder/key), small folder badge, right-aligned close (×); content scrolls beneath.
- **D-03:** Open focuses the close button; the dialog is `aria-labelledby` the header heading.
- **D-04:** Shared overlay stack for Esc; the native dialog `cancel` event is routed into the stack (`preventDefault` + stack-driven close), never two competing handlers.
- **D-05:** Markdown-link interception only for plain left-clicks without modifiers; middle/modified clicks fall through to the raw `href`; one delegated listener over `[data-readme]` anchors.
- **D-06:** Refcounted scroll lock in `reader.mjs`: `lock()` increments, `unlock()` decrements, zero restores; `overflow:hidden` + scrollbar-width compensation; one lock instance shared through the stack.
- **D-07:** Reader and components filter share **no JS state**; separate IIFEs; coexistence through the DOM only (dialog element + data attributes), never a shared namespace or event bus.
- **D-08:** Three states: `content` (cloned template), `missing` (unknown key), `empty` (key exists, no content). No loading state.
- **D-09:** `reader.mjs` exports `READER_CSS`, `renderReaderShell()`, `renderTemplateStore(readmes)`, `READER_CORE_JS`, `README_ROUTE_JS`, `inlineScript(...)`. Tests are string-level + parseability; DOM behaviour is browser UAT (no jsdom).

### OpenCode's Discretion (resolved in this research)
- IIFE structure, function names and event wiring inside `READER_CORE_JS` within D-04/D-05/D-06.
- Mobile full-screen padding/rounding within the UI-SPEC tokens.
- Missing/empty copy beyond D-08's intent (the UI-SPEC Copywriting Contract pins the copy).
- Overlay-stack representation (array vs `<html>` data attribute).
- Anchor-link handling inside rendered content.

### Deferred Ideas (OUT OF SCOPE)
- Drawer push/guarded-back history and deep-link routing (Phase 15, ROUT-02).
- Drawer TOC and in-README search (v2 READ-04/READ-05).
</user_constraints>

<architectural_responsibility_map>
## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Drawer shell, CSS, template store | Generation library (`scripts/lib/reader.mjs`) | - | Pure string builders; no page is regenerated this phase. |
| Overlay stack / Esc ownership | Browser runtime (inline classic script) | - | The stack is a module-scoped instance inside the reader IIFE; it is never a `window` global. |
| Refcounted scroll lock | Browser runtime | DOM (`body.style`) | One lock instance; saves and restores the exact prior inline values. |
| Template clone and state rendering | Browser runtime | DOM (`<template>`, `<dialog>`) | `cloneNode(true)` + `replaceChildren`; state copy via `createElement`/`textContent`. |
| Readme-only route glue | Browser runtime | DOM (`location.hash`, `popstate`) | Parses `#readme/<key>[/<section>]`; no history writes this phase. |
| Viewer/filter coexistence | Browser runtime | DOM only | Read the viewer's `[open]` attribute; never read or write its JS state. |
| Unit tests | Test runner (`node:test`) | - | String-level pins + `new Function(...)` parseability; browser UAT for real pointer/focus. |
</architectural_responsibility_map>

<research_summary>
## Summary

Phase 13 lands the one shared drawer library and its test suite, and nothing else: no page is regenerated, no artifact changes, no integration. The deliverable is `scripts/lib/reader.mjs` (`READER_CSS`, `renderReaderShell`, `renderTemplateStore`, `READER_CORE_JS`, `README_ROUTE_JS`, `inlineScript`) plus `scripts/lib/reader.test.mjs`. The approved UI-SPEC already fixes the geometry, tokens, copy and states; this research resolves the remaining implementation choices into a contract the planner can encode without re-litigating D-01–D-09.

The central design problem is **single ownership without shared state**. The viewer (a `div[role=dialog][open]` with its own document keydown handler and `body.style.overflow` writes) and the filter (a separate IIFE with a document keydown handler) must keep working while the drawer is a native modal dialog on top. Because two IIFEs cannot share variables (D-07), ownership is expressed in the DOM: the drawer's stack is a module-scoped array inside its own IIFE; the viewer's state is only *read* through its `[open]` attribute; Esc is kept from the lower handlers by an ordered document-level guard (`stopImmediatePropagation`), so exactly one surface reacts per press; and the lock helper saves/restores the exact inline `overflow`/`padding-right` it found, which makes it correct whether or not the viewer already holds the page lock. The route glue talks to the core through DOM `CustomEvent`s rather than a `window.kdReader` global, so no namespace exists to leak.

The drawer content path is equally narrow: the only way README markup enters the document is `body.replaceChildren(template.content.cloneNode(true))`. Missing/empty messages are built with `createElement`/`textContent`, never string-concatenated HTML. The template map is `Object.create(null)` so a `#readme/__proto__` hash can never resolve to `Object.prototype`.

**Primary recommendation:** implement exactly the UI-SPEC contract in `reader.mjs`, scope every CSS rule so nothing leaks globally, pin every D-01–D-09 invariant at the string level in `reader.test.mjs`, and prove the real pointer/focus/lock behaviour with the browser UAT checklist at execution. Do not touch `render.mjs`, any page renderer, or any generated artifact this phase.

</research_summary>

<standard_stack>
## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Stock Node.js ESM | >=18 floor; v26.13.1 on this machine | Module + tests | Project hard constraint: zero npm dependencies. |
| `node:test` + `node:assert/strict` | Node built-in | Unit tests | Existing suite idiom in every `scripts/lib/*.test.mjs`. |
| Native `<dialog>` + `showModal()` + `::backdrop` | HTML Living Standard | Drawer element, modality, top layer, focus containment | Platform supplies inertness and focus containment; no polyfill or focus-trap library (milestone lock). |
| `<template>` + `cloneNode(true)` | HTML Living Standard | Inert baked README transport | No live ids/focusables/assets until cloned; no `innerHTML` (milestone lock). |
| `scripts/lib/markdown.mjs` | Phase 12 output | `MARKDOWN_CSS` (rule-map selectors) and the rendered fragment contract | `reader.mjs` is the composition point for markdown CSS; graph `html ← markdown ← reader` stays acyclic. |
| `scripts/lib/html.mjs` | existing leaf | `esc()` for every attribute value the reader writes | Single escaping boundary; never interpolate an unescaped key/title/href. |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `node:vm` | Node built-in | *Not used* | `new Function(str)` is the established parseability check (components.test.mjs:542); no sandbox execution of the IIFE. |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Native `<dialog>` | `div[role=dialog]` + hand-rolled focus trap | 80+ lines of edge cases (Tab cycling, focusin ping-pong, inertness) and an `aria-modal` lie when two overlays stack; rejected by CONTEXT and milestone research. |
| DOM `CustomEvent` bridge between core and route IIFEs | `window.kdReader = { open, close }` | A global namespace contradicts the "never a window global" stack rule and invites the filter/viewer to couple to it; events keep state in the DOM. |
| Ordered document keydown guard | Two independent Esc listeners | Both fire on one press (PITFALLS 6): the viewer closes under the drawer. Order is the only thing that separates them without editing `render.mjs`. |
| `Object.create(null)` template map | `{}` | `templates["__proto__"]` returns `Object.prototype`, so an unknown key would open `content` instead of `missing`. |
| Scoped `.reader-body h1` selectors | Bare `h1 { … }` | Leaks the drawer's typography into the whole page (REND-03: "no style leakage"). |

**Installation:** none - `node --test scripts/lib/` and `node scripts/catalog.mjs generate --check` are the only commands.
</standard_stack>

<architecture_patterns>
## Architecture Patterns

### System Architecture Diagram

```
README.md (23 files)                 mockups.json
      │                                  │
      ▼                                  ▼
renderMarkdown(...)  ── Phase 12 ──►  page renderer (Phase 14 wiring)
      │                                  │
      ▼                                  ▼
escaped HTML fragment            reader.mjs exports
                                        │
        ┌───────────────────────────────┼───────────────────────────────┐
        ▼                               ▼                               ▼
 READER_CSS (tokens +          renderReaderShell()            renderTemplateStore(readmes)
 MARKDOWN_CSS + drawer)        <dialog id="reader">           <template data-readme=...>
        │                               │                               │
        └───────────────┬───────────────┴───────────────────────────────┘
                        ▼
                inlineScript(...) → one inline classic <script> per page
                        │
        ┌───────────────┴───────────────┐
        ▼                               ▼
 READER_CORE_JS                    README_ROUTE_JS
 trigger delegation, open/close,    parse #readme/<key>[/<section>],
 stack, cancel, lock, focus,        dispatch kd:reader-route events,
 backdrop, states, section         listen popstate, no history writes
```

### Recommended Project Structure
```
scripts/lib/
├── reader.mjs          # READER_CSS, renderReaderShell, renderTemplateStore,
│                       # READER_CORE_JS, README_ROUTE_JS, inlineScript
└── reader.test.mjs     # string-level invariants + new Function() parseability
```

### Pattern 1: One stack, one lock, one cancel path

The stack is an ordered array of surfaces owned by this script (`var stack = []`, `pushSurface`, `popSurface`, `topSurface`). The drawer pushes exactly one entry when it opens and pops it when it closes. `cancel` is the only Esc close path for the drawer:

```
Esc keydown (target inside dialog)
  ├─ dialog target handlers run
  ├─ document bubble: reader guard → stopImmediatePropagation()
  │     (viewer/filter listeners never see this press)
  └─ default action → dialog "cancel" → preventDefault()
        └─ topSurface().close() → dialog.close() + pop + unlock + restore focus
```

The guard does **not** `preventDefault()`: the cancel event must still fire. The second Esc press reaches the viewer because the dialog is closed and the guard returns early. This depends on the reader core being composed before the page's existing script in `inlineScript(...)`; that composition order is a Phase 14 contract recorded here.

### Pattern 2: Refcount by save/restore, not by assumption

```
lock():   if (count === 0) { savedOverflow = body.style.overflow;
                            savedPadding  = body.style.paddingRight;
                            gap = innerWidth - documentElement.clientWidth;
                            body.style.overflow = "hidden";
                            if (gap > 0) body.style.paddingRight = gap + "px"; }
          count += 1
unlock(): if (count === 0) return;
          count -= 1;
          if (count === 0) { body.style.overflow = savedOverflow;
                             body.style.paddingRight = savedPadding; }
```

Because the saved value is whatever was there, a viewer that already set `overflow:hidden` gets `hidden` back on unlock (not `""`), and its own close still clears it. No coordination code is needed, and the refcount is honest for the drawer's own surfaces.

### Pattern 3: Two IIFEs, one DOM event contract

`READER_CORE_JS` and `README_ROUTE_JS` are separate IIFEs composed into one script. The route glue never holds a reference to core internals:

| Event (on `document`) | `detail` | Core reaction |
|-----------------------|----------|---------------|
| `kd:reader-route` | `{ key, section }` | `openReader(key, section, null)` without history writes |
| `kd:reader-route-close` | none | close the top surface if open |
| `kd:reader-open` | `{ key }` (dispatched by core, informative) | viewer/filter may observe; no listener required this phase |

Route glue reads `dialog.open` from the DOM to decide whether to dispatch a close. No global namespace exists.

### Pattern 4: Template map with a null prototype

`var templates = Object.create(null);` then `templates[key] = template` for each `template[data-readme]`. Lookup `templates[key]` is safe for `__proto__`, `constructor`, `toString`. The store is ordered by the caller's array; iteration never relies on object order.

### Anti-Patterns to Avoid
- Appending a cloned template (`body.appendChild`) - the previous README's ids would stay live and duplicate. `replaceChildren` is the only path.
- Closing the viewer from the drawer (`document.getElementById("vclose").click()` or `viewer.removeAttribute("open")`) - the drawer reads DOM state, never writes it.
- `history.pushState`/`replaceState`/`back()` anywhere in core or route glue this phase.
- `innerHTML`, `insertAdjacentHTML`, `outerHTML`, `document.write` - even for state messages.
- Bare element selectors in `READER_CSS` (`h1{double-margin}`) - every markdown rule is scoped under `.reader-body`.
- A `display` rule on `.reader` - open/closed is exclusively `dialog.open`/`showModal()`/`close()` (UI-SPEC geometry note).
- `window.kdReader = ...` or any global the filter could see.
</architecture_patterns>

<dont_hand_roll>
## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Modal focus containment | Tab cycling / focusin trap | `showModal()` | The platform makes the rest of the document inert and keeps focus in the dialog; hand traps fight the platform. |
| Drawer open/closed styling | `hidden` attribute toggling / `display:none` overrides | `dialog.open` + `[open]` | The UA's `dialog:not([open]){display:none}` is correct; overriding it is the `.row[hidden]` lesson. |
| Scrollbar-gap math | Hard-coded 15px | `innerWidth - documentElement.clientWidth` | Overlay scrollbars measure 0; the value differs per platform. |
| Attribute escaping | Manual quote replacement | `esc()` from `html.mjs` | Single security boundary; five replacements in the right order. |
| Element construction for state copy | String-concatenated HTML | `createElement` + `textContent` | The click target never becomes markup. |
| Script-tag breakout protection | Trusting parts | `inlineScript` replaces `</script` with `<\/script` | The composer is the boundary; a future constant cannot break the page. |
</dont_hand_roll>

<common_pitfalls>
## Common Pitfalls

### Pitfall 1: One Esc closes two surfaces
**What goes wrong:** the viewer's document keydown closes it while the dialog's cancel closes the drawer.
**Avoid:** reader guard on document (registered first) calls `stopImmediatePropagation()` for Escape while `dialog.open`; never `preventDefault()` there; the cancel handler is the only drawer close path. Test pins the guard and the cancel routing.
**Phase:** 13 (contract), 14 (integration proof).

### Pitfall 2: Unlock restores the wrong overflow
**What goes wrong:** the drawer closes while the viewer is open and sets `body.overflow = ""`, so the page scrolls under the viewer.
**Avoid:** save/restore the exact prior inline value; refcount; never touch the viewer's value directly. Unit pins: saved/restored variables, `count === 0` guard.
**Phase:** 13.

### Pitfall 3: Drag-selection over the backdrop dismisses the drawer
**What goes wrong:** a text selection started in the body and released outside fires `click` on the dialog.
**Avoid:** remember `pointerdown` target; close only when both pointerdown and click target the dialog; bail when `window.getSelection()` is non-empty (PITFALLS 22).
**Phase:** 13.

### Pitfall 4: Focus stranded on a hidden element
**What goes wrong:** after `dialog.close()`, the close button is display:none; focus may stay on it in some engines.
**Avoid:** explicit restore ladder: trigger (if connected) → saved `lastFocus` (if connected) → blur if focus is still inside the dialog → leave on body. Never focus the viewer's close button.
**Phase:** 13.

### Pitfall 5: Duplicate ids from stacked clones
**What goes wrong:** two READMEs in the body at once repeat `id="original-prompt"`.
**Avoid:** `replaceChildren(clone)` - one live README at a time. Section reveal queries `[id]` inside the body only.
**Phase:** 13.

### Pitfall 6: `__proto__` key resolves to a template
**What goes wrong:** `{}[key]` for `key = "__proto__"` is truthy.
**Avoid:** `Object.create(null)` map; route parser returns null for malformed percent-encoding.
**Phase:** 13.

### Pitfall 7: CSS leakage
**What goes wrong:** a bare `table{display:block}` rule changes the components page.
**Avoid:** every markdown selector is `.reader-body …`; `READER_CSS` is only injected on pages that emit the shell, and a test rejects bare tag selectors.
**Phase:** 13.

### Pitfall 22 precedent (repo PITFALLS): mobile sheet and long tables
**Avoid:** `100dvh`, `overscroll-behavior:contain` on the body, `overflow-x:auto` on tables/pre, `overflow-wrap:anywhere` on headings/code, ellipsis + `title` on badge, 48×48 close target.

### Pitfall 24 precedent (repo PITFALLS): page weight
This phase adds no bytes to any artifact. Phase 14 bakes templates and measures weight; `reader.mjs` only has to keep the shared CSS/JS reasonable (one copy per page, no per-template duplication).
</common_pitfalls>

<code_examples>
## Code Examples

### Public API (locked by UI-SPEC, implemented here)
```js
// scripts/lib/reader.mjs
import { esc } from './html.mjs';
import { MARKDOWN_CSS } from './markdown.mjs';

export const READER_CSS = `...${MARKDOWN_CSS}...`;
export function renderReaderShell(options = {}) { /* dialog markup */ }
export function renderTemplateStore(readmes) { /* ordered <template> blocks */ }
export const READER_CORE_JS = String.raw`(function () { ... })();`;
export const README_ROUTE_JS = String.raw`(function () { ... })();`;
export function inlineScript(...parts) { /* one <script> */ }
```

### Template store contract resolved
```js
// readmes: ordered array of { key, title, html, raw? }
// - key is the folder name, "root" or "references"; validated
//   /^[a-z0-9][a-z0-9_-]*$/i and unique (throws otherwise)
// - title defaults to key and is esc()-escaped
// - raw is optional; when present it becomes data-readme-raw so the
//   missing/empty state can link the source even without a trigger
// - html is the renderMarkdown() fragment (already fully escaped)
renderTemplateStore([
  { key: 'gundam_ui', title: 'HOME-SPEC', html: '<h1 id="home-spec">HOME-SPEC</h1>', raw: 'gundam_ui/README.md' },
]);
// => <template data-readme="gundam_ui" data-readme-title="HOME-SPEC" data-readme-raw="gundam_ui/README.md"><h1 ...>HOME-SPEC</h1></template>
```

### Shell data hook for the missing-state catalogue link
```js
// reader.mjs does not know page depth; the page renderer passes it.
renderReaderShell({ catalogueHref: '../index.html' });
// => <dialog ... data-catalogue="../index.html">
// core falls back to "index.html" when absent; both values go through esc().
```

### Safe href policy for state links
```js
function safeHref(href) {
  if (!href) return "";
  var scheme = /^([a-z][a-z0-9+.-]*):/i.exec(href);
  if (scheme && !/^https?$/i.test(scheme[1])) return "";
  return href;
}
```
Relative paths and `http(s)` survive; `javascript:`/`data:` become the catalogue link instead.

### Route parse (no history writes this phase)
```js
// #readme/<key>[/<section>] - never matches #/<folder>/<page>, #grid, or #<folder>
function parse(hash) {
  var m = /^#readme\/([^/]+)(?:\/(.+))?$/.exec(hash || "");
  if (!m) return null;
  try { return { key: decodeURIComponent(m[1]), section: m[2] ? decodeURIComponent(m[2]) : "" }; }
  catch (e) { return null; }
}
window.addEventListener("popstate", route);   // never hashchange
route();
```

### Type-scale invariant (test-enforced)
Every `font-size` in `READER_CSS` is one of `32px`, `16px`, `14px`, `12px`; every `font-weight` is `400` or `600`. No `em`/`rem`/`clamp()` values. This is what keeps nesting from compounding a fifth size.
</code_examples>

<open_questions>
## Open Questions (RESOLVED)

1. **Overlay stack representation: array or `<html>` data attribute?**
   RESOLVED: module-scoped array inside the reader IIFE (`stack`, `pushSurface`, `popSurface`, `topSurface`) plus the dialog's own `open` property as the DOM-visible state. A data attribute would leak internal structure into the DOM for no consumer and would need a parser to be useful.

2. **How does the drawer coexist with the viewer without shared JS?**
   RESOLVED: DOM-only. The drawer reads the viewer's `[open]` attribute if it ever needs surface context; it never writes viewer state. Esc is separated by an ordered document guard (`stopImmediatePropagation` while the dialog is open) so only one handler reacts. The lock's save/restore makes the viewer's existing `overflow:hidden` survive a drawer close. Composition order (reader first) is the Phase 14 contract.

3. **How do core and route IIFEs talk?**
   RESOLVED: DOM `CustomEvent`s (`kd:reader-route`, `kd:reader-route-close`) on `document`; no global object, no shared namespace.

4. **Where does the raw README link come from in missing/empty states?**
   RESOLVED: `data-readme-raw` on the template when baked; otherwise the trigger anchor's real `href`; otherwise the shell's `data-catalogue` link. All go through `safeHref`.

5. **How is the title derived?**
   RESOLVED: cloned first `h1` textContent → template `data-readme-title` → key; badge is always the key with `title` repeating it.

6. **Anchor links inside rendered markdown?**
   RESOLVED: plain anchors with ids from Phase 12; the drawer adds no smooth scroll. Opening with a section parameter scrolls the matching `[id]` inside the body after focus is placed (no re-render, no focus steal).

7. **What is tested without a DOM library?**
   RESOLVED: all D-01-D-09 invariants at the string level (export shapes, CSS tokens/scoping, template order/escaping, script parseability via `new Function`, forbidden APIs absent, required APIs present, no history writes, no shared globals with the filter). Real pointer/focus/lock behaviour is the browser UAT checklist below.

8. **What must browser UAT prove at execution?**
   RESOLVED: open from a trigger; modified/middle click opens a new tab; Esc closes drawer only (viewer stays); second Esc closes viewer; scroll lock holds with the viewer underneath; backdrop click closes but drag-selection does not; focus returns to the exact trigger; mobile full-screen at ≤640px; table/code scroll locally at 320px and 200% zoom; reduced-motion opens without animation; no horizontal page scroll.
</open_questions>

<sources>
## Sources

### Primary (HIGH confidence)
- MDN - `<dialog>`, `showModal()`, `cancel`/`close` events, `::backdrop`, `<template>`: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog
- MDN - `Element.attachShadow`-free inertness of modal dialogs and focus containment (dialog semantics): https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog
- W3C WAI-ARIA APG - Dialog (Modal) Pattern (focus enters, containment, Esc, restore to invoker, `aria-labelledby`): https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
- MDN - `@starting-style` and `transition-behavior: allow-discrete` (progressive entry animation): https://developer.mozilla.org/en-US/docs/Web/CSS/@starting-style
- MDN - `overscroll-behavior`: https://developer.mozilla.org/en-US/docs/Web/CSS/overscroll-behavior
- Repo research (this milestone) - `.planning/research/SUMMARY.md`, `ARCHITECTURE.md`, `PITFALLS.md` (overlay stack, scroll lock, backdrop drag, duplicate ids)
- Phase 12 contract - `.planning/phases/12-markdown-renderer-rule-map/12-CONTEXT.md`, `12-VERIFICATION.md`; `scripts/lib/markdown.mjs` exports `MARKDOWN_CSS`, `renderMarkdown`, heading ids

### Secondary (MEDIUM confidence)
- Safari/iOS `dvh` and overlay-scrollbar behaviour: `100dvh` is the current answer; the UAT checklist covers the real device pass.
- Screen-reader announcement of stacked modalities: not tested here; flagged as a UAT limitation.

### Tertiary (LOW confidence)
- None load-bearing. The phase is fully constrained by CONTEXT + UI-SPEC, so no external research can change its shape.
</sources>
