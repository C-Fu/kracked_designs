/**
 * Cross-theme component index for kracked_designs.
 *
 * One parse of the theme README CMP rows (table and numbered-list
 * formats) plus the component hooks on manifest-listed mockup pages
 * feeds both public artifacts: `components.json` (machine-readable
 * envelope) and `components.html` (static human listing). The pure
 * parsers/builder/renderers below work only on strings and objects;
 * the single async loader owns the disk reads. Joins are exact only:
 * normalized CMP-token equality (CMP- prefix required) or verbatim
 * slug equality against the frozen slugify. Nothing is invented,
 * renumbered, or fuzzy-matched.
 */

import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { normalisePath } from './manifest.mjs';
import { BASE_URL, PUBLIC_SCHEMA_VERSION } from './catalogue.mjs';
import { GENERATED_MARK, esc, pagePath } from './render.mjs';
import { renderPageEffectCss } from './themes.mjs';
import {
  READER_CSS,
  renderReaderShell,
  renderTemplateStore,
  inlineScript,
  READER_CORE_JS_MERGED,
  README_ROUTE_JS,
  readmeTemplateEntries,
  readmeAnchorAttrs,
} from './reader.mjs';

/** Frozen slugify: strip parenthesized groups, collapse separators. */
export function slugifyComponentName(name) {
  return String(name ?? '')
    .toLowerCase()
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const TABLE_CANDIDATE_RE = /^\s*\|\s*`?[^|\n]*\bCMP-\d+\b/i;
const TABLE_ROW_RE = /^\|\s*`?(CMP-\d+)`?\s*\|\s*\*\*(.+?)\*\*\s*\|(.*)\|\s*$/i;
// List candidates must open with the bold entry marker: a plain
// ordered-list example mentioning a CMP token is prose, not a row
// (a missing closing marker still counts and fails parsing below).
const LIST_CANDIDATE_RE = /^\s*\d+[.)]\s+\*\*.*\bCMP-\d+\b/i;
const LIST_ROW_RE =
  /^\s*\d+\.\s+\*\*`?(CMP-\d+)`?(?:\s*\/\/\s*([^`*]+?))?`?\s*(?:\(([^)]*)\))?\*\*\s*$/i;
const HEADING_RE = /^\s*#/;
const RULE_RE = /^\s*---\s*$/;

/**
 * Parse one theme README's CMP rows.
 *
 * Table rows keep the description greedy to the last pipe on the line
 * (real descriptions contain literal pipes). List entries take their
 * description from the following lines until the next list candidate,
 * heading, or --- rule, with leading "- " bullets stripped and the
 * non-empty lines joined by single spaces.
 *
 * Returns { entries, candidateCount, failures } and never throws on
 * malformed text: every candidate that fails its format regex lands
 * in failures with its 1-based line number.
 */
export function parseReadmeComponents(text) {
  const lines = String(text ?? '').split(/\r?\n/);
  const entries = [];
  const failures = [];
  let candidateCount = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const isTableCandidate = TABLE_CANDIDATE_RE.test(line);
    const isListCandidate = !isTableCandidate && LIST_CANDIDATE_RE.test(line);
    if (!isTableCandidate && !isListCandidate) continue;
    candidateCount++;

    if (isTableCandidate) {
      const m = line.match(TABLE_ROW_RE);
      if (!m) {
        failures.push({ line: i + 1, text: line.trim() });
        continue;
      }
      entries.push({
        token: m[1],
        name: m[2].trim(),
        description: m[3].trim(),
        format: 'table',
      });
      continue;
    }

    const m = line.match(LIST_ROW_RE);
    if (!m) {
      failures.push({ line: i + 1, text: line.trim() });
      continue;
    }
    const parenthetical = (m[3] ?? '').trim();
    const slugPart = (m[2] ?? '').trim();
    const name = parenthetical || slugPart || m[1];
    const descriptionLines = [];
    for (let j = i + 1; j < lines.length; j++) {
      const next = lines[j];
      if (LIST_CANDIDATE_RE.test(next) || HEADING_RE.test(next) || RULE_RE.test(next)) break;
      const trimmed = next.trim();
      const stripped = trimmed.startsWith('- ') ? trimmed.slice(2).trim() : trimmed;
      if (stripped) descriptionLines.push(stripped);
    }
    entries.push({
      token: m[1],
      name,
      description: descriptionLines.join(' '),
      format: 'list',
    });
  }

  return { entries, candidateCount, failures };
}

const HOOK_RE = /\sdata-(?:ui-)?component\s*=\s*(?:"([^"]*)"|'([^']*)')/g;

/**
 * Component hook values on one mockup page, in document order.
 *
 * The attribute-anchored regex requires whitespace before the
 * attribute name and a quoted value right after `component`, which
 * excludes CSS selector text, bare prose mentions, and decoy
 * attributes such as the id/role variants.
 */
export function parseHtmlHooks(html) {
  const values = [];
  const text = String(html ?? '');
  HOOK_RE.lastIndex = 0;
  let m;
  while ((m = HOOK_RE.exec(text)) !== null) {
    values.push(m[1] ?? m[2] ?? '');
  }
  return values;
}

function codeUnitCompare(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

function orderCompare(a, b) {
  if (a.order !== b.order) return a.order - b.order;
  return codeUnitCompare(a.folder, b.folder);
}

function tokenNumericValue(token) {
  const m = String(token).match(/(\d+)\s*$/);
  return m ? Number.parseInt(m[1], 10) : 0;
}

function recordOrderCompare(a, b) {
  const aCmp = /^CMP-\d+$/i.test(a.sourceId);
  const bCmp = /^CMP-\d+$/i.test(b.sourceId);
  if (aCmp && bCmp) {
    const byNumber = tokenNumericValue(a.sourceId) - tokenNumericValue(b.sourceId);
    if (byNumber !== 0) return byNumber;
    return codeUnitCompare(a.sourceId, b.sourceId);
  }
  if (aCmp) return -1;
  if (bCmp) return 1;
  return codeUnitCompare(a.sourceId, b.sourceId);
}

function sourceIdForGroup(group) {
  return group.token !== null ? group.token : group.value;
}

function makeRecord({ key, folder, sourceId, readme, html, name, description, status, sources }) {
  return {
    key,
    folder,
    sourceId,
    rawIds: { readme, html },
    name,
    description,
    status,
    sources,
  };
}

/**
 * Build the component index from a manifest and a corpus snapshot
 * ({ readmeTexts, pageTexts }). Pure: no disk, no clock.
 *
 * The seed theme contributes a zero-count coverage row and no
 * records; corpus texts keyed under a seed folder are never
 * consulted. Duplicate normalized README tokens keep the first
 * parsed entry (validation owns the error). Classification follows
 * the frozen join rules: token match (CMP only), slug match, both
 * agreeing = matched, conflicts or shared slugs = ambiguous,
 * neither = html-only, unconsumed entries = readme-only.
 */
export function buildComponentIndex(manifest, corpus) {
  const readmeTexts = corpus?.readmeTexts ?? {};
  const pageTexts = corpus?.pageTexts ?? {};
  const themes = [...manifest.mockups].sort(orderCompare);

  const coverageThemes = {};
  const themeTitles = {};
  const readmePresent = {};
  const cmpLessThemes = [];
  const allComponents = [];

  const totals = {
    themes: manifest.mockups.length,
    components: 0,
    readmeEntries: 0,
    htmlHooks: 0,
    matched: 0,
    readmeOnly: 0,
    htmlOnly: 0,
    ambiguous: 0,
  };
  const statusKey = {
    matched: 'matched',
    'readme-only': 'readmeOnly',
    'html-only': 'htmlOnly',
    ambiguous: 'ambiguous',
  };

  for (const entry of themes) {
    const folder = entry.folder;
    const seed = entry.status === 'seed';
    themeTitles[folder] = entry.title;

    const readmeText = seed ? null : (readmeTexts[folder] ?? null);
    readmePresent[folder] = !seed && readmeText !== null;

    const parsed = readmeText === null ? { entries: [] } : parseReadmeComponents(readmeText);
    const keptEntries = [];
    const seenTokens = new Set();
    for (const parsedEntry of parsed.entries) {
      const normalized = parsedEntry.token.toUpperCase();
      if (seenTokens.has(normalized)) continue;
      seenTokens.add(normalized);
      keptEntries.push(parsedEntry);
    }

    // Hook groups in scan order: manifest pages in array order,
    // occurrences in document order.
    const groups = [];
    const groupByKey = new Map();
    if (!seed) {
      for (const page of entry.pages) {
        const file = pagePath(entry, page);
        const pageText = pageTexts[file] ?? null;
        if (pageText === null || pageText === undefined) continue;
        const values = parseHtmlHooks(pageText);
        for (const value of values) {
          let kind = 'slug';
          let token = null;
          let slugPart = value;
          const cmp = value.match(/^(CMP-\d+)(?:\s*\/\/\s*(.*))?$/i);
          const comp = cmp ? null : value.match(/^(COMP-\d+)(?:\s*:\s*(.*))?$/i);
          if (cmp) {
            kind = 'cmp';
            token = cmp[1];
            slugPart = cmp[2] ?? '';
          } else if (comp) {
            kind = 'comp';
            token = comp[1];
            slugPart = comp[2] ?? '';
          }
          const groupKey =
            token !== null ? `token:${token.toUpperCase()}` : `slug:${value}`;
          let group = groupByKey.get(groupKey);
          if (!group) {
            group = { kind, token, slugPart, value, files: [] };
            groupByKey.set(groupKey, group);
            groups.push(group);
          }
          if (!group.files.includes(file)) group.files.push(file);
        }
      }
    }

    const byToken = new Map();
    const bySlug = new Map();
    for (const kept of keptEntries) {
      byToken.set(kept.token.toUpperCase(), kept);
      const slug = slugifyComponentName(kept.name);
      if (slug) {
        const list = bySlug.get(slug) ?? [];
        list.push(kept);
        bySlug.set(slug, list);
      }
    }

    const consumed = new Set();
    const records = [];

    const readmeSource = () => ({ kind: 'readme', file: `${folder}/README.md` });
    const htmlSources = (group) => group.files.map((file) => ({ kind: 'html', file }));

    for (const group of groups) {
      const tokenEntry =
        group.kind === 'cmp' ? (byToken.get(group.token.toUpperCase()) ?? null) : null;
      const slugified = slugifyComponentName(group.slugPart);
      const slugMatches = slugified ? (bySlug.get(slugified) ?? []) : [];

      if (slugMatches.length > 1 || (tokenEntry && slugMatches.length === 1 && slugMatches[0] !== tokenEntry)) {
        const involved = new Set(slugMatches);
        if (tokenEntry) involved.add(tokenEntry);
        for (const involvedEntry of involved) consumed.add(involvedEntry);
        const sortedSlug = [...slugMatches].sort((a, b) => {
          const byNumber = tokenNumericValue(a.token) - tokenNumericValue(b.token);
          return byNumber !== 0 ? byNumber : codeUnitCompare(a.token, b.token);
        });
        const chosen = tokenEntry ?? sortedSlug[0];
        records.push(
          makeRecord({
            key: `${folder}#${chosen.token}`,
            folder,
            sourceId: chosen.token,
            readme: chosen.token,
            html: group.value,
            name: chosen.name,
            description: chosen.description,
            status: 'ambiguous',
            sources: [readmeSource(), ...htmlSources(group)],
          }),
        );
        continue;
      }

      const soleEntry = tokenEntry ?? (slugMatches.length === 1 ? slugMatches[0] : null);
      if (soleEntry) {
        if (consumed.has(soleEntry)) {
          // Double-claim freeze: a second hook group claiming an
          // already-matched entry is ambiguous, keyed by its own
          // hook candidate so record keys stay unique.
          const sourceId = sourceIdForGroup(group);
          records.push(
            makeRecord({
              key: `${folder}#${sourceId}`,
              folder,
              sourceId,
              readme: soleEntry.token,
              html: group.value,
              name: soleEntry.name,
              description: soleEntry.description,
              status: 'ambiguous',
              sources: [readmeSource(), ...htmlSources(group)],
            }),
          );
        } else {
          consumed.add(soleEntry);
          records.push(
            makeRecord({
              key: `${folder}#${soleEntry.token}`,
              folder,
              sourceId: soleEntry.token,
              readme: soleEntry.token,
              html: group.value,
              name: soleEntry.name,
              description: soleEntry.description,
              status: 'matched',
              sources: [readmeSource(), ...htmlSources(group)],
            }),
          );
        }
        continue;
      }

      const sourceId = sourceIdForGroup(group);
      records.push(
        makeRecord({
          key: `${folder}#${sourceId}`,
          folder,
          sourceId,
          readme: null,
          html: group.value,
          name: null,
          description: null,
          status: 'html-only',
          sources: htmlSources(group),
        }),
      );
    }

    for (const kept of keptEntries) {
      if (consumed.has(kept)) continue;
      records.push(
        makeRecord({
          key: `${folder}#${kept.token}`,
          folder,
          sourceId: kept.token,
          readme: kept.token,
          html: null,
          name: kept.name,
          description: kept.description,
          status: 'readme-only',
          sources: [readmeSource()],
        }),
      );
    }

    records.sort(recordOrderCompare);

    const themeCounts = {
      readmeEntries: keptEntries.length,
      htmlHooks: groups.length,
      matched: 0,
      readmeOnly: 0,
      htmlOnly: 0,
      ambiguous: 0,
    };
    for (const record of records) {
      themeCounts[statusKey[record.status]]++;
    }
    coverageThemes[folder] = themeCounts;
    if (themeCounts.readmeEntries === 0) cmpLessThemes.push(folder);

    totals.components += records.length;
    totals.readmeEntries += themeCounts.readmeEntries;
    totals.htmlHooks += themeCounts.htmlHooks;
    totals.matched += themeCounts.matched;
    totals.readmeOnly += themeCounts.readmeOnly;
    totals.htmlOnly += themeCounts.htmlOnly;
    totals.ambiguous += themeCounts.ambiguous;

    allComponents.push(...records);
  }

  const unmatchedHooks = allComponents
    .filter((record) => record.status === 'html-only' || record.status === 'ambiguous')
    .map((record) => record.key);

  return {
    counts: totals,
    coverage: {
      themes: coverageThemes,
      cmpLessThemes,
      unmatchedHooks,
    },
    components: allComponents,
    themeTitles,
    readmePresent,
  };
}

