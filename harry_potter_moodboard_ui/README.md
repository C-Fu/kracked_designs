# Gothic Old English Resume & Portfolio Template

A single-page HTML resume and portfolio template inspired by a gothic, Old English wizarding moodboard—translating antique parchment, crimson wax seals, and blackletter typography into a clean, print-ready digital curriculum vitae.

---

## Original Prompt

> This is my moodboard. I want to create a gothic, old english website about my resume.
>
> Create a one page html template, that conveys the feeling like one would get from this moodboard. the html template should show typical web elements for a resume/portfolio page.

---

## Key Features & Material Translations

### 1. Typography & Lettering
* **UnifrakturMaguntia:** Blackletter Old English display font used for the masthead and section headers, echoing the gothic lettering of classic wizarding banners.
* **Cinzel Decorative:** Engraved serif styling for navigation indices, role titles, and brass-bordered date badges.
* **Cormorant Garamond:** Classical literary serif body copy paired with a medieval illuminated drop cap in the personal summary.

### 2. Color & Material Palette
* **Aged Parchment (`#f3e8d2` to `#cbb389`):** Layered radial and linear gradients create the tactile warmth of weathered vellum.
* **Castle Stone (`#120e0b`):** Deep, moody backdrop framing the central manuscript sheet.
* **Crimson Wax (`#7a1419`) & Antique Brass (`#b88a2e`):** Used for primary seals, borders, rules, and interactive hover accents.

### 3. Moodboard Motifs Translated into Resume UI
* **Broadsheet & Marauder's Map Structure:** Framed with double-line borders, horizontal section rules, an archival top navigation index, and Roman numeral section markers (`I`–`V`).
* **Crimson Wax Seal:** Custom CSS circular wax stamp with embossed monogram initials positioned alongside the personal chronicle.
* **Hogwarts Express / Ticket Badges:** Portfolio project cards styled like vintage transit tickets with category badges, tech stack tags, and inspection links.
* **Standard Resume Architecture:** Includes a hero masthead with call-to-action buttons, executive summary, chronological experience timeline, selected portfolio grid, categorized skills & education columns, and a correspondence footer.
* **Print-Ready Stylesheet:** Built-in `@media print` rules ensure clicking **Print Parchment** outputs a clean, border-framed physical resume.

### Isolated UI Components

Each row is individually addressable: the identifier names the region of the page, not just a style.

| ID | Component | What it is |
| :--- | :--- | :--- |
| `CMP-01` | **Archival Navigation Index** | nav.archival-nav with its five Roman-numeral anchors and .nav-divider glyphs. |
| `CMP-02` | **Gothic Masthead** | header.masthead: .edition-tag, the UnifrakturMaguntia h1, .subtitle, .motto-banner and .hero-actions (dispatch anchor plus the Print Parchment window.print() button). |
| `CMP-03` | **Wax Seal Crest** | .wax-seal-container: the layered-gradient .wax-seal monogram disc and .seal-caption. |
| `CMP-04` | **Section Header Rule** | The repeated .section-header: .section-numeral chip, blackletter h2 and gradient .section-rule. |
| `CMP-05` | **Illuminated Drop Cap** | .drop-cap-text with its crimson blackletter ::first-letter initial. |
| `CMP-06` | **Chronicle Timeline** | .chronicle-list/.chronicle-item: the crimson rail with marker glyphs, .role-title/.role-date/.role-org line and task bullets. |
| `CMP-07` | **Folio Ticket Card** | .folio-card: .folio-ticket-badge, h3, summary, .folio-tags chips and .folio-link footer. |
| `CMP-08` | **Apothecary Skill Pills** | The skills .apothecary-box: .skill-group-title plus .skill-pills/.skill-pill chips. |
| `CMP-09` | **Academy Ledger** | The education .apothecary-box: .edu-entry pairs of .edu-degree/.edu-school separated by dashed rules. |
| `CMP-10` | **Correspondence Dispatch Box** | footer.correspondence-box#dispatch: centred heading, availability copy, .contact-links row and .colophon. |
| `CMP-11` | **Print Parchment Stylesheet** | The @media print block that drops the stone backdrop, frames the sheet and hides .hero-actions/.archival-nav. |

---

## Design Language

The template is a single manuscript sheet floating on a dark stone page. One `main.manuscript` container holds everything: an archival index row of Roman-numeral links, a masthead with a folio edition number, then five numbered sections separated by engraved horizontal rules. Every element is drawn with double lines, hairline borders and small-caps tracking, so the page reads as letterpress rather than as an app. Nothing is flat: parchment is a layered radial and linear gradient, the wax seal uses inset and outset shadows to look embossed, and the navigation chips sit on brass borders.

