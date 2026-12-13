/**
 * Catalogue page generation for kracked_designs.
 *
 * The root `index.html` is generated from `mockups.json` and nothing else, so
 * the page can never disagree with the tree. The output is deterministic: the
 * same manifest always produces byte-identical HTML, which is what makes
 * `--check` a meaningful gate.
 *
 * Pure module: `renderCatalogue(manifest)` returns a string. The CLI writes it.
 */

import { esc, GENERATED_MARK } from './html.mjs';
import { renderDeclarations, renderPageThemeCss, validateTheme } from './themes.mjs';
import {
  READER_CSS,
  renderReaderShell,
  renderTemplateStore,
  inlineScript,
  READER_CORE_JS,
  parseHash,
  readmeTemplateEntries,
  readmeAnchorAttrs,
} from './reader.mjs';
import { SHELF_CSS, renderShelf, shelfModel } from './upcoming.mjs';
import { EMPTY_PLANNED_FILE } from './planned.mjs';

/** A mockup page path relative to the repo root, with forward slashes. */
function pagePath(entry, page) {
  return `${entry.folder}/${page.path}`.replace(/\\/g, '/');
}

/** The pages a visitor can preview for an entry, default first. */
function orderedPages(entry) {
  const pages = [...entry.pages];
  pages.sort((a, b) => (b.default ? 1 : 0) - (a.default ? 1 : 0));
  return pages;
}

/* --------------------------------------------------------------------------
 * Specimen plates. Every theme is drawn as a patch of terrain: fields of its
 * own palette under a contour overlay. Deterministic from the folder name, so
 * the same manifest always yields the same sheet.
 * ------------------------------------------------------------------------ */