/**
 * Load the corpus snapshot for a manifest: README texts and
 * manifest-page texts for non-seed entries only. Any read failure
 * yields null for that slot; seed entries produce no keys, so seed
 * files are never read even when they exist on disk.
 */
export async function loadComponentCorpus(rootDir, manifest) {
  const corpus = { readmeTexts: {}, pageTexts: {} };
  for (const entry of manifest.mockups) {
    if (entry.status === 'seed') continue;
    try {
      corpus.readmeTexts[entry.folder] = await readFile(
        join(rootDir, entry.folder, 'README.md'),
        'utf8',
      );
    } catch {
      corpus.readmeTexts[entry.folder] = null;
    }
    for (const page of entry.pages) {
      const key = normalisePath(pagePath(entry, page));
      try {
        corpus.pageTexts[key] = await readFile(join(rootDir, entry.folder, page.path), 'utf8');
      } catch {
        corpus.pageTexts[key] = null;
      }
    }
  }
  return corpus;
}

export const COMPONENTS_CSS = `:root{
  --bg:#0e1013; --panel:#15191d; --line:#262d34; --text:#e8ecf0; --dim:#8d99a6;
  --accent:#b8ff66; --accent-2:#67d0ff; --radius:10px;
  --mono:ui-monospace,SFMono-Regular,"SF Mono",Menlo,Consolas,monospace;
  --sans:ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;
}
*{box-sizing:border-box}
html{color-scheme:dark}
body{margin:0;background:var(--bg);color:var(--text);font-family:var(--sans);line-height:1.5}
a{color:var(--accent-2)}
a:hover{text-decoration:underline}
a:focus-visible{outline:2px solid var(--accent-2);outline-offset:4px}
.page{max-width:1180px;margin:0 auto;padding:24px 24px 48px}
h1{font-size:32px;font-weight:600;line-height:1.2;margin:16px 0 8px;overflow-wrap:break-word}
.subtitle{font-size:16px;font-weight:400;line-height:1.5;color:var(--dim);margin:0 0 16px;overflow-wrap:break-word}
.meta{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:0 0 32px;font-size:14px;font-weight:400;line-height:1.5}
.totals{color:var(--dim);overflow-wrap:break-word}
.theme{margin:0 0 32px}
h2{font-size:16px;font-weight:600;line-height:1.3;margin:0 0 8px;overflow-wrap:break-word}
.folder-code{font-family:var(--mono);font-size:12px;font-weight:400;line-height:1.5;color:var(--dim);overflow-wrap:anywhere}
.coverage{font-size:14px;font-weight:400;line-height:1.5;color:var(--dim);margin:0 0 8px;overflow-wrap:break-word}
.theme-readme{font-size:14px;font-weight:400;line-height:1.5;margin:0 0 16px}
.rows{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.row{background:var(--panel);border:1px solid var(--line);border-radius:var(--radius);padding:16px;display:flex;flex-direction:column;gap:8px}
.identity{font-size:16px;font-weight:600;line-height:1.3;display:flex;gap:8px;flex-wrap:wrap;align-items:center;overflow-wrap:break-word}
.badge{border:1px solid var(--line);border-radius:4px;padding:4px 8px;font-size:12px;font-weight:400;line-height:1.5;color:var(--dim)}
.badge-matched{color:var(--accent);border:1px solid color-mix(in srgb, var(--accent) 40%, transparent)}
.badge-ambiguous{color:var(--accent-2);border:1px solid color-mix(in srgb, var(--accent-2) 40%, transparent)}
.badge-readme-only{color:var(--dim)}
.badge-html-only{color:var(--dim)}
.keyline{font-family:var(--mono);font-size:14px;font-weight:400;line-height:1.5;color:var(--dim);overflow-wrap:anywhere}
.rawid{font-family:var(--mono);font-size:14px;font-weight:400;line-height:1.5;color:var(--dim);overflow-wrap:anywhere}
.description{font-size:16px;font-weight:400;line-height:1.5;margin:0;overflow-wrap:break-word}
.sources{display:flex;gap:16px;flex-wrap:wrap;font-size:14px;font-weight:400;line-height:1.5}
.empty-theme{font-size:16px;font-weight:400;line-height:1.5;color:var(--dim);margin:0;overflow-wrap:break-word}
.empty-heading{overflow-wrap:break-word}
.visually-hidden{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
.filter-bar{position:sticky;top:0;z-index:10;display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 32px;padding:16px;background:var(--bg);border:1px solid var(--line);border-radius:var(--radius);font-size:14px;font-weight:400;line-height:1.5}
.filter-bar[hidden]{display:none}
.filter-search{flex:1 1 260px;min-width:200px}
.filter-field{display:flex;align-items:center;gap:8px;min-width:0}
.filter-field label{color:var(--dim)}
.filter-bar input,.filter-bar select,.filter-bar button,.filter-empty button{background:var(--panel);color:var(--text);border:1px solid var(--line);border-radius:var(--radius);padding:8px 16px;font-family:var(--sans);font-size:14px;font-weight:400;line-height:1.5}
.filter-bar input{width:100%}
.filter-bar select{max-width:100%;min-width:0}
.filter-bar button,.filter-empty button{cursor:pointer}
.filter-bar :focus-visible,.filter-empty button:focus-visible{outline:2px solid var(--accent-2);outline-offset:4px}
.filter-count{margin-left:auto;color:var(--dim)}
.filter-empty{margin:0 0 32px}
.filter-empty[hidden]{display:none}
.filter-empty button{margin-top:8px}
.row[hidden]{display:none}
.theme[hidden]{display:none}
@media (max-width:640px){
  .page{padding:16px 16px 48px}
  .filter-count{margin-left:0;flex-basis:100%}
}`;

