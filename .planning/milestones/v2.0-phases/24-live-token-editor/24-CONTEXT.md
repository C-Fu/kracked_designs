# Phase 24: Live Token Editor - Context

**Gathered:** 2026-12-08
**Status:** Ready for planning
**Mode note:** User delegated all grey-area choices ("pick recommended options"); decisions below are OpenCode's picks, single pass.

<domain>
## Phase Boundary

The theme preview becomes an editable surface: any of the 10 tokens can be changed live, validated, contrast-checked and exported, without ever writing `themes.json`. Each token is editable; a valid edit re-renders the kit instantly without reload; an invalid value is rejected with a visible reason while the last valid value stays applied (the engine's own grammars). Contrast badges update with every edit so a failing combination is visible before export; reset restores the selected theme's authored values. An export action produces a paste-ready token set (a `themes.json`-shaped entry and/or the `--kd-*` CSS block). Edits live only in page memory: `themes.json`, localStorage and the URL are never written; switching themes discards edits under a documented rule. `theme-preview.html` still regenerates byte-identically from `themes.json`; editor tests pin validation, export text and reset; the no-JS page still renders the default kit.

Requirement in scope: THEME-14 (.planning/REQUIREMENTS.md). Depends on Phase 22 (contrast badges reflect live edits). **UI hint: yes** → UI-SPEC required.

</domain>

<decisions>
## Implementation Decisions

### Editor surface & application
- **D-01:** A "Token editor" section on `theme-preview.html` (after the token strip, before/with the contrast section per UI-SPEC) lists the 10 tokens in fixed order, each with a labelled text input pre-filled from the selected theme's authored value and a per-token error line. Valid input applies immediately (`input` event) by `style.setProperty('--kd-…', value)` on the kit scope; invalid input shows the reason and leaves the last valid value applied. A Reset button clears all inline overrides back to the selected theme.
- **D-02:** **No duplicated logic**: the engine exports its per-token grammar regex sources and its pure contrast math as serializable text (`THEME_GRAMMAR_JS` / `THEME_CONTRAST_JS` constants built from the same `TOKEN_SPEC` and math functions used by the gate); the page includes that serialized source in its inline script so the browser runs the *same code text*, not a re-implementation. A test asserts the serialized source matches the Node functions' behaviour on shared fixtures.
- **D-03:** Contrast badges (Phase 22 rows) recompute on every valid edit from the same serialized math, showing the edited ratios; a failing pair becomes visibly FAIL before export.

### Export & state rules
- **D-04:** Export renders a `<details>` block containing (a) a `themes.json`-shaped entry for the edited theme (same key/tokens shape as the file) and (b) the `--kd-*` CSS block, both in selectable `<pre>` text (`textContent`). No clipboard write is required (file:// safe); the text is paste-ready.
- **D-05:** Edits live only in page memory. Theme switch **discards edits** (documented in a visible note near the editor), as does reload. Nothing writes `themes.json`, localStorage or the URL.
- **D-06:** With JS off the editor section is hidden (controls hidden until wired, the repo's established pattern) and the default kit renders normally.

### OpenCode's Discretion
- Exact input types (text for all tokens vs `type="color"` for colour tokens with a text fallback), error copy, debounce (none expected), and section ordering within the UI-SPEC.
- The serialization mechanism for D-02 (function `.toString()` composition vs a shared source string) as long as a test proves behaviour parity.
- Export text formatting (key order, spacing) within D-04.
- Test shapes: grammar parity fixtures, export text snapshots (as data, not brittle goldens), reset/discard behaviour.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Roadmap, requirements & research (this milestone)
- `.planning/ROADMAP.md` § Phase 24 — goal, success criteria 1–5, **UI hint: yes**
- `.planning/REQUIREMENTS.md` — THEME-14 text
- `.planning/PROJECT.md` / `.planning/STATE.md` — constraints, gate, tooling notes

### Codebase
- `scripts/lib/themes.mjs` (+ tests) — `TOKEN_SPEC`, grammars, contrast math, `canonicalTokenValue`, `validateTheme` (single source the page must reuse as text)
- `scripts/lib/theme-preview.mjs` (+ tests) — the page renderer gaining the editor, export block and script wiring
- `scripts/lib/theme-preview.html` artifact + `19`'s switcher script conventions (page-private script, guarded history untouched here)
- `.planning/milestones/v1.4-phases/18-theme-preview-page-ui-kit/18-UI-SPEC.md` and `19-theme-switcher-route-history/19-UI-SPEC.md` — page design language to extend
- `themes.json` (authored source; NEVER written by the editor)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- Engine `TOKEN_SPEC` regexes and contrast functions are pure and serializable (Node + browser compatible, no Node builtins).
- The switcher's `data-theme` mechanism and Phase 22 baked ratios: editor applies inline custom properties *on top of* the active theme block, so precedence is clear (inline style beats `[data-theme]` block).
- `esc()` for export text; `<details>`/`<pre>` patterns already used on generated pages.

### Established Patterns
- Controls hidden until wired; no-JS default render intact.
- No writes to authored sources from browser code; page memory only.
- Token-pure kit CSS.

### Integration Points
- `theme-preview.html` only artifact change; `themes.json` untouched; `generate --check` proves byte-identical regeneration from source.

</code_context>

<specifics>
## Specific Ideas

- The editor is a sandbox: try a token, watch the whole kit and the contrast badges move, copy the result out. The source file stays untouched.
- Reusing the engine's own code text (not a re-written client validator) is what keeps browser validation honest against the Node gate.

</specifics>

<deferred>
## Deferred Ideas

- Persisting edits (localStorage/URL) or writing back to `themes.json` (explicitly forbidden).
- Drag-based colour pickers beyond a native colour input.

</deferred>

---

*Phase: 24-Live Token Editor*
*Context gathered: 2026-12-08*
