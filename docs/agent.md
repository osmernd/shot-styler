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
│ 3. Load      │  Read folder, baseName, padding, duplicateDetection
│    Settings  │  from figma.clientStorage
└──────┬───────┘
       │
┌──────▼───────┐
│ 4. Detect    │  Scan all existing Paint Styles matching `{folder}/{baseName} ###`
│    Counter   │  Determine the highest existing number → nextNumber
└──────┬───────┘
       │
┌──────▼───────────┐
│ 5. (Optional)    │  If duplicateDetection is ON:
│    Hash Check    │  Build a hash map of existing style image data
└──────┬───────────┘
       │
┌──────▼───────┐
│ 6. Create    │  For each valid node:
│    Styles    │    - Check hash map (if enabled) → reuse existing style OR
│              │    - Create new PaintStyle with name `{folder}/{baseName} {paddedNumber}`
│              │    - Assign Image Paint to style
│              │    - Apply style reference back onto the node
│              │    - Increment counter
└──────┬───────┘
       │
┌──────▼───────┐
│ 7. Persist   │  Save updated settings (folder, baseName, padding, etc.)
│    State     │  to figma.clientStorage
└──────┬───────┘
       │
┌──────▼───────┐
│ 8. Report    │  Send summary notification to the UI:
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

```
name ← `{folder}/{baseName} {padded(nextNumber, paddingDigits)}`

EXAMPLES (padding = 3):
  Picture/Shot 001
  Picture/Shot 002
  ...
  Picture/Shot 999
  Picture/Shot 1000   // overflow: natural number, no truncation
```

---

## 5. State Management

### 5.1 Persistent State (figma.clientStorage)

| Key | Type | Default | Description |
|---|---|---|---|
| `folder` | `string` | `"Picture"` | Parent folder for style names. |
| `baseName` | `string` | `"Shot"` | Base name prefix before the number. |
| `padding` | `number` | `3` | Number of zero-padded digits (2, 3, or 4). |
| `duplicateDetection` | `boolean` | `false` | Whether to check for duplicate images before creating a style. |
| `autoApply` | `boolean` | `true` | Whether to automatically apply the created style back onto the node. |

### 5.2 Ephemeral State (Runtime Only)

| Variable | Type | Description |
|---|---|---|
| `nextNumber` | `number` | The next sequential number, computed at pipeline start. |
| `createdCount` | `number` | Counter of successfully created styles in the current run. |
| `skippedCount` | `number` | Counter of skipped nodes in the current run. |
| `skippedReasons` | `Map<string, string[]>` | Node names grouped by skip reason. |
| `hashMap` | `Map<string, PaintStyle>` | Image hash → existing PaintStyle lookup (only when duplicate detection is on). |

---

## 6. Communication Protocol

### 6.1 Plugin Code → UI (postMessage)

| Message Type | Payload | When |
|---|---|---|
| `selectionChange` | `{ count: number }` | User changes selection in Figma. |
| `settingsLoaded` | `{ folder, baseName, padding, duplicateDetection, autoApply }` | Plugin initializes and loads stored settings. |
| `nextNumber` | `{ next: number, formatted: string }` | After counter detection completes. |
| `progress` | `{ current: number, total: number }` | During style creation (for large batches). |
| `complete` | `{ created: number, skipped: number, reasons: string[] }` | Pipeline finishes. |
| `error` | `{ message: string }` | Unrecoverable error. |

### 6.2 UI → Plugin Code (postMessage)

| Message Type | Payload | When |
|---|---|---|
| `createStyles` | `{ folder, baseName, padding, duplicateDetection, autoApply }` | User clicks "Create Styles". |
| `updateSettings` | `{ key: string, value: any }` | User changes a setting in the UI. |
| `requestNextNumber` | `{ folder, baseName }` | UI requests the current next number (e.g., after folder/baseName change). |

---

## 7. Error Handling & Recovery

| Scenario | Agent Behaviour |
|---|---|
| **No selection** | Abort immediately. Send `error` message: "Select at least one image layer." |
| **All nodes skipped** | Complete pipeline with `createdCount = 0`. Report: "No image layers found in selection." |
| **Style creation fails** | Log the failing node, increment `skippedCount`, continue to the next node. |
| **Storage read/write fails** | Fall back to default settings. Log warning but do not block execution. |
| **Counter overflow (>999 with 3-digit padding)** | Switch to natural number formatting (no zero-padding). |

---

## 8. Performance Constraints

| Metric | Target |
|---|---|
| 10 images | < 100 ms |
| 100 images | < 1 s |
| 500 images | < 5 s |
| Plugin startup | < 500 ms |
| Memory | Process nodes sequentially; avoid buffering all image data simultaneously. |

---

## 9. Security & Permissions

- **No network access** — the agent operates entirely offline within the Figma Plugin sandbox.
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