function hashString(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Small deterministic PRNG (mulberry32) seeded from a string hash. */
function prng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function luminance(hex) {
  const value = String(hex).replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(value)) return 0.5;
  const channel = (i) => {
    const c = parseInt(value.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
}

/** A closed Catmull-Rom spline through the points, as a bezier path. */
function smoothClosed(points) {
  const n = points.length;
  const f = (v) => v.toFixed(1);
  let d = `M${f(points[0][0])} ${f(points[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = points[(i - 1 + n) % n];
    const p1 = points[i];
    const p2 = points[(i + 1) % n];
    const p3 = points[(i + 2) % n];
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return `${d}Z`;
}

function terrainSvg(entry) {
  const rnd = prng(hashString(entry.folder));
  const W = 168;
  const H = 76;
  const palette = entry.palette.length ? entry.palette : ['#8B93A8'];
  const ink = palette.reduce((sum, hex) => sum + luminance(hex), 0) / palette.length > 0.45 ? '#0A0C0F' : '#EDF2F6';

  let fields = '';
  const mode = Math.floor(rnd() * 3);
  if (mode === 0) {
    let x = 0;
    let i = 0;
    while (x < W) {
      const w = 20 + rnd() * 44;
      fields += `<rect x="${x.toFixed(1)}" y="0" width="${Math.min(w, W - x).toFixed(1)}" height="${H}" fill="${esc(palette[i % palette.length])}"/>`;
      x += w;
      i++;
    }
  } else if (mode === 1) {
    let y = 0;
    let i = 0;
    while (y < H) {
      const h = 10 + rnd() * 22;
      fields += `<rect x="0" y="${y.toFixed(1)}" width="${W}" height="${Math.min(h, H - y).toFixed(1)}" fill="${esc(palette[i % palette.length])}"/>`;
      y += h;
      i++;
    }
  } else {
    fields += `<rect x="0" y="0" width="${W}" height="${H}" fill="${esc(palette[0])}"/>`;
    const bx = W * (0.08 + rnd() * 0.36);
    const bw = W * (0.28 + rnd() * 0.4);
    fields += `<rect x="${bx.toFixed(1)}" y="0" width="${bw.toFixed(1)}" height="${H}" fill="${esc(palette[1 % palette.length])}"/>`;
    if (palette.length > 2) {
      fields += `<rect x="0" y="${(H * (0.48 + rnd() * 0.24)).toFixed(1)}" width="${W}" height="${(H * 0.2).toFixed(1)}" fill="${esc(palette[2 % palette.length])}"/>`;
    }
  }

  const cx = W * (0.4 + rnd() * 0.24);
  const cy = H * (0.44 + rnd() * 0.2);
  const tilt = rnd() * Math.PI;
  let rx = 5 + rnd() * 4;
  let ry = 4 + rnd() * 2.5;
  const rings = [];
  for (let i = 0; i < 5; i++) {
    const points = [];
    const phase = rnd() * Math.PI * 2;
    const n = 16;
    for (let p = 0; p < n; p++) {
      const a = (p / n) * Math.PI * 2;
      const wobble = 1 + Math.sin(a * (2 + (i % 2)) + phase) * (0.16 - i * 0.016) + (rnd() - 0.5) * 0.08;
      const x = Math.cos(a) * rx * wobble;
      const y = Math.sin(a) * ry * wobble;
      points.push([cx + x * Math.cos(tilt) - y * Math.sin(tilt), cy + x * Math.sin(tilt) + y * Math.cos(tilt)]);
    }
    rings.push(points);
    rx += 9 + rnd() * 7;
    ry += 4.5 + rnd() * 3.5;
  }
  const contours = rings
    .map((ring, i) => `<path d="${smoothClosed(ring)}" fill="none" stroke="${ink}" stroke-opacity="${(0.42 - i * 0.05).toFixed(2)}" stroke-width="1" vector-effect="non-scaling-stroke"/>`)
    .join('');
  const summit = `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="1.8" fill="${ink}" fill-opacity="0.75"/>`;

  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="presentation" focusable="false" aria-hidden="true">${fields}${contours}${summit}</svg>`;
}

function renderCard(entry, index, baked = new Set()) {
  const pages = orderedPages(entry);
  const def = pages[0];
  const href = `#/${entry.folder}/${def.path}`;
  const readmeAttrs = readmeAnchorAttrs(entry.folder, '', baked);
  const tags = entry.tags
    .map((t) => `<button type="button" class="tag" data-tag="${esc(t)}">${esc(t)}</button>`)
    .join('');
  const variantsLabel = pages.length === 1 ? '1 page' : `${pages.length} pages`;
  const variants = `<a class="variants" href="${esc(entry.folder)}/variants.html" aria-label="Open ${esc(entry.title)} variants — ${variantsLabel}">${variantsLabel}</a>`;
  const serial = String(index + 1).padStart(2, '0');

  return `<article class="card" data-folder="${esc(entry.folder)}" data-density="${esc(entry.density)}" data-tags="${esc(entry.tags.join(' '))}" data-order="${index}">
  <a class="card-main" href="${esc(href)}" data-open="${esc(entry.folder)}">
    <div class="card-plate">${terrainSvg(entry)}<img class="card-shot" src="thumbs/${esc(entry.folder)}.png" alt="" aria-hidden="true" width="408" height="194" loading="lazy" decoding="async" hidden></div>
    <h2 class="card-title">${esc(entry.title)}</h2>
    <p class="card-sub">${esc(entry.subtitle)}</p>
  </a>
  <div class="card-tags">${tags}</div>
  <div class="card-meta">
    <span class="card-serial" title="Control ${serial}" aria-hidden="true">${serial}</span>
    <span class="badge badge-${esc(entry.density)}">${esc(entry.density)}</span>
    ${variants}
    <code class="folder">${esc(entry.folder)}/</code>
  </div>
  <div class="card-actions">
    <a class="link-open" href="${esc(entry.folder)}/" target="_blank" rel="noopener">Open &#8599;</a>
    <a class="link-readme" href="${esc(entry.folder)}/README.md"${readmeAttrs}>README</a>
    <button type="button" class="link-copy" data-copy="${esc(entry.folder)}">Copy prompt</button>
  </div>
</article>`;
}

function renderNoscript(entries, baked = new Set()) {
  const rows = entries
    .map((e) => {
      const pages = orderedPages(e)
        .map((p) => `<li><a href="${esc(pagePath(e, p))}">${esc(p.label)}</a></li>`)
        .join('');
      return `<li><a href="${esc(e.folder)}/README.md"${readmeAnchorAttrs(e.folder, '', baked)}><strong>${esc(e.title)}</strong></a> <span class="ns-density">(${esc(e.density)})</span> <a href="${esc(e.folder)}/variants.html" aria-label="Open ${esc(e.title)} variants">Variants</a><ul>${pages}</ul></li>`;
    })
    .join('\n      ');
  return `<noscript>
    <p class="ns-note">Live preview needs JavaScript. Every mockup and README opens directly:</p>
    <ul class="ns-list">
      ${rows}
    </ul>
  </noscript>`;
}

/** Baked data the client reads without a fetch (works from file:// too). */
function baked(entries) {
  const data = entries.map((e) => ({
    id: e.id,
    folder: e.folder,
    title: e.title,
    subtitle: e.subtitle,
    density: e.density,
    tags: e.tags,
    palette: e.palette,
    prompt: e.prompt,
    prompt_reconstructed: !!e.prompt_reconstructed,
    pages: orderedPages(e).map((p) => ({ path: p.path, label: p.label, default: !!p.default })),
  }));
  // JSON embedded in a <script> must not be able to close the tag.
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

/**
 * The WipEout light-mode token block: the wipeout_ui theme re-declared under
 * the mode attribute, so the mode switch changes the whole --kd-* vocabulary
 * without a second palette. Returns '' without a theme file (or without the
 * WipEout entry), which keeps the toggle and the block coupled: no mode, no
 * control. Pure and byte-deterministic over its parameter.
 */
export function renderLightModeCss(themeFile) {
  const tokens = themeFile && themeFile.themes ? themeFile.themes.wipeout_ui : undefined;
  if (!tokens) return '';
  validateTheme('wipeout_ui', tokens);
  return `:root[data-mode="light"] {\n${renderDeclarations(tokens)}\n  color-scheme: light;\n}\n`;
}

/**
 * The mode control: one real button, pressed when the light console is on.
 * Rendered only beside a light mode, so a page without one has no dead control.
 */
export const THEME_TOGGLE_HTML =
  '<button type="button" class="theme-toggle" id="theme-toggle" title="Switch between the dark catalogue and the WipEout light console"><span class="toggle-swatch" aria-hidden="true"></span><span class="toggle-label">Light</span></button>';

export function renderCatalogue(manifest, readmes = {}, themeFile = undefined, plannedFile = EMPTY_PLANNED_FILE) {
  const effectCss = renderPageThemeCss(themeFile);
  // The light mode is the WipEout paper console: its whole palette and type
  // come from the catalogue's own wipeout_ui theme entry, so the page keeps
  // speaking one --kd-* vocabulary per mode instead of inventing a second
  // palette here. The effect layer is deliberately not re-declared: one page
  // keeps one effect contract, and the light palette already carries it.
  const lightCss = renderLightModeCss(themeFile);
  const themeToggle = lightCss ? THEME_TOGGLE_HTML : '';
  const entries = manifest.mockups
    .filter((e) => e.status !== 'seed' && e.pages.length > 0)
    .sort((a, b) => a.order - b.order);

  const keys = ['root', 'references', ...entries.map((e) => e.folder)];
  const entriesTpl = readmeTemplateEntries(keys, readmes, {
    linkBaseFor: (k) => (k === 'root' ? '' : k === 'references' ? 'references' : k),
    rawFor: (k) =>
      k === 'root' ? 'README.md' : k === 'references' ? 'references/INDEX.md' : `${k}/README.md`,
  });
  const bakedKeys = new Set(entriesTpl.map((e) => e.key));
  const attrs = (key, section) => readmeAnchorAttrs(key, section, bakedKeys);

  const cards = entries.map((e, i) => renderCard(e, i, bakedKeys)).join('\n');
  const tagTally = new Map();
  for (const e of entries) for (const t of e.tags) tagTally.set(t, (tagTally.get(t) || 0) + 1);
  const tags = [...tagTally.keys()].sort((a, b) => tagTally.get(b) - tagTally.get(a) || a.localeCompare(b));
  const maxTagCount = Math.max(1, ...tagTally.values());
  const densityCount = { consumer: 0, enterprise: 0 };
  for (const e of entries) densityCount[e.density] = (densityCount[e.density] || 0) + 1;
  const pageTotal = entries.reduce((n, e) => n + e.pages.length, 0);
  const tagButton = (t) => `<button type="button" class="filter-tag" data-tag="${esc(t)}" aria-pressed="false"><span class="tag-name">${esc(t)}</span><span class="tag-count">${tagTally.get(t)}</span><span class="tag-meter" aria-hidden="true" style="width:${Math.round((tagTally.get(t) / maxTagCount) * 100)}%"></span></button>`;
  const topTagButtons = tags.slice(0, 14).map(tagButton).join('');
  const restTagButtons = tags.slice(14).map(tagButton).join('');

  const forwardNote = `<p class="forward-note">
  <a class="forward-main" href="components.html">Browse the component index <span aria-hidden="true">&#8594;</span></a>
  <span class="forward-json">Machine-readable: <a href="components.json" aria-label="Open components.json, the machine-readable component index">components.json</a></span>
</p>`;

  const shelf = `<section class="shelf shelf-root" id="upcoming" aria-labelledby="upcoming-heading">
${renderShelf(shelfModel(manifest, plannedFile), { detailed: false, pageHref: 'upcoming.html', referenceAttrs: attrs('references') })}
</section>`;

  const readerRegion =
    entriesTpl.length > 0
      ? `${renderTemplateStore(entriesTpl)}
${renderReaderShell()}
${inlineScript(READER_CORE_JS)}`
      : '';

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>://kracked_designs — single-file HTML UI mockups</title>
<meta name="description" content="A curated catalogue of single-file HTML UI mockups, each with the prompt that produced it, its design language, and its isolated UI components.">
<!-- ${GENERATED_MARK} from mockups.json. Edit the manifest, not this file. -->
<style>
*{box-sizing:border-box}
html{color-scheme:dark;scrollbar-color:color-mix(in srgb,var(--kd-border) 62%,transparent) var(--kd-background);-webkit-text-size-adjust:100%;text-size-adjust:100%}
body{margin:0;background:var(--kd-background);color:var(--kd-text);font-family:var(--kd-font-sans);line-height:1.5;-webkit-font-smoothing:antialiased}
a{color:inherit}
button{font:inherit;color:inherit}
svg{display:block}
::selection{background:var(--kd-accent);color:var(--kd-background)}
:focus-visible{outline:2px solid var(--kd-accent-alt);outline-offset:2px}
code{font-family:var(--kd-font-mono);font-size:.9em}
.visually-hidden{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
.skip{position:absolute;left:16px;top:-52px;z-index:70;padding:10px 14px;background:var(--kd-text);color:var(--kd-background);font:600 12px var(--kd-font-mono);text-decoration:none;transition:top .15s ease}
.skip:focus{top:16px}
.sheet{max-width:1320px;margin:0 auto;padding:0 24px}
#grid,#upcoming{scroll-margin-top:120px}
/* Masthead */
.masthead{padding-top:36px;padding-bottom:22px}
.masthead-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px 32px}
.brand{margin:0;font-size:clamp(26px,3.8vw,48px);line-height:1;font-weight:700;letter-spacing:-.01em;white-space:nowrap;text-wrap:balance}
.brand-mark{color:var(--kd-accent)}
.brand-us{color:var(--kd-accent-alt)}
.index-nav{display:flex;flex-wrap:wrap;gap:0 20px;font-family:var(--kd-font-mono);font-size:11px;letter-spacing:.08em;text-transform:uppercase}
.index-nav a{display:inline-flex;align-items:center;min-height:30px;color:var(--kd-text-muted);text-decoration:none;border-bottom:1px solid transparent}
.index-nav a:hover,.index-nav a:focus-visible{color:var(--kd-text);border-bottom-color:var(--kd-accent-alt)}
/* Theme switch */
.theme-toggle{display:inline-flex;align-items:center;gap:7px;height:30px;padding:0 10px;border:1px solid color-mix(in srgb,var(--kd-border) 62%,transparent);border-radius:var(--kd-radius);background:transparent;color:var(--kd-text-muted);font:11px/1 var(--kd-font-mono);letter-spacing:.08em;text-transform:uppercase;cursor:pointer}
.theme-toggle:hover{color:var(--kd-text);border-color:var(--kd-accent)}
.theme-toggle:focus-visible{outline:2px solid var(--kd-accent-alt);outline-offset:2px}
.theme-toggle .toggle-swatch{width:9px;height:9px;background:var(--kd-accent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--kd-text) 55%,transparent)}
.masthead-main{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:16px 40px;margin-top:16px}
.deck{max-width:66ch;margin:0;color:var(--kd-text-muted);font-size:14.5px;line-height:1.6}
.deck b{color:var(--kd-text);font-weight:600}
.stats{display:flex;margin:0;border:1px solid color-mix(in srgb,var(--kd-border) 62%,transparent)}
.stats div{min-width:88px;padding:8px 14px 9px;border-left:1px solid color-mix(in srgb,var(--kd-border) 38%,transparent)}
.stats div:first-child{border-left:0}
.stats dt{font-family:var(--kd-font-mono);font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--kd-text-muted)}
.stats dd{margin:3px 0 0;font-family:var(--kd-font-mono);font-size:17px;font-weight:700;line-height:1}
/* Console */
.console{position:sticky;top:0;z-index:20;background:color-mix(in srgb,var(--kd-background) 88%,transparent);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border-top:1px solid color-mix(in srgb,var(--kd-border) 62%,transparent);border-bottom:1px solid color-mix(in srgb,var(--kd-border) 62%,transparent)}
.console-inner{max-width:1320px;margin:0 auto;padding:13px 24px 9px;display:flex;flex-wrap:wrap;gap:10px 12px;align-items:center}
.search{position:relative;display:flex;align-items:center;flex:1 1 320px;min-width:220px;max-width:640px}
.search-icon{position:absolute;left:13px;width:15px;height:15px;color:var(--kd-text-muted);pointer-events:none}
.search input{width:100%;height:44px;padding:0 46px 0 38px;border:1px solid color-mix(in srgb,var(--kd-border) 62%,transparent);border-radius:var(--kd-radius);background:var(--kd-surface);color:var(--kd-text);font:inherit;font-size:14px}
.search input::placeholder{color:var(--kd-text-muted)}
.search input:focus{outline:2px solid var(--kd-accent-alt);outline-offset:-1px}
.search-kbd{position:absolute;right:11px;padding:1px 6px;border:1px solid color-mix(in srgb,var(--kd-border) 62%,transparent);border-radius:2px;font:11px/1.5 var(--kd-font-mono);color:var(--kd-text-muted);pointer-events:none}
.density{display:flex;height:44px;border:1px solid color-mix(in srgb,var(--kd-border) 62%,transparent);border-radius:var(--kd-radius);overflow:hidden;background:var(--kd-surface)}
.density button{height:100%;padding:10px 14px;border:0;border-left:1px solid color-mix(in srgb,var(--kd-border) 38%,transparent);background:transparent;color:var(--kd-text-muted);font-family:var(--kd-font-mono);font-size:11px;letter-spacing:.08em;text-transform:uppercase;cursor:pointer;display:inline-flex;align-items:center;gap:7px}
.density button:first-child{border-left:0}
.density button span{font-size:11px;opacity:.6}
.density button:hover:not([aria-pressed="true"]){color:var(--kd-text)}
.density button[aria-pressed="true"]{background:var(--kd-accent);color:var(--kd-background);font-weight:700}
.course{flex:1 1 100%;display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;min-height:24px;font-family:var(--kd-font-mono);font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--kd-text-muted)}
.course-chips{display:flex;flex-wrap:wrap;align-items:center;row-gap:4px}
.course-chip{display:inline-flex;align-items:center;gap:5px;height:22px;padding:0 4px 0 9px;border:1px solid var(--kd-accent);border-radius:999px;color:var(--kd-text);background:color-mix(in srgb,var(--kd-accent) 12%,transparent);font:inherit}
.course-chip + .course-chip{margin-left:16px;position:relative}
.course-chip + .course-chip::before{content:"";position:absolute;left:-16px;width:16px;height:1px;background:color-mix(in srgb,var(--kd-border) 62%,transparent)}
.course-chip button{display:inline-flex;align-items:center;justify-content:center;width:15px;height:15px;padding:0;border:0;border-radius:50%;background:transparent;color:var(--kd-accent);font:inherit;font-size:12px;line-height:1;cursor:pointer}
.course-chip button:hover{background:var(--kd-accent);color:var(--kd-background)}
.count{margin-left:auto;color:var(--kd-text-muted);white-space:nowrap}
.course-clear{padding:2px 8px;border:1px solid color-mix(in srgb,var(--kd-border) 62%,transparent);border-radius:2px;background:transparent;color:var(--kd-text-muted);font:inherit;text-transform:uppercase;letter-spacing:.06em;cursor:pointer}
.course-clear:hover{color:var(--kd-text);border-color:var(--kd-accent)}
.course-clear[hidden]{display:none}
/* Index layout */
.index{display:grid;grid-template-columns:minmax(0,1fr);gap:24px;padding-top:26px;padding-bottom:20px}
/* Legend */
.legend{min-width:0}
.legend-head{display:flex;align-items:baseline;justify-content:space-between;gap:8px;padding-bottom:8px;border-bottom:1px solid color-mix(in srgb,var(--kd-border) 62%,transparent)}
.legend-title{margin:0;font-family:var(--kd-font-mono);font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase}
.legend-total{font-family:var(--kd-font-mono);font-size:11px;color:var(--kd-text-muted)}
.legend-note{margin:8px 0 10px;color:var(--kd-text-muted);font-size:12.5px;line-height:1.5}
.legend-list{display:flex;flex-direction:column}
.filter-tag{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:3px 8px;padding:6px 2px 5px;border:0;border-bottom:1px solid color-mix(in srgb,var(--kd-border) 38%,transparent);background:transparent;color:var(--kd-text-muted);text-align:left;font:11.5px/1.3 var(--kd-font-mono);cursor:pointer}
.filter-tag:hover{color:var(--kd-text)}
.filter-tag[aria-pressed="true"]{color:var(--kd-accent)}
.filter-tag[aria-pressed="true"] .tag-name::before{content:"\\00d7";margin-right:5px}
.filter-tag:disabled{opacity:.3;cursor:default}
.tag-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tag-count{font-size:11px;color:var(--kd-text-muted)}
.filter-tag[aria-pressed="true"] .tag-count{color:var(--kd-accent)}
.tag-meter{grid-column:1/-1;height:1px;width:0;background:var(--kd-accent);opacity:.5;transition:width .2s ease}
.filter-tag:disabled .tag-meter{opacity:.15}
.legend-more{margin-top:10px}
.legend-more summary{cursor:pointer;padding:6px 0;font-family:var(--kd-font-mono);font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--kd-text-muted);list-style:none}
.legend-more summary::-webkit-details-marker{display:none}
.legend-more summary::marker{content:""}
.legend-more summary::before{content:"+";display:inline-block;width:14px;color:var(--kd-accent)}
.legend-more[open] summary::before{content:"\\2212"}
.legend-more summary:hover{color:var(--kd-text)}
.legend-more .legend-list{max-height:52vh;overflow:auto;scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--kd-border) 62%,transparent) transparent}
/* Terrain grid */
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(272px,1fr));gap:1px;margin:0;padding:0;background:color-mix(in srgb,var(--kd-border) 38%,transparent);border:1px solid color-mix(in srgb,var(--kd-border) 38%,transparent);align-content:start}
.card{position:relative;display:flex;flex-direction:column;gap:10px;min-width:0;padding:16px 16px 14px;background:var(--kd-background);transition:background-color .18s ease}
.card:hover{background:color-mix(in srgb,var(--kd-surface) 72%,var(--kd-background))}
.card[hidden]{display:none}
.card-main{display:flex;flex-direction:column;gap:10px;min-width:0;text-decoration:none}
.card-plate{position:relative;aspect-ratio:21/10;overflow:hidden;border:1px solid color-mix(in srgb,var(--kd-border) 62%,transparent);background:var(--kd-surface)}
.card-plate svg{width:100%;height:100%}
.card-shot{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .6s ease}
.card-plate.is-shot .card-shot{opacity:1}
.card-main:hover .card-plate,.card-main:focus-visible .card-plate{border-color:var(--kd-accent-alt)}
.card-serial{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border:1px solid color-mix(in srgb,var(--kd-border) 70%,transparent);border-radius:50%;font-size:11px;line-height:1;color:var(--kd-text-muted)}
.card.punched .card-serial{border-color:var(--kd-accent-alt);background:var(--kd-accent-alt);color:var(--kd-background);font-weight:700}
.card-title{margin:0;font-size:16px;font-weight:600;line-height:1.25;letter-spacing:-.01em}
.card-sub{margin:0;color:var(--kd-text-muted);font-size:12.5px;line-height:1.45;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.card-tags{display:flex;flex-wrap:wrap;gap:2px 4px}
.tag{border:1px solid transparent;border-radius:2px;padding:1px 5px;background:transparent;color:var(--kd-text-muted);font:11px/1.5 var(--kd-font-mono);cursor:pointer}
.tag::before{content:"#";margin-right:1px;opacity:.5}
.tag:hover{color:var(--kd-text);border-color:color-mix(in srgb,var(--kd-border) 62%,transparent)}
.tag[aria-pressed="true"]{color:var(--kd-accent);border-color:var(--kd-accent)}
.card-meta{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;font:11px/1.5 var(--kd-font-mono);color:var(--kd-text-muted)}
.badge{padding:1px 6px;border:1px solid color-mix(in srgb,var(--kd-border) 62%,transparent);border-radius:2px;text-transform:uppercase;letter-spacing:.08em}
.badge-consumer{color:var(--kd-text)}
.badge-enterprise{color:var(--kd-text)}
.variants{color:var(--kd-accent);text-decoration:none;border-bottom:1px dotted currentColor}
.variants:hover,.variants:focus-visible{border-bottom-style:solid}
.folder{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--kd-text-muted)}
.card-actions{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:auto;padding-top:6px;font:11px/1.5 var(--kd-font-mono);text-transform:uppercase;letter-spacing:.06em}
.card-actions a,.card-actions button{padding:0;background:none;border:0;color:var(--kd-accent);text-decoration:none;font:inherit;cursor:pointer}
.card-actions a:hover,.card-actions button:hover{text-decoration:underline;text-underline-offset:3px}
.card-actions a:focus-visible,.card-actions button:focus-visible{outline:2px solid var(--kd-accent-alt);outline-offset:2px}
.empty{grid-column:1/-1;padding:64px 24px;background:var(--kd-background);text-align:center}
.empty[hidden]{display:none}
.empty-title{margin:0;font-size:20px;font-weight:600}
.empty-body{max-width:46ch;margin:8px auto 0;color:var(--kd-text-muted);font-size:14px}
.empty-clear{padding:0;border:0;background:none;color:var(--kd-accent);font:inherit;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
/* Viewer */
.viewer{position:fixed;inset:0;z-index:50;display:none;padding:12px;background:color-mix(in srgb,var(--kd-background) 86%,transparent);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
.viewer[open]{display:flex}
.viewer-wrap{display:flex;flex:1;flex-direction:column;min-width:0;overflow:hidden;background:var(--kd-surface);border:1px solid var(--kd-border);border-radius:var(--kd-radius)}
.viewer-wrap:fullscreen{border:0;border-radius:0}
.viewer-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:10px 12px;border-bottom:1px solid color-mix(in srgb,var(--kd-border) 62%,transparent)}
.viewer-bar .vtitle{margin-right:auto;font-family:var(--kd-font-mono);font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.viewer-bar button,.viewer-bar a{padding:6px 10px;border:1px solid color-mix(in srgb,var(--kd-border) 62%,transparent);border-radius:var(--kd-radius);background:var(--kd-background);color:var(--kd-text);font:11px var(--kd-font-mono);letter-spacing:.06em;text-transform:uppercase;text-decoration:none;cursor:pointer}
.viewer-bar button:hover,.viewer-bar a:hover{border-color:var(--kd-accent-alt)}
.viewer-bar [disabled]{opacity:.35;cursor:default}
.viewer-stage{position:relative;flex:1;min-height:0;background:#0a0c0e}
.viewer-stage iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:#fff}
.slow{position:absolute;left:50%;top:16px;transform:translateX(-50%);z-index:2;display:none;padding:8px 12px;border:1px solid color-mix(in srgb,var(--kd-border) 62%,transparent);border-radius:var(--kd-radius);background:var(--kd-surface);font-size:.8rem}
.slow[data-on]{display:block}
.slow a{color:var(--kd-accent)}
/* Imprint & lists */
.imprint{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:6px 24px;margin:8px auto 48px;padding-top:16px;border-top:1px solid color-mix(in srgb,var(--kd-border) 62%,transparent)}
.imprint p{margin:0}
.imprint-line{font-size:12px;color:var(--kd-text-muted)}
.imprint-mono{font-family:var(--kd-font-mono);font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--kd-text-muted)}
.ns-note{max-width:1180px;margin:0 auto;padding:0 20px;color:var(--kd-text-muted);font-size:.8rem}
.ns-list{max-width:1180px;margin:12px auto 64px;padding:0 20px}
.ns-list ul{color:var(--kd-text-muted)}
.shelf-root{max-width:1180px;margin:32px auto 64px;padding:0 20px}
@media (min-width:1060px){
  .index{grid-template-columns:236px minmax(0,1fr);gap:32px;align-items:start}
  .legend{position:sticky;top:128px;max-height:calc(100vh - 150px);overflow:auto;scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--kd-border) 62%,transparent) transparent}
}
@media (max-width:1059.98px){
  .legend-list{flex-direction:row;flex-wrap:wrap;overflow-x:visible;gap:6px;padding-bottom:8px}
  .filter-tag{flex:0 0 auto;grid-template-columns:auto auto;gap:6px;padding:5px 10px;border:1px solid color-mix(in srgb,var(--kd-border) 62%,transparent);border-radius:999px;white-space:nowrap}
  .tag-meter{display:none}
  .legend-note{margin:6px 0 8px}
  .legend-head{padding-bottom:6px}
  .legend-more{margin-top:4px}
  .legend-more .legend-list{flex-wrap:wrap;overflow:visible;max-height:40vh;overflow-y:auto}
}
@media (hover:none){
  .search-kbd{display:none}
}
@media (max-width:640px){
  .sheet{padding:0 16px}
  .masthead{padding-top:26px;padding-bottom:18px}
  .masthead-main{display:block;margin-top:14px}
  .index-nav{font-size:11px;gap:0 14px}
  .index-nav a{min-height:26px}
  .brand{white-space:normal;overflow-wrap:anywhere}
  .deck{font-size:13.5px}
  .stats{margin-top:14px}
  .stats div{min-width:0;flex:1;padding:7px 10px 8px}
  .console-inner{padding:8px 16px 6px;gap:8px}
  .search{min-width:0}
  .search input{height:40px}
  .density{height:auto;min-width:0;flex-wrap:wrap}
  .density button{flex:1 1 auto;justify-content:center;min-height:40px;padding:8px 11px}
  .course{min-height:20px}
  .grid{grid-template-columns:1fr}
  .count{margin-left:0}
  .viewer{padding:0}
  .viewer-wrap{border:0;border-radius:0}
  .viewer-bar .vtitle{width:100%;margin-right:0}
}
.forward-note{max-width:1180px;margin:0 auto 16px;padding:0 20px;display:flex;flex-wrap:wrap;align-items:baseline;gap:8px 16px;font-size:14px;line-height:1.5}
.forward-main{color:var(--kd-accent);font-size:16px;font-weight:600;text-decoration:none;border-bottom:1px dotted currentColor}
.forward-json{color:var(--kd-text-muted)}
.forward-json a{color:var(--kd-accent);font-family:var(--kd-font-mono);text-decoration:none;border-bottom:1px dotted currentColor}
.forward-main:hover,.forward-main:focus-visible,.forward-json a:hover,.forward-json a:focus-visible{border-bottom-style:solid}
.forward-note a:focus-visible{outline:2px solid var(--kd-accent-alt);outline-offset:2px}
/* Light mode: the WipEout paper console - near-white ground, 2px black rules,
   one alarming red for the thing you are pointing at, flat cut-corner boxes. */
