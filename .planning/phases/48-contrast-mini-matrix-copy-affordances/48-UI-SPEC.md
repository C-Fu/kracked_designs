---
phase: 48
slug: contrast-mini-matrix-copy-affordances
status: draft
shadcn_initialized: false
preset: none
created: 2026-12-13
---

# Phase 48 — UI Design Contract

> Addendum to the Phase 47 contract (`47-UI-SPEC.md`), which remains in force for the page frame, card anatomy, chip ink strategy, empty state, responsive rules and no-motion stance. This document declares only what Phase 48 adds: the contrast mini-matrix, the copy affordances and their payloads, the guarded script, and the accessibility/no-JS amendments.
>
> Every value below derives from the engine (`MATRIX`, `contrastRatio`, `round2`, `renderDeclarations`, `canonicalTokenValue`, `TOKEN_SPEC`, `TOKEN_KEYS`) or from existing repo conventions. No new dependency, no new token, no new custom-property namespace.

---

## Design System

| Property | Value |
|----------|-------|
| Tool | none — the ten-token contract in `themes.json` + `scripts/lib/themes.mjs` is the design system (same as Phase 47) |
| Preset | not applicable |
| Component library | none — hand-written HTML/CSS strings rendered by pure Node modules |
| Icon library | none — text words only in this phase; no glyphs are added |
| Font | `var(--kd-font-sans)` / `var(--kd-font-mono)` from the page theme block |

**shadcn gate:** not run, same reasoning as Phase 47: the root `components.json` is the generated component index, not a shadcn config, and the stack is not React/Next/Vite. Tool: none.

**Theme application:** unchanged. `atlas.html` stays a keyless page under `:root` = `themes.json.defaultTheme`. The matrix, buttons and payloads are page chrome (`--kd-*` only); only chip paint, chip ink and palette swatches carry a card theme's values as data.

---

## Surface Inventory

| Surface | Artifact | Owns |
|---------|----------|------|
| Atlas page | `atlas.html` | Matrix rows, action buttons, hidden payloads, one inline copy script |
| Atlas renderer | `scripts/lib/atlas.mjs` | New `.atlas-*` CSS, `renderMatrix`, `renderActions`, `renderPayloads`, `ATLAS_COPY_SCRIPT` |

Card order after this phase (Phase 47 order preserved, two blocks inserted, payloads appended):

`header → palette → tokens → matrix → meta → actions → payloads`

Rationale: the matrix sits next to the chip data it measures; the meta footer keeps its Phase 47 position and rule; the action row closes the card; the hidden payloads are inert siblings at the end.

---

## Contrast Mini-Matrix

One `<dl class="atlas-matrix" aria-label="Contrast">` per card, iterating `MATRIX` directly (never a local pair array), one `div` group per pair, in MATRIX order so pair N is always in the same position in every card.

```html
<dl class="atlas-matrix" aria-label="Contrast">
  <div class="atlas-pair" data-pair="text-on-background" data-fg="text" data-bg="background" data-threshold="4.5">
    <dt>Text on Background</dt>
    <dd><span class="atlas-ratio">17.00:1</span></dd>
  </div>
  …
  <div class="atlas-pair" data-pair="border-on-background" data-fg="border" data-bg="background" data-threshold="3">
    <dt>Border on Background</dt>
    <dd><span class="atlas-ratio">3.34:1</span></dd>
  </div>
</dl>
```

