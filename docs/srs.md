# Software Requirements Specification (SRS)

## Shot Styles — Figma Plugin

**Version:** 1.0  
**Date:** 2026-07-20  
**Status:** Draft  
**Derived From:** [PRD.md](file:///c:/Users/usman/inage-styler/docs/PRD.md)

---

## 1. Introduction

### 1.1 Purpose

This Software Requirements Specification defines the complete set of functional and non-functional requirements for **Shot Styles**, a Figma plugin that automates the creation of reusable Paint Styles from selected image layers.

### 1.2 Scope

Shot Styles operates within the Figma Plugin API environment. It processes user-selected nodes on a Figma canvas, validates them for image fills, creates sequentially-named Paint Styles organized into folders, and applies those styles back to the originating nodes. The plugin requires no network access and runs entirely within the Figma client.

### 1.3 Definitions & Acronyms

| Term | Definition |
|---|---|
| **Paint Style** | A reusable Figma style that stores paint properties (solid, gradient, or image fills) and can be applied to multiple layers. |
| **Image Paint** | A specific paint type in Figma where the fill is a raster image (PNG, JPG, etc.). |
| **Node** | Any layer or object on the Figma canvas (e.g., Rectangle, Frame, Component). |
| **Image Hash** | A unique identifier assigned by Figma to each distinct image stored in the file (`ImagePaint.imageHash`). |
| **Client Storage** | Figma's `figma.clientStorage` API — a key-value store persisted locally per plugin per user. |
| **Padding** | The number of zero-padded digits used in sequential numbering (e.g., `001` = 3-digit padding). |

### 1.4 References

- Figma Plugin API Documentation
- [PRD.md](file:///c:/Users/usman/inage-styler/docs/PRD.md)
- [agent.md](file:///c:/Users/usman/inage-styler/docs/agent.md)

---

## 2. Overall Description

### 2.1 Product Perspective

Shot Styles is a standalone Figma plugin with no external dependencies. It runs inside the Figma desktop and web applications via the official Plugin API. The plugin consists of two runtime contexts:

1. **Plugin Sandbox** (main thread) — TypeScript code with access to the Figma document model and `figma.*` APIs.
2. **UI Frame** (iframe) — An HTML/CSS/JS interface rendered inside a Figma plugin window, communicating with the sandbox via `postMessage`.

### 2.2 Product Features Summary

| # | Feature | MVP |
|---|---|---|
| F1 | Multi-node selection detection | ✅ |
| F2 | Image fill validation & filtering | ✅ |
| F3 | Automatic Paint Style creation | ✅ |
| F4 | Sequential numbering with counter detection | ✅ |
| F5 | Folder-based style organization | ✅ |
| F6 | Duplicate image detection & reuse | ✅ |
| F7 | Auto-apply created style to source node | ✅ |
| F8 | Persistent user settings | ✅ |
| F9 | Summary notifications | ✅ |
| F10 | Batch rename existing styles | ❌ |
| F11 | Export to CSV/JSON | ❌ |
| F12 | AI-powered image naming | ❌ |
| F13 | Auto-categorization by image type | ❌ |
| F14 | Style manager (search, merge, delete) | ❌ |
| F15 | Reverse lookup (image → style) | ❌ |
| F16 | Team library sync | ❌ |

### 2.3 User Classes

| User Class | Description | Priority |
|---|---|---|
| UI/Product/UX Designers | Create and maintain design files with many images. | Primary |
| Design System Teams | Manage large-scale component and style libraries. | Primary |
| Marketing/Presentation Designers | Import many images for promotional and deck work. | Secondary |
| Freelancers & Agencies | Work across multiple projects requiring organized assets. | Secondary |

### 2.4 Operating Environment

- **Platform:** Figma Plugin API (latest stable version)
- **Runtime:** Figma Desktop App (macOS, Windows) and Figma Web App (modern browsers)
- **Language:** TypeScript (compiled to JavaScript)
- **Storage:** `figma.clientStorage` (local, per-user, per-plugin)
- **Network:** None required — fully offline

### 2.5 Constraints

- Must conform to the Figma Plugin API sandbox restrictions.
- No access to the local file system.
- No network requests.
- UI must render inside a fixed-size Figma plugin window.
- Must not modify nodes outside the user's current selection.

### 2.6 Assumptions

- The user has at least one node selected before running the plugin.
- Selected nodes may or may not contain image fills.
- The Figma file may already contain previously created Paint Styles from earlier runs.

---

## 3. Functional Requirements

### 3.1 Selection Detection

| ID | Requirement | Priority |
|---|---|---|
| **FR-SEL-01** | The plugin SHALL read the current `figma.currentPage.selection` when the user triggers style creation. | Must |
| **FR-SEL-02** | The plugin SHALL support the following node types: `RECTANGLE`, `FRAME`, `COMPONENT`, `INSTANCE`, `GROUP`, and geometric shape nodes (`ELLIPSE`, `POLYGON`, `STAR`, `LINE`, `VECTOR`). | Must |
| **FR-SEL-03** | The plugin SHALL recursively traverse `GROUP` nodes to find child nodes with image fills. | Must |
| **FR-SEL-04** | The plugin SHALL ignore node types not listed in FR-SEL-02 without producing an error. | Must |
| **FR-SEL-05** | The plugin SHALL display the count of currently selected nodes in the UI footer (e.g., "12 selected"). | Must |
| **FR-SEL-06** | The plugin SHALL update the selection count in real-time as the user changes their selection. | Should |

---

### 3.2 Image Validation

| ID | Requirement | Priority |
|---|---|---|
| **FR-VAL-01** | The plugin SHALL inspect the `fills` property of each eligible node. | Must |
| **FR-VAL-02** | A node SHALL be considered valid if it contains at least one fill of type `IMAGE`. | Must |
| **FR-VAL-03** | The plugin SHALL skip nodes that contain only Solid, Gradient, or Video fills. | Must |
| **FR-VAL-04** | The plugin SHALL skip nodes with an empty `fills` array or no `fills` property. | Must |
| **FR-VAL-05** | The plugin SHALL record the skip reason for each skipped node (e.g., "No image fill"). | Must |
| **FR-VAL-06** | For nodes with multiple fills, the plugin SHALL use the first `IMAGE` type fill encountered. | Should |

---

### 3.3 Paint Style Creation

| ID | Requirement | Priority |
|---|---|---|
| **FR-STY-01** | For each valid node, the plugin SHALL call `figma.createPaintStyle()` to create a new Paint Style. | Must |
| **FR-STY-02** | The plugin SHALL assign the node's Image Paint (including `imageHash`, `scaleMode`, and other properties) to the new style's `paints` array. | Must |
| **FR-STY-03** | The created style name SHALL follow the format: `{folder}/{baseName} {paddedNumber}`. | Must |
| **FR-STY-04** | If auto-apply is enabled, the plugin SHALL replace the node's local fill with a reference to the newly created Paint Style via `node.fillStyleId`. | Must |
| **FR-STY-05** | The plugin SHALL NOT modify any properties of the node other than its fill style reference. | Must |

---

### 3.4 Sequential Numbering

| ID | Requirement | Priority |
|---|---|---|
| **FR-NUM-01** | The plugin SHALL scan all local Paint Styles (`figma.getLocalPaintStyles()`) for names matching the pattern `{folder}/{baseName} {number}`. | Must |
| **FR-NUM-02** | The plugin SHALL extract the numeric suffix from all matching style names and determine the highest existing number. | Must |
| **FR-NUM-03** | The next style created SHALL use `highestExistingNumber + 1` as its number. | Must |
| **FR-NUM-04** | If no matching styles exist, numbering SHALL start at `1`. | Must |
| **FR-NUM-05** | Numbers SHALL be zero-padded according to the user's padding setting (2, 3, or 4 digits). | Must |
| **FR-NUM-06** | When the number exceeds the maximum representable by the padding (e.g., >999 for 3-digit padding), the plugin SHALL use the natural number without zero-padding (e.g., `1000`). | Must |
| **FR-NUM-07** | The plugin SHALL display the next number (read-only) in the UI before the user triggers creation. | Must |

---

### 3.5 Folder Organization

| ID | Requirement | Priority |
|---|---|---|
| **FR-FLD-01** | The default folder name SHALL be `"Picture"`. | Must |
| **FR-FLD-02** | The user SHALL be able to change the folder name via an input field in the UI. | Must |
| **FR-FLD-03** | The folder name SHALL be prepended to the style name using the Figma path separator `/` (e.g., `Picture/Shot 001`). | Must |
| **FR-FLD-04** | The plugin SHALL persist the user's custom folder name across sessions. | Must |

---

### 3.6 Duplicate Detection

| ID | Requirement | Priority |
|---|---|---|
| **FR-DUP-01** | The plugin SHALL provide a toggleable "Reuse existing image styles" option. | Must |
| **FR-DUP-02** | When enabled, the plugin SHALL compare the `imageHash` of each selected node's Image Paint against the `imageHash` values in all existing local Paint Styles. | Must |
| **FR-DUP-03** | If a matching existing style is found, the plugin SHALL apply that style to the node instead of creating a new one. | Must |
| **FR-DUP-04** | Reused styles SHALL NOT increment the sequential counter. | Must |
| **FR-DUP-05** | The plugin SHALL persist the duplicate detection setting across sessions. | Must |

---

### 3.7 User Settings

| ID | Requirement | Priority |
|---|---|---|
| **FR-SET-01** | The plugin SHALL persist the following settings using `figma.clientStorage`: folder name, base name, padding digits, duplicate detection toggle, and auto-apply toggle. | Must |
| **FR-SET-02** | On plugin launch, the plugin SHALL load previously saved settings and populate the UI fields. | Must |
| **FR-SET-03** | If no saved settings exist, the plugin SHALL use the following defaults: folder = `"Picture"`, baseName = `"Shot"`, padding = `3`, duplicateDetection = `false`, autoApply = `true`. | Must |
| **FR-SET-04** | Settings SHALL be saved whenever the user modifies a value in the UI. | Should |

---

### 3.8 Notifications & Reporting

| ID | Requirement | Priority |
|---|---|---|
| **FR-NOT-01** | On successful completion, the plugin SHALL display a notification: `"Created {N} Paint Styles"`. | Must |
| **FR-NOT-02** | If some nodes were skipped, the plugin SHALL display: `"Created {N}, Skipped {M}"`. | Must |
| **FR-NOT-03** | If no valid nodes were found, the plugin SHALL display: `"No image layers found in selection."` | Must |
| **FR-NOT-04** | If no nodes are selected at all, the plugin SHALL display: `"Select at least one image layer."` | Must |
| **FR-NOT-05** | Notifications SHALL use `figma.notify()` for in-canvas feedback. | Should |

---

### 3.9 Error Handling

| ID | Requirement | Priority |
|---|---|---|
| **FR-ERR-01** | If `figma.createPaintStyle()` throws an error for a specific node, the plugin SHALL skip that node, increment the skipped count, and continue processing remaining nodes. | Must |
| **FR-ERR-02** | If `figma.clientStorage` read fails, the plugin SHALL fall back to default settings without blocking. | Must |
| **FR-ERR-03** | If `figma.clientStorage` write fails, the plugin SHALL log a console warning but not interrupt the user. | Should |
| **FR-ERR-04** | The plugin SHALL NOT throw uncaught exceptions that crash the plugin window. | Must |

---

### 3.10 Frame Name Preservation (Phase 6)

| ID | Requirement | Priority |
|---|---|---|
| **FR-FRN-01** | The plugin SHALL provide a toggleable "Use frame names" option in the UI. | Must |
| **FR-FRN-02** | When enabled, the plugin SHALL use the selected node's `name` property as the style name instead of the `{baseName} {paddedNumber}` format. | Must |
| **FR-FRN-03** | When enabled, the folder prefix SHALL still be applied. The resulting name format SHALL be `{folder}/{nodeName}`. | Must |
| **FR-FRN-04** | When enabled, the UI SHALL hide the "Style Name", "Next Number", and "Padding" fields since they are not applicable. | Must |
| **FR-FRN-05** | If two or more nodes share the same name within a single run, the plugin SHALL append a collision suffix: ` (2)`, ` (3)`, etc. The first occurrence receives no suffix. | Must |
| **FR-FRN-06** | Collision detection SHALL also check against existing local Paint Styles with the same `{folder}/{nodeName}` path. | Must |
| **FR-FRN-07** | The plugin SHALL persist the "Use frame names" toggle state across sessions. | Must |

---

### 3.11 Group Browser (Phase 6)

| ID | Requirement | Priority |
|---|---|---|
| **FR-GRP-01** | On plugin launch, the plugin SHALL scan `figma.getLocalPaintStyles()` and parse the `/`-separated names into a hierarchical group tree. | Must |
| **FR-GRP-02** | The UI SHALL display the group tree in a scrollable panel with folder icons (📁) for groups and image icons (🖼️) for leaf styles. | Must |
| **FR-GRP-03** | Groups with children SHALL display expand/collapse chevrons. Clicking the chevron SHALL toggle the visibility of child groups. | Must |
| **FR-GRP-04** | Clicking a group item SHALL select it as the target folder path for new styles, updating the breadcrumb display. | Must |
| **FR-GRP-05** | The UI SHALL display a breadcrumb of the currently selected group path below the group browser panel. Clicking a breadcrumb segment SHALL navigate up to that level. | Should |
| **FR-GRP-06** | The group browser SHALL include a "+ New folder…" action that, when clicked, presents an inline text input for creating a new folder. | Must |
| **FR-GRP-07** | The inline "New folder" input SHALL accept `/` characters to create deep-nested paths in a single action. | Must |
| **FR-GRP-08** | When no existing groups exist, the group browser SHALL display a friendly empty state message: "No style groups yet — create styles to see your groups here". | Must |
| **FR-GRP-09** | The group tree SHALL refresh automatically after style creation completes. | Should |
| **FR-GRP-10** | The plugin SHALL persist the last selected target group path across sessions. | Should |

---

### 3.12 Deep Nesting (Phase 6)

| ID | Requirement | Priority |
|---|---|---|
| **FR-NEST-01** | The folder input field SHALL accept `/` characters to define multi-level folder paths (e.g., `Marketing/Social/Instagram/Stories`). | Must |
| **FR-NEST-02** | The plugin SHALL support arbitrarily deep nesting — no hard limit on the number of `/`-separated segments. | Must |
| **FR-NEST-03** | When the folder path contains `/`, the UI SHALL display a breadcrumb preview of the parsed path below the input. | Should |
| **FR-NEST-04** | When the nesting depth exceeds 5 levels, the UI SHALL display a non-blocking visual warning (helper text) advising caution. | Should |
| **FR-NEST-05** | The counter detection module SHALL correctly handle deep-nested folder paths when scanning for existing style numbers. | Must |
| **FR-NEST-06** | Both the folder input and the group browser "New folder" action SHALL support `/` for creating nested paths. | Must |

---

## 4. Non-Functional Requirements

### 4.1 Performance

| ID | Requirement | Target |
|---|---|---|
| **NFR-PERF-01** | Processing 10 images | < 100 ms |
| **NFR-PERF-02** | Processing 100 images | < 1 second |
| **NFR-PERF-03** | Processing 500 images | < 5 seconds |
| **NFR-PERF-04** | Plugin startup (UI render + settings load) | < 500 ms |
| **NFR-PERF-05** | The plugin SHALL process nodes sequentially to minimize peak memory usage. | — |

### 4.2 Reliability

| ID | Requirement |
|---|---|
| **NFR-REL-01** | Zero duplicate style names SHALL be produced within a single file. |
| **NFR-REL-02** | Sequential numbering SHALL be consistent and gap-free within a single run. |
| **NFR-REL-03** | The plugin SHALL not corrupt existing Paint Styles or other document data. |

### 4.3 Usability

| ID | Requirement |
|---|---|
| **NFR-USA-01** | The primary workflow SHALL be completable in a single click after initial configuration. |
| **NFR-USA-02** | The UI SHALL render correctly in both Figma Light Mode and Dark Mode. |
| **NFR-USA-03** | All interactive elements SHALL have visible focus states for keyboard navigation. |
| **NFR-USA-04** | Click targets SHALL meet a minimum size of 32×32 pixels. |

### 4.4 Accessibility

| ID | Requirement |
|---|---|
| **NFR-ACC-01** | The UI SHALL be fully navigable via keyboard (Tab, Enter, Escape, Arrow keys). |
| **NFR-ACC-02** | All form inputs SHALL have associated labels. |
| **NFR-ACC-03** | Color contrast ratios SHALL meet WCAG 2.1 AA (minimum 4.5:1 for text). |
| **NFR-ACC-04** | The UI SHALL support both light and dark themes. |

### 4.5 Security

| ID | Requirement |
|---|---|
| **NFR-SEC-01** | The plugin SHALL NOT make any network requests (except loading DM Sans from Google Fonts CDN in the UI iframe). |
| **NFR-SEC-02** | The plugin SHALL NOT access the user's file system. |
| **NFR-SEC-03** | The plugin SHALL NOT read or modify nodes outside the current user selection. |

### 4.6 Maintainability

| ID | Requirement |
|---|---|
| **NFR-MNT-01** | The codebase SHALL be written in TypeScript with strict type checking enabled. |
| **NFR-MNT-02** | Plugin sandbox logic and UI logic SHALL be separated into distinct modules. |
| **NFR-MNT-03** | All message types exchanged between sandbox and UI SHALL be defined as TypeScript interfaces. |

### 4.7 UX Polish (Phase 6)

| ID | Requirement |
|---|---|
| **NFR-UXP-01** | The UI SHALL use the Awesomic-inspired zinc-gray monochrome palette with ember orange (`#ff5a00`) as the sole chromatic accent. |
| **NFR-UXP-02** | The UI SHALL use DM Sans (Google Fonts) as the single font family across all typographic roles. |
| **NFR-UXP-03** | All content surfaces SHALL use 1px hairline borders (`#ececee` in light mode) for elevation — no `box-shadow` on cards or panels. |
| **NFR-UXP-04** | All visible containers SHALL use generous border-radius: 12px for panels, 8px for inputs/buttons, 10000px for pill shapes. |
| **NFR-UXP-05** | Interactive elements SHALL have micro-animations: toggle bounce, expand/collapse slide, button hover brightness, status bar slide-in. |
| **NFR-UXP-06** | All animations SHALL respect `@media (prefers-reduced-motion: reduce)` by reducing durations to 0ms. |
| **NFR-UXP-07** | Contextual helper text SHALL appear below the "Use frame names" toggle and the folder input to guide users. |
| **NFR-UXP-08** | The toggle control SHALL use `role="switch"` and `aria-checked` for accessibility. |
| **NFR-UXP-09** | The group browser SHALL be keyboard-navigable using Arrow keys (up/down to move, right to expand, left to collapse, Enter to select). |

---

## 5. Interface Requirements

### 5.1 UI Layout

The plugin window SHALL contain the following elements in top-to-bottom order:

| # | Element | Type | Description |
|---|---|---|---|
| 1 | **Header** | Text | Plugin name: "Shot Styles" |
| 2 | **Subtitle** | Text | "Create reusable Paint Styles" |
| 3 | **Use Frame Names Toggle** | Toggle switch | Label: "Use frame names". Default: OFF. When ON, hides elements 6, 7, 8. *(Phase 6)* |
| 4 | **Target Group Browser** | Tree panel | Scrollable tree of existing style groups with 📁/🖼️ icons. Includes "+ New folder…" action. *(Phase 6)* |
| 5 | **Folder Input** | Text field | Label: "Folder". Default: "Picture". Accepts `/` for deep nesting. |
| 6 | **Base Name Input** | Text field | Label: "Style Name". Default: "Shot". *Hidden when toggle ON.* |
| 7 | **Starting Number** | Read-only text | Label: "Next". Displays the next number (e.g., "016"). *Hidden when toggle ON.* |
| 8 | **Padding Dropdown** | Select | Options: "2 digits", "3 digits", "4 digits". Default: "3 digits". *Hidden when toggle ON.* |
| 9 | **Duplicate Checkbox** | Checkbox | Label: "Reuse existing image styles". Default: unchecked. |
| 10 | **Create Button** | Primary button | Label: "Create Styles". Dark filled (#09090b). |
| 11 | **Status Bar** | Text | Processing/success/error messages. |
| 12 | **Footer** | Text | Displays: "{N} selected". |

### 5.2 UI → Plugin Messages

| Message Type | Payload | When |
|---|---|---|
| `createStyles` | `{ folder, baseName, padding, duplicateDetection, autoApply, useFrameNames }` | User clicks "Create Styles". |
| `updateSettings` | `{ key: string, value: any }` | User changes a setting in the UI. |
| `requestNextNumber` | `{ folder, baseName }` | UI requests the current next number. |
| `requestGroups` | `{}` | UI requests a refresh of existing groups. *(Phase 6)* |

### 5.3 Plugin → UI Messages

| Message Type | Payload | When |
|---|---|---|
| `selectionChange` | `{ count: number }` | User changes selection in Figma. |
| `settingsLoaded` | `{ folder, baseName, padding, duplicateDetection, autoApply, useFrameNames, targetGroup }` | Plugin initializes and loads stored settings. |
| `nextNumber` | `{ next: number, formatted: string }` | After counter detection completes. |
| `progress` | `{ current: number, total: number }` | During style creation (for large batches). |
| `complete` | `{ created: number, skipped: number, reused: number, reasons: string[] }` | Pipeline finishes. |
| `error` | `{ message: string }` | Unrecoverable error. |
| `existingGroups` | `{ groups: GroupNode[] }` | Sends the parsed group tree to the UI. *(Phase 6)* |

---

## 6. Data Requirements

### 6.1 Persistent Data (figma.clientStorage)

| Key | Type | Default | Constraints |
|---|---|---|---|
| `folder` | `string` | `"Picture"` | Non-empty. Max 100 characters. Accepts `/` for deep nesting. |
| `baseName` | `string` | `"Shot"` | Non-empty. Max 100 characters. |
| `padding` | `number` | `3` | One of: `2`, `3`, `4`. |
| `duplicateDetection` | `boolean` | `false` | — |
| `autoApply` | `boolean` | `true` | — |
| `useFrameNames` | `boolean` | `false` | *(Phase 6)* |
| `targetGroup` | `string` | `""` | Empty = use folder input value. *(Phase 6)* |

### 6.2 Runtime Data

| Data | Source | Lifecycle |
|---|---|---|
| Current selection | `figma.currentPage.selection` | Read on each trigger; not cached. |
| Existing Paint Styles | `figma.getLocalPaintStyles()` | Read on each trigger for counter detection, duplicate checking, and group tree building. |
| Created styles (current run) | Internal array | Exists only during a single pipeline execution. |
| Group tree | Parsed from existing Paint Styles | Rebuilt on init and after each pipeline run. *(Phase 6)* |
| Name collision tracker | Internal `Map<string, number>` | Tracks frame name usage counts during a run. *(Phase 6)* |

---

## 7. Traceability Matrix

| PRD Section | SRS Requirements |
|---|---|
| §5.1 Selection Detection | FR-SEL-01 through FR-SEL-06 |
| §5.2 Image Validation | FR-VAL-01 through FR-VAL-06 |
| §5.3 Style Creation | FR-STY-01 through FR-STY-05 |
| §5.4 Automatic Naming | FR-NUM-01 through FR-NUM-07 |
| §5.5 Folder Structure | FR-FLD-01 through FR-FLD-04 |
| §5.6 Counter Detection | FR-NUM-01 through FR-NUM-04 |
| §5.7 Duplicate Detection | FR-DUP-01 through FR-DUP-05 |
| §5.8 Apply Newly Created Style | FR-STY-04 |
| §5.9 Frame Name Preservation | FR-FRN-01 through FR-FRN-07 |
| §5.10 Group Browser | FR-GRP-01 through FR-GRP-10 |
| §5.11 Deep Nesting | FR-NEST-01 through FR-NEST-06 |
| §5.12 Friendly UX Polish | NFR-UXP-01 through NFR-UXP-09 |
| §6 UI Requirements | §5.1 (UI Layout) |
| §7 Settings | FR-SET-01 through FR-SET-04 |
| §8 Error Handling | FR-ERR-01 through FR-ERR-04 |
| §9 Notifications | FR-NOT-01 through FR-NOT-05 |
| §10 Performance | NFR-PERF-01 through NFR-PERF-05 |
| §11 Accessibility | NFR-ACC-01 through NFR-ACC-04 |
| §13 Technical Requirements | §2.4 (Operating Environment), NFR-MNT-01 through NFR-MNT-03 |
| §14 Non-Functional Requirements | NFR-REL-01 through NFR-REL-03, NFR-SEC-01 through NFR-SEC-03 |

---

## 8. Acceptance Criteria

### 8.1 Core Workflow

| # | Criterion | Pass Condition |
|---|---|---|
| AC-01 | Single image selection | Selecting 1 node with an image fill and clicking "Create Styles" produces exactly 1 new Paint Style with the correct name and applied to the node. |
| AC-02 | Multi-image selection | Selecting 10 nodes with image fills produces 10 sequentially numbered Paint Styles. |
| AC-03 | Mixed selection | Selecting 5 image nodes and 3 non-image nodes produces 5 styles and reports 3 skipped. |
| AC-04 | Empty selection | Clicking "Create Styles" with nothing selected shows the error: "Select at least one image layer." |
| AC-05 | Counter continuity | After creating styles 001–005, a subsequent run starts at 006. |
| AC-06 | Duplicate reuse | With duplicate detection ON, selecting a node whose image already has a style reuses the existing style. |
| AC-07 | Settings persistence | Changing the folder to "Marketing", closing and reopening the plugin, shows "Marketing" as the folder. |
| AC-08 | Padding overflow | With 3-digit padding and existing style 999, the next style is named `1000` (no crash, no duplicate). |

### 8.2 Performance

| # | Criterion | Pass Condition |
|---|---|---|
| AC-09 | 100-image batch | Processing 100 selected image nodes completes in under 1 second. |
| AC-10 | Plugin startup | Plugin window is fully rendered and interactive within 500 ms of launch. |

### 8.3 Accessibility

| # | Criterion | Pass Condition |
|---|---|---|
| AC-11 | Keyboard-only workflow | The entire create-styles workflow can be completed using only Tab, Enter, and Escape keys. |
| AC-12 | Dark mode | All UI elements are legible and correctly styled in Figma's dark mode. |

### 8.4 Phase 6 — Frame Name Preservation

| # | Criterion | Pass Condition |
|---|---|---|
| AC-13 | Frame name toggle ON | With toggle ON, selecting a frame named "hero-banner" with folder "Marketing" creates style `Marketing/hero-banner`. |
| AC-14 | Name collision | With toggle ON, selecting 3 frames all named "card" creates `Picture/card`, `Picture/card (2)`, `Picture/card (3)`. |
| AC-15 | Toggle persistence | Toggling ON, closing and reopening the plugin, shows the toggle still ON. |
| AC-16 | Field visibility | When toggle is ON, Style Name, Next Number, and Padding fields are hidden. When OFF, they are visible. |

### 8.5 Phase 6 — Group Browser

| # | Criterion | Pass Condition |
|---|---|---|
| AC-17 | Group tree display | After creating styles in folders "Picture" and "Marketing/Social", reopening the plugin shows both groups in the tree with correct nesting. |
| AC-18 | Group selection | Clicking "Marketing/Social" in the tree updates the breadcrumb and uses that path as the folder for new styles. |
| AC-19 | New folder creation | Clicking "+ New folder…", typing "Campaigns/Summer", and pressing Enter adds the group to the tree and selects it. |
| AC-20 | Empty state | On a file with no existing Paint Styles, the group browser shows the empty state message with "+ New folder…" still available. |
| AC-21 | Post-creation refresh | After creating styles, the group tree updates to include any new groups created during the run. |

### 8.6 Phase 6 — Deep Nesting

| # | Criterion | Pass Condition |
|---|---|---|
| AC-22 | Slash-separated folders | Typing "A/B/C/D" in the folder input and creating styles produces styles under the path `A/B/C/D/Shot 001`. |
| AC-23 | Breadcrumb preview | Typing "Marketing/Social/Instagram" shows a breadcrumb preview below the input: `📁 Marketing / Social / Instagram`. |
| AC-24 | Deep nesting warning | Creating a path with 6+ levels shows a non-blocking helper text warning. |

### 8.7 Phase 6 — UX Polish

| # | Criterion | Pass Condition |
|---|---|---|
| AC-25 | Design system | Plugin uses zinc-gray palette with ember accent, DM Sans font, hairline borders, and generous rounding. |
| AC-26 | Micro-animations | Toggle switch bounces, group expand/collapse slides, status bar slides in — all smooth at 60fps. |
| AC-27 | Reduced motion | With `prefers-reduced-motion: reduce`, all animations are instant (0ms duration). |
| AC-28 | Helper text | Contextual helper text appears below the toggle and folder input. |
