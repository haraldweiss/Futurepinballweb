import { createHash } from 'node:crypto';
import { existsSync, lstatSync, mkdtempSync, readFileSync, realpathSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, isAbsolute, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectDir = fileURLToPath(new URL('../', import.meta.url));
export const upstreamHash = '4a30896f41d473914b98aeb99d2d7a2c6c3722ac0e87e2532adca188628bef84';
export const patchedHash = "f0d2e52f22f901ebab289455f3b0bbcc21c5a6b68551bd4ef5f7cf82fe230942";
export const oldImport = 'var glob = require("glob")';
export const newImport = `var modernGlob = require("glob")
var windowsPathsNoEscape = process.platform === 'win32'
function legacyGlobOptions (options) {
  return Object.assign({}, options, { windowsPathsNoEscape: windowsPathsNoEscape })
}
var glob = function (pattern, options, callback) {
  modernGlob.glob(pattern, legacyGlobOptions(options)).then(function (matches) {
    callback(null, matches)
  }, callback)
}
glob.hasMagic = function (pattern) {
  return modernGlob.hasMagic(pattern, { magicalBraces: true, windowsPathsNoEscape: windowsPathsNoEscape })
}
glob.sync = function (pattern, options) {
  return modernGlob.globSync(pattern, legacyGlobOptions(options))
}`;

function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

function dependency(from, name, modulesDir) {
  const resolved = from.resolve(name);
  const location = relative(modulesDir, realpathSync(resolved));
  if (location === '..' || location.startsWith(`..${sep}`) || isAbsolute(location)) {
    throw new Error(`${name} resolved outside the project's node_modules`);
  }
  return resolved;
}

export function ensureRimrafGlob({ root = projectDir, check = false } = {}) {
  root = realpathSync(root);
  const modulesDir = join(root, 'node_modules');
  if (!check && ['electron-builder', 'electron-winstaller', 'temp', 'rimraf'].every((name) =>
    !lstatSync(join(modulesDir, name), { throwIfNoEntry: false }))) {
    return 'Electron build tooling omitted';
  }
  const requireProject = createRequire(join(root, 'package.json'));
  const requireWinstaller = createRequire(dependency(requireProject, 'electron-winstaller', modulesDir));
  const requireTemp = createRequire(dependency(requireWinstaller, 'temp', modulesDir));
  const manifest = dependency(requireTemp, 'rimraf/package.json', modulesDir);
  const requireRimraf = createRequire(manifest);
  const version = JSON.parse(readFileSync(manifest, 'utf8')).version;
  if (version !== '2.6.3') throw new Error(`Unsupported rimraf version ${version}; expected 2.6.3`);
  const globManifest = dependency(requireRimraf, 'glob/package.json', modulesDir);
  const globVersion = JSON.parse(readFileSync(globManifest, 'utf8')).version;
  if (globVersion !== '14.0.6') throw new Error(`Expected reviewed glob 14.0.6; found ${globVersion}`);

  const target = dependency(requireTemp, 'rimraf', modulesDir);
  const source = readFileSync(target);
  const hash = sha256(source);
  if (hash === patchedHash) return 'verified rimraf glob 14 compatibility patch';
  if (hash !== upstreamHash) throw new Error(`Unexpected rimraf source (SHA-256 ${hash})`);
  if (check) throw new Error('Unpatched rimraf; run npm ci with scripts enabled or npm run postinstall');
  const patched = source.toString('utf8').replace(oldImport, newImport);
  if (sha256(patched) !== patchedHash) throw new Error('Generated rimraf patch does not match the reviewed SHA-256');
  const staging = mkdtempSync(join(dirname(target), '.glob-compat-'));
  try {
    const file = join(staging, 'rimraf.js');
    writeFileSync(file, patched, { mode: statSync(target).mode });
    renameSync(file, target);
  } finally {
    rmSync(staging, { recursive: true, force: true });
  }
  return 'applied rimraf glob 14 compatibility patch';
}

const entryPoint = process.argv[1];
const isMain = import.meta.main ?? (
  entryPoint && existsSync(entryPoint) && realpathSync(entryPoint) === fileURLToPath(import.meta.url)
);
if (isMain) {
  try {
    const args = process.argv.slice(2);
    if (args.length > 1 || (args.length === 1 && args[0] !== '--check')) {
      throw new Error('Usage: node scripts/patch-rimraf-glob.mjs [--check]');
    }
    console.log(`patch-rimraf-glob: ${ensureRimrafGlob({ check: args.length === 1 })}`);
  } catch (error) {
    console.error(`patch-rimraf-glob: ${error.message}`);
    process.exitCode = 1;
  }
}
