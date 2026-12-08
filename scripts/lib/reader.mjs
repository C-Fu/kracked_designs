/**
 * Shared README reader drawer.
 *
 * One implementation for every page: the drawer shell, the ordered template
 * store, the scoped CSS and the script strings composed by inlineScript().
 * Pure string builders - no page renderer imports this module yet.
 */

import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { esc } from './html.mjs';
import { MARKDOWN_CSS, normalize, renderMarkdown } from './markdown.mjs';

/** Root token set shared verbatim with render.mjs, variants.mjs and components.mjs. */
export const READER_CSS = `:root{--bg:#0e1013; --panel:#15191d; --line:#262d34; --text:#e8ecf0; --dim:#8d99a6; --accent:#b8ff66; --accent-2:#67d0ff; --radius:10px; --mono:ui-monospace,SFMono-Regular,"SF Mono",Menlo,Consolas,monospace; --sans:ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;}
.reader{position:fixed;inset:0 0 0 auto;margin:0;padding:0;border:0;border-left:1px solid var(--line);width:min(720px,100vw);max-width:100vw;height:100dvh;max-height:100dvh;background:var(--panel);color:var(--text);font-family:var(--sans);line-height:1.5}
.reader::backdrop{background:rgba(6,8,10,.66)}
.reader-panel{display:flex;flex-direction:column;height:100%;min-height:0}
.reader-bar{flex:none;display:flex;align-items:center;gap:8px;padding:8px 16px 8px 24px;border-bottom:1px solid var(--line);background:var(--panel)}
.reader-title{margin:0;flex:1 1 auto;min-width:0;font-size:16px;font-weight:600;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.reader-badge{flex:0 1 auto;min-width:0;max-width:40%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:var(--mono);font-size:12px;font-weight:400;line-height:1.5;color:var(--dim);border:1px solid var(--line);border-radius:4px;padding:4px 8px}
.reader-close{flex:none;display:inline-flex;align-items:center;justify-content:center;min-width:48px;min-height:48px;padding:0;background:transparent;color:var(--text);border:1px solid transparent;border-radius:var(--radius);font:inherit;font-size:16px;cursor:pointer}
.reader-close:hover{border-color:var(--line)}
.reader-close:focus-visible{outline:2px solid var(--accent-2);outline-offset:4px}
.reader-body{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:24px 24px 48px}
@media (max-width:640px){
  .reader{inset:0;width:100vw;border-left:0}
  .reader-bar{padding:8px 8px 8px 16px}
  .reader-body{padding:16px 16px 48px}
}
${MARKDOWN_CSS}
.reader-body{overflow-wrap:break-word}
.reader-body > :first-child{margin-top:0}
.reader-body h1,.reader-body h2,.reader-body h3,.reader-body h4,.reader-body code{overflow-wrap:anywhere}
.reader-body h1{font-size:32px;font-weight:600;line-height:1.2;margin:0 0 16px}
.reader-body h2{font-size:16px;font-weight:600;line-height:1.3;margin:32px 0 16px;padding-bottom:8px;border-bottom:1px solid var(--line)}
.reader-body h3{font-size:16px;font-weight:600;line-height:1.3;margin:24px 0 8px}
.reader-body h4{font-size:14px;font-weight:600;line-height:1.3;margin:16px 0 8px;color:var(--dim)}
.reader-body p,.reader-body li,.reader-body blockquote{font-size:16px;font-weight:400;line-height:1.5}
.reader-body p{margin:0 0 16px}
.reader-body ul,.reader-body ol{margin:0 0 16px;padding-left:24px}
.reader-body li{margin:0 0 8px}
.reader-body blockquote{margin:0 0 16px;padding:0 16px;border-left:3px solid var(--line);color:var(--dim)}
.reader-body table{display:block;width:max-content;max-width:100%;overflow-x:auto;border-collapse:collapse;margin:0 0 16px}
.reader-body th,.reader-body td{border:1px solid var(--line);padding:8px 16px;font-size:14px;font-weight:400;line-height:1.5;text-align:left;vertical-align:top}
.reader-body th{font-size:16px;font-weight:600}
.reader-body pre{overflow-x:auto;margin:0 0 16px;padding:16px;background:var(--bg);border:1px solid var(--line);border-radius:var(--radius)}
.reader-body pre code{font-family:var(--mono);font-size:14px;font-weight:400;line-height:1.5;padding:0}
.reader-body code{font-family:var(--mono);font-size:14px;font-weight:400;line-height:1.5;padding:0 4px}
.reader-body a{color:var(--accent-2)}
.reader-body a:hover,.reader-body a:focus-visible{text-decoration:underline}
.reader-notice{margin:0 0 16px;padding:8px 12px;border:1px solid var(--line);border-radius:var(--radius);color:var(--dim);font-size:14px;line-height:1.5}
.reader-body hr{margin:32px 0;border:0;border-top:1px solid var(--line)}
@media (prefers-reduced-motion: no-preference){
  .reader-panel{transition:transform 200ms ease-out}
  .reader[open] .reader-panel{transform:translateX(0)}
  @starting-style{
    .reader[open] .reader-panel{transform:translateX(100%)}
  }
}
.reader-toc{margin:0 0 16px;border:1px solid var(--line);border-radius:var(--radius);background:var(--bg)}
.reader-toc-summary{padding:8px 16px;font-size:14px;font-weight:600;line-height:1.5;color:var(--text);cursor:pointer}
.reader-toc-summary:focus-visible{outline:2px solid var(--accent-2);outline-offset:4px}
.reader-toc-nav{padding:0 0 8px}
.reader-toc-list{margin:0;padding:0;list-style:none}
.reader-toc-list .reader-toc-list{padding-left:16px}
.reader-toc-link{display:block;padding:4px 16px;font-size:14px;font-weight:400;line-height:1.5;color:var(--dim);text-decoration:none;border-left:2px solid transparent}
.reader-toc-link:hover{color:var(--text);text-decoration:underline}
.reader-toc-link:focus-visible{outline:2px solid var(--accent-2);outline-offset:4px}
.reader-toc-link[aria-current="location"]{color:var(--text);border-left-color:var(--accent)}`;

