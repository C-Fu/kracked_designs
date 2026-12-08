# Phase 24: Live Token Editor - Research

**Researched:** 2026-12-08
**Domain:** Zero-dependency static HTML toolkit - browser editor wired onto one generated page, validated by the engine's own serialized grammar and contrast math
**Confidence:** HIGH for the in-repo architecture; MEDIUM for the browser-only backstops (no DOM test library exists in this repo)

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-01:** A "Token editor" section on `theme-preview.html` (after the token strip, before/with the contrast section per UI-SPEC) lists the 10 tokens in fixed order, each with a labelled text input pre-filled from the selected theme's authored value and a per-token error line. Valid input applies immediately (`input` event) by `style.setProperty('--kd-\u2026', value)` on the kit scope; invalid input shows the reason and leaves the last valid value applied. A Reset button clears all inline overrides back to the selected theme.
- **D-02:** **No duplicated logic**: the engine exports its per-token grammar regex sources and its pure contrast math as serializable text (`THEME_GRAMMAR_JS` / `THEME_CONTRAST_JS` constants built from the same `TOKEN_SPEC` and math functions used by the gate); the page includes that serialized source in its inline script so the browser runs the *same code text*, not a re-implementation. A test asserts the serialized source matches the Node functions' behaviour on shared fixtures.
- **D-03:** Contrast badges (Phase 22 rows) recompute on every valid edit from the same serialized math, showing the edited ratios; a failing pair becomes visibly FAIL before export.
- **D-04:** Export renders a `<details>` block containing (a) a `themes.json`-shaped entry for the edited theme (same key/tokens shape as the file) and (b) the `--kd-*` CSS block, both in selectable `<pre>` text (`textContent`). No clipboard write is required (file:// safe); the text is paste-ready.
- **D-05:** Edits live only in page memory. Theme switch **discards edits** (documented in a visible note near the editor), as does reload. Nothing writes `themes.json`, localStorage or the URL.
- **D-06:** With JS off the editor section is hidden (controls hidden until wired, the repo's established pattern) and the default kit renders normally.

### Claude's Discretion
- Exact input types (text for all tokens vs `type="color"` for colour tokens with a text fallback), error copy, debounce (none expected), and section ordering within the UI-SPEC.
- The serialization mechanism for D-02 (function `.toString()` composition vs a shared source string) as long as a test proves behaviour parity.
- Export text formatting (key order, spacing) within D-04.
- Test shapes: grammar parity fixtures, export text snapshots (as data, not brittle goldens), reset/discard behaviour.

### Deferred Ideas (OUT OF SCOPE)
- Persisting edits (localStorage/URL) or writing back to `themes.json` (explicitly forbidden).
- Drag-based colour pickers beyond a native colour input.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| THEME-14 | A live token editor on the preview page | The editor rides the existing `theme-preview.html` renderer (`scripts/lib/theme-preview.mjs`), the existing Phase 19 theme route and the Phase 22 contrast rows. The engine (`scripts/lib/themes.mjs`) already owns TOKEN_SPEC, CSS_VARS, MATRIX and the contrast math; this phase only serializes that same source text into the page and wires inputs to it. |
</phase_requirements>

## Summary

This is a pure in-repo, zero-dependency phase: no package is installed, no external service is integrated, and the only runtime is stock Node (v26.13.1 here) plus a browser loading one static HTML file. The entire problem is *composition without duplication*. `scripts/lib/themes.mjs` already owns the token contract (`TOKEN_KEYS`, `TOKEN_SPEC`, `CSS_VARS`), the grammars (`HEX6_RE`, `RADIUS_RE`, `RADIUS_CAPS`, font family regexes, the shared banned-character ban) and the contrast math (`hexToRgb`, `relativeLuminance`, `contrastRatio`, `round2`). `scripts/lib/theme-preview.mjs` already composes the page: `KIT_CSS`, `SECTION_ORDER`, the server-rendered token strip and contrast rows, and one body IIFE (`THEME_ROUTE_JS`) that owns the `apply(key)` router and `updateBadges`.

The phase's risk is therefore not "how do I write an editor" - it is keeping four texts honest at once: (1) the Node engine, (2) the serialized source embedded in the page, (3) the page's editor wiring, and (4) the generated artifact. The design direction that survives all constraints is: refactor the grammar and contrast cores into pure, dependency-free functions whose `.toString()` is the *only* browser copy; embed them once as `THEME_GRAMMAR_JS`/`THEME_CONTRAST_JS`; extend the existing body IIFE rather than adding a second script, router or history writer; and pin every invariant as a string/data assertion in `node:test` because the repo has no DOM test library.

**Primary recommendation:** Two plans in two waves. Plan 01 (engine) makes the grammar and contrast cores serializable and proves browser-text/Node parity on shared fixtures. Plan 02 (page) wires the UI-SPEC editor on top, pins its script-text and data invariants, regenerates `theme-preview.html`, and closes with the browser UAT matrix.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Token grammar and contrast math | Node engine (`scripts/lib/themes.mjs`) | Browser (the serialized text only) | One source of truth; the browser may only run text the engine emitted. |
| Page rendering (markup, CSS, baked data) | Static build (`scripts/lib/theme-preview.mjs` -> `node scripts/catalog.mjs generate`) | GitHub Pages (serves bytes) | The artifact is generated, committed and byte-checked; no server exists. |
| Live editing, reset, discard, export | Browser / Client (body IIFE on `theme-preview.html`) | - | All state is page memory over an already-rendered DOM; no persistence tier exists by decision. |
| Theme routing | Browser / Client (Phase 19 `apply(key)`) | - | The editor must hook the one existing router, never add a second. |
| Verification | Node test runner (`node --test`) + browser UAT | - | No DOM library; string/data invariants in Node, real behaviour in the browser matrix. |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Stock Node.js ESM | v26.13.1 (floor 18) | Render, generate, test | Project constraint: zero npm packages; all scripts already run on built-ins. |
| `node:test` + `node:assert/strict` | built-in | All editor/engine tests | Existing suite convention (`theme-preview.test.mjs`, `themes.test.mjs`). |
| Native HTML/CSS/JS in one file | HTML Living Standard | The editor UI | The page is already one self-contained artifact with two classic inline scripts and token-only CSS. |
| GitHub Pages branch deploy | - | Serving the artifact | No server, no build in CI; `generate --check` is the byte gate. |

### Supporting
| Built-in module | Purpose | When to Use |
|-----------------|---------|-------------|
| `node:fs/promises`, `node:path`, `node:url` | Read themes/manifest, locate repo root | Engine and artifact tests |
| `node:crypto` (sha256) | Byte baseline / determinism checks | Existing `byte-baseline.test.mjs` (theme-preview is a `newArtifacts` entry, not hashed) |
| `node:child_process` | `git` reads in baseline tests | Existing baseline record block only |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Serialized function source | A hand-written browser validator | Explicitly forbidden by D-02 and drifts on the first grammar change. |
| Text inputs for all 10 tokens | `type="color"` for the 7 colour tokens | The UI-SPEC rejects it: a colour input normalises to `#rrggbb`, cannot carry radius/font tokens, and hides the exact text that fails the grammar. |
| Extending the existing body IIFE | A third inline script / a second router | The UI-SPEC script invariants allow exactly the Phase 19 history writers and one popstate/change registration; a second script would also break the existing "two classic inline scripts" pin. |
| A DOM test library (jsdom) | Fake DOM objects + pure helpers | Zero dependencies is binding; the repo's existing `updateBadges` test already proves the fake-row pattern. |

**Installation:** none. `node scripts/catalog.mjs generate` and `node --test` are the whole toolchain.

## Architecture Patterns

### System Architecture Diagram

```
themes.json ──loadThemes──┐
mockups.json ──manifest───┤
                         ▼
           scripts/lib/themes.mjs  (TOKEN_SPEC, CSS_VARS, MATRIX,
           grammar core, contrast core)  ──serialize──► THEME_GRAMMAR_JS
                         │                              THEME_CONTRAST_JS
                         ▼                                      │
           scripts/lib/theme-preview.mjs  ◄──────────────────────┘
           (KIT_CSS + SECTION_ORDER + markup + body IIFE)
                         │ renderThemePreview()
                         ▼
           theme-preview.html (committed artifact)
                         │ browser
                         ▼
   inputs ──► embedded grammar ──► #kit inline --kd-* (one writer)
                         │                  │
                         │                  └──► embedded contrast ──► 8 badge rows
                         └──► edits map (page memory) ──► export <pre> textContent
                         ▲
      apply(key) ────────┘  (Phase 19 router: theme switch discards edits)
```

### Pattern 1: Source-text composition (the reader's proven idiom)
**What:** A pure helper is written once in the Node module, exported, and interpolated into the browser script with `${helper.toString()}`.
**When to use:** Any logic the browser and Node must share.
**In-repo example:** `scripts/lib/reader.mjs:423-429` interpolates `parseHash`, `readerTocEntries`, `readerMatchRanges`, etc.; `reader.test.mjs` calls the same helpers from Node and asserts the script ships their source.

### Pattern 2: Data-driven grammar
**What:** The grammar is data (regex sources, caps, generic-family list, banned characters) plus a small pure checker; Node's `validateTheme` and the browser both consume the same data.
**When to use:** Keeping `TOKEN_SPEC` the single contract while making it serializable.
**In-repo anchor:** `themes.mjs:75-82` holds the private regexes; `themes.mjs:180-194` dispatches by `TOKEN_SPEC[token].kind`.

### Pattern 3: One router, one writer
**What:** `apply(key)` in `THEME_ROUTE_JS` is the only theme state writer; the editor syncs from it and registers no listener of its own.
**In-repo anchor:** `theme-preview.mjs:592-636`; the route is tested at `theme-preview.test.mjs:442-546`.

### Pattern 4: Progressive enhancement, fail closed
**What:** The control and the editor section carry `hidden` in the artifact; the script reveals them only after a wiring check, and returns without a retry UI when the check fails.
**In-repo anchor:** `theme-preview.mjs:685` (`<div class="theme-control" hidden>`), `theme-preview.test.mjs:539-546`.

### Anti-Patterns to Avoid
- **A second validator or a second contrast function in the page:** violates D-02; the parity tests exist to catch exactly this.
- **`innerHTML` for export or badges:** the page's existing pin is zero occurrences; use `textContent`.
- **Writing storage/history/URL from the editor:** the script invariants count these strings and the state model forbids them.
- **A `display` rule for `#editor`:** the section is revealed by the `hidden` property, never by CSS overriding `[hidden]`.
- **Hand-typing token names/values twice:** rows iterate `TOKEN_KEYS`, labels read `CSS_VARS`, baked values come from `canonicalTokenValue`.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Token validation in the browser | A client hex/radius/font regex | `THEME_GRAMMAR_JS` from the engine | D-02; a second grammar drifts silently. |
| Contrast math in the browser | A second luminance function | `THEME_CONTRAST_JS` from the engine | D-03; constants must exist only inside the embedded text. |
| Colour picking | A custom picker | Plain text input (UI-SPEC locked) | Native `type=color` normalises and cannot express radius/fonts. |
| Clipboard | `navigator.clipboard` | Selectable `<pre>` text | Works under `file://`, no permission prompt, no new API. |
| DOM testing | A DOM library | Pure helpers + fake row objects + browser UAT | Zero-dependency constraint. |
| Persistence | localStorage/URL sync | Nothing (D-05) | Explicitly forbidden. |

## Common Pitfalls

### Pitfall 1: Template-literal injection when serializing code
**What goes wrong:** A serialized function containing a backtick or `${` breaks the surrounding `String.raw` template.
**How to avoid:** Build `THEME_GRAMMAR_JS`/`THEME_CONTRAST_JS` by string concatenation of `.toString()` parts (or a plain quoted string), never by pasting source into a template that also interpolates; keep the core functions free of backticks and template syntax. The reader's code documents the same rule at `reader.mjs:141`.

### Pitfall 2: `/g` regex state leaks
**What goes wrong:** `regex.test()` on a global regex advances `lastIndex`, so alternate calls flip results.
**How to avoid:** The serialized grammar data stores regex *sources* and constructs non-global `RegExp` objects; never serialize a `/g` literal.

### Pitfall 3: Existing count gates trip on new text
**What goes wrong:** Tests count `innerHTML`, `localStorage`, `history.pushState(`, `addEventListener("popstate"`, `control.hidden = false`, `querySelectorAll(".kit-contrast-row")` and the two luminance constants. A comment mentioning one of them fails a gate built for code.
**How to avoid:** Never write those literals in the editor code or comments unless the invariant allows it; reuse the existing `rows` collection; name the editor reveal variable `editorSection` (not `control`).

### Pitfall 4: `apply()` gains side effects the route test forbids
**What goes wrong:** `apply` must contain no `addEventListener`, `dispatchEvent`, `focus(` or `scrollTo`, and exactly one `updateBadges(next)` after the attribute write.
**How to avoid:** Call a plain `syncEditor(next)` function after `updateBadges(next)`; put all listeners in the editor's own init block outside `apply`.

### Pitfall 5: Identical-DOM test masks
**What goes wrong:** `theme-preview.test.mjs` normalises theme-dependent text and expects two renders with different theme files to be equal. New baked data (`KD_THEMES`, input `value` attributes) differs by theme.
**How to avoid:** Extend `normalise` with explicit masks for the editor input values and the `KD_THEMES` literal while keeping ids/order unmasked; assert separately that row ids and order are identical.

### Pitfall 6: Section note duplication
**What goes wrong:** `renderSection` already emits `SECTION_NOTES[id]`; the UI-SPEC editor markup also shows the discard note.
**How to avoid:** Put the exact discard copy in `SECTION_NOTES.editor` and start the editor demo at `.kit-grid-2`; do not repeat the paragraph inside the demo.

### Pitfall 7: Theme switch passes the raw hash key
**What goes wrong:** `apply` resolves the key against the allowlist; syncing the editor with the raw hash key could prefill from a missing entry.
**How to avoid:** Sync only with the resolved `next` key, after `data-theme` is written.

### Pitfall 8: Export text with quotes/newlines
**What goes wrong:** Font stacks contain double quotes; a hand-built JSON string breaks.
**How to avoid:** Serialize each value with `JSON.stringify` inside the entry builder; CSS lines use the canonical value raw. Test a quoted family round-trip.

### Pitfall 9: Error copy drifting from the engine caps
**What goes wrong:** The radius sentence quotes "px up to 128, rem up to 8" - a hand-typed copy of `RADIUS_CAPS`.
**How to avoid:** Build the sentence from the serialized caps or assert in a test that the numbers equal `RADIUS_CAPS`.

### Pitfall 10: `hidden` defeated by author CSS
**What goes wrong:** A `.kit-demo{display:grid}` ancestor is fine, but any rule targeting `#editor` with `display` overrides `[hidden]`'s UA style.
**How to avoid:** No rule targets `#editor`; the script sets `section.hidden = false`.

## Code Examples

### Sharing a helper with the browser (source of truth)
```js
// scripts/lib/reader.mjs:423-429 (the pattern to copy)
${parseHash.toString()}
${readerTocEntries.toString()}
```

### The existing badge writer the editor must not duplicate
```js
// scripts/lib/theme-preview.mjs:547-590
function updateBadges(key) { ... row.getAttribute("data-ratios") ... }
```

### Token-only CSS rule shape
```js
// scripts/lib/theme-preview.mjs:125-132
.kit-field input[type=text]{... var(--kd-border) ... var(--kd-radius) ...}
.kit-error{font-size:12px;color:var(--kd-accent)}
```

### Inline script boundary
```js
// scripts/lib/reader.mjs:159-165
export function inlineScript(...parts) {
  const body = parts.filter(...).join('\n').replace(/<\/script/gi, '<\\/script');
  return `<script>\n${body}\n</script>`;
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Baked ratios parsed from `data-ratios` for badges | Same baked path as the no-editor fallback; the editor recomputes live from serialized math | Phase 24 | Authored themes keep the shipped behaviour; edited values get honest live ratios. |
| Token strip is read-only | Editor below it is the writable twin, same vocabulary | Phase 24 | One display-name source (`CSS_VARS`), no second table. |

**Deprecated/outdated:** none. No mockup file, `themes.json`, `catalogue.json` or `components.json` is touched.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Spec-less edge probe over THEME-14 returns one `unclassified` / `unresolved` row (no SPEC exists). | Phase requirements | The UI-SPEC's UI Considerations are the concrete edge coverage; the unresolved row is surfaced, never auto-dismissed. |
| A2 | Browser-only behaviours (focus, 320px wrap, live badge repaint, no-storage inspection) cannot be proven by `node:test` without a DOM library. | Architecture | They are pinned as script-text invariants plus the UAT matrix; rows a browser cannot confirm are recorded as unconfirmed backstops, never claimed. |
| A3 | The working tree is shared with concurrent sessions (many modified generated pages and a modified byte-baseline fixture already present). | Verification | All phase gates must be scoped to this phase's files (explicit path checks), never git-status-wide assertions. |

**If this table is non-empty:** A1 is resolved by the UI-SPEC; A2 is accepted with backstops; A3 is an environment condition the executor must respect.

## Open Questions (RESOLVED)

1. **Where does the editor code live - a third script or the existing body IIFE?**
   - What we know: the route IIFE owns `apply`, `updateBadges` and `rows`; the page currently ships exactly two classic inline scripts and the test pins that.
   - RESOLVED: extend `THEME_ROUTE_JS` inside the same IIFE. Keeps two scripts, one router, one `rows` collection, and lets `apply` sync the editor without a custom event.
2. **How is the grammar serialized without duplicating the regexes?**
   - What we know: the regexes are module-private today; `TOKEN_SPEC` is the contract.
   - RESOLVED: make the grammar data explicit (sources, caps, generic families, banned set) and the checker a pure function over that data; `THEME_GRAMMAR_JS` is the concatenation of the data literal plus the checker/canonicalizer sources. Node's `validateTheme` calls the same functions.
3. **How is the contrast math serialized?**
   - What we know: `hexToRgb` throws `ThemeError`; the browser must not depend on it.
   - RESOLVED: extract a pure `parseHex6`/luminance core; Node's `hexToRgb`/`relativeLuminance`/`contrastRatio` wrap it to preserve their existing throws; `THEME_CONTRAST_JS` embeds the core plus `round2`.
4. **How are reset/discard unit-tested with no DOM library?**
   - RESOLVED: pure state/export helpers are tested directly; the thin DOM writes are pinned by script-text assertions (removeProperty loop over `TOKEN_KEYS`, prefill from `KD_THEMES[select.value]`, no storage/history strings) and by browser UAT rows 5-7.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | render/generate/test | yes | v26.13.1 | floor 18 |
| Git | baseline/commit checks | yes | 2.55.0.windows.5 | - |
| Browser (Playwright MCP) | UAT matrix | depends on executor environment | - | Record rows as unconfirmed backstops; never claim them passed |
| npm packages | - | not needed | - | Zero-dependency constraint |

**Missing dependencies with no fallback:** none.
**Missing dependencies with fallback:** the browser for UAT (backstop recording).

## Security Domain

> `security_enforcement` is active (absent in config = enabled, ASVS level 1, block on high).

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | - |
| V3 Session Management | no | - |
| V4 Access Control | no | - |
| V5 Input Validation | yes | The engine grammars (hex/radius/font + banned chars/sequences), applied to every keystroke before any value reaches CSS |
| V6 Cryptography | no | - |

### Known Threat Patterns for this stack

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| CSS injection via a token value | Tampering | Engine grammar + banned `;{}<>\\@!`, `url(`, `var(`, `expression(`; only canonical values are written |
| XSS via export text | Tampering | `textContent` only; zero `innerHTML` |
| State leakage via storage/URL | Information disclosure | No storage/history/URL writer; script-text invariants count the banned strings |
| Prototype pollution via the edits map | Tampering | `Object.create(null)` edits map; token keys come from the fixed `TOKEN_KEYS` |
| Illegible kit after an edit | Denial of service (self-inflicted) | Expected sandbox behaviour: FAIL badges are the feedback; nothing is persisted |

## Validation Architecture

Skipped: `workflow.nyquist_validation` is explicitly `false` in `.planning/config.json`.

## Sources

### Primary (HIGH confidence)
- `.planning/phases/24-live-token-editor/24-CONTEXT.md` - locked D-01..D-06, discretion, deferred.
- `.planning/phases/24-live-token-editor/24-UI-SPEC.md` - approved contract: placement, markup, CSS, copy, state model, invariants, UAT matrix.
- `.planning/ROADMAP.md:151-163` - phase goal and success criteria.
- `.planning/REQUIREMENTS.md:29` - THEME-14.
- `scripts/lib/themes.mjs:16-332` - TOKEN_KEYS/TOKEN_SPEC/CSS_VARS, grammars, MATRIX, contrast math.
- `scripts/lib/theme-preview.mjs:14-703` - SECTION_ORDER, KIT_CSS, renderers, head script, THEME_ROUTE_JS, renderThemePreview.
- `scripts/lib/theme-preview.test.mjs:1-729` - the invariants this phase must extend without weakening.
- `scripts/lib/themes.test.mjs:1-659` - grammar/contrast tables and the engine contract.
- `scripts/lib/byte-baseline.test.mjs:58-111` - theme-preview.html is a `newArtifacts` entry, not a hashed baseline path.
- `scripts/catalog.mjs:195-224` - `generate` / `generate --check` flow.

### Secondary (MEDIUM confidence)
- `~/.agents/gsd-core/references/specless-probe-fallback.md` - the unclassified-row disposition.
- `~/.agents/gsd-core/references/prohibition-probe.md` - descriptor-less prohibition authoring (referenced by the fallback protocol).

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - nothing installs; the stack is already in the repo.
- Architecture: HIGH - all wiring points were read in source this session.
- Pitfalls: HIGH for the Node-visible ones; MEDIUM for browser-only behavior (backstopped by UAT).

**Research date:** 2026-12-08
**Valid until:** stable (in-repo contract; re-check if the theme engine changes)
