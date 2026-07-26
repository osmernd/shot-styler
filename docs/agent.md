# Agent Specification — Shot Styles

> Autonomous agent behaviours for the Shot Styles Figma plugin.

---

## 1. Agent Overview

Shot Styles operates as a **task-oriented autonomous agent** embedded inside the Figma Plugin runtime. When the user triggers the "Create Styles" action, the agent executes a deterministic pipeline that transforms selected image layers into named, folder-organized Paint Styles — without further user intervention.

### Design Principles

| Principle | Description |
|---|---|
| **Zero-intervention** | Once invoked, the agent completes the full pipeline without additional prompts. |
| **Idempotent** | Running the agent on the same selection twice produces no duplicates. |
| **Resumable** | The agent detects previous numbering state and continues from where it left off. |
| **Non-destructive** | Only image-fill nodes are modified; all other layers remain untouched. |

---

## 2. Trigger & Activation

| Trigger | Source | Description |
|---|---|---|
| **Primary** | UI Button — "Create Styles" | User clicks the primary action button in the plugin window. |
| **Implicit** | Plugin launch | On launch, the agent passively scans the current selection count and displays it in the footer (e.g., "12 selected"). No styles are created until the user explicitly triggers the action. |

---

## 3. Agent Pipeline

The agent executes the following sequential steps upon activation:

```
┌──────────────┐
│ 1. Gather    │  Read current figma.currentPage.selection
│    Selection │
└──────┬───────┘
       │
┌──────▼───────┐
│ 2. Filter &  │  Keep only nodes with ≥1 Image Paint fill
│    Validate  │  Track skipped nodes + reasons
└──────┬───────┘
       │
┌──────▼───────┐
│ 3. Load      │  Read folder, baseName, padding, duplicateDetection,
│    Settings  │  useFrameNames, targetGroup from figma.clientStorage
└──────┬───────┘
       │
┌──────▼────────────┐
│ 4. Resolve        │  If targetGroup is set, use it as folder path
│    Folder Path    │  Otherwise use folder input (may contain / for nesting)
└──────┬────────────┘
       │
┌──────▼───────┐
│ 5. Detect    │  (Skip if useFrameNames is ON)
│    Counter   │  Scan all existing Paint Styles matching `{folder}/{baseName} ###`
│              │  Determine the highest existing number → nextNumber
└──────┬───────┘
       │
┌──────▼───────────┐
│ 6. (Optional)    │  If duplicateDetection is ON:
│    Hash Check    │  Build a hash map of existing style image data
└──────┬───────────┘
       │
┌──────▼────────────────┐
│ 7. Create Styles      │  For each valid node:
│                       │    IF useFrameNames:
│                       │      - Name = `{folder}/{node.name}` (with collision suffix)
│                       │    ELSE:
│                       │      - Name = `{folder}/{baseName} {paddedNumber}`
│                       │    - Check hash map (if enabled) → reuse OR create
│                       │    - Assign Image Paint to style
│                       │    - Apply style reference back onto the node
│                       │    - Increment counter (sequential mode) or collision tracker
└──────┬────────────────┘
       │
┌──────▼───────┐
│ 8. Persist   │  Save updated settings (folder, baseName, padding, etc.)
│    State     │  to figma.clientStorage
└──────┬───────┘
       │
┌──────▼────────────┐
│ 9. Refresh        │  Rebuild group tree from updated Paint Styles
│    Groups         │  Send refreshed tree to UI
└──────┬────────────┘
       │
┌──────▼───────┐
│ 10. Report   │  Send summary notification to the UI:
│              │    "Created X Paint Styles" / "Created X, Skipped Y"
└──────────────┘
```

---

## 4. Decision Logic

### 4.1 Node Eligibility

```
FOR each node in selection:
  IF node.type NOT IN [RECTANGLE, FRAME, COMPONENT, INSTANCE, GROUP, SHAPE]:
    → SKIP  (reason: "Unsupported node type")
  IF node has no fills OR no fill of type IMAGE:
    → SKIP  (reason: "No image fill")
  ELSE:
    → ELIGIBLE
```

### 4.2 Counter Resolution

```
existingStyles ← figma.getLocalPaintStyles()
matchingNumbers ← []

FOR each style in existingStyles:
  IF style.name matches pattern `{folder}/{baseName} {digits}`:
    EXTRACT number → add to matchingNumbers

