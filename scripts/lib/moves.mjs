/**
 * Declarative reorganisation engine.
 *
 * The whole Phase 2 reorganisation is described as data here, so it can be
 * reviewed before it runs and reproduced after. Nothing in this module writes
 * unless `applyPlan` is called with `dryRun: false`.
 *
 * Invariants enforced on every apply:
 *   - dry run by default;
 *   - a `move`/`park` hash-compares destination against source and throws on mismatch;
 *   - a `delete` requires the recorded `expectSha256`;
 *   - tracked files move via `git mv` so `git log --follow` keeps working;
 *   - every path is POSIX-normalised and confined to the repo root.
 */

import { createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdir, readFile, rename, stat, rm, readdir } from 'node:fs/promises';
import { dirname, join, resolve, sep } from 'node:path';

import { normalisePath } from './manifest.mjs';

const execFileAsync = promisify(execFile);

/** SHA-256 of cyberpunk_hud_inventory_interface_dark.html, proven equal to cyberpunk_ui/index.html. */
const CYBERPUNK_DUP_SHA256 = 'a9f2c9f2619cba602a4d620d2e1f152202b3a1b4b021e67e0fc4c52ce3c47e0b';

/** SHA-256 of wtrp_weather_telemetry_relay_platform.html, proven equal to teenage_engineering_ui/index.html. */
const WTRP_DUP_SHA256 = 'ee20bb580e7a82ab49adbd29e09720de22fa9d7ddcbbaf72f678bd17102a2282';

/** SHA-256 of the root TSDS .md, proven equal to the first_order_ui/ copy. */
const TSDS_DUP_SHA256 = 'dacaead69557de58a79df32f23ae449e3b469e0ce133ea7cf57d8fa5d855233b';

const ROOT_MOCKUPS = [
  ['analog_audio_mastering_tape_deck_simulator.html', 'tape_deck_ui/index.html', 'analog tape-deck mastering simulator'],
  ['architectural_blueprint_cad_spec_sheet.html', 'blueprint_cad_ui/index.html', 'architectural CAD spec sheet'],
  ['brutalist_financial_audit_ledger.html', 'financial_audit_ui/index.html', 'brutalist financial audit ledger'],
  ['neo-brutalist-dieter-rams.html', 'appliance_ui/index.html', 'Dieter Rams appliance catalogue'],
  ['warm_executive_editorial_hardware_briefing.html', 'executive_briefing_ui/index.html', 'executive editorial hardware briefing'],
  ['cyberpunk_hud_inventory_interface_light.html', 'cyberpunk_light_ui/index.html', 'cyberpunk inventory HUD, light variant'],
  ['imperial_bridge_tactical_console.html', 'imperial_ui/index.html', 'Star Wars Imperial bridge console'],
  ['industrial_telemetry_crt_phosphor_terminal_rack.html', 'telemetry_rack_ui/index.html', 'CRT phosphor terminal rack'],
  ['irix_6_5_4dwm_unix_workstation_simulator.html', 'irix_ui/index.html', 'IRIX 6.5 4Dwm workstation'],
  ['japanese_industrial_plc_factory_hmi_simulator.html', 'plc_hmi_ui/index.html', 'Japanese industrial PLC HMI'],
  ['strategic_defense_telemetry_scada_command_console.html', 'stratcom_ui/index.html', 'strategic defence SCADA console'],
  ['tactile-hardware-rackmount.html', 'rackmount_ui/index.html', 'tactile rackmount hardware'],
  ['wipeout_enterprise_dashboard.html', 'wipeout_ui/index.html', 'Wipeout enterprise dashboard'],
  ['wipeout_enterprise_dashboard_dark_mode.html', 'wipeout_ui/dark-mode.html', 'Wipeout dashboard, dark mode'],
  ['wipeout_enterprise_design_system_reference.html', 'wipeout_ui/design-system-reference.html', 'Wipeout design-system reference'],
  ['yumeroom_2000_lo_fi_y2k_bedroom_sleep_tracker.html', 'yumeroom_ui/full-mockup.html', 'YumeRoom full mockup'],
];

/** Root mockups -> theme folders. */
const MOCKUP_MOVES = ROOT_MOCKUPS.map(([from, to, why], i) => ({
  id: `mockup-${String(i + 1).padStart(2, '0')}`,
  kind: 'move',
  from,
  to,
  reason: `host the ${why} as the theme's entry page`,
}));

