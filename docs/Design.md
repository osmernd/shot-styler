# Design Specification

## Shot Styles — Figma Plugin

**Version:** 2.0 (Phase 6)  
**Date:** 2026-07-26  
**Style Reference:** Awesomic — editorial zinc grid with confetti-orange punctuation  
**Derived From:** [PRD.md](file:///c:/Users/usman/shot-styler/docs/PRD.md) · [SRS.md](file:///c:/Users/usman/shot-styler/docs/srs.md)

---

## 1. Design Philosophy

Shot Styles follows a **restrained, neutral-first** visual register designed for a spacious Figma plugin viewport (**480×700px** — roughly 2.3× the original 320×400 footprint). The larger canvas accommodates the group browser panel, toggle switch, breadcrumbs, and contextual helper text without feeling cramped. The interface is 99% achromatic — a zinc-gray scale carries the entire UI, with a single vivid **ember orange** (`#ff5a00`) deployed as functional punctuation for active states and accent badges. Hairline 1px borders replace drop shadows as the primary elevation tool. The atmosphere is confident, quiet, and infrastructure-grade — surfaces are precise, density is comfortable, and color is earned, not scattered.

### Core Principles

| Principle | Description |
|---|---|
| **Monochrome restraint** | Zinc-gray carries everything. Ember orange is the only chromatic intrusion — reserved for active states and highlight chips. |
| **Hairline borders, not shadows** | 1px solid `#ececee` is the only permitted elevation on content surfaces. No drop shadows on cards or containers. |
| **Generous rounding** | Every visible surface has rounded corners — 12px on cards, 8px on inputs and buttons, 10000px on pills. No sharp corners. |
| **Single-font discipline** | DM Sans handles every typographic role — from 10px badge labels to 16px display headings. |
| **Compact density** | The plugin must feel efficient and information-dense without feeling cramped. 4px base unit, tight spacing. |
| **Friendly, not clinical** | Despite the restrained palette, the UI feels warm through generous rounding, smooth micro-animations, and helpful contextual text. |

---

## 2. Design Tokens — Colors

### Light Theme (Default)

| Name | Value | Token | Role |
|---|---|---|---|
| Obsidian | `#09090b` | `--color-obsidian` | Primary button fills, plugin title, dominant text |
| Graphite | `#18181b` | `--color-graphite` | Body text, input values, label text |
| Slate | `#27272a` | `--color-slate` | Secondary headings, group browser selected state |
| Iron | `#3f3f46` | `--color-iron` | Muted button labels, secondary icon fills |
| Steel | `#52525b` | `--color-steel` | Helper text, metadata labels, subtitle |
| Fog | `#71717a` | `--color-fog` | Placeholder text, tertiary labels |
| Ash | `#a1a1aa` | `--color-ash` | Disabled text, inactive icon strokes |
| Mist | `#d4d4d8` | `--color-mist` | Subtle borders, toggle track (off state) |
| Cloud | `#ececee` | `--color-cloud` | Primary border color — 1px hairlines on all surfaces |
| Paper | `#f4f4f5` | `--color-paper` | Plugin canvas background, input backgrounds (read-only) |
| Snow | `#ffffff` | `--color-snow` | Card surfaces, input field backgrounds, elevated surfaces |
| Ember | `#ff5a00` | `--color-ember` | Active toggle, selected group indicator, accent badges, Create button hover glow |

### Dark Theme

| Name | Value | Token | Role |
|---|---|---|---|
| Obsidian | `#fafafa` | `--color-obsidian` | Inverted: light text on dark canvas |
| Graphite | `#e4e4e7` | `--color-graphite` | Body text (dark mode) |
| Slate | `#d4d4d8` | `--color-slate` | Secondary headings |
| Iron | `#a1a1aa` | `--color-iron` | Muted labels |
| Steel | `#71717a` | `--color-steel` | Helper text |
| Fog | `#52525b` | `--color-fog` | Placeholder text |
| Ash | `#3f3f46` | `--color-ash` | Disabled text |
| Mist | `#3f3f46` | `--color-mist` | Subtle borders (dark) |
| Cloud | `#27272a` | `--color-cloud` | Primary border color (dark) |
| Paper | `#18181b` | `--color-paper` | Dark canvas background |
| Snow | `#27272a` | `--color-snow` | Card/input surfaces (dark) |
| Ember | `#ff6b1a` | `--color-ember` | Slightly brighter ember for dark backgrounds |

---

## 3. Design Tokens — Typography

### Font Family

**Primary:** DM Sans (Google Fonts — substitute for Cosmica)  
**Fallback:** `'DM Sans', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`  
**Token:** `--font-primary`

> Since the plugin runs inside a Figma iframe, the font must be loaded via `@import` from Google Fonts or embedded as a base64 `@font-face`. DM Sans is chosen as the closest geometric sans substitute for Cosmica.

### Type Scale (Plugin-Adapted)

| Role | Size | Weight | Line Height | Token | Usage |
|---|---|---|---|---|---|
| Caption | 10px | 400 | 1.6 | `--text-caption` | Badge labels, fine print |
| Small | 12px | 400 | 1.5 | `--text-small` | Footer text, helper text |
| Body | 13px | 400 | 1.5 | `--text-body` | Input values, checkbox labels, body text |
| Body Medium | 13px | 500 | 1.5 | `--text-body-medium` | Selected group labels, emphasis |
| Label | 12px | 600 | 1.3 | `--text-label` | Field labels (uppercase), section titles |
| Subheading | 14px | 600 | 1.3 | `--text-subheading` | Section headings within the plugin |
| Title | 18px | 700 | 1.2 | `--text-title` | Plugin title "Shot Styles" |

---

## 4. Design Tokens — Spacing & Shape

### Base Unit: 4px

### Spacing Scale (Plugin-Adapted)

| Token | Value | Usage |
|---|---|---|
| `--space-2` | 2px | Hairline gaps, icon-to-text micro-gap |
| `--space-4` | 4px | Field label to input gap, inline element spacing |
| `--space-6` | 6px | Checkbox to text gap, breadcrumb segment gap |
| `--space-8` | 8px | Input padding, section gap (tight), group browser item gap |
| `--space-10` | 10px | Button vertical padding |
| `--space-12` | 12px | Form field vertical gap, card padding |
| `--space-16` | 16px | Major section gap, plugin side padding |
| `--space-20` | 20px | Group browser panel padding |

### Border Radius

| Element | Value | Token |
|---|---|---|
| Plugin container | 0px | (Figma controls this) |
| Cards / Panels | 12px | `--radius-card` |
| Inputs & Selects | 8px | `--radius-input` |
| Buttons | 8px | `--radius-button` |
| Badges / Tags | 8px | `--radius-badge` |
| Toggle switch | 10000px | `--radius-pill` |
| Breadcrumb segments | 6px | `--radius-breadcrumb` |
| Group browser items | 8px | `--radius-item` |

### Borders

| Context | Value |
|---|---|
| Card borders | `1px solid var(--color-cloud)` |
| Input borders | `1px solid var(--color-cloud)` |
| Input borders (hover) | `1px solid var(--color-mist)` |
| Input borders (focus) | `1px solid var(--color-ember)` |
| Section dividers | `1px solid var(--color-cloud)` |
| No shadows | Hairline borders only — no `box-shadow` on content surfaces |

### Shadows (Minimal — Only on Interactive States)

| Context | Value |
|---|---|
| Input focus glow | `0 0 0 3px rgba(255, 90, 0, 0.1)` |
| Button focus ring | `0 0 0 2px var(--color-paper), 0 0 0 4px var(--color-ember)` |
| No other shadows | — |

---

## 5. Component Anatomy

### 5.1 Plugin Header

```
┌────────────────────────────────────┐
│          Shot Styles               │  ← 16px DM Sans 700, --color-obsidian
│    Create reusable Paint Styles    │  ← 11px DM Sans 400, --color-steel
│────────────────────────────────────│  ← 1px solid --color-cloud
```

- Centered text alignment
- 16px bottom padding before divider
- Divider is a hairline border, not a thick rule

### 5.2 Toggle Switch — "Use Frame Names"

```
┌────────────────────────────────────┐
│  Use frame names        [═══●]    │
│                                    │
│  ↳ Your frames' actual names will  │  ← Helper text, 10px, --color-fog
│    be used as style names          │
└────────────────────────────────────┘
```

**Toggle anatomy:**
- Track: 36px × 20px, border-radius 10000px
- Track OFF: `--color-mist` fill, `1px solid --color-cloud` border
- Track ON: `--color-ember` fill, no border
- Thumb: 16px × 16px circle, `--color-snow`, 2px inset from track edge
- Transition: 200ms ease on track color and thumb position

**Behavior:**
- When ON: hides "Style Name" input and "Next / Padding" row
- When OFF: shows all sequential naming fields (default behavior)
- Smooth height transition (200ms) when fields appear/disappear

### 5.3 Group Browser Panel

The group browser replaces the simple "Folder" text input with a rich tree picker.

```
┌────────────────────────────────────┐
│  TARGET GROUP                      │  ← 11px label, --color-steel, uppercase
│                                    │
│  ┌──────────────────────────────┐  │
│  │ 📁 Picture                ▸  │  │  ← Collapsed group, 12px DM Sans 400
│  │ 📁 Marketing             ▾  │  │  ← Expanded group
│  │   📁 Social              ▸  │  │  ← Nested child
│  │   📁 Banners             ▸  │  │
│  │   🖼️ Hero Shot 001          │  │  ← Leaf style (non-selectable indicator)
│  │ 📁 Dashboard                │  │
│  │ ┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄  │  │  ← Subtle divider
│  │ ＋ New folder…               │  │  ← Create new, --color-fog
│  └──────────────────────────────┘  │
│                                    │
│  📁 Marketing / Social            │  ← Breadcrumb of selected path
│                                    │  ← 11px, --color-graphite
└────────────────────────────────────┘
```

**Group browser panel:**
- Background: `--color-snow`
- Border: `1px solid --color-cloud`
- Border-radius: 12px
- Max-height: 200px (scrollable if more groups — more room in the larger viewport)
- Padding: 12px

**Group item:**
- Height: 32px
- Padding: 6px 12px
- Border-radius: 8px
- Font: 13px DM Sans 400, `--color-graphite`
- Icon: 16px inline, 8px gap to text
- Hover: background `--color-paper`
- Selected: background `rgba(255, 90, 0, 0.08)`, text `--color-ember`, left 2px solid `--color-ember` border
- Nested indent: 20px per level

**Folder icon (📁):** SVG, 14×14, stroke `--color-fog` (default), stroke `--color-ember` (selected)  
**Image icon (🖼️):** SVG, 14×14, stroke `--color-ash`, shown only as context — not clickable  
**Expand chevron (▸/▾):** SVG, 10×10, stroke `--color-ash`, rotates 90° on expand (200ms ease)

**"New folder" item:**
- Dashed-style or `+` prefix
- Color: `--color-fog`
- On click: transforms into an inline text input (same 28px height)
- Input auto-focuses, Enter confirms, Escape cancels
- Supports `/` separator for deep nesting creation (e.g., typing `Campaigns/Summer`)

**Empty state:**
- When no existing groups: show friendly message
- Text: "No style groups yet" at 12px, `--color-fog`
- Subtext: "Create styles to see your groups here, or type a new folder name below" at 10px, `--color-ash`
- Centered vertically in the panel

**Breadcrumb:**
- Displayed below the panel, showing selected path
- Format: `📁 Marketing / Social / Instagram`
- Each segment is 11px DM Sans 400, `--color-graphite`
- Separator `/` in `--color-ash`
- Clicking a breadcrumb segment navigates up to that level

### 5.4 Folder Input (Fallback / Manual Entry)

When no group is selected from the browser, the folder input remains available below the group browser for manual entry.

```
┌────────────────────────────────────┐
│  FOLDER                            │
│  ┌──────────────────────────────┐  │
│  │ Marketing/Social/Instagram   │  │  ← Supports `/` for deep nesting
│  └──────────────────────────────┘  │
│  ↳ Use / to create nested folders  │  ← Helper text, 10px, --color-fog
└────────────────────────────────────┘
```

- The input now accepts `/` characters (previously disallowed)
- Typing `/` creates nested folder paths
- Visual indicator: when text contains `/`, show a small breadcrumb preview below the input
- Background: `--color-snow`
- Border: `1px solid --color-cloud`
- Focus border: `1px solid --color-ember` + `0 0 0 3px rgba(255, 90, 0, 0.1)`
- Border-radius: 8px

### 5.5 Text Inputs (Style Name, Folder)

```
┌────────────────────────────────────┐
│  STYLE NAME                        │  ← 11px DM Sans 600, --color-steel, uppercase, 0.04em tracking
│  ┌──────────────────────────────┐  │
│  │ Shot                         │  │  ← 12px DM Sans 400, --color-graphite
│  └──────────────────────────────┘  │
└────────────────────────────────────┘
```

- Height: 36px
- Padding: 0 12px
- Background: `--color-snow`
- Border: `1px solid --color-cloud`
- Border-radius: 8px
- Focus: border `--color-ember`, glow `0 0 0 3px rgba(255, 90, 0, 0.1)`
- Placeholder: `--color-fog`
- Transition: border-color 120ms ease, box-shadow 120ms ease

### 5.6 Read-Only Display (Next Number)

- Same dimensions as text input
- Background: `--color-paper`
- Text color: `--color-iron`
- Border: `1px solid --color-cloud`
- No focus state (tabindex -1)
- Font-variant-numeric: tabular-nums

### 5.7 Select Dropdown (Padding)

- Same dimensions as text input
- Custom chevron: SVG arrow, `--color-fog`
- Appearance: none (custom styled)
- Border-radius: 8px
- Focus: same ember glow as text inputs

### 5.8 Checkbox (Duplicate Detection)

```
┌────────────────────────────────────┐
│  ☐ Reuse existing image styles     │  ← 12px DM Sans 400, --color-graphite
└────────────────────────────────────┘
```

- Checkbox: 16×16px, border-radius 4px
- Unchecked: `1px solid --color-cloud` border, `--color-snow` fill
- Checked: `--color-ember` fill, white checkmark
- Label gap: 8px
- Cursor: pointer
- Transition: background-color 120ms ease

### 5.9 Create Button (Primary Action)

```
┌────────────────────────────────────┐
│          Create Styles             │  ← 13px DM Sans 600, --color-snow
└────────────────────────────────────┘
```

- Height: 40px
- Background: `--color-obsidian`
- Text: `--color-snow`
- Border: `1.5px solid #2c2e34`
- Border-radius: 8px
- Hover: subtle brightness lift (filter: brightness(1.15)), cursor pointer
- Active: scale(0.98), brightness(0.95)
- Disabled: opacity 0.4, cursor not-allowed
- Focus-visible: `0 0 0 2px var(--color-paper), 0 0 0 4px var(--color-ember)`
- Processing state: text changes to "Creating…", subtle pulse animation on background

### 5.10 Status Bar

```
┌────────────────────────────────────┐
│       Created 14 Paint Styles      │  ← 11px DM Sans 500
└────────────────────────────────────┘
```

- Min-height: 20px
- Text centered
- States:
  - **Success:** `--color-ember` text, weight 600 (ember is the functional accent here)
  - **Error:** `#ef4444` (red) text, weight 600
  - **Progress:** `--color-steel` text, weight 400
  - **Empty:** hidden (0 height, opacity 0)
- Animation: slide-in from below (translateY 4px → 0, opacity 0 → 1, 200ms ease)
- Auto-clears after 5 seconds with fade-out

### 5.11 Footer

```
│────────────────────────────────────│  ← 1px solid --color-cloud
│           12 selected              │  ← 11px DM Sans 400, --color-steel
```

- Hairline top border
- Centered text
- Font-variant-numeric: tabular-nums
- 8px top padding

---

## 6. Layout — Full Plugin Window

```
┌──────────────────────────────────────────────────────┐  480px × ~700px
│  padding: 20px                                       │
│                                                      │
│  ┌──────────────────────────────────────────────────┐│
│  │              Shot Styles                         ││  Header (18px title)
│  │       Create reusable Paint Styles               ││
│  │──────────────────────────────────────────────────││  Divider
│  │                                                  ││
│  │  Use frame names                   [═══●]        ││  Toggle (NEW)
│  │  ↳ Your frames' actual names will be used as     ││  Helper text
│  │    style names                                   ││
│  │                                                  ││
│  │  TARGET GROUP                                    ││  Group Browser (NEW)
│  │  ┌──────────────────────────────────────────┐    ││
│  │  │ 📁 Picture                            ▸  │    ││
│  │  │ 📁 Marketing                          ▾  │    ││
│  │  │   📁 Social                           ▸  │    ││
│  │  │   📁 Banners                          ▸  │    ││
│  │  │ 📁 Dashboard                             │    ││
│  │  │ ┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄  │    ││
│  │  │ ＋ New folder…                            │    ││
│  │  └──────────────────────────────────────────┘    ││
│  │  📁 Marketing / Social                           ││  Breadcrumb
│  │                                                  ││
│  │  FOLDER                                          ││  Folder input
│  │  ┌──────────────────────────────────────────┐    ││
│  │  │ Marketing/Social                          │    ││
│  │  └──────────────────────────────────────────┘    ││
│  │  ↳ Use / to create nested folders                ││  Helper text
│  │                                                  ││
│  │  STYLE NAME                                      ││  (hidden when toggle ON)
│  │  ┌──────────────────────────────────────────┐    ││
│  │  │ Shot                                      │    ││
│  │  └──────────────────────────────────────────┘    ││
│  │                                                  ││
│  │  NEXT                  PADDING                   ││  (hidden when toggle ON)
│  │  ┌──────────────┐     ┌──────────────────────┐   ││
│  │  │ 001          │     │ 3 digits           ▾ │   ││
│  │  └──────────────┘     └──────────────────────┘   ││
│  │                                                  ││
│  │  ☐ Reuse existing image styles                   ││  Checkbox
│  │                                                  ││
│  │  ┌──────────────────────────────────────────┐    ││
│  │  │            Create Styles                  │    ││  Primary CTA (40px)
│  │  └──────────────────────────────────────────┘    ││
│  │                                                  ││
│  │           Created 14 Paint Styles                ││  Status bar
│  │                                                  ││
│  │──────────────────────────────────────────────────││  Divider
│  │               12 selected                        ││  Footer
│  └──────────────────────────────────────────────────┘│
│                                                      │
└──────────────────────────────────────────────────────┘
```

**Plugin window dimensions:**
- Width: 480px (increased from 320px — 1.5× wider for comfortable group browser and form layout)
- Height: 700px (increased from 400px — 1.75× taller for group browser panel, toggle, breadcrumbs, and helper text)
- Total area: 336,000 sq px (2.6× the original 128,000 sq px)
- The window should auto-resize height based on content (toggle ON collapses fields)

---

## 7. Interaction Flows

### 7.1 Frame Name Toggle Flow

```mermaid
stateDiagram-v2
    [*] --> ToggleOFF: Default state
    ToggleOFF --> ToggleON: User clicks toggle
    ToggleON --> ToggleOFF: User clicks toggle

    state ToggleOFF {
        [*] --> ShowSequentialFields
        ShowSequentialFields: Style Name input visible
        ShowSequentialFields: Next Number visible
        ShowSequentialFields: Padding dropdown visible
    }

    state ToggleON {
        [*] --> HideSequentialFields
        HideSequentialFields: Style Name input hidden
        HideSequentialFields: Next Number hidden
        HideSequentialFields: Padding dropdown hidden
        HideSequentialFields: Helper text explains frame names
    }
```

- Transition: fields slide up/down with 200ms ease, opacity fades
- When toggle ON → pipeline uses `node.name` as style name
- When toggle OFF → pipeline uses `{baseName} {paddedNumber}` (existing behavior)

### 7.2 Group Browser Selection Flow

```mermaid
flowchart TD
    A[Plugin opens] --> B[Fetch existing groups from Paint Styles]
    B --> C{Groups exist?}
    C -- Yes --> D[Render tree in group browser]
    C -- No --> E[Show empty state message]
    D --> F{User action}
    F -- Click group --> G[Highlight selected, update breadcrumb]
    F -- Click expand --> H[Toggle children visibility]
    F -- Click New folder --> I[Show inline input]
    I --> J{User types name}
    J -- Contains / --> K[Preview nested path]
    J -- Enter pressed --> L[Add to tree, select it]
    J -- Escape pressed --> M[Cancel, hide input]
    G --> N[Selected group used as folder path in pipeline]
    E --> I
```

### 7.3 Deep Nesting via Manual Input

```mermaid
flowchart LR
    A[User types in folder input] --> B{Contains /?}
    B -- No --> C[Single folder: Picture]
    B -- Yes --> D[Parse segments]
    D --> E[Show breadcrumb preview below input]
    E --> F["📁 Marketing / Social / Instagram"]
    F --> G[Used as nested path in style name]
```

### 7.4 Name Collision Handling (Frame Names Mode)

When "Use frame names" is ON and multiple selected frames share the same name:

```
Frame selection:         Resulting style names:
┌─────────────┐          ┌──────────────────────────────┐
│ hero-banner  │    →     │ Picture/hero-banner           │
│ hero-banner  │    →     │ Picture/hero-banner (2)       │
│ sidebar      │    →     │ Picture/sidebar               │
│ hero-banner  │    →     │ Picture/hero-banner (3)       │
└─────────────┘          └──────────────────────────────┘
```

- Collision suffix format: ` (2)`, ` (3)`, etc.
- Check both current-run names AND existing Paint Style names
- The suffix counter starts at 2 (the first one gets no suffix)

---

## 8. Micro-Animations & Transitions

All animations follow a "felt, not seen" principle — subtle enough to add warmth without slowing the user down.

### Animation Tokens

| Token | Value | Usage |
|---|---|---|
| `--ease-smooth` | `cubic-bezier(0.4, 0, 0.2, 1)` | General transitions |
| `--ease-bounce` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Toggle thumb, expand chevron |
| `--duration-fast` | `120ms` | Color changes, border changes |
| `--duration-normal` | `200ms` | Layout shifts, expand/collapse |
| `--duration-slow` | `300ms` | Panel open/close, content reveal |

### Specific Animations

| Element | Trigger | Animation |
|---|---|---|
| **Toggle thumb** | State change | Translate X + scale bounce (`--ease-bounce`, 200ms) |
| **Toggle track** | State change | Background color fade (120ms) |
| **Group expand/collapse** | Click chevron | Children slide down/up + opacity (200ms) |
| **Expand chevron** | Click | Rotate 0° → 90° (200ms, `--ease-bounce`) |
| **Group hover** | Mouse enter | Background fade to `--color-paper` (120ms) |
| **Group selected** | Click | Left border slide in + background tint (200ms) |
| **Field show/hide** | Toggle change | Height auto → 0, opacity 1 → 0 (200ms, `--ease-smooth`) |
| **Status message** | Pipeline complete | Slide up 4px + fade in (200ms) |
| **Status clear** | After 5s | Fade out (300ms) |
| **Create button hover** | Mouse enter | brightness(1.15) filter (120ms) |
| **Create button active** | Mouse down | scale(0.98) (120ms) |
| **Create button processing** | During pipeline | Subtle pulse opacity animation (1s infinite) |
| **New folder input** | Click "+ New folder" | Slide in from left, auto-focus (200ms) |
| **Breadcrumb update** | Group selection | Cross-fade text content (200ms) |
| **Input focus** | Focus | Border color + glow transition (120ms) |
| **Checkbox check** | Click | Scale bounce on checkmark (200ms, `--ease-bounce`) |

---

## 9. Contextual Helper Text & Tooltips

To make the plugin feel friendly and approachable, contextual guidance is provided at key interaction points.

### Inline Helper Text

| Location | Text | Condition |
|---|---|---|
| Below "Use frame names" toggle | "Your frames' actual names will be used as style names" | Always visible when toggle is ON |
| Below folder input | "Use / to create nested folders" | Always visible |
| Below group browser (empty) | "No style groups yet — create styles to see your groups here" | When no existing groups |
| Below group browser (populated) | "Select a group or create a new folder" | When groups exist but none selected |
| Status bar (first run) | "Select some images and hit Create" | On first plugin launch, before any action |

### Style

- Font: 10px DM Sans 400
- Color: `--color-fog`
- Margin-top: 4px
- Line-height: 1.5

---

## 10. Empty States

### No Selection

```
┌────────────────────────────────────┐
│  Create button: disabled (0.4 op)  │
│  Footer: "0 selected"             │
│  Status: (empty)                   │
└────────────────────────────────────┘
```

### No Existing Groups

```
┌──────────────────────────────────┐
│                                  │
│      📁                          │  ← 24px icon, --color-mist
│                                  │
│   No style groups yet            │  ← 12px, --color-fog
│   Your groups will appear here   │  ← 10px, --color-ash
│   after creating styles          │
│                                  │
│   ＋ New folder…                  │  ← Action still available
│                                  │
└──────────────────────────────────┘
```

### All Nodes Skipped

```
┌────────────────────────────────────┐
│  Status: "No image layers found    │
│           in selection"            │  ← --color-error
└────────────────────────────────────┘
```

---

## 11. Icon System

All icons are 14×14px SVG, stroke-based, 1.5px stroke-width, rounded line-caps.

| Icon | Usage | States |
|---|---|---|
| **Folder** (closed) | Group browser item | Default: `--color-fog` · Selected: `--color-ember` |
| **Folder** (open) | Expanded group item | Default: `--color-fog` · Selected: `--color-ember` |
| **Image** | Style leaf in group browser | `--color-ash` (always muted, non-interactive) |
| **Chevron right** | Collapsed group | `--color-ash`, rotates to down on expand |
| **Plus** | New folder action | `--color-fog` |
| **Check** | Checkbox checked state | `--color-snow` on `--color-ember` background |

---

## 12. Dark Mode Adaptation

The dark mode inverts the surface hierarchy while preserving the monochrome + ember accent structure.

### Key Inversions

| Element | Light | Dark |
|---|---|---|
| Canvas background | `#f4f4f5` Paper | `#18181b` Graphite (dark) |
| Card/Panel surface | `#ffffff` Snow | `#27272a` Slate |
| Input background | `#ffffff` Snow | `#27272a` Slate |
| Read-only background | `#f4f4f5` Paper | `#1e1e21` (custom dark recessed) |
| Primary text | `#09090b` Obsidian | `#fafafa` |
| Secondary text | `#52525b` Steel | `#a1a1aa` Ash |
| Border | `#ececee` Cloud | `#3f3f46` Iron |
| Create button | `#09090b` bg, `#fff` text | `#fafafa` bg, `#09090b` text |
| Ember accent | `#ff5a00` | `#ff6b1a` (slightly brighter) |

### Dark Mode Rules

- Hairline borders remain 1px but use `--color-cloud` (dark value: `#3f3f46`)
- Ember stays ember — same hue, slightly increased lightness for dark bg readability
- The Create button INVERTS in dark mode (light bg, dark text) for maximum contrast
- Group browser selected state remains ember-tinted but with `rgba(255, 90, 0, 0.12)` (slightly more opaque on dark)
- Toggle track OFF: `#3f3f46`; Toggle track ON: `--color-ember` (same in both themes)
- SVG icon strokes lighten by 1-2 steps on the zinc scale

---

## 13. Accessibility

| Requirement | Implementation |
|---|---|
| **NFR-ACC-01** Keyboard navigation | Full Tab order: Toggle → Group browser → Folder input → Style name → Padding → Duplicate checkbox → Create button |
| **NFR-ACC-02** Labels | All inputs have associated `<label>` elements with `for` attributes |
| **NFR-ACC-03** Contrast | All text/background combinations meet WCAG 2.1 AA (4.5:1 minimum). Ember on white = 4.6:1 ✅ |
| **NFR-ACC-04** Theme support | Full light + dark theme via `[data-theme]` attribute |
| **Group browser** | Arrow keys navigate items, Enter selects, Space toggles expand, Escape closes inline input |
| **Toggle** | `role="switch"`, `aria-checked`, keyboard-focusable via Tab, toggled via Space/Enter |
| **Focus indicators** | All interactive elements show visible focus ring (`--color-ember` 2px outline) |
| **Reduced motion** | `@media (prefers-reduced-motion: reduce)` disables all animations, transitions set to 0ms |

---

## 14. Responsive Behavior

The plugin window is fixed-width (480px) but the height adapts dynamically:

| State | Approx. Height |
|---|---|
| Toggle OFF, no groups | ~600px |
| Toggle OFF, groups visible (default) | ~700px |
| Toggle OFF, groups expanded (many) | ~750px |
| Toggle ON, groups visible | ~550px |
| Toggle ON, no groups | ~480px |

Use `figma.ui.resize(width, height)` in `code.ts` to dynamically adjust the plugin window height when:
- The "Use frame names" toggle changes
- The group browser expands/collapses
- The inline "New folder" input appears

---

## 15. CSS Custom Properties — Complete Token Set

```css
:root {
  /* ── Colors ───────────────────────────── */
  --color-obsidian: #09090b;
  --color-graphite: #18181b;
  --color-slate: #27272a;
  --color-iron: #3f3f46;
  --color-steel: #52525b;
  --color-fog: #71717a;
  --color-ash: #a1a1aa;
  --color-mist: #d4d4d8;
  --color-cloud: #ececee;
  --color-paper: #f4f4f5;
  --color-snow: #ffffff;
  --color-ember: #ff5a00;

  /* ── Typography ───────────────────────── */
  --font-primary: 'DM Sans', ui-sans-serif, system-ui, -apple-system,
    BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  --text-caption: 10px;
  --text-small: 12px;
  --text-body: 13px;
  --text-subheading: 14px;
  --text-title: 18px;

  /* ── Spacing ──────────────────────────── */
  --space-2: 2px;
  --space-4: 4px;
  --space-6: 6px;
  --space-8: 8px;
  --space-10: 10px;
  --space-12: 12px;
  --space-16: 16px;
  --space-20: 20px;

  /* ── Shape ────────────────────────────── */
  --radius-card: 12px;
  --radius-input: 8px;
  --radius-button: 8px;
  --radius-badge: 8px;
  --radius-pill: 10000px;
  --radius-breadcrumb: 6px;
  --radius-item: 8px;

  /* ── Shadows ──────────────────────────── */
  --shadow-focus: 0 0 0 3px rgba(255, 90, 0, 0.1);
  --shadow-focus-ring: 0 0 0 2px var(--color-paper), 0 0 0 4px var(--color-ember);

  /* ── Animation ────────────────────────── */
  --ease-smooth: cubic-bezier(0.4, 0, 0.2, 1);
  --ease-bounce: cubic-bezier(0.34, 1.56, 0.64, 1);
  --duration-fast: 120ms;
  --duration-normal: 200ms;
  --duration-slow: 300ms;
}

[data-theme="dark"] {
  --color-obsidian: #fafafa;
  --color-graphite: #e4e4e7;
  --color-slate: #d4d4d8;
  --color-iron: #a1a1aa;
  --color-steel: #71717a;
  --color-fog: #52525b;
  --color-ash: #3f3f46;
  --color-mist: #3f3f46;
  --color-cloud: #27272a;
  --color-paper: #18181b;
  --color-snow: #27272a;
  --color-ember: #ff6b1a;
}

@media (prefers-reduced-motion: reduce) {
  * {
    transition-duration: 0ms !important;
    animation-duration: 0ms !important;
  }
}
```

---

## 16. Do's and Don'ts

### Do

- Use `--color-obsidian` for the Create button fill — it's the single most important interactive element
- Use 1px solid `--color-cloud` for all elevation — hairline borders, never box shadows on surfaces
- Keep body text at 12px DM Sans 400 in `--color-graphite` — compact, marketplace-grade
- Reserve `--color-ember` for the toggle ON state, selected group indicator, and focus rings — it's functional punctuation, not decoration
- Use 8px border-radius on inputs/buttons and 12px on panels — consistent rounding hierarchy
- Show contextual helper text below toggle and folder input — friendly guidance
- Animate with `--ease-bounce` for toggle and expand, `--ease-smooth` for everything else

### Don't

- Don't introduce new accent colors — the system is 99% achromatic; ember is the only chromatic voice
- Don't use box-shadow on cards or panels — hairline borders are the only permitted elevation
- Don't set any text below weight 600 for labels — labels are always semibold uppercase
- Don't use `--color-ember` for body text, error messages, or large fills — it's a badge/state color
- Don't use border-radius below 6px on any visible container — generous rounding is the system's geometry
- Don't break the single-font rule — DM Sans handles every role from 10px captions to 16px titles
- Don't use pure black `#000000` — `#09090b` is the deepest permitted ink
- Don't add illustrations or decorative graphics — the plugin is icon-only, content-forward