IF matchingNumbers is empty:
  nextNumber ← 1
ELSE:
  nextNumber ← MAX(matchingNumbers) + 1
```

> **Phase 6 note:** `{folder}` may now contain `/` characters for deep nesting (e.g., `Marketing/Social`). The regex match must handle multi-segment folder paths.

### 4.3 Duplicate Detection (Optional)

```
IF duplicateDetection is ENABLED:
  hashMap ← {}
  FOR each existingStyle with Image Paint:
    hash ← computeHash(style.paints[0].imageHash)
    hashMap[hash] ← existingStyle

  FOR each eligible node:
    nodeHash ← computeHash(node.fills[0].imageHash)
    IF nodeHash IN hashMap:
      → REUSE hashMap[nodeHash]  (apply existing style, do NOT create new)
    ELSE:
      → CREATE new style
```

### 4.4 Naming Format

#### Sequential Mode (useFrameNames OFF — default)

```
name ← `{folder}/{baseName} {padded(nextNumber, paddingDigits)}`

EXAMPLES (padding = 3):
  Picture/Shot 001
  Picture/Shot 002
  ...
  Picture/Shot 999
  Picture/Shot 1000   // overflow: natural number, no truncation

DEEP NESTING EXAMPLE:
  Marketing/Social/Instagram/Shot 001
```

#### Frame Name Mode (useFrameNames ON)

```
collisionTracker ← Map<string, number>  // tracks name usage in current run

FOR each eligible node:
  candidateName ← `{folder}/{node.name}`
  
  // Check existing Paint Styles for collision
  existingCount ← count of existing styles matching candidateName or candidateName (N)
  
  // Check current-run collision tracker
  runCount ← collisionTracker.get(node.name) OR 0
  
  totalCount ← existingCount + runCount
  
  IF totalCount == 0:
    finalName ← candidateName
  ELSE:
    finalName ← `{candidateName} ({totalCount + 1})`
  
  collisionTracker.set(node.name, runCount + 1)

EXAMPLES:
  Frames: [hero-banner, hero-banner, sidebar]
  Folder: Marketing
  
  Result:
    Marketing/hero-banner
    Marketing/hero-banner (2)
    Marketing/sidebar
```

### 4.5 Folder Path Resolution (Phase 6)

```
IF targetGroup is not empty:
  folderPath ← targetGroup        // Selected from group browser
ELSE:
  folderPath ← folder             // From folder text input

// folderPath may contain `/` for deep nesting
// No transformation needed — Figma interprets `/` in style names as folder hierarchy
```

### 4.6 Group Tree Construction (Phase 6)

```
existingStyles ← figma.getLocalPaintStyles()
rootGroups ← []

FOR each style in existingStyles:
  segments ← style.name.split("/")
  
  IF segments.length > 1:
    // All segments except last are folder levels
    folderSegments ← segments[0..n-1]
    
    currentLevel ← rootGroups
    currentPath ← ""
    
    FOR each segment in folderSegments:
      currentPath ← currentPath + "/" + segment (trimmed)
      existing ← find in currentLevel where name == segment
      
      IF existing is null:
        newGroup ← { name: segment, path: currentPath, children: [], styleCount: 0 }
        add newGroup to currentLevel
        currentLevel ← newGroup.children
      ELSE:
        currentLevel ← existing.children
    
    increment styleCount on leaf group