/**
 * The one drawer shell emitted per page.
 *
 * @param {{ catalogueHref?: string }} [options]
 * @returns {string}
 */
export function renderReaderShell(options = {}) {
  const catalogueHref = options.catalogueHref ?? 'index.html';
  return `<dialog class="reader" id="reader" aria-labelledby="reader-title" data-reader-state="content" data-catalogue="${esc(catalogueHref)}">
  <div class="reader-panel">
    <header class="reader-bar">
      <h2 class="reader-title" id="reader-title">README</h2>
      <span class="reader-badge" id="reader-badge"></span>
      <button class="reader-close" id="reader-close" type="button" autofocus aria-label="Close README" title="Close README (Esc)"><span aria-hidden="true">✕</span></button>
    </header>
    <div class="reader-body" id="reader-body"></div>
  </div>
</dialog>`;
}

const README_KEY_RE = /^[a-z0-9][a-z0-9_-]*$/i;

/**
 * Ordered inert template store - one <template data-readme> per README.
 *
 * The caller's array order is the only order; object iteration is never used.
 * Every attribute value passes through esc(); `html` is the already-escaped
 * renderMarkdown() fragment and is inserted verbatim.
 *
 * @param {Array<{ key: string, title?: string, html?: string, raw?: string }>} readmes
 * @returns {string}
 */
export function renderTemplateStore(readmes) {
  if (!Array.isArray(readmes)) {
    throw new TypeError('renderTemplateStore expects an array of README entries');
  }
  const seen = new Set();
  return readmes
    .map((entry) => {
      const key = entry && entry.key;
      if (typeof key !== 'string' || !README_KEY_RE.test(key)) {
        throw new TypeError(`renderTemplateStore: invalid README key ${JSON.stringify(key)}`);
      }
      if (seen.has(key)) {
        throw new TypeError(`renderTemplateStore: duplicate README key ${JSON.stringify(key)}`);
      }
      seen.add(key);
      const title = entry.title ?? key;
      const rawAttr =
        typeof entry.raw === 'string' && entry.raw !== '' ? ` data-readme-raw="${esc(entry.raw)}"` : '';
      return `<template data-readme="${esc(key)}" data-readme-title="${esc(title)}"${rawAttr}>${entry.html ?? ''}</template>`;
    })
    .join('\n');
}

