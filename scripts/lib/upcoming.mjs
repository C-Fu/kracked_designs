/**
 * The one Upcoming shelf renderer for kracked_designs.
 *
 * Both surfaces - the root catalogue shelf and the generated upcoming.html -
 * render from these same functions and this same stylesheet, so the two can
 * never disagree. Status is derived from the manifest by plannedEntries();
 * nothing here reads disk, stores status or writes history.
 *
 * Pure and deterministic: no Date, no locale compare, no randomness. Same
 * inputs -> same bytes, LF only.
 */

import { esc, GENERATED_MARK } from './html.mjs';
import { plannedEntries } from './planned.mjs';
import { renderPageThemeCss } from './themes.mjs';
import {
  READER_CSS,
  READER_CORE_JS,
  README_ROUTE_JS,
  inlineScript,
  readmeAnchorAttrs,
  readmeTemplateEntries,
  renderReaderShell,
  renderTemplateStore,
} from './reader.mjs';

/**
 * Every `.shelf-*` rule, shared by both surfaces (40-UI-SPEC Reference
 * Stylesheet). Tokens are `--kd-*` only; `--c` is the palette data carrier.
 * Page-local rules (`.shelf-root` placement, the `.page` shell) stay with the
 * pages and are not part of this string.
 */
export const SHELF_CSS = `.shelf-head{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 16px;padding-bottom:8px;border-bottom:1px solid var(--kd-border)}
.shelf-heading{margin:0;font-size:16px;font-weight:600;line-height:1.3}
.shelf-count{font-family:var(--kd-font-mono);font-size:12px;line-height:1.5;color:var(--kd-text-muted)}
.shelf-page-link{display:inline-flex;align-items:center;min-height:24px;margin-inline-start:auto;font-size:14px;line-height:1.5;color:var(--kd-accent);text-decoration:none;border-bottom:1px dotted currentColor}
.shelf-page-link:hover,.shelf-page-link:focus-visible{border-bottom-style:solid}

.shelf-meter{display:grid;gap:4px;max-width:480px;margin:16px 0 0}
.shelf-meter-label{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 16px;font-size:12px;line-height:1.5;color:var(--kd-text-muted)}
.shelf-meter-label span:last-child{font-family:var(--kd-font-mono)}
.shelf-meter-track{height:8px;overflow:hidden;background:var(--kd-surface);border:1px solid var(--kd-border);border-radius:calc(var(--kd-radius) / 2)}
.shelf-meter-fill{display:block;height:100%;background:var(--kd-accent)}

.shelf-strip{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;margin:16px 0 0;font-size:12px;line-height:1.5}
.shelf-strip-label{color:var(--kd-text-muted)}
.shelf-strip a{display:inline-flex;align-items:center;gap:4px;min-height:24px;color:var(--kd-accent);text-decoration:none;border-bottom:1px dotted currentColor}
.shelf-strip a:hover,.shelf-strip a:focus-visible{border-bottom-style:solid}
.shelf-strip-swatch{display:inline-flex;flex:none;overflow:hidden;border:1px solid var(--kd-border);border-radius:2px}
.shelf-strip-swatch span{display:block;width:6px;height:10px;background:var(--c)}
.shelf-strip-sep{color:var(--kd-text-muted)}

.shelf-legend{display:flex;flex-wrap:wrap;gap:4px 16px;margin:16px 0 0;padding:0;list-style:none;font-size:12px;line-height:1.5;color:var(--kd-text-muted)}
.shelf-legend li{display:inline-flex;align-items:center;gap:4px}

.shelf-badge{display:inline-flex;align-items:center;gap:4px;padding:1px 8px;border:1px solid var(--kd-border);border-radius:calc(var(--kd-radius) / 2);font-size:12px;font-weight:400;line-height:1.5;white-space:nowrap}
.shelf-badge::before{content:"";flex:none;width:6px;height:6px;border:1px solid currentColor;border-radius:50%}
.shelf-badge-planned{border-style:dashed;color:var(--kd-text-muted)}
.shelf-badge-seeded{color:var(--kd-accent);border-color:var(--kd-accent)}
.shelf-badge-seeded::before{background:var(--kd-accent)}
.shelf-badge-building{color:var(--kd-text);border-color:var(--kd-accent-alt)}
.shelf-badge-building::before{background:var(--kd-accent-alt);border-color:var(--kd-accent-alt)}

.shelf-grid{display:grid;gap:16px;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));margin:16px 0 0;padding:0;list-style:none}
.shelf-grid-detailed{grid-template-columns:repeat(auto-fill,minmax(300px,1fr))}
.shelf-card{display:flex;flex-direction:column;gap:8px;min-width:0;padding:16px;background:var(--kd-surface);border:1px solid var(--kd-border);border-radius:var(--kd-radius);scroll-margin-top:16px}
.shelf-card:target{border-color:var(--kd-accent)}
.shelf-card-main{display:flex;flex-direction:column;gap:8px;min-width:0;color:inherit;text-decoration:none}
a.shelf-card-main:hover .shelf-card-title,a.shelf-card-main:focus-visible .shelf-card-title{text-decoration:underline}
.shelf-card-title{margin:0;font-size:14px;font-weight:600;line-height:1.3;overflow-wrap:break-word}
.shelf-card-detailed .shelf-card-title{font-size:16px}
.shelf-slug{margin:0;font-family:var(--kd-font-mono);font-size:12px;line-height:1.5;color:var(--kd-text-muted);overflow-wrap:anywhere}
.shelf-card-sub{margin:0;font-size:14px;line-height:1.5;color:var(--kd-text-muted)}
.shelf-card-compact .shelf-card-sub{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.shelf-card-meta{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;margin-top:auto;font-size:12px;line-height:1.5}
.shelf-tags{display:flex;flex-wrap:wrap;gap:4px}
.shelf-tag{padding:1px 6px;border:1px dashed var(--kd-border);border-radius:calc(var(--kd-radius) / 2);font-size:12px;line-height:1.5;color:var(--kd-text-muted)}
.shelf-ref{display:inline-flex;align-items:center;min-height:24px;color:var(--kd-accent);font-size:12px;text-decoration:none;border-bottom:1px dotted currentColor}
.shelf-swatches{display:flex;height:24px;overflow:hidden;border:1px solid var(--kd-border);border-radius:calc(var(--kd-radius) / 2)}
.shelf-card-detailed .shelf-swatches{height:32px}
.shelf-sw{flex:1;background:var(--c)}
.shelf-sw + .shelf-sw{box-shadow:inset 1px 0 0 var(--kd-border)}
.shelf-chips{display:flex;flex-wrap:wrap;gap:4px;margin:0;padding:0;list-style:none}
.shelf-chip{padding:1px 6px;border:1px solid var(--kd-border);border-radius:calc(var(--kd-radius) / 2);font-family:var(--kd-font-mono);font-size:12px;line-height:1.5;color:var(--kd-text-muted);overflow-wrap:anywhere}

.shelf-empty{margin:16px 0 0;padding:24px;background:var(--kd-surface);border:1px dashed var(--kd-border);border-radius:var(--kd-radius)}
.shelf-empty-heading{margin:0 0 8px;font-size:14px;font-weight:600;line-height:1.3;color:var(--kd-text)}
.shelf-empty p{margin:0;font-size:14px;line-height:1.5;color:var(--kd-text-muted)}
.shelf-empty a{color:var(--kd-accent)}

.shelf a:focus-visible,.shelf [tabindex]:focus-visible,.shelf-ref:focus-visible{outline:2px solid var(--kd-accent-alt);outline-offset:2px}

@media (prefers-reduced-motion: no-preference) {
  .shelf-card { transition: border-color .15s ease; }
  .shelf-card:hover { border-color: var(--kd-accent-alt); }
}
@media (max-width:640px) {
  .shelf-grid,.shelf-grid-detailed{grid-template-columns:1fr}
  .shelf-page-link{margin-inline-start:0}
  .shelf-meter{max-width:none}
}`;

