# 🎮 Future Pinball Web

**Browser pinball simulator with 3D rendering, experimental Future Pinball table import, and desktop/cabinet support.**

![Version](https://img.shields.io/badge/Version-0.24.4-blue)
![License](https://img.shields.io/badge/License-AGPLv3-green)
![Build Status](https://github.com/haraldweiss/Futurepinballweb/actions/workflows/webpack.yml/badge.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.4-blue)

See [verification and compatibility](docs/guides/VERIFICATION.md) for required checks, the script trust boundary, and the real-table milestone.

---

## 📥 Installation & Download

### 🌐 Web Version (PWA) — No Installation Needed

**→ [Play in Browser](https://futurepinball.wolfinisoftware.de)** (recommended for first-time users)
> 🚀 **Live on the web** — deployed at [futurepinball.wolfinisoftware.de](https://futurepinball.wolfinisoftware.de)

Click "📥 Install App" to add to your home screen, then play offline!

**Features:**
- ✅ Play instantly, no download needed
- ✅ Works offline with Service Worker
- ✅ Auto-updates in background
- ✅ Installable on all devices (Windows, macOS, Linux, iOS, Android)
- ✅ Responsive design (desktop, tablet, mobile)

---

### 🖥️ Desktop Applications

**Windows**
- **[Download Installer](https://github.com/haraldweiss/Futurepinballweb/releases)** (180 MB)
  - Recommended: Auto-updates, Start menu shortcuts
  - Run installer → Follow wizard → Done!

- **[Download Portable](https://github.com/haraldweiss/Futurepinballweb/releases)** (160 MB)
  - No installation, run anywhere
  - Perfect for USB drives

**macOS**
- **[Download DMG](https://github.com/haraldweiss/Futurepinballweb/releases)** (200 MB)
  - Native M1/M2 support
  - Drag to Applications → Done!

**Linux**
- **[Download AppImage](https://github.com/haraldweiss/Futurepinballweb/releases)** (170 MB)
  - `chmod +x future-pinball-web-*.AppImage && ./future-pinball-web-*.AppImage`

- **[Download DEB](https://github.com/haraldweiss/Futurepinballweb/releases)** (160 MB)
  - `sudo apt install ./future-pinball-web_*.deb`

---

## 🎮 Features

### Core Gameplay
- **6 Themed Demo Tables**
  - 🏺 Pharaoh's Gold — Ancient Egyptian theme
  - 🐉 Dragon's Castle — Dark fantasy with dragons
  - ⚔️ Knight's Quest — Medieval adventure
  - 🤖 Cyber Nexus — Sci-fi cyberpunk
  - 🌃 Neon City — Urban nightlife
  - 🌿 Jungle Expedition — Adventure jungle

### Graphics & Physics
- **VPX-Competitive Visuals** 🎨
  - 🆕 **Color Grading** — Saturation, contrast & color temperature control
  - 🆕 **SMAA** — Subpixel Morphological Anti-Aliasing (quality-scalable)
  - 🆕 **Procedural Environment Map** — 3-source dynamic reflections
  - 🆕 **Anisotropic Filtering** — Max-quality texture sharpening
  - 🆕 **Volumetric lighting** with quality-based intensity scaling
  - 🆕 **Cascaded shadow mapping** with per-quality blur samples
  - 🆕 **Depth of Field (DOF)** with dynamic focus
  - 🆕 **Film effects** — Chromatic aberration, vignette, grain
  - 🆕 **Advanced particle system** with custom emitters
  - 🆕 **Per-light bloom** for dramatic lighting
  - 🆕 **Motion blur** for dynamic scenes
  - Screen-Space Ambient Occlusion (SSAO)
  - Physically-Based Rendering (PBR)
  - Advanced lighting & shadows (centralized LightManager)
  - ACES tone mapping

- **Advanced Physics**
  - Dependency-free mini-rapier engine with 2D simulation and a 3D facade
  - Continuous Collision Detection (CCD)
  - Fixed simulation pacing independent of display refresh rate
  - Real-table and Newton compatibility remain under validation

### Game Mechanics
- **Scoring System**
  - Bumpers (100x), Targets (150x), Slingshots (300x)
  - Ramps, Rollovers, End-of-Ball Bonus

- **Advanced Features**
  - Multiball mode (10 bumper hits)
  - Ball Save (3.5 seconds)
  - Multiplier progression
  - Progressive targets & kickbacks
  - Combo system with visual feedback

### Customization
- **Integrated Table Editor**
  - 🎨 Playfield Editor — Position bumpers, targets, ramps
  - 🖼️ Backglass Editor — Customize cabinet appearance
  - 🔲 DMD Editor — Customize LED display colors & effects
  - 🎬 Video Manager — Add videos for game events

### Display Modes & Multi-Screen Features
- **DMD (Dot Matrix Display)**
  - 128×32 authentic LED display
  - Attract, Playing, Event, Game Over modes
  - Top-5 highscores
  - 🆕 **Drag-to-resize with corner handles** — Custom sizing per screen
  - 🆕 **Responsive scaling** — Auto-adjusts to screen size
  - 🆕 **Persistent custom sizes** — Saved per screen in localStorage

- **Multi-Screen & Cabinet Support** 🆕
  - Single screen, 2-screen, 3-screen layouts
  - 🆕 **Flexible role assignment** — Assign playfield, backglass, or DMD to any screen
  - 🆕 **Per-screen resolution configuration** — Customize resolution for each screen
  - 🆕 **Cabinet rotation modes** — Vertical, Horizontal, Wide, Inverted (0°/90°/180°/270°)
  - 🆕 **Auto-detection system** — Detects screen count and orientation on startup
  - 🆕 **Cross-window synchronization** — Real-time state sync via BroadcastChannel
  - 🆕 **Startup scripts** — Auto-launch on Windows (.bat), macOS (.sh), Linux (.sh)

### FPT/FPL Parser & BAM Engine
- **Comprehensive FPT/FPL Parsing**
  - CFB/OLE2 container parsing with LZO1X decompression
  - VBScript extraction with 3 fallback strategies (CFB, heuristic, bytecode)
  - 🆕 **Table Elements** — 21 element types (bumper/target/ramp/…) with typed classification
  - 🆕 **BAM Stream Detection** — Auto-detects BAM animation/lighting/physics configs in .fpt files
  - 🆕 **FPL Library Support** — BAM stream categorization, dependency detection with pattern matching
  - Texture & sound extraction from embedded resources
  - Backward-compatible: all existing import paths preserved

### Audio & Video
- **Advanced Audio System**
  - Web Audio synthesizer
  - Layered sound mixing
  - Ambience system
  - Table-specific sounds

- **Event-Driven Video System**
  - 28+ game events with video triggers
  - Auto-Update notifications
  - Priority-based playback
  - Offline caching

---

## 🚀 Quick Start

### Users
1. **Web**: Visit URL and click "📥 Install App"
2. **Windows**: Download .exe and run
3. **macOS**: Download .dmg, drag to Applications
4. **Linux**: Download AppImage or DEB

### Developers
```bash
# One-shot setup: detects OS, GPU, screens, picks a quality preset,
# writes .fpw-config.json that the runtime reads on boot
npm run install:setup           # or `node installer.js`
npm run install:check           # detection only, no install

# Development with hot-reload (port 5173)
npm run dev

# Cross-platform launcher: starts dev server if needed, opens browser
npm start                       # auto-detect screen layout (recommended)
npm run start:1                 # hint single-screen
npm run start:2                 # hint dual-screen (playfield + backglass)
npm run start:3                 # hint triple-screen (cabinet)

# Stop the dev server cleanly
npm run stop                    # SIGTERM (graceful)
npm run stop:force              # SIGKILL (last resort)

# Build for production
npm run build

# Production server with strict CSP + security headers (zero deps,
# Node built-ins only). Serves dist/ on PORT or 3000.
npm run serve

# Tests (859 passing, vitest)
npm run test:run

# Security checks (eslint security plugin + audit + custom XSS tests)
npm run security:check

# Build desktop apps (Electron toolchain pinned in package.json)
npm run electron-build          # current platform
npm run electron-win            # Windows installer + portable
npm run electron-mac            # macOS dmg + zip
npm run electron-linux          # AppImage + deb

# Run desktop app in development
npm run electron-dev
```

**Debug logging:** add `?debug=1` to the URL or run
`localStorage.setItem('fpw.debug','1')` in DevTools to enable verbose
logs — silent by default in production.

---

## ⚡ Quick Reference

### For Users 👥
| Want | Link |
|------|------|
| 🚀 Get started in 5 mins | [docs/guides/QUICK_START.md](./docs/guides/QUICK_START.md) |
| 🎮 Setup arcade cabinet (3 screens) | [docs/multiscreen/MULTISCREEN_QUICK_REFERENCE.md](./docs/multiscreen/MULTISCREEN_QUICK_REFERENCE.md) |
| 🎬 Create & add videos | [docs/video/VIDEO_EDITOR_QUICK_START.md](./docs/video/VIDEO_EDITOR_QUICK_START.md) |
| 💻 Setup desktop app | [docs/guides/DESKTOP_APP_QUICKSTART.md](./docs/guides/DESKTOP_APP_QUICKSTART.md) |
| 🐛 Troubleshooting | [docs/guides/DEPLOYMENT_GUIDE.md](./docs/guides/DEPLOYMENT_GUIDE.md) |

### For Developers 👨‍💻
| Want | Link |
|------|------|
| 📖 Architecture overview | [docs/reviews/CODE_QUALITY_ARCHITECTURE_DIAGRAM.md](./docs/reviews/CODE_QUALITY_ARCHITECTURE_DIAGRAM.md) |
| 🔬 Video system internals | [docs/polish/EVENT_DRIVEN_VIDEO_SYSTEM.md](./docs/polish/EVENT_DRIVEN_VIDEO_SYSTEM.md) |
| ⚙️ Multi-screen deep dive | [docs/multiscreen/MULTISCREEN_LAYOUT_GUIDE.md](./docs/multiscreen/MULTISCREEN_LAYOUT_GUIDE.md) |
| 🎨 Graphics pipeline | [docs/phases/PHASE16_VISUAL_ENHANCEMENTS_SUMMARY.md](./docs/phases/PHASE16_VISUAL_ENHANCEMENTS_SUMMARY.md) |
| 📊 Performance analysis | [docs/reviews/EFFICIENCY_REVIEW_EXECUTIVE_SUMMARY.md](./docs/reviews/EFFICIENCY_REVIEW_EXECUTIVE_SUMMARY.md) |
| 🔄 Sync-Transport | [docs/plan-sync-pipeline.md](./docs/plan-sync-pipeline.md) |

---

## 📚 Documentation

All documentation is organised in `docs/`:
- **[docs/guides/](./docs/guides/)** — Quick start, deployment, FAQ, startup guides
- **[docs/cabinet/](./docs/cabinet/)** — Cabinet setup, rotation, plunger adjustment
- **[docs/multiscreen/](./docs/multiscreen/)** — Multi-screen layout & window setup
- **[docs/fpt/](./docs/fpt/)** — FPT parser documentation
- **[docs/editor/](./docs/editor/)** — Integrated editor & enhancements
- **[docs/video/](./docs/video/)** — Video editor & configuration
- **[docs/dmd/](./docs/dmd/)** — DMD display tracking
- **[docs/bam/](./docs/bam/)** — B.A.M. animation engine
- **[docs/polish/](./docs/polish/)** — Graphics & visual enhancements
- **[docs/phases/](./docs/phases/)** — Historical phase documentation
- **[docs/performance/](./docs/performance/)** — Performance tuning & analysis
- **[docs/reviews/](./docs/reviews/)** — Code quality reviews
- **[docs/security/](./docs/security/)** — Security audits & setup
- **[docs/testing/](./docs/testing/)** — Testing guide & resources
- **[docs/user-guides/](./docs/user-guides/)** — Advanced features & file browser
- **[docs/archive/](./docs/archive/)** — Historical analysis & old summaries

---

## 🏗️ Technology Stack

| Component | Technology | Version |
|-----------|-----------|---------|
| Rendering | Three.js | 0.162 |
| Physics | mini-rapier (2D simulation) | internal |
| Build Tool | Vite | 8.1 |
| Language | TypeScript | 5.4 |
| Desktop | Electron | ^41.0.0 |
| Audio | Web Audio API | Native |
| PWA | Service Worker | Native |

---

## 💻 System Requirements

### Web (Browser)
- **Desktop**: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
- **Mobile**: iOS Safari 14+, Chrome Android, Firefox Android
- **Internet**: First load ~10 MB, then offline

### Desktop Apps
- **Windows**: Windows 10+, 180-200 MB RAM (Electron 41 dropped Win 7/8)
- **macOS**: macOS 11+ (Big Sur), 200-250 MB RAM (M1/M2 native)
- **Linux**: 170-250 MB RAM, glibc 2.31+

### Build From Source
- **Node.js**: 20.19+ or 22.12+ (Vite 7 requirement; `npm run install:setup` checks this)
- **npm**: 9+
- **Disk**: ~700 MB for `node_modules`, ~5 MB for the bundled `dist/`

---

## 🎯 Deployment Options

### Option 1: Web (PWA) ⭐
```bash
npm run build
# Deploy dist/ to any web server
# Users install from browser
```
**Cost**: $0 (GitHub Pages free)
**Time**: Instant

### Option 2: Desktop Apps (local build)
```bash
# Builds for the current platform; installers land in release/
npm run electron-build
```
**Cost**: $0 — code-signing certs optional (see Releases below).
**Time**: ~30 minutes for first build, faster after that.

Development installs apply a temporary tar 8 compatibility patch to Electron
Builder's node-gyp. If you installed with `--ignore-scripts`, run
`npm run postinstall` before using the Electron packaging commands. To test a
real header download and addon build locally, run `npm run test:node-gyp-tar`
with Python and the platform's native compiler installed.

### Option 3: Automated Releases (GitHub Actions) ⭐

For a dependency rebuild without publishing a release, manually run **Build &
Release** with source ref `main` and `publish_release=false` (the manual
default). It keeps the existing signing/notarization path and uploads installers
as seven-day workflow artifacts. Publication still requires a matching version
tag; tag-triggered builds continue publishing normally.
The repo is wired to publish a release whenever you push a `v*` tag —
`.github/workflows/build-release.yml` builds Electron for Linux,
macOS, and Windows in parallel and lets `electron-builder` upload the
binaries plus the `latest.yml` / `latest-mac.yml` / `latest-linux.yml`
metadata that the in-app auto-updater consumes.

```bash
# 1. Bump the version (uses semver; commits the change for you)
npm version patch          # 0.20.0 → 0.20.1
# 2. Push the tag
git push origin main --follow-tags
# 3. Watch the workflow at https://github.com/<owner>/<repo>/actions
# 4. Once green, the GitHub Release exists and end-users get an
#    update prompt next time they launch the app.
```

**Cost**: $0 unsigned, $200–400/year for code-signing certs.
**Time**: ~10–15 minutes per release (automatic).

#### Auto-updater & code-signing

The Electron app calls `autoUpdater.checkForUpdatesAndNotify()` on
boot in production builds. It reads `package.json > build > publish`
(currently set to `github` for `haraldweiss/Futurepinballweb`) and
fetches the matching `latest*.yml` from the corresponding GitHub
Release. To point this at a fork, change the `owner` / `repo` fields.

**Without code signing**:
- macOS: gatekeeper warns on first launch (`xattr -cr` clears it).
  Auto-updates work because Apple allows unsigned `latest-mac.yml`
  consumption when the existing app is also unsigned.
- Windows: SmartScreen warns on the installer. The auto-updater on
  Windows will **refuse** an update because the new binary's signature
  doesn't match the running one. Either ship code-signed binaries or
  set `verifyUpdateCodeSignature: false` in the `build > nsis` config
  (less secure — only do this if you understand the trade-off).
- Linux: no signing concept, AppImage/deb work fine.

**With code signing** (recommended for >100 users): set the
following GitHub Actions secrets and the workflow picks them up
automatically — no other changes needed.

| Secret | Purpose |
|--------|---------|
| `CSC_LINK` / `CSC_KEY_PASSWORD` | Windows + macOS signing certs |
| `APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD`, `APPLE_TEAM_ID` | macOS notarization |

   See [docs/guides/DEPLOYMENT_GUIDE.md](./docs/guides/DEPLOYMENT_GUIDE.md) for the full setup.

---

## 🔧 Development

### Project Structure
```
src/
├── main.ts                      # Game entry point
├── window-api.ts                # Typed window global API layer
├── game.ts                      # Game state machine
├── app/                         # Extracted modules
│   ├── responsive-helpers.ts    # Responsive zoom/FOV helpers
│   ├── scene-setup.ts           # THREE.js scene/camera/renderer init
│   ├── post-processing.ts       # EffectComposer + bloom/SSAO/SSR/DOF
│   └── sync-transport.ts        # Unified frame-paced cross-window sync
├── table.ts                     # Table builder barrel
├── table/configs.ts             # Demo table definitions
├── table/scoring.ts             # Scoring logic
├── fpt/                         # FPT parser modules
│   ├── lzo.ts                   # LZO1X decompressor
│   └── media.ts                 # Image/audio extraction
├── fpt-parser.ts                # FPT parser (CFB/OLE2 + main parse)
├── video-manager.ts             # Video playback system
├── integrated-editor.ts         # Table editor
├── backglass.ts                 # Backglass renderer
├── dmd.ts                       # LED display
├── file-browser.ts              # File browser (core + UI + advanced)
├── types/                       # Type declarations
│   └── three.d.ts               # Three.js addon types
└── [other modules]

public/
├── manifest.json                # PWA manifest
├── sw.js                        # Service Worker
├── pwa.js                       # PWA manager
└── icons/                       # App icons

docs/
├── guides/                      # Quick start, deployment, FAQ
├── cabinet/                     # Cabinet/rotation/plunger guides
├── multiscreen/                 # Multi-screen setup
├── fpt/                         # FPT parser documentation
├── phases/                      # Phase-based development docs
└── [other doc categories]

scripts/
├── installer.js                 # One-shot setup
├── start-game.js                # Cross-platform launcher
├── stop-game.js                 # Stop dev server
└── research/                    # Research & analysis scripts

.github/workflows/
└── build-release.yml            # CI/CD pipeline
```

### Build Status
- **Modules**: 56 (optimized)
- **Build Time**: ~1.0 seconds
- **TypeScript**: full strict mode ✓ (strict: true)
- **TypeScript Errors**: 0 ✓
- **Code Size**: ~39K lines
- **VBScript Functions**: 179+
- **Tests**: 859 passing across 38 vitest files
- **Git Commits**: 470+

### Performance
| Metric | Desktop | Tablet | Mobile |
|--------|---------|--------|--------|
| FPS | 60 | 55-60 | 50-60 |
| Memory | 280-350 MB | 200-280 MB | 150-200 MB |
| Bundle | ~568 KB gz | ~568 KB gz | ~568 KB gz |
| Build | 1.15s | — | — |

---

## 🎨 Customization

### Edit Table Configuration
Edit `src/types.ts` to customize:
- Table colors and appearance
- Bumper positions and properties
- Ramp configurations
- Backglass settings
- DMD display settings
- Video event bindings

### Add Custom Videos
See [VIDEO_EDITOR_QUICK_START.md](docs/video/VIDEO_EDITOR_QUICK_START.md):
1. Open integrated editor
2. Click "🎬 Videos" tab
3. Upload videos or use templates
4. Configure event bindings
5. Click "Apply & Save"

### Create New Tables
Use the integrated editor:
1. Select table in startup
2. Click "Editor" button
3. Edit playfield, backglass, DMD
4. Test in preview
5. Apply changes

---

## 🐛 Troubleshooting

### Common Issues

**Web app won't load**
- Clear browser cache (Ctrl+Shift+Delete)
- Check browser console (F12)
- Ensure modern browser (Chrome 90+)

**Desktop app won't start**
- Check system requirements
- Try portable version instead of installer
- Reinstall application

**Videos not playing**
- Check video file format (MP4 recommended)
- Verify video exists at URL path
- Check browser console for errors

**Performance issues**
- Reduce video quality/bitrate
- Lower quality preset in settings
- Close other applications
- Check GPU acceleration enabled

See [DEPLOYMENT_GUIDE.md](docs/guides/DEPLOYMENT_GUIDE.md) for detailed troubleshooting.

---

## 🔒 Security

The active [branch ruleset](https://github.com/haraldweiss/Futurepinballweb/rules/13610208)
blocks deletion and force pushes on `main` and other branches. Its only namespace
exception is `refs/heads/dependabot/**/*`, allowing Dependabot to rebase and
recreate its update branches automatically. The recursive pattern covers nested
npm, pip and GitHub Actions branch paths. Existing administrator bypass permissions
are unchanged; Dependabot has no global bypass on `main`.

The esbuild override references the direct dependency with `$esbuild`, so
Dependabot can update it without an npm `EOVERRIDE` conflict. Keep this reference
when bumping esbuild and regenerate the lockfile; validate the clean install,
TypeScript, tests and production build before merging.

The development dependency override for `global-agent` uses upstream 4.1.3 or later
to remove the unpatched `sprintf-js` dependency (GHSA-hp3w-g68c-fv3c) from
Electron's download tooling. Keep this override until `@electron/get` no longer
requires the vulnerable proxy dependency chain.

User-supplied `.fpt` table files contain VBScript that the engine
transpiles to JS and evaluates. To keep that surface safe:

- **Sandboxed script execution** — every transpiled script runs inside
  a `Proxy` scope that returns `undefined` for any identifier outside
  an explicit allowlist (`Math`, `Date`, `JSON`, `console`,
  `setTimeout`, …). A pre-execution scan rejects scripts that
  reference `fetch`, `XMLHttpRequest`, `eval`, `localStorage`,
  `electronAPI`, `window`, `document.cookie`, location redirects, etc.
  See [src/utils/script-sandbox.ts](./src/utils/script-sandbox.ts).
- **Strict CSP** — Content-Security-Policy is set both via
  `<meta http-equiv>` in the bundled HTML (so it travels with
  Electron `file://` and any static host) and as a response header
  from the production `npm run serve`.
- **Electron hardening** — `sandbox: true`, `webSecurity: true`,
  default-deny permission handler, navigation pinned to the app
  origin, all `window.open` denied.
- **CI** — `.github/workflows/security.yml` runs ESLint security
  plugins, `npm audit`, and a custom XSS test suite on every push.
- **HTML escaping** — all user-controlled strings flowing into
  `innerHTML` go through [src/utils/html-escape.ts](./src/utils/html-escape.ts).

Run a local audit:
```bash
npm run security:check
```

---

## 📊 Project Statistics

- **Total Source Code**: ~39K lines (TypeScript)
- **Source Files**: ~56 (optimized, −25 dead files removed)
- **TypeScript**: full strict mode (`strict: true`) — 0 errors
- **VBScript Functions**: 179+ (142+ game API functions)
- **Extracted Modules**: 4 in `src/app/`, 2 in `src/table/`, 2 in `src/fpt/`
- **Supported Tables**: 6 demo tables (themed, progressive difficulty)
- **Game Events**: 28+ (video-bindable)
- **Git History**: 470+ commits
- **Tests**: 698 across 33 files (+7 new)
- **Documentation**: organised in `docs/` with 15 subdirectories

---

## 🤝 Contributing

### Development Setup
```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Type-check
npx tsc --noEmit

# Build and test
npm run build
npm run preview
```

### Code Guidelines
- Use TypeScript for type safety (strict mode enforced)
- Follow existing code style
- No silent `catch {}` blocks — always log or handle the error
- Prefer module exports over `(window as any).X` globals
- Test changes before commit
- Update documentation

---

## 📝 License

MIT License - See LICENSE file for details

---

## 🙋 Support & Feedback

### Getting Help
- Check documentation files above
- Review GitHub Issues
- Check console for error messages (F12)

### Reporting Bugs
1. Open GitHub Issue
2. Describe the problem
3. Include browser/OS version
4. Provide error message from console

### Suggesting Features
1. Check GitHub Issues
2. Discuss in Discussions tab
3. Provide use case and rationale

---

## 🎉 What's New in v0.20.21 (Code Quality & Strict Mode)

### Code Quality & Type Safety ⭐
- 🔒 **Full TypeScript Strict Mode** — `strict: true` enabled, 101+ errors fixed
- 🧹 **Window API Layer** — 70+ globals consolidated into typed `src/window-api.ts`
- 📋 **Error Handling** — 66 empty `catch {}` blocks now log diagnostics
- 🎯 **0 TypeScript Errors** — Across the entire codebase
- 🚀 **Debug Hygiene** — 27 console.log calls wrapped in DEV-only guards

### Multi-Screen & Cabinet Features 🆕
- 🎮 **Flexible Screen Assignment** — Assign playfield, backglass, or DMD to any screen
- ⚙️ **Per-Screen Resolution Config** — Configure resolution for each display
- 📐 **Cabinet Rotation Modes** — Support for vertical/horizontal/wide/inverted layouts
- 🔄 **Auto-Detection System** — Detects screen count, orientation, and physical layout
- 🚀 **Startup Scripts** — Auto-launch multi-screen setup (Windows, macOS, Linux)
- 📍 **Window Positioning** — Intelligent window placement across displays
- 🔗 **Cross-Window Sync** — Real-time state synchronization via BroadcastChannel

### Graphics Enhancements 🎨
- ✨ **Volumetric Lighting** — Dynamic light rays with quality scaling
- 🌑 **Cascaded Shadow Mapping** — Detailed real-time shadows (per-quality blur)
- 🔍 **Depth of Field** — Dynamic focus & blur
- 🎬 **Film Effects** — Chromatic aberration, vignette, film grain
- 🌟 **Per-Light Bloom** — Individual light bloom control
- 💫 **Advanced Particles** — Emitter system with custom effects
- ⚡ **Motion Blur** — Dynamic scene blur
- 🎨 **Color Grading** — Saturation, contrast & color temperature
- 🔲 **SMAA** — Subpixel Morphological Anti-Aliasing (quality-scalable)
- 🌐 **Procedural Environment Map** — 3-source dynamic reflections
- 🧵 **Anisotropic Filtering** — Max-quality texture sharpening

### Quality & Documentation 📚
- ✅ **Comprehensive Documentation** — 30+ guides & technical references
- 📊 **Code Quality Reviews** — Architecture & efficiency analysis
- 🔒 **CI/CD Pipeline** — GitHub Actions for automated builds
- 📱 **Progressive Enhancement** — Mobile-first responsive design
- 🎯 **Performance Optimization** — 60 FPS on desktop, 50+ on mobile

### Deployment & Distribution 🚀
- 🌐 Progressive Web App (PWA) with offline support
- 📦 Native desktop apps (Windows, macOS, Linux)
- 🤖 Automated releases via GitHub Actions
- 🔄 Transparent auto-updates for all platforms
- 📥 One-click installation

### NAS File Server 🖥️
Lokaler HTTP-Server zum Laden von FPL/FPT/FPM-Dateien vom NAS.

- **Server starten:** `node scripts/nas-file-server.cjs` (Port 4157, CORS enabled)
- **Client:** `connectNAS()` in der Browser-Console → NAS Browser Panel
- **6.267 Dateien:** 635 FPL Libraries, 2.146 FPT Tables, 40 FPM Models
- **NAS-Pfad:** `/Volumes/WindowsBackup/Vpin Backup Atgames 4kP/FuturePinball/`
- **Endpoints:** `/api/health`, `/api/list`, `/api/file`, `/api/search`

---

## 🔗 Links

- **GitHub Repository**: [haraldweiss/Futurepinballweb](https://github.com/haraldweiss/Futurepinballweb)
- **Releases & Downloads**: [Latest Release](https://github.com/haraldweiss/Futurepinballweb/releases)
- **Issues & Bug Reports**: [GitHub Issues](https://github.com/haraldweiss/Futurepinballweb/issues)
- **Discussions**: [GitHub Discussions](https://github.com/haraldweiss/Futurepinballweb/discussions)

---

## 👥 Credits

**Future Pinball Web** is a modern implementation of the classic Future Pinball concept, featuring:
- Original VPX-inspired graphics
- Web/Electron hybrid deployment
- Community-driven development
- Open source contribution

---

**Made with ❤️ by Future Pinball Contributors**

Last Updated: July 28, 2026 | Version 0.24.0 | 859 tests ✅ | 248 modules ✅ | 0 vulnerabilities ✅

---

**🚀 Ready to contribute?** Check out [CONTRIBUTING.md](./CONTRIBUTING.md) or see [GitHub Issues](https://github.com/haraldweiss/Futurepinballweb/issues) for open tasks!

---
## 🌐 More on wolfinisoftware.de
[Visit **wolfinisoftware.de**](https://www.wolfinisoftware.de/) for more news, projects, tools & resources.

## Mitwirken

Pull-Requests sind willkommen. Bitte einmal kurz [`CONTRIBUTING.md`](CONTRIBUTING.md)
lesen — wir nutzen das Developer Certificate of Origin (DCO), Commits müssen
also mit `git commit -s` signiert werden.

## Lizenz

Veröffentlicht unter der [GNU AGPL v3.0](LICENSE) — © 2026 Harald Weiss.

Die AGPL stellt sicher, dass auch netzbasierte Bereitstellungen den Quellcode
ihrer Modifikationen weitergeben müssen. Ideen und Konzepte sind durch keine
Lizenz schützbar.


## Community and maintenance

[Security policy](SECURITY.md) · [Dependency updates](.github/dependabot.yml).

### Compatible dependency refresh (2026-11-10)

Playwright 1.65.0, Rollup 4.68.2 and Vite 8.3.7 update the development and build
tools. Electron remains 43.8.7, Three.js 0.162.0 and TypeScript 5.9.3. The grouped
TypeScript 7 update conflicts with typescript-eslint's supported range below
6.1; the Electron 45 and Three.js 0.187 changes require separate migrations.
Dependabot now groups only minor/patch updates, with Three.js and
electron-updater reviewed individually. Updater changes still require a macOS
arm64 app build before merging. Existing desktop installations need a separately
validated rebuild and distribution to receive application changes.

### Stable Electron security follow-up (2026-11-04)

Electron is pinned to **45.3.2**, whose packaged runtime embeds Node **24.22.2** (verified in the built app). Windows installers are **x64-only**: Electron 44 removed the 32-bit Windows binaries, so the NSIS `ia32` target was dropped on 2026-11-18 and `portable` stays x64; Electron 43 was the last series that supported ia32. The renderer type-checks with **TypeScript 7.0.2** through the `typescript-native` alias while canonical TypeScript 6.0.3 serves typescript-eslint; `npm run audit:dependencies` enforces a clean production audit and an explicitly justified allowlist for development findings. FileList 2.0.2 removes its legacy minimatch dependency without changing the Jake API. Production audit is clean; legacy minimatch 3 findings remain in other packaging dependencies. See [runtime evidence and release limits](docs/security/ELECTRON_RUNTIME_2026-10-25.md). Local unit/type/build/security checks and a packaged macOS demo smoke pass. Existing desktop/cabinet installations need rebuilt distributed packages to receive the runtime patch; no release or cabinet deployment was performed by this change.

### Coding-agent credential safety (2026-11-09)

Local Claude permission rules and saved agent transcripts may contain literal
credentials. Keep them outside Git; shared `.claude/settings.json` must use
variable references rather than secrets. `Secret safety` CI rejects tracked local
agent state and scans introduced commits with Gitleaks, including documentation,
example files, and password-bearing commands. Existing history was audited
separately; this CI job is not a claim that historical credentials are safe.
If a credential was committed, revoke or rotate it before considering the leak
resolved. Do not print secret values in scan logs, reviews, or handoffs.

Dependency maintenance: [2 December 2026 candidate evidence](docs/security-maintenance-2026-12-02.md).


### Dependency maintenance — 15 December 2026

Source `ffd63df0`: web app and three desktop targets regenerated and verified. Deployment evidence and rollback paths are in the dated AGENTS.md handoff and [cross-project report](https://github.com/haraldweiss/wolfini_de_web/blob/main/docs/security-review-2026-12-15.md).


## Instruction maintenance — 2026-12-17

The [agent instructions](AGENTS.md#2026-12-17--documentation-findings-review) now distinguish the incomplete and complete June 21 FPM/FPL research transcriptions. Both records and their original fragment links are preserved, together with unresolved build and release notes. The README video-editor and deployment-guide links now follow their existing locations under `docs/`. Documentation only; no application or cabinet deployment is required.


The December 17 semver advisory is repaired by the reviewed semver 7.8.6
override. Electron-builder's subtree also uses plist >=5.0.1 (locked 5.2.2) for
GHSA-rwwr-mcmf-whxp; production and development audit gates stay enabled.
See the [dependency maintenance handoff](AGENTS.md#2026-12-22--semver-follow-up-repaired-plist-packaging-dependency-patched)
for compatibility limits and regeneration evidence.

The compiler/API split follows Microsoft's supported transition: native
TypeScript7.1.2 checks/builds, TypeScript6 API for ESLint via the compatibility
package. Unused Rollup was removed; Vite uses Rolldown and the supported Node
minimum is retained. Production output is unchanged; [verification](https://github.com/haraldweiss/wolfini_de_web/blob/main/docs/dependency-unblock-2026-12-22.md).
