import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, readdir, rm, stat, utimes, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { gzipSync } from 'node:zlib';
import { create } from 'tar';
import {
  newSink, oldSink, patchedHash, resolveNodeGyp, upstreamHash,
} from './patch-node-gyp-tar.mjs';

const exec = promisify(execFile);
const projectDir = fileURLToPath(new URL('../', import.meta.url));
const patchScript = fileURLToPath(new URL('./patch-node-gyp-tar.mjs', import.meta.url));
const projectRequire = createRequire(import.meta.url);
const nodeGypManifest = resolveNodeGyp();
const nodeGyp = join(dirname(nodeGypManifest), 'bin/node-gyp.js');
const installSource = join(dirname(nodeGypManifest), 'lib/install.js');
const fixtureVersion = '24.1.0';
const archiveName = `node-v${fixtureVersion}-headers.tar.gz`;
const headerPath = 'include/node/example.h';
const headerText = '#define FIXTURE_HEADER 1\n';
const libPath = `win-${process.arch}/node.lib`;
const library = 'test library bytes\n';
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

async function workspace(t) {
  const dir = await mkdtemp(join(tmpdir(), 'futurepinball-node-gyp-'));
  t.after(() => rm(dir, { recursive: true, force: true, maxRetries: 3 }));
  return dir;
}

