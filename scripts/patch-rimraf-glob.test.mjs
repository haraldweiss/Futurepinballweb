import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { ensureRimrafGlob, oldImport, newImport } from './patch-rimraf-glob.mjs';

const script = fileURLToPath(new URL('./patch-rimraf-glob.mjs', import.meta.url));
const installed = readFileSync(new URL('../node_modules/rimraf/rimraf.js', import.meta.url), 'utf8');
const upstream = installed.replace(newImport, oldImport);

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'rimraf-guard-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  writeFileSync(join(root, 'package.json'), '{}');
  for (const [name, version] of [['electron-winstaller', '5.4.0'], ['temp', '0.9.4'], ['rimraf', '2.6.3'], ['glob', '14.0.6']]) {
    const directory = join(root, 'node_modules', name);
    mkdirSync(directory, { recursive: true });
    writeFileSync(join(directory, 'package.json'), JSON.stringify({ name, version, main: name === 'rimraf' ? 'rimraf.js' : 'index.js' }));
    writeFileSync(join(directory, name === 'rimraf' ? 'rimraf.js' : 'index.js'), name === 'rimraf' ? upstream : '');
  }
  return root;
}

test('scripts-skipped source is rejected until applied, then re-application is idempotent', (t) => {
  const root = fixture(t);
  assert.throws(() => ensureRimrafGlob({ root, check: true }), /Unpatched rimraf/);
  assert.match(ensureRimrafGlob({ root }), /applied/);
  const target = join(root, 'node_modules/rimraf/rimraf.js');
  const applied = readFileSync(target, 'utf8');
  assert.match(ensureRimrafGlob({ root }), /verified/);
  assert.match(ensureRimrafGlob({ root, check: true }), /verified/);
  assert.equal(readFileSync(target, 'utf8'), applied);
});

test('unexpected source fails closed without writing it', (t) => {
  const root = fixture(t);
  const target = join(root, 'node_modules/rimraf/rimraf.js');
  const changed = upstream + '\n// changed upstream\n';
  writeFileSync(target, changed);
  assert.throws(() => ensureRimrafGlob({ root }), /Unexpected rimraf source/);
  assert.equal(readFileSync(target, 'utf8'), changed);
});

for (const [name, version, error] of [['rimraf', '3.0.2', /Unsupported rimraf/], ['glob', '14.0.5', /Expected reviewed glob/]]) {
  test(`unreviewed ${name} version is rejected`, (t) => {
    const root = fixture(t);
    writeFileSync(join(root, 'node_modules', name, 'package.json'), JSON.stringify({ name, version, main: name === 'rimraf' ? 'rimraf.js' : 'index.js' }));
    assert.throws(() => ensureRimrafGlob({ root }), error);
  });
}

test('only an omitted build toolchain may skip apply; check still fails', (t) => {
  const root = fixture(t);
  rmSync(join(root, 'node_modules'), { recursive: true });
  assert.match(ensureRimrafGlob({ root }), /omitted/);
  assert.throws(() => ensureRimrafGlob({ root, check: true }), /Cannot find module/);
  mkdirSync(join(root, 'node_modules/electron-builder'), { recursive: true });
  assert.throws(() => ensureRimrafGlob({ root }), /Cannot find module/);
});

test('the executable check validates the installed consumer and rejects unknown flags', () => {
  const checked = spawnSync(process.execPath, [script, '--check'], { encoding: 'utf8' });
  assert.equal(checked.status, 0, checked.stderr);
  const invalid = spawnSync(process.execPath, [script, '--unknown'], { encoding: 'utf8' });
  assert.equal(invalid.status, 1);
  assert.match(invalid.stderr, /Usage:/);
});

test('Windows adapter recognizes native separators and brace-only magic', () => {
  const module = { exports: {} };
  runInNewContext(newImport + '\nmodule.exports = glob', {
    require: createRequire(import.meta.url), process: { platform: 'win32' }, module,
  });
  assert.equal(module.exports.hasMagic('C:\\Users\\build\\*.tmp'), true);
  assert.equal(module.exports.hasMagic('C:\\Users\\build\\{one,two}.tmp'), true);
  assert.equal(module.exports.hasMagic('C:\\Users\\build\\plain.tmp'), false);
});