RETURN rootGroups (sorted alphabetically at each level)
```

---

## 5. State Management

### 5.1 Persistent State (figma.clientStorage)

| Key | Type | Default | Description |
|---|---|---|---|
| `folder` | `string` | `"Picture"` | Parent folder for style names. Accepts `/` for deep nesting. |
| `baseName` | `string` | `"Shot"` | Base name prefix before the number. |
| `padding` | `number` | `3` | Number of zero-padded digits (2, 3, or 4). |
| `duplicateDetection` | `boolean` | `false` | Whether to check for duplicate images before creating a style. |
| `autoApply` | `boolean` | `true` | Whether to automatically apply the created style back onto the node. |
| `useFrameNames` | `boolean` | `false` | Whether to use node names instead of sequential numbering. *(Phase 6)* |
| `targetGroup` | `string` | `""` | Last selected group path from browser. Empty = use folder input. *(Phase 6)* |

### 5.2 Ephemeral State (Runtime Only)

| Variable | Type | Description |
|---|---|---|
| `nextNumber` | `number` | The next sequential number, computed at pipeline start. |
| `createdCount` | `number` | Counter of successfully created styles in the current run. |
| `skippedCount` | `number` | Counter of skipped nodes in the current run. |
| `skippedReasons` | `Map<string, string[]>` | Node names grouped by skip reason. |
| `hashMap` | `Map<string, PaintStyle>` | Image hash → existing PaintStyle lookup (only when duplicate detection is on). |
| `collisionTracker` | `Map<string, number>` | Node name → usage count for frame name collision detection. *(Phase 6)* |
| `groupTree` | `GroupNode[]` | Parsed hierarchical group tree from existing Paint Styles. *(Phase 6)* |

---

## 6. Communication Protocol

### 6.1 Plugin Code → UI (postMessage)

| Message Type | Payload | When |
|---|---|---|
| `selectionChange` | `{ count: number }` | User changes selection in Figma. |
| `settingsLoaded` | `{ folder, baseName, padding, duplicateDetection, autoApply, useFrameNames, targetGroup }` | Plugin initializes and loads stored settings. |
| `nextNumber` | `{ next: number, formatted: string }` | After counter detection completes. |
| `progress` | `{ current: number, total: number }` | During style creation (for large batches). |
| `complete` | `{ created: number, skipped: number, reasons: string[] }` | Pipeline finishes. |
| `error` | `{ message: string }` | Unrecoverable error. |
| `existingGroups` | `{ groups: GroupNode[] }` | Sends the parsed group tree to the UI. *(Phase 6)* |

### 6.2 UI → Plugin Code (postMessage)

| Message Type | Payload | When |
|---|---|---|
| `createStyles` | `{ folder, baseName, padding, duplicateDetection, autoApply, useFrameNames }` | User clicks "Create Styles". |
| `updateSettings` | `{ key: string, value: any }` | User changes a setting in the UI. |
| `requestNextNumber` | `{ folder, baseName }` | UI requests the current next number (e.g., after folder/baseName change). |
| `requestGroups` | `{}` | UI requests a refresh of the group tree. *(Phase 6)* |

---

## 7. Error Handling & Recovery

| Scenario | Agent Behaviour |
|---|---|
| **No selection** | Abort immediately. Send `error` message: "Select at least one image layer." |
| **All nodes skipped** | Complete pipeline with `createdCount = 0`. Report: "No image layers found in selection." |
| **Style creation fails** | Log the failing node, increment `skippedCount`, continue to the next node. |
| **Storage read/write fails** | Fall back to default settings. Log warning but do not block execution. |
| **Counter overflow (>999 with 3-digit padding)** | Switch to natural number formatting (no zero-padding). |
| **Name collision (frame names mode)** | Automatically append suffix ` (2)`, ` (3)`, etc. — never error. *(Phase 6)* |
| **Group tree parse failure** | Send empty group array to UI. Log warning but do not block execution. *(Phase 6)* |

---

## 8. Performance Constraints

| Metric | Target |
|---|---|
| 10 images | < 100 ms |
| 100 images | < 1 s |
| 500 images | < 5 s |
| Plugin startup | < 500 ms |
| Memory | Process nodes sequentially; avoid buffering all image data simultaneously. |
| Group tree build | < 50 ms for 1000 existing styles. *(Phase 6)* |

---

## 9. Security & Permissions

- **No network access** — the agent operates entirely offline within the Figma Plugin sandbox (except DM Sans font CDN load in UI iframe).
- **No file-system access** — all persistence uses `figma.clientStorage`.
- **Read-only on non-target nodes** — the agent never modifies nodes outside the current selection.
- **No destructive operations** — existing styles are never deleted or renamed by the agent.

---

## 10. Observability

| Signal | Implementation |
|---|---|
| **Progress indicator** | `progress` messages sent to UI during batch processing. |
| **Summary notification** | Figma `figma.notify()` with created/skipped counts. |
| **Console logging** | `console.log` statements at each pipeline stage for developer debugging. |
| **Skip reasons** | Aggregated and sent in the `complete` message for UI display. |
| **Group tree refresh** | Logged when group tree is rebuilt after style creation. *(Phase 6)* |
