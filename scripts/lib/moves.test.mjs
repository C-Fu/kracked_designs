import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createHash } from 'node:crypto';

import { buildPlan, applyPlan, listTree, MOVE_TABLE } from './moves.mjs';

const execFileAsync = promisify(execFile);
const temps = [];

after(async () => {
  for (const t of temps) await rm(t, { recursive: true, force: true });
});

function sha(text) {
  return createHash('sha256').update(text).digest('hex');
}

async function git(cwd, ...args) {
  return execFileAsync('git', ['-c', 'user.email=t@example.com', '-c', 'user.name=T', ...args], { cwd });
}

async function fixture(files = { 'a.txt': 'alpha\n', 'b.txt': 'beta\n' }) {
  const root = await mkdtemp(join(tmpdir(), 'kracked-mv-'));
  temps.push(root);
  await git(root, 'init', '-q');
  for (const [rel, content] of Object.entries(files)) {
    const full = join(root, rel);
    await mkdir(join(full, '..'), { recursive: true });
    await writeFile(full, content);
  }
  await git(root, 'add', '-A');
  await git(root, 'commit', '-q', '-m', 'init');
  return root;
}

test('dry run writes nothing', async () => {
  const root = await fixture();
  const before = await listTree(root);
  const table = [{ id: 'm1', kind: 'move', from: 'a.txt', to: 'sub/a.txt' }];
  const actions = await buildPlan(root, { table });
  const outcomes = await applyPlan(root, actions, { dryRun: true, table });
  assert.equal(outcomes[0].outcome, 'would-apply');
  assert.deepEqual(await listTree(root), before);
});

test('move uses git mv so history follows the file', async () => {
  const root = await fixture();
  const table = [{ id: 'm1', kind: 'move', from: 'a.txt', to: 'sub/a.txt' }];
  const outcomes = await applyPlan(root, await buildPlan(root, { table }), { dryRun: false, table });
  assert.equal(outcomes[0].outcome, 'moved');
  assert.equal(outcomes[0].method, 'git mv');
  assert.equal(await readFile(join(root, 'sub', 'a.txt'), 'utf8'), 'alpha\n');
  // git mv stages a rename (R100); --follow can only traverse committed history,
  // so record the move the way Phase 2 will, then walk back to the first commit.
  await git(root, 'commit', '-q', '-m', 'move a');
  const { stdout } = await git(root, 'log', '--follow', '--oneline', '--', 'sub/a.txt');
  assert.match(stdout, /init/, 'git log --follow must still reach the pre-move commit');
});

test('untracked file falls back to rename', async () => {
  const root = await fixture();
  await writeFile(join(root, 'loose.txt'), 'loose\n');
  const table = [{ id: 'm2', kind: 'move', from: 'loose.txt', to: 'dest/loose.txt' }];
  const outcomes = await applyPlan(root, await buildPlan(root, { table }), { dryRun: false, table });
  assert.equal(outcomes[0].method, 'rename');
  assert.equal(await readFile(join(root, 'dest', 'loose.txt'), 'utf8'), 'loose\n');
});

test('delete refuses when the hash does not match', async () => {
  const root = await fixture();
  const table = [{ id: 'd1', kind: 'delete', from: 'b.txt', to: null, expectSha256: sha('something else') }];
  const actions = await buildPlan(root, { table });
  assert.equal(actions[0].state, 'conflict');
  await assert.rejects(
    () => applyPlan(root, [{ ...actions[0], state: 'pending' }], { dryRun: false, table }),
    /refusing to delete/,
  );
  assert.equal(await readFile(join(root, 'b.txt'), 'utf8'), 'beta\n', 'file must survive a refused delete');
});

test('delete succeeds with a matching hash', async () => {
  const root = await fixture();
  const table = [{ id: 'd1', kind: 'delete', from: 'b.txt', to: null, expectSha256: sha('beta\n') }];
  const outcomes = await applyPlan(root, await buildPlan(root, { table }), { dryRun: false, table });
  assert.equal(outcomes[0].outcome, 'deleted');
  assert.ok(!(await listTree(root)).includes('b.txt'));
});

