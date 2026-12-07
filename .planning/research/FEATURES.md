# Feature Research

**Domain:** Design-token theme engine + live theme-preview page for a zero-dependency static catalogue (GitHub Pages)
**Researched:** 2026-12-07
**Confidence:** MEDIUM overall — repo-grounded claims are HIGH (inspected `mockups.json`, the artifact registry, the catalogue renderer and the v1.3 router conventions); external UX claims are MEDIUM (multi-source websearch synthesis, not user-tested against this repo). Competitor specifics are LOW unless re-verified.

**Complexity key:** LOW = static markup/CSS or a few pure lines · MEDIUM = edge cases, cross-file wiring, or 21-theme authoring judgement · HIGH = cross-cutting or scope risk.

## Milestone Focus

This document covers only the **new** surface of v1.4 Theme Engine: authored 10-token theme definitions, a pure theme engine (validation, CSS custom-property rendering, theme list), a generated `theme-preview.html` UI-kit showcase, and the native-select + `#theme/<key>` switcher. The existing catalogue, variants pages, component index, reader drawer and authoring CLI are treated as fixed infrastructure and are not re-researched.

The product question is narrower than a general design system: *can a visitor (human or AI) see what each catalogue theme actually feels like, switch between them instantly, and share exactly what they saw?* Everything below is judged against that.

---

## Feature Landscape

### Table Stakes (Users Expect These)

"Users" here are three at once: the author comparing themes, a visitor browsing, and an AI reading the repo as a design-system reference.

#### A. Switcher & routing

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Native `<select>` listing all 21 live themes, manifest order, display names, seed excluded | Milestone pins a native select; it buys type-ahead, keyboard support, and the OS picker on mobile for free | LOW | Visible `<label>`; default = first live entry so the first option and the cold-load state agree |
| One static CSS block per theme, keyed on `[data-theme="<key>"]` at `:root`; kit CSS reads only `var(--token)` | Switching must be one attribute write with no network and no style injection | LOW | Generated once into the page; never swap `<style>` elements at runtime |
| Cold load of `#theme/<key>` applies before first paint | A deep link that flashes another theme reads as broken | LOW (critical) | Tiny inline script in `<head>` after the theme CSS and before `<body>`; validate, set `documentElement.dataset.theme`, fall back to default |
| `#theme/<key>` is the single source of truth: push on committed change, replace to seed, `popstate` only | Shareable, Back-coherent, and no hidden state (no localStorage by milestone) | MEDIUM | Same discipline as v1.3: one `route()` reconciler, seed the initial entry, never listen to `hashchange` and `popstate` together, dedupe same-key writes |
| Unknown or malformed key → default theme, default selected, URL normalised with `replaceState`, no crash | Shared links rot; safe fallback is an explicit milestone target | LOW | Guarded `decodeURIComponent`; case-sensitive keys; no console noise |
| Back/Forward replays the theme history and the select follows | "Back-coherent" is explicit in the milestone | LOW | Verified as a matrix (cold load, switch, back, forward, unknown key), like v1.3's D-11 UAT matrix |
| Switching preserves page state: no reload, no scroll jump, no focus loss, typed form values survive | This is what separates a live preview from navigating to another page | LOW | Only an attribute changes; never re-render the kit, never write `innerHTML` on switch |
| Current-theme identity line: display name, density/tags/palette from the manifest, link to the mockup folder | The preview is representative, not the mockup; the repo's core value is the route back to the real thing | LOW | The only copy that changes with the theme; everything else stays constant |
| JS-off: full kit in the default theme, select hidden/disabled with a `<noscript>` note, every link works | Project constraint (graceful degradation) and the page must work from `file://` | LOW | Default block on `:root` as well as `[data-theme=...]`; no dead control without JS |
| Switcher reachable at any scroll position (sticky toolbar) and labelled | A long kit page that forces a scroll to the top to switch feels broken | LOW | Sticky toolbar; `document.title` may follow the theme as polish |

