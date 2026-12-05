# Phase 4, Plan 03 — Discovery and degradation

**Status:** Complete

## Verified discovery

Run in the browser against the generated page:

| Control | Setting | Visible themes | Correct? |
|---|---|---|---|
| Density | All | 21 | yes |
| Density | consumer | 6: `gundam_ui`, `harry_potter_moodboard_ui`, `metro_ui`, `shoes_ui`, `yumeroom_ui`, `appliance_ui` | yes, 6 + 15 = 21 |
| Density | enterprise | 15 | yes |
| Tag | `star-wars` | `first_order_ui`, `imperial_ui` | yes |
| Search | `negative space` | `gundam_ui`, `yumeroom_ui`, `appliance_ui` | yes — matched inside prompts |

The search hits are the point: `negative space` appears in no title, no tag and no
subtitle of those three. It is a phrase from the prompts, so search is reading
prompt text, not just metadata.

Filters compose: density narrows, then tag narrows within it, then the text query
narrows again.

## Prompt access

Every card carries three links that need no preview:

- **Open ↗** — the mockup itself, in a new tab.
- **README ↗** — the theme's documentation, whose `## Original Prompt` heading is the
  anchor the viewer's **Prompt** button targets.
- **Copy prompt** — one click to the clipboard.

Copy uses `navigator.clipboard` when available and falls back to a hidden textarea
and `execCommand('copy')`, then to `window.prompt()` as a last resort. That matters
because the Clipboard API is unavailable on insecure origins and in older embedded
webviews, which is exactly where someone might open a shared link.

## No JavaScript

`<noscript>` renders a plain list: every mockup page and every README as a real
`<a href>`. The cards themselves are static markup, so they are servable with
scripting disabled; only the preview overlay needs it.

## Mobile

The stylesheet collapses the grid to one column below 640 px and removes the viewer
padding and rounding so a preview can fill the screen. Measured at 1140 px the grid
is three columns with no horizontal overflow (`scrollWidth 1125 <= innerWidth`). The
390 px single-column rule was checked by reading the emitted media query, **not** on
a physical device — recorded honestly rather than claimed.
