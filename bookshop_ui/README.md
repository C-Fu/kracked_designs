# Independent Bookshop

A single-page, interactive independent-bookshop storefront: a masthead with the wordmark "The Marginalia", a live search bar and a basket trigger; a staff-pick hero with a typographic cover, a blurb and a hand-drawn arrow; a genre shelf rail; a typographic book wall whose covers are generated from the title; a detail panel that opens beside the grid; an events list; a newsletter signup; a reading-list strip; and a basket that is a popover on desktop, a side sheet on tablets and a native `<dialog>` bottom sheet on phones. Every control is a real HTML control with keyboard semantics; the shop is simulated with no payment and no backend.

---

## Original Prompt

> "Generate an independent bookshop storefront as one self-contained HTML page: a staff-pick hero, a genre shelf rail, a typographic book grid with a detail panel, live search by title author or ISBN, a basket, an events list, a newsletter signup and a reading list, on warm paper with burgundy and forest-green accents and clear separation between UI components for AI reference."

> ⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.

---

## Design Language & System

The page is one editorial wall of paper: a warm parchment ground with a faint fibre texture, cream card stock for every panel, and near-square corners so the whole shop reads like a printed broadsheet rather than an app. The masthead is a double-ruled newspaper head, the staff pick is a magazine spread with an italic serif note and a hand-drawn arrow, and the book grid is a wall of spines and covers set in a serif face against mono micro-labels. Separation comes from hairline taupe rules, generous negative space and one burgundy accent; forest green is reserved for focus and affirmative states. All state lives in page memory: the mockup never reaches outside its own document.

### Colour Tokens

| Token | Hex | Role |
| :--- | :--- | :--- |
| `background` | `#F7F1E5` | Warm paper: page ground and the label colour on accent fills. |
| `surface` | `#FDF9EF` | Card and masthead paper: panels, book cards, fields, basket rows, the detail sheet. |
| `border` | `#8C7A66` | Shelf-rule taupe: hairlines, panel outlines, control borders, cover frames. |
| `text` | `#2A2018` | Ink brown: headings, prose, values, active states. |
| `textMuted` | `#5F5344` | Faded ink: captions, metadata, secondary copy, inactive tabs, backordered stock. |
| `accent` | `#6E2730` | Burgundy: staff-pick badge, active shelf underline, basket count badge, the single filled "Add to basket" button, price figures, event dates. |
| `accentAlt` | `#2F4A3A` | Forest green: focus rings, the "Open" pill, stock pills, saved reading-list state, the removal-confirm outline. |
| `radius` | `3px` | Near-square editorial corners on every panel, card and control. |
| `fontSans` | `Inter, system-ui, sans-serif` | Body voice: prose, controls, basket rows, form text. |
| `fontMono` | `"Courier Prime", Consolas, monospace` | Micro-labels, prices, ISBNs, dates, tab labels and button text, with tabular numerals. |

In-page non-token colours: gold `#C7A76A` for cover foil rules and ornaments (decorative only, never carrying text), and six deterministic cover palettes derived from each book title. A `--hairline` taupe alpha and a `--paper-fibre` texture alpha are local CSS details, not tokens. Colour is never the sole carrier of meaning: stock carries a written label, shelf state carries `aria-selected`, saved state carries `aria-pressed` plus a text change, and the removal confirmation carries a word, an outline, a hatch and a warning icon.

### Type

Three Google Fonts families in exactly two weights (400 and 600): Libre Baskerville carries the 40px wordmark, the 24px section headings, the book titles and the italic staff notes at 400; Inter carries all 16px body copy and controls; Courier Prime carries the 13px uppercase micro-labels, prices, ISBNs and dates with tabular numerals. Exactly four sizes are used - 13px label, 16px body, 24px heading, 40px display - with line-heights of 1.4 for labels, 1.5 for body and 1.2 for headings; nothing is smaller than 13px.

### Density & Materials

Consumer density: roomy padding, one idea per bay, and a wall that breathes inside a max-width 1240px shop. The materials are warm paper, cream card stock, ink, burgundy stamped cloth, forest-green bindings and gold foil. The theme's effect vector is `box { style: hard, corner: sharp }` and `grain { noise: 0.06, vignette: 0.12 }` with no motion family - the micro-motion (spine tilt, cover lift, staff-pick crossfade) lives in the page CSS and is disabled under `prefers-reduced-motion`.

---

## Visual & Material Translation