/** reference/ -> <theme>/references/ */
const REFERENCE_MOVES = [
  // Wipeout: stills and compressed clips (originals stay gitignored and in place).
  ...['013414', '013447', '013455', '013503', '013510', '013535', '013736', '013743'].map((t) => ({
    id: `ref-wipeout-${t}`,
    kind: 'move',
    from: `references/wip3out/WipeoutOmegaCollection04172020-${t}.jpg`,
    to: `wipeout_ui/references/WipeoutOmegaCollection04172020-${t}.jpg`,
    reason: 'Wipeout palette and material stills',
  })),
  ...['17316', '25143', '25398', '29965'].map((t) => {
    const base = `wipEout-Omega-Collection07202024-090133-${t}`;
    return {
      id: `clip-wipeout-${t}`,
      kind: 'move',
      from: `references/wip3out/${base}_compressed.mp4`,
      to: `wipeout_ui/references/${base}.mp4`,
      reason: 'compressed Wipeout motion reference; the _compressed suffix is dropped for natural site links',
    };
  }),
  {
    id: 'ref-metro-tiles',
    kind: 'move',
    from: 'references/257599_Microsoft_50_47_METRO.webp',
    to: 'metro_ui/references/metro-tiles.webp',
    reason: 'confirms the Metro tile language',
  },
  {
    id: 'ref-metro-drupal',
    kind: 'move',
    from: 'references/84efb748228545.560827d611f52.jpg',
    to: 'metro_ui/references/metrodrupal-screenshot.jpg',
    reason: 'MetroDrupal screenshot informing the Metro layout',
  },
  {
    id: 'ref-harry-potter-collage',
    kind: 'move',
    from: 'references/600f21a74e8535bf26f22dff3fa74469.jpg',
    to: 'harry_potter_moodboard_ui/references/harry-potter-collage.jpg',
    reason: 'second Harry Potter collage, near-identical to the folder\'s existing moodboard image (pixel-verified 2026-12-05)',
  },
  {
    id: 'ref-yumeroom-bedroom',
    kind: 'move',
    from: 'references/D9785234-8C79-4E28-A439-5F8DF99F4DF3.jpg',
    to: 'yumeroom_ui/references/y2k-bedroom.jpg',
    reason: 'Y2K bedroom illustration (pixel-verified near-identical to yumeroom_ui/e2d3dbcf); was mis-listed as a Harry Potter moodboard',
  },
  {
    id: 'ref-shoes-jordan-webp',
    kind: 'move',
    from: 'references/JORDAN+TRIANGLE+PF.webp',
    to: 'shoes_ui/references/jordan-triangle-pf.webp',
    reason: 'confirms the VECTRA shoe material palette',
  },
  ...[
    ['shoes_ui/JORDANTRIANGLEPFa.png', 'shoes_ui/references/jordan-triangle-pf-a.png'],
    ['shoes_ui/JORDANTRIANGLEPFb.png', 'shoes_ui/references/jordan-triangle-pf-b.png'],
    ['shoes_ui/JORDANTRIANGLEPFc.png', 'shoes_ui/references/jordan-triangle-pf-c.png'],
  ].map(([from, to], i) => ({
    id: `ref-shoes-pf-${'abc'[i]}`,
    kind: 'move',
    from,
    to,
    reason: 'shoe reference kept with the theme (author decision: keep all three)',
  })),
  // neo-brutalist split: tiles are visual references, screenshots are dossier evidence.
  ...['069a28247026671.69fc89d6b2ace', '570292247026671.69fc89d6b0c48', '5a2e72247026671.69fc89d6aab91',
    '8c4fd4247026671.69fc89d6ae7c4', '9065b3247026671.69fc89d6ae1b2', '982d1e247026671.69fc89d6ac2a2',
    'd16850247026671.69fc89d6a9e72'].map((stem, i) => ({
    id: `ref-neo-tile-${i + 1}`,
    kind: 'move',
    from: `references/neo-brutalist/${stem}.webp`,
    to: `appliance_ui/references/neo-brutalist-tile-${i + 1}.webp`,
    reason: 'neo-brutalist surface tiles feeding the Dieter Rams appliance theme',
  })),
  ...['214844', '214932', '214959', '215020', '215050'].map((t) => ({
    id: `ref-neo-shot-${t}`,
    kind: 'move',
    from: `references/neo-brutalist/Screenshot 2026-12-04 ${t}.png`,
    to: `financial_audit_ui/references/neo-brutalist-dossier-${t}.png`,
    reason: 'orange/black utilitarian dossier screenshots for the audit-ledger theme',
  })),
  // The teal/coral abstract poster seeds a theme that has not been built yet.
  // Its folder is a `seed` manifest entry, so it may have no pages.
  {
    id: 'ref-abstract-brutalist-seed',
    kind: 'move',
    from: 'references/798215114_17985704988113307_1471905320725974970_n.jpg',
    to: 'abstract_brutalist_ui/references/abstract-teal-poster.jpg',
    reason: 'seed reference for a planned abstract-brutalist theme (author decision 2026-12-05)',
  },
];