#### B. Preview page & UI kit

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| All ten milestone sections, each with a heading and a one-line purpose: type scale, buttons, form controls, cards, badges/tags, data table, header/nav, alert, empty state, prompt block | This *is* the milestone's preview deliverable | MEDIUM | Breadth, not depth: each section is simple, but ten of them plus states is the bulk of the markup. See the component inventory below |
| States, not just defaults: hover, active, `:focus-visible`, disabled, invalid; focus ring derived from accent | A preview that only shows resting states is not representative | MEDIUM | Focus visibility must never be removed; disabled controls must look and be disabled |
| Token strip showing all 10 tokens and their values (color chips, radius sample, font stacks) | It is a *design-token* showcase; without it the page is only a themed demo and the user cannot see what changed | LOW | Group color / radius / fonts; values in mono; a "copy CSS" action is a differentiator |
| Identical DOM for every theme; switching changes only `data-theme` | Otherwise the comparison is not honest — you are comparing layouts, not themes | LOW | Enforce with a test that the generated kit markup is theme-independent |
| Responsive 360 px → desktop: controls stack, the table scrolls inside its own container, no page-level horizontal scroll | Project serves mobile visitors | MEDIUM | Table overflow is the only tricky part; everything else is wrapping grids |
| Accessible semantics: landmarks, one `h1`, ordered headings, `label`/`for` on every control, table caption/`thead`/`th scope`, labelled select, status not conveyed by color alone | The repo is a reference artefact; sloppy semantics would be copied | MEDIUM | Also good for AI parsing, which is part of the repo's purpose |
| Contrast-legible tokens in every theme | An illegible theme is a broken theme, no matter how faithful | MEDIUM | Text/background ≥ 4.5:1 (normal text), muted on surface ≥ 3:1, accent as link on background and as button background with readable label |
| Every visible control behaves or is explicitly disabled | Dead buttons and fake inputs make a preview dishonest | LOW | Real inputs (typing, checking, selecting) with no submit action; a disabled "Save" is honest, a styled `<div>` is not |
| Constant sample copy across themes, project-flavoured, with representative short and long strings | Changing text per theme would change layout and confound the comparison; lorem ipsum wastes the teaching value | LOW | One fictional product's dashboard/settings/table/empty/alert/prompt copy; long labels and cells stress wrapping |

#### C. Theme engine & generation

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Fixed 10-token schema; missing or extra keys rejected | Explicit milestone target; keeps every theme comparable | LOW | Error message names theme key + offending token |
| Coverage: exactly the 21 live themes, no seed, no unknown or duplicate keys, display names from the manifest, manifest order | The set is known today, so coverage is an equality, not a minimum | LOW | Reuse manifest loading; seed is excluded by the same `status !== 'seed'` rule as the catalogue |
| Value validation: hex colors, CSS length radius, non-empty font stacks with a generic fallback | A token that is not usable CSS breaks the whole page | LOW | Generic fallback (`sans-serif`, `monospace`) is what keeps offline rendering legible |
| Pure engine module: validate / render CSS block / theme list, no `fs`, unit-tested with `node:test` | Explicit milestone target: the engine is a pure module consumed by the preview | LOW | Pure functions in `scripts/lib/`; the CLI does the I/O |
| Deterministic output (manifest order, LF, stable formatting, no timestamps), covered by `generate --check` | The repo's drift gate is byte comparison; nondeterminism would defeat it | LOW | `theme-preview.html` joins the artifact map and `ROOT_GENERATED_NAMES` |
| Root hero nav link to `theme-preview.html` | Explicit milestone target; the page must be discoverable | LOW | Requires regenerating `index.html`; the reader's baked README set is unaffected by a plain href |
| Font loading strategy that keeps switching instant | `fontSans`/`fontMono` are the only tokens that can trigger network I/O; an unloaded family causes a visible swap or invisible text | MEDIUM | Either preload the union of families once (single Google Fonts request) or constrain tokens to loaded/system families; decide **before** authoring 21 themes |
| Kit CSS contains no theme-visible literals: every color, radius and font comes from a token | This is what makes the theme switcher actually switch the whole page | MEDIUM | Enforce with a grep/test over the kit CSS; allow only `transparent`, `currentColor`, and deliberately derived values |

