# Figma Community Store Listing

Use the content below when publishing **Shot Styles** to the Figma Community. Simply copy and paste the title, tagline, description, and tags into the Figma Community publishing modal.

---

## 🏷️ Plugin Title
**Shot Styles — Batch Image to Paint Style Converter**

## 💬 Tagline / Elevator Pitch
Automatically convert selected image fills into reusable local Paint Styles with intelligent sequential numbering, frame name preservation, visual folder browsing, and duplicate detection.

---

## 📝 Full Description

### Stop manually creating and naming image styles one by one.
**Shot Styles** is an infrastructure-grade design system utility built for product designers, visual designers, and design engineers who work with large volumes of images, screenshots, avatars, and visual assets. 

In just one click, Shot Styles converts dozens (or hundreds!) of selected image shapes into clean, organized, reusable local **Paint Styles** and automatically links them back to your layers.

---

### ✨ Key Features

#### 🏷️ Flexible Naming Modes
- **Sequential Numbering**: Generate clean, zero-padded style names automatically (e.g., `Picture/Shot 001`, `Picture/Shot 002`). Customize your folder prefix, base name, and padding digits (2, 3, or 4).
- **Frame Name Preservation**: Toggle **Use frame names** ON to name Paint Styles directly after your selected Figma layers (e.g., `Hero Banner`, `User Avatar`). Includes smart collision handling that automatically appends `(2)`, `(3)`, etc., if a style name already exists.

#### 📁 Visual Group Browser & Deep Nesting
- **Interactive Folder Tree**: Browse your existing local Paint Styles in a collapsible visual folder tree (📁) with live style counts.
- **Breadcrumb Navigation**: Easily track and navigate folder hierarchies with clickable breadcrumbs (`📁 Root / Marketing / Social`).
- **Inline Folder Creation**: Create new folders on the fly using `+ New folder…`. Supports `/`-separated paths for multi-level deep nesting (e.g., `App/Screens/Onboarding`) with helpful depth-awareness warnings.

#### 🔍 Intelligent Duplicate Detection
- **Hash-Based Scanning**: The plugin analyzes image byte hashes across your selection and document.
- **Auto-Reuse**: If an identical image already exists as a Paint Style, Shot Styles automatically reuses it instead of creating a duplicate—keeping your style library clean and bloat-free.

#### 🎨 Awesomic Design System & UX Polish
- Built with a restrained, achromatic zinc-gray aesthetic with vibrant ember orange (`#ff5a00`) accents.
- Features hairline `1px` borders, smooth micro-animations, full **Dark Mode** support, and accessibility compliance (`prefers-reduced-motion`).
- Dynamic window resizing that smoothly shrinks when sequential numbering is toggled off.

#### ⚡ Built for Scale & Performance
- Process 100+ high-resolution images in seconds without freezing Figma.
- Fault-tolerant pipeline: if a single layer fails or is locked, the plugin logs the skip and seamlessly continues processing the rest of your batch.

---

### 📖 How to Use
1. **Select** one or more layers (Rectangles, Frames, Polygons, etc.) containing image fills.
2. **Run** Shot Styles from your plugins menu.
3. **Choose** a target folder from the interactive group browser or type a new folder path.
4. **Select** your naming preference (Sequential numbers or Layer frame names).
5. **Click** "Create Styles" — sit back and watch your styles generate!

---

### 🔒 Privacy & Open Source
Shot Styles is **100% client-side** and runs securely within Figma's sandbox. Your images and design tokens never leave your local document. Zero network requests, zero telemetry.

- **Open Source Repository**: https://github.com/osmernd/shot-styler
- **Created by**: Usman Dayyabu (Osmern D) — [@osmernd](https://github.com/osmernd)

---

## 🔑 Search Tags & Keywords
Copy and paste up to 10 of these keywords into the Figma Community tags field:
`design system`, `paint styles`, `image styles`, `batch rename`, `automation`, `tokens`, `workflow`, `images`, `style organization`, `developer tools`