/** The one q cap: the search input's maxlength and the parser's limit. */
export const FILTER_QUERY_MAX = 200;

/**
 * Canonical filter query string (D-01): fixed q, theme, status order,
 * empty values omitted, every value encodeURIComponent-encoded.
 *
 * Self-contained ES5 on purpose: its exact source is interpolated into
 * COMPONENTS_FILTER_JS (`serialiseFilterSearch.toString()`), so the unit
 * table proves the shipped text. No backtick or template opener.
 */
export function serialiseFilterSearch(state) {
  var s = state || {};
  var q = String(s.q == null ? '' : s.q).trim().replace(/\s+/g, ' ');
  var parts = [];
  if (q) parts.push('q=' + encodeURIComponent(q));
  if (s.theme) parts.push('theme=' + encodeURIComponent(String(s.theme)));
  if (s.status) parts.push('status=' + encodeURIComponent(String(s.status)));
  return parts.length ? '?' + parts.join('&') : '';
}

/**
 * Validated filter state from a query string (D-01, D-02).
 *
 * Splits on & and each pair at its first = BEFORE decoding; + maps to a
 * space before a guarded decodeURIComponent; the first occurrence of a
 * known name wins; unknown names and empty pairs are ignored. q is kept
 * only when non-empty after trim/collapse and within FILTER_QUERY_MAX;
 * theme/status only when they are members of the supplied allowlists.
 *
 * Self-contained ES5 on purpose: its exact source is interpolated into
 * COMPONENTS_FILTER_JS (`parseFilterSearch.toString()`), so the unit table
 * proves the shipped text. No backtick or template opener.
 */