### Differentiators (Competitive Advantage)

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Contrast audit badges per theme (WCAG ratios for text/bg, muted/surface, accent pairs), computed at generation time | Turns "honest" into visible evidence and catches bad authored tokens before they ship | MEDIUM | Pure Node function + ~20 lines of math; bake results as text badges. No runtime cost |
| Copy the current theme's CSS custom-property block, and copy the deep link | Reuse is the entire point of design tokens | LOW | Clipboard API with a fallback; never required for the page to work |
| Prev/next theme buttons beside the select | The mobile select is a full-screen picker; stepping through 21 themes is slow | LOW | Useful for keyboard users too; keeps the select as the canonical control |
| Theme contact sheet: all 21 themes as mini cards (4 chips + radius sample + font initial) linking to `#theme/<key>` | Makes "are these themes distinguishable?" visible at a glance and gives one-click browsing | LOW | Static generated markup; also the author's QA surface for near-duplicate themes |
| Token table with role description, resolved font stacks, and a `<details>` CSS source view | The repo is a teaching artefact; showing the values and the exact CSS is the lesson | LOW | No syntax highlighting needed |
| Font specimen per token (alphabet, numerals, stack shown) | Typography is half of a theme's identity and the hardest part to judge from body text alone | LOW | Show the resolved stack so fallback behaviour is honest |
| `data-component` attributes on every kit section | Matches the house AI-reference convention; an AI can isolate "the card" from the preview | LOW | Cheap and on-brand; no visual effect |
| Density `optgroup`s in the select (consumer / enterprise) | 21 options is where grouping starts to help | LOW | Only if it does not complicate the router |
| `document.title` / favicon follows the current theme | Makes a shared tab identifiable | LOW | Polish, not essential |
| Section deep links (`#theme/<key>` plus per-section anchors) | Lets a user send "look at this table in this theme" | MEDIUM | Needs a grammar extension; do not let it break the theme-only route |

### Anti-Features (Commonly Requested, Often Problematic)

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| localStorage/session persistence of the chosen theme | "It should remember me" | Explicitly excluded by the milestone; adds hidden state that makes "what you see" differ from "what the URL says"; breaks screenshot/teaching parity | URL hash only; the link *is* the memory |
| Custom dropdown/listbox with theme swatches | Looks nicer than a native select | Milestone pins a native `<select>`; custom listboxes are a focus-trap/ARIA minefield for zero visual gain here | Native select + the contact sheet for visual browsing |
| Animated theme transitions (global `transition: background-color .3s`) | "Smooth" switching | A dark→light switch washes through low-contrast mud, feels laggy, and is a motion-sensitivity issue; it also masks whether the switch is instant | Instant change; if anything, a ≤150 ms opacity crossfade under `prefers-reduced-motion: no-preference`, or nothing |
| Fetching per-theme CSS, fonts, or mockup iframes on switch | "Live preview of the real mockup" | Any network request makes switching non-instant and can fail offline; an iframe of the mockup is not the token system anyway | Static CSS blocks; preloaded font union or fallback stacks |
| Runtime `<style>` injection or stylesheet swapping | Feels dynamic | Causes a flash and ordering bugs; defeats `generate --check` determinism | One generated stylesheet's worth of CSS inline in the page, keyed by attribute |
| Adding tokens beyond the fixed 10 (spacing, shadow, semantic colors, motion) | "A real design system needs more" | The milestone fixes the schema; extra tokens multiply authoring across 21 themes and blur what the theme engine is | Derive with `color-mix()` from accent, reuse accent/accentAlt roles, keep spacing/shape constants |
| Cloning each mockup's exact layout inside the preview | "It should look exactly like the theme" | 21 bespoke layouts is 21× the work and makes theme comparison meaningless because the layout changes too | One identical representative kit; link out to the real mockup |
| Screenshot/image-based previews | Trivial to generate | Not live, not text-selectable, not themeable, and stale the moment a mockup changes | Live DOM with the token system |
| Fake controls (styled `<div>` buttons, dead dismiss buttons, decorative inputs) | Faster to build | Teaches the wrong thing and breaks keyboard/screen-reader users; the repo is copied from | Real semantic controls; disable explicitly when there is no action |
| `prefers-color-scheme` as the default when there is no hash | "Respect the user's OS" | Makes the page nondeterministic across visitors and machines, contradicts "a defined default", and breaks screenshots/teaching | Deterministic default (first theme); the user picks anything else from the select |
| Random theme or auto-cycling carousel | "Fun demo" | Hides the select state, is motion-sensitive, and no two visitors see the same thing | Deterministic default + contact sheet |
| A separate dark/light toggle on top of the theme select | Familiar control | Two mechanisms fight over the same tokens; themes already span light and dark | One theme selector |
| Mixing hash, query and path state (`?theme=`, `/theme/x`, `#theme/x`) | "Flexible" | Multiple sources of truth desync and need more router branches; Pages has no rewrites for path routes | One grammar: `#theme/<key>` |
| Tailwind CDN on the preview page | The mockups use it | ~400 KB network dependency on the one page that should render offline and instantly; the preview is hand-written CSS anyway | Plain CSS driven by custom properties |
| Retrofitting the theme switcher onto the catalogue/other pages in this milestone | "Why not everywhere?" | Multiplies the blast radius and re-opens frozen pages; the milestone scope is the preview page only | Later milestone at most |
| Live token editor / theme builder | "Let me tweak it" | Turns a showcase into an app with state, validation and export; enormous scope creep for v1.4 | Copy the CSS block and edit elsewhere; revisit as a future milestone |
| Theme-specific copy in the kit | "It would be cool if the prompt block showed the current theme's prompt" | Text changes on switch → layout changes → the comparison is no longer controlled | Constant sample copy; the identity line is the only thing that updates |

