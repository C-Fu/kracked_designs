/**
 * Shared README reader drawer.
 *
 * One implementation for every page: the drawer shell, the ordered template
 * store, the scoped CSS and the script strings composed by inlineScript().
 * Pure string builders - no page renderer imports this module yet.
 */

import { esc } from './html.mjs';
import { MARKDOWN_CSS } from './markdown.mjs';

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
.reader-body th{font-weight:600}
.reader-body pre{overflow-x:auto;margin:0 0 16px;padding:16px;background:var(--bg);border:1px solid var(--line);border-radius:var(--radius)}
.reader-body pre code{font-family:var(--mono);font-size:14px;font-weight:400;line-height:1.5;padding:0}
.reader-body code{font-family:var(--mono);font-size:14px;font-weight:400;line-height:1.5;padding:0 4px}
.reader-body a{color:var(--accent-2)}
.reader-body a:hover,.reader-body a:focus-visible{text-decoration:underline}
.reader-body hr{margin:32px 0;border:0;border-top:1px solid var(--line)}
@media (prefers-reduced-motion: no-preference){
  .reader-panel{transition:transform 200ms ease-out}
  .reader[open] .reader-panel{transform:translateX(0)}
  @starting-style{
    .reader[open] .reader-panel{transform:translateX(100%)}
  }
}`;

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

/**
 * Drawer behaviour - one IIFE: trigger delegation, open/close, template clone,
 * header derivation and focus save/restore.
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

  var templates = Object.create(null);
  var nodes = document.querySelectorAll("template[data-readme]");
  for (var i = 0; i < nodes.length; i++) {
    templates[nodes[i].getAttribute("data-readme")] = nodes[i];
  }
  var lastFocus = null;

  function openReader(key, section, trigger) {
    lastFocus = trigger || document.activeElement;
    var tpl = templates[key];
    var state;
    if (tpl) {
      body.replaceChildren(tpl.content.cloneNode(true));
      var h1 = body.querySelector("h1");
      title.textContent = (h1 && h1.textContent.trim()) || tpl.getAttribute("data-readme-title") || key;
      state = body.textContent.trim() === "" ? "empty" : "content";
    } else {
      state = "missing";
      title.textContent = key;
    }
    badge.textContent = key;
    badge.title = key;
    dialog.setAttribute("data-reader-state", state);
    if (!dialog.open) dialog.showModal();
    closeBtn.focus({ preventScroll: true });
  }

  function closeSurface() {
    if (!dialog.open) return;
    dialog.close();
    var target = lastFocus;
    lastFocus = null;
    if (target && target.isConnected && target.focus) {
      target.focus({ preventScroll: true });
    } else if (dialog.contains(document.activeElement)) {
      document.activeElement.blur();
    }
  }

  document.addEventListener("click", function (e) {
    var anchor = e.target && e.target.closest ? e.target.closest("a[data-readme]") : null;
    if (!anchor) return;
    if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    openReader(anchor.getAttribute("data-readme"), anchor.getAttribute("data-readme-section") || "", anchor);
  });

  closeBtn.addEventListener("click", closeSurface);
})();`;
