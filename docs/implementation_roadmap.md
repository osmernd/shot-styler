# Implementation Roadmap

## Shot Styles — Figma Plugin

**Version:** 1.0 MVP  
**Created:** 2026-07-20  
**Derived From:** [PRD.md](file:///c:/Users/usman/inage-styler/docs/PRD.md) · [SRS.md](file:///c:/Users/usman/inage-styler/docs/srs.md) · [Agent.md](file:///c:/Users/usman/inage-styler/docs/agent.md)

---

## Overview

The MVP is divided into **5 phases**, ordered by dependency. Each phase builds on the previous and produces a testable increment. Estimated total effort: **3–4 days** for a single developer.

```mermaid
gantt
    title Shot Styles — MVP Implementation
    dateFormat  YYYY-MM-DD
    axisFormat  %b %d

    section Phase 1 — Scaffold
    Project setup & tooling           :p1a, 2026-07-21, 0.5d
    Plugin manifest & entry points    :p1b, after p1a, 0.5d

    section Phase 2 — Core Engine
    Selection detection               :p2a, after p1b, 0.5d
    Image validation                  :p2b, after p2a, 0.25d
    Counter detection                 :p2c, after p2b, 0.25d
    Paint Style creation              :p2d, after p2c, 0.5d
    Auto-apply style to node          :p2e, after p2d, 0.25d

    section Phase 3 — UI
    HTML/CSS layout                   :p3a, after p2e, 0.5d
    Form inputs & bindings            :p3b, after p3a, 0.25d
    postMessage protocol              :p3c, after p3b, 0.25d

    section Phase 4 — Persistence & Polish
    Client storage (settings)         :p4a, after p3c, 0.25d
    Duplicate detection               :p4b, after p4a, 0.25d
    Notifications & error handling    :p4c, after p4b, 0.25d
    Dark/Light theme support          :p4d, after p4c, 0.25d

    section Phase 5 — Testing & Release
    Manual testing & edge cases       :p5a, after p4d, 0.5d
    Performance validation            :p5b, after p5a, 0.25d
    Packaging & submission            :p5c, after p5b, 0.25d
```

---

## Phase 1 — Project Scaffold

**Goal:** Bootable Figma plugin with empty UI that opens without errors.

### 1.1 Project Setup & Tooling

| Task | Details |
|---|---|
| Initialize repository | `git init`, `.gitignore` (node_modules, dist) |
| Package manager | `npm init`, install dev dependencies |
| TypeScript config | `tsconfig.json` with `strict: true`, target ES2020 |
| Bundler | Configure esbuild or webpack for plugin sandbox + UI iframe |
| Linting | ESLint + Prettier with TypeScript rules |

**Dependencies:**
- `typescript` — language
- `@figma/plugin-typings` — Figma API type definitions
- `esbuild` (or `webpack`) — bundler
- `eslint`, `prettier` — code quality

### 1.2 Plugin Manifest & Entry Points

| File | Purpose |
|---|---|
| `manifest.json` | Plugin metadata: name, id, main, ui, API version |
| `src/code.ts` | Plugin sandbox entry — `figma.showUI()` |
| `src/ui.html` | UI iframe shell — empty container |
| `src/ui.ts` | UI script entry — event listeners |
| `src/ui.css` | Base styles |

**Exit Criteria:**
- Plugin appears in Figma → Plugins → Development.
- Running it opens an empty plugin window.
- No console errors.

---

## Phase 2 — Core Engine (Plugin Sandbox)

**Goal:** Full style-creation pipeline working end-to-end via console/messages (no UI yet).

### 2.1 Selection Detection

| Requirement | Implementation |
|---|---|
| FR-SEL-01 | Read `figma.currentPage.selection` |
| FR-SEL-02 | Filter by supported node types |
| FR-SEL-03 | Recursive GROUP traversal |
| FR-SEL-04 | Silently ignore unsupported types |

**Files:**
- `src/core/selection.ts` — `getEligibleNodes(selection: ReadonlyArray<SceneNode>): SceneNode[]`

### 2.2 Image Validation

| Requirement | Implementation |
|---|---|
| FR-VAL-01–04 | Inspect `node.fills`, filter for `type === 'IMAGE'` |
| FR-VAL-05 | Return `{ valid: SceneNode[], skipped: { node: SceneNode, reason: string }[] }` |
| FR-VAL-06 | Use first IMAGE fill if multiple fills exist |

**Files:**
- `src/core/validation.ts` — `validateImageFills(nodes: SceneNode[]): ValidationResult`

### 2.3 Counter Detection

| Requirement | Implementation |
|---|---|
| FR-NUM-01–04 | Scan `figma.getLocalPaintStyles()`, regex match `{folder}/{baseName} (\d+)` |
| FR-NUM-05–06 | Pad with `String.prototype.padStart()`, overflow to natural number |

**Files:**
- `src/core/counter.ts` — `getNextNumber(folder: string, baseName: string): number`
- `src/core/naming.ts` — `formatStyleName(folder, baseName, number, padding): string`

### 2.4 Paint Style Creation

| Requirement | Implementation |
|---|---|
| FR-STY-01–03 | `figma.createPaintStyle()`, assign `.paints`, set `.name` |
| FR-STY-04 | Set `node.fillStyleId = style.id` |
| FR-STY-05 | Touch no other node properties |

**Files:**
- `src/core/styleCreator.ts` — `createStyleForNode(node, name): PaintStyle`

### 2.5 Pipeline Orchestrator

Chains all modules into the sequential pipeline described in [agent.md §3](file:///c:/Users/usman/inage-styler/docs/agent.md).

**Files:**
- `src/core/pipeline.ts` — `runPipeline(settings: Settings): PipelineResult`

**Exit Criteria:**
- Selecting image nodes and sending a `createStyles` message creates correctly named Paint Styles.
- Styles appear in the Assets panel under the correct folder.
- Counter increments on subsequent runs.
- Non-image nodes are skipped with reasons logged.

---

## Phase 3 — UI Layer

**Goal:** Functional plugin window matching the [SRS §5.1 UI Layout](file:///c:/Users/usman/inage-styler/docs/srs.md).

### 3.1 HTML/CSS Layout

| Element | Implementation |
|---|---|
| Header + Subtitle | Static text block |
| Folder input | `<input type="text">` with label |
| Base Name input | `<input type="text">` with label |
| Next Number | Read-only `<span>` updated via message |
| Padding dropdown | `<select>` with 3 options (2/3/4 digits) |
| Duplicate checkbox | `<input type="checkbox">` with label |
| Create button | `<button>` primary styled |
| Footer | Selection count `<span>` |

**Files:**
- `src/ui.html` — structure
- `src/ui.css` — styling (light + dark base)

### 3.2 Form Inputs & Bindings

| Task | Details |
|---|---|
| Read form values | Collect all inputs on button click |
| Validate inputs | Non-empty folder and baseName |
| Disable button | While no selection or during processing |

**Files:**
- `src/ui.ts` — DOM event handlers, input collection

### 3.3 postMessage Protocol

Implement the full message contract from [agent.md §6](file:///c:/Users/usman/inage-styler/docs/agent.md):

| Direction | Messages |
|---|---|
| UI → Plugin | `createStyles`, `updateSettings`, `requestNextNumber` |
| Plugin → UI | `selectionChange`, `settingsLoaded`, `nextNumber`, `progress`, `complete`, `error` |

**Files:**
- `src/types/messages.ts` — TypeScript interfaces for all message types
- `src/code.ts` — `figma.ui.onmessage` handler
- `src/ui.ts` — `window.onmessage` handler

**Exit Criteria:**
- Plugin window renders all UI elements.
- Clicking "Create Styles" triggers the pipeline and shows a result notification.
- Footer updates with selection count.
- Next number displays correctly.

---

## Phase 4 — Persistence & Polish

**Goal:** Settings persist, duplicates are detected, errors are handled gracefully, and the UI supports both themes.

### 4.1 Client Storage

| Requirement | Implementation |
|---|---|
| FR-SET-01–03 | `figma.clientStorage.getAsync()` / `setAsync()` |
| FR-SET-04 | Save on every input change (debounced) |

**Files:**
- `src/core/storage.ts` — `loadSettings(): Promise<Settings>`, `saveSettings(settings): Promise<void>`

### 4.2 Duplicate Detection

| Requirement | Implementation |
|---|---|
| FR-DUP-01–05 | Build `imageHash → PaintStyle` map, check before creating |

**Files:**
- `src/core/duplicates.ts` — `buildHashMap(): Map<string, PaintStyle>`, `findExistingStyle(hash): PaintStyle | null`

### 4.3 Notifications & Error Handling

| Requirement | Implementation |
|---|---|
| FR-NOT-01–05 | `figma.notify()` with dynamic message |
| FR-ERR-01–04 | try/catch around each node, fallback defaults, no uncaught exceptions |

**Files:**
- `src/core/notifications.ts` — `showResult(result: PipelineResult): void`
- Error handling integrated into `pipeline.ts`

### 4.4 Dark/Light Theme Support

| Requirement | Implementation |
|---|---|
| NFR-ACC-04 | CSS custom properties + Figma theme detection |
| NFR-USA-02 | Test in both modes |

**Files:**
- `src/ui.css` — `:root` and `[data-theme="dark"]` variables

**Exit Criteria:**
- Settings persist after plugin close/reopen.
- Duplicate images are reused when the option is enabled.
- All error scenarios show user-friendly messages.
- UI looks correct in both light and dark mode.

---

## Phase 5 — Testing & Release

**Goal:** Validated, polished plugin ready for submission.

### 5.1 Manual Testing Matrix

| Scenario | Covers |
|---|---|
| Select 1 image node → Create | AC-01 |
| Select 10 image nodes → Create | AC-02 |
| Select mix of image + non-image → Create | AC-03 |
| No selection → Create | AC-04 |
| Run twice → Verify numbering continues | AC-05 |
| Enable duplicate detection → Reuse style | AC-06 |
| Change folder → Close → Reopen → Verify | AC-07 |
| Reach number 999 → Create one more | AC-08 |
| Select 100 images → Time execution | AC-09 |
| Launch plugin → Time to interactive | AC-10 |
| Complete workflow with keyboard only | AC-11 |
| Switch to dark mode → Verify legibility | AC-12 |

### 5.2 Performance Validation

- Benchmark 10 / 100 / 500 image batches against NFR-PERF targets.
- Profile memory usage — ensure sequential processing, no image data buffering.

### 5.3 Packaging & Submission

| Task | Details |
|---|---|
| Build production bundle | Minified JS, inlined CSS |
| Plugin icon & cover | Design assets for Figma Community listing |
| Description & metadata | Community page copy |
| Final manifest review | Correct API version, permissions, name |
| Submit to Figma Community | Via Figma Publisher |

**Exit Criteria:**
- All 12 acceptance criteria pass.
- Performance targets met.
- Plugin submitted and live on Figma Community.

---

## Architecture Overview

```
inage-styler/
├── manifest.json
├── package.json
├── tsconfig.json
├── src/
│   ├── code.ts                  # Plugin sandbox entry
│   ├── ui.html                  # UI iframe
│   ├── ui.ts                    # UI script
│   ├── ui.css                   # Styles
│   ├── types/
│   │   ├── messages.ts          # Message interfaces
│   │   └── settings.ts          # Settings interface
│   └── core/
│       ├── pipeline.ts          # Orchestrator
│       ├── selection.ts         # Node filtering
│       ├── validation.ts        # Image fill checks
│       ├── counter.ts           # Next number detection
│       ├── naming.ts            # Name formatting
│       ├── styleCreator.ts      # PaintStyle creation
│       ├── duplicates.ts        # Hash-based dedup
│       ├── storage.ts           # clientStorage wrapper
│       └── notifications.ts     # figma.notify helper
└── dist/                        # Build output
    ├── code.js
    └── ui.html
```

---

## Risk Register

| # | Risk | Impact | Likelihood | Mitigation |
|---|---|---|---|---|
| R1 | Figma Plugin API changes break functionality | High | Low | Pin API version in manifest; test on each Figma update |
| R2 | Large selections (500+) cause UI freeze | Medium | Medium | Sequential processing; progress messages; yield to event loop |
| R3 | `clientStorage` quota exceeded | Low | Low | Store only primitive settings (< 1 KB total) |
| R4 | Image hash collisions cause false duplicate matches | Low | Very Low | Figma's `imageHash` is content-addressed; collisions are negligible |
| R5 | Group recursion depth causes stack overflow | Medium | Low | Iterative traversal with explicit stack instead of recursion |
