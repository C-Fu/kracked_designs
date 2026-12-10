# Art-Deco Editorial

A single-page, interactive Gatsby-era editorial magazine: an ornamental masthead hero with a fan sunburst, a chevron frame and an issue switcher; a deco section nav with four tabbed panels; an editorial grid with a feature article, secondary article cards and keepsake bookmark diamonds; a decorative pull quote; a geometric gallery carousel of six CSS-composed plates with prev/next, dots, a roman-numeral counter and a plate detail dialog; a newsletter form with inline validation; and a masthead footer with the keepsake count. Every control is a real HTML control with keyboard semantics; the magazine is simulated in page memory with no subscription backend.

---

## Original Prompt

> "Generate a Gatsby-era art-deco editorial magazine as one self-contained HTML page: an ornamental masthead hero with issue switcher, a deco section nav with tabs, an editorial grid of feature and article cards with keepsake bookmarks, a pull quote, a geometric gallery carousel with plate dialog, a newsletter form and a masthead footer, in emerald-black and gold hairlines with clear separation between UI components for AI reference."

> ⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.

---

## Design Language & System

The page is one gilded broadsheet read top to bottom: a symmetrical hero (fan sunburst, chevron frame, foil masthead, issue meta), an ornamental nav rule, then an asymmetric editorial body - a feature column with a pull quote against a rail of article cards - followed by the plate gallery, the society letter and a symmetrical masthead footer. Surfaces are near-black emerald with dim brass hairlines and hard corners; gold is a hairline and a foil, never a field, and ornament is always subordinate to the text. All state lives in page memory: the mockup never reaches outside its own document.

### Colour Tokens

| Token | Hex | Role |
| :--- | :--- | :--- |
| `background` | `#0C0F0C` | Near-black green ground: the page, the input wells, the dialog backdrop and the label colour on gold fills. |
| `surface` | `#14201A` | Deep emerald panels: article cards, plates, the newsletter card, the dialog and the empty note. |
| `border` | `#8A7740` | Dim brass hairlines: frame rules, card outlines, plate frames, control borders and the meter ticks. |
| `text` | `#F2E8D5` | Cream: headings, prose, plate captions and control labels. |
| `textMuted` | `#B3A78C` | Faded cream: deks, bylines, fine print, helper lines and inactive tabs. |
| `accent` | `#C9A227` | Gold: the masthead foil's mid stop, active nav rule, ornament strokes, drop cap, kickers, error text and the primary join control. |
| `accentAlt` | `#6F9E7C` | Jade: the focus ring, the active gallery dot, the kept-bookmark mark and the success line. |
| `radius` | `0` | Deco geometry is sharp: every panel, plate and control is square-cornered. |
| `fontSans` | `Cormorant, Georgia, serif` | Body prose: the feature, deks, card copy, notes and form text. |
| `fontMono` | `Marcellus, Georgia, serif` | Labels, nav, headings, the masthead and every uppercase meta line. |

In-page non-token colours: the gold-foil display gradient stops `#A8841C → #C9A227 → #E8D48B` are used only via `background-clip: text` on the masthead wordmark, and every stop clears 4.5:1 on the ground (`#A8841C` 5.49, `#C9A227` 7.97, `#E8D48B` 13.06); a translucent brass `--hairline` and a faint gold paper grain are local CSS details, not tokens. Body copy is cream or muted cream on background or surface only - never gold. Colour is never the sole carrier of meaning: the kept bookmark changes both its mark colour and its `aria-pressed` state, the active tab carries a gold rule plus `aria-selected`, and the active dot carries jade plus `aria-current`.

### Type

Two families in exactly two weights (400 and 600): Marcellus carries every label, heading and the masthead, while Cormorant carries the human voice - prose, deks and notes. Exactly four sizes are used: a 12px meta label (Marcellus 400), a 16px body (Cormorant 400), a 24px section heading (Marcellus 400) and a 48px masthead display (Marcellus 400, dropping to 32px at 320px). Line-heights are 1.4 for meta, 1.5 for body, 1.2 for headings and 1.05 for the masthead; 12px is reserved for short uppercase labels and nothing renders below it.

### Density & Materials

Consumer density: generous panel padding, one idea per bay, and hairlines instead of nested boxes. The materials are emerald lacquer, cream paper stock, brass rules and gold foil. The theme's effect vector is `grain { noise: 0.06, vignette: 0.18 }` - a light paper grain and a soft vignette, both inside their caps. Every animated region honours `prefers-reduced-motion`: the foil shimmer stops, the ornament draw is instant, the carousel scroll becomes instant and the card lift is removed.

---

## Visual & Material Translation

