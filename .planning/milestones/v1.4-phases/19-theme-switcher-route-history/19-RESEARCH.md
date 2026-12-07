# Phase 19: Theme Switcher Route & History - Research

**Researched:** 2026-12-08
**Domain:** Zero-dependency static site generator (stock Node ESM) + browser History API routing in one generated HTML artifact
**Confidence:** HIGH

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

#### Pre-paint mechanics
- **D-01:** A tiny render-blocking head script runs before the stylesheet: it reads `location.hash`, validates the key against an allowlist already baked into the page, and sets `document.documentElement.dataset.theme` when valid. It performs **no history writes** and is wrapped in try/catch: any failure leaves the baked default (`<html data-theme="<default>">`) in place.
- **D-02:** The baked `<html>` carries the default theme attribute, so no-JS and script-failure both render the default theme with zero flash.

#### Select behaviour
- **D-03:** The select is labelled (`Theme`), lists all 21 themes in manifest order, sits at the top of the page (sticky while scrolling), and keeps focus after a change. Its value is the visible theme name.
- **D-04:** Following the repo's established controls pattern, the select is rendered `hidden`; the switcher script unhides it only after verifying its wiring. With JS off it stays hidden and a `<noscript>` note explains that the default theme is shown and switching needs JavaScript. No fake/dead control is ever visible.

#### Canonicalisation & guards
- **D-05:** Allowlist = the baked option values (a Map/set), never a selector built from the hash. Edge hashes are invalid: `#theme/` (empty key), `#theme/<key>/<extra>` (extra segments), non-exact casing. On **cold load only**, an invalid explicit hash is canonicalised with `replaceState` to the clean page URL (no hash) showing the default; a cold no-hash URL stays clean. **Never** write history during `popstate`.
- **D-06:** All `history.pushState`/`replaceState` calls are guarded (try/catch) so `file://` throws can never block the visual `data-theme` switch; the select still follows Back/Forward via the `popstate` listener.
- **D-07:** `parseThemeHash` is page-private; the shared `parseHash` in `reader.mjs` is untouched, and the page listens only to `popstate` (no `hashchange`).

#### Proof strategy
- **D-08:** Browser UAT rows (recorded in SUMMARY): cold valid key, cold invalid key (canonicalised), live switch (DOM identity via mutation sentinel, `scrollY` unchanged, typed input value survives), Back/Forward with select following, instrumented popstate-only proof, `file://` switch with history throwing but visual applying, JS-off default with hidden select + noscript note, 320 px layout, focus ring, native `color-scheme`. First-paint filmstrip belongs to Phase 20's acceptance.
- **D-09:** Script-text unit invariants: exactly one `popstate` listener, zero `localStorage`, zero `hashchange`, allowlist lookup (never hash interpolation), guarded history calls, select options equal `themeEntries`.

### Claude's Discretion (OpenCode's picks)
- Exact head-script allowlist embedding form (option values read from DOM at head time vs a serialized key array) within D-01/D-05.
- Sticky offset/background styling within the Phase 19 UI-SPEC.
- Exact canonicalisation call (`replaceState` URL form) within D-05's clean-URL rule and the exact noscript copy.
- UAT harness details per STATE tooling notes (plain HTTP server).

### Deferred Ideas (OUT OF SCOPE)
- localStorage persistence (anti-feature).
- URL state for other controls (CATL-22, v2).
- Live token editor (THEME-14, v2).
- First-paint filmstrip (Phase 20 acceptance, per D-08).
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| THEME-12 | The preview page has a labelled native `<select>` listing all 21 themes (manifest order) that applies `data-theme` on `<html>` to an already-rendered page; selection state lives only in the URL as `#theme/<key>` (push per change so Back walks visited themes, pre-paint cold-load seeding via `replaceState`, unknown cold-load keys canonicalised to the default, no localStorage, no `hashchange`), using a page-private parser and its own `popstate` listener rather than extending the shared `parseHash`, with guarded history calls so a `file://` history throw can never block the visual switch; with JavaScript disabled the page renders the explicit default theme | Every clause maps to a verified integration point below; the 19-UI-SPEC supplies the geometry, state table, copy and UAT matrix |