export function parseFilterSearch(search, themeValues, statusValues) {
  var out = { q: '', theme: '', status: '' };
  var text = String(search == null ? '' : search);
  if (text.charAt(0) === '?') text = text.slice(1);
  var pairs = text.split('&');
  var seen = {};
  for (var i = 0; i < pairs.length; i++) {
    var pair = pairs[i];
    if (!pair) continue;
    var eq = pair.indexOf('=');
    if (eq === -1) continue;
    var name = pair.slice(0, eq);
    if (name !== 'q' && name !== 'theme' && name !== 'status') continue;
    if (seen[name]) continue;
    seen[name] = true;
    var value;
    try {
      value = decodeURIComponent(pair.slice(eq + 1).replace(/\+/g, ' '));
    } catch (e) {
      continue;
    }
    if (name === 'q') {
      var q = value.trim().replace(/\s+/g, ' ');
      if (q && q.length <= FILTER_QUERY_MAX) out.q = q;
    } else if (name === 'theme') {
      if (themeValues.indexOf(value) !== -1) out.theme = value;
    } else if (statusValues.indexOf(value) !== -1) {
      out.status = value;
    }
  }
  return out;
}

export const COMPONENTS_FILTER_JS = String.raw`(function () {
  "use strict";
  var bar = document.getElementById("filter-bar");
  var search = document.getElementById("component-search");
  var theme = document.getElementById("component-theme");
  var status = document.getElementById("component-status");
  var clear = document.getElementById("filter-clear");
  var count = document.getElementById("filter-count");
  var live = document.getElementById("filter-live");
  var empty = document.getElementById("filter-empty");
  var emptyEcho = document.getElementById("filter-empty-echo");
  var emptyClear = document.getElementById("filter-empty-clear");
  var sections = Array.prototype.slice.call(document.querySelectorAll(".theme"));
  var rows = Array.prototype.slice.call(document.querySelectorAll(".row"));

  if (!bar || !search || !theme || !status || !clear || !count || !live || !empty || !emptyEcho || !emptyClear) return;
  if (!sections.length || !rows.length) return;
  for (var g = 0; g < rows.length; g++) {
    if (!rows[g].getAttribute("data-search") || !rows[g].getAttribute("data-folder") || !rows[g].getAttribute("data-status")) return;
  }

  var total = rows.length;
  var noun = total === 1 ? "component" : "components";
  var announceTimer = null;
  var urlTimer = null;
  var FILTER_QUERY_MAX = ${FILTER_QUERY_MAX};
  var statusWords = {
    matched: "Matched",
    "readme-only": "README-only",
    "html-only": "HTML-only",
    ambiguous: "Ambiguous"
  };

  function fold(value) {
    return String(value).toLowerCase().replace(/[-_\s]+/g, " ").trim();
  }

  ${serialiseFilterSearch.toString()}

  ${parseFilterSearch.toString()}

  function allowlist(select) {
    var values = [];
    for (var i = 0; i < select.options.length; i++) {
      if (select.options[i].value !== "") values.push(select.options[i].value);
    }
    return values;
  }

  function currentState() {
    return {
      q: search.value.trim().replace(/\s+/g, " "),
      theme: theme.value,
      status: status.value
    };
  }

  function writeUrl(mode) {
    var canonical = serialiseFilterSearch(currentState());
    if (canonical === location.search) return;
    try {
      var merged = Object.assign({}, history.state, { kdFilter: currentState() });
      var url = location.pathname + canonical + location.hash;
      if (mode === "push") history.pushState(merged, "", url);
      else history.replaceState(merged, "", url);
    } catch (e) {}
  }

  function restore(announce) {
    var parsed = parseFilterSearch(location.search, allowlist(theme), allowlist(status));
    search.value = parsed.q;
    theme.value = parsed.theme;
    status.value = parsed.status;
    apply(announce);
  }

  function scheduleUrl() {
    if (urlTimer !== null) clearTimeout(urlTimer);
    urlTimer = setTimeout(function () {
      urlTimer = null;
      writeUrl("push");
    }, 250);
  }

  function commitUrl() {
    if (urlTimer !== null) clearTimeout(urlTimer);
    urlTimer = null;
    writeUrl("push");
  }

  function apply(announce) {
    var folded = fold(search.value).split(" ");
    var tokens = [];
    var t;
    for (t = 0; t < folded.length; t++) if (folded[t]) tokens.push(folded[t]);
    var active = search.value.trim() !== "" || theme.value !== "" || status.value !== "";
    var shown = 0;
    var i;
    for (i = 0; i < rows.length; i++) {
      var row = rows[i];
      var hay = fold(row.getAttribute("data-search"));
      var ok = true;
      for (t = 0; t < tokens.length && ok; t++) if (hay.indexOf(tokens[t]) === -1) ok = false;
      if (ok && theme.value !== "" && row.getAttribute("data-folder") !== theme.value) ok = false;
      if (ok && status.value !== "" && row.getAttribute("data-status") !== status.value) ok = false;
      row.hidden = !ok;
      if (ok) shown++;
    }
    for (i = 0; i < sections.length; i++) {
      var section = sections[i];
      var sectionRows = section.querySelectorAll(".row");
      if (sectionRows.length === 0) {
        section.hidden = active;
      } else {
        var anyVisible = false;
        for (var j = 0; j < sectionRows.length; j++) if (!sectionRows[j].hidden) anyVisible = true;
        section.hidden = !anyVisible;
      }
    }
    count.textContent = shown + " of " + total + " " + noun + " shown";
    clear.hidden = !active;
    empty.hidden = !(active && shown === 0);
    if (!empty.hidden) {
      var fragments = [];
      if (search.value.trim() !== "") fragments.push('search "' + search.value.trim() + '"');
      if (theme.value !== "") {
        var option = theme.options[theme.selectedIndex];
        fragments.push('theme "' + (option ? option.getAttribute("data-title") : theme.value) + '"');
      }
      if (status.value !== "") fragments.push('status "' + (statusWords[status.value] || status.value) + '"');
      emptyEcho.textContent = "0 of " + total + " " + noun + " shown. Active filters: " + fragments.join(", ") + ".";
    }
    var focused = document.activeElement;
    if (focused && focused !== document.body && focused.closest) {
      var holder = focused.closest(".row, .theme");
      if (holder && holder.hidden) search.focus();
    }
    if (announce === false) return;
    if (announceTimer !== null) clearTimeout(announceTimer);
    announceTimer = setTimeout(function () {
      if (count.textContent !== live.textContent) live.textContent = count.textContent;
    }, 500);
  }

  function reset() {
    search.value = "";
    theme.value = "";
    status.value = "";
    apply();
    commitUrl();
    search.focus();
  }

  restore(false);
  if (location.search !== serialiseFilterSearch(currentState())) writeUrl("replace");

  search.addEventListener("input", function () {
    apply();
    scheduleUrl();
  });
  theme.addEventListener("change", function () {
    apply();
    commitUrl();
  });
  status.addEventListener("change", function () {
    apply();
    commitUrl();
  });
  clear.addEventListener("click", reset);
  emptyClear.addEventListener("click", reset);
  search.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && search.value !== "") {
      event.preventDefault();
      search.value = "";
      apply();
      commitUrl();
    }
  });
  window.addEventListener("popstate", function () {
    if (urlTimer !== null) clearTimeout(urlTimer);
    urlTimer = null;
    restore(true);
  });
  document.addEventListener("keydown", function (event) {
    if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey) return;
    var target = event.target;
    var tag = target && target.tagName ? target.tagName.toLowerCase() : "";
    if (tag === "input" || tag === "select" || tag === "textarea" || (target && target.isContentEditable)) return;
    event.preventDefault();
    search.focus();
  });
  bar.hidden = false;
})();`;

