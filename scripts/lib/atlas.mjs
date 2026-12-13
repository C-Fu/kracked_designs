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
 * Same inputs -> same bytes, LF only. The page ships exactly one classic
 * script - the constant guarded copy enhancement composed by inlineScript -
 * and every card is server-rendered without it.
 */

import { esc, GENERATED_MARK } from './html.mjs';
import { inlineScript, SHARED_LINK_CSS } from './reader.mjs';
import { effectSignature, signatureText } from './theme-preview.mjs';
import {
  canonicalTokenValue,
  contrastRatio,
  EFFECT_DEFAULTS,
  EFFECT_PATHS,
  liveThemeMockups,
  MATRIX,
  renderDeclarations,
  renderPageThemeCss,
  resolveEffects,
  round2,
  ThemeError,
  themeEntries,
  TOKEN_KEYS,
  TOKEN_SPEC,
  validateTheme,
} from './themes.mjs';

/**
 * Every `.atlas-*` rule for the elements the atlas renders, copied value for
 * value from the 47-UI-SPEC Reference Stylesheet. Chrome is `--kd-*` tokens
 * only; `--chip`, `--chip-ink` and `--c` are inline data carriers on colour
 * chips and palette swatches, not a palette namespace. Never change a value
 * already declared.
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
.atlas-empty a{color:var(--kd-accent)}
.atlas-palette{display:flex;height:24px;overflow:hidden;border:1px solid var(--kd-border);border-radius:calc(var(--kd-radius) / 2)}
.atlas-palette span{flex:1;background:var(--c)}
.atlas-palette span + span{box-shadow:inset 1px 0 0 var(--kd-border)}
.atlas-tokens{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px;margin:0;padding:0}
.atlas-chip{display:flex;flex-direction:column;min-width:0;padding:4px 8px;border:1px solid var(--kd-border);border-radius:calc(var(--kd-radius) / 2)}
.atlas-chip-color{background:var(--chip);color:var(--chip-ink)}
.atlas-chip-value{background:var(--kd-background);border-style:dashed}
.atlas-chip dt{font-size:12px;line-height:1.5;overflow-wrap:break-word}
.atlas-chip dd{margin:0;font-family:var(--kd-font-mono);font-size:12px;line-height:1.5;overflow-wrap:anywhere}
.atlas-meta{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 8px;margin:0;padding-top:8px;border-top:1px solid var(--kd-border);font-size:12px;line-height:1.5}
.atlas-meta dt{color:var(--kd-text-muted)}
.atlas-meta dd{margin:0;min-width:0;overflow-wrap:anywhere}
.atlas-meta code{font-family:var(--kd-font-mono);font-size:12px}
.atlas-matrix{display:grid;gap:4px;margin:8px 0 0;padding:8px 0 0;border-top:1px solid var(--kd-border);font-size:12px;line-height:1.5}
.atlas-pair{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 8px;min-width:0}
.atlas-pair dt{min-width:0;color:var(--kd-text-muted);overflow-wrap:anywhere}
.atlas-pair dd{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px;margin:0 0 0 auto;min-width:0;font-family:var(--kd-font-mono)}
.atlas-below{flex:none;padding:1px 6px;border:1px dashed var(--kd-accent);border-radius:calc(var(--kd-radius) / 2);background:var(--kd-background);color:var(--kd-accent);font-family:var(--kd-font-mono);font-size:12px;line-height:1.5;white-space:nowrap}
.atlas-actions{flex-wrap:wrap;gap:8px;margin:8px 0 0}
.atlas-actions:not([hidden]){display:flex}
.atlas-copy{align-items:center;min-block-size:44px;padding:8px 16px;border:1px solid var(--kd-border);border-radius:calc(var(--kd-radius) / 2);background:var(--kd-background);color:var(--kd-text);font-family:var(--kd-font-sans);font-size:14px;line-height:1.5;cursor:pointer}
.atlas-copy:not([hidden]){display:inline-flex}
.atlas-copy:hover{background:color-mix(in srgb,var(--kd-surface) 80%,var(--kd-text))}
.atlas-copy:focus-visible{outline:2px solid var(--kd-accent-alt);outline-offset:4px}`;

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
 * The fixed role label per token - a total map over TOKEN_KEYS, iterated by
 * the key list, never by Object.keys. Copy is the 47-UI-SPEC's exact list.
 */