**Note on the requirement wording vs the locked decisions:** THEME-12 says "pre-paint cold-load seeding via `replaceState`" while D-01/D-05 (and the milestone research resolution) say the head script performs **no history writes** and `replaceState` is used only to **canonicalise** an invalid cold hash. The locked decisions win: the URL already carries a valid cold key, so there is nothing to seed. This is recorded as an assumption in the plans, not a silent reinterpretation.
</phase_requirements>

## Summary

Phase 19 is a targeted behavioural upgrade of an existing generated artifact, not a new subsystem. `theme-preview.html` already ships the 21-option native select (inside the header chrome) and the full engine stylesheet; it ships **zero scripts** [VERIFIED: scripts/lib/theme-preview.mjs:418-458; theme-preview.test.mjs:170-171]. This phase promotes the select into a body-level sticky bar, adds one tiny render-blocking head script (pre-paint apply) and one body route script (`parseThemeHash`, allowlist, `apply`, `change` writer, `popstate` reader, guarded cold canonicalisation), styles the bar, and proves the whole thing with script-text unit invariants plus browser UAT.

The page is the only artifact that changes. `reader.mjs` must not change: `inlineScript` is imported from it (the house script-emission boundary) but `parseHash` is never extended [VERIFIED: scripts/lib/reader.mjs:124-130, 237-258]. The only production files touched are `scripts/lib/theme-preview.mjs` (renderer) and `scripts/lib/theme-preview.test.mjs` (suite), plus the regenerated `theme-preview.html`.

**Primary recommendation:** keep both scripts as module-level `String.raw` constants composed with `inlineScript(...)`, make the head allowlist a JSON array emitted from the same `themeEntries()` call as the options, derive the body allowlist from `select.options` into an `Object.create(null)` map, read the default key from the select's `data-default` attribute (one source, no second embedded copy), and wrap exactly two history call sites in one `safeHistory(fn)` helper.

## Codebase Facts (verified this session)

| Fact | Evidence |
|------|----------|
| Renderer currently emits the select in the header chrome with `data-default` and exactly one `selected` option | `scripts/lib/theme-preview.mjs:418-423, 443-451` |
| Renderer emits no `<script>` and no `<noscript>`; the test suite pins both absences | `theme-preview.mjs:426-458`; `theme-preview.test.mjs:170-171` |
| `KIT_CSS` is exported and purity-tested: no hex/rgb/hsl, no custom-property declarations, every `var()` is `--kd-*`, only 4 sizes / 2 weights, spacing multiples of 4, no `[data-theme]` selector, no `color-scheme` | `theme-preview.mjs:81-222`; `theme-preview.test.mjs:266-335` |
| The shared parser is `parseHash(hash, byFolder)` and its exact source is interpolated into three browser scripts | `scripts/lib/reader.mjs:237-258, 274, 548`; `render.mjs:412` |
| The house script boundary is `inlineScript(...parts)`, which joins with LF and escapes `</script` | `scripts/lib/reader.mjs:124-130` |
| The shipped router precedent is `popstate` only (never `hashchange`), push on open, seed with `replaceState` on cold load | `scripts/lib/render.mjs:553-576` |
| The artifact is registered in both structures and is the 26th expected artifact | `scripts/lib/artifacts.mjs:29-35, 68` |
| The default theme is `imperial_ui`; 21 live themes are in manifest order | `themes.json`; `mockups.json` |
| The current suite baseline is 340 tests (339 pass, 1 host skip); `generate --check` covers 26 artifacts; `validate --strict` is clean | `18-VERIFICATION.md` |

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|--------------|----------------|-----------|
| Page composition (bar markup, scripts, CSS) | Build-time library (`scripts/lib/theme-preview.mjs`) | — | Pure `(manifest, themeFile) -> string`; no disk, no clock, no DOM |
| Pre-paint theme application | Browser / Client (head script) | — | Must run before the stylesheet paints; DOM-only, zero history writes |
| Route state, history writes, popstate | Browser / Client (`THEME_ROUTE_JS`) | — | One writer (`change`), one reader (`popstate`), one guard helper |
| Hash grammar | Browser / Client (page-private `parseThemeHash`) | — | The shared `parseHash` in `reader.mjs` stays untouched (D-07) |
| Artifact drift check | Build-time CLI (`scripts/lib/artifacts.mjs`, `scripts/catalog.mjs`) | — | Regenerate `theme-preview.html`; `generate --check` is the byte gate |
| Behavioural acceptance | Browser (UAT) | — | History behaviour cannot be proven by string tests |