| Field | Derivation | Rules |
|-------|------------|-------|
| Row set / order | `MATRIX` | Exactly 8 rows, engine order. `data-pair` = `pair.id`, `data-fg` = `pair.fg`, `data-bg` = `pair.bg`, `data-threshold` = `String(pair.minRatio)`. |
| Pair label (`dt`) | `TOKEN_LABELS[pair.fg] + ' on ' + TOKEN_LABELS[pair.bg]` | Reuses the Phase 47 label map; no second label table. Both roles keep the map's capitalization - the one pinned form. Examples: `Text on Background`, `Text muted on Surface`, `Background on Accent`, `Accent alt on Background`. |
| Ratio (`dd`) | `round2(contrastRatio(tokens[pair.fg], tokens[pair.bg])).toFixed(2) + ':1'` | The theme preview's exact serialisation. Never re-implemented in the page; the engine's `contrastRatio`/`round2` only. |
| Below threshold | `round2(contrastRatio(...)) < pair.minRatio` | Same rounded comparison as `checkContrast`. When true, append `<span class="atlas-below">Below {pair.minRatio}</span>` inside the `dd` (`Below 4.5`, `Below 3`). |

Below-threshold marking is **text first**: the word `Below` plus the threshold number. The dashed badge border is a secondary shape cue. Colour is never the only carrier, and no `title` attribute carries it.

No card-theme paint on the matrix: it is page chrome, so a theme's own low-contrast tokens cannot make its ratios unreadable.

Measured evidence (default theme `imperial_ui`, all passing; the contrast gate admits only themes without findings):

| # | Pair | Ratio | Min |
|---|------|-------|-----|
| 1 | text-on-background | 17.00:1 | 4.5 |
| 2 | text-on-surface | 15.35:1 | 4.5 |
| 3 | muted-on-background | 6.64:1 | 4.5 |
| 4 | muted-on-surface | 5.99:1 | 4.5 |
| 5 | accent-on-background | 5.34:1 | 4.5 |
| 6 | label-on-accent | 5.34:1 | 4.5 |
| 7 | border-on-background | 3.34:1 | 3 |
| 8 | focus-on-background | 12.41:1 | 3 |

The `Below` marker is uncommon today because the gate rejects failing themes unless an exemption exists (`CONTRAST_EXEMPTIONS` is empty); it is the honest surface for the day an exemption is granted.

---

## Copy Affordances

### Markup

```html
<div class="atlas-actions" hidden>
  <button type="button" class="atlas-copy" data-copy="css" aria-label="Copy CSS for Cyberpunk HUD Inventory Interface" hidden>Copy CSS</button>
  <button type="button" class="atlas-copy" data-copy="tokens" aria-label="Copy tokens JSON for Cyberpunk HUD Inventory Interface" hidden>Copy tokens JSON</button>
</div>
<code class="atlas-payload" data-payload="css" hidden>:root {
  --kd-background: #040507;
  …
}</code>
<code class="atlas-payload" data-payload="tokens" hidden>{ … }</code>
```

| Element | Rules |
|---------|-------|
| Actions container | One per card, `hidden` in the generated bytes. Unhidden by the script only after at least one button in it is wired. |
| Buttons | Real `<button type="button">`, `hidden` in the generated bytes. `data-copy` is the payload kind. `aria-label` = `Copy CSS for {entry.title}` / `Copy tokens JSON for {entry.title}` — the visible text is a prefix of the accessible name (WCAG 2.5.3). |
| Payloads | One `<code hidden>` per kind, text content only, escaped with `esc()`. Read via `textContent`; never unhidden, never mutated. |
| Empty state | Unchanged: no cards means no buttons and no payloads. |

Hidden, not disabled: a `disabled` button would advertise a broken feature. The default is hidden; the guarded script is the only thing that unveils it.

### Payload shapes

**CSS payload** (`data-payload="css"`), exactly the engine's page-block form for the ten tokens:

```
:root {
  --kd-background: #040507;
  --kd-surface: #12141a;
  --kd-border: #5a6275;
  --kd-text: #e6ebf0;
  --kd-text-muted: #8b93a8;
  --kd-accent: #ff1e38;
  --kd-accent-alt: #3fe0d0;
  --kd-radius: 2px;
  --kd-font-sans: "Arial Narrow", Bahnschrift, sans-serif;
  --kd-font-mono: Consolas, "Courier New", monospace;
}
```

