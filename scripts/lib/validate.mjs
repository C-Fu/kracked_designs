/**
 * Structural checks for kracked_designs.
 *
 * Pure module: returns structured findings, never calls process.exit, never
 * writes, never logs. The CLI (scripts/catalog.mjs) owns exit codes and output.
 *
 * Severity policy: the tree is fully reorganised, so a loose root mockup, a
 * missing reference or an unresolvable README link is a regression, not
 * unfinished work. Those codes are errors.
 */

import { readdir, readFile, stat } from 'node:fs/promises';
import { join, dirname, extname } from 'node:path';

import { loadManifest, normalisePath, FOLDER_RE } from './manifest.mjs';
import { GENERATED_MARK } from './render.mjs';
import { loadComponentCorpus, parseReadmeComponents } from './components.mjs';
import { loadThemes, liveThemeFolders, validateTheme, checkContrast, ThemeError, EFFECT_ERROR_CODE } from './themes.mjs';
import { loadPlanned, validatePlannedFile } from './planned.mjs';

// Re-exported for existing consumers (scripts/catalog.mjs, scripts/lib/authoring.mjs):
// the grammar itself lives in manifest.mjs, the single home for shared patterns.
export { FOLDER_RE };

// Empty by design: every code that Phase 1 deferred is now an error.
export const PENDING_CODES = new Set([]);

const CODE_EXT = new Set(['.md', '.html', '.json', '.mjs', '.js', '.css', '.txt', '.yml', '.ps1', '.sh']);

/** The project Pages origin: llms.txt links the machine surfaces with absolute URLs under it. */
const PAGES_PREFIX = 'https://c-fu.github.io/kracked_designs/';