const TOKEN_LABELS = Object.freeze({
  background: 'Background',
  surface: 'Surface',
  border: 'Border',
  text: 'Text',
  textMuted: 'Text muted',
  accent: 'Accent',
  accentAlt: 'Accent alt',
  radius: 'Radius',
  fontSans: 'Font sans',
  fontMono: 'Font mono',
});

/**
 * One token chip: a `dt` role label and a `dd` value.
 *
 * Colour chips paint their own canonical token (`--chip`) and take their label
 * ink from the engine's measured contrast: the card theme's text or background,
 * whichever wins the rounded comparison - background on a tie (strict `>`).
 * Value chips are `--kd-background` with a dashed outline; font chips show the
 * first family only and keep the full stack in the code's title.
 */
function renderChip(token, tokens) {
  const label = TOKEN_LABELS[token];
  if (TOKEN_SPEC[token].kind === 'color') {
    const chip = canonicalTokenValue(token, tokens[token]);
    const textInk = canonicalTokenValue('text', tokens.text);
    const bgInk = canonicalTokenValue('background', tokens.background);
    const ink = round2(contrastRatio(textInk, chip)) > round2(contrastRatio(bgInk, chip)) ? textInk : bgInk;
    return `<div class="atlas-chip atlas-chip-color" data-token="${token}" style="--chip:${esc(chip)};--chip-ink:${esc(ink)}"><dt>${label}</dt><dd><code>${esc(chip)}</code></dd></div>`;
  }
  if (token === 'radius') {
    return `<div class="atlas-chip atlas-chip-value" data-token="${token}"><dt>${label}</dt><dd><code>${esc(canonicalTokenValue('radius', tokens.radius))}</code></dd></div>`;
  }
  const firstFamily = tokens[token].split(',')[0].trim();
  return `<div class="atlas-chip atlas-chip-value" data-token="${token}"><dt>${label}</dt><dd><code title="${esc(tokens[token])}">${esc(firstFamily)}</code></dd></div>`;
}

/**
 * The contrast mini-matrix: one row per MATRIX pair, in engine order, with the
 * ratio serialised exactly as the theme preview does - round2(contrastRatio)
 * to two decimals. Nothing is re-derived here: MATRIX is the pair list and
 * contrastRatio/round2 are the engine's math, so the page cannot drift from
 * the gate. A pair below its role threshold carries the text marker
 * `Below {minRatio}` (never colour alone, never a title attribute). The
 * matrix is page chrome, painted only by --kd-* rules in ATLAS_CSS.
 */
function renderMatrix(tokens) {
  const rows = MATRIX.map((pair) => {
    const ratio = round2(contrastRatio(tokens[pair.fg], tokens[pair.bg]));
    const below = ratio < pair.minRatio;
    const label = `${TOKEN_LABELS[pair.fg]} on ${TOKEN_LABELS[pair.bg]}`;
    return `<div class="atlas-pair" data-pair="${esc(pair.id)}" data-fg="${esc(pair.fg)}" data-bg="${esc(pair.bg)}" data-threshold="${esc(String(pair.minRatio))}"><dt>${label}</dt><dd><span class="atlas-ratio">${ratio.toFixed(2)}:1</span>${below ? `<span class="atlas-below">Below ${pair.minRatio}</span>` : ''}</dd></div>`;
  }).join('');
  return `<dl class="atlas-matrix" aria-label="Contrast">${rows}</dl>`;
}

/**
 * Kind -> DTCG group name. Group order is first appearance in TOKEN_KEYS
 * (color, dimension, fontFamily), never Object.keys of authored data.
 */
const DTCG_GROUPS = Object.freeze({ color: 'color', length: 'dimension', font: 'fontFamily' });

/**
 * The W3C DTCG tree for one theme: groups in first-TOKEN_KEYS-appearance order,
 * leaves in TOKEN_KEYS order, each `$value` the engine's canonical string and
 * `$type` its group name. Pure over the tokens; never re-parses a value.
 */
function dtcgTree(tokens) {
  const tree = {};
  for (const token of TOKEN_KEYS) {
    const group = DTCG_GROUPS[TOKEN_SPEC[token].kind];
    if (!tree[group]) tree[group] = {};
    tree[group][token] = { $value: canonicalTokenValue(token, tokens[token]), $type: group };
  }
  return tree;
}