test('idempotency — second pass is skip-done and the tree is unchanged', async () => {
  const root = await fixture();
  const table = [
    { id: 'm1', kind: 'move', from: 'a.txt', to: 'sub/a.txt' },
    { id: 'd1', kind: 'delete', from: 'b.txt', to: null, expectSha256: sha('beta\n') },
  ];
  await applyPlan(root, await buildPlan(root, { table }), { dryRun: false, table });
  const treeAfterFirst = await listTree(root);

  const second = await buildPlan(root, { table });
  assert.deepEqual(second.map((a) => a.state), ['skip-done', 'skip-absent']);
  const outcomes = await applyPlan(root, second, { dryRun: false, table });
  assert.ok(outcomes.every((o) => o.outcome.startsWith('skip')));
  assert.deepEqual(await listTree(root), treeAfterFirst);
});

test('conflict when source and destination both exist with different bytes', async () => {
  const root = await fixture({ 'a.txt': 'alpha\n', 'dest/a.txt': 'different\n' });
  const table = [{ id: 'm1', kind: 'move', from: 'a.txt', to: 'dest/a.txt' }];
  const actions = await buildPlan(root, { table });
  assert.equal(actions[0].state, 'conflict');
  assert.match(actions[0].detail, /different bytes/);
});

test('byte-identical source and destination is skip-done, not conflict', async () => {
  const root = await fixture({ 'a.txt': 'same\n', 'dest/a.txt': 'same\n' });
  const table = [{ id: 'm1', kind: 'move', from: 'a.txt', to: 'dest/a.txt' }];
  const actions = await buildPlan(root, { table });
  assert.equal(actions[0].state, 'skip-done');
});

test('tentative actions are excluded unless includeTentative', async () => {
  const root = await fixture();
  const table = [
    { id: 'm1', kind: 'move', from: 'a.txt', to: 'x/a.txt' },
    { id: 't1', kind: 'move', from: 'b.txt', to: 'y/b.txt', tentative: true },
  ];
  const plain = await buildPlan(root, { table });
  assert.deepEqual(plain.map((a) => a.id), ['m1']);
  const all = await buildPlan(root, { table, includeTentative: true });
  assert.deepEqual(all.map((a) => a.id), ['m1', 't1']);
});

test('refuses to touch .git or .planning', async () => {
  const root = await fixture();
  const table = [{ id: 'bad', kind: 'move', from: 'a.txt', to: '.planning/a.txt' }];
  await assert.rejects(() => buildPlan(root, { table }), /protected path/);
  const table2 = [{ id: 'bad2', kind: 'move', from: 'a.txt', to: '../escape.txt' }];
  await assert.rejects(() => buildPlan(root, { table: table2 }), /\.\./);
});

test('the real table codes every planned mockup move', () => {
  const mockupMoves = MOVE_TABLE.filter((a) => a.id.startsWith('mockup-'));
  assert.equal(mockupMoves.length, 16);
  assert.ok(mockupMoves.every((a) => a.to.endsWith('/index.html') || a.to.includes('/')));
  assert.ok(MOVE_TABLE.some((a) => a.kind === 'delete' && a.expectSha256));
  // wtrp returns with the origin/main merge, so it is deleted as a verified duplicate.
  assert.ok(MOVE_TABLE.some((a) => a.id === 'duplicate-wtrp' && a.expectSha256));
  assert.ok(MOVE_TABLE.some((a) => a.id === 'duplicate-tsds-root' && a.expectSha256));
  assert.ok(MOVE_TABLE.some((a) => a.id === 'rename-first-order-bridge'));
  assert.ok(MOVE_TABLE.some((a) => a.kind === 'park'));
  assert.ok(MOVE_TABLE.every((a) => !a.to || !a.to.startsWith('.')));
  // Every action is unique, and nothing is left waiting on a human decision.
  assert.equal(new Set(MOVE_TABLE.map((a) => a.id)).size, MOVE_TABLE.length);
  assert.equal(MOVE_TABLE.filter((a) => a.tentative).length, 0);
});