| Bookshop element | Visual attribute | UI translation |
| :--- | :--- | :--- |
| Display table at the door | A staff quote card propped on a stand | The staff-pick hero: a large typographic cover, an italic serif blurb and a hand-drawn arrow, rotating through three picks with a short crossfade. |
| Shelf dividers | Hand-lettered section cards | A tab rail with per-section counts that filters the wall and updates as you search; a per-shelf empty state. |
| Index card in the drawer | Typed catalogue record | A detail panel that opens beside the wall with cover, synopsis, ISBN, stock, price, add and save, focusing its heading on open. |
| Books on the wall | Cloth covers with foil rules | Cards with a generated cover (title and author on a deterministic palette), title, author, price and stock pill. |
| Counter bell and order pad | A numbered docket | A basket in three presentations (popover, side sheet, bottom-sheet dialog) with quantity steppers, line totals, a subtotal and a demo-only checkout note. |
| Event poster | Date stamp and set list | A mono date column beside each reading or signing. |
| Mailing list clipboard | A ruled sign-up card | An email field with consent copy, inline validation and a polite success message. |
| Bookmarks left in the till | A rubber-banded stack of slips | A reading-list strip below the wall, kept in sync with the save button on each detail panel. |

This is a design study, not a reproduction: the bookshop vocabulary is used for atmosphere and no real-world accuracy is claimed.

---

## Key Features & Isolated UI Components

Every major region carries an explicit hook and a matching accessible name, so the page can be parsed section by section:

1. **`CMP-01 // SHOP_HEADER` (Shop header)**
   - The wordmark "The Marginalia" (the page's single `h1`), an opened-until pill, the address and hours, plus the basket trigger with its count badge and the reading-list link.

2. **`CMP-02 // STAFF_PICK_HERO` (Staff pick hero)**
   - A typographic cover, the pick's title and author, an italic staff blurb and a hand-drawn arrow; "Next pick" rotates three featured books with a short crossfade (instant under reduced motion) and "Open in the panel" sends the pick to the detail panel.

3. **`CMP-03 // GENRE_SHELF_NAV` (Genre shelf nav)**
   - A tab rail (All, Fiction, Poetry, Nature, History, Kids) with live counts, roving tabindex and arrow-key navigation; selecting a shelf filters the wall and updates the shelf note.

4. **`CMP-04 // BOOK_GRID` (Book grid)**
   - The wall of book cards: a generated cover, title, author, price and a stock pill. Each card is a button named "Open {title} by {author}"; every rendered card repeats the identical hook string, while the grid is the only region.

5. **`CMP-05 // BOOK_DETAIL_PANEL` (Book detail panel)**
   - The selected book's cover, synopsis, ISBN, stock, price, "Add to basket" (the only filled accent button) and a save toggle; its heading takes focus on open, Escape closes it and focus returns to the card that opened it.

6. **`CMP-06 // SEARCH_BAR` (Search bar)**
   - A labelled `type="search"` field filtering by title, author or ISBN with a polite result count and a clear button that appears only while a query is active.

7. **`CMP-07 // BASKET` (Basket)**
   - One region rendered in two presentations: a desktop popover toggled from the masthead (`aria-expanded`) and a mobile `<dialog>` bottom sheet. Lines with quantity steppers, line totals, a subtotal, a demo-only checkout note and an inline removal confirmation.

8. **`CMP-08 // EVENTS_LIST` (Events list)**
   - Four readings and signings with mono date stamps, titles and room notes.

9. **`CMP-09 // NEWSLETTER_SIGNUP` (Newsletter signup)**
   - An email field with consent copy, `aria-invalid` plus a described-by error on a bad address, and a polite success message on a good one.

10. **`CMP-10 // READING_LIST` (Reading list)**
    - The saved-books strip, fed by the save toggle and drained by per-book remove buttons; an honest empty state when nothing is saved.

---

## Reference Material

There is no reference material for this theme: it was authored from the planned concept row and the phase UI-SPEC brief, with no image or media reference on disk.

---

## Files

- `index.html` — the complete single-file bookshop: markup, inline SVG, editorial CSS and the inline state script.

---

## Notes

- "Add to basket" in the detail panel is the only filled accent button; every other control, including the basket checkout, is secondary.
- The shop is simulated and silent: prices, stock, ISBNs and the checkout note are fictional and held in page memory - there is no payment and no backend.
- Empty states are reachable: the search shows "No books found." with a recovery line, the basket reads "Your basket is empty.", a shelf can empty out under a search, and the reading list says nothing is saved yet.
- "Remove" in the basket goes through an inline confirmation: "Remove this book?" with "Cancel" and a "Remove" control identified by its word, a 2px forest outline, a diagonal hatch and a warning triangle; Escape cancels, and focus moves to the confirm on open and back to the trigger on cancel.
- All state is page memory only: no storage, no history writes and no parent-frame access, so the page is safe inside the catalogue viewer iframe.
- The 320px layout and the zero-console-error check are declared for the Phase 44 audit plan; the responsive rules (stacked masthead, scroll-snap shelf rail, one-column wall at 320px, full-screen basket sheet, 44px targets) are implemented here.
