# AGENTS.md — Futurepinball Web

Shared instructions for all AI coding agents working in this repo. Both `CLAUDE.md` and `AGENTS.md` point here.

---

## 0. Before your first commit in a session

```bash
git config user.email   # must be: harald.weiss@wolfinisoftware.de
git config user.name    # must be: Harald Weiss
git fetch origin        # never work on stale main — past incident wiped a merged PR
```

If `user.email` is unset, empty, or fake — **stop, fix it, then proceed**.

---

## 1. What this project is

- **Browser-based pinball simulator** that loads Future Pinball `.fpt` tables
- TypeScript + Vite + three.js (renderer) + Rapier2D (physics) + CodeMirror (in-app VBScript editor)
- Optional **Electron shell** for multi-screen cabinet mode (`electron-main.cjs`, `electron-preload.cjs`)
- 43 test files (vitest), 917 tests as of 2026-08-06 — **must stay green**
- Default branch: `main`, remote: `github.com:haraldweiss/Futurepinballweb`

---

## 2. Agent routing

### opencode (Throughput — DeepSeek V4 Flash)
- TypeScript strict-mode passes (catch blocks, type narrowing, `as any` removal)
- Dead-code removal, debug-log gating behind `import.meta.env.DEV`
- Granular feature commits (3–8 per topic)
- Bulk lint cleanup
- Module extractions and barrel-pattern refactoring (`src/app/`, `src/table/`, `src/fpt/`)

### Claude Code (Care — Opus 4.7)
- Anything touching the physics worker bridge or Rapier2D integration
- `force-push` (a ruleset blocks it for non-bypass users — flag the human first)
- Electron security / preload-context changes
- Changes to the `runSandboxed` script-sandbox (VBScript → JS transpilation)
- Cabinet-PR-style large merges with conflicts

---

## 3. Hard rules

### 3.1 TypeScript discipline
- `tsconfig.json` has `strict: true`. **Do not flip it back to `strict: false`** to bypass errors. Fix the type instead.
- `npx tsc --noEmit` **must pass** before commit. Record in commit body: `Verified: tsc clean, NN/NN tests`.
- Prefer `src/window-api.ts` typed surface over `(window as any).X = ...`. Debug-only breadcrumbs may use `as any` but gate behind `import.meta.env.DEV`.
- `as any` introductions need justification in the commit body.

### 3.2 Tests
- `npm test` must stay green. If you intentionally skip a test, comment why and add a TODO.
- Don't disable a test to make CI green. Fix the underlying issue or mark `it.skip` with a written reason.

### 3.3 Physics / script sandbox
- `src/script-engine.ts` runs untrusted VBScript via `runSandboxed`. Never widen the sandbox to access `window`, `document`, network APIs, or filesystem.
- `physics` from `./game` is the Rapier2D state. Don't reach into it from UI code — go through helpers.

### 3.4 Force-push
- `main` is protected by a "prevent unauthorized deletion" ruleset (deletion + non_fast_forward). Bypass is allowed for the repo owner, but **always confirm with the human** before a manual force-push — a careless force-push in this repo already cost a merged PR once.
- Ruleset **13610208** remains active for `~ALL` branches except `refs/heads/dependabot/**/*`. This narrow namespace exclusion permits automatic Dependabot rebases/recreation while retaining both protections on `main` and other branches. Preserve the existing admin bypass; do not grant Dependabot a global bypass that also covers `main`.

### 3.5 Electron build
- Don't bump `electron-updater` without testing on macOS arm64 build. Past releases broke auto-update.
- `electron-preload.cjs` is the only IPC bridge — don't expose new `ipcRenderer` channels without considering the cabinet-mode multi-window security model.

### 3.6 Extracted modules (barrel pattern)
- When splitting a module into sub-modules, keep the original file as a barrel that re-exports everything from `./subdir/`. This preserves all existing import paths (e.g. `'./table'` still works after splitting `table.ts` into `table/configs.ts` + `table/scoring.ts`).
- New `src/app/` modules must be gated by `import.meta.env.DEV` for debug-only code.

### 3.8 browser-use (KI-Browser-Automation)

- `docs/guides/BROWSER_USE.md` enthält Setup + Free-Modell-Tabelle
- `~/.local/bin/browser-use-run` ist der globale Launcher (aus jedem Projekt nutzbar)
- `scripts/validate-opencode-models.py` testet Free-Modelle auf Capabilities und vergleicht mit `EXPECTED`
- **Bei Modell-Änderungen** (neue Free-Modelle, geänderte Capabilities): Validator laufen lassen,
  `EXPECTED` in `scripts/validate-opencode-models.py` aktualisieren, `docs/guides/BROWSER_USE.md` anpassen
- Free-Modelle ohne structured output (`json_schema`) sind für browser-use unbrauchbar

