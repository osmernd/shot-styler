# Architecture Overview

This document provides a high-level technical overview of **Shot Styles**. It explains the core architectural patterns, communication protocols, module boundaries, and design trade-offs that power the plugin.

---

## 🏛️ System Architecture & Figma Sandbox Model

Like all modern Figma plugins, Shot Styles operates within a **dual-process architecture** enforced by Figma's security and performance model:

```mermaid
graph TD
    subgraph Sandbox [Figma Sandbox - Main Thread]
        Code[src/code.ts<br>Sandbox Orchestrator]
        Pipeline[src/core/pipeline.ts<br>8-Step Batch Pipeline]
        Core[src/core/*<br>Domain Modules]
        Storage[figma.clientStorage<br>Settings Persistence]
        Doc[figma.root<br>Figma Document DOM]
    end

    subgraph Iframe [UI Presentation Layer - Browser Iframe]
        UI[src/ui.ts<br>UI Controller & State]
        DOM[src/ui.html<br>Awesomic DOM Structure]
        CSS[src/ui.css<br>Design Tokens & Themes]
    end

    UI <-- IPC Message Bridge<br>figma.ui.postMessage ↔ parent.postMessage --> Code
    Code --> Pipeline
    Pipeline --> Core
    Core --> Doc
    Code <--> Storage
```

### 1. The Sandbox (`src/code.ts`)
- **Environment**: Runs on Figma's main JavaScript thread in a restricted sandbox.
- **Capabilities**: Direct access to the Figma Document DOM (`figma.currentPage.selection`, `figma.getLocalPaintStyles()`, `figma.createPaintStyle()`) and local storage (`figma.clientStorage`).
- **Limitations**: No access to browser DOM APIs (`window`, `document`, DOM event listeners).

### 2. The UI Iframe (`src/ui.html`, `src/ui.ts`, `src/ui.css`)
- **Environment**: Runs inside a standard browser iframe.
- **Capabilities**: Full HTML5/DOM access, CSS custom properties, theme media queries (`prefers-color-scheme`), and responsive layouts.
- **Limitations**: No direct access to the Figma Document or official Figma APIs.

### 3. The IPC Message Bridge (`src/types/messages.ts`)
- Communication between the Sandbox and UI occurs strictly via asynchronous message passing (`postMessage`).
- All messages are strongly typed using TypeScript discriminated unions (`UIToPluginMessage` and `PluginToUIMessage`), ensuring runtime reliability and compile-time verification across process boundaries.

---

## 📦 Core Domain Modules (`src/core/`)

To maintain clean separation of concerns, `src/code.ts` acts solely as a message routing orchestrator. All domain logic is decomposed into single-responsibility modules inside `src/core/`:

| Module | Purpose & Key Functions |
|---|---|
| `selection.ts` | **Layer Traversal**: `getEligibleNodes()` traverses selected nodes and layer groups iteratively (using a stack rather than recursion) to collect candidate shapes without stack overflow risks on deeply nested documents. |
| `validation.ts` | **Fill Inspection**: `validateImageFills()` filters candidate shapes for valid `IMAGE` fills, capturing structured skip reasons (e.g., no fills, solid colors, gradient fills, missing image blobs). |
| `counter.ts` | **Number Scanning**: `getNextNumber()` compiles dynamic regular expressions to scan existing Paint Styles across base names and deep folder hierarchies, finding the highest existing index. |
| `naming.ts` | **Style Naming**: `formatStyleName()` applies zero-padded numbering (with overflow support), while `formatFrameStyleName()` cleans and formats names when preserving actual layer names. |
| `groups.ts` | **Tree Parsing**: `getExistingGroups()` scans local Paint Styles, splits `/`-separated folder paths, and constructs an alphabetically sorted hierarchical tree (`GroupNode[]`) for the UI folder browser. |
| `duplicates.ts` | **Hash Matching**: Computes SHA-like byte hashes (`FNV-1a`/buffer hashing) of image fill bytes. Builds an in-memory map of existing styles and current-run creations to instantly identify and reuse identical images. |
| `styleCreator.ts` | **Style Factory**: `createStyleForNode()` instantiates local Paint Styles in Figma, assigns image fills, and automatically applies the style back to the source node (`node.fillStyleId`). |
| `storage.ts` | **Persistence**: Wraps `figma.clientStorage` with error handling and fallback defaults to persist user settings across editing sessions. |
| `notifications.ts` | **Toast Formatting**: Wraps `figma.notify()` to present concise, actionable batch summaries (created, reused, and skipped counts). |
| `pipeline.ts` | **Pipeline Orchestration**: Executes the 8-step conversion workflow, managing intra-run collision detection, progress broadcasting, and error isolation. |

