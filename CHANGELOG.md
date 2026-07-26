# Changelog

All notable changes to this project will be documented in this file.

## [Unreleased]

### Added

#### Phase 1 — Project Scaffold (Complete)
- Initialized git repository with `.gitignore` (node_modules, dist).
- Set up `package.json` with dev dependencies (typescript, @figma/plugin-typings, esbuild, eslint, prettier).
- Configured `tsconfig.json` — strict mode, ES2020 target, Figma plugin typings.
- Created `build.js` — esbuild config with dual entry points (code.ts → dist/code.js, ui.ts → dist/ui.html with inlined CSS/JS).
- Created `manifest.json` — Figma plugin metadata with main/ui paths.
- Created entry files: `src/code.ts`, `src/ui.html`, `src/ui.ts`, `src/ui.css`.
- Added `build` and `watch` npm scripts.

#### Phase 2 — Core Engine (Complete)
- Created `src/types/settings.ts` — `Settings` interface with defaults (FR-SET-03).
- Created `src/types/messages.ts` — Full Plugin↔UI message protocol (NFR-MNT-03).
- Created `src/core/selection.ts` — `getEligibleNodes()` with iterative GROUP traversal (FR-SEL-01–04).
- Created `src/core/validation.ts` — `validateImageFills()` with skip reasons (FR-VAL-01–06).
- Created `src/core/counter.ts` — `getNextNumber()` scans existing styles via regex (FR-NUM-01–04).
- Created `src/core/naming.ts` — `formatStyleName()` with zero-padding and overflow (FR-NUM-05–06).
- Created `src/core/styleCreator.ts` — `createStyleForNode()` with auto-apply (FR-STY-01–05).
- Created `src/core/pipeline.ts` — Full 8-step pipeline orchestrator with duplicate detection, progress reporting, and per-node error handling.
- Wired `src/code.ts` — message handlers for `createStyles`, `updateSettings`, `requestNextNumber`; selection change listener; settings persistence via `figma.clientStorage`.

#### Phase 3 — UI Layer (Complete)
- Built full HTML layout in `src/ui.html` — header, folder input, base name input, next number display, padding dropdown, duplicate checkbox, create button, status bar, footer (SRS §5.1).
- Styled with `src/ui.css` — complete light-theme design system with CSS custom properties, Figma-native aesthetic, focus states, and transitions (NFR-USA-01).
- Implemented all form fields: folder (FR-FLD-02), base name (FR-SET-03), next number read-only display (FR-NUM-07), padding dropdown (FR-NUM-05), duplicate detection checkbox (FR-DUP-01).
- Wired "Create Styles" button → `postMessage` with collected form values.
- Wired all incoming messages → DOM updates: `selectionChange` (footer count), `settingsLoaded` (form population), `nextNumber` (display update), `progress` (status bar), `complete` (success message), `error` (error message).
- Added debounced settings updates (300ms) for text input changes (FR-SET-04).
- Button state management: disabled when no selection or during processing.
- Status bar with success/error/progress styling and auto-clear.

#### Phase 4 — Persistence & Polish (Complete)
- Extracted `src/core/storage.ts` — wraps `figma.clientStorage` for robust settings load/save (FR-SET-01, 02).
- Extracted `src/core/duplicates.ts` — hash map build, lookup, and registration for duplicate image detection (FR-DUP-02, 03, 04).
- Extracted `src/core/notifications.ts` — centralized wrapper for `figma.notify()` with detailed result formatting (FR-NOT-01–05).
- Refactored `pipeline.ts` — wrapped node processing in `try/catch` to gracefully skip failing nodes without crashing the batch run (FR-ERR-01–04).
- Added dark theme support (NFR-ACC-04) — added `[data-theme="dark"]` CSS variables and overrides in `ui.css`, and system preference detection via `window.matchMedia` in `ui.ts`.

#### Phase 6 — Enhancements (Complete)
- Added frame name preservation mode (`useFrameNames` in `settings.ts`) with automatic collision handling that suffixes duplicate names (` (2)`, ` (3)`, etc.) against existing local Paint Styles and within the current run (FR-FRN-01–07).
- Created `src/core/groups.ts` — scans local Paint Styles, parses `/`-separated names, and builds an alphabetically sorted folder tree hierarchy (FR-GRP-01, 09).
- Built interactive target group browser in `src/ui.html` and `src/ui.ts` — displays expandable folders (📁) with style counts, selection highlights, empty states, and breadcrumbs navigation (FR-GRP-02–05, 08).
- Added "+ New folder…" inline creation with multi-segment `/` support for deep folder nesting and real-time breadcrumb previews (FR-GRP-06, 07, FR-NEST-01–03).
- Added deep nesting warning when path depth reaches 5+ levels (FR-NEST-04) and updated counter regex to support deep folder paths (FR-NEST-05).
- Overhauled UI to the "Awesomic" design system — DM Sans typography from Google Fonts, achromatic zinc-gray surfaces, vivid ember orange (`#ff5a00`) accents, dark-filled primary button, and hairline 1px borders instead of drop shadows (NFR-UXP-01–05).
- Added dynamic window resizing via `figma.ui.resize` (480×700px default, automatically shrinking to 550px when "Use frame names" is toggled ON) (PRD §6).
- Added reduced motion support (`prefers-reduced-motion`) and inverted dark mode tokens (NFR-UXP-06, NFR-ACC-04).