/** Legend rows in the fixed display order: badge kind, word and meaning. */
const LEGEND_ROWS = Object.freeze([
  Object.freeze(['planned', 'Planned', 'concept only']),
  Object.freeze(['seeded', 'Seeded', 'reference material exists']),
  Object.freeze(['building', 'Building', 'mockup in progress']),
]);

/** Deterministic total order for shipped themes: manifest order desc, then folder asc. */
function byNewestFirst(a, b) {
  return b.order - a.order || (a.folder < b.folder ? -1 : a.folder > b.folder ? 1 : 0);
}

/**
 * Derive everything both shelf surfaces display from the manifest and the
 * planned file. Pure: counts, meter percent, count summary and the
 * recently-shipped strip are computed, never hand-maintained.
 */
export function shelfModel(manifest, plannedFile) {
  const items = plannedEntries(manifest, plannedFile);
  // Live means status === 'live', not merely "catalogue-visible": a draft is a
  // Building shelf item (plannedEntries) and must not also count as live in the
  // meter or the recently-shipped strip. Manifest validation guarantees live
  // entries carry pages.
  const liveThemes = manifest.mockups.filter((entry) => entry.status === 'live');
  const live = liveThemes.length;
  const shelf = items.length;
  const total = live + shelf;
  const percent = total === 0 ? 0 : Math.round((live / total) * 100);
  const counts = { planned: 0, seeded: 0, building: 0 };
  for (const item of items) {
    if (item.status === 'Planned') counts.planned += 1;
    else if (item.status === 'Seeded') counts.seeded += 1;
    else if (item.status === 'Building') counts.building += 1;
  }
  const countSummary = [
    [counts.planned, 'planned'],
    [counts.seeded, 'seeded'],
    [counts.building, 'building'],
  ]
    .filter(([count]) => count > 0)
    .map(([count, word]) => `${count} ${word}`)
    .join(' · ');
  const recentlyShipped = [...liveThemes].sort(byNewestFirst).slice(0, 3);
  return { items, live, shelf, total, percent, counts, countSummary, recentlyShipped };
}

