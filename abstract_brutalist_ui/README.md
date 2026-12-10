# Abstract Brutalist Editorial Poster

A single-page, interactive editorial-brutalist poster graded into a working interface. The page is built from the teal-and-coral geometry of the seed poster: two saturated fields and a warm paper ground, held together by hard ink rules, oversized Fraunces display type and a monospaced annotation layer. It ships as one self-contained HTML file with seven isolated UI regions, four stateful behaviours and no external assets beyond the Tailwind Play CDN and Google Fonts.

---

## Original Prompt

> "Generate a one page html mockup for an abstract-brutalist interface, built from the teal-and-coral geometry of the seed poster, with clear separation between UI components for AI reference."

> ⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.

---

## Design Language & System

The page is a printed poster that learned to respond. Everything sits on warm paper; every region is fenced by a one- or two-pixel ink rule; nothing is rounded, nothing is glass, and the only depth is the flat offset shadow of a sheet laid on another sheet. The interface deliberately keeps the poster's proportions - a large display voice, a few large blocks, generous negative space - and spends its interaction budget on four controls that re-set the poster rather than on chrome.

The system has two voices. Fraunces is the editorial voice: display, subheads, body. IBM Plex Mono is the instrument voice: kickers, captions, metadata, every number, every button label. There is no sans-serif on the page.

### Colour Tokens

The manifest palette is the poster's identity; the `themes.json` entry is the engine contract. They describe the same page at two levels, and the difference is intentional rather than hidden:

| Token | Hex | Role |
| :--- | :--- | :--- |
| Poster Teal | `#2DBDB0` | The reference poster's primary field. Used as a full-tint non-text fill with ink on top (measured 7.45:1). |
| Poster Coral | `#FF7A5C` | The reference poster's signal field. Used as a full-tint non-text fill with ink on top (measured 6.76:1). |
| Paper | `#F4EFE6` | The page ground and the `background` theme token. Sixty percent of the surface area. |
| Poster Ink | `#1A1A1A` | Rules, text and the `border`/`text` theme tokens. |
| Surface | `#FAF7F0` | Cards, control bar and the specimen block - the thirty percent layer. |
| Muted Ink | `#5A5348` | Kickers, captions and secondary body text. |
| Accent Teal | `#0B6B62` | The `accent` token: the active variant fill, the accent strip and the variant ring. |
| Accent Coral | `#C2412B` | The `accentAlt` token: focus rings and the pull-quote rule, never body text. |

The engine's eight-pair contrast matrix passes with zero exemptions (text-on-background 15.20, text-on-surface 16.27, muted-on-background 6.63, muted-on-surface 7.10, accent-on-background 5.57, label-on-accent 5.57, border-on-background 15.20, focus-on-background 4.49). The recorded composited residual stays `first_order_ui` / `label-on-accent` 4.43 - this theme adds no residual and no exemption.

### Type

Fraunces (optical sizing on) at two weights only: 400 for body and subheads, 800 for the display and the specimen glyphs. IBM Plex Mono at 400 and 500 for labels, captions, data and buttons. Micro labels are 12px, body is 16px, subheads are 28px, and the display is `clamp(56px, 13vw scaled, 160px)` with `overflow-wrap:anywhere` and `text-wrap:balance`. The body measure is capped at 65ch. Uppercase tracking is reserved for the mono labels.

### Density & Materials

Consumer density: the page is type-led and airy, with large vertical gaps between regions and few, large blocks. The materials are matte - uncoated paper, solid ink, flat tint. No gradients carry meaning; the only texture is a gradient-built grain and vignette on the page ground, and the only motion is a 120ms colour or opacity transition on controls, disabled under `prefers-reduced-motion`.

---

## Visual & Material Translation

| Reference Element | Visual / Material Attribute | UI Translation |
| :--- | :--- | :--- |
| Teal field | A large saturated plane, hard edge, no gradient | The lead poster block, the edition block and the display word - always a non-text fill with ink text on top. |
| Coral field | A smaller hot plane, offset against the teal | The signal block and the coral accents: focus ring, pull-quote rule, error line. |
| Warm paper ground | Off-white, slightly yellow, visible tooth | `--paper` on the body plus a gradient grain overlay; every card sits on `--surface` one step lighter. |
| Black contour lines | Uniform, unsoftened 1-2px edges | Ink rules between every region, 1px inside blocks, 2px at the major breaks. |
| Poster typography | One huge display line, small mono captions | The clamp-scaled Fraunces display line with mono kickers and captions around it. |
| Poster grid | An implied modular structure | A literal twelve-column stage plus a toggleable column-and-baseline overlay. |

---

## Key Features & Isolated UI Components

Every region is a semantic container with an explicit hook and a matching accessible name, so the page doubles as an AI-parsing legend:

1. **`CMP-01 // MASTHEAD` (Masthead)**
   - Kicker row with the issue and date, the oversized Fraunces title, a standfirst paragraph and the teal edition block with the token table.

2. **`CMP-02 // CONTROL_BAR` (Control Bar)**
   - The type-scale segmented control (S/M/L/XL), the set-variant group and the grid-overlay toggle. Every control is at least 44px, every toggle carries `aria-pressed`, and the polite live region announces each change.

3. **`CMP-03 // POSTER_STAGE` (Poster Stage)**
   - The twelve-column poster: the display line, the lead tint block, the coral signal block, the ink structure block, the accent strip and the rotated caption. It hosts the optional grid overlay.

4. **`CMP-04 // TYPE_SPECIMEN` (Type Specimen)**
   - The glyph row, the 400-versus-800 comparison, the size ladder rendered from the active variant's data, and the mono annotations.

5. **`CMP-05 // PALETTE_BLOCK` (Palette Block)**
   - Six swatch buttons with hex labels; clicking one writes `--accent`, repainting the active variant ring and the poster's accent strip together.

6. **`CMP-06 // EDITORIAL_COLUMNS` (Editorial Columns)**
   - Three short body columns and a pull quote, each capped at a 65ch measure.

7. **`CMP-07 // COLOPHON_FOOTER` (Colophon Footer)**
   - The issue line, the reference filename, the typeface credit and the monogram.

The hooks on the page are exactly these seven `CMP-0N // NAME` values, and this list is parsed 1:1 against them.

---

## Reference Material

- `abstract_brutalist_ui/references/abstract-teal-poster.jpg` - the committed seed poster: a teal-and-coral abstract composition on a warm ground with hard black edges. It supplies the palette, the block proportions and the flat, print-like material language; the mockup turns its geometry into the poster stage and its fields into the interface's paper/surface/accent hierarchy.

---

## Files

- `index.html` - the complete single-file poster interface: masthead, control bar, poster stage, type specimen, palette block, editorial columns and colophon, with the inline state and rendering script.
- `references/abstract-teal-poster.jpg` - the seed poster described above.

---

## Notes

- The set-variant group is the page's single primary CTA; the type scale is a secondary segmented control and the grid toggle and palette swatches are tertiary. There is no reset control, no destructive action and no reset copy, because no reset behaviour exists in the inventory.
- The specimen ladder is rendered by one list function. The empty-state copy (`NO SPECIMENS IN THIS VARIANT` / `Choose TEAL, CORAL or INK to load a specimen set.`) is a defensive zero-case of that renderer: all three variants currently ship specimens, so the region stays hidden unless the data ever empties.
- XL is `aria-disabled` below 480px with a title explaining why; attempting it shows the clamp error line. The poster itself is always clamped to 56-160px.
- All state lives in page memory: no `localStorage`, no history writes and no access to the parent frame.