export const MOVE_TABLE = Object.freeze([
  ...MOCKUP_MOVES,
  {
    id: 'rename-first-order-bridge',
    kind: 'move',
    from: 'first_order_bridge_tactical_console_dark-red_and_light-white.html',
    to: 'first_order_ui/bridge-console.html',
    reason: 'second page of the First Order theme, given the short sibling name the folder convention asks for',
  },
  {
    id: 'duplicate-cyberpunk-dark',
    kind: 'delete',
    from: 'cyberpunk_hud_inventory_interface_dark.html',
    to: null,
    reason: 'byte-identical to cyberpunk_ui/index.html (SHA-256 verified)',
    expectSha256: CYBERPUNK_DUP_SHA256,
  },
  {
    id: 'duplicate-wtrp',
    kind: 'delete',
    from: 'wtrp_weather_telemetry_relay_platform.html',
    to: null,
    reason: 'byte-identical to teenage_engineering_ui/index.html (SHA-256 verified); returns with the origin/main merge, so it is deleted, not re-moved',
    expectSha256: WTRP_DUP_SHA256,
  },
  {
    id: 'duplicate-tsds-root',
    kind: 'delete',
    from: 'galactic_empire_first_order_bridge_tactical_consoles_design_system.md',
    to: null,
    reason: 'byte-identical to first_order_ui/galactic_empire_first_order_bridge_tactical_consoles_design_system.md (SHA-256 verified)',
    expectSha256: TSDS_DUP_SHA256,
  },
  {
    id: 'rename-teenage-avif',
    kind: 'move',
    from: 'teenage_engineering_ui/8dc2579888b1251cf4954b35dc13d7f599607cc2ead9de626131d34e5154448b.avif',
    to: 'teenage_engineering_ui/references/teenage-engineering-ep-133-ko-ii.avif',
    reason: 'hash-named reference identified as a Teenage Engineering EP-133 K.O. II product cutout (768x768, 68% transparent)',
  },
  ...REFERENCE_MOVES,
  {
    id: 'park-shoes-dashboard',
    kind: 'park',
    from: 'shoes_ui/dashboard.png',
    to: 'references/parking/shoes-prism-folio-dashboard.png',
    reason: 'Prism Folio prayer-times screenshot; candidate future theme, logged in references/INDEX.md',
  },
]);

const BLOCKED_PREFIXES = ['.git/', '.planning/'];

function assertSafe(paths) {
  for (const p of paths) {
    if (p === null) continue;
    const norm = normalisePath(p);
    for (const blocked of BLOCKED_PREFIXES) {
      if (norm === blocked.replace(/\/$/, '') || norm.startsWith(blocked)) {
        throw new Error(`moves: refusing to touch protected path "${p}"`);
      }
    }
    const abs = resolve(process.cwd(), norm);
    if (!abs.startsWith(resolve(process.cwd()) + sep)) {
      throw new Error(`moves: "${p}" escapes the repo root`);
    }
  }
}

async function sha256(file) {
  const buf = await readFile(file);
  return createHash('sha256').update(buf).digest('hex');
}

async function exists(rootDir, rel) {
  try {
    const s = await stat(join(rootDir, rel));
    return s.isFile();
  } catch {
    return false;
  }
}

async function isTracked(rootDir, rel) {
  try {
    await execFileAsync('git', ['ls-files', '--error-unmatch', '--', rel], { cwd: rootDir });
    return true;
  } catch {
    return false;
  }
}

/**
 * Resolve the table against what is actually on disk.
 * @returns {Promise<Array<{id,kind,from,to,state,detail}>>}
 */