async function fixture(t, {
  wrongChecksum = false, truncated = false, slowTail = false, raw = false, tailBytes = 512,
} = {}) {
  const dir = await workspace(t);
  const target = join(dir, 'headers', fixtureVersion);
  const temporary = join(dir, 'extract');
  const top = 'node-headers';
  const entries = join(dir, top, 'include/node');
  await mkdir(entries, { recursive: true });
  await mkdir(temporary);
  await writeFile(join(dir, top, 'ignored.txt'), 'node-gyp must filter this file\n');
  await writeFile(join(dir, top, 'common.gypi'), '{}\n');
  await writeFile(join(dir, top, headerPath), headerText);
  await writeFile(join(entries, 'last.h'), '#define TRUNCATION_PROBE 1\n'.repeat(500));
  const tarFile = join(dir, 'fixture.tar');
  await create({ cwd: dir, file: tarFile }, [
    `${top}/${headerPath}`, `${top}/ignored.txt`, `${top}/common.gypi`, `${top}/include/node/last.h`,
  ]);
  const tarBytes = await readFile(tarFile);
  // Retain a complete first header and truncate the final tar member.
  const archive = raw
    ? Buffer.concat([tarBytes, Buffer.alloc(tailBytes, 0x5a)])
    : gzipSync(truncated ? tarBytes.subarray(0, -2048) : tarBytes);
  const digest = sha256(archive);
  const checksums = `${wrongChecksum ? '0'.repeat(64) : digest}  ${archiveName}\n` +
    `${sha256(library)}  ${libPath}\n`;
  const requests = [];
  const server = createServer((request, response) => {
    const file = request.url.slice(`/v${fixtureVersion}/`.length);
    requests.push(file);
    if (file === 'SHASUMS256.txt') return response.end(checksums);
    if (file === libPath) return response.end(library);
    if (file !== archiveName) return response.writeHead(404).end();
    if (!slowTail) return response.end(archive);

    // Delay data past the tar EOF marker (the gzip trailer, or a large raw
    // tail) so the checksum can only complete after the source is drained.
    const tail = raw ? Math.min(262_144, archive.length) : 8;
    response.write(archive.subarray(0, archive.length - tail));
    setTimeout(() => response.end(archive.subarray(archive.length - tail)), 300);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => {
    server.closeAllConnections();
    return new Promise((resolve) => server.close(resolve));
  });

  async function install({ local = false } = {}) {
    const args = ['install', fixtureVersion, '--verbose', '--devdir', dirname(target),
      '--dist-url', `http://127.0.0.1:${server.address().port}`];
    if (local) {
      const file = join(dir, archiveName);
      await writeFile(file, archive);
      args.push('--tarball', file);
    }
    return exec(process.execPath, [nodeGyp, ...args], {
      env: { ...process.env, TMPDIR: temporary, TEMP: temporary, TMP: temporary,
        NO_PROXY: '127.0.0.1', no_proxy: '127.0.0.1' },
      timeout: 20_000,
    });
  }

  return { target, temporary, install, digest, requests };
}

test('downloads the delayed gzip trailer and checksums the entire archive', async (t) => {
  const { target, temporary, install, digest, requests } = await fixture(t, { slowTail: true });
  const result = await install().catch((err) => assert.fail(err.stderr || err.message));
  assert.ok(result.stderr.includes(`content checksum ${archiveName} ${digest}`), result.stderr);
  assert.ok(requests.includes('SHASUMS256.txt'));
  assert.equal(await readFile(join(target, headerPath), 'utf8'), headerText);
  assert.equal(await readFile(join(target, 'common.gypi'), 'utf8'), '{}\n');
  await assert.rejects(stat(join(target, 'ignored.txt')), { code: 'ENOENT' });
  assert.deepEqual(await readdir(temporary), []);
});

test('drains a download after the tar end marker before finalizing its checksum', async (t) => {
  // The 2 MiB tail after the tar EOF marker is larger than the stream buffer,
  // so this fails if the extractor stops reading at the archive end.
  const { target, install, digest } = await fixture(t, {
    raw: true, slowTail: true, tailBytes: 2 * 1024 * 1024,
  });
  const result = await install().catch((err) => assert.fail(err.stderr || err.message));
  assert.ok(result.stderr.includes(`content checksum ${archiveName} ${digest}`), result.stderr);
  assert.equal(await readFile(join(target, headerPath), 'utf8'), headerText);
});

test('rejects a wrong download checksum and removes partial headers', async (t) => {
  const { target, temporary, install } = await fixture(t, { wrongChecksum: true });
  await assert.rejects(install(), (err) => /local checksum .* not match remote/.test(err.stderr));
  await assert.rejects(stat(target), { code: 'ENOENT' });
  assert.deepEqual(await readdir(temporary), []);
});

test('rejects truncated archives and removes partial headers', async (t) => {
  const { target, temporary, install, requests } = await fixture(t, { truncated: true });
  await assert.rejects(install(), (err) => /TAR_BAD_ARCHIVE|TAR_ABORT|unexpected end|fatal problem/i.test(err.stderr));
  await assert.rejects(stat(target), { code: 'ENOENT' });
  assert.deepEqual(await readdir(temporary), []);
  assert.ok(!requests.includes('SHASUMS256.txt'));
});

test('still installs from an explicit local tarball', async (t) => {
  const { target, install, requests } = await fixture(t);
  await install({ local: true });
  assert.equal(await readFile(join(target, headerPath), 'utf8'), headerText);
  assert.ok(!requests.includes(archiveName));
  // Windows still installs and verifies the platform import library.
  assert.deepEqual(requests.sort(), process.platform === 'win32' ? ['SHASUMS256.txt', libPath] : []);
});

async function guardFixture(t) {
  const dir = await workspace(t);
  const script = join(dir, relative(projectDir, patchScript));
  await mkdir(dirname(script), { recursive: true });
  await writeFile(script, await readFile(patchScript));
  async function manifest(name, version) {
    const packageDir = join(dir, 'node_modules', name);
    await mkdir(packageDir, { recursive: true });
    await writeFile(join(packageDir, 'package.json'), JSON.stringify({ name, version }));
    await writeFile(join(packageDir, 'index.js'), '');
  }
  async function toolchain(version, source, tarVersion = '8.0.5') {
    await manifest('electron-builder', '26.18.0');
    await manifest('app-builder-lib', '26.18.0');
    await manifest('@electron/rebuild', '4.2.1');
    await manifest('node-gyp', version);
    await manifest('tar', tarVersion);
    const file = join(dir, 'node_modules/node-gyp/lib/install.js');
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, source);
    return file;
  }
  const run = (...args) => exec(process.execPath, [script, ...args], { cwd: dir });
  return { dir, manifest, run, toolchain };
}

test('checks the applied patch and leaves an already-patched source untouched', async (t) => {
  const { run, toolchain } = await guardFixture(t);
  const source = await readFile(installSource);
  const file = await toolchain('12.4.0', source);
  const fixedTime = new Date('2024-01-01T00:00:00Z');
  await utimes(file, fixedTime, fixedTime);
  await run('--check');
  await run();
  assert.deepEqual(await readFile(file), source);
  assert.equal((await stat(file)).mtime.getTime(), fixedTime.getTime());
});