/** One shelf card: compact is an index entry linking to the page anchor; detailed is the target itself. */
function renderShelfCard(item, { detailed = false, referenceAttrs = '' } = {}) {
  const swatches = item.palette
    .map((hex) => `<span class="shelf-sw" style="--c:${esc(hex)}" title="${esc(hex)}"></span>`)
    .join('');
  const tags = item.tags.map((tag) => `<span class="shelf-tag">${esc(tag)}</span>`).join('');
  const badge = `<span class="shelf-badge shelf-badge-${esc(item.status.toLowerCase())}">${esc(item.status)}</span>`;
  const reference =
    detailed && item.status === 'Seeded'
      ? `<a class="shelf-ref" href="references/INDEX.md"${referenceAttrs}>Reference index <span aria-hidden="true">&#8599;</span></a>`
      : '';
  const chips =
    detailed && item.components.length > 0
      ? `<ul class="shelf-chips" aria-label="Planned components">${item.components
          .map((name) => `<li class="shelf-chip">${esc(name)}</li>`)
          .join('')}</ul>`
      : '';
  const title = detailed
    ? `<h2 class="shelf-card-title">${esc(item.title)}</h2>`
    : `<h3 class="shelf-card-title">${esc(item.title)}</h3>`;
  const identity = `<div class="shelf-swatches" aria-hidden="true">${swatches}</div>${title}<code class="shelf-slug">${esc(item.id)}/</code><p class="shelf-card-sub">${esc(item.subtitle)}</p>`;
  const main = detailed
    ? `<div class="shelf-card-main">${identity}</div>`
    : `<a class="shelf-card-main" href="upcoming.html#${esc(item.id)}">${identity}</a>`;
  const meta = `<div class="shelf-card-meta">${badge}<span class="shelf-tags">${tags}</span>${reference}</div>`;
  const tabindex = detailed ? ' tabindex="-1"' : '';
  const tier = detailed ? 'shelf-card-detailed' : 'shelf-card-compact';
  return `<li class="shelf-card ${tier}" id="${esc(item.id)}"${tabindex}>${main}${meta}${chips}</li>`;
}

/**
 * Render the shelf body: head, meter, recently-shipped strip, legend and the
 * card grid (or the permanent empty state). The caller supplies the section
 * wrapper. `detailed` switches the upcoming.html tier; `pageHref` is the root
 * page link target; `referenceAttrs` is the reader-aware attribute string for
 * the Seeded reference link.
 */
export function renderShelf(model, opts = {}) {
  const { detailed = false, pageHref = 'upcoming.html', referenceAttrs = '' } = opts;
  const count = model.countSummary
    ? `<span class="shelf-count">${esc(model.countSummary)}</span>`
    : '';
  const head = detailed
    ? `<div class="shelf-head">${count}</div>`
    : `<div class="shelf-head"><h2 class="shelf-heading" id="upcoming-heading">Upcoming themes</h2>${count}<a class="shelf-page-link" href="${esc(pageHref)}">Open the Upcoming page <span aria-hidden="true">&#8594;</span></a></div>`;

  const meter =
    model.total === 0
      ? ''
      : `<div class="shelf-meter"><div class="shelf-meter-label"><span>Themes live</span><span>${model.live} / ${model.total}</span></div><div class="shelf-meter-track" role="progressbar" aria-label="Themes live" aria-valuemin="0" aria-valuemax="${model.total}" aria-valuenow="${model.live}" aria-valuetext="${model.live} of ${model.total} themes live"><span class="shelf-meter-fill" style="width:${model.percent}%"></span></div></div>`;

  const stripItems = model.recentlyShipped.map((entry) => {
    const palette = Array.isArray(entry.palette) ? entry.palette.slice(0, 3) : [];
    const mini = palette.map((hex) => `<span style="--c:${esc(hex)}"></span>`).join('');
    return `<a href="${esc(entry.folder)}/" target="_blank" rel="noopener"><span class="shelf-strip-swatch" aria-hidden="true">${mini}</span>${esc(entry.title)} <span aria-hidden="true">&#8599;</span></a>`;
  });
  const strip =
    stripItems.length === 0
      ? ''
      : `<p class="shelf-strip"><span class="shelf-strip-label">Latest in the catalogue:</span>${stripItems.join('<span class="shelf-strip-sep" aria-hidden="true">·</span>')}</p>`;

  const legend =
    model.shelf === 0
      ? ''
      : `<ul class="shelf-legend">${LEGEND_ROWS.map(
          ([kind, word, meaning]) =>
            `<li><span class="shelf-badge shelf-badge-${kind}">${word}</span> ${meaning}</li>`,
        ).join('')}</ul>`;

  const emptyTag = detailed ? 'h2' : 'h3';
  const empty = detailed
    ? `<div class="shelf-empty"><${emptyTag} class="shelf-empty-heading">No themes are planned right now</${emptyTag}><p>Every concept in the pipeline has shipped. <a href="index.html">Browse the catalogue</a> or the <a href="components.html">component index</a>.</p></div>`
    : `<div class="shelf-empty"><${emptyTag} class="shelf-empty-heading">Every planned theme is live</${emptyTag}><p>Nothing is waiting in the pipeline. <a href="#grid">Browse the catalogue grid</a></p></div>`;

  const grid =
    model.items.length === 0
      ? empty
      : `<ul class="shelf-grid${detailed ? ' shelf-grid-detailed' : ''}">${model.items
          .map((item) => renderShelfCard(item, { detailed, referenceAttrs }))
          .join('')}</ul>`;

  return [head, meter, strip, legend, grid].filter((block) => block !== '').join('\n');
}