---

## 🔄 The 8-Step Conversion Pipeline

When a user clicks **Create Styles** in the UI, `src/core/pipeline.ts` orchestrates the conversion through an 8-step lifecycle:

```mermaid
sequenceDiagram
    participant UI as UI Iframe (ui.ts)
    participant Pipe as Pipeline (pipeline.ts)
    participant Core as Core Modules
    participant Figma as Figma Document

    UI->>Pipe: postMessage({ type: 'createStyles', settings })
    Note over Pipe: 1. Load Settings & Initialize Run State
    Pipe->>Core: getEligibleNodes() & validateImageFills()
    Core->>Figma: Inspect figma.currentPage.selection
    Figma-->>Core: Valid Nodes with Image Fills
    Note over Pipe: 3. Build Duplicate Hash Map (if enabled)
    Note over Pipe: 4. Scan Existing Styles (for regex counter or collision names)
    
    loop For each valid node (Sequential Processing)
        Pipe->>UI: postMessage({ type: 'progress', current, total })
        Note over Pipe: 5. Resolve Style Name (numbering vs frame name + suffix)
        alt Duplicate Image Found in Hash Map
            Pipe->>Figma: Apply existing styleId to node
            Note over Pipe: 6a. Increment Reused Count
        else Unique Image
            Pipe->>Core: createStyleForNode(node, name)
            Core->>Figma: figma.createPaintStyle() & set fillStyleId
            Note over Pipe: 6b. Increment Created Count & Register Hash
        end
    end

    Note over Pipe: 7. Broadcast Updated Group Tree to UI
    Pipe->>UI: postMessage({ type: 'existingGroups', groups })
    Note over Pipe: 8. Send Completion Summary & Toast Notification
    Pipe->>UI: postMessage({ type: 'complete', created, reused, skipped })
```

---

## 🎨 UI Presentation & Awesomic Design System

The presentation layer (`src/ui.html`, `src/ui.css`, `src/ui.ts`) is designed around an **infrastructure-grade aesthetic** inspired by modern developer tooling:

1. **Achromatic Zinc-Gray Palette**: The interface relies on an obsidian-to-cloud neutral scale (`#09090b` to `#ececee`). Color is deployed exclusively as functional punctuation—specifically a vivid ember orange (`#ff5a00`) for active toggles, badges, and focus rings.
2. **Hairline Elevation**: Drop shadows are replaced entirely by `1px` solid borders, providing crisp visual separation in both Light and Dark modes.
3. **Dynamic Viewport Resizing**: The plugin sandbox dynamically adjusts iframe dimensions via `figma.ui.resize()`. When the user toggles **Use frame names** ON, sequential numbering fields disappear, and the window height smoothly shrinks from `700px` to `550px`.
4. **Interactive Tree Rendering**: `src/ui.ts` receives `ExistingGroupsMessage` from the sandbox and recursively renders collapsible folder nodes (`▼`/`▶`), supporting click-to-select routing, breadcrumb navigation bars, and inline folder creation.

---

## ⚖️ Key Architectural Decisions & Trade-offs

| Decision | Rationale | Trade-off / Mitigation |
|---|---|---|
| **Iterative over Recursive Group Traversal** | Figma documents can contain layers nested dozens of groups deep. Recursive traversal risks exceeding the call stack limit (`RangeError: Maximum call stack size exceeded`). | Implemented explicit iterative stack-based traversal in `selection.ts`, ensuring O(1) stack space regardless of nesting depth. |
| **Sequential Processing over `Promise.all`** | Processing 100+ high-resolution image fills simultaneously via `Promise.all` creates massive memory spikes that can freeze or crash Figma's rendering engine. | Implemented sequential `for...of` loops in `pipeline.ts`. While slightly slower than parallel execution, it guarantees stable memory consumption and allows smooth progress bar updates. |
| **Per-Node Error Isolation (`try/catch`)** | In large batch selections, individual layers may be locked, corrupted, or deleted mid-process. | Wrapped step 5 node conversion in individual `try/catch` blocks. If a single node fails, it is logged and marked as skipped, allowing the remaining 99+ nodes to succeed. |
| **Debounced Settings Persistence (300ms)** | Writing to `figma.clientStorage` on every keystroke in text inputs causes excessive disk I/O and UI stuttering. | Implemented a 300ms debounce timer in `src/ui.ts`. Input changes update local state immediately for snappy previews, but persist to storage only after typing pauses. |
| **Byte Buffer Hashing for Duplicates** | Figma image fills store binary data references (`figma.getImageByHash(fill.imageHash)`). | We leverage Figma's internal image hash strings where available, falling back to fast buffer hashing. This enables instant duplicate identification without expensive image pixel decoding. |