/**
 * The two hidden payloads - the single serialisation point. The CSS payload is
 * the complete ten-token `--kd-*` block (the effect slice is excluded: it is
 * inert without the static EFFECTS_CSS layer); the tokens payload is the DTCG
 * tree as 2-space JSON. The copy script reads textContent verbatim and never
 * rebuilds either string.
 */
function renderPayloads(tokens) {
  const css = `:root {\n${renderDeclarations(tokens)}\n}`;
  return `<code class="atlas-payload" data-payload="css" hidden>${esc(css)}</code><code class="atlas-payload" data-payload="tokens" hidden>${esc(JSON.stringify(dtcgTree(tokens), null, 2))}</code>`;
}

/**
 * The hidden action row: one real button per payload kind, named per theme so
 * the visible label is a prefix of the accessible name (WCAG 2.5.3). Hidden,
 * not disabled - the guarded script unveils a button only after it wires it.
 */
function renderActions(entry) {
  return `<div class="atlas-actions" hidden><button type="button" class="atlas-copy" data-copy="css" aria-label="${esc(`Copy CSS for ${entry.title}`)}" hidden>Copy CSS</button><button type="button" class="atlas-copy" data-copy="tokens" aria-label="${esc(`Copy tokens JSON for ${entry.title}`)}" hidden>Copy tokens JSON</button></div>`;
}

/**
 * The metadata footer: the full type stack, the full radius and the engine's
 * own effect-signature caption. The caption is never re-derived here -
 * resolveEffects -> effectSignature -> signatureText is the engine's single
 * derivation, shared with the theme preview.
 */
function effectCaption(key, tokens) {
  const resolved = resolveEffects(key, tokens.effects);
  const byPath = {};
  for (const path of EFFECT_PATHS) {
    const [family, field] = path.split('.');
    byPath[path] = resolved[family][field];
  }
  const { signature, active } = effectSignature(byPath, EFFECT_PATHS, EFFECT_DEFAULTS);
  return signatureText(signature, active);
}

/**
 * One card: the theme's title, its manifest density badge, its slug, the
 * manifest palette strip (decorative - the hexes are already in the chips),
 * the ten token chips in TOKEN_KEYS order, the contrast mini-matrix and the
 * metadata footer. The attribute order `class` then `id` is part of the
 * contract the atlas tests match.
 */
function renderCard(entry, mockup) {
  const tokens = entry.tokens;
  const palette = mockup.palette
    .map((hex) => `<span style="--c:${esc(hex)}" title="${esc(hex)}"></span>`)
    .join('');
  const chips = TOKEN_KEYS.map((token) => renderChip(token, tokens)).join('');
  const matrix = renderMatrix(tokens);
  const meta = `<dl class="atlas-meta"><dt>Type</dt><dd><code>${esc(tokens.fontSans)}</code></dd><dt>Radius</dt><dd><code>${esc(tokens.radius)}</code></dd><dt>Effects</dt><dd>${esc(effectCaption(entry.key, tokens))}</dd></dl>`;
  return `<li class="atlas-card" id="${esc(entry.key)}"><header class="atlas-card-head"><h2 class="atlas-card-title">${esc(entry.title)}</h2><span class="atlas-badge">${esc(mockup.density)}</span><code class="atlas-slug">${esc(entry.key)}/</code></header><div class="atlas-palette" aria-hidden="true">${palette}</div><dl class="atlas-tokens" aria-label="Tokens">${chips}</dl>${matrix}${meta}${renderActions(entry)}${renderPayloads(tokens)}</li>`;
}

/**
 * The one copy script: a constant ES5 IIFE inside try/catch. It interpolates
 * no manifest or theme data - the payloads already live in the DOM - verifies
 * the card and its payload before unveiling a button, copies
 * payload.textContent verbatim, and acknowledges with `Copied` (1400 ms
 * restore) or `Copy failed, try again`. The 48-UI-SPEC reference script is the
 * contract; this is it with the two reviewed amendments: focus is restored
 * after the fallback textarea is removed (removing a focused node would
 * otherwise blur the button to body), and a generation counter drops a stale
 * asynchronous copy result so overlapping clicks cannot leave two restore
 * timers pending.
 */