/** A backticked reference path written relative to the repo root. */
const THEME_REF_RE = /^[\w-]+_ui\/references\/[^`\s]+$/i;

function finding(level, code, message, path) {
  return path ? { level, code, message, path } : { level, code, message };
}

async function pathExists(p) {
  try {
    await stat(p);
    return true;
  } catch {
    return false;
  }
}

async function isDirectory(p) {
  try {
    return (await stat(p)).isDirectory();
  } catch {
    return false;
  }
}

async function listFilesRecursive(dir, skipDirs = new Set()) {
  const out = [];
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const e of entries) {
    if (skipDirs.has(e.name)) continue;
    const full = join(dir, e.name);
    if (e.isDirectory()) out.push(...(await listFilesRecursive(full, skipDirs)));
    else out.push(full);
  }
  return out;
}

/** CHK-01: theme folders match the naming convention. */
async function checkFolderNames(rootDir, findings) {
  const entries = await readdir(rootDir, { withFileTypes: true });
  let folders = 0;
  for (const e of entries) {
    if (!e.isDirectory() || !e.name.endsWith('_ui')) continue;
    folders++;
    if (!FOLDER_RE.test(e.name)) {
      findings.push(
        finding('error', 'CHK-01-folder-name', `folder "${e.name}" does not match ${FOLDER_RE}`, e.name),
      );
    }
  }
  return folders;
}

/** CHK-02: manifest entries, pages and references exist on disk. */
async function checkManifestEntries(rootDir, manifest, findings) {
  let pages = 0;
  for (const entry of manifest.mockups) {
    const folderPath = join(rootDir, entry.folder);
    if (!(await isDirectory(folderPath))) {
      findings.push(
        finding('error', 'CHK-02-missing-folder', `entry "${entry.id}": folder "${entry.folder}" does not exist`, entry.folder),
      );
      continue;
    }
    for (const page of entry.pages) {
      pages++;
      const pagePath = entry.folder === '.'
        ? page.path
        : `${entry.folder}/${page.path}`;
      if (!(await pathExists(join(rootDir, pagePath)))) {
        findings.push(
          finding('error', 'CHK-02-missing-page', `entry "${entry.id}": page "${page.path}" missing at ${pagePath}`, pagePath),
        );
      }
    }
    for (const ref of entry.references) {
      if (!(await pathExists(join(rootDir, ref)))) {
        findings.push(
          finding(
            'error',
            'CHK-02-pending-reference',
            `entry "${entry.id}": reference missing at ${ref}`,
            ref,
          ),
        );
      }
    }
    if (entry.status === 'seed' && entry.references.length === 0) {
      findings.push(
        finding(
          'error',
          'CHK-03-seed-empty',
          `seed theme "${entry.folder}" holds no reference material; a seed must carry the images that will inform it`,
          entry.folder,
        ),
      );
    }
  }
  return pages;
}

/** CHK-03: every _ui folder is in the manifest; loose root html is pending. */
async function checkCoverage(rootDir, manifest, findings) {
  const known = new Set(manifest.mockups.map((m) => m.folder));
  const entries = await readdir(rootDir, { withFileTypes: true });
  for (const e of entries) {
    if (e.isDirectory() && e.name.endsWith('_ui') && !known.has(e.name)) {
      findings.push(
        finding('error', 'CHK-03-unlisted-folder', `folder "${e.name}" exists on disk but has no manifest entry`, e.name),
      );
    }
  }

  const loose = [];
  for (const e of entries) {
    if (!e.isFile() || extname(e.name) !== '.html') continue;
    // A generated root page (the catalogue index.html, components.html)
    // is not a loose mockup. It is recognised by the generator's own
    // marker rather than by name, so a hand-written page dropped at the
    // root is still reported.
    const html = await readFile(join(rootDir, e.name), 'utf8');
    if (html.slice(0, 2048).includes(GENERATED_MARK)) continue;
    loose.push(e.name);
  }
  for (const name of loose.sort()) {
    findings.push(
      finding('error', 'CHK-03-pending-move', `loose root mockup "${name}" must live inside a theme folder`, name),
    );
  }
  return loose.length;
}

const EXTERNAL_RE = /^(?:[a-z][a-z0-9+.-]*:|\/\/|#|mailto:|javascript:|data:)/i;

/** CHK-04: mockups are self-contained and iframe-safe. */
async function checkSelfContained(rootDir, manifest, findings) {
  const stats = { checked: 0, relativeAssets: 0, framing: 0, parentAccess: 0 };
  for (const entry of manifest.mockups) {
    for (const page of entry.pages) {
      const rel = `${entry.folder}/${page.path}`;
      const full = join(rootDir, rel);
      if (!(await pathExists(full))) continue;
      const html = await readFile(full, 'utf8');
      stats.checked++;

      const attrRe = /\b(?:src|href)\s*=\s*["']([^"']*)["']/gi;
      let m;
      while ((m = attrRe.exec(html)) !== null) {
        const value = m[1].trim();
        if (!value || EXTERNAL_RE.test(value)) continue;
        findings.push(
          finding('error', 'CHK-04-relative-asset', `${rel}: relative asset reference "${value}" is not self-contained`, rel),
        );
        stats.relativeAssets++;
        break; // one finding per page is enough to fail
      }

      if (/<meta[^>]+http-equiv\s*=\s*["']?X-Frame-Options/i.test(html) || /frame-ancestors/i.test(html)) {
        findings.push(finding('error', 'CHK-04-framing', `${rel}: sets X-Frame-Options / frame-ancestors and cannot be iframed`, rel));
        stats.framing++;
      }

      if (/window\s*\.\s*(top|parent|frameElement)\b/.test(html)) {
        findings.push(finding('warn', 'CHK-04-parent-access', `${rel}: accesses window.top/parent, which may break under an iframe`, rel));
        stats.parentAccess++;
      }
    }
  }
  return stats;
}

/** Strip anchors/queries and reject externals for link resolution. */
function resolveLinkTarget(value) {
  const v = value.trim();
  if (!v) return null;
  if (EXTERNAL_RE.test(v)) return null;
  const cleaned = v.split('#')[0].split('?')[0];
  return cleaned || null;
}

/** CHK-05: links named in READMEs resolve. */
async function checkReadmeLinks(rootDir, findings) {
  const entries = await readdir(rootDir, { withFileTypes: true });
  const readmes = [];
  for (const e of entries) {
    if (e.isDirectory() && e.name.endsWith('_ui')) {
      const p = join(rootDir, e.name, 'README.md');
      if (await pathExists(p)) readmes.push({ dir: join(rootDir, e.name), file: `${e.name}/README.md`, path: p });
    }
  }
  const rootReadme = join(rootDir, 'README.md');
  if (await pathExists(rootReadme)) readmes.push({ dir: rootDir, file: 'README.md', path: rootReadme });

  let checked = 0;
  for (const { dir, file, path } of readmes) {
    const text = await readFile(path, 'utf8');
    const targets = new Set();

    for (const m of text.matchAll(/\]\(([^)\s]+)/g)) {
      const t = resolveLinkTarget(m[1]);
      if (t) targets.add(t);
    }
    for (const m of text.matchAll(/\b(?:src|href)\s*=\s*["']([^"']+)["']/gi)) {
      const t = resolveLinkTarget(m[1]);
      if (t) targets.add(t);
    }
    // Backticked filenames — the shoes_ui README uses this form.
    for (const m of text.matchAll(/`([^`\s]+\.(?:html|png|jpe?g|webp|mp4|avif|md|pdf))`/gi)) {
      const t = m[1].trim();
      // Repo-root-relative theme reference paths are owned by checkReferencePaths.
      if (THEME_REF_RE.test(t)) continue;
      targets.add(t);
    }

    // Backticked reference paths (`<theme>_ui/references/<file>`) are resolved
    // against the repo root by checkReferencePaths, not here.
    for (const t of targets) {
      checked++;
      if (!(await pathExists(join(dir, normalisePath(t))))) {
        const isBackticked = !t.includes('/') && /\.(html|png|jpe?g|webp|mp4|avif|md|pdf)$/i.test(t);
        findings.push(
          finding(
            'error',
            isBackticked ? 'CHK-05-backticked-path' : 'CHK-05-dead-link',
            `${file}: "${t}" does not resolve on disk`,
            file,
          ),
        );
      }
    }
  }
  return checked;
}