/**
 * Page-shell CSS for upcoming.html: tokens only, page-local rules only. The
 * shelf rules come from SHELF_CSS; the drawer styles from READER_CSS.
 */
const PAGE_CSS = `*{box-sizing:border-box}
body{margin:0;background:var(--kd-background);color:var(--kd-text);font-family:var(--kd-font-sans);line-height:1.5}
a{color:var(--kd-accent)}
a:focus-visible{outline:2px solid var(--kd-accent-alt);outline-offset:4px}
.page{max-width:1180px;margin:0 auto;padding:24px 24px 48px}
h1{font-size:32px;font-weight:600;line-height:1.2;margin:16px 0 8px;overflow-wrap:break-word}
.subtitle{font-size:16px;line-height:1.5;color:var(--kd-text-muted);margin:0 0 16px;overflow-wrap:break-word}
.page-foot{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center;margin:32px 0 0;font-size:14px;line-height:1.5}
@media (max-width:640px){.page{padding:16px 16px 48px}}`;

/**
 * Render the full upcoming.html page: the detailed shelf, plus the README
 * reader when - and only when - a Seeded card exists (its reference link is
 * the only markdown link on the page). Keyless: always the default theme.
 */
export function renderUpcomingPage(manifest, plannedFile, themeFile, readmes = {}) {
  const model = shelfModel(manifest, plannedFile);
  const effectCss = renderPageThemeCss(themeFile);
  const hasSeeded = model.items.some((item) => item.status === 'Seeded');
  const entries = hasSeeded
    ? readmeTemplateEntries(['references'], readmes, {
        linkBaseFor: () => 'references',
        rawFor: () => 'references/INDEX.md',
      })
    : [];
  const baked = new Set(entries.map((e) => e.key));
  const referenceAttrs = readmeAnchorAttrs('references', '', baked);
  const readerRegion =
    entries.length > 0
      ? `${renderTemplateStore(entries)}
${renderReaderShell()}
${inlineScript(READER_CORE_JS, README_ROUTE_JS)}`
      : '';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Upcoming themes — kracked_designs</title>
<meta name="description" content="The Upcoming shelf: planned, seeded and building themes for kracked_designs, with palettes, tags and planned components.">
<!-- ${GENERATED_MARK} from planned-themes.json and mockups.json. Edit the data, not this file. -->
<style>
${PAGE_CSS}
${effectCss ? `${effectCss}\n` : ''}${SHELF_CSS}
${READER_CSS}
</style>
</head>
<body>
<main class="page">
<p><a class="back" href="index.html"><span aria-hidden="true">&#8592;</span> Back to catalogue</a></p>
<header>
<h1 id="upcoming-heading">Upcoming themes</h1>
<p class="subtitle">Every concept queued for the catalogue, with its palette, tags and planned components. Status follows the manifest - there are no dates here.</p>
</header>
<section class="shelf" aria-labelledby="upcoming-heading">
${renderShelf(model, { detailed: true, referenceAttrs })}
</section>
<footer class="page-foot"><a href="index.html"><span aria-hidden="true">&#8592;</span> Back to catalogue</a><span aria-hidden="true">·</span><a href="planned-themes.json">planned-themes.json <span aria-hidden="true">&#8599;</span></a></footer>
</main>
${readerRegion}
</body>
</html>
`;
}