export const ATLAS_COPY_SCRIPT = `(function () {
  try {
    var buttons = document.querySelectorAll("button.atlas-copy");
    if (!buttons.length) return;
    function findCard(node) {
      while (node && node.nodeType === 1) {
        if (node.classList && node.classList.contains("atlas-card")) return node;
        node = node.parentNode;
      }
      return null;
    }
    function fallbackCopy(text) {
      var area = document.createElement("textarea");
      var ok = false;
      var active = document.activeElement;
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(area);
      if (active && active.focus) {
        try { active.focus(); } catch (e) {}
      }
      return ok;
    }
    function copyText(text, onDone) {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(
          function () { onDone(true); },
          function () { onDone(fallbackCopy(text)); }
        );
      } else {
        onDone(fallbackCopy(text));
      }
    }
    Array.prototype.forEach.call(buttons, function (button) {
      if (button.getAttribute("data-wired")) return;
      var card = findCard(button);
      var kind = button.getAttribute("data-copy");
      if (!card || (kind !== "css" && kind !== "tokens")) return;
      var payload = card.querySelector('[data-payload="' + kind + '"]');
      if (!payload) return;
      var idleText = button.textContent;
      var idleLabel = button.getAttribute("aria-label");
      var timer = null;
      var generation = 0;
      button.addEventListener("click", function () {
        clearTimeout(timer);
        var mine = ++generation;
        copyText(payload.textContent, function (ok) {
          if (mine !== generation) return;
          button.textContent = ok ? "Copied" : "Copy failed, try again";
          button.setAttribute("aria-label", button.textContent);
          if (ok) {
            timer = setTimeout(function () {
              button.textContent = idleText;
              if (idleLabel !== null) button.setAttribute("aria-label", idleLabel);
            }, 1400);
          }
        });
      });
      button.setAttribute("data-wired", "true");
      button.hidden = false;
      if (button.parentNode && button.parentNode.classList && button.parentNode.classList.contains("atlas-actions")) {
        button.parentNode.hidden = false;
      }
    });
  } catch (e) {}
})();`;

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
  // A dead defaultTheme would silently drop the whole --kd-* block (every
  // page-chrome rule resolves to nothing); generate never runs the coverage
  // validation that would name it, so name it here exactly like
  // renderThemeCss does instead of emitting an unstyled page.
  if (
    !themeFile ||
    !themeFile.themes ||
    !Object.prototype.hasOwnProperty.call(themeFile.themes, themeFile.defaultTheme)
  ) {
    throw new ThemeError(
      'theme-default',
      `themes.json: defaultTheme "${themeFile && themeFile.defaultTheme}" is not a theme entry`,
      { theme: themeFile && themeFile.defaultTheme },
    );
  }
  // Exactly renderThemeCss's discipline: every entry is validated before its
  // tokens are consumed, so a malformed non-default theme fails by name
  // (ThemeError carrying the theme and token) instead of a raw TypeError
  // from renderChip's .split/.trim on the missing value.
  for (const entry of entries) validateTheme(entry.key, entry.tokens);
  const byKey = new Map(liveThemeMockups(manifest).map((entry) => [entry.folder, entry]));
  const effectCss = renderPageThemeCss(themeFile);

  const grid =
    entries.length === 0
      ? `<div class="atlas-empty"><h2 class="atlas-empty-heading">No themes to compare yet</h2><p>Every live theme gets a card here. <a href="index.html">Browse the catalogue</a> or the <a href="upcoming.html">Upcoming shelf</a> to see what exists.</p></div>`
      : `<ul class="atlas-grid">${entries
          .map((entry) => renderCard(entry, byKey.get(entry.key)))
          .join('')}</ul>`;
  // The count line: the per-theme token claim only when there is a theme to
  // make it about - the empty state already says there are none.
  const count = `${entries.length} themes${entries.length === 0 ? '' : ' · 10 tokens each'}`;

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
<div class="atlas-head"><span class="atlas-count">${count}</span></div>
<p class="atlas-intro">Chips follow the token order. Colour chips paint their own token and take their label from the better-contrast of text or background, measured by the engine; radius and font chips show values with a dashed outline.</p>
<p class="atlas-intro">Contrast rows show the engine's measured ratio for each token pair; a pair below its WCAG minimum carries a Below badge.</p>
<p class="atlas-intro">Density: <span class="atlas-badge">consumer</span> <span class="atlas-badge">enterprise</span></p>
${grid}
</section>
<footer class="page-foot"><a href="index.html"><span aria-hidden="true">&#8592;</span> Back to the catalogue</a><span aria-hidden="true">·</span><a href="themes.json">themes.json <span aria-hidden="true">&#8599;</span></a></footer>
</main>
${inlineScript(ATLAS_COPY_SCRIPT)}
</body>
</html>
`;
}