Serialisation: `':root {\n' + renderDeclarations(tokens) + '\n}'`. `renderDeclarations` already emits the two-space-indented lines in `TOKEN_KEYS` order. The effect slice is **excluded**: `--kdfx-*` declarations are inert without the static `EFFECTS_CSS` layer, which is a page-level unit (4 KB), not a theme unit. The copied block is the complete `--kd-*` block, self-contained and paste-ready.

**Tokens payload** (`data-payload="tokens"`), W3C DTCG shape, `JSON.stringify(tree, null, 2)` with keys inserted in this exact order:

```json
{
  "color": {
    "background": { "$value": "#040507", "$type": "color" },
    "surface": { "$value": "#12141a", "$type": "color" },
    "border": { "$value": "#5a6275", "$type": "color" },
    "text": { "$value": "#e6ebf0", "$type": "color" },
    "textMuted": { "$value": "#8b93a8", "$type": "color" },
    "accent": { "$value": "#ff1e38", "$type": "color" },
    "accentAlt": { "$value": "#3fe0d0", "$type": "color" }
  },
  "dimension": {
    "radius": { "$value": "2px", "$type": "dimension" }
  },
  "fontFamily": {
    "fontSans": { "$value": "\"Arial Narrow\", Bahnschrift, sans-serif", "$type": "fontFamily" },
    "fontMono": { "$value": "Consolas, \"Courier New\", monospace", "$type": "fontFamily" }
  }
}
```

Rules:

