/**
 * The atlas page renderer for kracked_designs.
 *
 * One card per live theme, in manifest order: the design-system atlas is the
 * comparison surface for the ten-token contract, rendered from themes.json and
 * mockups.json and committed as atlas.html. Registration lives in
 * artifacts.mjs (ROOT_GENERATED_NAMES + expectedArtifacts), so `generate`
 * writes the page and `generate --check` byte-compares it.
 *
 * Pure and deterministic: no disk, no Date, no locale compare, no randomness.
 * Same inputs -> same bytes, LF only. The page ships no script - every card is
 * server-rendered.
 */

import { esc, GENERATED_MARK } from './html.mjs';
import { SHARED_LINK_CSS } from './reader.mjs';
import { liveThemeMockups, renderPageThemeCss, themeEntries } from './themes.mjs';

/**
 * Every `.atlas-*` rule for the elements the atlas renders, copied value for
 * value from the 47-UI-SPEC Reference Stylesheet. Tokens are `--kd-*` chrome
 * only in this plan; the chip, palette and metadata rules join this same
 * string when the card anatomy grows. Never change a value already declared.
 */
export const ATLAS_CSS = `.atlas-head{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 16px;padding-bottom:8px;border-bottom:1px solid var(--kd-border)}
.atlas-count{font-family:var(--kd-font-mono);font-size:12px;line-height:1.5;color:var(--kd-text-muted)}
.atlas-intro{margin:16px 0 0;font-size:14px;line-height:1.5;color:var(--kd-text-muted);max-width:78ch}
.atlas-intro .atlas-badge{margin:0 2px}
.atlas-grid{display:grid;gap:16px;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));margin:16px 0 0;padding:0;list-style:none}
.atlas-card{display:flex;flex-direction:column;gap:8px;min-width:0;padding:16px;background:var(--kd-surface);border:1px solid var(--kd-border);border-radius:var(--kd-radius);scroll-margin-top:16px}
.atlas-card:target{border-color:var(--kd-accent)}
.atlas-card-head{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 8px;min-width:0}
.atlas-card-title{margin:0;font-size:16px;font-weight:600;line-height:1.3;overflow-wrap:break-word}
.atlas-badge{padding:1px 6px;border:1px solid var(--kd-border);border-radius:calc(var(--kd-radius) / 2);font-family:var(--kd-font-mono);font-size:12px;line-height:1.5;letter-spacing:.08em;text-transform:uppercase;color:var(--kd-text-muted);white-space:nowrap}
.atlas-slug{flex:1 1 100%;margin:0;font-family:var(--kd-font-mono);font-size:12px;line-height:1.5;color:var(--kd-text-muted);overflow-wrap:anywhere}
.atlas-empty{margin:16px 0 0;padding:24px;background:var(--kd-surface);border:1px dashed var(--kd-border);border-radius:var(--kd-radius)}
.atlas-empty-heading{margin:0 0 8px;font-size:14px;font-weight:600;line-height:1.3;color:var(--kd-text)}
.atlas-empty p{margin:0;font-size:14px;line-height:1.5;color:var(--kd-text-muted)}
.atlas-empty a{color:var(--kd-accent)}`;

/**
 * Page-shell CSS: the house shell for a keyless page, tokens only. The back
 * link carries the shared rule exactly once (D-01/D-02 - every generated HTML
 * artifact does), so the 44px target is declared in reader.mjs only and this
 * page adds just its dotted underline. The responsive rule is deliberately not
 * here - the style block ends with RESPONSIVE_CSS so the grid override always
 * follows the grid declaration.
 */
const PAGE_CSS = `*{box-sizing:border-box}
body{margin:0;background:var(--kd-background);color:var(--kd-text);font-family:var(--kd-font-sans);line-height:1.5}
a{color:var(--kd-accent)}
a:focus-visible{outline:2px solid var(--kd-accent-alt);outline-offset:4px}
.page{max-width:1180px;margin:0 auto;padding:24px 24px 48px}
h1{font-size:32px;font-weight:600;line-height:1.2;margin:8px 0;overflow-wrap:break-word}
.subtitle{font-size:16px;line-height:1.5;color:var(--kd-text-muted);margin:0 0 8px;max-width:78ch;overflow-wrap:break-word}
.page-foot{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center;margin:32px 0 0;font-size:14px;line-height:1.5}
${SHARED_LINK_CSS}
.back{border-bottom:1px dotted currentColor}`;