Colour never leaves the palette of an old book and its fittings. Parchment is the paper, castle stone is the desk it lies on, crimson wax is the only hot colour and is therefore reserved for seals and accents, and antique brass is the metal used for badges and rules. Type does the rest of the work: UnifrakturMaguntia is the voice of the banner, Cinzel Decorative is the engraver's hand for headings and dates, and Cormorant Garamond is the reading face.

There is no script in the page, so interactions are native: anchor links between sections and one `window.print()` button. The printed rules drop the dark backdrop, replace the paper shadow with a 2px black frame, and hide the hero actions and navigation index so the sheet prints as a document.

| Token | Hex | Used for |
| :--- | :--- | :--- |
| Parchment Light | `#F3E8D2` | The top of the manuscript gradient where light falls on the page. |
| Parchment Shade | `#CBB389` | The lower and outer edges of the same gradient, reading as aged vellum. |
| Castle Stone | `#120E0B` | The full-page backdrop that frames the manuscript sheet. |
| Ink Wash | `#1D1610` | Body text and the darker letterpress rules. |
| Crimson Wax | `#7A1419` | The embossed seal, primary borders, section rules and button hover states. |
| Wax Highlight | `#9E1B22` | The raised lamination inside the seal and the hover tint of primary actions. |
| Antique Brass | `#B88A2E` | Date badges, folio links, the secondary button frame and engraved dividers. |
| Brass Metallic | `#DBB053` | The brightest metal in the gradient on rules, nav dividers and hover accents. |

**Typography.** UnifrakturMaguntia (blackletter) for the masthead and section headings, Cinzel Decorative (engraved capitals with swash) for indices, role titles and dates, and Cormorant Garamond (a classical literary serif) for all reading copy, set with generous leading and an illuminated drop cap on the summary.

**Density.** Consumer and editorial: few elements per section, wide margins, and rules that do the work a border would do in an app. Mobile collapses the about and two-column grids to a single column and keeps the navigation centred.

---

## Visual & Material Translation

| Reference Element | Visual / Material Attribute | UI System Translation |
| :--- | :--- | :--- |
| **Moodboard collage** | Torn edges, layered scraps, overlapping stickers and ribbons | A single `manuscript` sheet whose sections are stacked plates of content rather than cards with shadows |
| **Wax seals** | Deep red disc with an embossed monogram and a raised rim | `.wax-seal` built from layered radial gradients and inset/outset shadows carrying the initials of the person |
| **Blackletter title** | Heavy gothic capitals with flourishes | `h1` and section `h2` in UnifrakturMaguntia, sized so the name reads as a book plate |
| **Engraved lettering** | Thin carved capitals with swashes | Cinzel Decorative for the archival index, role titles and brass-framed date badges |
| **Platform tickets and transit tags** | Small dated rectangles with a category stamp | Each folio is a `.folio-card` with a `.folio-ticket-badge` such as "Platform - 01" above the title |
| **Red and black banner ribbon** | A repeating ribbon with white letters | Numeric `section-numeral` blocks beside each section heading |
| **Parchment texture** | Warm paper with visible light falloff | The body gradient from parchment light to parchment shade, with castle stone behind it |
| **Print edition** | A ruled, border-framed leaf | The `@media print` block that drops the backdrop and frames the sheet for paper |

---

## Reference Material

Both moodboard images live beside this README:

![Harry Potter moodboard](references/harry-potter-moodboard.jpg)

- `harry_potter_moodboard_ui/references/harry-potter-moodboard.jpg`: the vertical collage that was supplied as the brief. It carries the crimson wax seals, the 9¾ platform roundel, the Hogwarts Express and Hogsmeade ticket stubs, the Gryffindor crest and scarves, and the gold-on-black title lettering.
- `harry_potter_moodboard_ui/references/harry-potter-collage.jpg`: a taller version of the same collage with the same material vocabulary, including the "I solemnly swear" banner and the address label, used for crop details.

---

## Files

- `index.html`: the entire resume and portfolio template, masthead, five sections, wax seal, folio cards, skills and academy columns, correspondence footer, responsive rules and the print stylesheet.
- `references/harry-potter-moodboard.jpg`: the supplied collage.
- `references/harry-potter-collage.jpg`: the taller collage variant.