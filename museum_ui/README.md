# Harrow Museum of Natural History

A single-page natural history museum visitor guide: a header with the wordmark, opening hours and a Tickets shortcut; an inline SVG gallery floor plan whose four halls (Fossils, Minerals, Taxidermy, Ocean) are clickable and keyboard-focusable; an exhibit grid of twelve fictional exhibits filtered by hall and search; an exhibit detail panel with the label text, provenance and a small inline SVG specimen plate; a simulated audio guide with a track list, play/pause, a timer-driven progress bar and a transcript excerpt; a ticket counter with a visit date, adult/child/student steppers, a computed total and a stamped booking confirmation; hall-filter chips kept in sync with the floor map; a five-stop highlights tour with previous/next that jumps the detail panel and map; a visitor information definition list; and a collection search with a polite result count and an honest no-results state. Every control is a real HTML control with keyboard semantics, every exhibit is fictional, and all state lives in page memory.

---

## Original Prompt

> "Generate a natural history museum page as one self-contained HTML page: a clickable gallery floor map, an exhibit grid with hall filters, an exhibit detail panel, an audio-guide player with a track list, a ticket counter, a highlights tour, visitor information and a collection search, on gallery cream with terracotta and museum-green accents, with clear separation between UI components for AI reference."

> ⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.

---

## Design Language & System

The page reads as a printed gallery guide on creamy paper: a warm cream ground with faint ruled lines, card-stock panels with near-square corners and a hard offset shadow, and hairline ink rules that separate captions from content. Terracotta is the institutional voice - the wordmark details, the selected hall, the accession numbers, the primary buttons, the admission stamp - while museum green carries navigation and playback: floor-plan highlights, track selection, info-list labels and progress. The floor plan is the visual anchor: an ink-drawn plan with four labelled rooms, a dashed corridor cross and an entrance mark, each room a focusable button that fills with clay when active. Meaning is never carried by colour alone: hall names are written out, the audio bar has a numeric time readout, the ticket total is printed in money, and every status has words. All state lives in page memory: the page never reaches outside its own document.

### Colour Tokens

| Token | Hex | Role |
| :--- | :--- | :--- |
| `background` | `#f2ede2` | Gallery cream: page ground and inset wells. |
| `surface` | `#fcfaf3` | Card stock: every panel, header and label card. |
| `border` | `#6e6350` | Ink rule: panel outlines, floor-plan walls, control borders. |
| `text` | `#221d15` | Printer's ink: headings, prose, values and selected chips. |
| `textMuted` | `#574e40` | Faded ink: captions, metadata, provenance and secondary copy. |
| `accent` | `#8c3b2e` | Terracotta: selected hall, accession numbers, primary action and the admission stamp. |
| `accentAlt` | `#2f5d50` | Museum green: floor-plan focus, audio selection, info labels and progress. |
| `radius` | `4px` | Near-square label-card corners. |
| `fontSans` | `Georgia, "Palatino Linotype", serif` | Label prose: headings, exhibit names and body copy. |
| `fontMono` | `"Courier Prime", Consolas, monospace` | Accession numbers, eras, times, totals and micro-labels. |

In-page non-token colours: a deeper paper `#e8e1d2` for card heads and shadows, a well `#f7f3e8` for exhibit cards and inputs, soft clay and green alphas for selected and hover states, a stamp alpha for the admission mark, a gilt `#a9842e` reserved for the brand mark, plus rule and shadow alphas. These are local CSS details, not theme tokens.

### Type

Two families: Georgia (with Palatino Linotype and a generic serif fallback) carries the label voice - headings, exhibit names, prose and buttons - while Courier Prime at 400/700 carries accession numbers, eras, times, ticket totals, hall sub-labels and every micro-label. Sizes run 8.5-11px for mono captions, 12-15px for body and data, 19px for the detail title and 23px for the wordmark; nothing is smaller than 8.5px.

### Density & Materials

