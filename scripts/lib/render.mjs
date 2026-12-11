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
import { renderPageThemeCss } from './themes.mjs';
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

function renderCard(entry, index, baked = new Set()) {
  const pages = orderedPages(entry);
  const def = pages[0];
  const href = `#/${entry.folder}/${def.path}`;
  const readmeAttrs = readmeAnchorAttrs(entry.folder, '', baked);
  const swatches = entry.palette
    .map((hex) => `<span class="sw" style="--c:${esc(hex)}" title="${esc(hex)}"></span>`)
    .join('');
  const tags = entry.tags
    .map((t) => `<button type="button" class="tag" data-tag="${esc(t)}">${esc(t)}</button>`)
    .join('');
  const variantsLabel = pages.length === 1 ? '1 page' : `${pages.length} pages`;
  const variants = `<a class="variants" href="${esc(entry.folder)}/variants.html" aria-label="Open ${esc(entry.title)} variants — ${variantsLabel}">${variantsLabel}</a>`;

  return `<article class="card" data-folder="${esc(entry.folder)}" data-density="${esc(entry.density)}" data-tags="${esc(entry.tags.join(' '))}" data-order="${index}">
  <a class="card-main" href="${esc(href)}" data-open="${esc(entry.folder)}">
    <div class="card-swatch" aria-hidden="true">${swatches}</div>
    <h2 class="card-title">${esc(entry.title)}</h2>
    <p class="card-sub">${esc(entry.subtitle)}</p>
    <p class="card-prompt"><span aria-hidden="true">&#8250;</span> ${esc(entry.prompt)}</p>
  </a>
  <div class="card-meta">
    <span class="badge badge-${esc(entry.density)}">${esc(entry.density)}</span>
    ${variants}
    <code class="folder">${esc(entry.folder)}/</code>
  </div>
  <div class="card-tags">${tags}</div>
  <div class="card-actions">
    <a class="link-open" href="${esc(entry.folder)}/" target="_blank" rel="noopener">Open &#8599;</a>
    <a class="link-readme" href="${esc(entry.folder)}/README.md"${readmeAttrs}>README &#8599;</a>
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

export function renderCatalogue(manifest, readmes = {}, themeFile = undefined, plannedFile = EMPTY_PLANNED_FILE) {
  const effectCss = renderPageThemeCss(themeFile);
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
  const tags = [...new Set(entries.flatMap((e) => e.tags))].sort();
  const tagButtons = tags
    .map((t) => `<button type="button" class="filter-tag" data-tag="${esc(t)}">${esc(t)}</button>`)
    .join('');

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
body{margin:0;background:var(--kd-background);color:var(--kd-text);font-family:var(--kd-font-sans);line-height:1.5;-webkit-font-smoothing:antialiased}
a{color:inherit}
::selection{background:var(--kd-accent);color:var(--kd-background)}
code{font-family:var(--kd-font-mono);font-size:.9em}
.visually-hidden{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
.hero{max-width:1180px;margin:0 auto;padding:56px 20px 8px}
.hero h1{margin:0;font-size:clamp(28px,4vw,44px);letter-spacing:-.02em}
.hero h1 span{color:var(--kd-accent)}
.hero p{max-width:62ch;color:var(--kd-text-muted);margin:.6rem 0 0}
.hero nav{margin-top:1.1rem;display:flex;gap:1rem;flex-wrap:wrap;font-size:.9rem}
.hero nav a{color:var(--kd-accent);text-decoration:none;border-bottom:1px dotted currentColor}
.toolbar{max-width:1180px;margin:24px auto 0;padding:0 20px;display:flex;gap:12px;flex-wrap:wrap;align-items:center}
.search{flex:1 1 260px;min-width:200px}
.search input{width:100%;padding:10px 12px;border-radius:var(--kd-radius);border:1px solid var(--kd-border);background:var(--kd-surface);color:var(--kd-text);font:inherit}
.search input:focus{outline:2px solid var(--kd-accent-alt);outline-offset:1px}
.density{display:flex;gap:0;border:1px solid var(--kd-border);border-radius:var(--kd-radius);overflow:hidden}
.density button{background:var(--kd-surface);color:var(--kd-text-muted);border:0;padding:10px 14px;font:inherit;cursor:pointer}
.density button[aria-pressed="true"]{background:var(--kd-accent);color:var(--kd-background);font-weight:600}
.filters{max-width:1180px;margin:12px auto 0;padding:0 20px;display:flex;gap:6px;flex-wrap:wrap}
.filter-tag{background:transparent;color:var(--kd-text-muted);border:1px solid var(--kd-border);border-radius:999px;padding:4px 10px;font:inherit;font-size:.8rem;cursor:pointer}
.filter-tag[aria-pressed="true"]{color:var(--kd-background);background:var(--kd-accent);border-color:var(--kd-accent)}
.count{max-width:1180px;margin:16px auto 0;padding:0 20px;color:var(--kd-text-muted);font-size:.85rem}
.grid{max-width:1180px;margin:12px auto 64px;padding:0 20px;display:grid;gap:16px;grid-template-columns:repeat(auto-fill,minmax(280px,1fr))}
.card{background:var(--kd-surface);border:1px solid var(--kd-border);border-radius:var(--kd-radius);padding:16px;display:flex;flex-direction:column;gap:10px;transition:border-color .15s ease,transform .15s ease}
.card:hover{border-color:var(--kd-accent-alt)}
.card[hidden]{display:none}
.card-main{text-decoration:none;display:flex;flex-direction:column;gap:8px}
.card-swatch{display:flex;height:34px;border-radius:6px;overflow:hidden;border:1px solid var(--kd-border)}
.sw{flex:1;background:var(--c)}
.card-title{margin:0;font-size:1.02rem;line-height:1.3}
.card-sub{margin:0;color:var(--kd-text-muted);font-size:.85rem}
.card-prompt{margin:0;font-size:.8rem;color:var(--kd-text-muted);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.card-meta{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:.75rem}
.badge{border-radius:999px;padding:2px 8px;border:1px solid var(--kd-border)}
.badge-consumer{color:var(--kd-text);border-color:var(--kd-border);background:var(--kd-surface)}
.badge-enterprise{color:var(--kd-text);border-color:var(--kd-border);background:var(--kd-surface)}
.variants{color:var(--kd-accent);text-decoration:none}
.variants:hover,.variants:focus-visible{text-decoration:underline}
.folder{color:var(--kd-text-muted)}
.card-tags{display:flex;gap:4px;flex-wrap:wrap}
.tag{background:transparent;border:1px dashed var(--kd-border);color:var(--kd-text-muted);font:inherit;font-size:.72rem;border-radius:4px;padding:1px 6px;cursor:pointer}
.tag:hover{color:var(--kd-text);border-color:var(--kd-accent-alt)}
.card-actions{display:flex;gap:12px;flex-wrap:wrap;margin-top:auto;padding-top:4px;font-size:.8rem}
.card-actions a,.card-actions button{color:var(--kd-accent);text-decoration:none;background:none;border:0;padding:0;font:inherit;cursor:pointer}
.card-actions a:hover,.card-actions button:hover{text-decoration:underline}
.ns-note{max-width:1180px;margin:0 auto;padding:0 20px;color:var(--kd-text-muted);font-size:.8rem}
.forward-note{max-width:1180px;margin:0 auto 16px;padding:0 20px;display:flex;flex-wrap:wrap;align-items:baseline;gap:8px 16px;font-size:14px;line-height:1.5}
.forward-main{color:var(--kd-accent);font-size:16px;font-weight:600;text-decoration:none;border-bottom:1px dotted currentColor}
.forward-json{color:var(--kd-text-muted)}
.forward-json a{color:var(--kd-accent);font-family:var(--kd-font-mono);text-decoration:none;border-bottom:1px dotted currentColor}
.forward-main:hover,.forward-main:focus-visible,.forward-json a:hover,.forward-json a:focus-visible{border-bottom-style:solid}
.forward-note a:focus-visible{outline:2px solid var(--kd-accent-alt);outline-offset:2px}
.shelf-root{max-width:1180px;margin:32px auto 64px;padding:0 20px}
.ns-list{max-width:1180px;margin:12px auto 64px;padding:0 20px}
.ns-list ul{color:var(--kd-text-muted)}
/* Viewer */
.viewer{position:fixed;inset:0;background:color-mix(in srgb,var(--kd-background) 86%,transparent);backdrop-filter:blur(6px);display:none;z-index:50;padding:12px}
.viewer[open]{display:flex}
.viewer-wrap{background:var(--kd-surface);border:1px solid var(--kd-border);border-radius:12px;display:flex;flex-direction:column;flex:1;min-width:0;overflow:hidden}
.viewer-wrap:fullscreen{border-radius:0;border:0}
.viewer-bar{display:flex;gap:10px;align-items:center;padding:10px 12px;border-bottom:1px solid var(--kd-border);flex-wrap:wrap}
.viewer-bar .vtitle{font-weight:600;font-size:.9rem;margin-right:auto;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.viewer-bar button,.viewer-bar a{background:var(--kd-background);color:var(--kd-text);border:1px solid var(--kd-border);border-radius:8px;padding:6px 10px;font:inherit;font-size:.8rem;cursor:pointer;text-decoration:none}
.viewer-bar button:hover,.viewer-bar a:hover{border-color:var(--kd-accent-alt)}
.viewer-bar [disabled]{opacity:.4;cursor:default}
.viewer-stage{position:relative;flex:1;background:#0a0c0e;min-height:0}
.viewer-stage iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:#fff}
.slow{position:absolute;left:50%;top:16px;transform:translateX(-50%);background:var(--kd-surface);border:1px solid var(--kd-border);border-radius:8px;padding:8px 12px;font-size:.8rem;display:none;z-index:2}
.slow[data-on]{display:block}
.slow a{color:var(--kd-accent)}
@media (max-width:640px){
  .hero{padding-top:32px}
  .grid{grid-template-columns:1fr}
  .viewer{padding:0}
  .viewer-wrap{border-radius:0;border:0}
  .viewer-bar .vtitle{width:100%;margin-right:0}
}
${SHELF_CSS}
${effectCss ? `${effectCss}\n` : ''}${READER_CSS}
</style>
</head>
<body>
<header class="hero">
  <h1><span>://</span>kracked<span>_</span>designs</h1>
  <p>A curated catalogue of single-file HTML UI mockups. Each one is a moodboard-to-interface experiment: the reference it translates, the prompt that produced it, and the isolated components it ships.</p>
  <nav>
    <a href="README.md"${attrs('root')}>How this repo works</a>
    <a href="README.md#the-prompt-formula"${attrs('root', 'the-prompt-formula')}>The prompt formula</a>
    <a href="references/INDEX.md"${attrs('references')}>Seeds &amp; reference index</a>
    <a href="components.html">Component index</a>
    <a href="theme-preview.html">Theme preview</a>
    <a href="#grid">Browse themes</a>
    <a href="#upcoming">Upcoming themes</a>
  </nav>
</header>

<div class="toolbar">
  <div class="search"><label class="visually-hidden" for="q">Search</label>
    <input id="q" type="search" placeholder="Search titles, prompts and tags&#8230;" autocomplete="off"></div>
  <div class="density" role="group" aria-label="Density">
    <button type="button" data-density="" aria-pressed="true">All</button>
    <button type="button" data-density="consumer" aria-pressed="false">Consumer</button>
    <button type="button" data-density="enterprise" aria-pressed="false">Enterprise</button>
  </div>
</div>
<div class="filters" id="filters" role="group" aria-label="Tags">${tagButtons}</div>
<p class="count" id="count"></p>

<main class="grid" id="grid">
${cards}
</main>

${forwardNote}

${shelf}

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

  var state = { q: "", density: "", tags: [] };

  function apply() {
    var needle = state.q.trim().toLowerCase();
    var shown = 0;
    cards.forEach(function (card) {
      var d = byFolder[card.getAttribute("data-folder")];
      var hay = (d.title + " " + d.subtitle + " " + d.prompt + " " + d.tags.join(" ")).toLowerCase();
      var ok = true;
      if (needle && hay.indexOf(needle) === -1) ok = false;
      if (ok && state.density && d.density !== state.density) ok = false;
      if (ok && state.tags.length) {
        ok = state.tags.every(function (t) { return d.tags.indexOf(t) !== -1; });
      }
      card.hidden = !ok;
      if (ok) shown++;
    });
    countEl.textContent = shown + " of " + cards.length + " mockups";
  }

  q.addEventListener("input", function () { state.q = q.value; apply(); });

  densityButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.density = btn.getAttribute("data-density");
      densityButtons.forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
      apply();
    });
  });

  function toggleTag(tag) {
    var i = state.tags.indexOf(tag);
    if (i === -1) state.tags.push(tag); else state.tags.splice(i, 1);
    tagButtonsAll.forEach(function (b) {
      b.setAttribute("aria-pressed", String(state.tags.indexOf(b.getAttribute("data-tag")) !== -1));
    });
    apply();
    if (!liveUrl()) revealFirst();
  }

  tagButtonsAll.forEach(function (b) {
    b.addEventListener("click", function () { toggleTag(b.getAttribute("data-tag")); });
  });
  Array.prototype.forEach.call(grid.querySelectorAll(".card .tag"), function (b) {
    b.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); toggleTag(b.getAttribute("data-tag")); });
  });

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

  function liveUrl() { return parseHash(location.hash, byFolder).kind !== "none"; }

  function revealFirst() {
    var v = visibleCards();
    if (v.length) v[0].querySelector(".card-main").click();
  }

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