## Standard Stack

### Core

| Module | Version | Purpose | Why Standard |
|--------|---------|---------|--------------|
| `scripts/lib/theme-preview.mjs` (existing) | Phase 18 | Page composer; exports `SECTION_ORDER`, `KIT_CSS`, `renderThemePreview` | The only production module this phase modifies |
| `scripts/lib/themes.mjs` (existing) | Phase 16 | `themeEntries`, `renderThemeCss`, `canonicalTokenValue` | Order and keys come from one engine, never retyped |
| `scripts/lib/reader.mjs` (existing) | v1.3 | `inlineScript` (import only) | The single script-emission/escaping boundary; `parseHash` is NOT extended |
| `scripts/lib/html.mjs` (existing) | v1.0 | `esc()` | Attribute/text escaping for option values, titles and the noscript copy |
| `node:test` + `node:assert/strict` | Node 26 | Test runner and assertions | Zero-dependency house convention |

### Supporting

| Module | Purpose | When to Use |
|--------|---------|-------------|
| `scripts/catalog.mjs` | CLI dispatch | `generate` to rewrite the artifact, `generate --check` to prove it |
| Playwright MCP (executor environment) | Browser driver for UAT | Phase 19 UAT matrix only; never a repo dependency (same approach as Phases 10/11/13/14/15) |
| `node:http` (`http.createServer`) | Plain HTTP server for UAT | The in-app `oc-preview:` shim strips `location.hash` (STATE tooling notes) |

### Alternatives Considered

| Instead of | Could Use | Why Not |
|------------|-----------|---------|
| Page-private `parseThemeHash` | Extend the shared `parseHash` union with a `theme` kind | Re-interpolates into all 25 pre-existing artifact scripts, changes frozen v1.3 router semantics and counts `#theme/x` as a live viewer URL (D-07; PITFALLS Pitfall 5) |
| Head allowlist as a JSON key array | Read option values from the DOM in `<head>` | The select does not exist yet when the head script runs |
| Body allowlist from `select.options` | Re-embed the key array a second time | Two sources drift; D-05 says the allowlist is the baked option values |
| `select.getAttribute("data-default")` | Embed the default key again in the route script | One source of truth; keeps the "identical DOM across themes" normaliser small |
| `safeHistory(fn)` wrapper | Raw `history.pushState` in a `try` block at each site | One guard, two call sites, textually provable |
| `Object.create(null)` allowlist | `{}` or `new Set()` | `__proto__`/`constructor` become ordinary misses; a Set is also fine but the null-prototype map matches D-05's "Map/set" wording and is ES5-safe |

**Installation:** none — zero npm packages.

## Architecture Patterns

### Script placement (the whole phase in one diagram)

```
<head>
  meta charset / viewport / title / description
  <!-- GENERATED_MARK -->
  <script>  THEME_HEAD_JS   (render-blocking, no history, try/catch, one setAttribute)
  <style>   renderThemeCss() + KIT_CSS
</head>
<body>
  <header class="kit-head">… (select REMOVED from here) …</header>
  <div class="theme-bar">            ← sticky body-level sibling (D-03)
    <div class="theme-bar-inner">
      <div class="theme-control" hidden>
        <label class="theme-label" for="theme-select">Theme</label>
        <select id="theme-select" data-default="<default>">21 options</select>
      </div>
      <noscript><p class="theme-noscript">Theme switching needs JavaScript. The default theme is shown.</p></noscript>
    </div>
  </div>
  <main id="kit">… Phase 18 kit …</main>
  <script>  THEME_ROUTE_JS  (IIFE: parseThemeHash, allowlist, apply, change, popstate, cold canonicalise, safeHistory)
</body>
```