/**
 * CHK-05b: a backticked reference path must resolve from the repo root
 * (`<theme>_ui/references/x.jpg` from inside `<theme>_ui/README.md`).
 *
 * Paths in the later themes that are not on disk yet are skipped: CHK-02 already
 * reports a missing reference, and reporting it twice buries the real cause.
 */
async function checkReferencePaths(rootDir, findings) {
  const entries = await readdir(rootDir, { withFileTypes: true });
  const readmes = [];
  for (const e of entries) {
    if (!e.isDirectory()) continue;
    if (!e.name.endsWith('_ui')) continue;
    const p = join(rootDir, e.name, 'README.md');
    if (await pathExists(p)) readmes.push({ file: `${e.name}/README.md`, path: p });
  }

  let checked = 0;
  for (const { file, path } of readmes) {
    const text = await readFile(path, 'utf8');
    for (const m of text.matchAll(/`([\w-]+_ui\/references\/[^`\s]+)`/gi)) {
      const t = m[1].trim();
      if (!(await pathExists(join(rootDir, normalisePath(t))))) continue; // CHK-02 reports it
      checked++;
    }
  }
  return checked;
}

/** CHK-06: site text files decode as strict UTF-8. */
async function checkEncoding(rootDir, findings) {
  const files = await listFilesRecursive(rootDir, new Set(['.git', 'node_modules', '.planning']));
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let checked = 0;
  for (const full of files) {
    if (!CODE_EXT.has(extname(full).toLowerCase())) continue;
    checked++;
    const rel = full.slice(rootDir.length + 1).replace(/\\/g, '/');
    const bytes = await readFile(full);
    try {
      const text = decoder.decode(bytes);
      if (rel.endsWith('.json') && text.charCodeAt(0) === 0xfeff) {
        findings.push(finding('warn', 'CHK-06-bom', `${rel}: UTF-8 BOM present`, rel));
      }
    } catch {
      findings.push(finding('error', 'CHK-06-encoding', `${rel}: not valid UTF-8`, rel));
    }
  }
  return checked;
}

/** Markers a README must carry (or must not) to tell the truth about its prompt. */
export const RECONSTRUCTED_MARKER = '⚠️ **Reconstructed prompt**';

const HOUSE_SECTIONS = [
  ['Original Prompt', /^##+\s+.*Original Prompt\b/im],
  ['Design Language', /^##+\s+.*Design Language\b/im],
  ['Visual & Material Translation', /^##+\s+.*Visual\s*(?:&|and)\s*Material\b/im],
  ['Key Features & Isolated UI Components', /^##+\s+.*(?:Key Features|Isolated UI Components)\b/im],
  ['Reference Material', /^##+\s+.*Reference Material\b/im],
  ['Files', /^##+\s+.*\bFiles\b/im],
];

/** CHK-08: every built theme documents itself in the house format. */
async function checkReadmes(rootDir, manifest, findings) {
  let checked = 0;
  for (const entry of manifest.mockups) {
    if (entry.status === 'seed') continue;
    const rel = `${entry.folder}/README.md`;
    const full = join(rootDir, rel);
    if (!(await pathExists(full))) {
      findings.push(
        finding('error', 'DOCS-01-missing-readme', `theme "${entry.folder}" has no README.md`, rel),
      );
      continue;
    }
    checked++;
    const text = await readFile(full, 'utf8');

    for (const [label, re] of HOUSE_SECTIONS) {
      if (!re.test(text)) {
        findings.push(
          finding('error', 'DOCS-01-missing-section', `${rel}: missing "${label}" section`, rel),
        );
      }
    }

    const marked = text.includes(RECONSTRUCTED_MARKER);
    if (entry.prompt_reconstructed && !marked) {
      findings.push(
        finding(
          'error',
          'DOCS-01-prompt-mislabeled',
          `${rel}: prompt is reconstructed but the README does not say so; add the "${RECONSTRUCTED_MARKER}" line`,
          rel,
        ),
      );
    } else if (!entry.prompt_reconstructed && marked) {
      findings.push(
        finding(
          'error',
          'DOCS-01-prompt-mislabeled',
          `${rel}: README marks the prompt reconstructed, but mockups.json records it as verbatim`,
          rel,
        ),
      );
    }
    const quoted = extractQuotedPrompt(text);
    if (quoted !== null && !promptMatches(entry.prompt, quoted)) {
      findings.push(
        finding(
          'error',
          'DOCS-01-prompt-mismatch',
          `${rel}: the prompt under "Original Prompt" is not the prompt in mockups.json, so the card and the README advertise different text`,
          rel,
        ),
      );
    }

    const scaffoldMarkers = text.split('TODO(author):').length - 1;
    if (scaffoldMarkers > 0) {
      findings.push(
        finding(
          'warn',
          'DOCS-02-scaffold-marker',
          `${rel}: ${scaffoldMarkers} unresolved TODO(author): scaffold marker(s) — fill the author holes before this README can pass validate --strict`,
          rel,
        ),
      );
    }
  }
  return checked;
}

/** The blockquoted prompt under `## Original Prompt`, without the warning line. */
function extractQuotedPrompt(text) {
  // Only a bare `> "prompt"` line counts; that is how a theme README quotes it.
  const m = text.match(/^>\s*"(.+?)"\s*$/m);
  return m ? m[1] : null;
}

/** Compare prompts ignoring quote marks, blockquote prefixes and whitespace. */
function promptMatches(manifestPrompt, quoted) {
  const norm = (s) =>
    String(s)
      .replace(/^>\s?/gm, '')
      .replace(/^\s*["']|["']\s*$/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  return norm(manifestPrompt) === norm(quoted);
}

/** CHK-07: the manifest itself is structurally valid. */
function checkManifestShape(manifest, findings) {
  // loadManifest already validated; this exists so a caller that passes a raw
  // object still gets a finding instead of a throw.
  try {
    // eslint-disable-next-line no-unused-expressions
    manifest.mockups.length;
  } catch {
    findings.push(finding('error', 'CHK-07-shape', 'manifest is missing a mockups array'));
  }
}

/**
 * CMP-03 (component corruption): a theme README's CMP rows must parse
 * cleanly. Errors are corruption only — duplicate normalized tokens,
 * unparseable CMP candidate rows, and candidates parsing to zero
 * records. Coverage gaps (CMP-less themes, unmatched hooks, one-sided
 * records) and missing READMEs produce no findings here; DOCS-01 owns
 * missingness.
 */
async function checkComponents(rootDir, manifest, findings) {
  const corpus = await loadComponentCorpus(rootDir, manifest);
  let checked = 0;
  for (const entry of manifest.mockups) {
    if (entry.status === 'seed') continue;
    checked++;
    const rel = `${entry.folder}/README.md`;
    const parsed = parseReadmeComponents(corpus.readmeTexts[entry.folder] ?? '');

    const tokenCounts = new Map();
    for (const parsedEntry of parsed.entries) {
      const normalized = parsedEntry.token.toUpperCase();
      tokenCounts.set(normalized, (tokenCounts.get(normalized) ?? 0) + 1);
    }
    for (const [token, count] of tokenCounts) {
      if (count > 1) {
        findings.push(
          finding(
            'error',
            'COMPONENT-01-duplicate-token',
            `${rel}: CMP token ${token} appears ${count} times in theme "${entry.folder}"`,
            rel,
          ),
        );
      }
    }

    for (const failure of parsed.failures) {
      findings.push(
        finding(
          'error',
          'COMPONENT-02-unparseable-row',
          `${rel}: unparseable CMP row at line ${failure.line} in theme "${entry.folder}": ${failure.text}`,
          rel,
        ),
      );
    }

    if (parsed.candidateCount > 0 && parsed.entries.length === 0) {
      findings.push(
        finding(
          'error',
          'COMPONENT-03-zero-records',
          `${rel}: CMP rows are present in theme "${entry.folder}" but none parse into a component record`,
          rel,
        ),
      );
    }
  }
  return checked;
}

/**
 * Map a loaded themes.json onto the five named theme finding codes (D-01).
 *
 * Pure: the engine owns every check (token grammars, the effect contract, the
 * live-theme predicate, contrast math); this function only classifies engine
 * outcomes into fixed buckets, appended in the deterministic order shape ->
 * set -> contrast -> exemptions -> effects (D-02). Classification is by engine
 * code, never by message text. Inside a bucket themes follow manifest order and
 * contrast pairs follow MATRIX order. Never throws: a theme the engine cannot
 * even evaluate is a finding, not an exception.
 *
 * @param {object} themeFile  loadThemes result
 * @param {object} manifest   mockups.json manifest
 * @param {{ matrix?: object[], exemptions?: object[] }} [options]  passed to checkContrast
 * @returns {{ findings: object[], themesChecked: number }}
 */
export function collectThemeFindings(themeFile, manifest, options = {}) {
  const live = liveThemeFolders(manifest);
  const liveSet = new Set(live);
  const actual = Object.keys(themeFile.themes);
  const actualSet = new Set(actual);

  const bucket01 = [];
  const bucket02 = [];
  const bucket03 = [];
  const bucket04 = [];
  const bucket05 = [];

  // Set mismatch (THEME-02): missing keys in manifest order, extras sorted,
  // then the default key. Deterministic regardless of JSON key order.
  for (const key of live) {
    if (!actualSet.has(key)) {
      bucket02.push(finding('error', 'THEME-02-theme-set-mismatch', `themes.json: missing theme "${key}" - a catalogue-visible folder has no token set`, 'themes.json'));
    }
  }
  for (const key of actual.filter((k) => !liveSet.has(k)).sort()) {
    bucket02.push(finding('error', 'THEME-02-theme-set-mismatch', `themes.json: extra theme "${key}" - not a catalogue-visible folder`, 'themes.json'));
  }
  if (!liveSet.has(themeFile.defaultTheme)) {
    bucket02.push(finding('error', 'THEME-02-theme-set-mismatch', `themes.json: defaultTheme "${themeFile.defaultTheme}" is not a catalogue-visible theme`, 'themes.json'));
  }

  const present = live.filter((key) => actualSet.has(key));

  // Token shape (THEME-01) and effect contract (THEME-05): the engine message
  // already names theme + token/path. Classification is by engine code.
  for (const key of present) {
    try {
      validateTheme(key, themeFile.themes[key]);
    } catch (err) {
      if (err instanceof ThemeError && err.code === EFFECT_ERROR_CODE) {
        bucket05.push(finding('error', 'THEME-05-invalid-effect', err.message, 'themes.json'));
      } else {
        bucket01.push(finding('error', 'THEME-01-invalid-token', err.message, 'themes.json'));
      }
    }
  }

  // Contrast failures (THEME-03) and the exemption family (THEME-04).
  for (const key of present) {
    let contrastFindings;
    try {
      contrastFindings = checkContrast(key, themeFile.themes[key], options);
    } catch {
      continue; // a token failure already reported this theme under THEME-01
    }
    for (const hit of contrastFindings) {
      if (hit.code === 'contrast-fail') {
        bucket03.push(finding('error', 'THEME-03-contrast-fail', hit.message, 'themes.json'));
      } else {
        bucket04.push(finding('error', 'THEME-04-stale-exemption', `[${hit.code}] ${hit.message}`, 'themes.json'));
      }
    }
  }

  const findings = [...bucket01, ...bucket02, ...bucket03, ...bucket04, ...bucket05];
  return { findings, themesChecked: live.length };
}

/**
 * THEME-10 disk pass: validate themes.json content when the file exists.
 * An absent file is skipped (generate's loadThemes owns the required-file
 * error); any load failure becomes one THEME-01 finding. Returns the number
 * of live themes checked.
 */
async function checkThemes(rootDir, manifest, findings) {
  if (!(await pathExists(join(rootDir, 'themes.json')))) return 0;
  let themeFile;
  try {
    themeFile = await loadThemes(rootDir);
  } catch (err) {
    findings.push(finding('error', 'THEME-01-invalid-token', err.message, 'themes.json'));
    return 0;
  }
  const collected = collectThemeFindings(themeFile, manifest);
  findings.push(...collected.findings);
  return collected.themesChecked;
}

/**
 * PLAN-01..05 disk pass: validate planned-themes.json when it exists.
 * An absent file is skipped exactly like themes.json (the real-tree data test
 * and Phase 40's generate own the required-file contract); any load or drift
 * failure becomes one named PLAN finding, never a throw.
 */
async function checkPlanned(rootDir, manifest, findings) {
  if (!(await pathExists(join(rootDir, 'planned-themes.json')))) return 0;
  let plannedFile;
  try {
    plannedFile = await loadPlanned(rootDir);
    validatePlannedFile(plannedFile, manifest);
  } catch (err) {
    findings.push(finding('error', err.code ?? 'PLAN-01-invalid-data', err.message, 'planned-themes.json'));
    return plannedFile?.planned?.length ?? 0;
  }
  return plannedFile.planned.length;
}

/**
 * CHK-09: the Pages-prefixed links in the authored `llms.txt` resolve inside
 * the repo. Only targets under PAGES_PREFIX are examined; an absent llms.txt is
 * silent (it is a committed authored source, pinned by a unit test instead).
 *
 * Each target has its query and hash stripped and its prefix removed, is
 * percent-decoded, then goes through the single normalisePath guard (which
 * rejects absolute paths and `..` segments) before a read-only existence
 * check. Every malformed or escaping input is a finding, never a throw.
 */
async function checkLlmsLinks(rootDir, findings) {
  const rel = 'llms.txt';
  if (!(await pathExists(join(rootDir, rel)))) return 0;
  const text = await readFile(join(rootDir, rel), 'utf8');
  let checked = 0;
  for (const m of text.matchAll(/\]\(([^)\s]+)/g)) {
    const target = m[1];
    if (!target.startsWith(PAGES_PREFIX)) continue;
    checked++;
    const raw = target.slice(PAGES_PREFIX.length).split('#')[0].split('?')[0];
    if (!raw) continue; // the bare prefix is the repo root
    let decoded;
    try {
      decoded = decodeURIComponent(raw);
    } catch {
      findings.push(
        finding('error', 'CHK-09-llms-link', `llms.txt: "${target}" has an invalid percent-encoded path`, rel),
      );
      continue;
    }
    let normalised;
    try {
      normalised = normalisePath(decoded);
    } catch {
      findings.push(
        finding('error', 'CHK-09-llms-link', `llms.txt: "${target}" points outside the repository root`, rel),
      );
      continue;
    }
    if (!(await pathExists(join(rootDir, normalised)))) {
      findings.push(
        finding('error', 'CHK-09-llms-link', `llms.txt: "${target}" points at ${normalised}, which does not exist`, rel),
      );
    }
  }
  return checked;
}

/**
 * Run every check. Returns { findings, summary }.
 * @param {string} rootDir repo root
 */
export async function collectFindings(rootDir) {
  const findings = [];
  const summary = {
    folders: 0,
    manifestEntries: 0,
    pages: 0,
    themesChecked: 0,
    plannedThemes: 0,
    looseRootHtml: 0,
    readmeLinksChecked: 0,
    llmsLinksChecked: 0,
    referencePathsChecked: 0,
    readmesChecked: 0,
    componentsChecked: 0,
    filesEncodingChecked: 0,
    selfContained: { checked: 0, relativeAssets: 0, framing: 0, parentAccess: 0 },
    errors: 0,
    warnings: 0,
  };

  let manifest;
  try {
    manifest = await loadManifest(rootDir);
  } catch (err) {
    findings.push(finding('error', 'CHK-07-shape', err.message, 'mockups.json'));
    summary.errors = 1;
    return { findings, summary };
  }

  checkManifestShape(manifest, findings);
  summary.manifestEntries = manifest.mockups.length;
  summary.folders = await checkFolderNames(rootDir, findings);
  summary.pages = await checkManifestEntries(rootDir, manifest, findings);
  summary.themesChecked = await checkThemes(rootDir, manifest, findings);
  summary.plannedThemes = await checkPlanned(rootDir, manifest, findings);
  summary.looseRootHtml = await checkCoverage(rootDir, manifest, findings);
  summary.selfContained = await checkSelfContained(rootDir, manifest, findings);
  summary.readmeLinksChecked = await checkReadmeLinks(rootDir, findings);
  summary.llmsLinksChecked = await checkLlmsLinks(rootDir, findings);
  summary.referencePathsChecked = await checkReferencePaths(rootDir, findings);
  summary.readmesChecked = await checkReadmes(rootDir, manifest, findings);
  summary.componentsChecked = await checkComponents(rootDir, manifest, findings);
  summary.filesEncodingChecked = await checkEncoding(rootDir, findings);

  summary.errors = findings.filter((f) => f.level === 'error').length;
  summary.warnings = findings.filter((f) => f.level === 'warn').length;
  return { findings, summary };
}
