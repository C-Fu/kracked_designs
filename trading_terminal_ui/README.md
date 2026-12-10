# Trading Terminal

A single-page, interactive trading workstation: a marquee ticker tape, a watchlist table, a candlestick chart with volume bars and timeframe tabs, an order-book ladder, a time-and-sales prints table, an order ticket with validation, a positions blotter with a reachable empty state, a headline feed and a command line with a function-key strip, all on a near-black amber-and-green grid with hairline rules and a faint CRT scanline overlay. The market is simulated: every quote comes from a seeded generator, and nothing on the page is real market data or investment advice.

---

## Original Prompt

> "Generate a multi-panel trading terminal as one self-contained HTML page: a ticker tape, watchlist, candlestick chart, order book ladder, time and sales prints, an order ticket, a positions blotter, a news feed and a command line with function keys on a near-black amber-and-green grid, with clear separation between UI components for AI reference."

> ⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.

---

## Design Language & System

The page is a dense market-data terminal: a near-black ground, panel fills a barely-lifted green-black, hairline olive rules, amber for selection and the primary action, green for positive values and the focus ring, and red only as an in-page constant for negative quotes and flashes. Every region is a hard-cornered bordered panel with a stencilled component tag, so the page reads as a mosaic of small instruments rather than a web app. All state lives in page memory; the mockup never reaches outside its own document.

### Colour Tokens

| Token | Hex | Role |
| :--- | :--- | :--- |
| `background` | `#050505` | Terminal ground, input fields, chart well. |
| `surface` | `#101410` | Panel fills, table rows, ticket fields, book ladder. |
| `border` | `#5A6457` | Panel rules, table borders, input outlines, hairline dividers. |
| `text` | `#EDEFE9` | Quotes, headings, labels, command echo. |
| `textMuted` | `#9AA396` | Secondary columns, timestamps, captions, micro-labels. |
| `accent` | `#FFB000` | Selected symbol, highlight rows, primary call-to-action, command prompt, ticker symbols. |
| `accentAlt` | `#2BD96B` | Focus ring, secondary selected state, positive sparkline and up quotes. |
| `radius` | `0` | Hard terminal corners: no rounding anywhere. |
| `fontSans` | `"Chivo Mono", Consolas, monospace` | Labels, headings, panel titles, prose (the sans role is itself a mono). |
| `fontMono` | `"JetBrains Mono", Consolas, monospace` | All quotes, tables, the ticket, the book ladder and the command line. |

In-page non-token colours: up green `#2BD96B`, down red `#FF4D4D` (5.0:1 on the ground), flash-up `rgba(43,217,107,0.18)`, flash-down `rgba(255,77,77,0.18)`. Direction always carries a `▲/▼` glyph and a signed value; colour is never the only carrier of meaning.

### Type

Two mono families only, in two weights each: Chivo Mono 400/600 carries the interface voice (panel titles, labels, the single page heading, prose), JetBrains Mono 400/700 carries every number that can change (quotes, tables, ladder prices, ticket totals, prints) with tabular numerals so columns do not jitter. Exactly three sizes are in use: 10px uppercase micro-labels with `0.08em` letter-spacing, 12px table and body data, and 16px for the selected symbol and the account values. Nothing is below 10px.

### Density & Materials

Enterprise density: many small instruments packed into one screen, separated by hairlines rather than whitespace, with 4/8/12/16px spacing steps. The materials are flat near-black glass: no gradients beyond depth bars, no rounded cards, no shadows except the flash tints and the amber selection edge. A pointer-transparent CRT scanline layer sits over the instruments as glass, without blocking any control.

---

## Visual & Material Translation

| Market workstation element | Visual attribute | UI translation |
| :--- | :--- | :--- |
| Ticker tape | Continuous symbol / last / change stream | CSS marquee at 30s linear, duplicated track, static horizontal scroll under reduced motion and below 640px. |
| Quote monitor / watchlist | Rows of symbols with last, change, percent, volume | Selectable table rows with per-row sparkline; clicking a row re-keys every linked panel. |
| Candlestick chart | OHLC bars over volume | Inline SVG candles seeded per symbol and timeframe, a dashed last-price line, and 1m/5m/1D density tabs. |
| Order book ladder | Bid/ask depth with sizes | Button rows with depth bars anchored left for asks and right for bids; a spread line holds the last price. |
| Time & sales | Rolling prints of time, price, size, side | Newest-first table filtered to the selected symbol, capped and re-keyed on selection. |
| Order ticket | Side, quantity, limit/market, notional | Validated form: whole-number quantity and notional within buying power, with an inline rejection line tied via `aria-describedby`. |
| Positions blotter | Position, average cost, P&L, exposure | Starts empty with the documented empty state; a fill adds a row, marks it to the live quote and announces politely. |
| Function-key strip | F1..F8 mechanical keys | Real labelled buttons (help overlay, side, symbol, chart, ticket, news, two-step cancel-all) with matching document shortcuts. |
| Command line | Symbol lookup prompt | `>` prompt with a labelled input, `EXEC`, and a `role="status"` echo (`SYMBOL NOT FOUND` for unknown input). |