### Head script contract (D-01)

- Runs **before** `<style>` and after the `GENERATED_MARK` comment; classic inline script (render-blocking by default).
- `var keys = <JSON array of themeEntries keys>;` emitted from the same call as the options (never hand-typed).
- Grammar: exactly `#theme/<one segment>`, case-sensitive prefix; decode in its own try/catch; `keys.indexOf(decoded) !== -1`.
- Exactly one DOM write: `document.documentElement.setAttribute("data-theme", key)`.
- Whole body in one try/catch. No `history.`, no `localStorage`, no `hashchange`, no `document.write`.

### Body route contract (D-03..D-07)

- **Wiring check before reveal:** bar/control/select/label exist, `select.options.length > 0`, `data-default` is one of the option values → then `control.hidden = false`.
- **Allowlist:** `var allowed = Object.create(null); for each option allowed[option.value] = true;` Hash values are only ever looked up, never interpolated into a selector or markup.
- **`parseThemeHash(hash)`:** returns the decoded key for exactly `#theme/<one segment>`, else `null`; decode guarded; never throws; never validates against options.
- **`apply(key)`:** allowlist lookup with fallback to the default; one `setAttribute("data-theme", …)`; mirror `select.value` only when different; no event dispatch, no focus/scroll calls, no re-render.
- **`change` (only writer):** `apply(select.value)` then exactly one `pushState` when `location.hash !== "#theme/" + encodeURIComponent(key)`.
- **`popstate` (only reader):** re-parse and reconcile: valid key → apply; explicit-but-invalid `#theme/...` → apply default (no write); empty hash → apply default; foreign hash → leave untouched. No history call in this handler.
- **Cold canonicalisation:** only when the hash is an explicit `#theme...` form that is invalid → `replaceState` to `location.pathname + location.search` after applying the default. Cold no-hash and foreign hashes write nothing.
- **`safeHistory(fn)`:** `try { fn(); } catch (e) {}`; exactly two call sites (one push, one replace); `apply()` always runs outside the guard.

### State table (from 19-UI-SPEC, enforced by tests + UAT)

| Condition | `data-theme` | Select | History write |
|-----------|--------------|--------|---------------|
| Cold, no hash, JS on | baked default | default option | none |
| Cold, valid `#theme/<key>` | key (head) | key | none |
| Cold, invalid `#theme/...` | baked default | default | `replaceState` to clean URL |
| Cold, foreign hash | baked default | default | none |
| User selects | selected key | selected key | one `pushState` when the hash differs |
| Back/Forward → valid | key | key | none |
| Back/Forward → empty | default | default | none |
| Back/Forward → invalid `#theme/...` | default | default | none |
| Back/Forward → foreign | unchanged | unchanged | none |
| Any history throw (`file://`) | key still applied | follows | write skipped silently |
| JS off / wiring fails | baked default | control hidden | n/a |

## Verification Approach

**Nyquist validation is disabled** (`workflow.nyquist_validation: false`), so no `VALIDATION.md` is produced and Dimension 8 is not enforced for this phase. Verification is:

1. **Script-text unit invariants** (D-09) against the rendered document:
   - `addEventListener("popstate"` exactly once; `hashchange` zero.
   - `localStorage` and `sessionStorage` zero.
   - `history.pushState(` exactly once and `history.replaceState(` exactly once; every `history.` occurrence sits on a `safeHistory(function` line; head-script slice has zero `history.`.
   - Head script: one `setAttribute("data-theme"`, no `document.write`.
   - `apply` slice: one `setAttribute("data-theme"`.
   - Option values deep-equal `themeEntries()` keys; head allowlist JSON deep-equals the option values.
   - Exactly one `selected`, its value equals `data-default`, and `<html data-theme>` equals it.
   - `function parseThemeHash` defined once; the shared `parseHash(` never appears.
   - No `querySelector` line mentions `hash`; `innerHTML` zero.
