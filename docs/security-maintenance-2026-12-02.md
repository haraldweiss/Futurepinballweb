# Prepared security maintenance — 2 December 2026

Update minimatch to 11.0.10 and ws to 8.23.1. Direct packaging tar moves to
8.0.5. The app-builder-lib subtree uses the same direct tar reference; its
node-gyp subtree explicitly retains supported tar ^7.5.24. npm override scopes
include descendants, so the node-gyp exception must stay nested inside the
app-builder-lib override.

Tar 8 changed its writable extraction stream API. A blanket upgrade makes
node-gyp's header-download path fail with `TypeError: extract needs input or
file`. Keep the residual tar 7/node-gyp advisory visible until upstream supports
the new API. No audit threshold or advisory suppression has changed.

Validation: clean installs; strict TypeScript; 972 tests pass (one existing
skip); production build and security lint/tests. The final scoped tree also
packages a macOS ARM64 directory successfully without signing or publishing.
All 22 generated web files match public production byte for byte, so static
publication is unnecessary. The local unsigned package is a compatibility probe,
not a replacement for the existing signed distribution.

CI run 46816163310 correctly fails the unchanged security gate on the
node-gyp/tar 7 findings; production dependencies are clean. PR #62 remains a
draft and must not be merged by bypassing that gate. Browser/build jobs and
the local packaging probe do not remove this upstream compatibility hold.


## 3 December follow-up

The patch removes the nested tar 7 exception. Electron Builder and node-gyp
now resolve tar 8.0.5 from the same locked package. `npm run postinstall`
checks node-gyp 12.4.0 and the SHA-256 of `lib/install.js` in the actual
Electron Builder dependency chain before applying the compatibility change.
The extraction sink passes a non-destroying iterator to tar, then drains
the rest of the response so node-gyp checksums the entire download. The
existing filter, warnings, checksum comparison, cleanup and local tarball
path remain in use. CI and the supported Electron packaging commands verify
the patch. Production-only installs omit the Electron development tooling.

On the original draft, the full npm audit reported two high findings through
the nested tar 7 dependency. With tar 8.0.5 alongside the consumer patch,
the full and production npm audits both report zero findings. Local
regressions cover delayed archive data, truncated archives, checksum
mismatches and an explicit local tarball. The native test verifies a fresh
Electron header download, compiles a disposable addon and loads it with the
installed Electron. The runtime package version and packaging targets stay
at their existing values.

Remove the patch once Electron Builder resolves an upstream node-gyp release
whose tar 8 download path passes these regressions.
[Upstream compatibility work](https://github.com/nodejs/node-gyp/pull/3396#issuecomment-7355944895)