| 1920s editorial element | Visual attribute | UI translation |
| :--- | :--- | :--- |
| Magazine masthead | Foil-stamped display type over a fan sunburst | A foil-clipped `h1` inside a double brass frame with a chevron rule, the issue meta and a prev/next issue switcher. |
| Section index | Rule-separated department names | A `role="tablist"` nav (Editorial / Gallery / Society / Archive) with a gold active rule and arrow-key roving. |
| Feature spread | A lead column beside a card rail | A 2fr/1fr editorial grid: a feature article with drop cap and pull quote against stacked article cards. |
| Pull quote | A centred italic display line | A `blockquote` with a 600-weight italic heading, a gilded fleuron and an attribution. |
| Plate section | Numbered art plates under tissue guards | A scroll-snap carousel of six CSS-composed deco plates with a roman counter, diamond dots and a detail dialog. |
| Keepsake slip | A diamond stamped on a saved page | A bookmark button on each article toggling `aria-pressed`, counted in the footer and mirrored in the Society page. |
| Subscription coupon | A ruled sign-up card | An email field with `aria-invalid` and a described-by error, replaced by a polite success line. |
| Colophon | The closing masthead | A monogram, four columns, the keepsake count and the fine print. |

This is a design study, not a reproduction: the deco vocabulary is used for atmosphere and no real-world accuracy is claimed.

---

## Key Features & Isolated UI Components

Every major region carries an explicit hook and a matching accessible name, so the page can be parsed section by section:

1. **`CMP-01 // DECO_HERO` (Deco hero)**
   - The fan sunburst, chevron frame, the page's single `h1` in gold foil, the issue meta and the prev/next issue switcher that crossfades the edition data in 200ms.

2. **`CMP-02 // SECTION_NAV` (Section nav)**
   - A four-tab `tablist` (Editorial, Gallery, Society, Archive) with roving tabindex, Arrow/Home/End keys, `aria-selected` and matching tabpanels.

3. **`CMP-03 // EDITORIAL_GRID` (Editorial grid)**
   - The asymmetric magazine body: the feature column plus the card rail, one column on narrow screens and 2fr/1fr from 1024px.

4. **`CMP-04 // ARTICLE_CARD` (Article card)**
   - The feature card: kicker, title, dek, byline, drop-capped body and a keepsake diamond; the secondary cards in the rail repeat the same anatomy, generated per issue.

5. **`CMP-05 // PULL_QUOTE` (Pull quote)**
   - The centred italic quotation with a gilded fleuron and attribution, nested inside the feature article.

6. **`CMP-06 // ORNAMENT_SET` (Ornament set)**
   - One SVG band defining the reusable fan, diamond, chevron and sunburst motifs, drawn once on load with normalised dash offsets and reused elsewhere via `<use>`.

7. **`CMP-07 // GALLERY_CAROUSEL` (Gallery carousel)**
   - Six CSS-composed plates on a scroll-snap track with prev/next buttons, diamond dots (`aria-current`), a roman-numeral counter, Arrow/Home/End keys and a plate dialog that returns focus on close; an issue with no plates shows the honest empty note instead.

8. **`CMP-08 // MASTHEAD_FOOTER` (Masthead footer)**
   - The closing masthead: monogram, four columns, the live keepsake count announced with `role="status"`, the inline `Removed from keepsakes · Undo` line and the fine print.

9. **`CMP-09 // NEWSLETTER_FORM` (Newsletter form)**
   - A labelled email field with a hint, an `aria-describedby` error on a bad address and a polite success line that replaces the form.

---

## Reference Material

There is no reference material for this theme: it was authored from the planned concept row and the phase UI-SPEC brief, with no image or media reference on disk.

---

## Files

- `index.html` — the complete single-file magazine: markup, inline SVG ornaments, editorial CSS and the inline state script.

---

## Notes

- The magazine is simulated: issue numbers, plates, prices and subscription states are fiction held in page memory - no subscription backend exists and the form sends nothing.
- Empty states are reachable in normal data: issue III of the archive has no plates, so the gallery shows `No plates in this issue.` with `Choose another issue from the masthead.`, and the Society keepsake list says nothing is kept yet.
- Removing a keepsake is reversible, not destructive: it shows `Removed from keepsakes · Undo` inline in the footer and the Undo control restores it - no confirmation dialog.
- The plate dialog traps focus natively and returns it to the plate that opened it; Escape closes it.
- All state is page memory only: no storage, no history writes and no parent-frame access, so the page is safe inside the catalogue viewer iframe.
- The 320px layout and the zero-console-error check are declared for the Phase 45 audit plan; the responsive rules (32px masthead, horizontally scrolling nav with an edge fade, one 78vw plate, 20px pull quote, single-column footer, 44px targets) are implemented here.