test('rejects an unpatched installer when scripts were skipped, then applies the patch', async (t) => {
  const { run, toolchain } = await guardFixture(t);
  const patched = await readFile(installSource, 'utf8');
  const pristine = patched.replace(newSink, oldSink);
  assert.notEqual(pristine, patched);
  assert.equal(sha256(pristine), upstreamHash);

  const file = await toolchain('12.4.0', pristine);
  await assert.rejects(run('--check'), /Unpatched node-gyp installer/i);
  await run();
  assert.equal(sha256(await readFile(file)), patchedHash);
  const applied = (await stat(file)).mtime.getTime();
  await run();
  assert.equal((await stat(file)).mtime.getTime(), applied);
});

test('rejects a node-gyp tar outside the reviewed major', async (t) => {
  const { run, toolchain } = await guardFixture(t);
  await toolchain('12.4.0', await readFile(installSource), '7.5.24');
  await assert.rejects(run(), (err) => /Expected node-gyp to resolve tar 8/i.test(err.stderr));
});

test('rejects an unreviewed node-gyp version', async (t) => {
  const { run, toolchain } = await guardFixture(t);
  await toolchain('12.5.0', await readFile(installSource));
  await assert.rejects(run(), (err) => /unsupported node-gyp version/i.test(err.stderr));
});

test('rejects and preserves unexpected source bytes', async (t) => {
  const { run, toolchain } = await guardFixture(t);
  const source = 'unexpected node-gyp installer source\n';
  const file = await toolchain('12.4.0', source);
  await assert.rejects(run(), (err) => /unexpected .* source/i.test(err.stderr));
  await assert.rejects(run('--check'), (err) => /unexpected .* source/i.test(err.stderr));
  assert.equal(await readFile(file, 'utf8'), source);
});

test('allows an omitted development toolchain only on install', async (t) => {
  const { run } = await guardFixture(t);
  await run();
  await assert.rejects(run('--check'), (err) => /electron-builder.*missing/i.test(err.stderr));
});

test('rejects a partial build toolchain', async (t) => {
  const { run, manifest, dir } = await guardFixture(t);
  await mkdir(join(dir, 'node_modules/electron-builder'), { recursive: true });
  await assert.rejects(run(), (err) => /electron-builder.*missing/i.test(err.stderr));
  await manifest('electron-builder', '26.18.0');
  await assert.rejects(run(), (err) => /app-builder-lib.*missing/i.test(err.stderr));
  await rm(join(dir, 'node_modules/electron-builder'), { recursive: true });
  await manifest('app-builder-lib', '26.18.0');
  await assert.rejects(run(), (err) => /electron-builder.*missing/i.test(err.stderr));
});

test('compiles and loads a native addon using freshly downloaded Electron headers', async (t) => {
  const dir = await workspace(t);
  const headers = join(dir, 'headers');
  const { version } = projectRequire('electron/package.json');
  await writeFile(join(dir, 'binding.gyp'), JSON.stringify({
    targets: [{ target_name: 'probe', sources: ['probe.c'] }],
  }));
  await writeFile(join(dir, 'probe.c'), `
#include <stddef.h>
#include <node_api.h>

NAPI_MODULE_INIT() {
  napi_value value;
  if (napi_create_int32(env, 42, &value) != napi_ok ||
      napi_set_named_property(env, exports, "value", value) != napi_ok) {
    return NULL;
  }
  return exports;
}
`);
  const { stderr } = await exec(process.execPath, [
    nodeGyp, 'rebuild', '--verbose', '--devdir', headers, '--runtime=electron', `--target=${version}`,
    '--dist-url', 'https://www.electronjs.org/headers', '--arch', process.arch,
  ], { cwd: dir, timeout: 240_000 }).catch((err) => assert.fail(err.stderr || err.message));
  assert.ok(stderr.includes(`validating download checksum for node-v${version}-headers.tar.gz`));
  await stat(join(headers, version, 'include/node/node_api.h'));
  const addon = join(dir, 'build/Release/probe.node');
  const { stdout } = await exec(projectRequire('electron'), [
    '-e', `process.stdout.write(String(require(${JSON.stringify(addon)}).value))`,
  ], {
    cwd: dir,
    env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' },
    timeout: 30_000,
  });
  assert.equal(stdout, '42');
});