/**
 * Compose exactly one inline classic script from script-body parts.
 *
 * @param {...string} parts
 * @returns {string}
 */
export function inlineScript(...parts) {
  const body = parts
    .filter((part) => typeof part === 'string' && part !== '')
    .join('\n')
    .replace(/<\/script/gi, '<\\/script');
  return `<script>\n${body}\n</script>`;
}

/** Read one file and normalise it; any failure is null, never a throw. */
async function readNormalised(file) {
  try {
    return normalize(await readFile(file, 'utf8'));
  } catch {
    return null;
  }
}

/**
 * Load the README corpus once per generate run.
 *
 * Returns `{ root, references, <folder>: normalised text | null }` for every
 * non-seed manifest entry. Theme texts already read by the component corpus
 * are reused instead of re-read; the seed theme contributes no keys.
 *
 * @param {string} rootDir
 * @param {{ mockups: Array<object> }} manifest
 * @param {Record<string, string|null>} [themeReadmeTexts]
 * @returns {Promise<Record<string, string|null>>}
 */
export async function loadReadmeCorpus(rootDir, manifest, themeReadmeTexts = {}) {
  const corpus = {};
  corpus.root = await readNormalised(join(rootDir, 'README.md'));
  corpus.references = await readNormalised(join(rootDir, 'references', 'INDEX.md'));
  const entries = manifest && Array.isArray(manifest.mockups) ? manifest.mockups : [];
  for (const entry of entries) {
    if (!entry || entry.status === 'seed') continue;
    const folder = entry.folder;
    if (Object.prototype.hasOwnProperty.call(themeReadmeTexts, folder)) {
      const text = themeReadmeTexts[folder];
      corpus[folder] = typeof text === 'string' ? normalize(text) : null;
    } else {
      corpus[folder] = await readNormalised(join(rootDir, folder, 'README.md'));
    }
  }
  return corpus;
}

/**
 * The README's first ATX h1 as a fallback label, else the key.
 *
 * @param {string} text
 * @param {string} key
 * @returns {string}
 */
export function readmeTitle(text, key) {
  if (typeof text !== 'string') return String(key);
  const match = /^#\s+(.+?)\s*#*\s*$/m.exec(normalize(text));
  return match ? match[1] : String(key);
}

/**
 * Ordered template entries for one page's baked key list.
 *
 * Iterates the caller's `keys` array (never object keys), drops missing or
 * empty READMEs, and renders each with the page's own link base.
 *
 * @param {string[]} keys
 * @param {Record<string, string|null>} corpus
 * @param {{ linkBaseFor?: (key: string) => string, rawFor?: (key: string) => string }} [options]
 * @returns {Array<{ key: string, title: string, html: string, raw: string }>}
 */
export function readmeTemplateEntries(keys, corpus, { linkBaseFor = () => '', rawFor = (key) => key } = {}) {
  const source = corpus ?? {};
  const entries = [];
  for (const key of Array.isArray(keys) ? keys : []) {
    const text = source[key];
    if (typeof text !== 'string' || text === '') continue;
    entries.push({
      key,
      title: readmeTitle(text, key),
      html: renderMarkdown(text, { key, linkBase: linkBaseFor(key) }),
      raw: rawFor(key),
    });
  }
  return entries;
}

/**
 * The additive anchor attributes for a baked key, or '' when it is not baked.
 *
 * @param {string} key
 * @param {string} section
 * @param {Set<string>} bakedKeys
 * @returns {string}
 */
export function readmeAnchorAttrs(key, section, bakedKeys) {
  if (!(bakedKeys instanceof Set) || !bakedKeys.has(key)) return '';
  const target = typeof section === 'string' ? section : '';
  return ` data-readme="${esc(key)}"` + (target !== '' ? ` data-readme-section="${esc(target)}"` : '');
}