- Group name = first `TOKEN_KEYS` appearance of the token kind, mapped `color → color`, `length → dimension`, `font → fontFamily`; group order follows that first appearance (`color`, `dimension`, `fontFamily`).
- Leaf order inside each group is `TOKEN_KEYS` order; each leaf is `$value` then `$type` (CONTEXT's declared example order).
- `$value` is `canonicalTokenValue(token, tokens[token])` (colours lowercased, fonts full stack, radius verbatim) — the same strings the chips display.
- Values are the engine's canonical strings, per CONTEXT's declared example. The newest DTCG preview draft's structured colour/dimension value objects are deliberately out of scope: the string form is what most pipelines accept and what the engine can emit without re-parsing.
- No theme key inside the payload; the button label carries the theme.

### States

| State | Visible text | Accessible name | Duration | Trigger |
|-------|--------------|-----------------|----------|---------|
| idle | `Copy CSS` / `Copy tokens JSON` | `Copy CSS for {title}` / `Copy tokens JSON for {title}` | persistent | initial; after the copied reset |
| copied | `Copied` | `Copied` | 1400 ms, then restore both text and label | clipboard write resolved (API or fallback returned true) |
| error | `Copy failed, try again` | `Copy failed, try again` | until the next click | clipboard API rejected/absent **and** the fallback threw or returned false |

Acknowledgement is the focused button's own text and name change — **no live region, no toast**. Rationale: a live region would announce on every card and the button retains focus, so its name change is the acknowledgement; this is the declared live-region-free stance.

---

## Guarded Script Rules

1. **Placement:** exactly one classic `<script>`, the last element of `<body>`, composed with `inlineScript(...)` from `reader.mjs`. No `src`, no `type="module"`, no `defer`.
2. **Constant text:** `ATLAS_COPY_SCRIPT` is a constant ES5 body in `atlas.mjs`. It interpolates no manifest or theme data (payloads live in the DOM), so its bytes are stable and nothing needs escaping.
3. **Guard:** the whole body is an IIFE inside `try/catch`; any throw leaves every button, container and payload hidden.
4. **Verify nodes before unveiling:** collect `button.atlas-copy`; for each, walk ancestors to `.atlas-card`, accept `data-copy` only when it is exactly `css` or `tokens` (allowlist, never concatenated into a selector from arbitrary DOM text), and find the card's `[data-payload="<kind>"]`. Wire only when both exist; otherwise the button stays hidden forever (never a dead control).
5. **Unveil after wiring:** attach the listener first, mark the button `data-wired="true"`, then remove `hidden` from the button; remove `hidden` from the card's `.atlas-actions` only when a button in it wired. The script is idempotent (skips `data-wired`).
6. **Copy:** read `payload.textContent`. If `navigator.clipboard && window.isSecureContext`, `navigator.clipboard.writeText(text).then(onSuccess, fallback)`. Fallback: create a `<textarea readonly>` with the text, `position:fixed;opacity:0`, append, `select()`, `ok = document.execCommand("copy")` in `try/catch`, remove it, restore focus to the element that was active before the textarea was appended (removing the focused textarea would otherwise blur the button to `<body>`), then `ok ? onSuccess() : onError()`. No `window.prompt`, no network.
7. **States:** capture idle text and aria-label at wire time; one `setTimeout` handle per button, cleared before re-set, and one generation counter per button so a stale asynchronous copy result is dropped instead of overwriting a newer acknowledgement. Success → `Copied` + 1400 ms restore. Failure → `Copy failed, try again`, no timer.
8. **Forbidden:** `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval`, `new Function`, `fetch`, `XMLHttpRequest`, `localStorage`, `sessionStorage`, history or location writes. The only DOM mutation is the temporary textarea (removed in the same call), the `hidden` removals and the button text/label/`data-wired`.
9. **ES5 body only** (`var`, `function`), matching the repo's other inline scripts.

Reference script (the contract):

```js
(function () {
  try {
    var buttons = document.querySelectorAll("button.atlas-copy");
    if (!buttons.length) return;
    function findCard(node) {
      while (node && node.nodeType === 1) {
        if (node.classList && node.classList.contains("atlas-card")) return node;
        node = node.parentNode;
      }
      return null;
    }
    function fallbackCopy(text) {
      var area = document.createElement("textarea");
      var ok = false;
      var active = document.activeElement;
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(area);
      if (active && active.focus) {
        try { active.focus(); } catch (e) {}
      }
      return ok;
    }
    function copyText(text, onDone) {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(
          function () { onDone(true); },
          function () { onDone(fallbackCopy(text)); }
        );
      } else {
        onDone(fallbackCopy(text));
      }
    }
    Array.prototype.forEach.call(buttons, function (button) {
      if (button.getAttribute("data-wired")) return;
      var card = findCard(button);
      var kind = button.getAttribute("data-copy");
      if (!card || (kind !== "css" && kind !== "tokens")) return;
      var payload = card.querySelector('[data-payload="' + kind + '"]');
      if (!payload) return;
      var idleText = button.textContent;
      var idleLabel = button.getAttribute("aria-label");
      var timer = null;
      var generation = 0;
      button.addEventListener("click", function () {
        clearTimeout(timer);
        var mine = ++generation;
        copyText(payload.textContent, function (ok) {
          if (mine !== generation) return;
          button.textContent = ok ? "Copied" : "Copy failed, try again";
          button.setAttribute("aria-label", button.textContent);
          if (ok) {
            timer = setTimeout(function () {
              button.textContent = idleText;
              if (idleLabel !== null) button.setAttribute("aria-label", idleLabel);
            }, 1400);
          }
        });
      });
      button.setAttribute("data-wired", "true");
      button.hidden = false;
      if (button.parentNode && button.parentNode.classList && button.parentNode.classList.contains("atlas-actions")) {
        button.parentNode.hidden = false;
      }
    });
  } catch (e) {}
})();
```

---

## No-JS Stance

- The artifact ships the one copy script, but every copy-related element is `hidden` in the generated bytes: with JavaScript off or the script removed, no button, no action row and no payload is visible.
- The matrix is **server-rendered**, not script output: every pair, ratio and `Below` marker is present with JS off, identical to JS on.
- No `<noscript>` element: the copy affordance is an enhancement, not a required task, so there is nothing to announce.
- Hidden, not inert-but-focusable: the `hidden` attribute removes the buttons from tab order and the accessibility tree.
- No history writes, no storage, no fetch. The page remains complete and readable: 38 cards × (10 chips + 8 matrix rows + metadata).

---

## Typography (additions)

No new size and no new weight — the Phase 47 invariant stands (exactly 12/14/16/32, weights 400/600):

| Role | Size | Weight | Line Height |
|------|------|--------|-------------|
| Matrix pair label, ratio, below marker | 12px | 400 | 1.5 |
| Copy button label | 14px | 400 | 1.5 |

Mono stays reserved for machine strings: the ratio, the marker's threshold number and the payload text (hidden) are mono; the pair label and the button label are sans.

---

## Spacing (additions)

All on the declared 4px scale:

| Token | Value | New usage |
|-------|-------|-----------|
| xs | 4px | Matrix row gap; `dd` internal gap |
| sm | 8px | Matrix top margin and top padding; actions top margin; actions gap; button block padding |
| — | 44px | Minimum block size of every copy button (repo touch-target precedent, same as the back link) |

Exceptions: the below badge keeps the badge optical padding `1px 6px` (the Phase 47 micro-metric exception, reused). No other exceptions; no arbitrary `[..px]` value.

---

## Color (amendment)

No new colour outside `--kd-*` chrome. The matrix, buttons, markers and payloads are page chrome; they never paint a card theme's tokens.

| Element | Tokens |
|---------|--------|
| Matrix pair label | `--kd-text-muted` |
| Matrix ratio | `--kd-text` (mono) |
| Below marker | `--kd-accent` text + dashed `--kd-accent` border on a `--kd-background` fill |
| Copy button | `--kd-background` fill, `--kd-border` outline, `--kd-text` label; hover `color-mix(in srgb, var(--kd-surface) 80%, var(--kd-text))`; focus `--kd-accent-alt` |

**Accent reserved list (amended):** the back link, the footer links, links inside the empty state, the `:target` card border, and the below-threshold marker (text + dashed border). Nothing else. Copy buttons are utility controls, not primary CTAs, so they stay on `--kd-border`/`--kd-text`; seventy-six accent-outlined buttons would flood the page.

The below marker fills with `--kd-background` so its accent text sits on a gated pair (`accent-on-background` ≥ 4.5). Accent on `--kd-surface` is not in `MATRIX` and is therefore never relied on.

**Accent-alt reserved for focus rings only** (unchanged).

---

## Accessibility

**Semantics**

- The matrix is a `<dl aria-label="Contrast">` of `div` groups (`dt` pair label, `dd` ratio + marker), mirroring the token list. No heading level is added inside the card.
- Buttons are real buttons with per-theme accessible names; the visible label is contained in the accessible name.
- Payloads are `hidden` `<code>` elements: excluded from the accessibility tree and the tab order by design.
- Colour is never the only carrier: the below state is the word `Below` + threshold, with a dashed border as a secondary cue; ratios are always text.

**Focus & keyboard**

- `:focus-visible { outline: 2px solid var(--kd-accent-alt); outline-offset: 4px }` on the buttons (existing token rule).
- Tab order is DOM order: per card `Copy CSS`, `Copy tokens JSON` after the links in that card's content; hidden buttons are not reachable.

**Live regions:** none. The acknowledgement is the focused button's own text/name change (declared stance above).

**`title` attributes:** not used for any essential information (Phase 47 review advisory carried forward).

**Motion:** none. No transitions on the buttons or the marker; the state change is instant text.

---

## Responsive Behaviour (320px amendments)

Content width 288px, card inner 256px:

- `.atlas-pair` wraps: `dt` may take a full line, `dd` drops to the next and stays right-aligned via `margin-left:auto`. `min-width:0` on the pair, `dt` and `dd`; no horizontal scroll.
- The ratio and the below marker are `flex:none`; the marker is `white-space:nowrap` (`Below 4.5` never breaks).
- The action row wraps (`flex-wrap:wrap`); each button keeps `min-height:44px`.
- The payloads are always hidden, so long JSON/font strings can never overflow.
- The Phase 47 rules (one-column grid ≤640px, 16px page padding, two-column chips) are unchanged.

---

## Reference Stylesheet (additions)

Append to `ATLAS_CSS` after the existing rules. The executor may reorganise but may not change a value, add a size/weight, or introduce a token outside `--kd-*`.

```css
.atlas-matrix{display:grid;gap:4px;margin:8px 0 0;padding:8px 0 0;border-top:1px solid var(--kd-border);font-size:12px;line-height:1.5}
.atlas-pair{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 8px;min-width:0}
.atlas-pair dt{min-width:0;color:var(--kd-text-muted);overflow-wrap:anywhere}
.atlas-pair dd{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px;margin:0 0 0 auto;min-width:0;font-family:var(--kd-font-mono)}
.atlas-below{flex:none;padding:1px 6px;border:1px dashed var(--kd-accent);border-radius:calc(var(--kd-radius) / 2);background:var(--kd-background);color:var(--kd-accent);font-family:var(--kd-font-mono);font-size:12px;line-height:1.5;white-space:nowrap}
.atlas-actions{flex-wrap:wrap;gap:8px;margin:8px 0 0}
.atlas-actions:not([hidden]){display:flex}
.atlas-copy{align-items:center;min-height:44px;padding:8px 16px;border:1px solid var(--kd-border);border-radius:calc(var(--kd-radius) / 2);background:var(--kd-background);color:var(--kd-text);font-family:var(--kd-font-sans);font-size:14px;line-height:1.5;cursor:pointer}
.atlas-copy:not([hidden]){display:inline-flex}
.atlas-copy:hover{background:color-mix(in srgb,var(--kd-surface) 80%,var(--kd-text))}
.atlas-copy:focus-visible{outline:2px solid var(--kd-accent-alt);outline-offset:4px}
```

Rule: `display` is declared only on the `:not([hidden])` state, exactly like the preview's `.theme-control` pattern — never on the hidden state, so the `hidden` attribute can never be defeated by an author rule.

---

## Derived Values (deterministic, never hand-maintained)

```
pair row      = MATRIX order
pair label    = TOKEN_LABELS[pair.fg] + ' on ' + TOKEN_LABELS[pair.bg]
ratio         = round2(contrastRatio(tokens[pair.fg], tokens[pair.bg])).toFixed(2) + ':1'
below         = round2(contrastRatio(...)) < pair.minRatio
css payload   = ':root {\n' + renderDeclarations(tokens) + '\n}'
dtcg group    = { color, length: 'dimension', font: 'fontFamily' }[TOKEN_SPEC[token].kind]
dtcg leaf     = { '$value': canonicalTokenValue(token, tokens[token]), '$type': <group> }
tokens payload= JSON.stringify(tree, null, 2)
```

No `Date`, no locale compare, no random, LF output only. Same inputs → same bytes.

---

## Contract Tests

Phase 48 tests (Phase 49 extends them):

1. **Matrix parity** — for every card and pair, the rendered ratio text equals the engine's `round2(contrastRatio(...)).toFixed(2) + ':1'` computed from the same tokens (never pasted).
2. **Order and count** — exactly 8 `.atlas-pair` rows per card; `data-pair` values equal `MATRIX` ids in order.
3. **Below rule** — `.atlas-below` present iff the rounded ratio is below `pair.minRatio`, with text `Below {minRatio}`.
4. **DTCG shape** — payload parses as JSON; groups exactly `color`/`dimension`/`fontFamily`; leaf `$value` equals `canonicalTokenValue`, `$type` matches the kind; leaf order is `TOKEN_KEYS` order.
5. **CSS payload** — equals `':root {\n' + renderDeclarations(tokens) + '\n}'`.
6. **Hidden by default** — every `.atlas-copy`, `.atlas-actions` and `.atlas-payload` in the artifact carries `hidden`; the generated bytes never contain an unveiled copy control.
7. **Script hygiene** — exactly one `<script>`; its text contains none of `innerHTML|document.write|eval(|fetch(|localStorage|history\.`.
8. **Determinism** — two renders are byte-identical (the Phase 47 test extended to the new blocks).
9. **No-JS completeness** — with the script element removed, every card still contains its 10 chips, 8 matrix rows with ratios, both payloads and its metadata.

Count pins move deliberately; the byte baseline stays expected-red until Phase 50.

---

## Copywriting (additions)

| Element | Copy |
|---------|------|
| Matrix aria-label | `Contrast` |
| Pair label | `{Fg role} on {Bg role}` (derived from `TOKEN_LABELS`) |
| Ratio | `{2dp}:1` |
| Below marker | `Below {minRatio}` (`Below 4.5`, `Below 3`) |
| Button (CSS) | `Copy CSS` · accessible `Copy CSS for {title}` |
| Button (tokens) | `Copy tokens JSON` · accessible `Copy tokens JSON for {title}` |
| Copied acknowledgement | `Copied` |
| Error acknowledgement | `Copy failed, try again` |
| Intro sentence (appended after the Phase 47 chips intro) | `Contrast rows show the engine's measured ratio for each token pair; a pair below its WCAG minimum carries a Below badge.` |

House rules hold: no exclamation marks, no marketing verbs, no emoji, no invented claims. The count line is unchanged.

---

## Advisories Carried From `47-UI-REVIEW.md`

| Advisory | Status in Phase 48 |
|----------|--------------------|
| Palette hexes unreachable without hover | Out of scope — not an ATLAS-03/05 requirement; stays on the Phase 47 surface for a later phase. |
| Chip label/value ink can fall below 4.5:1 | Out of scope for the ratio matrix, which measures only `MATRIX` pairs (not chip-label inks). Recorded here so the checker sees it was considered. |
| Empty-state count line drift | Count line unchanged in this phase. |

---

## Registry Safety

| Registry | Blocks Used | Safety Gate |
|----------|-------------|-------------|
| shadcn official | none — shadcn is not initialised | not applicable |
| third-party | none | not applicable |

No registry component enters this phase; every element is hand-written HTML/CSS/JS from existing repo conventions.

---

## Implementation Notes for the Executor

1. **One renderer.** Extend `scripts/lib/atlas.mjs`; keep every new `.atlas-*` rule in `ATLAS_CSS`.
2. **Engine only.** Import `MATRIX`, `contrastRatio`, `round2`, `renderDeclarations`, `canonicalTokenValue`, `TOKEN_SPEC`, `TOKEN_KEYS` from `themes.mjs`. Iterate `MATRIX` and `TOKEN_KEYS`; never `Object.keys` of authored data for order.
3. **One serialisation point.** Payloads are built from `entry.tokens` and embedded once, hidden, per card; the script copies `textContent` verbatim and never rebuilds them.
4. **Escape everything.** `esc()` every payload string inside the hidden `<code>` elements and every attribute value.
5. **Script last.** `inlineScript(ATLAS_COPY_SCRIPT)` after the grid, inside `<body>`.
6. **Byte stability.** Fixed orders everywhere; `JSON.stringify` with explicit insertion order; LF only.
7. **Registration.** `atlas.html` is already registered; only its bytes change. Update every count pin deliberately.
8. **Page weight.** The hidden payloads add roughly 60 KB of text across 38 cards; acceptable for a static page and worth noting in the plan.

---

## Checker Sign-Off

- [ ] Dimension 1 Copywriting: PASS
- [ ] Dimension 2 Visuals: PASS
- [ ] Dimension 3 Color: PASS
- [ ] Dimension 4 Typography: PASS
- [ ] Dimension 5 Spacing: PASS
- [ ] Dimension 6 Registry Safety: PASS

**Approval:** pending