:root[data-mode="light"]{scrollbar-color:var(--kd-text) var(--kd-background)}
:root[data-mode="light"] body{background-image:linear-gradient(to right,color-mix(in srgb,var(--kd-text) 5%,transparent) 1px,transparent 1px),linear-gradient(to bottom,color-mix(in srgb,var(--kd-text) 5%,transparent) 1px,transparent 1px);background-size:32px 32px}
:root[data-mode="light"] ::selection{background:var(--kd-accent);color:var(--kd-surface)}
:root[data-mode="light"] :focus-visible{outline-color:var(--kd-accent)}
:root[data-mode="light"] .masthead-bar{position:relative;padding-bottom:14px}
:root[data-mode="light"] .masthead-bar::after{content:"";position:absolute;left:0;right:0;bottom:0;height:2px;background:var(--kd-text)}
:root[data-mode="light"] .masthead-bar::before{content:"";position:absolute;left:0;bottom:0;z-index:1;width:132px;height:2px;background:var(--kd-accent)}
:root[data-mode="light"] .brand{text-transform:uppercase;letter-spacing:.01em}
:root[data-mode="light"] .index-nav a:hover,:root[data-mode="light"] .index-nav a:focus-visible{color:var(--kd-accent);border-bottom-color:var(--kd-accent)}
:root[data-mode="light"] .stats{border:2px solid var(--kd-text)}
:root[data-mode="light"] .stats div{border-left:1px solid var(--kd-text)}
:root[data-mode="light"] .stats dt{color:var(--kd-text)}
:root[data-mode="light"] .console{background:var(--kd-background);-webkit-backdrop-filter:none;backdrop-filter:none;border-top:2px solid var(--kd-text);border-bottom:2px solid var(--kd-text)}
:root[data-mode="light"] .search input{border:2px solid var(--kd-text);border-radius:0}
:root[data-mode="light"] .search input:focus{outline:2px solid var(--kd-accent);outline-offset:-2px}
:root[data-mode="light"] .search-kbd{border:1px solid var(--kd-text);border-radius:0;color:var(--kd-text)}
:root[data-mode="light"] .density{border:2px solid var(--kd-text);border-radius:0}
:root[data-mode="light"] .density button{border-left:1px solid var(--kd-text);background:var(--kd-surface);color:var(--kd-text)}
:root[data-mode="light"] .density button:first-child{border-left:0}
:root[data-mode="light"] .density button:hover:not([aria-pressed="true"]){background:var(--kd-accent);color:var(--kd-surface)}
:root[data-mode="light"] .density button[aria-pressed="true"]{background:var(--kd-accent);color:var(--kd-surface)}
:root[data-mode="light"] .course-chip{border-radius:0;border-color:var(--kd-text);background:var(--kd-surface);color:var(--kd-text)}
:root[data-mode="light"] .course-chip button{border-radius:0;color:var(--kd-accent)}
:root[data-mode="light"] .course-chip button:hover{background:var(--kd-accent);color:var(--kd-surface)}
:root[data-mode="light"] .course-clear{border:1px solid var(--kd-text);border-radius:0;color:var(--kd-text)}
:root[data-mode="light"] .course-clear:hover{border-color:var(--kd-accent);color:var(--kd-accent)}
:root[data-mode="light"] .legend-head{align-items:center;border-bottom:2px solid var(--kd-text)}
:root[data-mode="light"] .legend-title{padding:3px 7px;background:var(--kd-text);color:var(--kd-surface)}
:root[data-mode="light"] .filter-tag{border-bottom:1px solid color-mix(in srgb,var(--kd-text) 28%,transparent)}
:root[data-mode="light"] .filter-tag:hover{color:var(--kd-text)}
:root[data-mode="light"] .filter-tag[aria-pressed="true"]{color:var(--kd-accent)}
:root[data-mode="light"] .tag-meter{height:2px;background:var(--kd-accent);opacity:.75}
:root[data-mode="light"] .grid{gap:2px;background:var(--kd-text);border:2px solid var(--kd-text)}
:root[data-mode="light"] .card{background:var(--kd-surface)}
:root[data-mode="light"] .card:hover{background:color-mix(in srgb,var(--kd-accent) 5%,var(--kd-surface))}
:root[data-mode="light"] .card-plate{border:1px solid var(--kd-text);background:var(--kd-surface)}
:root[data-mode="light"] .card-serial{border-radius:0;border:1px solid var(--kd-text);color:var(--kd-text)}
:root[data-mode="light"] .card.punched .card-serial{border-color:var(--kd-accent);background:var(--kd-accent);color:var(--kd-surface)}
:root[data-mode="light"] .card-title{text-transform:uppercase;letter-spacing:.015em}
:root[data-mode="light"] .badge{border-radius:0;border:1px solid var(--kd-text);color:var(--kd-text)}
:root[data-mode="light"] .empty{background:var(--kd-surface)}
:root[data-mode="light"] .viewer-stage{background:color-mix(in srgb,var(--kd-text) 14%,var(--kd-background))}
:root[data-mode="light"] .viewer-bar button,:root[data-mode="light"] .viewer-bar a{border-color:var(--kd-text);border-radius:0;background:var(--kd-surface);color:var(--kd-text);clip-path:polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,0 100%)}
:root[data-mode="light"] .viewer-bar button:hover,:root[data-mode="light"] .viewer-bar a:hover{background:var(--kd-accent);border-color:var(--kd-accent);color:var(--kd-surface)}
:root[data-mode="light"] .theme-toggle{border:2px solid var(--kd-text);border-radius:0;background:var(--kd-text);color:var(--kd-surface);clip-path:polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,0 100%)}
:root[data-mode="light"] .theme-toggle:hover{background:var(--kd-accent);border-color:var(--kd-accent);color:var(--kd-surface)}
:root[data-mode="light"] .theme-toggle .toggle-swatch{background:var(--kd-accent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--kd-surface) 40%,transparent)}
:root[data-mode="light"] .theme-toggle:hover .toggle-swatch{background:var(--kd-surface)}
:root[data-mode="light"] .skip{background:var(--kd-accent);color:var(--kd-surface)}
${SHELF_CSS}
${effectCss ? `${effectCss}\n` : ''}${lightCss}${READER_CSS}
</style>
</head>
<body>
<a class="skip" href="#grid">Skip to the catalogue</a>
<header class="masthead sheet">
  <div class="masthead-bar">
    <h1 class="brand"><span class="brand-mark">://</span>kracked<span class="brand-us">_</span>designs</h1>
    <nav class="index-nav" aria-label="Catalogue index">
      <a href="README.md"${attrs('root')}>How this repo works</a>
      <a href="README.md#the-prompt-formula"${attrs('root', 'the-prompt-formula')}>The prompt formula</a>
      <a href="references/INDEX.md"${attrs('references')}>Seeds &amp; reference index</a>
      <a href="components.html">Component index</a>
      <a href="theme-preview.html">Theme preview</a>
      <a href="atlas.html">Design atlas</a>
      <a href="#grid">Browse themes</a>
      <a href="#upcoming">Upcoming themes</a>
    </nav>
    ${themeToggle}
  </div>
  <div class="masthead-main">
    <p class="deck">A curated catalogue of single-file HTML UI mockups. Every theme is a <b>moodboard-to-interface</b> experiment - the reference it translates, the prompt that produced it, the isolated components it ships - and every one previews in place.</p>
    <dl class="stats" aria-label="Catalogue at a glance">
      <div><dt>Themes</dt><dd>${entries.length}</dd></div>
      <div><dt>Pages</dt><dd>${pageTotal}</dd></div>
      <div><dt>Tags</dt><dd>${tags.length}</dd></div>
    </dl>
  </div>
