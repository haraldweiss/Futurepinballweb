import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtemp, mkdir, writeFile, readFile, rm, access } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, sep } from 'node:path';
import { promisify } from 'node:util';
import test from 'node:test';

const require = createRequire(import.meta.url);
const glob = require('glob');
const globVersion = require('glob/package.json').version;
const find = Number(globVersion.split('.')[0]) < 8 ? promisify(glob) : glob.glob;
const rimraf = require('rimraf');
const temp = require('temp');
const asar = require('@electron/asar');

async function fixture(t) {
  const root = await mkdtemp(join(tmpdir(), 'packaging-glob-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  return root;
}

test('absolute ignores exclude files beneath a literal brace-containing root', async (t) => {
  const root = join(await fixture(t), 'root{7,8}');
  await mkdir(root);
  await writeFile(join(root, 'keep.txt'), 'public');
  await writeFile(join(root, 'skip.log'), 'excluded');
  assert.deepEqual(await find('*', { cwd: root, root, ignore: ['/skip.log'] }), ['keep.txt']);
});

test('legacy rimraf callbacks and synchronous globs still remove only matches', async (t) => {
  const root = await fixture(t);
  await writeFile(join(root, 'keep.txt'), 'keep');
  for (const name of ['one.tmp', 'two.tmp', 'three.log']) await writeFile(join(root, name), name);
  await promisify(rimraf)(join(root, '*.tmp'));
  rimraf.sync(join(root, '*.log'));
  for (const name of ['one.tmp', 'two.tmp', 'three.log']) await assert.rejects(access(join(root, name)), { code: 'ENOENT' });
  assert.equal(await readFile(join(root, 'keep.txt'), 'utf8'), 'keep');
  await promisify(rimraf)(join(root, '*.missing'));
});

test('legacy rimraf expands brace-only patterns asynchronously and synchronously', async (t) => {
  const root = await fixture(t);
  await writeFile(join(root, 'keep.txt'), 'keep');
  for (const name of ['one.tmp', 'two.tmp', 'three.tmp', 'four.tmp']) await writeFile(join(root, name), name);
  await promisify(rimraf)(join(root, '{one,two}.tmp'));
  rimraf.sync(join(root, '{three,four}.tmp'));
  for (const name of ['one.tmp', 'two.tmp', 'three.tmp', 'four.tmp']) await assert.rejects(access(join(root, name)), { code: 'ENOENT' });
  assert.equal(await readFile(join(root, 'keep.txt'), 'utf8'), 'keep');
});

test('rimraf forwards asynchronous glob errors to its callback', async (t) => {
  const root = await fixture(t);
  await assert.rejects(promisify(rimraf)(join(root, '*.tmp'), {
    glob: { signal: AbortSignal.abort() },
  }), { name: 'AbortError' });
});

test('temp cleanup retains callback and sync contracts for literal brace paths', async (t) => {
  const root = await fixture(t);
  temp.track();
  const asyncDir = await promisify(temp.mkdir)({ dir: root, prefix: 'async{7,8}-' });
  await writeFile(join(asyncDir, 'nested.txt'), 'remove');
  await promisify(temp.cleanup)();
  await assert.rejects(access(asyncDir), { code: 'ENOENT' });
  const syncDir = temp.mkdirSync({ dir: root, prefix: 'sync{7,8}-' });
  await writeFile(join(syncDir, 'nested.txt'), 'remove');
  temp.cleanupSync();
  await assert.rejects(access(syncDir), { code: 'ENOENT' });
});

test('ASAR create, list, stat and extract stay compatible with CommonJS consumers', async (t) => {
  const root = await fixture(t);
  const source = join(root, 'source');
  await mkdir(source);
  await writeFile(join(source, 'package.json'), '{"name":"fixture","version":"1.0.0"}');
  await writeFile(join(source, 'payload.txt'), 'archive payload');
  const archive = join(root, 'fixture.asar');
  await asar.createPackage(source, archive);
  assert.ok(asar.listPackage(archive).includes(`${sep}payload.txt`));
  assert.equal(asar.statFile(archive, 'payload.txt').size, 15);
  assert.equal(asar.extractFile(archive, 'payload.txt').toString(), 'archive payload');
  const output = join(root, 'extracted');
  asar.extractAll(archive, output);
  assert.equal(await readFile(join(output, 'payload.txt'), 'utf8'), 'archive payload');
});
