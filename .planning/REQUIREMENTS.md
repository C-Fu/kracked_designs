# Requirements: kracked_designs

**Defined:** 2026-12-07
**Core Value:** Anyone (human or AI) landing on the repo can go from "which mockup looks like what I need" to "here is its prompt, design language, palette, components, and live preview" in one click — because every mockup is catalogued, previewable, and documented consistently.

## v1 Requirements

Requirements for milestone v1.4 Theme Engine. Each maps to roadmap phases (numbering continues from v1.3: phases start at 16).

### Theme System

- [x] **THEME-08**: A committed root `themes.json` defines all 21 live themes (catalogue-visible predicate; order and display names derived from the manifest, keyed by folder) each supplying exactly the fixed 10-token schema (background, surface, border, text, textMuted, accent, accentAlt, radius, fontSans, fontMono) plus an explicit `defaultTheme` key; the engine rejects missing or extra tokens and invalid values via strict per-token grammars (6-digit hex colours; radius `0` or a capped number+`px|rem`; font family list ending in a generic; a shared character ban so `;`, `}`, `</style>` and `url(` can never reach a `<style>` block)
- [x] **THEME-09**: A pure engine module (`scripts/lib/themes.mjs`) exports the token keys, the validator (exact-set comparison, per-token grammar, and a contrast check computed over the preview kit's actual token-pair usage matrix with named measured exemptions), the ordered theme list, CSS custom-property declaration rendering, and full theme CSS (`:root` fallback followed by one `:root[data-theme="<key>"]` block per theme in manifest order, `--kd-*` names, `color-scheme` derived from background luminance); only its async loader touches disk, and output is deterministic
- [x] **THEME-10**: `node scripts/catalog.mjs validate --strict` runs the same theme checks, so an unvalidated token, a theme/manifest set mismatch, or a contrast failure fails validation before `generate` is ever needed
- [x] **THEME-11**: `generate` emits a committed root `theme-preview.html` as a first-class artifact (registered in the artifact map and the root-generated names, `GENERATED_MARK` within the first 2048 bytes, covered by `generate --check`) linked from the root hero nav; the page shows a representative UI kit (type scale, buttons with states, form controls, cards, badges/tags, data table, header/nav, alert, empty state, prompt-block sample, and a token strip) with constant project-flavoured sample copy, identical DOM across themes and token-only CSS so every colour, radius and font comes from the active theme
- [x] **THEME-12**: The preview page has a labelled native `<select>` listing all 21 themes (manifest order) that applies `data-theme` on `<html>` to an already-rendered page; selection state lives only in the URL as `#theme/<key>` (push per change so Back walks visited themes, pre-paint cold-load seeding via `replaceState`, unknown cold-load keys canonicalised to the default, no localStorage, no `hashchange`), using a page-private parser and its own `popstate` listener rather than extending the shared `parseHash`, with guarded history calls so a `file://` history throw can never block the visual switch; with JavaScript disabled the page renders the explicit default theme

## v2 Requirements

Deferred to a future release. Tracked but not in the current roadmap.

### Catalogue Extras

- **CATL-13**: Before/after comparison between a reference image and the resulting mockup
- **CATL-14**: A self-hosted copy of the fonts/CDN assets so previews work fully offline
- **CATL-16**: An `llms.txt` (or equivalent) pointer file for AI crawlers
- **CATL-18**: CMP backfill for the CMP-less themes (`harry_potter_moodboard_ui`, `metro_ui`, `shoes_ui`) as author content
- **CATL-22**: URL-synced filter state on `components.html` (shareable filtered views)

### Authoring Workflow

- **WORK-12**: A prompt-formula helper that assembles a prompt from the root README's phrase table

### Reader & Theme Extras

- **READ-04**: A table-of-contents nav inside the drawer for long READMEs
- **READ-05**: Search within the opened README
- **REND-04**: Broader CommonMark coverage beyond the house subset
- **THEME-13**: Retrofit the root catalogue/reader pages onto the theme engine's token vocabulary
- **THEME-14**: A live token editor on the preview page
- **THEME-15**: Contrast badges (per-pair ratios shown as UI, beyond the blocking gate)

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Per-theme webfont links or font injection on switch | Breaks instant switching and the no-network rule; font tokens use local stacks with generic fallbacks |
| localStorage theme persistence | URL is the only state source (shareable, Back-coherent); hidden state is untestable from a URL |
| Custom dropdown widget | Native `<select>` is accessible for free and the platform convention |
| Animated theme transitions | "Instant" is an enforceable contract: one attribute flip, no transitions on themed properties |
| Extra tokens beyond the fixed 10 | Fixed schema is the deterministic contract; new tokens are a v2 schema decision |
| Per-theme cloned kit layouts or theme-specific copy | Identical DOM across themes is what makes comparison honest |
| Screenshot previews instead of live DOM | The point is a real, token-driven UI |
| Fake/inert controls in the kit | Every shown control is real or clearly disabled |
| `prefers-color-scheme` default or auto-cycling | The dropdown is the only theme selector; no hidden defaults |
| Extending the shared `parseHash` for `#theme` | Would rebake all 25 existing pages and change frozen viewer semantics; page-private parser instead |
| A second token vocabulary inside the kit | The kit is `--kd-*`-scoped only; legacy root vars stay untouched |
| Reader drawer integration on the preview page | Drawer CSS hardcodes its palette and adds a second history session; prompt sample is hand-authored themed markup |
| Editing mockup HTML | Frozen artefacts since v1.0 |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| THEME-08 | Phase 17 | Complete |
| THEME-09 | Phase 16 | Complete |
| THEME-10 | Phase 20 | Complete |
| THEME-11 | Phase 18 | Complete |
| THEME-12 | Phase 19 | Complete |

**Coverage:**
- v1 requirements: 5 total
- Mapped to phases: 5 (one each to Phases 16–20)
- Unmapped: 0

---
*Requirements defined: 2026-12-07*
*Last updated: 2026-12-07 after v1.4 roadmap creation*