</header>

<div class="console">
  <div class="console-inner">
    <div class="search">
      <svg class="search-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="7" cy="7" r="4.5"></circle><path d="M10.5 10.5 14 14"></path></svg>
      <label class="visually-hidden" for="q">Search</label>
      <input id="q" type="search" placeholder="Search themes, prompts and tags&#8230;" autocomplete="off" spellcheck="false">
      <kbd class="search-kbd" aria-hidden="true">/</kbd>
    </div>
    <div class="density" role="group" aria-label="Density">
      <button type="button" data-density="" aria-pressed="true">All <span>${entries.length}</span></button>
      <button type="button" data-density="consumer" aria-pressed="false">Consumer <span>${densityCount.consumer || 0}</span></button>
      <button type="button" data-density="enterprise" aria-pressed="false">Enterprise <span>${densityCount.enterprise || 0}</span></button>
    </div>
    <div class="course">
      <span class="course-label" id="course-label">Sheet</span>
      <span class="course-chips" id="course-chips"></span>
      <button type="button" class="course-clear" id="course-clear" hidden>Clear</button>
      <span class="count" id="count" aria-live="polite"></span>
    </div>
  </div>
</div>

<div class="index sheet">
  <aside class="legend" aria-label="Tag legend">
    <div class="legend-head"><h2 class="legend-title">Legend</h2><span class="legend-total">${tags.length} tags</span></div>
    <p class="legend-note">Ranked by how many themes carry them. Pick one or more to narrow the sheet.</p>
    <div class="legend-list" role="group" aria-label="Tags">${topTagButtons}</div>