---

## Behaviour Contract: "Instant and Honest" vs Broken

What a theme switcher must do to feel real. This is the acceptance language for the preview's UAT.

| Signal | Instant & honest | Broken |
|--------|------------------|--------|
| Cold load with `#theme/<key>` | Correct theme at first paint | Flash of the default theme, then a jump |
| Select ↔ page ↔ URL | All three always agree | Select says A, page shows B (usually after Back or an unknown key) |
| Back/Forward | One press per switch, exactly replaying history | Duplicate entries (two presses per switch) or a no-op |
| Network | Zero requests on switch | Font/iframe/CSS fetch, visible swap or blank text |
| Paint | One frame, no transition | 300 ms color wash through mid-grey mud |
| Layout | Stable, except minor text reflow from the typeface itself | Page scrolls to top, buttons resize, the kit jumps |
| Scope | Every themed element changes | Half-themed leftovers (body changes, table stays grey) |
| Legibility | Every one of the 21 themes is readable | White on yellow, muted text invisible on cards |
| Controls | Real states and real behaviour | Dead buttons, decorative inputs |
| Persistence | Nothing beyond the URL | A surprise from localStorage that contradicts the link |
| Unknown key | Default theme, normalised URL | Blank page or an exception |
| Distinctness | 21 visibly different themes | Several themes that are the same palette with a different accent |

Mechanics behind "instant": flipping an attribute on `<html>` invalidates style only for nodes that reference the changed custom properties. The kit is a few hundred nodes, so it is one style recalculation and one paint — comfortably under a frame. It stays instant only if there is **no transition** on the themed properties, **no network** (fonts included), and **no DOM re-render**. Those are the three rules.

Mechanics behind "honest": no hidden override (no `prefers-color-scheme` block that can win over `data-theme`), no fake theme entries, no dead controls, and URL = select = visible page at every moment.

---

## Component Section Inventory

The milestone's ten sections are the table stakes. This table says what each must contain and what is deliberately deferred.

| Section | v1.4 | Must include | Complexity |
|---------|------|--------------|------------|
| Type scale | Required | Display, h1–h4, body, small/caption, overline; both `fontSans` and `fontMono`; inline link, inline code; long-word/overflow sample | LOW |
| Buttons | Required | Primary / secondary / ghost, small/medium/large, icon+label, disabled, hover/active/`:focus-visible` | LOW |
| Form controls | Required | Text input, textarea, select, checkbox, radio, toggle; label, help text, error state, disabled; real inputs, no submit | MEDIUM |
| Cards | Required | Header/body/footer card + one stat card; uses surface/border/radius | LOW |
| Badges/tags | Required | Status badge, count badge, removable tag, `kbd` keycap | LOW |
| Data table | Required | Caption, header, 5+ rows, numeric right-align, status badge cell, row hover, footer/pagination, horizontal scroll container | MEDIUM |
| Header/nav | Required | Brand mark, 5 links with active state, CTA button, wrapping at 360 px | LOW |
| Alert | Required | Icon, title, body, action; one honest severity (the 10 tokens have no semantic color set) | LOW |
| Empty state | Required | Glyph/illustration, title, body, primary action | LOW |
| Prompt block | Required | Monospace prompt text using the house prompt language, prompt-box chrome; constant copy | LOW |
| Token strip | Recommended table stake | All 10 tokens with values, grouped; radius and font specimens visible | LOW |
| Tabs | Defer | Nav pattern not needed by the kit | LOW |
| Progress / skeleton | Defer | No token role beyond accent; adds noise | LOW |
| Tooltip | Defer | Positioning + JS for little value | MEDIUM |
| Modal | Defer | Overlay/focus trap; the reader already owns that problem | HIGH |
| Toast | Defer | Live region, timing, dismissal | MEDIUM |

