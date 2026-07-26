# Shot Styles — Figma Plugin

> An infrastructure-grade Figma plugin that converts selected image fills into reusable Paint Styles with intelligent sequential numbering, frame name preservation, visual group browsing, deep folder nesting, and duplicate detection.

![Shot Styles](https://img.shields.io/badge/Figma-Plugin-F24E1E?style=for-the-badge&logo=figma&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Design System](https://img.shields.io/badge/Design-Awesomic%20Zinc%20%2B%20Ember-ff5a00?style=for-the-badge)
![License](https://img.shields.io/badge/License-ISC-blue?style=for-the-badge)

---

## ✨ Key Features

### 🏷️ Flexible Naming Modes
- **Sequential Numbering**: Automatically formats style names with customizable base prefixes and zero-padded numbering (e.g., `Picture/Shot 001`, `Picture/Shot 002`). Handles overflow naturally without truncation.
- **Frame Name Preservation**: Toggle **Use frame names** ON to name styles directly after your selected Figma layers. Includes intelligent collision detection that automatically appends ` (2)`, ` (3)`, etc., when duplicate names exist locally or within the same batch.

### 📁 Visual Group Browser & Deep Nesting
- **Interactive Folder Tree**: Scans your Figma file's local Paint Styles and displays them in a collapsible folder tree (📁) with real-time style counts.
- **Breadcrumb Navigation**: Navigate and filter folder paths instantly with clickable breadcrumbs (`📁 Root / Marketing / Social`).
- **Inline Folder Creation**: Create new folders directly in the UI using `+ New folder…`. Supports `/`-separated paths for multi-level deep nesting (e.g., `App/Screens/Onboarding`).
- **Depth Awareness**: Warns designers when folder hierarchies exceed 5 levels to maintain effortless navigation in Figma's native style picker.

### 🔍 Intelligent Duplicate Detection
- **Hash-Based Scanning**: Computes SHA-like byte hashes of image fills to identify identical images across large selection sets and existing document styles.
- **Auto-Reuse**: When an identical image is found, the plugin automatically reuses the existing Paint Style and applies it back to the node without incrementing the sequential counter.

### 🎨 Awesomic Design System Overhaul
- **Restrained Neutral Palette**: Built on an obsidian and zinc-gray achromatic scale with a single vivid ember orange (`#ff5a00`) functional accent.
- **Modern Typography & Elevation**: Features **DM Sans** typography, 14px dark-filled primary buttons, and hairline `1px` borders in place of heavy drop shadows.
- **Responsive & Accessible**: Dynamic window resizing (shrinks height when sequential numbering is toggled OFF), smooth micro-animations, full **Dark Mode** inversion, and `prefers-reduced-motion` support.

### ⚡ Infrastructure-Grade Performance
- **Sequential Processing**: Orchestrates node conversion one by one to keep memory overhead low during 100+ image batch runs.
- **Fault-Tolerant Execution**: Wraps individual node processing in `try/catch` blocks so that problematic layers are logged and skipped without breaking the entire run.

---

## 🚀 Installation & Development

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or newer recommended)
- [Figma Desktop App](https://www.figma.com/downloads/)

### Setup & Build
1. **Clone the repository and install dependencies:**
   ```bash
   git clone https://github.com/your-username/shot-styler.git
   cd shot-styler
   npm install
   ```

2. **Build the plugin bundle:**
   ```bash
   # Build once for production
   npm run build

   # Or watch for changes during development
   npm run watch
   ```

3. **Load into Figma Desktop:**
   - Open the Figma Desktop application.
   - Navigate to **Plugins** → **Development** → **Import plugin from manifest…**.
   - Select the `manifest.json` file located in the root of this directory.

---

## 📖 How to Use

1. **Select Image Layers**: Select one or more Figma layers (Rectangles, Frames, Polygons, etc.) that contain image fills.
2. **Run the Plugin**: In Figma, right-click and select **Plugins** → **Development** → **Shot Styles**.
3. **Choose Target Folder**:
   - Pick an existing folder from the **Target Group** browser, or
   - Click **+ New folder…** and type a folder path (e.g., `Marketing/Social`).
4. **Select Naming Mode**:
   - Keep **Use frame names** OFF for sequential numbers (`Shot 001`, `Shot 002`), or
   - Toggle **Use frame names** ON to name styles after the selected layers themselves.
5. **Enable Duplicate Detection**: Check *Reuse existing image styles* if you want the plugin to skip generating duplicate styles for identical image assets.
6. **Create Styles**: Click **Create Styles**. The plugin will generate local Paint Styles, apply them back to your nodes, and display a completion summary.

---

## 📂 Architecture & Code Structure

```text
shot-styler/
├── src/
│   ├── code.ts             # Plugin sandbox entry point & IPC handlers
│   ├── ui.html             # UI HTML structure & Awesomic layout
│   ├── ui.css              # Zinc-gray & ember design system tokens
│   ├── ui.ts               # UI iframe logic, tree rendering & form state
│   ├── core/               # Core domain logic
│   │   ├── counter.ts      # Regex-based style counter detection
│   │   ├── duplicates.ts   # Image fill hash map & duplicate matching
│   │   ├── groups.ts       # Paint Style tree parser for group browser
│   │   ├── naming.ts       # Style naming & collision suffixing ((2), (3))
│   │   ├── notifications.ts # Figma notification formatting & reporting
│   │   ├── pipeline.ts     # Sequential 8-step execution orchestrator
│   │   ├── selection.ts    # Iterative GROUP/layer selection traversal
│   │   ├── storage.ts      # figma.clientStorage persistence layer
│   │   ├── styleCreator.ts # Paint Style factory & auto-application
│   │   └── validation.ts   # Image fill eligibility & skip validation
│   └── types/              # TypeScript interfaces & IPC protocol definitions
├── docs/                   # Formal project documentation & specifications
├── dist/                   # Bundled output (generated by esbuild)
├── build.js                # Custom esbuild configuration script
├── manifest.json           # Figma plugin manifest
└── package.json            # Project dependencies & scripts
```

---

## 📚 Formal Documentation

For deep technical specifications, system diagrams, and implementation logs, refer to our documentation:
- **[High-Level Architecture Overview (ARCHITECTURE.md)](file:///c:/Users/usman/shot-styler/ARCHITECTURE.md)** — Dual-process model, 8-step pipeline, and design trade-offs.
- [Product Requirements Document (PRD.md)](file:///c:/Users/usman/shot-styler/docs/PRD.md)
- [Software Requirements Specification (srs.md)](file:///c:/Users/usman/shot-styler/docs/srs.md)
- [Awesomic Design Specification (Design.md)](file:///c:/Users/usman/shot-styler/docs/Design.md)
- [Agent & Pipeline Architecture (agent.md)](file:///c:/Users/usman/shot-styler/docs/agent.md)
- [Implementation Roadmap (implementation_roadmap.md)](file:///c:/Users/usman/shot-styler/docs/implementation_roadmap.md)
- [Project Tracker & Changelog (tracker.md)](file:///c:/Users/usman/shot-styler/docs/tracker.md)

---

## 👤 Author

**Usman Dayyabu (Osmern D)**
- **GitHub**: [@osmernd](https://github.com/osmernd)
- **Figma**: [@osmernd](https://figma.com/@osmernd)
- **X / Twitter**: [@osmernd](https://x.com/osmernd)
- **LinkedIn**: [osmernd](https://linkedin.com/in/osmernd)

---

## 🤝 Contributing

We welcome community contributions! If you would like to help improve Shot Styles, please read our [Contributing Guide](file:///c:/Users/usman/shot-styler/CONTRIBUTING.md) for local setup instructions, architectural principles, and PR submission guidelines.

---

## 🔒 Security

We take security and privacy seriously. For information on reporting security vulnerabilities, please refer to our [Security Policy](file:///c:/Users/usman/shot-styler/SECURITY.md).

---

## 📝 License

This project is open-source and licensed under the **ISC License**. See `package.json` for details.