${restTagButtons ? `    <details class="legend-more">
      <summary>Full legend</summary>
      <div class="legend-list" role="group" aria-label="More tags">${restTagButtons}</div>
    </details>` : ''}
  </aside>
  <main class="grid" id="grid">
${cards}
    <div class="empty" id="empty" hidden>
      <p class="empty-title">Nothing on this course.</p>
      <p class="empty-body">No theme matches those controls. <button type="button" class="empty-clear" id="empty-clear">Clear the course</button> to see all ${entries.length} themes.</p>
    </div>
  </main>
</div>

${forwardNote}

${shelf}

<footer class="imprint sheet">
  <p class="imprint-line">kracked_designs &middot; a curated catalogue of single-file HTML UI mockups &middot; MIT licensed</p>
  <p class="imprint-mono">Generated from mockups.json &middot; served by GitHub Pages</p>
</footer>

${renderNoscript(entries, bakedKeys)}

<div class="viewer" id="viewer" role="dialog" aria-modal="true" aria-label="Mockup preview">
  <div class="viewer-wrap" id="viewer-wrap">
    <div class="viewer-bar">
      <span class="vtitle" id="vtitle">Preview</span>
      <button type="button" id="vprev" title="Previous (Left arrow)">&#8592; Prev</button>
      <button type="button" id="vnext" title="Next (Right arrow)">Next &#8594;</button>
      <a id="vopen" href="#" target="_blank" rel="noopener">Open &#8599;</a>
      <a id="vcode" href="#" target="_blank" rel="noopener">Prompt</a>
      <button type="button" id="vfull" title="Fullscreen (F)">Fullscreen</button>
      <button type="button" id="vclose" title="Close (Esc)">Close &#10005;</button>
    </div>
    <div class="viewer-stage">
      <div class="slow" id="slow">Taking a while? <a id="slowlink" href="#" target="_blank" rel="noopener">Open the mockup in a new tab &#8599;</a></div>
      <iframe id="frame" title="Mockup preview" loading="lazy" allow="fullscreen; autoplay"></iframe>
    </div>
  </div>