/**
 * The one responsive rule (47-UI-SPEC Responsive Behaviour): at 640px and
 * below the page padding tightens and the grid collapses to one column, so
 * the 340px minimum track can never overflow a 320px viewport.
 */
const RESPONSIVE_CSS = '@media (max-width:640px){.page{padding:16px 16px 48px}.atlas-grid{grid-template-columns:1fr}}';

/**
 * One card: the theme's title, its manifest density badge and its slug. The
 * attribute order `class` then `id` is part of the contract the atlas tests
 * match.
 */
function renderCard(entry, mockup) {
  return `<li class="atlas-card" id="${esc(entry.key)}"><header class="atlas-card-head"><h2 class="atlas-card-title">${esc(entry.title)}</h2><span class="atlas-badge">${esc(mockup.density)}</span><code class="atlas-slug">${esc(entry.key)}/</code></header></li>`;
}

/**
 * Render the full atlas page under the default page theme.
 *
 * `themeFile` is the loadThemes result; the page is keyless, so the theme
 * block lands under `:root` and the page never declares a private one. Cards
 * follow themeEntries() order (manifest order, never object-key iteration);
 * density comes from the manifest entry matched by folder, never by array
 * position.
 */
export function renderAtlasPage(manifest, themeFile) {
  const entries = themeEntries(manifest, themeFile);
  const byKey = new Map(liveThemeMockups(manifest).map((entry) => [entry.folder, entry]));
  const effectCss = renderPageThemeCss(themeFile);

  const grid =
    entries.length === 0
      ? `<div class="atlas-empty"><h2 class="atlas-empty-heading">No themes to compare yet</h2><p>Every live theme gets a card here. <a href="index.html">Browse the catalogue</a> or the <a href="upcoming.html">Upcoming shelf</a> to see what exists.</p></div>`
      : `<ul class="atlas-grid">${entries
          .map((entry) => renderCard(entry, byKey.get(entry.key)))
          .join('')}</ul>`;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Design-system atlas — kracked_designs</title>
<meta name="description" content="The design-system atlas: every live theme's ten tokens, palette, effect signature, typography, radius and density on one card, in catalogue order.">
<!-- ${GENERATED_MARK} from themes.json and mockups.json. Edit the data, not this file. -->
<style>
${PAGE_CSS}
${effectCss ? `${effectCss}\n` : ''}${ATLAS_CSS}
${RESPONSIVE_CSS}
</style>
</head>
<body>
<main class="page">
<p><a class="back" href="index.html"><span aria-hidden="true">&#8592;</span> Back to catalogue</a></p>
<header>
<h1 id="atlas-heading">Design-system atlas</h1>
<p class="subtitle">Every live theme as one card, in catalogue order: ten tokens, palette, effect signature, type stack, radius and density.</p>
</header>
<section class="atlas" aria-labelledby="atlas-heading">
<div class="atlas-head"><span class="atlas-count">${entries.length} themes · 10 tokens each</span></div>
<p class="atlas-intro">Chips follow the token order. Colour chips paint their own token and take their label from the better-contrast of text or background, measured by the engine; radius and font chips show values with a dashed outline.</p>
<p class="atlas-intro">Density: <span class="atlas-badge">consumer</span> <span class="atlas-badge">enterprise</span></p>
${grid}
</section>
<footer class="page-foot"><a href="index.html"><span aria-hidden="true">&#8592;</span> Back to the catalogue</a><span aria-hidden="true">·</span><a href="themes.json">themes.json <span aria-hidden="true">&#8599;</span></a></footer>
</main>
</body>
</html>
`;
}