export async function buildPlan(rootDir, { includeTentative = false, table = MOVE_TABLE } = {}) {
  assertSafe(table.flatMap((a) => [a.from, a.to]));
  const actions = [];

  for (const item of table) {
    if (item.tentative && !includeTentative) continue;

    const entry = { id: item.id, kind: item.kind, from: item.from, to: item.to, reason: item.reason };

    const src = item.from ? await exists(rootDir, item.from) : false;
    const dst = item.to ? await exists(rootDir, item.to) : false;

    if (item.kind === 'delete') {
      if (!src) {
        entry.state = 'skip-absent';
        entry.detail = 'already deleted';
      } else {
        const h = await sha256(join(rootDir, item.from));
        if (h !== item.expectSha256) {
          entry.state = 'conflict';
          entry.detail = `sha256 ${h} != expected ${item.expectSha256}`;
        } else {
          entry.state = 'pending';
          entry.detail = 'sha256 matches the recorded duplicate';
        }
      }
      actions.push(entry);
      continue;
    }

    if (src && dst) {
      const [hs, hd] = await Promise.all([sha256(join(rootDir, item.from)), sha256(join(rootDir, item.to))]);
      if (hs === hd) {
        entry.state = 'skip-done';
        entry.detail = 'source and destination are byte-identical';
      } else {
        entry.state = 'conflict';
        entry.detail = 'source and destination both exist with different bytes';
      }
    } else if (src) {
      entry.state = 'pending';
      entry.detail = 'ready to move';
    } else if (dst) {
      entry.state = 'skip-done';
      entry.detail = 'source already absent, destination present';
    } else {
      entry.state = 'skip-absent';
      entry.detail = 'neither source nor destination exists';
    }
    actions.push(entry);
  }

  return actions;
}

async function moveOne(rootDir, action) {
  const srcPath = join(rootDir, action.from);
  const dstPath = join(rootDir, action.to);
  await mkdir(dirname(dstPath), { recursive: true });

  const before = await sha256(srcPath);
  if (await isTracked(rootDir, action.from)) {
    await execFileAsync('git', ['mv', '--', action.from, action.to], { cwd: rootDir });
  } else {
    await rename(srcPath, dstPath);
  }

  if (!(await exists(rootDir, action.to))) {
    throw new Error(`moves: ${action.id}: destination missing after move`);
  }
  const after = await sha256(dstPath);
  if (after !== before) {
    throw new Error(`moves: ${action.id}: hash mismatch after move (${before} -> ${after})`);
  }
  if (await exists(rootDir, action.from)) {
    throw new Error(`moves: ${action.id}: source still present after move`);
  }
  return { id: action.id, outcome: 'moved', method: (await isTracked(rootDir, action.to)) ? 'git mv' : 'rename' };
}

/**
 * Execute the pending actions of a plan. Dry run by default.
 * @returns {Promise<Array<{id,outcome,detail?}>>}
 */
export async function applyPlan(rootDir, actions, { dryRun = true, table = MOVE_TABLE } = {}) {
  const outcomes = [];
  for (const action of actions) {
    if (action.state !== 'pending') {
      outcomes.push({ id: action.id, outcome: action.state, detail: action.detail });
      continue;
    }

    if (dryRun) {
      outcomes.push({ id: action.id, outcome: 'would-apply', detail: action.detail });
      continue;
    }

    if (action.kind === 'delete') {
      const item = table.find((t) => t.id === action.id);
      const h = await sha256(join(rootDir, action.from));
      if (h !== item.expectSha256) {
        throw new Error(`moves: ${action.id}: refusing to delete, sha256 ${h} != ${item.expectSha256}`);
      }
      if (await isTracked(rootDir, action.from)) {
        await execFileAsync('git', ['rm', '--quiet', '--', action.from], { cwd: rootDir });
      } else {
        await rm(join(rootDir, action.from));
      }
      outcomes.push({ id: action.id, outcome: 'deleted' });
      continue;
    }

    outcomes.push(await moveOne(rootDir, action));
  }
  return outcomes;
}

/** Recursive POSIX-relative file listing, for idempotency assertions. */
export async function listTree(rootDir, dir = '', skip = new Set(['.git'])) {
  const out = [];
  const entries = await readdir(join(rootDir, dir), { withFileTypes: true });
  for (const e of entries) {
    if (skip.has(e.name)) continue;
    const rel = dir ? `${dir}/${e.name}` : e.name;
    if (e.isDirectory()) out.push(...(await listTree(rootDir, rel, skip)));
    else out.push(rel);
  }
  return out.sort();
}
