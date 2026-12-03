import { createHash } from 'node:crypto';
import { existsSync, lstatSync, mkdtempSync, readFileSync, realpathSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, isAbsolute, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectDir = fileURLToPath(new URL('../', import.meta.url));
const supportedNodeGyp = '12.4.0';
export const upstreamHash = 'f0a0017fec48692a8eb8922b6eaff8d12f4a4eb1af4e42f23efa3e8797dff2c3';
export const patchedHash = '5a4591c8d7d72ff067abb9d5002be1e213c83bde609d13e6256c6d5909be09ca';
const buildTools = ['electron-builder', 'app-builder-lib', '@electron/rebuild', 'node-gyp'];

export const oldSink = `              tar.extract({
                strip: 1,
                cwd: tarExtractDir,
                filter: isValid,
                onwarn
              })`;
export const newSink = `              async source => {
                await tar.extract({
                  input: source.iterator({ destroyOnReturn: false }),
                  strip: 1,
                  cwd: tarExtractDir,
                  filter: isValid,
                  onwarn
                })
                // tar can stop at its EOF marker while the download is still
                // arriving. Drain the stream so ShaSum can finalize the hash.
                for await (const _ of source) {
                  // The extractor has already consumed the archive entries.
                }
              }`;

function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

function resolveDependency(from, request, modulesDir) {
  let path;
  try {
    path = from.resolve(request);
  } catch (error) {
    if (error.code !== 'MODULE_NOT_FOUND') throw error;
    throw new Error(`${request} is missing from the Electron build toolchain`, { cause: error });
  }
  const location = relative(modulesDir, path);
  if (location === '..' || location.startsWith(`..${sep}`) || isAbsolute(location)) {
    throw new Error(`${request} resolved outside the project's node_modules: ${path}`);
  }
  return path;
}

export function resolveNodeGyp(root = projectDir, { allowOmitted = false } = {}) {
  const modulesDir = join(root, 'node_modules');
  if (allowOmitted && buildTools.every((name) =>
    !lstatSync(join(modulesDir, name), { throwIfNoEntry: false }))) {
    return null;
  }

  const requireProject = createRequire(join(root, 'package.json'));
  const requireBuilder = createRequire(resolveDependency(requireProject, 'electron-builder', modulesDir));
  const requireAppBuilder = createRequire(resolveDependency(requireBuilder, 'app-builder-lib', modulesDir));
  const requireRebuild = createRequire(resolveDependency(requireAppBuilder, '@electron/rebuild', modulesDir));
  return resolveDependency(requireRebuild, 'node-gyp/package.json', modulesDir);
}

export function ensureNodeGypTar({ root = projectDir, check = false } = {}) {
  const manifest = resolveNodeGyp(root, { allowOmitted: !check });
  if (!manifest) return 'Electron build tooling omitted';

  const { version } = JSON.parse(readFileSync(manifest, 'utf8'));
  if (version !== supportedNodeGyp) {
    throw new Error(`Unsupported node-gyp version ${version}; expected ${supportedNodeGyp}`);
  }

  const requireNodeGyp = createRequire(manifest);
  const tarManifest = resolveDependency(requireNodeGyp, 'tar/package.json', join(root, 'node_modules'));
  const { version: tarVersion } = JSON.parse(readFileSync(tarManifest, 'utf8'));
  if (!tarVersion.startsWith('8.')) {
    throw new Error(`Expected node-gyp to resolve tar 8; found ${tarVersion}`);
  }

  const installPath = join(dirname(manifest), 'lib/install.js');
  const source = readFileSync(installPath);
  const hash = sha256(source);
  if (hash === patchedHash) return 'verified node-gyp tar 8 compatibility patch';
  if (hash !== upstreamHash) {
    throw new Error(`Unexpected node-gyp installer source at ${installPath} (SHA-256 ${hash})`);
  }
  if (check) {
    throw new Error('Unpatched node-gyp installer; run npm ci with scripts enabled or npm run postinstall');
  }

  const patched = source.toString('utf8').replace(oldSink, newSink);
  if (sha256(patched) !== patchedHash) {
    throw new Error('Generated node-gyp patch does not match the reviewed SHA-256');
  }

  const staging = mkdtempSync(join(dirname(installPath), '.tar-compat-'));
  try {
    const file = join(staging, 'install.js');
    writeFileSync(file, patched, { mode: statSync(installPath).mode });
    renameSync(file, installPath);
  } finally {
    rmSync(staging, { recursive: true, force: true });
  }
  return 'applied node-gyp tar 8 compatibility patch';
}

const entryPoint = process.argv[1];
const isMain = import.meta.main ?? (
  entryPoint && existsSync(entryPoint) && realpathSync(entryPoint) === fileURLToPath(import.meta.url)
);
if (isMain) {
  try {
    const args = process.argv.slice(2);
    if (args.length > 1 || (args.length === 1 && args[0] !== '--check')) {
      throw new Error('Usage: node scripts/patch-node-gyp-tar.mjs [--check]');
    }
    console.log(`patch-node-gyp-tar: ${ensureNodeGypTar({ check: args.length === 1 })}`);
  } catch (error) {
    console.error(`patch-node-gyp-tar: ${error.message}`);
    process.exitCode = 1;
  }
}