---

## Token-Set Scope: Distinguishable vs Cosmetic

The schema is fixed at 10 tokens: six colors, one radius, two fonts. What that can express is a theme's **system identity** — palette, geometry, typography. What it cannot express: spacing, elevation/shadow, texture, glow, scanlines, imagery, motion. The preview therefore shows the theme's token-level likeness, not a clone; the page should say so.

| Token | Must visibly drive | Cosmetic failure | Where to source it from a mockup |
|-------|--------------------|------------------|----------------------------------|
| `background` | Page canvas | Only `<body>`, sections hard-coded | Dominant page background |
| `surface` | Cards, table, inputs, panels | Same as background (cards vanish) | Panel/inset background |
| `border` | Card edges, dividers, input borders | Invisible or same as surface | Line/hairline color |
| `text` | Body and headings | Hard-coded black left behind | Primary ink color |
| `textMuted` | Captions, meta, placeholders, table secondary cells | Unused, or only on background and illegible on surface | Secondary ink |
| `accent` | Primary button, active nav, links | Swapped with `accentAlt` or unused | Signature color 1 |
| `accentAlt` | Secondary action, selected badge, second accent | Near-identical to accent | Signature color 2 |
| `radius` | Cards, buttons, inputs, badges (via `calc`) | Only one component uses it | The mockup's geometry (0 for brutalist/CAD, ~2 for HUD, ~12+ for consumer) |
| `fontSans` | All sans text: body, headings, controls | Only headings, body falls back | The mockup's characteristic sans stack |
| `fontMono` | Code, prompt block, `kbd`, table numerics | Unused | Its mono/data stack |

**Rules that separate a real theme from a cosmetic one:**

