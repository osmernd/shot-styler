# Dependencies

## Shot Styles — Figma Plugin

**Version:** 2.0 (Phase 6)
**Updated:** 2026-07-26
**Derived From:** [PRD.md](file:///c:/Users/usman/shot-styler/docs/PRD.md) · [SRS.md](file:///c:/Users/usman/shot-styler/docs/srs.md) · [implementation_roadmap.md](file:///c:/Users/usman/shot-styler/docs/implementation_roadmap.md) · [Design.md](file:///c:/Users/usman/shot-styler/docs/Design.md)

---

## Overview

Shot Styles is a **zero-runtime-dependency** Figma plugin. All core logic relies on the Figma Plugin API built into the Figma client. External npm packages are used exclusively at **development time** for type safety, bundling, and code quality tooling.

```
┌─────────────────────────────────┐
│         Figma Client            │
│  ┌───────────────────────────┐  │
│  │  Plugin Sandbox (main)    │  │  ← TypeScript → compiled JS
│  │  figma.* APIs             │  │
│  └────────────┬──────────────┘  │
│               │ postMessage      │
│  ┌────────────▼──────────────┐  │
│  │  UI Frame (iframe)        │  │  ← HTML + CSS + JS (no framework)
│  └───────────────────────────┘  │
└─────────────────────────────────┘
```

No network requests. No external services. Works fully offline.

---

## Platform Dependency

| Dependency | Version | Type | Purpose |
|---|---|---|---|
| **Figma Desktop / Web** | Latest stable | Runtime Platform | Host environment for the plugin |
| **Figma Plugin API** | Latest stable | Runtime API | Canvas access, style creation, storage, notifications |

The plugin requires no minimum OS version beyond what Figma itself supports. It runs identically on macOS, Windows, and in the Figma web app.

---

## Runtime Dependencies

> The plugin has **no npm runtime dependencies**. All capabilities used at runtime are provided natively by the Figma Plugin API.

### Figma Plugin API — Key Surfaces Used

| API Surface | Used For | Files |
|---|---|---|
| `figma.currentPage.selection` | Reading the current node selection | `src/core/selection.ts` |
| `figma.getLocalPaintStyles()` | Scanning existing styles for counter detection and group tree | `src/core/counter.ts`, `src/core/groups.ts` |
| `figma.createPaintStyle()` | Creating new Paint Styles | `src/core/styleCreator.ts` |
| `figma.clientStorage.getAsync()` | Loading persisted user settings | `src/core/storage.ts` |
| `figma.clientStorage.setAsync()` | Saving user settings | `src/core/storage.ts` |
| `figma.notify()` | Showing success / error toast notifications | `src/core/notifications.ts` |
| `figma.showUI()` | Rendering the plugin iframe | `src/code.ts` |
| `figma.ui.onmessage` | Receiving messages from the UI | `src/code.ts` |
| `figma.ui.postMessage()` | Sending messages to the UI | `src/code.ts` |
| `figma.ui.resize()` | Dynamically adjusting plugin window height | `src/code.ts` |
| `figma.closePlugin()` | Closing the plugin programmatically | `src/code.ts` |
| `node.fills` | Reading image fill data from nodes | `src/core/validation.ts` |
| `node.name` | Reading node name for frame name preservation | `src/core/pipeline.ts` |
| `node.fillStyleId` | Applying the created Paint Style to a node | `src/core/styleCreator.ts` |
| `style.paints` | Assigning image paint data to a new style | `src/core/styleCreator.ts` |
| `style.name` | Reading style names for group tree parsing | `src/core/groups.ts` |
| `ImagePaint.imageHash` | Identifying unique images for duplicate detection | `src/core/duplicates.ts` |

---

## Development Dependencies

All packages below are `devDependencies` — they are only needed during development and are **not bundled** into the final plugin output.

### Core Language & Types

| Package | Recommended Version | Purpose |
|---|---|---|
| `typescript` | `^5.4.x` | TypeScript compiler — strict mode enabled |
| `@figma/plugin-typings` | `^1.x` (latest) | Official Figma Plugin API type definitions — required for `figma.*` types |

### Bundler

| Package | Recommended Version | Purpose |
|---|---|---|
| `esbuild` | `^0.21.x` | Fast JS/TS bundler for both plugin sandbox (`code.ts`) and UI (`ui.ts`) |

> **Alternative:** `webpack` + `ts-loader` may be used instead of esbuild. esbuild is preferred for its build speed. Both produce equivalent output.

### Code Quality

| Package | Recommended Version | Purpose |
|---|---|---|
| `eslint` | `^9.x` | Static analysis and linting |
| `@typescript-eslint/parser` | `^7.x` | ESLint TypeScript parser |
| `@typescript-eslint/eslint-plugin` | `^7.x` | TypeScript-specific ESLint rules |
| `prettier` | `^3.x` | Opinionated code formatter |
| `eslint-config-prettier` | `^9.x` | Disables ESLint rules that conflict with Prettier |

---

## Dependency Installation

```bash
npm install --save-dev \
  typescript \
  @figma/plugin-typings \
  esbuild \
  eslint \
  @typescript-eslint/parser \
  @typescript-eslint/eslint-plugin \
  prettier \
  eslint-config-prettier
```

### Expected `package.json` shape

```json
{
  "name": "shot-styles",
  "version": "1.0.0",
  "description": "A Figma plugin that automatically converts selected image fills into reusable Paint Styles with sequential naming.",
  "type": "commonjs",
  "main": "dist/code.js",
  "scripts": {
    "build": "node build.js",
    "watch": "node build.js --watch",
    "lint": "eslint src --ext .ts",
    "format": "prettier --write src"
  },
  "devDependencies": {
    "@figma/plugin-typings": "^1.x",
    "@typescript-eslint/eslint-plugin": "^7.x",
    "@typescript-eslint/parser": "^7.x",
    "esbuild": "^0.21.x",
    "eslint": "^9.x",
    "eslint-config-prettier": "^9.x",
    "prettier": "^3.x",
    "typescript": "^5.4.x"
  }
}
```

---

## TypeScript Configuration

The plugin requires a `tsconfig.json` configured for strict TypeScript and the Figma typings:

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "lib": ["ES2020"],
    "module": "CommonJS",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitAny": true,
    "skipLibCheck": true,
    "outDir": "./dist",
    "rootDir": "./src",
    "typeRoots": ["./node_modules/@figma/plugin-typings"]
  },
  "include": ["src/**/*.ts"],
  "exclude": ["node_modules", "dist"]
}
```

---

## Build Configuration (esbuild)

The plugin requires two separate bundles — one for the plugin sandbox and one for the UI:

```js
// build.js
const esbuild = require('esbuild');