2. **Existing suite carried forward**: purity, typography, spacing, token rules, section structure, accessibility (updated for the expected two scripts and the noscript note), identical DOM across themes, real-data determinism.
3. **Artifact gate**: `generate` then `generate --check` 26/26; `validate --strict`; `catalogue.json`/`components.json` byte-identical; the other 25 artifacts byte-identical.
4. **Browser UAT** (10 rows from 19-UI-SPEC) over plain HTTP with history instrumentation; `file://`; JS-off; 320 px.

## Pitfalls and Mitigations

| # | Risk | Mitigation |
|---|------|------------|
| 1 | `file://` `pushState` throws and blocks the theme switch | `apply()` runs before `safeHistory(...)`; never inside the guarded function (D-06) |
| 2 | Double-fire from listening to `hashchange` alongside `popstate` | One `popstate` registration; the word `hashchange` never appears in the emitted scripts |
| 3 | `select.value = key` firing `change` and looping | Property assignment only (fires no event); no synthetic event dispatch |
| 4 | Prototype pollution from `#theme/__proto__` | `Object.create(null)` allowlist; only option values are keys |
| 5 | Hash interpolated into a selector/markup | Lookup-only allowlist; no selector is built from the hash |
| 6 | Flash of the wrong theme on cold load | Render-blocking head script before `<style>`; baked `<html data-theme>` default |
| 7 | Dead control visible before wiring | `.theme-control[hidden]` + reveal only after the wiring check (D-04) |
| 8 | Second history writer / push during popstate | Exactly two guarded call sites; `popstate` handler contains no history call |
| 9 | Existing `parseHash` rebaked into 25 artifacts | Never imported into the page; `parseThemeHash` is page-private |
| 10 | `identical DOM across themes` test breaks on the default key | Default read from the select's `data-default`; only one embedded copy |
| 11 | KIT_CSS purity tests break on bar CSS | Token-only bar CSS exactly as 19-UI-SPEC; no hex, no custom property, no new size/weight |
| 12 | Stale header-slot CSS left behind | Remove `.kit-theme-slot` rules and its media-query entry when the slot moves |

## Open Questions (RESOLVED)

1. **Head allowlist embedding form** — RESOLVED: a JSON array of keys emitted from the same `themeEntries()` call as the options, embedded in the head script text.
2. **Body default key source** — RESOLVED: `select.getAttribute("data-default")`; no second embedded copy.
3. **Cold canonicalisation URL** — RESOLVED: `history.replaceState({ kd: "theme" }, "", location.pathname + location.search)` inside `safeHistory`.
4. **Noscript copy** — RESOLVED: `Theme switching needs JavaScript. The default theme is shown.`
5. **Sticky offset** — RESOLVED: `html{scroll-padding-top:64px}` with the 65 px bar (48 px select + 8 px block padding × 2 + 1 px border).
6. **UAT harness** — RESOLVED: a throwaway `node:http` static server on `127.0.0.1:0` plus the executor's Playwright MCP browser; no repo dependency, no harness committed.
7. **The `replaceState`-seeding wording in THEME-12** — RESOLVED: the locked decisions govern; no seed write on a valid cold key, `replaceState` only canonicalises an invalid explicit cold hash.

## Assumptions

- A1: The head script may be a second `<script>` element on the page; the UI-SPEC's "one classic script" language from Phase 18 is succeeded by exactly two classic inline scripts (head + body), both pinned.
- A2: Browser UAT is executed by the executor in a real browser (Playwright MCP) over plain HTTP; string tests cannot prove history behaviour.
- A3: `theme-preview.html` is the only changed artifact; `index.html` was already regenerated in Phase 18 and must not change again.

---
*Research completed: 2026-12-08*
*Ready for planning: yes*
