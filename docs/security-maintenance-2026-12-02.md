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