// Plugin sandbox bundle
esbuild.build({
  entryPoints: ['src/code.ts'],
  bundle: true,
  outfile: 'dist/code.js',
  platform: 'browser',
  target: 'es2020',
  minify: process.env.NODE_ENV === 'production',
});

// UI bundle (inlined into ui.html)
esbuild.build({
  entryPoints: ['src/ui.ts'],
  bundle: true,
  outfile: 'dist/ui.js',
  platform: 'browser',
  target: 'es2020',
  minify: process.env.NODE_ENV === 'production',
});
```

---

## Dependency Graph (Internal Modules)

```
src/code.ts (entry)
├── src/types/messages.ts
├── src/types/settings.ts
├── src/core/groups.ts              # Phase 6: group tree parser
└── src/core/pipeline.ts
    ├── src/core/selection.ts
    ├── src/core/validation.ts
    ├── src/core/counter.ts          # Updated: deep-nesting aware regex
    │   └── src/core/naming.ts       # Updated: frame name + sequential modes
    ├── src/core/styleCreator.ts
    ├── src/core/duplicates.ts
    ├── src/core/storage.ts          # Updated: new settings fields
    └── src/core/notifications.ts

src/ui.ts (entry)
└── src/types/messages.ts
```

All internal modules are isolated by concern and have no circular dependencies.

### Phase 6 Additions

| Module | Purpose | Dependencies |
|---|---|---|
| `src/core/groups.ts` | Parse existing Paint Style names into a hierarchical group tree | `figma.getLocalPaintStyles()` |

---

## UI Runtime Dependencies

> The plugin UI has one external font dependency loaded via CDN.

| Dependency | Source | Type | Purpose |
|---|---|---|---|
| **DM Sans** | Google Fonts CDN | Font | Primary font family for all UI text (substitute for Cosmica). Loaded via `@import` in the HTML `<head>`. |

Fallback font stack ensures the UI remains functional if the CDN is unavailable: `'DM Sans', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`.

---

## Excluded Dependencies

The following tools and frameworks are **intentionally excluded**:

| Excluded | Reason |
|---|---|
| React / Vue / Svelte | No component framework needed — UI is a simple single-screen form |
| Webpack | esbuild provides equivalent output with significantly faster builds |
| Jest / Vitest | Unit testing is out of MVP scope; manual testing matrix covers acceptance criteria |
| Axios / Fetch wrappers | Plugin makes no network requests |
| CSS preprocessors (Sass, PostCSS) | Vanilla CSS with custom properties is sufficient for the single-screen UI |
| Figma Plugin DS / UI2 component libraries | Custom minimal CSS keeps bundle size small and avoids version drift |

---

## Version Pinning Strategy

| Concern | Strategy |
|---|---|
| Figma Plugin API | Set `"api"` field in `manifest.json` to the API version tested against |
| npm devDependencies | Use `^` semver ranges; lock via `package-lock.json` |
| Node.js | Minimum Node 18 LTS (required by esbuild `^0.21`) |

---

## Security Notes

- **No runtime npm dependencies** means zero supply-chain attack surface at runtime.
- The plugin has **no network access** beyond loading the DM Sans font from Google Fonts CDN in the UI iframe. All data is confined to the local Figma file and `clientStorage`.
- No user credentials, API keys, or sensitive data are handled.
- `clientStorage` holds only primitive settings (folder name, base name, padding, flags, useFrameNames, targetGroup) — well under the 1 KB budget.
- The Google Fonts CDN load is a read-only font fetch with no data sent to the server.