/**
 * The shared hash grammar - one discriminated union for every page.
 *
 * Self-contained ES5 on purpose: its exact source is interpolated into the
 * browser scripts (`parseHash.toString()`), so the unit table proves the
 * shipped text. The first segment decides the grammar; `readme` can never be
 * a folder because folders carry the `_ui` suffix.
 *
 * @param {string} hash
 * @param {Record<string, { pages: Array<{ path: string }> }>|null} byFolder
 * @returns {{kind:'viewer',folder:string,pagePath:string}|{kind:'readme',key:string,section:string}|{kind:'none'}}
 */
export function parseHash(hash, byFolder) {
  var h = String(hash || "").replace(/^#\/?/, "");
  if (!h) return { kind: "none" };
  var parts = h.split("/");
  function decode(segment) {
    try {
      return decodeURIComponent(segment);
    } catch (e) {
      return segment;
    }
  }
  if (parts[0] === "readme") {
    return { kind: "readme", key: decode(parts[1] || ""), section: decode(parts.slice(2).join("/")) };
  }
  var entry = byFolder ? byFolder[parts[0]] : null;
  if (entry) {
    var pagePath = parts.slice(1).join("/");
    if (!pagePath) pagePath = entry.pages && entry.pages[0] ? entry.pages[0].path : "index.html";
    return { kind: "viewer", folder: parts[0], pagePath: pagePath };
  }
  return { kind: "none" };
}

/**
 * TOC entries from a heading collection - h2-h4 only, in document order.
 *
 * Self-contained ES5 on purpose: its exact source ships inside READER_CORE_JS
 * (`readerTocEntries.toString()`), so the unit table proves the shipped text.
 * A heading with no id is skipped; an empty label falls back to the id.
 *
 * @param {ArrayLike<{ tagName: string, id: string, textContent: string }>} headings
 * @returns {Array<{ level: number, id: string, text: string }>}
 */
export function readerTocEntries(headings) {
  var entries = [];
  for (var i = 0; i < headings.length; i++) {
    var heading = headings[i];
    var tag = heading.tagName || "";
    if (tag !== "H2" && tag !== "H3" && tag !== "H4") continue;
    var id = heading.id || "";
    if (!id) continue;
    var text = (heading.textContent || "").trim() || id;
    entries.push({ level: Number(tag.charAt(1)), id: id, text: text });
  }
  return entries;
}

/**
 * Nest TOC entries by heading level: level k nests under the nearest
 * preceding entry with a smaller level (a level skip nests directly).
 *
 * @param {Array<{ level: number, id: string, text: string }>} entries
 * @returns {Array<{ entry: object, children: Array }>}
 */
export function readerTocNest(entries) {
  var roots = [];
  var stack = [];
  for (var i = 0; i < entries.length; i++) {
    var node = { entry: entries[i], children: [] };
    while (stack.length && stack[stack.length - 1].entry.level >= entries[i].level) stack.pop();
    if (stack.length) stack[stack.length - 1].children.push(node);
    else roots.push(node);
    stack.push(node);
  }
  return roots;
}

/**
 * The TOC <details> open rule: open for one through ten entries.
 *
 * @param {number} count
 * @returns {boolean}
 */
export function readerTocOpen(count) {
  return count >= 1 && count <= 10;
}

/**
 * Drawer behaviour - one IIFE: trigger delegation, open/close, template clone,
 * header derivation, the single drawer history writer and focus save/restore.
 */
export const READER_CORE_JS = String.raw`(function () {
  "use strict";
  var dialog = document.getElementById("reader");
  var title = document.getElementById("reader-title");
  var badge = document.getElementById("reader-badge");
  var closeBtn = document.getElementById("reader-close");
  var body = document.getElementById("reader-body");
  if (!dialog || !title || !badge || !closeBtn || !body) return;
  if (typeof dialog.showModal !== "function") return;

  ${parseHash.toString()}
  ${readerTocEntries.toString()}
  ${readerTocNest.toString()}
  ${readerTocOpen.toString()}

  var templates = Object.create(null);
  var nodes = document.querySelectorAll("template[data-readme]");
  for (var i = 0; i < nodes.length; i++) {
    templates[nodes[i].getAttribute("data-readme")] = nodes[i];
  }
  var lastFocus = null;
  var stack = [];
  var lockCount = 0;
  var savedOverflow = "";
  var savedPadding = "";
  var pointerOnDialog = false;
  var currentKey = "";
  var currentSection = "";
  var tocEl = null;
  var tocLinks = [];
  var tocHeadings = [];
  var tocObserver = null;

  function pushSurface(entry) { stack.push(entry); }
  function popSurface() { return stack.pop(); }
  function topSurface() { return stack.length ? stack[stack.length - 1] : null; }

  function routeUrl(key, section) {
    var url = "#readme/" + encodeURIComponent(key);
    if (section) url += "/" + encodeURIComponent(section);
    return url;
  }

  function entryState(key, section, origin) {
    return { kd: "readme", key: key, section: section || "", origin: origin };
  }

  function originOf() {
    var s = history.state;
    return s && s.kd === "readme" ? (s.origin || null) : null;
  }

  function pushEntry(state, url) {
    history.pushState(state, "", url);
  }

  function replaceEntry(state, url) {
    history.replaceState(state, "", url);
  }

  function writeRoute(mode, key, section) {
    if (mode === "push") pushEntry(entryState(key, section, "push"), routeUrl(key, section));
    else if (mode === "seed") replaceEntry(entryState(key, section, "seed"), routeUrl(key, section));
    else if (mode === "replace") replaceEntry(entryState(key, section, originOf() || "push"), routeUrl(key, section));
  }

  function dismissReader() {
    if (dialog.hasAttribute("data-closing")) return;
    var s = history.state;
    if (s && s.kd === "readme" && s.origin !== "seed") {
      dialog.setAttribute("data-closing", "");
      history.back();
      return;
    }
    replaceEntry({ kd: "base" }, location.pathname + location.search);
    closeSurface();
  }

  function lockScroll() {
    if (lockCount === 0) {
      savedOverflow = document.body.style.overflow;
      savedPadding = document.body.style.paddingRight;
      var gap = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.overflow = "hidden";
      if (gap > 0) document.body.style.paddingRight = gap + "px";
    }
    lockCount += 1;
  }

  function unlockScroll() {
    if (lockCount === 0) return;
    lockCount -= 1;
    if (lockCount === 0) {
      document.body.style.overflow = savedOverflow;
      document.body.style.paddingRight = savedPadding;
    }
  }

  function safeHref(href) {
    if (!href) return "";
    var scheme = /^([a-z][a-z0-9+.-]*):/i.exec(href);
    if (scheme && !/^https?$/i.test(scheme[1])) return "";
    return href;
  }

  function stateLink(href, label) {
    var a = document.createElement("a");
    a.href = href;
    a.textContent = label;
    return a;
  }

  function renderMissing(key) {
    var catalogue = safeHref(dialog.getAttribute("data-catalogue") || "index.html") || "index.html";
    var frag = document.createDocumentFragment();
    var heading = document.createElement("h2");
    heading.textContent = "README not found";
    var message = document.createElement("p");
    message.textContent = "No documentation available for ";
    var code = document.createElement("code");
    code.textContent = key;
    message.appendChild(code);
    frag.appendChild(heading);
    frag.appendChild(message);
    frag.appendChild(stateLink(catalogue, "Browse the catalogue"));
    body.replaceChildren(frag);
  }

  function renderEmpty(raw) {
    var href = safeHref(raw);
    var catalogue = safeHref(dialog.getAttribute("data-catalogue") || "index.html") || "index.html";
    var frag = document.createDocumentFragment();
    var heading = document.createElement("h2");
    heading.textContent = "Nothing documented yet";
    var message = document.createElement("p");
    message.textContent = "This README exists but has no content yet. Open the raw README to check the source file.";
    frag.appendChild(heading);
    frag.appendChild(message);
    frag.appendChild(stateLink(href || catalogue, href ? "Open raw README ↗" : "Browse the catalogue"));
    body.replaceChildren(frag);
  }

  function revealSection(section) {
    var previous = body.querySelector(".reader-notice");
    if (previous && previous.parentNode) previous.parentNode.removeChild(previous);
    var targets = body.querySelectorAll("[id]");
    for (var j = 0; j < targets.length; j++) {
      if (targets[j].id === section) {
        targets[j].scrollIntoView({ block: "start" });
        activateTocForSection(section);
        return;
      }
    }
    if (!section) return;
    var notice = document.createElement("p");
    notice.className = "reader-notice";
    notice.appendChild(document.createTextNode("Section "));
    var slug = document.createElement("code");
    slug.textContent = section;
    notice.appendChild(slug);
    notice.appendChild(document.createTextNode(" not found"));
    body.insertBefore(notice, body.firstChild);
  }

  function buildToc(key) {
    var headings = body.querySelectorAll("h2, h3, h4");
    var entries = readerTocEntries(headings);
    if (entries.length === 0) return;
    var headingById = Object.create(null);
    for (var h = 0; h < headings.length; h++) {
      if (headings[h].id) headingById[headings[h].id] = headings[h];
    }
    var details = document.createElement("details");
    details.className = "reader-toc";
    details.open = readerTocOpen(entries.length);
    var summary = document.createElement("summary");
    summary.className = "reader-toc-summary";
    summary.textContent = "Contents (" + entries.length + ")";
    details.appendChild(summary);
    var nav = document.createElement("nav");
    nav.className = "reader-toc-nav";
    nav.setAttribute("aria-label", "README sections");
    details.appendChild(nav);

    function renderList(items, parent) {
      var list = document.createElement("ul");
      list.className = "reader-toc-list";
      for (var i = 0; i < items.length; i++) {
        var item = document.createElement("li");
        var link = document.createElement("a");
        link.className = "reader-toc-link";
        link.setAttribute("href", routeUrl(key, items[i].entry.id));
        link.textContent = items[i].entry.text;
        item.appendChild(link);
        tocLinks.push(link);
        tocHeadings.push(headingById[items[i].entry.id]);
        if (items[i].children.length) renderList(items[i].children, item);
        list.appendChild(item);
      }
      parent.appendChild(list);
    }

    renderList(readerTocNest(entries), nav);
    body.insertBefore(details, body.firstChild);
    tocEl = details;
  }

  function activateToc(index) {
    for (var i = 0; i < tocLinks.length; i++) tocLinks[i].removeAttribute("aria-current");
    if (index >= 0 && tocLinks[index]) tocLinks[index].setAttribute("aria-current", "location");
  }

  function observeToc() {
    if (typeof IntersectionObserver !== "function" || tocHeadings.length === 0) return;
    tocObserver = new IntersectionObserver(function () {
      if (!tocObserver) return;
      var rootTop = body.getBoundingClientRect().top;
      var band = body.clientHeight * 0.3;
      var first = -1;
      var above = -1;
      for (var i = 0; i < tocHeadings.length; i++) {
        if (!tocHeadings[i]) continue;
        var rect = tocHeadings[i].getBoundingClientRect();
        var relTop = rect.top - rootTop;
        if (rect.bottom - rootTop > 0 && relTop < band && first < 0) first = i;
        if (relTop <= 0) above = i;
      }
      activateToc(first >= 0 ? first : above);
    }, { root: body, rootMargin: "0px 0px -70% 0px", threshold: 0 });
    for (var i = 0; i < tocHeadings.length; i++) {
      if (tocHeadings[i]) tocObserver.observe(tocHeadings[i]);
    }
  }

  function activateTocForSection(section) {
    if (!tocObserver) return;
    for (var i = 0; i < tocHeadings.length; i++) {
      if (tocHeadings[i] && tocHeadings[i].id === section) {
        activateToc(i);
        return;
      }
    }
  }

  function teardownReaderUi() {
    if (tocObserver) {
      tocObserver.disconnect();
      tocObserver = null;
    }
    if (tocEl && tocEl.parentNode) tocEl.parentNode.removeChild(tocEl);
    tocEl = null;
    tocLinks = [];
    tocHeadings = [];
  }

  function openReader(key, section, trigger, mode) {
    teardownReaderUi();
    if (!dialog.open) lastFocus = trigger || document.activeElement;
    var tpl = templates[key];
    var raw = tpl ? tpl.getAttribute("data-readme-raw") : (trigger ? trigger.getAttribute("href") : "");
    var state;
    if (tpl) {
      body.replaceChildren(tpl.content.cloneNode(true));
      var h1 = body.querySelector("h1");
      title.textContent = (h1 && h1.textContent.trim()) || tpl.getAttribute("data-readme-title") || key;
      if (body.textContent.trim() === "") {
        state = "empty";
        renderEmpty(raw);
      } else {
        state = "content";
        buildToc(key);
        observeToc();
      }
    } else {
      state = "missing";
      title.textContent = key;
      renderMissing(key);
    }
    badge.textContent = key;
    badge.title = key;
    dialog.setAttribute("data-reader-state", state);
    if (!dialog.open) {
      dialog.showModal();
      pushSurface({ id: "reader", close: closeSurface });
      lockScroll();
    }
    currentKey = key;
    currentSection = section || "";
    if (mode) writeRoute(mode, key, section || "");
    closeBtn.focus({ preventScroll: true });
    if (section) revealSection(section);
    document.dispatchEvent(new CustomEvent("kd:reader-open", { detail: { key: key } }));
  }

  function closeSurface() {
    if (!dialog.open) return;
    dialog.close();
    teardownReaderUi();
    popSurface();
    unlockScroll();
    var target = lastFocus;
    lastFocus = null;
    if (target && target.isConnected && target.focus && !dialog.contains(target)) {
      target.focus({ preventScroll: true });
    } else if (dialog.contains(document.activeElement)) {
      document.activeElement.blur();
    }
  }

  function guardEscape(e) {
    if (e.key !== "Escape" || !dialog.open) return;
    e.stopImmediatePropagation();
  }

  dialog.addEventListener("cancel", function (e) {
    e.preventDefault();
    if (topSurface()) dismissReader();
  });

  document.addEventListener("keydown", guardEscape);

  dialog.addEventListener("pointerdown", function (e) {
    pointerOnDialog = e.target === dialog;
  });

  dialog.addEventListener("click", function (e) {
    if (e.target !== dialog || !pointerOnDialog) {
      pointerOnDialog = false;
      return;
    }
    pointerOnDialog = false;
    if (window.getSelection && String(window.getSelection()) !== "") return;
    dismissReader();
  });

  document.addEventListener("click", function (e) {
    var anchor = e.target && e.target.closest ? e.target.closest("a[data-readme]") : null;
    if (!anchor) return;
    if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    openReader(
      anchor.getAttribute("data-readme"),
      anchor.getAttribute("data-readme-section") || "",
      anchor,
      dialog.open ? "replace" : "push"
    );
  });

  body.addEventListener("click", function (e) {
    var anchor = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!anchor) return;
    if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    var target = parseHash(anchor.getAttribute("href"), null);
    if (target.kind !== "readme") return;
    e.preventDefault();
    if (target.key === currentKey) {
      replaceEntry(entryState(target.key, target.section, originOf() || "push"), routeUrl(target.key, target.section));
      currentSection = target.section;
      revealSection(target.section);
    } else {
      openReader(target.key, target.section, null, "replace");
    }
  });

  document.addEventListener("kd:reader-route", function (e) {
    var detail = e.detail || {};
    openReader(detail.key, detail.section || "", null, detail.cold ? "seed" : "none");
  });

  document.addEventListener("kd:reader-route-close", function () {
    dialog.removeAttribute("data-closing");
    closeSurface();
  });

  closeBtn.addEventListener("click", dismissReader);
})();`;

/**
 * Readme-only route glue - one IIFE: parse #readme/<key>[/<section>], bridge to
 * the core over DOM events and listen to popstate only. Writes no history:
 * the drawer core owns every drawer history write.
 */
export const README_ROUTE_JS = String.raw`(function () {
  "use strict";
  var dialog = document.getElementById("reader");
  if (!dialog) return;

  ${parseHash.toString()}

  function route(cold) {
    var target = parseHash(location.hash, null);
    if (target.kind === "readme") {
      dialog.removeAttribute("data-closing");
      document.dispatchEvent(new CustomEvent("kd:reader-route", { detail: { key: target.key, section: target.section, cold: !!cold } }));
      return;
    }
    if (location.hash === "" || location.hash === "#" || dialog.hasAttribute("data-closing")) {
      document.dispatchEvent(new CustomEvent("kd:reader-route-close"));
    }
  }

  window.addEventListener("popstate", function () { route(false); });
  route(true);
})();`;