/** Machine-readable envelope: explicit whitelist literal, Phase 5 style. */
export function renderComponentsJson(index) {
  return `${JSON.stringify(
    {
      schemaVersion: PUBLIC_SCHEMA_VERSION,
      baseUrl: BASE_URL,
      counts: index.counts,
      coverage: index.coverage,
      components: index.components,
    },
    null,
    2,
  )}\n`;
}

function entryLabel(count, singular, plural) {
  return count === 1 ? singular : plural;
}

function renderRow(record, themeTitle, baked = new Set()) {
  const identity = record.name !== null && record.name !== undefined ? record.name : record.sourceId;
  const searchParts = [identity, record.key];
  if (record.rawIds.readme !== null && record.rawIds.readme !== undefined) searchParts.push(record.rawIds.readme);
  if (record.rawIds.html !== null && record.rawIds.html !== undefined) searchParts.push(record.rawIds.html);
  searchParts.push(record.folder, themeTitle, record.status);
  const lines = [
    `        <div class="identity"><span>${esc(identity)}</span> <span class="badge badge-${esc(record.status)}">${esc(record.status)}</span></div>`,
    `        <div class="keyline">${esc(record.key)}</div>`,
  ];
  if (record.rawIds.readme !== null && record.rawIds.readme !== undefined) {
    lines.push(`        <div class="rawid">README id: ${esc(record.rawIds.readme)}</div>`);
  }
  if (record.rawIds.html !== null && record.rawIds.html !== undefined) {
    lines.push(`        <div class="rawid">HTML hook: ${esc(record.rawIds.html)}</div>`);
  }
  if (
    record.description !== null &&
    record.description !== undefined &&
    String(record.description).trim() !== ''
  ) {
    lines.push(`        <p class="description">${esc(record.description)}</p>`);
  }
  const sourceLinks = record.sources
    .map((source) => {
      if (source.kind === 'readme') {
        return `<a href="${esc(source.file)}"${readmeAnchorAttrs(record.folder, '', baked)} aria-label="${esc(`Open the ${record.folder} README \u2014 source for ${record.key}`)}">README <span aria-hidden="true">&#8599;</span></a>`;
      }
      const filename = String(source.file).split('/').pop();
      return `<a href="${esc(source.file)}" aria-label="${esc(`Open ${source.file} \u2014 source for ${record.key}`)}">${esc(filename)} <span aria-hidden="true">&#8599;</span></a>`;
    })
    .join(' ');
  lines.push(`        <div class="sources">${sourceLinks}</div>`);
  return `      <li class="row" data-folder="${esc(record.folder)}" data-status="${esc(record.status)}" data-search="${esc(searchParts.join(' '))}">\n${lines.join('\n')}\n      </li>`;
}