This is a design study with simulated quotes: the market vocabulary is used for atmosphere, and no real-world accuracy or trading function is claimed.

---

## Key Features & Isolated UI Components

Every major region carries an explicit hook and a matching accessible name, so the page can be parsed section by section:

1. **`CMP-01 // TICKER_TAPE` (Ticker tape)**
   - Full-width marquee of symbol, last and signed change; the duplicate half is hidden from assistive technology.
   - Becomes a static horizontal scroll under reduced motion and below 640px.

2. **`CMP-02 // ACCOUNT_HEADER` (Account header)**
   - The page's single `h1`, NAV, buying power, day P&L and the seeded-session label.
   - NAV and P&L are recomputed from cash plus marked positions after every tick and fill.

3. **`CMP-03 // WATCHLIST` (Watchlist)**
   - Six symbols with last, change, percent, volume and a sparkline; the selected row carries an amber edge and `aria-pressed` on its symbol button.
   - Clicking a row selects the symbol across the chart, book, prints and ticket.

4. **`CMP-04 // PRICE_CHART` (Price chart)**
   - Inline SVG candles with volume bars, four horizontal price rules and a dashed last-price line.
   - Timeframe tabs (1m/5m/1D) redraw candle density; the latest candle follows every tick for the selected symbol.

5. **`CMP-05 // ORDER_BOOK` (Order book)**
   - Five ask and five bid levels with depth bars and a spread row carrying the last price.
   - Clicking a level pre-fills the ticket's side and limit price and focuses quantity.

6. **`CMP-06 // TIME_AND_SALES` (Time and sales)**
   - Newest-first prints (time, price, size, side) filtered to the selected symbol, with the price coloured by side.
   - Appends on every tick and on every fill; re-keyed when the symbol changes.

7. **`CMP-07 // ORDER_TICKET` (Order ticket)**
   - Side and order-type segmented controls, quantity and limit inputs, live notional and buying power.
   - `SUBMIT ORDER` is the single primary action; invalid input shows the documented rejection line in an alert region.

8. **`CMP-08 // POSITIONS_BLOTTER` (Positions blotter)**
   - Starts at `NO POSITIONS` with the documented body copy; a fill replaces it with a marked table of position, average cost, last, P&L and exposure.
   - Fills announce through a polite live region.

9. **`CMP-09 // NEWS_FEED` (News feed)**
   - Static simulated headlines with ticker code and timestamp; the focus target of the F7 key.

10. **`CMP-10 // COMMAND_LINE` (Command line)**
    - Labelled `>` prompt with `EXEC`, a `role="status"` echo and eight real function-key buttons.
    - `AAPL` or F4 selects a symbol, unknown input echoes `SYMBOL NOT FOUND`, F1 opens the help dialog and F8 runs the two-step cancel-all confirmation.

---

## Reference Material

There is no reference material for this theme: it was authored from the planned concept row and the phase UI-SPEC brief, with no image or media reference on disk.

---

## Files

- `index.html` — the complete single-file trading terminal: markup, instrument CSS and the inline seeded state/rendering script.

---

## Notes

- `SUBMIT ORDER` is the single primary call-to-action; every other control is a secondary instrument control.
- The market is simulated and seeded: quotes drift deterministically from a fixed seed every 1.8s, and the README and page both say so - no real market data and no investment advice.
- The empty state is reachable: the blotter is empty at load, and the help overlay has a documented close path (button or Escape).
- Ticks flash for 300ms via an `aria-hidden` overlay; under `prefers-reduced-motion` the marquee becomes a static scroll, the flash holds one step and returns, and the chart still updates (data, not motion).
- All state is page memory only: no storage, no history writes and no parent-frame access, so the page is safe inside the catalogue viewer iframe.