Consumer density with a museum's label discipline: a twelve-column grid of compact cards, a floor plan that keeps its proportions, a track list that scrolls rather than grows, and a header that wraps cleanly down to 320px, where every panel stacks full width and the exhibit grid becomes one column. The materials are gallery cream paper, ink rules, card stock, terracotta paint, museum-green signage and a rubber admission stamp. The theme's effect vector is `box { style: soft, corner: sharp }` and `grain { noise: 0.04, vignette: 0.08 }`; the in-page micro-motion (progress bars, the stamp's tilt, button states) is disabled under `prefers-reduced-motion`.

---

## Visual & Material Translation

| Museum element | Visual attribute | UI translation |
| :--- | :--- | :--- |
| Floor plan at the entrance | Ink lines, labelled rooms, an arrow to the door | The clickable SVG floor map: four hall rooms, corridor cross, entrance mark and a selected-hall fill. |
| Specimen label | Small type under glass: name, era, number | The exhibit cards and detail panel: name, hall, era, accession number, label text and provenance. |
| Audio wands | A numbered track list and a play button | The audio guide: track list, play/pause, a timer-driven bar with a time readout and a transcript excerpt. |
| Ticket desk | A date stamp, a price list and a receipt | The ticket counter: date, three ticket steppers, a computed total and a stamped confirmation with a reference. |
| Docent tour | Five stops marked on a route | The highlights tour: an ordered five-stop tour with previous/next and dots that jump the detail panel and map. |
| Gallery wayfinding sign | Arrows and hall names | The hall-filter chips, kept in sync with the floor map. |
| Visitor desk leaflet | Short practical entries | The visitor information definition list: accessibility, cafe, shop and cloakroom. |
| Card catalogue | Drawers of indexed slips | The collection search: a text field, a polite match count and a no-results note. |

This is a design study, not a reproduction: the museum vocabulary is used for atmosphere, no real-world accuracy is claimed and every exhibit, accession number and price is fictional.

---

## Key Features & Isolated UI Components

Every major region carries an explicit hook and a matching accessible name, so the page can be parsed section by section:

1. **`CMP-01 // MUSEUM_HEADER` (Museum header)**
   - The wordmark and brand mark, today's opening hours and last entry, and a Tickets shortcut that scrolls to the ticket counter and focuses its date field.

2. **`CMP-02 // FLOOR_MAP` (Floor map)**
   - An inline SVG plan with four hall rooms as focusable `role="button"` groups (Enter or Space activates); selecting a hall filters the exhibit grid and fills the room on the map.

3. **`CMP-03 // EXHIBIT_GRID` (Exhibit grid)**
   - Twelve exhibit cards with name, hall, era and accession, filtered by the active hall and the search query; clicking a card opens it in the detail panel and the audio guide.

4. **`CMP-04 // EXHIBIT_DETAIL` (Exhibit detail)**
   - The selected exhibit's title, hall, era, accession, a small inline SVG specimen plate, the interpretive label text and its provenance.

5. **`CMP-05 // AUDIO_GUIDE` (Audio guide)**
   - A simulated player: the current track's title, play/pause, a progress bar driven by a one-second timer with a time readout, a transcript excerpt and a numbered track list; switching exhibits switches tracks. No real audio is played.

6. **`CMP-06 // TICKET_COUNTER` (Ticket counter)**
   - A visit date, adult/child/student steppers with limits, a live total and Book tickets producing a stamped confirmation with a reference, party summary and date.

7. **`CMP-07 // HALL_FILTER` (Hall filter)**
   - All-halls plus four hall chips with counts, `aria-pressed`, kept in sync with the floor map in both directions.

8. **`CMP-08 // HIGHLIGHTS_TOUR` (Highlights tour)**
   - An ordered five-stop tour with previous/next, progress text, stop dots and a note per stop; each stop jumps the detail panel, audio track and map to its exhibit.

9. **`CMP-09 // VISITOR_INFO` (Visitor information)**
   - A definition list of accessibility, cafe, shop and cloakroom notes.

10. **`CMP-10 // COLLECTION_SEARCH` (Collection search)**
    - A search field matching exhibit name, era or hall, a polite `aria-live` result count and a no-results state; results are clickable and open the exhibit.

---

## Reference Material

There is no reference material for this theme: it was authored from the planned concept row, with no image or media reference on disk.

---

## Files

- `index.html` — the complete single-file museum: markup, inline SVG floor plan and specimen plates, the gallery CSS, the inline exhibit dataset and the inline visitor script.

---

## Notes

- All state is page memory only: no storage, no history writes and no parent-frame access, so the page is safe inside the catalogue viewer iframe.
- Every exhibit, accession number, era, price and visitor note is fictional; the museum and its halls are invented.
- The audio guide is simulated: a timer advances a progress bar while a transcript excerpt is shown, and no audio is played. The README says so on the page as well.
- The floor map and the hall chips are two controls for one filter, so they always agree; the highlights tour moves both.
- Empty states are reachable: a hall plus search can produce no exhibit cards, and the collection search says so politely when nothing matches.
- The 320px layout (stacked panels, single-column exhibit grid, stacked tour actions) and keyboard semantics are implemented here.