/** Static human listing: grouped by theme in manifest order, no scripting. */
export function renderComponentsHtml(index, readmes = {}, themeFile = undefined) {
  const effectCss = renderPageEffectCss(themeFile);
  const counts = index.counts;
  const totalsLine = `${counts.components} components indexed \u00b7 ${counts.matched} matched \u00b7 ${counts.readmeOnly} README-only \u00b7 ${counts.htmlOnly} HTML-only \u00b7 ${counts.ambiguous} ambiguous`;

  const themeKeys =
    counts.components === 0
      ? []
      : Object.keys(index.coverage.themes).filter((folder) => index.readmePresent[folder]);
  const entries = readmeTemplateEntries(themeKeys, readmes, {
    linkBaseFor: (folder) => folder,
    rawFor: (folder) => `${folder}/README.md`,
  });
  const baked = new Set(entries.map((e) => e.key));

  const header = `<header>
    <p><a class="back" href="index.html" aria-label="Back to the kracked_designs catalogue"><span aria-hidden="true">&#8592;</span> Back to catalogue</a></p>
    <h1>Component index</h1>
    <p class="subtitle">Every documented UI component across all themes, mirrored from components.json \u2014 README entries and mockup hooks reconciled as found, with gaps shown as data.</p>
    <div class="meta"><span class="totals">${esc(totalsLine)}</span> <a href="components.json" aria-label="Open components.json, the machine-readable component index for this page">components.json <span aria-hidden="true">&#8599;</span></a></div>
  </header>`;

  const recordsByFolder = new Map();
  for (const record of index.components) {
    const list = recordsByFolder.get(record.folder) ?? [];
    list.push(record);
    recordsByFolder.set(record.folder, list);
  }

  let listing;
  let filterBar = '';
  let emptyRegion = '';
  let filterScript = '';
  if (counts.components === 0) {
    listing = `<div class="empty">
      <h2>No components are indexed yet</h2>
      <p class="empty-theme">No README CMP entries or mockup HTML hooks were found in any theme. Browse every theme from the catalogue instead.</p>
    </div>`;
  } else {
    const bearingFolders = Object.keys(index.coverage.themes).filter(
      (folder) => (recordsByFolder.get(folder) ?? []).length > 0,
    );
    const themeOptions = bearingFolders
      .map((folder) => {
        const title = index.themeTitles[folder] ?? folder;
        return `<option value="${esc(folder)}" data-title="${esc(title)}">${esc(title)} (${recordsByFolder.get(folder).length})</option>`;
      })
      .join('');
    const statusOptions = [
      ['matched', 'Matched', counts.matched],
      ['readme-only', 'README-only', counts.readmeOnly],
      ['html-only', 'HTML-only', counts.htmlOnly],
      ['ambiguous', 'Ambiguous', counts.ambiguous],
    ]
      .map(([value, label, n]) => `<option value="${esc(value)}">${esc(label)} (${n})</option>`)
      .join('');
    filterBar = `<div class="filter-bar" id="filter-bar" hidden>
  <div class="filter-search">
    <label class="visually-hidden" for="component-search">Search components by name, key, raw id, theme or status (press / to jump to search, Esc clears)</label>
    <input id="component-search" type="search" autocomplete="off" maxlength="${FILTER_QUERY_MAX}" placeholder="Search name, key, theme or status\u2026" title="Press / to focus search \u00b7 Esc clears the search text">
  </div>
  <div class="filter-field">
    <label for="component-theme">Theme</label>
    <select id="component-theme"><option value="">All themes (${bearingFolders.length})</option>${themeOptions}</select>
  </div>
  <div class="filter-field">
    <label for="component-status">Status</label>
    <select id="component-status"><option value="">All statuses (${counts.components})</option>${statusOptions}</select>
  </div>
  <button id="filter-clear" type="button" hidden>Clear filters</button>
  <span class="filter-count" id="filter-count">${counts.components} of ${counts.components} ${entryLabel(counts.components, 'component', 'components')} shown</span>
  <span class="visually-hidden" role="status" id="filter-live"></span>
</div>`;
    emptyRegion = `<div class="filter-empty" id="filter-empty" hidden>
  <h2>No components match the active filters</h2>
  <p class="empty-theme" id="filter-empty-echo"></p>
  <button id="filter-empty-clear" type="button">Clear filters</button>
</div>`;
    filterScript = `<script>
${COMPONENTS_FILTER_JS}
</script>`;

    const sections = Object.keys(index.coverage.themes).map((folder) => {
      const title = index.themeTitles[folder] ?? folder;
      const themeCounts = index.coverage.themes[folder];
      const coverageLine = `${themeCounts.readmeEntries} ${entryLabel(themeCounts.readmeEntries, 'README entry', 'README entries')} \u00b7 ${themeCounts.htmlHooks} ${entryLabel(themeCounts.htmlHooks, 'HTML hook', 'HTML hooks')} \u00b7 ${themeCounts.matched} matched \u00b7 ${themeCounts.readmeOnly} README-only \u00b7 ${themeCounts.htmlOnly} HTML-only \u00b7 ${themeCounts.ambiguous} ambiguous`;
      const readmeLink = index.readmePresent[folder]
        ? `\n    <p class="theme-readme"><a href="${esc(`${folder}/README.md`)}"${readmeAnchorAttrs(folder, '', baked)} aria-label="${esc(`Open the ${title} README`)}">README <span aria-hidden="true">&#8599;</span></a></p>`
        : '';
      const records = recordsByFolder.get(folder) ?? [];
      const body =
        records.length === 0
          ? `    <p class="empty-theme">No components are indexed for ${esc(title)} (${esc(folder)}/): no README CMP entries and no HTML hooks were found.</p>`
          : `    <ul class="rows">\n${records.map((record) => renderRow(record, title, baked)).join('\n')}\n    </ul>`;
      return `<section id="${esc(folder)}" class="theme">
    <h2>${esc(title)} <span class="folder-code">${esc(folder)}/</span></h2>
    <p class="coverage">${esc(coverageLine)}</p>${readmeLink}
${body}
  </section>`;
    });
    listing = sections.join('\n');
  }

  const readerRegion =
    entries.length > 0
      ? `${renderTemplateStore(entries)}
${renderReaderShell({ catalogueHref: 'index.html' })}
${inlineScript(READER_CORE_JS_MERGED, README_ROUTE_JS)}`
      : '';

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Component index \u2014 kracked_designs</title>
<!-- ${GENERATED_MARK} from the theme READMEs and mockup hooks. Edit the sources, not this file. -->
<style>
${COMPONENTS_CSS}
${effectCss ? `${effectCss}\n` : ''}${READER_CSS}
</style>
</head>
<body>
<div class="page">
${header}
${filterBar}
${emptyRegion}
${listing}
</div>
${readerRegion}
${filterScript}
</body>
</html>
`;
}