</div>

${readerRegion}

<script type="application/json" id="catalogue-data">${baked(entries)}</script>
<script>
${CLIENT_JS}
</script>
</body>
</html>
`;
}

/**
 * The client script. Deliberately small and dependency-free: it uses the baked
 * JSON (never a fetch), so the page works from file:// as well as Pages.
 */
const CLIENT_JS = String.raw`(function () {
  "use strict";
  var DATA = JSON.parse(document.getElementById("catalogue-data").textContent);
  var byFolder = {};
  DATA.forEach(function (d, i) { d.index = i; byFolder[d.folder] = d; });

  var grid = document.getElementById("grid");
  var cards = Array.prototype.slice.call(grid.querySelectorAll(".card"));
  var q = document.getElementById("q");
  var densityButtons = Array.prototype.slice.call(document.querySelectorAll(".density button"));
  var tagButtonsAll = Array.prototype.slice.call(document.querySelectorAll(".filter-tag"));
  var countEl = document.getElementById("count");
  var courseLabel = document.getElementById("course-label");
  var courseChips = document.getElementById("course-chips");
  var courseClear = document.getElementById("course-clear");
  var emptyEl = document.getElementById("empty");
  var emptyClear = document.getElementById("empty-clear");

  var state = { q: "", density: "", tags: [] };
  var total = cards.length;
  var maxTag = 1;
  var tallies = {};
  DATA.forEach(function (d) {
    d.hay = (d.title + " " + d.subtitle + " " + d.prompt + " " + d.tags.join(" ")).toLowerCase();
    d.tags.forEach(function (t) { tallies[t] = (tallies[t] || 0) + 1; });
  });
  Object.keys(tallies).forEach(function (k) { if (tallies[k] > maxTag) maxTag = tallies[k]; });

  function accepts(d, tags, needle) {
    if (needle && d.hay.indexOf(needle) === -1) return false;
    if (state.density && d.density !== state.density) return false;
    for (var i = 0; i < tags.length; i++) {
      if (d.tags.indexOf(tags[i]) === -1) return false;
    }
    return true;
  }

  function setDensity(value) {
    state.density = value;
    densityButtons.forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-density") === value));
    });
  }

  function courseChip(label, onRemove) {
    var chip = document.createElement("span");
    chip.className = "course-chip";
    chip.appendChild(document.createTextNode(label));
    var btn = document.createElement("button");
    btn.type = "button";
    btn.setAttribute("aria-label", "Remove " + label);
    btn.textContent = "\u00d7";
    btn.addEventListener("click", onRemove);
    chip.appendChild(btn);
    return chip;
  }

  function renderCourse() {
    courseChips.textContent = "";
    var needle = state.q.trim();
    if (needle) {
      courseChips.appendChild(courseChip("\u201c" + needle + "\u201d", function () {
        q.value = "";
        state.q = "";
        apply();
        q.focus();
      }));
    }
    if (state.density) {
      courseChips.appendChild(courseChip(state.density, function () { setDensity(""); apply(); }));
    }
    state.tags.forEach(function (t) {
      courseChips.appendChild(courseChip(t, function () { toggleTag(t); }));
    });
    var active = needle || state.density || state.tags.length;
    courseLabel.textContent = active ? "Course" : "Sheet";
    courseClear.hidden = !active;
  }

  function updateLegend(needle) {
    tagButtonsAll.forEach(function (b) {
      var tag = b.getAttribute("data-tag");
      var pressed = state.tags.indexOf(tag) !== -1;
      var probe = pressed ? state.tags : state.tags.concat(tag);
      var n = 0;
      cards.forEach(function (card) {
        if (accepts(byFolder[card.getAttribute("data-folder")], probe, needle)) n++;
      });
      b.setAttribute("aria-pressed", String(pressed));
      b.disabled = n === 0 && !pressed;
      var count = b.querySelector(".tag-count");
      if (count) count.textContent = n;
      var meter = b.querySelector(".tag-meter");
      if (meter) meter.style.width = Math.round((n / maxTag) * 100) + "%";
    });
    Array.prototype.forEach.call(grid.querySelectorAll(".card .tag"), function (b) {
      b.setAttribute("aria-pressed", String(state.tags.indexOf(b.getAttribute("data-tag")) !== -1));
    });
  }

  function apply() {
    var needle = state.q.trim().toLowerCase();
    var shown = 0;
    cards.forEach(function (card) {
      var ok = accepts(byFolder[card.getAttribute("data-folder")], state.tags, needle);
      card.hidden = !ok;
      if (ok) shown++;
    });
    countEl.textContent = shown + " of " + total + " themes";
    emptyEl.hidden = shown !== 0;
    renderCourse();
    updateLegend(needle);
  }

  function clearCourse() {
    state.q = "";
    q.value = "";
    state.tags = [];
    setDensity("");
    tagButtonsAll.forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
    apply();
    q.focus();
  }

  q.addEventListener("input", function () { state.q = q.value; apply(); });
  q.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && q.value) {
      e.preventDefault();
      q.value = "";
      state.q = "";
      apply();
    }
  });

  densityButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setDensity(btn.getAttribute("data-density"));
      apply();
    });
  });

  function toggleTag(tag) {
    var i = state.tags.indexOf(tag);
    if (i === -1) state.tags.push(tag); else state.tags.splice(i, 1);
    apply();
  }

  tagButtonsAll.forEach(function (b) {
    b.addEventListener("click", function () { toggleTag(b.getAttribute("data-tag")); });
  });
  Array.prototype.forEach.call(grid.querySelectorAll(".card .tag"), function (b) {
    b.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); toggleTag(b.getAttribute("data-tag")); });
  });

  courseClear.addEventListener("click", clearCourse);
  emptyClear.addEventListener("click", clearCourse);

  // --- Prompt copy -------------------------------------------------------
  var toast = document.createElement("div");
  toast.style.cssText = "position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:var(--kd-accent);color:var(--kd-background);padding:8px 14px;border-radius:var(--kd-radius);font:600 13px/1.4 var(--kd-font-sans);opacity:0;transition:opacity .2s;z-index:60;pointer-events:none";
  document.body.appendChild(toast);
  function copy(text) {
    function done() {
      toast.textContent = "Prompt copied";
      toast.style.opacity = "1";
      setTimeout(function () { toast.style.opacity = "0"; }, 1400);
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(); });
    } else { fallback(); }
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); done(); } catch (e) { window.prompt("Copy the prompt:", text); }
      document.body.removeChild(ta);
    }
  }
  Array.prototype.forEach.call(document.querySelectorAll("[data-copy]"), function (b) {
    b.addEventListener("click", function (e) {
      e.preventDefault(); e.stopPropagation();
      var d = byFolder[b.getAttribute("data-copy")];
      if (d) copy(d.prompt);
    });
  });

  // --- Viewer ------------------------------------------------------------
  var viewer = document.getElementById("viewer");
  var wrap = document.getElementById("viewer-wrap");
  var frame = document.getElementById("frame");
  var vtitle = document.getElementById("vtitle");
  var vprev = document.getElementById("vprev");
  var vnext = document.getElementById("vnext");
  var vopen = document.getElementById("vopen");
  var vcode = document.getElementById("vcode");
  var vfull = document.getElementById("vfull");
  var vclose = document.getElementById("vclose");
  var slow = document.getElementById("slow");
  var slowlink = document.getElementById("slowlink");
  var slowTimer = null;
  var lastFocus = null;
  var current = null; // { folder, pageIndex }

  function visibleCards() {
    return cards.filter(function (c) { return !c.hidden; });
  }

  function urlFor(folder, pagePath) {
    return "#/" + folder + (pagePath && pagePath !== "index.html" ? "/" + pagePath : "");
  }

  ${parseHash.toString()}

  // The preview iframe shares this page's joint session history: every iframe
  // navigation appends an entry, so the guarded history.back() on dismiss would
  // traverse into the iframe instead of the viewer's own entry. location.replace
  // keeps the whole viewer session on exactly one entry.
  function navigateFrame(src) {
    try { frame.contentWindow.location.replace(src); }
    catch (e) { frame.setAttribute("src", src); }
  }

  // A dismiss walks back to the entry before the viewer's. A mockup can still
  // add entries of its own (fragment links), so keep stepping while the marker
  // is set: same-document entries fire popstate in the frame, cross-document
  // ones fire load here, and the viewer's own entry fires popstate on top.
  function dismissStep() {
    if (viewer.hasAttribute("data-closing")) history.back();
  }

  function frameLoaded() {
    clearTimeout(slowTimer);
    slow.removeAttribute("data-on");
    try { frame.contentWindow.addEventListener("popstate", dismissStep); } catch (e) {}
    dismissStep();
  }

  function open(folder, pagePath, opts) {
    opts = opts || {};
    var d = byFolder[folder];
    if (!d) return;
    var pages = d.pages;
    var pi = 0;
    pages.forEach(function (p, i) { if (p.path === pagePath) pi = i; });
    var page = pages[pi];
    current = { folder: folder, pageIndex: pi };

    var currentCard = cards.find(function (c) { return c.getAttribute("data-folder") === folder; });
    if (currentCard) currentCard.classList.add("punched");

    var src = folder + "/" + page.path;
    vtitle.textContent = d.title + (pages.length > 1 ? "  \u00B7  " + page.label : "");
    vopen.href = src;
    vcode.href = folder + "/README.md#original-prompt";
    vcode.setAttribute("data-readme", folder);
    vcode.setAttribute("data-readme-section", "original-prompt");
    slowlink.href = src;

    var vis = visibleCards();
    var pos = vis.findIndex(function (c) { return c.getAttribute("data-folder") === folder; });
    vprev.disabled = pos <= 0;
    vnext.disabled = pos === -1 || pos >= vis.length - 1;

    slow.removeAttribute("data-on");
    navigateFrame(src);
    clearTimeout(slowTimer);
    slowTimer = setTimeout(function () { slow.setAttribute("data-on", ""); }, 9000);
    frame.onload = frameLoaded;

    var wasOpen = viewer.hasAttribute("open");
    if (!wasOpen) {
      lastFocus = document.activeElement;
      viewer.setAttribute("open", "");
      document.body.style.overflow = "hidden";
    }
    if (opts.push) {
      var url = urlFor(folder, page.path);
      if (location.hash !== url) {
        if (wasOpen) history.replaceState(history.state, "", url);
        else history.pushState({ kd: "viewer", origin: "push" }, "", url);
      }
    }
    vclose.focus({ preventScroll: true });
  }

  function closeViewerDom() {
    if (!viewer.hasAttribute("open")) return;
    viewer.removeAttribute("open");
    viewer.removeAttribute("data-closing");
    document.body.style.overflow = "";
    if (document.fullscreenElement) { document.exitFullscreen().catch(function () {}); }
    // Swap the iframe out instead of clearing its src: removing src navigates the
    // frame, and that child navigation truncates the joint session history's
    // forward entries - killing Back/Forward replay. Replacing the element still
    // destroys the browsing context (timers and audio stop).
    var blank = document.createElement("iframe");
    blank.id = "frame";
    blank.title = "Mockup preview";
    blank.setAttribute("loading", "lazy");
    blank.setAttribute("allow", "fullscreen; autoplay");
    frame.replaceWith(blank);
    frame = blank;
    clearTimeout(slowTimer);
    current = null;
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  function dismissViewer() {
    if (viewer.hasAttribute("data-closing")) return;
    var s = history.state;
    if (s && s.kd === "viewer" && s.origin !== "seed") {
      // Same guard as the drawer: mark the DOM intent, move history, let route()
      // reconcile. Without the marker a dismiss-back onto a foreign hash (#grid)
      // would be ignored by the router and leave the viewer open.
      viewer.setAttribute("data-closing", "");
      history.back();
      return;
    }
    history.replaceState({ kd: "base" }, "", location.pathname + location.search);
    closeViewerDom();
  }

  function step(delta) {
    var vis = visibleCards();
    if (!vis.length) return;
    var pos = current ? vis.findIndex(function (c) { return c.getAttribute("data-folder") === current.folder; }) : -1;
    var next = pos + delta;
    if (next < 0 || next >= vis.length) return;
    var folder = vis[next].getAttribute("data-folder");
    open(folder, byFolder[folder].pages[0].path, { push: true });
  }

  vprev.addEventListener("click", function () { step(-1); });
  vnext.addEventListener("click", function () { step(1); });
  vclose.addEventListener("click", dismissViewer);
  viewer.addEventListener("click", function (e) { if (e.target === viewer) dismissViewer(); });

  vfull.addEventListener("click", function () {
    // Fullscreen the wrapper, not the iframe: the chrome must stay reachable.
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(function () {});
    } else if (wrap.requestFullscreen) {
      wrap.requestFullscreen().catch(function () { vopen.click(); });
    } else {
      vopen.click(); // iOS Safari before 16.4 and some webviews
    }
  });
  document.addEventListener("fullscreenchange", function () {
    vfull.textContent = document.fullscreenElement ? "Exit fullscreen" : "Fullscreen";
  });

  Array.prototype.forEach.call(grid.querySelectorAll(".card-main"), function (a) {
    a.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      var d = byFolder[a.getAttribute("data-open")];
      if (!d) return;
      e.preventDefault();
      open(d.folder, d.pages[0].path, { push: true });
    });
  });

  document.addEventListener("keydown", function (e) {
    if (!viewer.hasAttribute("open")) return;
    var reader = document.getElementById("reader");
    if (reader && reader.open) return;
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
    if (e.key === "Escape") { if (document.fullscreenElement) document.exitFullscreen().catch(function () {}); else dismissViewer(); e.preventDefault(); }
    else if (!typing && e.key === "ArrowLeft") { step(-1); }
    else if (!typing && e.key === "ArrowRight") { step(1); }
    else if (!typing && (e.key === "f" || e.key === "F")) { vfull.click(); }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key !== "/" || e.defaultPrevented) return;
    if (viewer.hasAttribute("open")) return;
    var reader = document.getElementById("reader");
    if (reader && reader.open) return;
    var el = document.activeElement;
    if (el && (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable)) return;
    e.preventDefault();
    q.focus();
  });

  // --- Theme switch ------------------------------------------------------
  // The dark catalogue is the default; the light mode is the WipEout paper
  // console. The choice is a display preference, so it persists locally.
  var modeToggle = document.getElementById("theme-toggle");
  if (modeToggle) {
    var rootEl = document.documentElement;
    function readMode() {
      try { return localStorage.getItem("kd-page-mode"); } catch (e) { return null; }
    }
    var modeLabel = modeToggle.querySelector(".toggle-label");
    function setMode(mode) {
      if (mode === "light") rootEl.setAttribute("data-mode", "light");
      else rootEl.removeAttribute("data-mode");
      if (modeLabel) modeLabel.textContent = mode === "light" ? "Dark" : "Light";
      try { localStorage.setItem("kd-page-mode", mode); } catch (e) {}
    }
    setMode(readMode() === "light" ? "light" : "dark");
    modeToggle.addEventListener("click", function () {
      setMode(rootEl.getAttribute("data-mode") === "light" ? "dark" : "light");
    });
  }

  // --- Card slideshow ----------------------------------------------------
  // Progressive enhancement: the plate is the server-rendered default and the
  // screenshot only appears once this script runs. Motion is opt-out.
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!reduceMotion || !reduceMotion.matches) {
    Array.prototype.forEach.call(grid.querySelectorAll(".card-plate"), function (plate, i) {
      var shot = plate.querySelector(".card-shot");
      if (!shot) return;
      shot.hidden = false;
      var card = plate.closest(".card") || plate;
      var timer = null;
      var paused = false;
      function start() {
        if (paused || timer) return;
        timer = setInterval(function () { plate.classList.toggle("is-shot"); }, 4200);
      }
      function pause() {
        paused = true;
        clearInterval(timer);
        timer = null;
      }
      card.addEventListener("mouseenter", pause);
      card.addEventListener("mouseleave", function () { paused = false; start(); });
      card.addEventListener("focusin", pause);
      card.addEventListener("focusout", function () { paused = false; start(); });
      // Stagger the first flip so the sheet does not blink in lockstep.
      setTimeout(start, (i % 6) * 350);
    });
  }

  // --- Routing -----------------------------------------------------------
  // "popstate" alone: it fires for hash changes and for pushState, and
  // listening to hashchange too would double-fire in Chrome.
  var readmeDialog = document.getElementById("reader");
  var coldRoute = true;
  function route() {
    var target = parseHash(location.hash, byFolder);
    if (target.kind === "viewer") {
      // The dismiss walk can land on the viewer's own entry; step past it
      // instead of reopening the preview.
      if (viewer.hasAttribute("data-closing")) { dismissStep(); return; }
      if (readmeDialog && readmeDialog.open) document.dispatchEvent(new CustomEvent("kd:reader-route-close"));
      open(target.folder, target.pagePath, { push: false });
    } else if (target.kind === "readme") {
      document.dispatchEvent(new CustomEvent("kd:reader-route", { detail: { key: target.key, section: target.section, cold: coldRoute } }));
    } else if (!location.hash || location.hash === "#" || (readmeDialog && readmeDialog.hasAttribute("data-closing")) || viewer.hasAttribute("data-closing")) {
      if (readmeDialog && readmeDialog.open) document.dispatchEvent(new CustomEvent("kd:reader-route-close"));
      if (viewer.hasAttribute("open")) closeViewerDom();
    }
    coldRoute = false;
  }
  window.addEventListener("popstate", route);

  // Seed the initial entry so Back from the first preview returns to the grid.
  history.replaceState({ kd: "base" }, "", location.href);
  apply();
  route();
})();`;

export { GENERATED_MARK, esc, orderedPages, pagePath };