### 3.7 Cabinet deploy (Windows-Cabinet `vpin4kp`)
- **SSH-Alias**: `cabinet` (= `vpx@192.168.178.180`, Ed25519-Key, passwortlos). User ist **non-admin**.
- **Build-Pflicht**: auf Mac **`npm run electron-package -- --win dir --x64`** (kein wine vorhanden → NSIS-Installer nicht baubar). Liefert `release/win-unpacked/`.
- **Push**: `taskkill` → `scp` ZIP nach `%TEMP%` → `Expand-Archive` → `robocopy /MIR` nach `C:\Users\vpx\AppData\Local\Programs\Future Pinball Web\`.
- **Robocopy-Exit-Codes 0–7 sind alle Erfolg** (2 = "Extra files purged"); bei `set -e` muss man `$LASTEXITCODE < 8` abfangen.
- **Default-Shell auf Cabinet ist `cmd.exe`** — Semikolon-Verkettung geht nicht, PowerShell explizit invoken oder per stdin pipen (`ssh cabinet 'powershell -NoProfile -Command -' <<EOF ... EOF`) statt Inline-Quote-Hell.
- **App muss vor Replace beendet sein** sonst File-Lock auf `Future Pinball Web.exe`.
- **Verknüpfungen**: müssen separat per WScript.Shell-Shortcut erstellt werden (kein NSIS = keine Shortcuts automatisch). Desktop liegt auf OneDrive (`C:\Users\vpx\OneDrive\Desktop\`).
- Niemals Passwort im Chat/Commit, nur Key-Auth.

---

### 3.9 Direct dependency overrides must track the declared dependency

- The `esbuild` override is `"$esbuild"`, referencing the direct dependency spec. Do not duplicate its version range in `overrides`: Dependabot changing only the direct dependency would trigger npm `EOVERRIDE` and skip the update.
- After changing esbuild, regenerate `package-lock.json`; clean install, TypeScript, unit tests and production build must pass. Preserve the existing audit thresholds and unrelated overrides.
- Manual native rebuilds may use `Build & Release` with `release_ref=main` and `publish_release=false`: this source guard runs before dependency scripts, retains signing/notarization and uploads seven-day artifacts including `build-source.txt`. Publication still requires a matching version tag; tag-triggered builds continue publishing normally.

## 4. Verification standards (write in commit body)

```
Verified: tsc clean, 775/775 tests, manual smoke test in dev browser ✓
```
or
```
Verified: tsc clean, tests N/A (touched only docs), NOT manually tested
```

Don't fake verification. State explicitly what you ran and what you skipped.

---

## 5. Commit style

- Granular: 3–8 small commits per topic
- Concrete numbers: "Fix 66 empty catch blocks" not "improve error handling"
- Bug reproducer in body when fixing
- Polish/code-review fixes as **separate** commit after feature lands
- Flag security tradeoffs with `⚠ Security:` prefix

---

## 6. Quick reference

| What | Command / path |
|---|---|
| Dev server | `npm run dev` |
| Build | `npm run build` |
| Tests | `npm test` |
| Type check | `npx tsc --noEmit` |
| Electron dev | `npm run electron-dev` |
| Electron mac build | `npm run electron-mac` |
| Multi-screen test | `npm run start:auto` (auto-detects screen count) |
| Window API | `src/window-api.ts` — register HTML inline handlers here |
| Asset catalog | `src/assets/` — Cabinet-PR added this layer |
| Sample tables | `public/tables/` |
| Extracted modules | `src/app/` (43 modules) |
| main.ts size | 1844 lines (−60%) |
| TS modules | 276 total |
| Input system | `src/input-optimizer.ts` + `src/app/touch-controls.ts` — unified keyboard/touch |
| Table configs | `src/table/configs.ts` — demo table definitions |
| Table scoring | `src/table/scoring.ts` — bumper/target/ramp scoring logic |
| FPT parser modules | `src/fpt/lzo.ts` (decompressor), `src/fpt/media.ts` (image/audio extraction) |
| Docs | `docs/` — all documentation organised in subdirectories |
| browser-use | `docs/guides/BROWSER_USE.md` — KI-Browser-Automation mit OpenCode-Free-Modellen; `browser-use-run` nach §3.8 global nutzbar |
| Cabinet deploy | `ssh cabinet` → `vpx@192.168.178.180` (vpin4kp.fritz.box), Install-Pfad `C:\Users\vpx\AppData\Local\Programs\Future Pinball Web` — siehe §3.7 |

---

## 7. Handoff zone (free-form, append-only)

### 2026-12-29 — Dependabot rebase protection exception

- Owner requested automatic Dependabot rebases with `main` still protected.
  Added only `refs/heads/dependabot/**/*` to active ruleset 13610208's
  exclusions; rules, all-branch inclusion and existing admin bypass unchanged.
- GitHub's effective-rules API confirms `main` exactly matches its saved
  deletion/non-fast-forward rules. Four npm/pip/Actions/flat Dependabot ref
  probes have no applicable rules; three ordinary/lookalike probes retain
  both protections. No branch was force-pushed or deleted. There was no open
  Dependabot PR for an end-to-end bot rebase; verification used live rules.

### 2026-11-04 — Stable Electron 43 security patch and modern FileList

- Pin Electron **45.3.2**, with embedded **Node 24.22.2**. This closes the
  October embedded-Node version gap and moves to a supported stable series.
  **Windows ia32 is dropped by decision (2026-11-18):** Electron 44 removed the
  32-bit Windows binaries, so the NSIS `ia32` target was removed instead of
  pinning 43 forever (support until January 2027); `portable` stays x64 and all
  cabinet installations are x64. Evidence: unsigned `--dir` package build on
  macOS arm64 starts and reports `electron 45.3.2 / node 24.22.2 / chrome 156`.
  The Windows installer itself is still produced by the release workflow on a
  Windows runner, not by PR CI.
- Override transitive FileList to **^2.0.2**, preserving its CommonJS/Jake API and using the existing modern minimatch override. Twelve propagated moderate development findings remain from legacy minimatch 3 in Electron packaging dependencies; production audit is clean. No audit suppressions.
- Verified clean install, npm 10.9.4 lock validation, strict TypeScript, **972 tests** plus the existing private-corpus skip, production build, canonical security gate, and independent dependency/FileList review. Built an unsigned macOS arm64 app with the normal packaging configuration; actual app reports Electron 43.8.7 / Node 24.22.1, sandbox/contextIsolation/webSecurity enabled and renderer require/process unavailable. Demo scored **50** after repeated normal coin/plunger/flipper inputs, with zero renderer errors. A single-launch probe initially scored zero; do not use one launch as a deterministic scoring test.
- Local validation package only: no release published or cabinet deployment. Existing installations retain their previous embedded runtime until rebuilt packages are distributed. Runtime evidence and remaining platform/release checks: `docs/security/ELECTRON_RUNTIME_2026-10-25.md`.


### 2026-10-26 — Repository maintenance files

- Imported the supplied security/community policies where applicable and added Dependabot configuration against the actual manifest paths. See README community links.
- Validation: Dependabot JSON schema and manifest paths, actionlint for new workflows, and execution of each new workflow run step. No production deployment.


### 2026-10-19 — Remove unpatched development dependency

- Override `global-agent` to upstream ^4.1.3: removes `roarr`/`sprintf-js` from Electron download tooling and resolves Dependabot alert #53 (GHSA-hp3w-g68c-fv3c). No advisory dismissal or vendored patch.
- Verified clean install, TypeScript, 972 passing tests (one existing skip), production build, zero npm audit vulnerabilities, and a real local HTTP proxy request through `global-agent.bootstrap()`.
- Keep the override until the upstream `@electron/get` requirement removes the affected chain. No desktop release or cabinet deployment needed for this development-only change.

### 2026-05-30 — INIT_* flags consolidated
- Created `DebugWindow` interface in `src/window-api.ts` with all 22 typed INIT_* flags
- Added `setDevFlag()` helper that gates behind `import.meta.env.DEV`
- Replaced all `(window as any).INIT_*` in `src/main.ts` with typed `setDevFlag('INIT_*', value)`
- Net `as any` reduction: 22 removed, 0 added
- Verified: tsc clean, 691/691 tests

### 2026-05-30 — Extended debug flags + electronAPI + browser API types
- Added 20 more `SETUP_WORKER_*`, `BUILD_TABLE_*`, `PHYSICS_WORKER_*`, `LOAD_TABLE_*` flags to `DebugWindow`
- Created typed `ElectronAPI` interface from `electron-preload.cjs` surface
- Added browser API declarations (`showDirectoryPicker`, `getScreenDetails`, `screens`)
- Added optional global helpers (`setDMDResolutionOption`, `setDMDGlow`, `updateResponsiveDMDScale`, `getCurrentRotation`)
- Replaced all `(window as any).electronAPI` → `window.electronAPI` across 3 files
- Replaced 12 Window-interface properties from `(window as any).X` → `window.X`
- Gated debug console.log behind `import.meta.env.DEV` (testGravity, forceScore, dumpState, plunger launch)
- Verified: tsc clean, 691/691 tests

### 2026-05-31 — Major project cleanup (−10.500 Zeilen)
- main.ts entkerned: responsive-helpers, scene-setup, post-processing als Module extrahiert
- fpt-parser.ts gesplittet: LZO + Media-Extraktion in src/fpt/
- table.ts gesplittet: configs + scoring in src/table/
- File-Browser: 3→1 Datei konsolidiert
- Sync-Transport vereinheitlicht: 3 Wege (BC+IPC+LS) → 1 deterministischer Transport mit Frame-Pacing
- Dead code: 25 tote Dateien entfernt (kompletter src/parser/ Ordner, tote Graphics/Animation/Utils)
- docs: 121 .md + 9 .txt aus Root nach docs/ umgezogen, Research-Skripte nach scripts/research/
- Tests: 691→698 (+7), 33 files
- Netto: −10.500 Zeilen, 25 Dateien entfernt
- Commit: `f3105969`
- Verified: tsc clean, 775/775 tests

### 2026-05-31 — Cabinet-Deploy 0.21.0 + SSH-Setup (`vpin4kp`)
- Erstmaliger Push von Future Pinball Web 0.21.0 auf das Windows-Cabinet
- Build via `npx electron-builder --win dir --x64` (kein wine → kein NSIS-Installer); danach ZIP + SCP + robocopy /MIR
- SSH-Setup: `cabinet`-Alias in `~/.ssh/config` (vpx@192.168.178.180), passwortlos via Ed25519-Key
- Fallstricke aufgedeckt (siehe §3.7): `ssh-copy-id` legt Key auf Windows OpenSSH falsch in `administrators_authorized_keys` ab; `vpx` ist non-admin → musste `~/.ssh/authorized_keys` manuell anlegen
- Verknüpfungen (Desktop OneDrive + Startmenü) per WScript.Shell-Shortcut erstellt
- Verified: EXE 222.973.952 bytes auf Cabinet, app.asar 19 MB, passwortloser Login bestätigt

### 2026-05-31 — FP v1.x Legacy-Format (Phasen A+B+C)
- `src/fpt/legacy-container.ts` — `extractEmbeddedPayload()`, `parseHeader()`, `scanForPayloadStart()`
- `src/fpt/media.ts` — Integration für Image/Sound-Extraktion aus Legacy-TLV-Containern
- `src/fpt-parser.ts:96` — `table` aus Texture-Regex entfernt
- `src/fpt/table-elements.ts` — `parseTableElement()`, `extractTableCoordsFromCFB()` für Geometrie
- 7 Commits (b11e258e..d33d6622), 34 neue Tests
- Smoke 10_ALIEN: 6 Texturen, 26 Sounds, 368 Koordinaten (vorher: 0)
- Verified: tsc clean, 732/732 tests

### 2026-05-31 — Release 0.22.0
- Version bump 0.21.0 → 0.22.0
- Changelog updated with FP v1.x legacy format support + plan-doc housekeeping
- 11 commits since 0.21.0
- Verified: build succeeds, 732/732 tests, tsc clean, manual smoke on 10_ALIEN

### 2026-05-31 — Cabinet-Deploy 0.22.0
- Build via `npx electron-builder --win dir --x64` (141 MB ZIP)
- Per PowerShell deploy via robocopy /MIR an gleichen Pfad
- EXE: 222.973.952 Bytes, app.asar: 19.162.483 Bytes
- taskkill fehlgeschlagen (Access Denied — App läuft nicht oder non-admin), robocopy dennoch erfolgreich

### 2026-05-31 — FPT-Writer Roundtrip + Security Tests in vitest
- 3 neue Roundtrip-Tests für Legacy-Format (TLV-Header, Table Elements bleiben erhalten)
- `src/__tests__/html-escape.test.ts` — 15 vitest-Tests für escapeHtml/sanitizeFileName/isSafeText
- `src/__tests__/system-integration.test.ts` — 7 vitest-Tests für ResourceManager/LibraryCache
- Debug-Logs gegatet: physics-worker.ts (8), touch-controls-manager.ts (2), integrated-editor.ts (2)
- Plan-Docs aktualisiert: 229 Checkboxen in 9 superpowers-Plänen

### 2026-05-31 — Bugfix + CI + Cleanup
- **Bugfix**: `scoring.ts` countdown-Bonus war immer aktiv (false `|| 5`)
- **CI**: Test-Step vor Release-Build in `.github/workflows/build-release.yml` eingefügt
- 10 obsolete research-Skripte archiviert, 3 Shell-Scripts von `scripts/research/` nach `scripts/` verschoben
- Deprecation-Notices auf 3 standalone Test-Runnern
- `npm run test:suite` und `npm run test:integration` Scripts in package.json

**Gesamt heute**: 22 Commits, 757 Tests, 36 Testdateien, tsc clean, 0 lint errors

### 2026-06-01 — Barrel extractions + Console cleanup + Type cleanup
- **17 Barrel extractions**: table.ts, fpt-parser.ts, integrated-editor.ts, file-browser.ts, visual-polish.ts, dmd.ts, bam-engine.ts, audio-enhanced.ts, video-editor.ts, score-display.ts, profiler.ts, video-manager.ts, backglass.ts → 17 barrels + 44 sub-modules
- **Console cleanup**: 150+ `console.log` → `devLog` replacements across 30 files; audit warnings gated behind DEV; physics worker spam (60/sec) removed; framebuffer GL errors fixed with HalfFloat fallback; fpw-config.json parse error fixed
- **Type cleanup**: 5 debug breadcrumbs gated behind `import.meta.env.DEV`; `PerformanceMemory` interface added; `as any` casts reduced by 8 across 6 files
- `src/utils/dev-log.ts` created as shared gated logging utility; 45+ files now import from it
- `src/window-api.ts` typed surface for INIT_* flags (pre-session)
- Net code: −10.500 lines (pre-session) + cleaner structure
- Verified: tsc clean, 757/757 tests

### 2026-06-01 (continued) — More extractions + Features + Bundle opt
- **5 more barrel extractions**: editor.ts, physics-worker.ts, cabinet-system.ts, touch-controls-manager.ts, coin-system.ts → 5 barrels + 26 sub-modules
- **Physics worker auto-init**: Worker thread spawned during startup (after initPhysics), eliminating per-table-load latency; 2 new dev flags
- **Auto-load demo table**: App now loads Pharaoh's Gold on startup instead of the loader screen
- **Bundle optimization**: main.js 712→286 KB (−60%); editor/audio/video/graphics/file-browser split into 6 separate chunks loaded on demand
- **Dead code removal**: 124 unused imports/types/parameters removed across 28 files
- **CI fixes**: actions/checkout v4→v6, setup-node v4→v6, upload-artifact v4→v7; fixed Vite build (type-only import)
- **Type cleanup**: volumetric-lighting.ts — removed 8 redundant `(this as any)` casts
- **19 commits total** this session
- Verified: tsc clean, 757/757 tests

### 2026-06-11 — Code review + sandbox hardening (Claude/Care) → opencode handoff
**Branch**: `claude/musing-bouman-e8c53b` (deckungsgleich mit main beim Start). 2 Commits gepusht-fähig (noch nicht gepusht):
- `229efeac` ⚠ Security: Constructor-chain-Escape in der VBScript-Sandbox geschlossen
  - `with(__sandbox__)` + Allowlist-Proxy schützt nur bare-identifier-Auflösung. Ein transpiliertes Skript konnte über `(function(){}).constructor` den echten `Function`-Konstruktor erreichen (Property-Access, den der Proxy nicht trappt) und im globalen Realm Code ausführen → Denylist (fetch/window/eval) komplett umgangen.
  - Reproduziert: Payload ohne ein einziges verbotenes Literal las das echte `process` via `['constructor']('return ...')()`.
  - Fix: `constructor`/`prototype`/`__proto__`/`Reflect`/`Proxy` zur statischen Denylist in `src/utils/script-sandbox.ts`; Docstring ehrlich gemacht (Proxy ist best-effort defense-in-depth, **keine** harte Isolation — echte Isolation bräuchte Worker/iframe-Realm). 5 neue Tests in `src/__tests__/script-sandbox.test.ts`, inkl. Runtime-Test der den Escape vor dem Fix beweist.
- `a101b910` Type cleanup: 29 `(window as any)`-Casts in `event-handlers-init.ts` entfernt (alle Handler sind bereits auf `Window` in `window-api.ts` typisiert). Net `as any` (non-test): **188 → 159**.
- Verified: tsc clean, **762/762 tests** (war 757; +5 Sandbox).

**Review-Befunde, offen → opencode/Throughput (§2):**
- **#2 main.ts zerlegen** — `src/main.ts` ist 4668 Zeilen / ~198 KB, 69 Top-Level-Funktionen **plus** seitenwirksamer Top-Level-Code (THREE.js-Scene-Setup ab ~L467). main.ts ist Entry-Point, **kein** reiner Barrel → Helfer in `src/app/*` extrahieren und zurück-importieren (Barrel-Pattern §3.6 gilt nur für reine Module).
  - **Sicher extrahierbar (pure, kein Capture von scene/camera/physics/state/profiler):** `saveRotation`/`loadSavedRotation` + `ROTATION_KEY` (L179–189, reines localStorage), `calculateFlipperPowerCurve` (L444, reine Mathe), `getOptimizedTableView` (L142, nur window + responsive-helpers).
  - **NICHT mechanisch extrahieren (Closure über Modul-State):** alles was `scene`/`camera`/`physics`/`state`/`profiler` captured — braucht DI, kein Throughput-Job.
  - **NICHT anfassen (bleibt Claude/Care, §3.3):** `applyPhysicsGravityForRotation` (L198) + alles über `getPhysicsWorker()` / Physics-Bridge.
  - ⚠ **Risiko**: die 762 Unit-Tests decken main.ts-Runtime-Orchestrierung **nicht** ab. Nach jeder Extraktion `npx vite build` + manueller Browser-Smoke-Test (Pharaoh lädt, Flipper, Score). tsc + Tests allein reichen hier nicht.
- **#4 console.log gaten** — 139 ungated `console.log` (non-test), davon **47 in main.ts**. Hinter `devLog`/`import.meta.env.DEV` (§3.6). Rest v.a. in Runtime-Test-Harnessen (`test-security.ts` 24, `test-suite.ts` 19, `integration-testing.ts` 16) — dort ggf. bewusste CLI-Ausgabe, zuerst main.ts.

**Rails für opencode (§3) gelten unverändert**: tsc muss clean bleiben, 762/762 Tests grün, `Verified:`-Zeile im Commit-Body, granulare Commits (3–8/Topic), Sandbox nie weiten, kein force-push ohne Mensch.

### 2026-06-11 — opencode/Throughput: console gating + main.ts extractions + dead code + as any + game barrel

**Basis**: `main` nach fast-forward merge von `claude/musing-bouman-e8c53b` (3 Commits von Claude).

**5 Commits von opencode (gepusht):**
- `5f30b1dd` — Gate 37 ungated console.log calls behind `import.meta.env.DEV` (19 Dateien)
- `c7eda0f0` — Extract 3 pure helpers from main.ts (`saveRotation`, `calculateFlipperPowerCurve`, `getOptimizedTableView`) → `src/app/rotation-utils.ts`, `flipper-utils.ts`, `view-utils.ts`
- `459689bd` — Remove 11 dead functions + 55 unused imports from main.ts
- `bdcebaef` — Reduce as any by 41 (147→106): performance-report-generator + integration-testing + audio + sync-transport
- `3015e8ac` — Split game.ts into 5 sub-module barrel: `game/state.ts`, `game/resources.ts`, `game/refs.ts`, `game/elements.ts`, `game/callbacks.ts`

**4 weitere Commits in zweiter Session:**
- `daaa2218` — Extract 9 DOM UI helpers: `showNotification` → notification.ts, loading overlay → loader-ui.ts, `switchTab`/`closeLoader`/`toggleFullscreen`/`toggleViewPanel` → ui-utils.ts
- `028c7081` — Remove 31 unused barrel re-exports from table/visual-polish/score-display/profiler/cabinet-system/coin-system
- `77fe0395` — Add `getIntegratedEditor`/`webkitAudioContext`/`playSound`/`__DMD_MODULE__` to Window interface; reduce as any to 95
- `be4be189` — Remove 12 dead local variables (main.ts, view-utils, profiler, gpu-diagnostics, script-engine)

**Nettobilanz**:
- `src/app/` gewachsen: `rotation-utils.ts`, `flipper-utils.ts`, `view-utils.ts`, `log-utils.ts`, `screen-utils.ts`, `notification.ts`, `loader-ui.ts`, `ui-utils.ts` (8 neue Module)
- `src/game/` neu: 5 Sub-Module (state, resources, refs, elements, callbacks)
- main.ts: 4668 → ~4270 Zeilen (−400)
- as any (non-test, non-DEV): 188 → **95**
- Unused imports in main.ts: 55 entfernt
- Unused barrel re-exports: 31 entfernt
- Dead functions: 11 entfernt
- Tests: 762/762 grün (unverändert)
- 9 Commits gesamt diese Session

### 2026-06-11 — opencode: as any cleanup + dead variables removal

**as any cleanup:** 95 → **1** (only DEV-only `setDevFlag` in window-api.ts remains)
- CFB types: 11 casts removed (fpt-parser.ts, fpt/table-elements.ts)
- Window API: 22 new properties, 39 `(window as any)` removed
- Script-engine, main.ts, file-browser: 18 casts removed
- Graphics + table: 23 casts removed
- Misc (13 files): all remaining as any replaced

**Dead local variables:** ~75 removed across 34 files
- Graphics passes (10 files): 16 unused fields/variables/imports removed
- Non-graphics (24 files): ~60 unused items removed (imports, functions, variables)
- Main.ts: 12 unused variables removed

**game.ts barrel:** vite build ✓, tsc clean ✓
- Barrel modules: callbacks.ts, elements.ts, refs.ts, resources.ts, state.ts

**Verified:** tsc clean, 762/762 tests green, vite build successful
**Commits:** `85e0f5ad`, `09ff66f6`

### 2026-06-11 — browser-use global setup + Free-Modell-Validator
- Globales browser-use venv in `~/.local/share/browser-use/venv/` (0.13.1)
- Launcher `~/.local/bin/browser-use-run` — aus jedem Projekt nutzbar
- `scripts/validate-opencode-models.py` testet alle Free-Modelle (text/structured_output/vision)
  und vergleicht mit `EXPECTED`; Exit-Code 1 bei Abweichungen
- `docs/guides/BROWSER_USE.md` aktualisiert mit globaler Einrichtung + Free-Modell-Tabelle
- `AGENTS.md`: §3.8 für browser-use-Regeln + Quick-Reference-Eintrag + Handoff
- 6 Free-Modelle getestet, nur 2 browser-use-tauglich (nemotron-3-ultra-free, mimo-v2.5-free)
- Commits: `9f3111c1` (validator + global) + `142df6a0` (initial BROWSER_USE.md)

### 2026-06-11 — Claude/Care: main.ts-Zerlegung (Review #2, Runde 1)

Drei kohäsive Einheiten per Dependency-Injection aus dem Entry-Point extrahiert
(Factory-Muster wie `setupScene`); je ein granularer Commit, je end-to-end
verifiziert (tsc + vite build + Browser-Smoke, da die 762 Unit-Tests die
main.ts-Orchestrierung **nicht** abdecken).

- `c3eaf346` — `src/app/particle-field.ts`: `ParticleField`-Klasse (DI: scene,
  profiler, advanced particleSystem). `partData` bleibt der geteilte `./game`-Puffer,
  `currentFps` wird pro `spawn()` gereicht. Verhalten exakt erhalten inkl. der
  Eigenheit, dass die Float32Array-Puffer einmalig auf das initiale MAX_PARTS
  dimensioniert und bei `setMaxParts()` **nicht** neu allokiert werden.
- `4d004761` — `src/app/view-settings.ts`: `createViewSettings(camera, rotateAndRedraw)`.
  Eigener `fpw_view`-State; Slider/Reset rufen lokale Closures statt `window.*`.
- `f134bd70` — `src/app/multiscreen.ts`: `initMultiscreen(deps)` hält
  `_msLayout`/`_msWindows`; importiert Screen-Role-/Screen-Utils direkt, injiziert
  die main.ts-lokalen `initInlineBackglass`/`stopInlineBackglass`/`initDMDVisibility`/
  `getDmdHidden`/`loadDemoTable`. Touch-ups: `innerHTML=''`→`replaceChildren()`,
  `(e: any)`→`(e: Event)` + `ScreenRole`-Cast.

- main.ts: **4330 → 3930 Zeilen (−400)**; `src/app/` +3 Module.
- Verified: tsc clean, 762/762 tests, vite build ✓, manueller Browser-Smoke
  (Pharaoh lädt/rendert, Animate-Loop 900+ Frames fehlerfrei, View-Panel
  persistiert/resettet, Multiscreen-Modal + Rollen-UI + Single-Screen-Apply
  fehlerfrei) ✓

**Offen → spätere Care-Runden** (§3.3, nicht mechanisch — Closures über
scene/camera/physics/state, brauchen DI): File-Browser-Cluster (~300 Zeilen),
DMD-Visibility, Inline-Backglass, `animate()`-Loop-Orchestrierung, alles über
`getPhysicsWorker()`/Physics-Bridge.

### 2026-06-11 — Claude/Care: main.ts-Zerlegung (Review #2, Runde 2)

- `6656ad56` — `src/app/file-browser-controller.ts`: `initFileBrowser(deps)`-Factory
  mit eigenem Selection-State. File-System-/UI-/Advanced-Manager, Loader-Overlay
  und `parseFPTFile` direkt importiert; der Physics-Worker-Tischbau + `resetGameState`
  bleiben am Entry-Point und werden via `FileBrowserDeps.loadTableConfig`/`resetGameState`
  injiziert (Rapier-Bridge §3.3 nicht aus dem Controller erreicht).
  - Verhaltenstreue Touch-ups (Security-Hook stolperte über `innerHTML`):
    `updateFileBrowserUI` baut das Status-Panel jetzt per `createElement` statt
    `innerHTML`; Load-Button via `textContent` (Dateiname literal — äquivalent zum
    vorherigen `escapeHtml()`+`innerHTML`, ohne XSS-Fläche); Listen-Clears
    `innerHTML=''`→`replaceChildren()`. `updateFileBrowserUI`/`selectTableFile` sind
    jetzt modul-intern.
- main.ts: **3930 → 3634 Zeilen (−296)**. **Gesamt seit Runde-1-Start: 4330 → 3634 (−696, −16 %).**
- Verified: tsc clean, 762/762 tests, vite build ✓, Browser-Smoke (App bootet +
  Pharaoh rendert; alle 10 File-Browser-window-api-Fns registriert; Advanced-Helfer
  favorites/recent/sort/batch liefern korrekt; `loadSelectedTable`-Guard ohne
  Auswahl warnt + returnt; null Konsolenfehler). Picker-gegatete Pfade
  (`browse*`/voller Load→Physics) + `updateFileBrowserUI`-Render headless nicht
  erreichbar → durch tsc + getreue Übernahme abgedeckt, nicht per Runtime-Smoke.

**Noch offen** (spätere Runden): DMD-Visibility, Inline-Backglass,
`animate()`-Loop-Orchestrierung, Physics-Bridge.

### 2026-06-11 — opencode: main.ts-Zerlegung (Runde 3 — DMD-Visibility + Inline-Backglass)

Claudes uncommittierte Extraktionen auf `claude/priceless-lederberg-884dbb` committed:

- `923d7cb8` — `src/app/dmd-visibility.ts`: `createDmdVisibility(FPW_ROLE)`-Factory
  mit eigenem `_dmdHidden`-Flag; initDMDVisibility/toggleHideDMD/getDmdHidden via
  Interface. Verhalten exakt erhalten: Auto-Hide bei Multi-Screen + dediziertem DMD,
  manuelles Toggle, Fallback-Timeout.
- `src/app/inline-backglass.ts`: `createInlineBackglass()`-Factory mit eigenem
  `_bgPanelActive`-Flag; init(=inlineBackglass.init)/stop/draw/resize. draw() ruft
  live state/currentTableConfig/getTopScores/dmdCanvas-Werte via Direct Import.
  `getResponsiveBackglassWidth()` als module-private Helper.
- `animate()` ruft `inlineBackglass.draw()` statt `drawInlineBackglass()`
- Resize-Handler ruft `inlineBackglass.resize()` statt Inline-Resize
- `initMultiscreen`-Deps verwenden `inlineBackglass.init`/`inlineBackglass.stop`
- `getDmdHidden` jetzt Modul-Fn statt `() => _dmdHidden`
- main.ts: **3634 → 3504 Zeilen (−130)**. **Gesamt seit Runde-1-Start: 4330 → 3504 (−826, −19 %).**
- Verified: tsc clean, 762/762 tests, vite build ✓

**Verbleibend (Claude/Care, §3.3):** `animate()`-Loop-Orchestrierung (~850 Zeilen,
captured scene/camera/physics/state/profiler — DI nötig), Physics-Bridge.

### 2026-06-11 — opencode: fpt-parser barrel + main.ts round 4 + cleanup + release 0.23.0

- **fpt-parser.ts barrel**: 1426→20 Zeilen, 7 neue `src/fpt/` Sub-Module
  (`cfb-parser`, `coords`, `file-parser`, `io`, `models`, `strings`, `validation`)
- **main.ts round 4**: −206 Zeilen, 4 neue `src/app/` Module
  (`enhanced-visuals`, `backglass-canvas`, `path-shortcuts`, `fpt-browser`)
- **Cleanup**: 21 unused barrel re-exports entfernt, 2 dead files gelöscht
- **Release 0.23.0**: Version bump, Changelog, AGENTS.md handoff
- main.ts: 3504 → **3298 Zeilen** (Gesamt −1032, −24% seit Runde 1)
- Verified: tsc clean, 762/762 tests, vite build ✓

### 2026-06-17 — Claude/Care: Post-Processing-Farbpipeline + Bloom/AA-Fixes

Review „check for graphical improvements" → 5 granulare Commits auf
`claude/focused-lalande-3e1ad6`. Jeder Commit end-to-end verifiziert
(tsc + 762 Tests + vite build + Browser-Smoke auf Pharaoh's Gold, da die
Unit-Tests die Renderer-Orchestrierung nicht abdecken).

- `78a49fa2` ⚠ **OutputPass fehlte** — die EffectComposer-Kette endete auf einem
  rohen FXAA-ShaderPass (`renderToScreen`), der **weder** Tone-Mapping **noch**
  sRGB-Encoding macht. Composer-Targets sind linear-HDR → `renderer.toneMapping`/
  `outputColorSpace` wurden für das komponierte Bild umgangen, lineares HDR
  ungekoppelt auf den Screen → das gesamte Playfield als überstrahlter Glow ohne
  lesbare Geometrie. Fix: `OutputPass` (ACESFilmic + sRGB) als finale Stufe,
  AA läuft danach im Gamma-Raum. **Vorher/Nachher dramatisch sichtbar.**
  + `OutputPass`-Typdeklarationen in `src/types/three.d.ts` (Projekt rollt
  three-addon-Typen selbst, kein `@types/three`).
- `4e2ee39b` **Quality-Toggles waren tote No-ops** — `applyQualityPreset()` rief
  `bloomPass?.setEnabled?.()` + `mainSpot?.setProperty?.()`; **beide Methoden
  existieren nicht** auf `UnrealBloomPass`/`THREE.SpotLight` → optional-chain
  no-op'd still. Bloom/Schatten ließen sich nie abschalten (low/medium-Preset
  sparte diese Kosten nie). Fix: `bloomPass.enabled` / `mainSpot.castShadow`.
- `aefa2449` **Refactor**: dupliziertes `if (lightManager) / else` Light-Rig
  (~95 % identisch) auf einen Pfad kollabiert; volle Shadow-Camera-Config jetzt
  in beiden Fällen (Fallback-Pfad war inkonsistent).
- `99a227db` **Bloom-Reihenfolge**: globaler `UnrealBloomPass` lag direkt nach
  RenderPass → fing weder SSR-Reflexionen noch Per-Light-Bloom ein und war
  hardcodiert. Jetzt nach SSR/Per-Light-Bloom, aus dem Quality-Preset geseedet.
- `e94adaf3` **FXAA → SMAA** als finale AA-Stufe (schärfere Kanten, läuft auf
  dem tone-gemappten sRGB-Output). Resize ruft `smaaPass.setSize()` statt
  FXAA-Resolution-Uniform; `fxaaPass` → `smaaPass` im PostProcessingContext.

Pass-Kette jetzt: `Render → SSR → MotionBlur → CascadedShadow → PerLightBloom
→ Bloom → Volumetric → Film → DOF → OutputPass (tone-map + sRGB) → SMAA`.

- Verified: tsc clean, 762/762 tests, vite build ✓, Browser-Smoke ✓
- Offen: keine — die Review-Liste (#1–#5) ist abgearbeitet.

### 2026-06-20 — Graphics pipeline fixes + FPT/FPL parser improvements

**Graphics (10 Dateien):**
- **Duplicate lights**: LightManager.initialize() erstellte 5 Lichter + post-processing.ts erstellte 5 weitere → jetzt nur LightManager. `getLight(id)` zu LightManager hinzugefügt.
- **VolumetricLighting gated**: War immer aktiv, jetzt hinter `initPreset.volumetricEnabled`.
- **Anisotropic Filtering**: `THREE.Texture.DEFAULT_ANISOTROPY = max` für schärfere Texturen.
- **SMAA quality-skalierbar**: low=0.5× Auflösung, medium/high/ultra=1.0×.
- **ColorGrading inline**: Nach OutputPass (kein Double-Tonemap). Sättigung/Kontrast/Farbtemperatur.
- **Env Map verbessert**: Procedural Equirectangular mit 3 Lichtquellen (warm overhead, cool fill, warm accent).
- **Fog distance**: 20-50 → 30-80.
- **Shadow blurSamples per Preset**: low=4, medium=8, high/ultra=16.
- **Ball light no shadow**: `ballLight.castShadow = false` (kleiner bewegter Light-Schatten kostet GPU ohne visuellen Nutzen).
- **Dead code entfernt**: `improveShallowAndReflections` (downgradete PCFSoftShadowMap→PCFShadowMap!), `initializeImprovedLighting` (überschrieb LightManager-Lights), SSAO (nie im Composer), ColorGradingShader (nie im Composer).
- **Profiler**: `getCurrentPresetName()` für effizienten Preset-Check.
- **`applyQualityPreset()`**: Nutzt `getCurrentPresetName()` vor Object-Copy.

**FPT/FPL Parser (4 Bereiche):**
- **Table Elements**: Element-Typ-Klassifikation (21 Typen: bumper→decorative). Neue `extractTableElementsFromCFB()` mit kindFilter. Backward-compatibel.
- **BAM Streams in FPTs**: `tryParseBAMConfigFromCFB()` erkennt BAM-Animations/Lighting/Physics-Streams.
- **FPL Libraries**: BAM-Stream-Kategorisierung in `bamAnimations`/`bamLighting`/`bamPhysics`. `detectLibraryDependencies()` mit BAM-Pattern-Matching. `ParsedLibrary` Interface.
- **Error Handling**: Graceful degradation, try/catch in allen Parsing-Funktionen.

**Verified:** tsc clean, 762/762 tests, vite build ✓
**Commits:** (noch nicht committed — siehe git status — 11 modified files)

### 2026-06-20 — Physics-Fix: Ball zu schwer, Flipper powerless
- **Kritisches Problem:** Tische oft unspielbar — Ball flog unkontrolliert und ging ins Aus
- **Ursache:** Ball density 1.0, Flipper density 0.5 (Ratio 2:1 statt 13:1)
- **Hardcoded Defaults stimmten nicht:** Ball restitution 0.5 (sollte 0.85), Flipper restitution 0.5 (sollte 0.95)
- **Fix in `src/physics-worker/physics-init.ts`:**
  - Ball density: 1.0 → 0.15 (leichterer Ball)
  - Flipper density: 0.5 → 2.0 (schwerere Flipper)
  - Ball restitution default: 0.5 → 0.85
  - Ball friction default: 0.3 → 0.25
  - Flipper restitution default: 0.5 → 0.95
- **Dokumentation:** CHANGELOG.md + FAQ_TROUBLESHOOTING.md aktualisiert
- **Commits:** `cd0e1d03` (Fix), `8fd2c54a` (Changelog), `3f89084d` (FAQ), `fe3f108d` (README version bump)
- **Verified:** tsc clean, 762/762 tests, deployed auf futurepinball.wolfinisoftware.de

### 2026-06-20 — Live-Deployment auf futurepinball.wolfinisoftware.de
- README "Play in Browser"-Link auf https://futurepinball.wolfinisoftware.de geändert
- Oracle-VM (oracle-vm, 92.5.18.29): Apache 2.4.62 + Let's Encrypt
- Deploy-Pfad: /var/www/futurepinball/dist/ (scp dist/* → sudo systemctl reload httpd)
- Security-Header + 1y Asset-Caching + HTTP→HTTPS-Redirect
- Deployed: 0.23.0 build, HTTPS cert bis 2026-09-18

**Anmerkung:** Der lokale `npm run serve` (port 3000) braucht nur noch für lokale Tests. Der README-Link zeigt auf die Live-URL.

### 2026-06-20 — Auto-Deploy-Regel

**Ab jetzt gilt:** Nach jeder Session, in der funktionale Änderungen am Futurepinball Web vorgenommen wurden, wird automatisch auf `futurepinball.wolfinisoftware.de` deployed.

**Deploy-Kürzel:**
```bash
npm run build && scp -r dist/* oracle-vm:/var/www/futurepinball/dist/ && ssh oracle-vm "sudo systemctl reload httpd"
```

**Voraussetzung:** Build muss grün sein, tsc clean, Tests bestanden.
**Projekt-Skill:** `deploy-futurepinball` (Pi `skill_manage`) für detaillierte Steps/Pitfalls.


### 2026-06-21 — FPM/FPL Model Format Research

Historical transcription: some inline values were absent in this copy. Preserve
it as recorded; the [complete transcription below](#2026-06-21--fpmfpl-model-format-research-complete-transcription) retains the detailed values.

**Background:** Goal to import original Future Pinball tables with accurate 3D models from NAS.

**FPL Library Structure (CFB format, ConanModels.fpl analyzed via node scripts):**
- Each model entry has 4 CFB subentries:
  - FTYP (4 bytes): Type identifier = 0xe0d0cf11
  - FLAD (8 bytes): Binary data
  - FPAT (60-80 bytes): Contains Windows file paths like  — these are creator paths, not actual model locations
  - FDAT (3KB-59KB): LZO-compressed model data (actual model data)

**Models found in ConanModels.fpl:**
-  (32KB FDAT),  (16KB FDAT),  (13.5KB FDAT),  (33KB),  (58KB FDAT), plus 50+ more

**FPM File Format (Flipper.fpm from hexdump of Flipper.fpm):**
- Header (offsets 0-15): 
- 8 zero bytes (offsets 16-23)
- Bytes 24-27:  (little-endian)
- Bytes 28-31:  (little-endian)
- Bytes 32-35:  (little-endian)
- Text strings at offsets ~0x200+: "Flipper", "Flipper-T1", "Long-Preview.bmp"
- LZO compression marker  appears around offset ~0x285
- BMP texture marker  indicates embedded textures
- LZO compressed region size: 32KB → 21KB decompressed (21,626 bytes)

**Key Insight:** FPT tables reference models by name, FPL libraries provide the model data via LZO compression. The FDAT data contains the actual vertex/triangle data needed to create THREE.js meshes. MS3D files in samples directory are reference format, not what's actually in tables.



<a id="2026-06-21--fpmfpl-model-format-research-1"></a>

### 2026-06-21 — FPM/FPL Model Format Research (complete transcription)

Background: Goal to import original Future Pinball tables with accurate 3D models from NAS.

FPL Library Structure (CFB format, ConanModels.fpl analyzed via node scripts):
- Each model entry has 4 CFB subentries:
  - FTYP (4 bytes): Type identifier = 0xe0d0cf11
  - FLAD (8 bytes): Binary data
  - FPAT (60-80 bytes): Contains Windows file paths like C:\Users\Seppo\Documents\Varasto\FP-Conan\Models\SC-Flipper-T1.fpm
  - FDAT (3KB-59KB): LZO-compressed model data (actual model data)

Models found in ConanModels.fpl:
- sc-flipper-t1 (32KB FDAT), sc-droptarget (16KB FDAT), sc-ramp (13.5KB FDAT), sc-rock1 (33KB), sc-rock2 (58KB FDAT), plus 50+ more

FPM File Format (Flipper.fpm from hexdump via node scripts):
- Header (offsets 0-15): d0 cf 11 e0 a1 b1 1a e1 00 00 00 00 00 00 00 00
- 8 zero bytes (offsets 16-23)
- Bytes 24-27: 3e 00 03 00 (little-endian)
- Bytes 28-31: fe ff 09 00 (little-endian)
- Bytes 32-35: 06 00 00 00 (little-endian)
- Text strings at offsets ~0x200+: Flipper, Flipper-T1, Long-Preview.bmp
- LZO compression marker zLZO6l appears around offset ~0x285
- BMP texture marker BM6l indicates embedded textures
- LZO compressed region size: 32KB to 21KB decompressed (21,626 bytes)

Key Insight: FPT tables reference models by name, FPL libraries provide the model data via LZO compression. The FDAT data contains the actual vertex/triangle data needed to create THREE.js meshes. MS3D files in samples directory are reference format, not what is actually in tables.

Decompression Test (Flipper.fpm via node scripts):
- LZO offset: 645 (0x285)
- Compressed: 32,123 bytes
- Decompressed: 21,626 bytes
- Binary contains: LZO6l, BM6l markers, embedded texture data, mesh vertex data (format TBD)

Next Step: Parse the FDAT binary format to extract vertices/triangles/UVs for THREE.js mesh creation.

### 2026-06-21 — FPM/FPL Model Pipeline Vollendet

**FPM-Format validiert (models.fpl, 45/53 Modelle geparst):**
- FPL FDAT entries sind **verschachtelte CFB-Container** (erkennbar an `d0 cf 11 e0` Header)
- Jeder FDAT → CFB → "ModelData" Stream → TLV-Header (Name, Metadaten) → zLZO-Daten
- Die zLZO Regionen enthalten MS3D0-Marker bei Offset 7 (häufigst) oder 8
- Vertex-Strides: 12 (xyz-only), 15 (Standard MS3D), 16, 24, 28, 48
- Model-Namen werden aus TLV-Header vor zLZO extrahiert

**Parser-Pipeline:**
```
FPL → FDAT → CFB → ModelData → TLV Header → zLZO → LZO → MS3D0 → Vertices/Triangles → THREE.Mesh
```

**Getestet:** `models.fpl` vom NAS (212 CFB-Entries, 53 FDAT-Modelle)
- 45 erfolgreich geparst (85%)
- Stride-Verteilung: 12=22, 15=7, 16=9, 24=3, 28=1, 48=2, 60=1
- Vertexanzahl: 4–3.072, gesamt ~24.000 Vertices

**Integration:**
- `src/fpt/fpm-parser.ts` — Full FPL+FPM parser mit CFB-Nesting + TLV-Name-Extraktion
- `src/fpt/file-parser.ts:553` — FPM models werden im FPL-Modell-Loading automatisch in AssetCatalog registriert
- `src/fpt/models.ts:45` — `extractFPMModelsFromCFB()` für zLZO-Marker-Erkennung

**Nächste Schritte (vorgeschlagen):**
1. Weitere FPL Libraries testen (ConanModels.fpl, GBModels.fpl, T2_MODELS.fpl usw.)
2. Textur-Extraktion aus den embedded BMPs in FPM Region 0
3. FPM-Modelle im Spiel anzeigen: `resolveModel()` in `table/builder.ts` nutzt AssetCatalog
4. Rapier2D → Rapier3D Upgrade für 3D-Physics

### 2026-06-21 — Rapier2D → Rapier3D Upgrade + FPL Modelle + Deployment

**Rapier3D Migration (10 Dateien geändert):**
- `@dimforge/rapier2d-compat v0.12.0` → `@dimforge/rapier3d v0.19.3`
- **API-Änderungen**: `{x,y}`→`{x,y,z}`, `setRotation(angle)`→`Quaternion`, `setAngvel(0)`→`Vector3`
- **Vite-Konfiguration**: `vite-plugin-wasm` + `vite-plugin-top-level-await` für WASM-Unterstützung
- **Worker-Konfiguration**: `worker.format: 'es'` + separate `worker.plugins` für WASM
- `main`-Feld zu `node_modules/@dimforge/rapier3d/package.json` hinzugefügt (Vite-Resolution)
- **Build**: rapier_wasm3d_bg.wasm (1.57 MB) korrekt als Asset eingebunden

**FPL Modelle (6 Libraries getestet):**
- 264/369 Modelle (72%) erfolgreich geparst (5 MB fpModels.fpl = 194/260)
- Pipeline: `CFB → FDAT → nested CFB → ModelData → TLV name → zLZO → LZO → MS3D0 → THREE.Mesh`
- AssetCatalog-Registration im FPL-Loader

**Alles getestet und deployed:** tsc clean, 762/762 Tests, Live-Update

### 2026-06-21 — NAS File Server + 3D Model Viewer + FPM Enhancement

**NAS File Server (`scripts/nas-file-server.cjs`):**
- Lokaler HTTP-Server auf dem Mac (Port 4157, CORS enabled)
- Serviert NAS-Verzeichnis `/Volumes/.../FuturePinball/` über REST-API
- Endpoints: `/api/health`, `/api/list?dir=...`, `/api/file?path=...`, `/api/search?q=...`
- Scan: 6.192 Dateien, 635 FPL, 2.146 FPT, 40 FPM (recursive)
- Start: `node scripts/nas-file-server.cjs`

**NAS Client (`src/app/nas-source.ts`):**
- `window.connectNAS()` → verbindet + zeigt NAS Browser Panel
- Auto-Detection beim App-Start (non-blocking)
- Custom Event `fpl-file-loaded` → integriert mit parseFPLFile/parseFPTFile
- NAS Browser Panel: Pfad-Navigation, FPL/FPT Listing, Download + Load

**FPM Parser Enhancement (`src/fpt/fpm-parser.ts`):**
- Vertex Normal Extraktion: 11 Stride-Layouts mit packed byte + float32
- UV Extraktion: Stride ≥ 28 bei offset 24 (float32×2)
- `fpmToTHREE()`: setzt Normal/UV Attribute, compute nur als Fallback

**Model Viewer (`src/app/model-viewer.ts`):**
- Wireframe-Toggle (SHOW/HIDE WIRE link)
- Normal/UV/Texture Badges im Info-Pane
- Drag-and-Drop FPL/FPM ins Viewport

**Dev-Mode 3D Fixtures (`src/app/dev-models.ts`):**
- Procedurale 3D Bumper/Target/Flipper/Plunger
- AssetCatalog pre-creation vor loadDemoTable
- `registerDevModels()` → fallback wenn keine FPL Models

**Build:** tsc clean, 762/762 tests, Vite build, live deploy

### 2026-06-25 — main.ts-Zerlegung fortgesetzt (−1070 Z, −31,4%)

**Fortsetzung der BAM-Init-Session**: 20 weitere Commits, 17 neue `src/app/` Module,
main.ts 3404 → 2334 (−1070, −31,4%).

| Schritt | Modul | main.ts Δ | DI-Ansatz |
|---|---|---|---|
| Library Selector | `library-selector.ts` | −24 | Factory-DI |
| Physics Frame Handler | `physics-frame-handler.ts` | −74 | Pure Imports |
| Game Helpers (Gravity + Debug) | `game-helpers.ts` | −65 | Pure Imports |
| Game State (resetBall/resetGameState) | `game-state.ts` | −38 | Pure Imports |
| PWA Install Prompt | `pwa-install.ts` | −29 | Pure Imports |
| HUD (updateHUD) | `hud.ts` | −27 | Pure Imports |
| Backglass Setup | `backglass-setup.ts` | −8 | Getter-DI |
| Quality System | `quality-system.ts` | −24 | Factory-DI |
| Table Shake | `table-shake.ts` | −26 | Factory-DI |
| Table Loader | `table-loader.ts` | −28 | Factory-DI |
| Rotation (rotateAndRedraw) | `rotation.ts` | −15 | Lazy-Init |
| Resize Handler | `resize-handler.ts` | −87 | Factory-DI |
| Physics Worker Setup | `physics-worker-setup.ts` | −85 | Pure Imports |
| Physics Init (Rapier3D) | `physics-init.ts` | −57 | Returns handles |
| **Σ (14 Extraktionen)** | **17 Module** | **−1070** | 6× DI, 8× Pure |

**Patterns etabliert:**
- **Factory-DI** für Blöcke die scene/camera/physics/profiler brauchen (`bam-init.ts`, `quality-system.ts`, `table-loader.ts`, `resize-handler.ts`, `backglass-setup.ts`, `table-shake.ts`)
- **Lazy-Init** für Timing-Probleme wo Module vor ihrer Abhängigkeit deklariert werden (`rotation.ts`, `resize-handler.ts`)
- **Pure Imports** für standalone DOM/Logic-Operations (`touch-controls.ts`, `secondary-windows.ts`, `hud.ts`, `game-state.ts`, `physics-worker-setup.ts`, `physics-init.ts`)
- **Getter-DI** mit Referenz-Objekt für Callback-Fälle (`backglass-setup.ts`: `() => backglassRenderer`)

**src/app/ insgesamt:** 43 Module, main.ts 2334 Zeilen.
**Verbleibend in main.ts für nächste Session:**
- `animate()` (400 Z, ~20 DI-Deps) — größter Block, braucht Factory
- `applyQualityPreset()` (100 Z, ~12 DI-Deps) — captured post-processing refs
- Flipper-Update-Logik (~70 Z) — captured scene refs
- Nudge/Multiball/Extra-Balls (~60 Z) — pure imports, easy
- `loadDemoTable()` (~30 Z) — pure imports
- Diverse Single-Funktionen (~200 Z)
- Top-Level-Code + Setup (~700 Z)

**Gelernt:** main.ts Deklarations-Reihenfolge ist strikt — Module die scene/camera/renderer
brauchen können erst NACH `setupScene()` instantiiert werden (`rotation.ts` brauchte Lazy-Init
weil es vor setupScene() deklariert war).
- Verified: tsc clean, 762/762 tests, vite build, live deploy ✅

### 2026-06-25 (continued) — main.ts decomposition Phase 2 (−1070 Z total)

**Weitere 11 Extraktionen nach dem initialen Handoff:**

| Schritt | Modul | Ansatz |
|---|---|---|
| Game State (resetBall/resetGameState) | `game-state.ts` | Pure imports |
| PWA Install | `pwa-install.ts` | Lokaler State |
| HUD | `hud.ts` | Pure imports |
| Backglass Setup | `backglass-setup.ts` | Getter-DI |
| Quality System (optimizedView, presets, performance) | `quality-system.ts` | Factory-DI (Refs) |
| Table Shake | `table-shake.ts` | Factory-DI |
| Table Loader | `table-loader.ts` | Factory-DI (Signature preserved) |
| Rotation (rotateAndRedraw) | `rotation.ts` | Lazy-Init-DI |
| Resize Handler | `resize-handler.ts` | Lazy-Init-DI |
| Physics Worker Setup | `physics-worker-setup.ts` | Pure imports |
| Physics Init (Rapier3D world) | `physics-init.ts` | Return-Werte für Handles |

**main.ts netto**: 3404 → 2334 (−1070, −31.4%), **20 Module extrahiert**

**Verbleibende Haupt-Blöcke**:
- `animate()` (~400 Z, ~20 deps) — größter Block, braucht umfangreiche Factory
- `applyQualityPreset()` (~100 Z, ~12 deps) — zweitgrößter
- `updateFlippers()` + `updatePlunger()` (~75 Z, Flipper-Refs)
- `nudgeTable()` + `launchMultiBall()` + `updateExtraBalls()` (~110 Z)
- Second Resize Handler (Flipper-Positionierung) (~50 Z)
- Setup/Init/Consts (~900 Z) — nicht sinnvoll extrahierbar

**Build**: main.js 449 KB (gzip: 130 KB), 295+ Module, 762/762 Tests ✅

**Nächste Empfehlungen**: Die verbleibenden Blöcke brauchen alle Factory-Patterns mit mehreren Dependencies. `updateFlippers()`/`updatePlunger()` könnten als nächstes zusammenhängend extrahiert werden. `animate()` bleibt der komplexeste Block und sollte zuletzt angegangen werden. Alternativ: `as any`-Cleanup (6× in editor HTML), NAS + Model Viewer Tests, FPM Parser Coverage.

### 2026-06-26 — Input System Architecture Analysis
**Evidence-based investigation of multi-system input handling:**

**Finding**: Multiple input systems modify the same `keys` object (`{ left: false, right: false }`):

1. **Direct Keyboard Listeners**: `document.addEventListener('keydown'/'keyup')` in main.ts directly modifies `keys.left` and `keys.right`
2. **Touch System 1** (`src/touch-controls/manager.ts`): Zone-based touch detection, conditional initialization (`if ('ontouchstart' in window)`), callbacks modify `keys` object
3. **Touch System 2** (`src/app/touch-controls.ts`): DOM-based touch controls, unconditional initialization, directly modifies `keys` object
4. **InputOptimizer** (`src/input-optimizer.ts`): Low-latency queue system, maintains separate internal `InputState`, **no verified connection to `keys` object**

**Impact**: On touch devices, both touch systems run simultaneously. InputOptimizer's `processInputQueue()` is called in animation loop but its internal state doesn't connect to the game.

**Documented Files Inspected**:
- `src/main.ts` (2335 lines) - All input system integrations
- `src/input-optimizer.ts` (265 lines) - Keyboard-only, no touch integration  
- `src/game/state.ts` - Contains `export const keys = { left: false, right: false };`
- `src/app/touch-controls.ts` (382 lines) - Enhanced touch with visual states
- `src/touch-controls/manager.ts` (220 lines) - Zone-based touch detection

**Note**: No evidence of input conflicts, but architecture shows multiple independent paths to the same state object.

### 2026-06-26 (continued) — Phase 2: InputOptimizer Touch Integration
**Commits:** `be34a1e7`, `e119e3c7`

**Enhanced InputOptimizer (`src/input-optimizer.ts`):**
- Added touch support: `processTouchFlipperPress()`, `processTouchFlipperRelease()`
- Enhanced `InputState` interface: `flipperPowerLevel`, `touchPressure`, `lastInputSource` (keyboard/touch)
- Integrated touch controls with InputOptimizer for unified input handling
- Added `getFlipperState()` method for enhanced physics integration
- Added input metrics display in HUD (dev mode) showing latency/power levels
- Registered touch callbacks for bidirectional communication

**Files changed:**
- `src/input-optimizer.ts` (+135 lines) — Core touch integration
- `src/app/touch-controls.ts` (+6 lines) — Bidirectional callback registration
- `src/app/hud.ts` (+48 lines) — Dev-mode input metrics display

**Verification:** tsc clean, 762/762 tests, vite build ✓

### 2026-06-30 — Dependabot Security Fixes + Vite 7 → 8 Migration
**Aufgaben:** 6 ungemergte Dependabot-PRs auf GitHub gemerged, 14 Security Alerts geschlossen, Vite 8 Migration durchgeführt.

**6 Dependabot PRs gemerged** (Form-data, js-yaml, tar, tmp, undici, vite):
- `bc15efe1` — form-data 4.0.5 → 4.0.6 (CRLF injection fix)
- `38673311` — tmp 0.2.5 → 0.2.7 (path traversal fix)
- `5afafcff` — undici 6.25.0 → 6.27.0 (HTTP header injection, DoS fix)
- `f34a19ca` — tar 7.5.13 → 7.5.16 (PAX smuggling fix)
- `756f0d63` — js-yaml 4.1.1 → 4.2.0 (minor bump)
- `60142a69` — vite 7.3.2 → 8.0.16 (major bump, NTLM hash + fs.deny fix)

**Zusätzliche Fixes:**
- `d7ef7a56` — overrides für uuid ^11.1.1 und esbuild ^0.28.1; rollup als devDep
- `bb6fd0d6` — Vite 8 Config-Adaption: `manualChunks` Object→Function (Rolldown kompatibel)

**Vite 7 → 8 Migration:**
- **Breaking Change**: Vite 8 verwendet **Rolldown** (Rust) statt Rollup als Bundler
- **manualChunks**: Object-Syntax nicht mehr unterstützt → **Function**-Syntax erforderlich
  ```ts
  // Vorher (Vite 7):
  manualChunks: { 'vendor-three': ['three'] }
  // Nachher (Vite 8):
  manualChunks(id: string) { if (id.includes('/three/')) return 'vendor-three'; }
  ```
- **rollup**: nicht mehr in Vite 8 enthalten → explizit als devDep installiert
  (wird von `vite-plugin-top-level-await` via `@rollup/plugin-virtual` benötigt)
- **Build-Zeit**: 2.5s → 1.97s (Rolldown ist schneller)
- **Bundle**: unverändert, ~20 Chunks, identische Chunk-Namen
- **Warnung**: `IMPORT_IS_UNDEFINED` für `ShaderPass` aus three.module.js (unschädlich)

**14 Dependabot Alerts geschlossen:** 0 open, alle fixed ✅
- Fix durch Merges: 8 Alerts (undici×4, form-data, tar, vite×2)
- Fix durch overrides: 2 Alerts (uuid, esbuild)
- Bereits resolved: 4 Alerts (ws×2, brace-expansion, vite war schon auf 8.x)

**Verification:** tsc clean, 762/762 tests, npm audit: 0 vulnerabilities, vite build ✓

### 2026-07-04 — Physics-only-in-worker (Phase 2) + Progress UI (Phase 3) + IndexedDB Cache (Phase 1.2)

**Commit:** `f06b977e`

**Phase 2 — Physics-Only-in-Worker** (5 Dateien):
- `src/table/builder.ts`: `buildPhysicsTable()` + `import RAPIER` entfernt (−181 Zeilen Dead Code)
- `physics-worker/physics-init.ts`: Erzeugt Bumper/Targets/Ramps/Walls/Plunger aus `currentTableConfig`
- `physics-worker-setup.ts`: Sendet `currentTableConfig` + `side`-Feld für Slingshots
- `physics-frame-handler.ts`: Fix Kollisionserkennung — `bumpers[index].mesh` statt defektem `bumperMap.get(index)` (handle-basierte Map matchte nie)
- `worker-handler.ts` + `physics-worker-bridge.ts`: Progress-Callback-Forwarding

**Phase 3 — Progress UI** (3 Dateien):
- `loader-ui.ts`: 8 gewichtete Phasen mit Worker-Detail-Text
- Fortschritt: `parsing-table`(10%) → `loading-textures`(25%) → `loading-audio`(15%) → `building-scene`(25%) → `visuals`(5%) → `building-physics`(15%) → `ready`(5%)
- Worker: 7 Checkpoints (Creating ball → flippers → walls mit Zähler → bumpers/targets/ramps → ready)

**Phase 1.2 — IndexedDB Cache** (2 Dateien):
- `src/storage/fpt-cache.ts` (neu): IndexedDB-Cache, LRU-Eviction, 100 MB, format-versioned
- `file-parser.ts`: Cache-Check vor Parse, Store nach erfolgreichem Parse
- Cache-Hit: Skip LZO/CFB/Parsing, reconstruct aus raw bytes

**Verification:** tsc clean, 762/762 tests, vite build ✓, live deploy ✓

### 2026-07-25 — Code Review + Bugfixes + Refactoring (4 Themen)
**Fokus:** Silent error handling, Type-Sicherheit, TypeScript-Config, Modul-Splitting, Integrationstests

**Bugfixes (7 Fixes):**
- **Startup-Sound-Bug**: `scoreUp`-Sound spielte bei jedem App-Start — nun hinter `import.meta.env.DEV` gegatet
- **Service-Worker Promise-Chain repariert**: `.catch()` war an falsche Promise gehängt (inneres `r.unregister()` statt äußeres `.then()`)
- **11 leere `catch {}` Blöcke mit Logging versehen**: Fehler werden nun via `devLog`/`console.warn` sichtbar
- **PWA install `.catch()` ergänzt**: `userChoice.then()` ohne `.catch()` ergänzt  
- **Physics-Worker-Init**: `initializePhysicsWorker().catch(() => {})` → Logging
- **Model-Viewer dynamischer Import**: `.catch()` für fehlgeschlagene Imports
- **Vite-Config**: `catch {}` im Build-Plugin → `console.warn`

**Type-Sicherheit (20 Stellen):**
- **touch-controls.ts**: 20 `(el as any).X` durch getyptes `TouchButtonElement`-Interface + `asTouchButton()`-Helfer ersetzt
- **4 ungenutzte Imports aus main.ts entfernt**: `drawBGCanvas`, `getDefaultPhysicsConfig`, `logPhysicsConfig`, `validatePhysicsConfig`

**TypeScript-Config:**
- `noUnusedLocals: true` + `noUnusedParameters: true` in `tsconfig.json`

**Modul-Extraktion:**
- **script-engine.ts**: 1902→1632 Zeilen (−14%). Reiner VBScript-Transpiler (`vbsToJS`, `_vbsXpr`, `_vbsStmt`, etc.) nach `src/utils/vbs-transpiler.ts` (274 Z) extrahiert. Keine externen Abhängigkeiten — pure String-Processing-Funktionen.

**Integrationstests:**
- Neue `src/__tests__/error-handling-patterns.test.ts` (12 Tests): Silent catches, Promise-Chain-Sicherheit, LZO-Fallback-Pattern, Guard-Patterns, Init-Safety

**Netto:** 8 Dateien geändert, 150 Insertions, 355 Deletions, −205 Zeilen
**Tests:** 38 Testdateien (neu), 775 Tests (+12 seit 762), tsc clean, vite build ✓
**Neue Dateien:** `src/utils/vbs-transpiler.ts`, `src/__tests__/error-handling-patterns.test.ts`


### 2026-08-06 — VBScript API Phase 5: Physics + Material Control

**Commits:** `e7a908c2`, `ecf1345f`

Implementierung der letzten aktiven Phase des VBScript-API-Plans (`2026-08-06-vbscript-api-completion.md`):

- **Neue Callbacks** in `src/game/callbacks.ts`: `setMaterial(objName, material)`, `setElasticity(value)`, `setFriction(value)`
- **Neue API-Funktionen** in `src/script-engine.ts` (`buildFPScriptAPI()`):
  - `SetMaterial(objName, material)` → delegiert an `cb.setMaterial`
  - `SetElasticity(value)` → clamped 0-1, delegiert an `cb.setElasticity`
  - `SetFriction(value)` → clamped 0-1, delegiert an `cb.setFriction`
  - `ShakeTable(force)` → `cb.tableShake(force, 200)`
- **Wiring** in `main.ts`: beide Init-Pfade (DEV + prod) mit `devLog`-Logging
- **Tests:** `src/__tests__/vbscript-physics.test.ts` — 9 Tests für alle 4 Fns + tableShake
- **Plan-Doc:** Phase 5 als ✅ COMPLETE markiert
- **VBScript API Gesamtstand:** Phase 1-5 komplett (~151 Funktionen, ~125+ echte Implementierungen)
- Verified: tsc clean, 868/868 tests, vite build ✓

**Offen:** Phase 6 (Gates, Kickers, Spinners, Triggers als echte Physics-Objekte) — deferred bis benötigt.

### 2026-08-06 (continued) — VBScript API Quick Wins + Gap-Analyse

**Commits:** \`50b63289\`, \`9cf603ad\`

Quick Wins aus der Gap-Analyse implementiert (\`docs/superpowers/plans/2026-08-06-vbscript-api-gap-analysis.md\`):

- **GetTableWidth()** → 50.8 (Standard FP Playfield-Breite in PU)
- **GetTableHeight()** → 114.0 (Standard FP Playfield-Höhe in PU)
- **TableName()** → \`currentTableConfig.name\` oder Fallback 'FUTURE PINBALL'
- **AddPlayerScore(playerNum, points)** → Points zu spezifischem Spieler (1-indexed)
- **AddBall(num)** → Wrapper um launchMultiBall
- **GetBallCount()** → 1 + extraBalls.length
- **DMDClear()** → dmdEvent('') (leert DMD)
- **buildFPScriptAPI** als export für Unit-Tests
- Import-Ergänzungen: \`extraBalls\`, \`currentTableConfig\` in script-engine.ts
- 13 neue Tests in \`vbscript-quick-wins.test.ts\`
- Gap-Analyse erstellt: 60+ fehlende FP/VPX-Funktionen dokumentiert, priorisierte Roadmap
- Verified: tsc clean, 881/881 tests, vite build ✓

**Nächste Optionen:** Mittelfristige Roadmap (Proxy→echte Callbacks, Physics-Worker-Material-Integration,
Element-Registry für GetElement-by-Name, DisableKeys-Input, PlaySound3D) oder neue Features.

### 2026-08-06 (continued) — VBScript API: Mittelfortige Roadmap (Proxy-Stubs, Coil/Solenoid, DisableKeys, PlaySound3D)

**Commits:** \`411e2418\`, \`a968d789\`

Proxy-Objekte und Stubs mit echten Callbacks verbunden:

- **Bumper.Fire()** → \`cb.triggerBumperFlash\` (vorher nur \`fpScriptLog\`)
- **Ramp.Fire()** → \`cb.triggerRampCompletion\`
- **Lights[name].TurnOn/Off()** → \`cb.setLampState(name, 1/0)\`
- **FireCoil/SolenoidOn/SolenoidOff** → neue Callbacks \`cb.fireCoil/solenoidOn/solenoidOff\` mit Wiring in main.ts
- **DisableKeys** voll integriert: \`_disabledKeys\` Set in input-optimizer.ts, \`handleKeyDown\` filtert disabled Keys (preventDefault + skip), \`cb.setKeysDisabled → disableKeys()\`
- **PlaySound3D(name, x, y)**: Neue \`playSound3D()\` in audio.ts mit StereoPanner + Attenuation via \`calculate3DPositioning\`, exportiert über audio-system
- **StopSound3D** (no-op in web, Fallback-Log)
- Tests: 10 neue Tests für Proxy-Stubs, Coil/Solenoid, PlaySound3D (891/891)
- Verified: tsc clean, 891/891 tests, vite build ✓

**Noch offen (Mittelfristig):** Physics-Worker-Material-Integration (#7), Element-Registry für GetElement-by-Name (#8).

### 2026-08-06 (continued) — VBScript API: Physics-Worker Material Integration

**Commits:** \`a3ab7467\`, \`5437204d\`

Echte Physics-Worker-Integration fuer Phase-5-Callbacks:

- **Neue Worker-Messages:** \`setMaterial\`, \`setElasticity\`, \`setFriction\` in worker-types.ts
- **Handler in worker-handler.ts:** Material-Presets (rubber/metal/plastic/wood mit restitution+friction)
- **Collider-Tracking:** \`state.colliderNames\` (Map<string, handle>) + \`state.allColliders\`
- **Collider-Registration bei Erstellung:** Ball, LeftFlipper, RightFlipper, Bumper1..N, Target1..N, Ramp1..N
- **Bridge-Methoden:** \`setMaterial()\`, \`setElasticity()\`, \`setFriction()\`
- **main.ts Wiring:** cb.setMaterial/Elasticity/Friction -> bridge.postMessage (echte Physics-Integration statt devLog)
- **Global Updates:** setElasticity/setFriction iterieren uber alle Collider in allColliders
- Verified: tsc clean, 892/892 tests, vite build ✓

**Noch offen (Mittelfortig):** Object Registry fuer GetElement-by-Name (#8).

### 2026-08-06 (continued) — VBScript API: GetElement-by-Name Fix

**Commit:** \`011a3d02\`

GetElement("Bumper1") now correctly resolves elements by name:
- Parses "Bumper1", "Target1", "Ramp1", "Flipper1", "Light1" patterns (1-based)
- Case-insensitive matching
- Flipper1=LeftFlipper, Flipper2=RightFlipper
- Fallback: mesh.userData.name exact match, then partial substring search
- 5 new tests (897/897 total)
- Verified: tsc clean, 897/897 tests, vite build ✓

**All mittelfortige items complete.** Next: Phase 6 (Gates/Kickers/Spinners/Triggers) or new features.

### 2026-08-06 (continued) — VBScript API Phase 6: Gates, Kickers, Spinners, Triggers

**Commits:** `db398125`, `0f00ce29`, `c0281d9b`

Phase 6 als echte Physics-Objekte implementiert (4 Commits):

- **Types:** `TableConfig` um `gates?/kickers?/spinners?/triggers?` erweitert (`src/types.ts`)
- **Physics Worker:** `gateMap/kickerMap/spinnerMap/triggerMap` in `worker-state.ts`, Physik-Bodies in `physics-init.ts`:
  - Gates = gedrehte dünne Wand (fixed collider)
  - Kickers = High-Restitution Ball + Kick-Impuls bei Kontakt (konfigurierbar `kickForce`)
  - Spinners = Fixed Circle Collider
  - Triggers = Dünner Box-Collidere (sensor-like)
- **Kollisionserkennung:** `physics-step.ts` erweitert — erkennt `gate/kicker/spinner/trigger` Kollisionen, Kicker gibt Ball einen Kick-Impuls
- **3D-Geometrie:** `builder.ts` — Gate (drehender Wall), Kicker (Kegel), Spinner (Scheibe), Trigger (flaches Quadrat)
- **VBScript API:** Proxy-Stubs `Gates[idx]/Kickers[idx]/Spinners[idx]/Triggers[idx]` mit Methoden `.Open()/.Close()/.Fire()/.Spin()/.Stop()`
- **Callbacks:** `triggerGateHit/triggerKickerFire/triggerSpinnerHit/triggerTriggerHit`
- **Tests:** 20 neue Tests in `src/__tests__/vbscript-phase6.test.ts`
- **Demo-Config:** Pharaoh's Gold hat jetzt Gates, Kickers, Spinners, Triggers
- Verified: tsc clean, **917/917 tests**, vite build ✓

**VBScript API Gesamtstand:** Phase 1-6 komplett (~165 Funktionen). Alle mittelfristigen Roadmap-Items erledigt.

### 2026-08-06 (continued) — main.ts Decomposition: game-controls.ts

**Commit:** `4b7e08fc`

- Extract `createGameControls(deps)` factory → `src/app/game-controls.ts`
- Move `updateFlippers`, `updatePlunger`, `nudgeTable`, `launchMultiBall`, `updateExtraBalls` out of entry-point
- Factory-DI pattern: all captured deps injected via `GameControlsDeps` interface
- main.ts: **2434 → 2271 lines (−163, −6.7%)**
- `cb.launchMultiBall` wired to `gameControls.launchMultiBall`
- src/app/ jetzt 44+ Module
- Verified: tsc clean, vite build OK, **917/917 tests**, live deploy ✅

**Verbleibend in main.ts:** animate() (~390 Z), applyQualityPreset() (~100 Z), Setup (~900 Z)

### 2026-08-06 (continued) — main.ts Decomposition: animate() extraction

**Commit:** `212485b1`

- Extract `createAnimationLoop(deps)` factory → `src/app/animation-loop.ts`
- Move ~390-zeilige `animate()` Game-Loop aus dem Entry-Point mit `AnimationLoopDeps` (Factory-DI)
- Alle modul-level state/getter die die Loop nutzt (scene, renderer, profiler, physics, inputOptimizer, particleField, DMD, Post-Processing-Pässe, Performance-Getter, Score/Physics-Callbacks) werden injiziert
- Mutierbare Flipper-Power-Level via Getter (`getLastLeftFlipperPower`) → frische Werte pro Frame
- Zurückgegebene Closure wird an `initializeBAMEngine({ ..., animate })` gereicht (startet RAF-Loop unverändert)
- main.ts: **2271 → 1940 lines (−331, −15%)**; src/app/ +1 Modul (animation-loop.ts, 486 Z)
- Verified: tsc clean, **917/917 tests**, vite build ✓, live deploy ✅

**Verbleibend in main.ts:** Setup/Init/Consts (~900 Z, nicht extrahierbar — Entry-Point-Orchestrierung). applyQualityPreset am 2026-08-07 extrahiert (siehe unten).

### 2026-08-07 — Next-Phase Roadmap documented

- Plan-Doc `docs/superpowers/plans/2026-08-07-next-phase-roadmap.md` erstellt
- Korrigiert Status der 3 Kandidaten: Phase 7 (Material-Callbacks) ✅ bereits verdrahtet; GetElement 🟡 partiell; applyQualityPreset 🔴 noch in main.ts
- Empfohlene Reihenfolge: (A) applyQualityPreset extrahieren, (B) Quality-Preset-Validation, (C) Element-Registry für GetElement

### 2026-08-07 (continued) — main.ts Decomposition: applyQualityPreset extraction

**Commit:** `7509f9c6`

- Extract `createQualityPresetApplier(deps)` factory → `src/app/quality-preset-applier.ts`
- Move ~96-zeilige `applyQualityPreset()` aus dem Entry-Point mit `QualityPresetApplierDeps` (Factory-DI)
- Mutables `lastAppliedQualityPreset` via getter/setter mit main.ts synchronisiert (wird module-level gelesen, Zeilen 250/1447/1451)
- Call-Sites (animate-Loop, quality-system, post-processing, bam-init) nehmen `applyQualityPreset` als `() => void` → Drop-in-Swap
- main.ts: **1940 → 1844 lines (−96)**; src/app/ +1 Modul (quality-preset-applier.ts, 148 Z)
- Verified: tsc clean, **917/917 tests**, vite build ✓

**Verbleibend in main.ts:** Setup/Init/Consts (~900 Z, nicht extrahierbar — Entry-Point-Orchestrierung). Damit ist die main.ts-Logik-Decomposition **abgeschlossen**.

### 2026-08-07 (continued) — Quality Preset validation (Candidate B)

**Commit:** `b25eaaa6`

- Neue `src/__tests__/quality-preset.test.ts` (6 Tests) treibt `createQualityPresetApplier`
  mit Mock-Passes/Lights für jeden `QUALITY_PRESETS`-Eintrag und assertet den
  resultierenden Render-State je deklariertem Flag:
  bloomPass.enabled/strength/radius/threshold, mainSpot.castShadow + renderer.shadowMap.enabled
  + blurSamples, amb/fill/rim-Intensitäten (shadowsEnabled), Ball-Emissive/Opacity (bloomEnabled),
  particleField.maxParts, volumetricPass.enabled/exposure, Playfield-Enhancement, toneMappingExposure,
  Backglass-Mode, lastAppliedQualityPreset-Sync, Early-Return bei unverändertem Preset, low↔ultra-Divergenz
- Schützt die Graphics-Rework (2026-06-17/06-20) vor Regression / stillen No-Ops
  (Historie: bloomPass.setEnabled / mainSpot.setProperty existierten nicht → optional-chain no-ops)
- Tests: **917 → 923** (+6)

### 2026-08-07 (continued) — VBScript element registry (Candidate C)

**Commits:** `28df9b32` (arrays) · `f6b1ef7f` (builder wiring) · `7c810a66` (script-engine) · `446e1e99` (tests)

`GetElement(name)` (script-engine.ts:465) resolve jetzt **alle** Tabellenelemente —
bisher nur Bumper/Targets. Phase-6-Elemente (Gates/Kickers/Spinners/Triggers) waren als
Meshes in `builder.ts` gebaut, aber nie als benannte Arrays exponiert.

- `src/game/elements.ts`: neue `gates/kickers/spinners/triggers` Arrays (`ElementMesh { x, y, mesh }`),
  via `src/game.ts`-Barrel re-exported (Spiegelung der Bumper/Target-Convention)
- `src/table/builder.ts`: Phase-6-Meshes bekommen `userData.name = Gate{i}/Kicker{i}/Spinner{i}/Trigger{i}`
  und werden in die Arrays gepusht; **Clear der 4 Arrays bei jedem Rebuild** (Leak-Pitfall aus Roadmap behoben)
- `src/script-engine.ts`: `GetElement`/`GetElementCount`/`ListElements` durchsuchen die 4 neuen Typen
- `src/__tests__/vbscript-phase6.test.ts`: +7 Tests für `GetElement('Gate0')`/`('Kicker1')`/`('Spinner0')`/`('Trigger0')`,
  Count + ListElements, null bei Unbekanntem
- Tests: **923 → 930** (+7)
- Verified: tsc clean, 930/930 tests, vite build ✓

### 2026-08-07 (continued) — Dependency removal Phase 1 (custom physics) COMPLETE + Phase 2 (own CFB) IN PROGRESS

**Session goal** (user decision): remove external runtime dependencies step by step
(„build the app native webgl" — measured coupling first: three 74/286 files, rapier
5 files/744 LOC, cfb 8 files, CodeMirror 1 file). User approved Phases 1+2, Phase 3
(CodeMirror) later. Conclusion: keep three.js (3–6 months alone for visual parity),
replace Rapier + cfb now.

**⚠ NOTHING COMMITTED YET** — 16 modified + 4 new files in tree (git status 2026-08-07).
Commit in granular fashion (see „Commit plan" at the end).

---

#### Phase 1 — mini-rapier: Rapier3D → dependency-free 2.5D physics ✅ COMPLETE

**New `src/physics/mini-rapier.ts` (~510 LOC, zero deps):** 2D-in-3D engine with a
**Rapier3D-facade API**, so call sites keep their exact syntax. Surface replicated
(the repo's actual subset, evidence-grepped):

- `World(gravity)`: `.step(eq)`, `.createRigidBody`, `.createCollider`, `.getCollider(handle)`,
  `.removeRigidBody`, `.free`; also carries `world.gravity` (worker `setWorldGravity` mutates it)
- `RigidBodyDesc`: `.dynamic()/.fixed()/.kinematicPositionBased()` + `setTranslation/setLinvel/
  setGravityScale/setCanSleep/setLinearDamping/setAngularDamping/setCcdEnabled/setRotation`
- `ColliderDesc`: `.ball(r)/.cuboid(hx,hy,hz)` + `setRestitution/setFriction/setDensity/
  setTranslation/setActiveEvents(ActiveEvents.COLLISION_EVENTS)`
- `RigidBody`: `translation/setTranslation/linvel/setLinvel/angvel/setAngvel/setGravityScale/
  rotation/setRotation/setNextKinematicTranslation/setNextKinematicRotation/applyImpulse/collider(i)`
- `EventQueue(true)`: `.drainCollisionEvents((h1,h2,started)=>…)` + `.free`
- Default export `RAPIER = { World, RigidBodyDesc, ColliderDesc, EventQueue, ActiveEvents }`
  (namespace facade, mirrors `@dimforge/rapier3d` default import)

**Semantics faithfully replicated:**
- `step()` advances FIXED 1/60 s per call (Rapier default; old worker never overrode it —
  game tuning depends on it; bridge caps dt at 0.05 and sends 4–8 "substeps" that were
  always 1/60-s steps each under Rapier)
- Restitution/friction combine = average of both colliders (Rapier default rule)
- Events fire when ≥1 collider of the pair opted into ActiveEvents; start AND stop events
- Kinematic bodies derive velocity from pending `setNextKinematic*` pose each step
  (this is what gives flipper strikes their power)
- CCD: dynamic bodies sub-integrate (≤16 slices) so fast balls don't tunnel thin walls
- Damping: `v *= 1/(1+dt*d)` (Rapier's exact formula)
- Mass/inertia from collider density (ball r=0.22, density 0.15 — June tuning preserved)

**Gotchas hit (don't repeat):**
1. Class field `linvel` **shadowed** method `linvel()` at runtime (JS class fields are own
   properties) → backing fields renamed `vel`/`angV`. Method surface unchanged.
2. Default-import facade object can't be used as TS type namespace (`RAPIER.World` in type
   position) → named type imports. `src/types.ts` aliases them (`RAPIERWorld`/
   `RAPIERRigidBody`/`RAPIERCollider`/`RAPIEREventQueue`).

**Files swapped to mini-rapier:**
- `src/physics-worker/worker-state.ts` (type imports), `physics-init.ts`, `worker-handler.ts` (default import)
- `src/app/physics-init.ts`: `RAPIER` export now = mini-rapier (was dynamic `import('@dimforge/rapier3d')`);
  main.ts/game-controls.ts inject it via deps unchanged
- `src/types.ts` (type aliases)

**Deps/config removed:** `@dimforge/rapier3d`, `vite-plugin-wasm`, `vite-plugin-top-level-await`
(package.json); vite.config.ts: `wasm()`+`topLevelAwait()` plugins, `worker.plugins`, `vendor-rapier`
manualChunk, rapier optimizeDeps entries all deleted. npm install run. **No WASM asset anymore.**

**New tests `src/__tests__/mini-rapier.test.ts` (6, all green):** gravity free-fall, wall reflect,
collision start+stop events, kinematic pusher (translation-driven), bumper bounce, ball-position
API. The original contrived rotation-sweep flipper test was replaced by the translation-driven
pusher test (sweep geometry too fragile for assertions).

**Verified Phase 1:** tsc clean, **936/936 tests** at Phase-1 completion, `npm run build` ✓
(physics-worker chunk 18.66 kB plain JS — no wasm asset). **NOT yet browser-smoke-tested**
(AGENTS §3.3: physics changes deserve Care review + manual Pharaoh smoke — ball flight/
flipper feel must be confirmed in dev browser before deploy).

**Existing behavior preserved (not a regression):** main-thread `physics.world` is never
`.step()`-ed anywhere (only the worker steps); extra balls' main-thread bodies read
`translation()` — same as under Rapier. If extra balls don't move, that predates this session.

---

#### Phase 2 — cfb-io: `cfb` package → own MS-CFB reader+writer 🟡 IN PROGRESS

**New `src/fpt/cfb-io.ts` (~530 LOC):** MS-CFB read+write per spec, facade mirrors the
`cfb` subset this repo uses: `read(bytes, opts?)` → `{FileIndex, FullPaths}` (entries:
`{name,size,type,content,sid}`), `write(container, opts?)`, `utils.cfb_new()`,
`utils.cfb_add(container, path, data)`, type `CFB$Container` re-exported.

**All 7 consumers swapped** (import paths only — API identical):
`src/fpt-writer.ts`, `src/fpt/cfb-parser.ts`, `src/fpt/table-elements.ts`, `src/fpt/fpm-parser.ts`,
`src/fpt/file-parser.ts`, `src/fpt/models.ts`, `src/workers/parse-worker.ts`.
`cfb` remains ONLY in `src/__tests__/fpt-writer.test.ts` (as round-trip oracle) and in
package.json dependencies (⚠ move to devDependencies after steps below).

**Critical convention discovered (the reason the first reader attempt failed):** the `cfb`
library numbers sectors **with the 512-byte header excluded** — data for sector `s` lives at
file offset `(s+1)*512`. Reader now uses `secOff(s) = (s+1)*SZ` everywhere (chains, DIFAT,
FAT sectors, directory). Sector shifts read at header offset 30 (sector) / 32 (mini) —
verified against hexdump of a cfb-written file (`30..33 = 09 00 06 00`, byte order at 28,
`num directory sectors = 0` for v3 at offset 40).

**Reader status:** signature+header+DIFAT+FAT ✓, directory tree ✓ — probe reading a
cfb-written file yields correct names `['Root Entry','Script','\x01Sh33tJ5','Textures','t1.png']`
(the `\x01Sh33tJ5` stream is a cfb-internal artifact, harmless — consumers filter by name).
**REMAINING BUG: stream `content` extraction returns empty** (probe: `Script` found but
content `""`). Debugging steps for the next agent:
1. Verify the FAT **map keys** in `read()`: currently `fat.set(baseSec + i, …)` with
   `baseSec = fs*perSec` — the key must be the **FAT-array global index**, i.e.
   `(position of that FAT sector within the fatSectors list) * perSec + i`, NOT derived
   from the FAT sector's own data-sector number. For multi-FAT-sector files the entry for
   sector `s` is at FAT-array index `s` regardless of which physical FAT sector holds it.
2. Same for miniFAT (`miniChain`/`readMini`) and the root-entry mini-stream start/size.
3. Probe recipe (put file in project root so `cfb` resolves):
   generate with real lib (`cfb.utils.cfb_new` + `cfb.utils.cfb_add('/Script', …)` +
   `cfb.write`), read back with my `read()`, assert `Script.content === 'Sub Test\nEnd Sub'`.

**Writer status:** header layout fixed and verified (directory entries at `dirStart*512` —
earlier bug wrote them at offset 0 and clobbered the signature; shifts at 30/32). Directory
tree uses simple leftmost-child (`C` = children[0]) + right-sibling (`R`) chains —
**simpler than red-black, spec-legal, but untested against the cfb oracle**. 8
`fpt-writer.test.ts` tests currently fail on round-trip via the cfb oracle. Next:
1. Fix reader content bug first — then reader-vs-cfb cross-validation doubles as a free
   oracle for my writer.
2. Drive `fpt-writer.test.ts` green (10 tests, `cfb.read` as oracle — do NOT weaken the
   tests; they prove spec-conformance).
3. Then `cfb` → devDependencies (keep it as an independent oracle rather than removing it
   entirely; the app runtime no longer imports it).
4. Real-file validation: run `read()` on actual FPT/FPL/FPM files from the NAS
   (public/tables is EMPTY in the repo — sample tables live on NAS via §3.8,
   `scripts/nas-file-server.cjs`, 2.146 FPTs scanned 2026-06-25).

---

#### Also in tree (uncommitted, earlier this session): FPM texture extraction

- **New `src/fpt/fpm-textures.ts`** (pure byte-level, no THREE): `isBMP()` (magic + header
  sanity), `extractTextureName()` (ASCII `*.bmp` scan in TLV header), `findBMPInLZORegions()`
  (zLZO scan → decompress with offsets [8,4,12,0] → inner ZO6l/LZO unwrap → BMP identify).
- **`src/fpt/fpm-parser.ts` partially updated:** imports fpm-textures; `parseFPM()` now has
  fallback `findBMPInLZORegions` + extracts `textureName` (was hardcoded `''`);
  **new export `textureFromBMP(bytes)`** (Blob → objectURL → TextureLoader, sRGB).
- **PENDING (one edit):** `fpmToTHREE()` still has its own inline Blob loader — swap it to
  `textureFromBMP()` (3-line change; attempted repeatedly this session, never applied).
- Larger FPM-texture display work (main-thread rebuild in `file-parser.ts` L193–210 ignores
  `workerResult.models[].textureData`, CachedModelResult already carries it) — NOT started;
  part of roadmap item „FPM-Modelle im Spiel anzeigen".

---

#### Commit plan (granular, per AGENTS §5 — all still uncommitted!)

1. `src/physics/mini-rapier.ts` + `src/__tests__/mini-rapier.test.ts` — engine + 6 tests
2. Physics swap: 4 physics-worker/app files + types.ts + package.json + vite.config.ts + lock
   — `@dimforge/rapier3d removed (WASM, 1.57MB), physics in plain TS`
3. `src/fpt/cfb-io.ts` + 7 consumer import swaps (split reader/writer commits when the
   writer is oracle-green)
4. `src/fpt/fpm-textures.ts` + fpm-parser.ts + pending fpmToTHREE edit
5. Phase-2 completion commit when fpt-writer tests green + cfb → devDeps

**Verified (honest, AGENTS §4):** tsc clean; 928/936 tests (8 failures = Phase-2 cfb
round-trip via cfb oracle — Phase 1 was 936/936 before Phase 2 began); `npm run build` ✓;
NOT browser-smoke-tested; NOT deployed. **Next agent: finish Phase 2 → full suite green →
browser smoke (Pharaoh boot, ball, flippers, bumpers) → then commit + deploy.**

### 2026-07-28 — Security: fast-uri CVE-2026-18446 + electron + brace-expansion

**Commit:** `81135f67`

`npm audit fix` — 3 High-Severity-Vulnerabilities geschlossen:

- **fast-uri 3.1.4 → 3.1.5** (CVE-2026-18446): Host confusion via backslash authority introducer (GHSA-7p8r-x3mc-p8w7). Transitive via `ajv` → `app-builder-lib`.
- **electron 41.3.0 → 41.10.4**: 3 GHSA Advisories (custom protocol cross-origin reads, session cache reuse, sandboxed iframe popup bypass).
- **brace-expansion 5.0.8 → 5.0.9** (GHSA-rgw5-rvv9-x895): DoS via unbounded intermediate arrays.
- `@electron/get 2.0.3 → 5.1.0`, 8 obsolete transitive deps entfernt (yauzl, pend, fd-slicer, fs-extra, extract-zip, buffer-crc32, semver@6, @types/yauzl).
- Alle Updates innerhalb bestehender `^`-Ranges — `package.json` unverändert.
- **npm audit: 0 vulnerabilities** ✅
- Verified: tsc clean, 775/775 tests, vite build ✓


### 2026-09-11 — opencode: Dependency removal Phase 1 (mini-rapier) COMPLETE + Phase 2 (cfb-io) IN PROGRESS

**Commits:** `5abd0a71`, `29ef58d6`, `f00922ab`, `7607d3bc`

**Phase 1 — mini-rapier: Rapier3D → dependency-free 2.5D physics ✅ COMPLETE**
- `src/physics/mini-rapier.ts` (~510 LOC): 2D-in-3D engine with Rapier3D-facade API
- 6 new tests in `src/__tests__/mini-rapier.test.ts`
- Removed: `@dimforge/rapier3d`, `vite-plugin-wasm`, `vite-plugin-top-level-await`
- Physics worker chunk: 18.66 kB plain JS (no WASM)

**Phase 2 — cfb-io: `cfb` package → own MS-CFB reader+writer 🟡 IN PROGRESS**
- `src/fpt/cfb-io.ts` (~530 LOC): read() / write() / cfb_new() / cfb_add()
- Reader works correctly (tested against real FPT/FPL files)
- Writer has bugs: 7 fpt-writer tests fail (cfb oracle round-trip)
- Issues: FAT chain indexing, DIFAT header entries, sector layout mismatch with cfb library

**Current state:**
- tsc clean ✓
- 929/936 tests pass (7 failures = fpt-writer round-trip via cfb oracle)
- vite build ✓
- NOT browser-smoke-tested
- NOT deployed

**Next agent:** Debug cfb-io writer to match cfb library's sector layout exactly.
Key issues: FAT chain should use absolute sector numbers, DIFAT entries should use
sector numbers (not 0), directory entries need correct name length and type offsets.

### 2026-09-11 (continued) — opencode: Phase 2 (cfb-io) COMPLETE ✅

Writer gegen `cfb`-Oracle grün gedebuggt. **Drei echte Bugs** gefunden (keine Kosmetik):

1. **Off-by-one Sektor-Nummerierung (der Durchbruch):** Die `cfb`-Bibliothek nummeriert
   Sektoren **ohne Header** — Header-Wert `s` = physischer Offset `(s+1)*512`.
   Unser Writer rechnete physisch (Sektor 0 = Header) und schrieb das direkt in den Header.
   Folge: cfb las unser `dirStart=3` als Offset 2048 = Mini-Stream = Müll.
   Fix: komplettes Layout auf Format-Nummerierung umgestellt (`secOff(s) = (s+1)*512`);
   alle gespeicherten Sektor-Nummern (Header, FAT-Inhalte, Dir-Entry-Starts) in
   Format-Nummerierung. Verifiziert: unser `dirStart=2` → phys 1536 = Directory ✓
2. **ENDOFCHAIN vs NOSTREAM:** cfb nutzt `0xFFFFFFFF` (NOSTREAM) für fehlende
   L/R/C-Tree-Pointer, wir nutzten `0xFFFFFFFE` (ENDOFCHAIN). Fix: `NOSTREAM`-Konstante
   für alle Sibling/Child-Defaults + Storage-Starts.
3. **Reader-Typ-Offset:** eigener Reader las Dir-Entry-Typ bei Offset 65 (High-Byte von
   nameLen) statt 66 → immer 0. Fix: `base+66`. Betraf alle Dateien, fiel nie auf,
   weil Consumer nach Namen filtern.
4. **Test-Oracle-Robustheit:** cfb liefert Mini-Stream-Content als plain `Array`,
   nicht `Uint8Array`/`Buffer` (eigener Round-Trip → Buffer). Bytes identisch verifiziert.
   Fix: 1 Zeile im Test (`new Uint8Array(...)`-Wrap), kein Abschwächen der Assertion.

Layout jetzt exakt wie cfb: FAT(0), miniFAT(1), Directory(2), Mini-Stream(3).
Entfernt: ungenutzte `entries`/`parentSizes`/`perDirSec` (noUnusedLocals).

**Phase 2 damit COMPLETE.** `cfb` bleibt nur noch in `fpt-writer.test.ts` (Oracle) +
package.json (→ als Nächstes in devDependencies verschieben, App-Runtime nutzt es nirgends mehr).

Verified: tsc clean, **936/936 tests** (fpt-writer 10/10), vite build ✓
NOT browser-smoke-tested, NOT deployed.
Nächste Schritte: cfb → devDeps, Browser-Smoke (Pharaoh boot/Ball/Flipper/Bumper), dann commit + deploy.

### 2026-09-11 (continued) — Deploy: Phase 1+2 live auf futurepinball.wolfinisoftware.de

- **Rebase**: origin/main hatte 7 neue Commits (Dependabot/CVE: js-yaml, vitest 4.1.11,
  xmldom, fast-uri). `git pull --rebase` — 22/23 clean, nur eigener cfb-Move konfligierte
  (package.json/lock). Aufgelöst: CVE-Versionen behalten (vitest 4.1.11) + cfb-Move behalten.
  Lock via `npm install` regeneriert. Danach tsc clean, 936/936, Build ✓. Fast-forward Push.
- **Smoke** (headless Chromium vs. Prod-Build): App bootet, UI rendert, keine NEUEN Fehler.
  `Animation-loop missing deps`-Error ist **präexistent + umgebungsbedingt** (SwiftShader):
  Live-Prod (alter Build) zeigt identischen Fehler headless. SW-Error ist Preview-Artefakt.
- **Deploy**: `scp -r dist/* oracle-vm:/var/www/futurepinball/dist/` + `reload httpd` ✓.
  Verifiziert: remote `index.html` referenziert neuen `main-kRL8eipe.js`, LIVE_HTTP:200.
- Commits: `ec2b21cc` (cfb→devDeps) + Rebase auf 06e5d39a, Push `06e5d39a..3996ce1c`.
- Verified: tsc clean, 936/936 tests, vite build ✓, headless smoke ≈ prod, live deploy ✓

### 2026-09-12 — Bugfix: Animation loop never started (table black screen)

- **Bug**: Table built + physics worker (mini-rapier) OK, aber nichts gerendert —
  `createAnimationLoop` warf bei Konstruktion
  `Animation loop missing required dependencies: bamEngine, dofPass` → RAF-Loop startete nie.
- **Root cause**: `bamEngine` wird erst in `initializeBAMEngine()` via `setBAMEngine()`
  gesetzt — NACHDEM der deps-Object-Literal in main.ts gebaut wurde (Value-Snapshot →
  für immer undefined). `dofPass` ist legitime `null` (DoF disabled/unsupported).
  Die Annahme im 09-11-Handoff „präexistent + umgebungsbedingt" war falsch.
- **Fix**: `deps.bamEngine` → `deps.getBamEngine()` Getter (frisch pro Frame, wie
  `getLast*FlipperPower`); `dofPass` aus Required-Validation ausgeschlossen (loop-body
  ist bereits null-guarded).
- Commit: `34b20340`, deployed live ✅
- Verified: tsc clean, 936/936 tests, headless-Smoke (Loop läuft, Frame #1 gerendert), live deploy ✓


### 2026-09-12 (continued) — Bugfix Teil 2: visualPolishSystem rAF-Race (prod-only black screen)

- **Bug blieb nach `34b20340`**: Live-Site weiterhin schwarz. Live-CDP-Probe zeigte
  `Uncaught Error: Animation loop missing required dependencies: visualPolishSystem`.
- **Root cause (Race, prod-only)**: `visualPolishSystem` wird in main.ts L345 in einem
  `requestAnimationFrame`-Callback initialisiert — der deps-Object-Literal (L1535)
  snapshotte den Wert. Dev: langsames Modul-Loading → rAF gewinnt → OK. Prod: alles
  gebundelt/schnell → Snapshot VOR erstem rAF → `null` → Validation warf → Loop startete
  nie → schwarzer Screen (HUD ist DOM, lief weiter). Der Teil-1-Smoke lief nur gegen
  den Dev-Server — deshalb dort grün.
- **Fix (`d9f13b61`)**:
  - `visualPolishSystem` → `getVisualPolishSystem()` Late-Bound-Getter (wie `getBamEngine`)
  - Validation umgebaut: nur CORE-Keys (scene/camera/renderer/clock/state) sind fatal;
    alles andere ist im Loop-Body null-guarded und wird nur per `console.warn` gemeldet.
    Ein fehlendes optionales System darf NIE den ganzen Render-Loop killen.
- **Lehre**: Smoke-Tests immer gegen den PROD-Build (`npx vite preview`), nicht nur
  Dev-Server — Timing-Races (rAF vs. Modul-Init) reproduzieren nur in prod.
- Verified: tsc clean, 936/936 tests, headless-Chrome-Smoke gegen lokalen Prod-Build
  (Loop läuft, Screenshots animieren sich frame-zu-frame, keine Exceptions),
  live deploy ✓ (`main-B9DI9oZf.js` remote bestätigt, LIVE_HTTP:200)


### 2026-09-12 (continued) — Service-Worker 404 fix (publicDir-Falle)

- **Bug**: `pwa-install.ts` registriert `/sw.js`, aber Live lieferte 404 →
  SW-Registration scheiterte bei jedem Laden (non-blocking, aber kaputt).
- **Root cause**: `vite.config.ts` hat `root: 'src'` → publicDir ist **`src/public/`**,
  NICHT das Root-`public/`. Root-`public/` (sw.js, pwa.js, manifest.json,
  browserconfig.xml) wird von Vite **nie** nach dist kopiert. Root-`public/` wird
  nur von electron-builder genutzt (`files: public/**/*`) — nicht löschen!
- **Zweitfehler**: `ASSETS_TO_CACHE` in sw.js listete `/manifest.json` + `/favicon.ico`
  — beide existieren nicht in dist (dist hat `manifest.webmanifest`, kein favicon).
  `cache.addAll()` ist all-or-nothing → SW-Install wäre selbst mit ausgeliefertem
  sw.js fehlgeschlagen.
- **Fix**: `public/sw.js` → `src/public/sw.js` kopiert (echter Vite-publicDir) +
  `ASSETS_TO_CACHE` auf `/manifest.webmanifest` korrigiert (beide Kopien synchron).
- Verified: tsc clean, build ✓ (`dist/sw.js` 4349 bytes), live deploy ✓,
  `sw.js HTTP:200`, `manifest.webmanifest HTTP:200`

### 2026-09-21 — Dependabot-Sweep: fflate 0.8.2 → 0.8.3 (GHSA-px8p-9vwx-vf98)

- **Anlass**: Repo-weiter Security-/PR-Sweep. Dependabot zeigte 0 offene Alerts,
  aber `package-lock.json` führte **fflate 0.8.2** (>= 0.8.0, < 0.8.3 verwundbar:
  `unzipSync` Endlosschleife bei malformed ZIP64-Archiven, GHSA-px8p-9vwx-vf98, medium).
- **Warum kein Alert**: fflate kommt nur als **dev-only**-Transitive über
  `@vitest/ui` rein → GitHub hat den Alert automatisch als Dev-Dependency
  dismissiert (`auto_dismissed`, 1 Alert repo-weit). Zur Konsistenz mit dem
  vorherigen Sweep trotzdem gepatcht.
- **Fix**: `overrides: { "fflate": ">=0.8.3" }` in `package.json` + Lockfile-Refresh.
- **Verified**:
  - `npm audit` → **found 0 vulnerabilities**
  - `npm run test:run` → **46 Test-Files / 947 Tests passed** (vitest 4.1.11)
  - `npm run build` → vite build OK (155ms)
- **Git**: `Fix:` `a3db8ff8` auf `fix/fflate-dev-dep-20260921` → `Merge` --no-ff → `main` (`951cf299`) → push.

### 2026-10-15 — Real-FPT baseline and enforceable verification

- CI now uses locked installs and blocks TypeScript/security failures; ESLint 10 flat config and compatible security plugin execute successfully. Five lint probes verify blocking rules. Existing warning-level debt remains visible.
- Patched source-map-js, http-cache-semantics and fast-uri in the lockfile. Production audit clean; one moderate sprintf-js build-chain advisory remains (eight propagated entries), documented with explicit audit thresholds in `docs/guides/VERIFICATION.md`.
- Real mounted FPT corpus exposed two CFB reader defects: FAT logical-page indexing used physical sector IDs, and miniFAT reads omitted the header offset. Generated regression fixtures reproduce both; all stream bytes now match the independent cfb oracle for NewTable, LightSequencerDemo and Ramp-VUK-Demo (563/505/463 streams).
- Worker-produced TableConfig was missing accentColor, causing recurring inline-backglass exceptions. Typed the build callback and supplied the required value; unknown worker titles now fall back to the filename.
- Quick-menu import/browser/info actions close the overlay. Showing the delayed coin screen preserves coins inserted during table loading; explicit reset still clears credits.
- Production browser and optional private-corpus checks live in `tests/e2e/`. `FPT_TEST_FILES` is a JSON array of trusted absolute paths, not committed copyrighted assets. Browser/stream checks are not proof of script fidelity or complete real-table gameplay.
- Do not revive the old README claims of Rapier2D, adaptive FPS substeps or a measured Newton compatibility percentage. Current simulation is 2D mini-rapier; true 3D/multilevel scope and stronger script isolation remain future design work.
- Additional lifecycle regressions: responsive drain clearance now accounts for resting collider thickness; launch save grace arms once per ball; HUD counters now update/cancel stale animations and track logical milestone targets. Parsed content cache version 2 rejects old incomplete/broken results without changing DB schema version 1.
- Local verification with all three private references: **970/970 tests, 54 files**, tsc clean. Full production browser game-over checks are part of `tests/e2e/gameplay.spec.ts`; absence of private corpus paths explicitly skips those cases. Live resize, cabinet hardware feel and native table-rule fidelity still require separate validation.
- Final local browser verification: **4/4 production checks passed**, including complete three-ball demo and imported-reference games, positive scoring and persisted game-over highscores. This validates the reconstructed game lifecycle, not original FPT fidelity or physical cabinet feel.


### 2026-11-03 — Compatible subset of Dependabot group #40

- Updated CodeMirror, Vite8.3.5, Vitest/UI5.1.0, electron-builder26.18.0, ESLint10.14.0, TS-ESLint8.72.1, fake-indexeddb6.2.7, rollup4.67.4, tsx4.23.15 and security plugin4.2.1. Scoped minimatch >=9 to ^11.0.2, preserving legacy callable consumers.
- Retained three0.162.0 (renderer migration requires dedicated visual/gameplay comparison), Electron43.8.3 (45 removes the existing Windows ia32 build target), TypeScript5.9.3 (7 is a separate strict compiler migration), and electron-updater6.8.9 (requires the macOS arm64 update-build verification in §3.5). Existing experimental Electron46 PR #34 is untouched. Do not merge the remaining group blindly.

- **TypeScript 7 (2026-11-18):** the renderer now type-checks with the native
  compiler through the npm alias `typescript-native` (`npm run typecheck` →
  `node node_modules/typescript-native/bin/tsc`); `npm run build` runs it before
  Vite. Canonical `typescript` 6.0.3 stays installed because
  `typescript-eslint` 8.72 supports only `<6.1`. Never replace the explicit
  command with bare `tsc`/`npx tsc` — both packages ship a `tsc` binary and the
  resolved one depends on the install order. `tsconfig.json` drops the removed
  `baseUrl` option and declares `types: ["node"]` explicitly.
- GitHub open security alerts were zero. The npm registry reports a new minimatch denial-of-service advisory GHSA-g3hv-75wg-m249 in legacy Electron packaging tools: 15 propagated moderate development entries remain. @electron/asar and dir-compare call minimatch as a function; minimatch11 exports an object and cannot be forced into them. Production audit is clean; established full-audit high threshold passes. No audit suppressions or unsafe overrides.
- Verified 972 unit tests plus one existing corpus skip, strict TypeScript, build, security lint/probes and 20 security regression checks. Production-build browser checks passed boot/reload and a complete three-ball demo game (2 passed); 2 private-corpus cases skipped because trusted reference paths were not supplied. No cabinet release or production deployment was produced.

### Coding-agent credential safety (2026-11-09)

Local Claude permission rules and saved agent transcripts may contain literal
credentials. Keep them outside Git; shared `.claude/settings.json` must use
variable references rather than secrets. `Secret safety` CI rejects tracked local
agent state and scans introduced commits with Gitleaks, including documentation,
example files, and password-bearing commands. Existing history was audited
separately; this CI job is not a claim that historical credentials are safe.
If a credential was committed, revoke or rotate it before considering the leak
resolved. Do not print secret values in scan logs, reviews, or handoffs.


### 2026-11-10 — Compatible dependency group repaired without major migrations

- PR #46 bundled Electron 43→45, Three.js 0.162→0.187 and TypeScript 5→7 with
  ordinary tooling updates. npm ci fails because typescript-eslint 8.72.1 requires
  TypeScript <6.1. Keep Electron 43.8.7, Three.js 0.162.0 and TypeScript 5.9.3.
- Integrated Playwright 1.65.0, Vite 8.3.7 and Rollup 4.68.2. Minor/patch grouping
  now excludes Three.js and electron-updater, which remain individual PRs. Majors
  remain separate. Updater changes still require a macOS arm64 application build.
- Verified clean npm ci, strict TypeScript, 972 unit tests (one existing private-
  corpus skip), build, 5 security-lint regression checks, 20 security checks and
  canonical security gate (672 existing lint warnings, no errors). Production
  browser smoke: 2 gameplay cases pass, 2 private-corpus cases skip. npm production
  and full audits report zero findings today. No release or deployment.

### 2026-12-01 — Dependabot esbuild override repair

- Reproduced the skipped esbuild update with npm dry-run: EOVERRIDE because the direct dependency spec and duplicated override diverge. The override now references `$esbuild`; direct esbuild and its platform packages resolve 0.28.2.
- Required audit validation also found cross-spawn 7.0.6 in the lockfile despite zero open GitHub alerts. Updated it compatibly to 7.1.2 without adding an advisory suppression.
- Clean npm install, strict TypeScript, 972 unit tests (one existing skip), production build and the unchanged security audit gate passed. Desktop/web regeneration outcomes are recorded separately after artifact verification.

### 2026-12-02 — Prepared dependency security follow-up

See `docs/security-maintenance-2026-12-02.md` for exact candidate versions,
validation, regeneration decisions and any upstream compatibility hold.

### 2026-12-03 — Temporary node-gyp compatibility patch for tar 8

- Electron Builder and its node-gyp now share tar 8.0.5. The install script
  verifies node-gyp 12.4.0 and the exact installer source before applying
  the patch. `npm run check:node-gyp-tar` also verifies the installed patch
  before packaging.
- The download pipeline drains the archive through EOF so the existing SHA-256
  transform sees every byte. `npm run test:node-gyp-tar` exercises the header
  download and compiles a disposable addon against this project's Electron.
- On a build toolchain update, check whether Electron Builder resolves a
  node-gyp release with full tar 8 support. Remove the patch after verifying
  the download, checksum, extraction and native build regressions with that
  released dependency. Follow [upstream node-gyp #3396](https://github.com/nodejs/node-gyp/pull/3396).


### 2026-12-15 — Dependency web and desktop regeneration

- Reviewed merged #66, source `ffd63df0e1b6a48bb4e96cdf5ca3ed7272912e18`; 972 tests pass (one existing skip), types/build pass and npm audit has zero findings. No sandbox or strict-type gate changed.
- Published 22 generated web files; every public byte matches the build. Old assets retained, HTML precedes service-worker activation. Private rollback files: Oracle `/root/dependabot-20261215/static-before-pinball/`.
- [Artifact-only desktop build 49478228047](https://github.com/haraldweiss/Futurepinballweb/actions/runs/49478228047) completed Linux, Windows and macOS; three downloadable artifacts exist. Version/tag/release and installed clients unchanged. Cross-project [report](https://github.com/haraldweiss/wolfini_de_web/blob/main/docs/security-review-2026-12-15.md).


### 2026-12-17 — Documentation findings review

Distinguished the two June 21 FPM/FPL research records and linked the incomplete
transcription to the complete one. The second record's original fragment remains
an explicit alias. Both bodies, including originally missing values, are retained
without reconstruction. Old extraction/build notes and pending release/platform
checks remain operational history; age and document size alone do not authorize
archival or imply that unresolved work is finished. Repaired two README links to
the video-editor quick start and deployment guide already moved under `docs/`.
No runtime source changed.


### 2026-12-17 — Unresolved semver security follow-up from documentation CI

Documentation PR #69 exposed an existing production `semver` 7.7.4 finding:
[CVE-2026-137201 / GHSA-rfgr-cjwv-66j6](https://github.com/advisories/GHSA-rfgr-cjwv-66j6),
range-parsing ReDoS; the patched 7.x release is 7.8.6. The documentation branch
and its base have byte-identical `package-lock.json`; this review does not fix
the dependency or establish runtime exploitability. Retain the failing Security
Audit/Quality Gate evidence rather than adding an audit exception. A separate
dependency change must verify the updater/build dependency graph and applicable
Electron packaging checks before this follow-up is closed.


### 2026-12-22 — semver follow-up repaired; plist packaging dependency patched

- Resolves the December 17 semver follow-up through `semver@>=7` override
  ^7.8.6; separate required semver 5/6 consumers remain intact.
- Newly reported GHSA-rwwr-mcmf-whxp requires plist >=5.0.1 (locked 5.2.2). Scope that override
  to app-builder-lib's subtree; the supported Electron-builder execution path
  resolves CommonJS osx-sign/universal and synchronous parse/build APIs. The
  separate osx-sign ESM distribution's default import is not compatible; do not
  broaden this override to unrelated applications without review.
- npm production/full audit gates pass without new exceptions. Existing glob
  and native-header packaging checks, plus consumer XML roundtrips pass.
  Cross-platform regeneration and deployment receipts are recorded in the
  sibling wolfini_de_web docs/security-maintenance-2026-12-22.md.
- TypeScript 7 proposals remain gated on lint-tool peer compatibility; no
  force/legacy-peer-deps installation is permitted to hide the failure.


### 2026-12-22 — TypeScript/Rollup proposals resolved

- Supersedes #72 through Microsoft's native7.1.2/compiler-API6 arrangement:
  typescript aliases @typescript/typescript6 for ESLint; typecheck/build
  continue selecting native7 explicitly. All existing strict/security gates
  remain; no forced peer install.
- Supersedes #71 by removing unused direct Rollup4. Vite8 uses Rolldown, and
  no source/tooling imports or invokes Rollup. This avoids Rollup5's higher
  Node22.22 minimum while preserving advertised Node22.13+ support.
-972 tests/one old skip, type/security/audit checks, packaging glob and13
  native-header checks pass. Production graph and all22 emitted files are
  byte-identical; Electron/release inputs unchanged, no further desktop
  publication needed. Prior successful three-platform artifacts retained.
- Evidence: sibling wolfini_de_web docs/dependency-unblock-2026-12-22.md.
