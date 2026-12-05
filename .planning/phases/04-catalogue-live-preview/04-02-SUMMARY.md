# Phase 4, Plan 02 — Preview, traversal, routing

**Status:** Complete

## Verified over real HTTP

The in-app browser's `oc-preview:` shim rewrites the URL and drops `location.hash`,
so a cold deep link cannot be exercised there. All routing checks were therefore run
against a plain static server on `http://localhost:8341`, which is how Pages serves
the same files.

| Scenario | Expected | Observed |
|---|---|---|
| Cold load `#/wipeout_ui/dark-mode.html` | open the dark variant | `frame.src = wipeout_ui/dark-mode.html`, title `… · Dark Mode` |
| Cold load `#/imperial_ui` (no page) | resolve to the default page | `frame.src = imperial_ui/index.html` |
| Click a card | open, hash updated, scroll locked | `#/cyberpunk_ui`, `body.overflow = hidden` |
| Next | next theme in manifest order | `#/first_order_ui` |
| Back | return to the previous preview | `#/cyberpunk_ui`, viewer still open |
| Back again | close and restore scroll | viewer closed, `body.overflow = ""` |
| Console | no errors | 0 errors across every step |

## The iframe inside the viewer

A screenshot of `#/imperial_ui` shows the mockup itself rendering and responding:
the Imperial console's nav and KDM Deflector Dome tooltip are live **inside** the
catalogue frame. That is the "interactive preview" criterion, not just a picture.

## Fullscreen

`requestFullscreen()` is called on `#viewer-wrap`, never on the iframe, so the
Prev / Next / Fullscreen / Close chrome stays reachable while fullscreen. A rejected
promise falls back to opening the mockup in a new tab, which is what iOS Safari
before 16.4 and some embedded webviews need. The automated checks can confirm the
code path (`wrap.requestFullscreen`, absence of `frame.requestFullscreen`, the
fallback) but cannot trigger a real fullscreen transition without a user gesture;
that is stated as a limitation rather than claimed as verified.

## Cleanup on close

Closing removes the iframe `src` rather than hiding it, so a mockup's `setInterval`
ticks and Web Audio envelopes stop instead of running invisibly. That is the
difference between a viewer and a leak.