1. **Derive, don't generate.** Each theme's values come from that mockup's own palette, README design language, and HTML type stack — not one base palette with a rotated hue. If a value cannot be traced to the mockup, it is decoration.
2. **Structural tokens carry identity.** Two themes that differ only in `accent` are the same theme with a different highlight. Background/surface/text/radius/font differences are what make the switch feel like a different world.
3. **Light stays light.** The corpus spans light and dark themes; do not normalise everything to dark. Background luminance is the strongest instant signal.
4. **Contrast pairings are a hard floor:** text/background, textMuted/**surface** (muted appears inside cards and tables), accent/background (links), and button-label/accent.
5. **Surface ≠ background, border visible on surface.** Otherwise some themes lose their card boundaries entirely.
6. **Radius must have real spread.** 0, 2, 6, 12 px read as different design languages; 21 themes all at 8 px would waste the token.
7. **Fonts must resolve honestly.** No invisible text while loading, and the fallback stack must remain legible and recognisable offline.
8. **Exact duplicates are rejected by validation; near-duplicates are caught visually.** A numeric "sameness" threshold would be arbitrary; the contact sheet is the honest review surface.
9. **Stay at ten.** Derive extra shades with `color-mix(in srgb, var(--accent) …)`; never smuggle in a per-theme hard-coded shadow or spacing value.
10. **Accept the representational limit.** Tokens cannot show texture or imagery; link to the real mockup for that.

---

## Feature Dependencies

```
mockups.json (21 live themes: order, display names, palette, density, tags)
    └──requires──> theme token definitions (21 × 10 authored values)
                       ├──requires──> engine validation (schema, coverage, values, duplicates)
                       ├──requires──> renderThemeCss() ──> theme-preview.html
                       │                                   ├──requires──> native select + #theme/<key> router
                       │                                   ├──requires──> no-JS default render (:root block)
                       │                                   └──enhanced by──> identity line / contact sheet
                       └──enhanced by──> contrast audit (optional badges)

artifact map (scripts/lib/artifacts.mjs)
    └──requires──> theme-preview.html added to expectedArtifacts + ROOT_GENERATED_NAMES
                       └──requires──> generate --check byte gate

renderCatalogue (scripts/lib/render.mjs)
    └──requires──> hero "Theme preview" link ──> index.html regenerated

v1.3 router conventions (parseHash-style union, seed entry, popstate only)
    └──requires──> theme hash route behaviour

font loading strategy
    └──requires──> fontSans/fontMono tokens are instant + offline-legible
```

### Dependency Notes

- **Theme definitions require the manifest** for the theme set, order, display names and metadata. Coverage is an equality over live entries (seed excluded), matching the catalogue's own rule.
- **The preview page must join the artifact map** or `generate --check` will not protect it. That means one entry in `expectedArtifacts`, one name in `ROOT_GENERATED_NAMES`, and the existing orphan scan covers it.
- **The hero link forces a regeneration of `index.html`.** This is a plain anchor; it does not change the reader's baked README set.
- **The router must follow v1.3 conventions**, not a new dialect: seed the initial entry, push once per switch, `popstate` only, unknown keys fail safely. The page can have its own tiny script, but the behaviour matrix should look like the reader's.
- **The font strategy is a prerequisite for authoring**, not a follow-up. Decide preload-union vs loaded-family mapping before writing 210 values, or they will be rewritten.
- **Contrast badges depend on authored tokens**, never the reverse. Ship the kit first; badges are cheap later.
- **The preview adds no iframes**, so it is independent of the viewer's complexity and of the mockups' CDN risk.

---

## MVP Definition

### Launch With (v1.4)

The milestone's four target features plus the table stakes that make them honest:

- [ ] Fixed 10-token schema, validated (missing/extra/values/coverage/duplicates) with theme+token error messages
- [ ] 21 authored theme definitions, each traced to its mockup, spanning light and dark, with real radius and font spread
- [ ] Pure engine module: validate, render CSS custom-property block, theme list; unit-tested
- [ ] Generated `theme-preview.html` with the ten sections, states, token strip, constant project-flavoured copy, responsive layout, accessible semantics
- [ ] Native select + `#theme/<key>` hash: default defined, unknown key safe, cold-load pre-paint, Back-coherent, no localStorage
- [ ] Identical DOM across themes; no themed literals in the kit CSS
- [ ] Font strategy decided and implemented so switching is instant and offline is legible
- [ ] JS-off default render; every link works
- [ ] Hero link on the root page; `theme-preview.html` covered by `generate --check`

### Add After Validation (v1.4.x)

- [ ] Contrast audit badges per theme — trigger: the first bad authored pairing is found by eye
- [ ] Copy CSS block / copy deep link — trigger: someone asks for the values
- [ ] Prev/next theme buttons — trigger: mobile picker friction
- [ ] Theme contact sheet — trigger: near-duplicate themes suspected
- [ ] Font specimen + CSS source view — trigger: the teaching use case is exercised
- [ ] `data-component` hooks, density `optgroup`s, title follows theme

### Future Consideration (v2+)

- [ ] Side-by-side / pinned theme compare — needs theme scoping beyond `:root` and twice the kit
- [ ] Live token editor with export — a different product (a theme builder)
- [ ] Apply the theme engine to other catalogue pages
- [ ] Export theme as JSON/CSS file; URL-synced section anchors
- [ ] Self-hosted fonts (aligns with the existing CATL-14 offline goal)

---

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| 10-token schema + validation | HIGH | LOW | P1 |
| 21 authored theme definitions | HIGH | HIGH (effort, not risk) | P1 |
| Pure engine module | HIGH | LOW | P1 |
| Generated preview kit (10 sections) | HIGH | MEDIUM | P1 |
| Native select + hash routing | HIGH | MEDIUM | P1 |
| No-flash cold load | HIGH | LOW | P1 |
| Token strip | HIGH | LOW | P1 |
| Identical DOM / token-pure CSS | HIGH | MEDIUM | P1 |
| JS-off render + responsive + a11y | MEDIUM | MEDIUM | P1 |
| Hero link + artifact gate | MEDIUM | LOW | P1 |
| Font loading strategy | HIGH | MEDIUM | P1 (blocks authoring) |
| Contrast badges | HIGH | MEDIUM | P2 |
| Copy CSS / deep link | MEDIUM | LOW | P2 |
| Prev/next buttons | MEDIUM | LOW | P2 |
| Contact sheet | MEDIUM | LOW | P2 |
| Font specimen / CSS view | MEDIUM | LOW | P2 |
| `data-component` hooks | LOW | LOW | P2 |
| Density optgroups | LOW | LOW | P3 |
| Section anchors | MEDIUM | MEDIUM | P3 |
| Side-by-side compare | HIGH | HIGH | P3 (future) |
| Live token editor | MEDIUM | HIGH | P3 (future) |

**Priority key:** P1 = must have for v1.4 · P2 = should have, add when cheap · P3 = nice to have / future.

---

## Competitor Feature Analysis

Analogues are design-token showcases and theme switchers, not direct products. Details below are from prior knowledge and were **not** re-verified this session (LOW confidence); verify before quoting specifics.

| Aspect | DaisyUI themes | shadcn/ui themes | Material Theme Builder | Radix Colors / Open Props | Our Approach |
|--------|----------------|------------------|------------------------|--------------------------|--------------|
| Browsing themes | Lists themes with swatches, applies `data-theme` to demos | Customizer (base color, radius, mode) | Seed color → tonal palettes | Documented scales/roles | Native select + optional contact sheet |
| Switching mechanics | `data-theme` attribute | CSS variables | Generated variables | N/A (reference) | `data-theme` + CSS custom properties |
| Persistence | Often remembers the choice | Customizer state | Session state | N/A | URL hash only (explicit milestone rule) |
| Preview depth | Demo components | A few preview cards | Component previews | Palette specimens | One full representative kit with states |
| Token transparency | Limited | Shows generated CSS | Full palette + export | Excellent documentation | Token strip + optional CSS source view |
| Contrast guidance | None | None | Accessibility tooling | Excellent scale guidance | Optional contrast badges |
| Editing | No | Radius/base color | Full editor | No | No editor — authored themes, copy-only |
| Our differentiator | — | — | — | — | 21 real project themes, one identical kit, URL-shareable, offline-capable, zero dependencies |

What we deliberately borrow: the `data-theme` attribute mechanism, CSS custom properties as the only theming surface, and a live preview with real component states. What we deliberately reject: persistence, custom pickers, and token editors.

---

## Sources

- **Repository inspection (local, 2026-12-07) — HIGH:** `mockups.json` (22 entries: 21 live + 1 seed), `scripts/lib/artifacts.mjs` (artifact map, `ROOT_GENERATED_NAMES`, orphan scan), `scripts/lib/render.mjs` (generated root page, hero nav), `scripts/lib/reader.mjs` (hash grammar union, `popstate`-only discipline), `.planning/PROJECT.md` / `.planning/STATE.md` (milestone scope and accumulated decisions).
- **MDN — `prefers-reduced-motion` (HIGH):** https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion
- **Design Tokens Community Group (HIGH for the standard's existence):** https://www.designtokens.org/
- **UX Pilot — "How to Build a Style Guide for UI and Website Design" (MEDIUM):** https://uxpilot.ai/blogs/style-guide-ui-website-design — color/typography/components-with-states as the minimum style-guide set, contrast as built-in standard.
- **Design Token Kit (MEDIUM):** https://github.com/design-token-kit/design-token-kit and https://design-token-kit.github.io/docs/ — token validation/audit and an HTML token showcase generator as an existing pattern.
- **Chris Kirk Nielsen — avoiding a flash of inaccurate color theme (MEDIUM):** https://chriskirknielsen.com/blog/my-under-engineered-way-to-avoid-a-flash-of-inaccurate-color-theme/ — inline pre-paint theme script.
- **Material Design 3 design tokens (MEDIUM):** https://m3.material.io/foundations/design-tokens/overview
- **DaisyUI, shadcn/ui themes, Material Theme Builder, Radix Colors, Storybook (LOW this session):** prior knowledge only; not re-fetched. Verify specifics before citing them downstream.

---

*Feature research for: v1.4 Theme Engine (theme-preview + design-token showcase)*
*Researched: 2026-12-07*
