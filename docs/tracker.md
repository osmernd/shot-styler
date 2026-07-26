# Project Tracker

## Shot Styles — Figma Plugin MVP

**Last Updated:** 2026-07-26  
**Roadmap:** [implementation_roadmap.md](file:///c:/Users/usman/shot-styler/docs/implementation_roadmap.md)  
**Requirements:** [srs.md](file:///c:/Users/usman/shot-styler/docs/srs.md)  
**Design:** [Design.md](file:///c:/Users/usman/shot-styler/docs/Design.md)

---

## Progress Summary

| Phase | Status | Progress | Tasks |
|---|---|---|---|
| Phase 1 — Scaffold | ✅ Complete | 6/6 | [Jump ↓](#phase-1--project-scaffold) |
| Phase 2 — Core Engine | ✅ Complete | 12/12 | [Jump ↓](#phase-2--core-engine) |
| Phase 3 — UI Layer | ✅ Complete | 9/9 | [Jump ↓](#phase-3--ui-layer) |
| Phase 4 — Persistence & Polish | ✅ Complete | 8/8 | [Jump ↓](#phase-4--persistence--polish) |
| Phase 5 — Testing & Release | 🔲 Not Started | 0/8 | [Jump ↓](#phase-5--testing--release) |
| Phase 6 — Enhancements | ✅ Complete | 24/24 | [Jump ↓](#phase-6--enhancements) |
| **Total** | | **59/67** | |

---

## Phase 1 — Project Scaffold

| # | Task | Status | SRS Ref | Notes |
|---|---|---|---|---|
| 1.1 | Initialize git repository | `[x]` | — | `.gitignore` for node_modules, dist |
| 1.2 | `npm init` + install dev dependencies | `[x]` | NFR-MNT-01 | typescript, @figma/plugin-typings, esbuild |
| 1.3 | Configure `tsconfig.json` (strict mode) | `[x]` | NFR-MNT-01 | `strict: true`, target ES2020 |
| 1.4 | Configure bundler (esbuild) | `[x]` | — | Separate builds for code.ts and ui.ts |
| 1.5 | Create `manifest.json` | `[x]` | — | Plugin name, API version, main/ui paths |
| 1.6 | Create entry files (`code.ts`, `ui.html`, `ui.ts`, `ui.css`) | `[x]` | NFR-MNT-02 | Minimal shell that opens empty window |

**Phase 1 Exit Criteria:**
- [x] Plugin appears in Figma → Plugins → Development
- [x] Running it opens an empty plugin window
- [x] Zero console errors

---

## Phase 2 — Core Engine

### Selection & Validation

| # | Task | Status | SRS Ref | Notes |
|---|---|---|---|---|
| 2.1 | Create `src/core/selection.ts` | `[x]` | FR-SEL-01, 02 | `getEligibleNodes()` function |
| 2.2 | Support all required node types | `[x]` | FR-SEL-02 | RECTANGLE, FRAME, COMPONENT, INSTANCE, GROUP, shapes |
| 2.3 | Recursive GROUP traversal | `[x]` | FR-SEL-03 | Iterative approach to avoid stack overflow |
| 2.4 | Create `src/core/validation.ts` | `[x]` | FR-VAL-01–06 | `validateImageFills()` returns valid + skipped |

### Naming & Counter

| # | Task | Status | SRS Ref | Notes |
|---|---|---|---|---|
| 2.5 | Create `src/core/counter.ts` | `[x]` | FR-NUM-01–04 | Scan existing styles, regex match, find max |
| 2.6 | Create `src/core/naming.ts` | `[x]` | FR-NUM-05–06 | `formatStyleName()` with padding + overflow |

### Style Creation

| # | Task | Status | SRS Ref | Notes |
|---|---|---|---|---|
| 2.7 | Create `src/core/styleCreator.ts` | `[x]` | FR-STY-01–03 | `createStyleForNode()` |
| 2.8 | Auto-apply style to source node | `[x]` | FR-STY-04 | Set `node.fillStyleId` |
| 2.9 | Ensure no other node properties modified | `[x]` | FR-STY-05 | — |

### Pipeline

| # | Task | Status | SRS Ref | Notes |
|---|---|---|---|---|
| 2.10 | Create `src/types/messages.ts` | `[x]` | NFR-MNT-03 | All message interfaces |
| 2.11 | Create `src/types/settings.ts` | `[x]` | FR-SET-03 | Settings interface + defaults |
| 2.12 | Create `src/core/pipeline.ts` | `[x]` | — | Orchestrates the full 8-step flow |

**Phase 2 Exit Criteria:**
- [x] Selecting image nodes and triggering pipeline creates correctly named Paint Styles
- [x] Styles appear in Assets panel under correct folder
- [x] Counter increments on subsequent runs
- [x] Non-image nodes skipped with logged reasons

---

## Phase 3 — UI Layer

### Layout

| # | Task | Status | SRS Ref | Notes |
|---|---|---|---|---|
| 3.1 | Build HTML structure in `ui.html` | `[x]` | SRS §5.1 | Header, inputs, button, footer |
| 3.2 | Style with `ui.css` (base light theme) | `[x]` | NFR-USA-01 | Clean, minimal design |
| 3.3 | Implement Folder input field | `[x]` | FR-FLD-02 | Default: "Picture" |
| 3.4 | Implement Base Name input field | `[x]` | FR-SET-03 | Default: "Shot" |
| 3.5 | Implement Next Number display (read-only) | `[x]` | FR-NUM-07 | Updated via message |
| 3.6 | Implement Padding dropdown (2/3/4 digits) | `[x]` | FR-NUM-05 | Default: 3 digits |
| 3.7 | Implement Duplicate Detection checkbox | `[x]` | FR-DUP-01 | Default: unchecked |

### Interactivity

| # | Task | Status | SRS Ref | Notes |
|---|---|---|---|---|
| 3.8 | Wire "Create Styles" button → postMessage | `[x]` | — | Sends `createStyles` with all form values |
| 3.9 | Wire incoming messages → UI updates | `[x]` | — | `selectionChange`, `settingsLoaded`, `nextNumber`, `complete`, `error` |

**Phase 3 Exit Criteria:**
- [x] Plugin window renders all UI elements correctly
- [x] Clicking "Create Styles" triggers the pipeline
- [x] Footer shows selection count
- [x] Next number displays correctly

---

## Phase 4 — Persistence & Polish

### Settings

| # | Task | Status | SRS Ref | Notes |
|---|---|---|---|---|
| 4.1 | Create `src/core/storage.ts` | `[x]` | FR-SET-01 | `loadSettings()` / `saveSettings()` |
| 4.2 | Load settings on plugin launch | `[x]` | FR-SET-02 | Populate UI with saved values |
| 4.3 | Save settings on input change (debounced) | `[x]` | FR-SET-04 | 300ms debounce |

### Duplicate Detection

| # | Task | Status | SRS Ref | Notes |
|---|---|---|---|---|
| 4.4 | Create `src/core/duplicates.ts` | `[x]` | FR-DUP-02–04 | Hash map build + lookup |
| 4.5 | Integrate into pipeline | `[x]` | FR-DUP-03 | Reuse existing style when match found |

### Error Handling & Notifications

| # | Task | Status | SRS Ref | Notes |
|---|---|---|---|---|
| 4.6 | Create `src/core/notifications.ts` | `[x]` | FR-NOT-01–05 | `figma.notify()` wrapper |
| 4.7 | Add try/catch in pipeline per-node | `[x]` | FR-ERR-01–04 | Skip failing nodes, continue processing |

### Theme Support

| # | Task | Status | SRS Ref | Notes |
|---|---|---|---|---|
| 4.8 | Dark/Light mode CSS variables | `[x]` | NFR-ACC-04 | `:root` + `[data-theme="dark"]` |

**Phase 4 Exit Criteria:**
- [x] Settings persist after close/reopen
- [x] Duplicate detection correctly reuses styles
- [x] All error scenarios show user-friendly messages
- [x] UI is legible in both light and dark mode

---

## Phase 5 — Testing & Release

### Manual Test Cases

| # | Test Case | Status | AC Ref | Result |
|---|---|---|---|---|
| 5.1 | Single image → Create | `[ ]` | AC-01 | — |
| 5.2 | 10 images → Create | `[ ]` | AC-02 | — |
| 5.3 | Mixed selection (image + non-image) | `[ ]` | AC-03 | — |
| 5.4 | Empty selection → Create | `[ ]` | AC-04 | — |
| 5.5 | Counter continuity across runs | `[ ]` | AC-05 | — |
| 5.6 | Duplicate detection reuse | `[ ]` | AC-06 | — |
| 5.7 | Settings persistence | `[ ]` | AC-07 | — |
| 5.8 | Padding overflow (999 → 1000) | `[ ]` | AC-08 | — |

### Performance & Accessibility

| # | Test Case | Status | AC Ref | Result |
|---|---|---|---|---|
| 5.9 | 100-image batch < 1 second | `[ ]` | AC-09 | — |
| 5.10 | Plugin startup < 500 ms | `[ ]` | AC-10 | — |
| 5.11 | Keyboard-only workflow | `[ ]` | AC-11 | — |
| 5.12 | Dark mode legibility | `[ ]` | AC-12 | — |

### Release

| # | Task | Status | Notes |
|---|---|---|---|
| 5.13 | Build production bundle | `[ ]` | Minified, inlined |
| 5.14 | Design plugin icon & cover image | `[ ]` | For Figma Community |
| 5.15 | Write Community listing description | `[ ]` | — |
| 5.16 | Submit to Figma Community | `[ ]` | — |

**Phase 5 Exit Criteria:**
- [ ] All 12 acceptance criteria pass
- [ ] Performance targets met
- [ ] Plugin live on Figma Community

---

## Phase 6 — Enhancements

### 6.1 Frame Name Preservation

| # | Task | Status | SRS Ref | Notes |
|---|---|---|---|---|
| 6.1.1 | Add `useFrameNames` to Settings interface | `[x]` | FR-FRN-07 | New boolean field, default `false` |
| 6.1.2 | Build toggle switch UI component | `[x]` | FR-FRN-01, NFR-UXP-08 | `role="switch"`, `aria-checked`, bounce animation |
| 6.1.3 | Implement field visibility toggle | `[x]` | FR-FRN-04 | Hide Style Name, Next, Padding when ON |
| 6.1.4 | Modify pipeline for frame name mode | `[x]` | FR-FRN-02, FR-FRN-03 | Use `node.name` as style name with folder prefix |
| 6.1.5 | Implement name collision detection | `[x]` | FR-FRN-05, FR-FRN-06 | Suffix ` (2)`, ` (3)` for duplicates |
| 6.1.6 | Add contextual helper text | `[x]` | NFR-UXP-07 | Below toggle when ON |

### 6.2 Group Browser

| # | Task | Status | SRS Ref | Notes |
|---|---|---|---|---|
| 6.2.1 | Create `src/core/groups.ts` | `[x]` | FR-GRP-01 | Parse existing styles into group tree |
| 6.2.2 | Add `ExistingGroupsMessage` to messages | `[x]` | — | Plugin→UI message with tree data |
| 6.2.3 | Add `RequestGroupsMessage` to messages | `[x]` | — | UI→Plugin message for refresh |
| 6.2.4 | Build tree UI component (HTML/CSS) | `[x]` | FR-GRP-02, FR-GRP-03 | 📁/🖼️ icons, expand/collapse |
| 6.2.5 | Implement group selection | `[x]` | FR-GRP-04 | Click to select, update breadcrumb |
| 6.2.6 | Implement breadcrumb display | `[x]` | FR-GRP-05 | Click segment to navigate up |
| 6.2.7 | Add "+ New folder…" action | `[x]` | FR-GRP-06, FR-GRP-07 | Inline input, `/` for deep nesting |
| 6.2.8 | Implement empty state | `[x]` | FR-GRP-08 | Friendly message + action |
| 6.2.9 | Auto-refresh after creation | `[x]` | FR-GRP-09 | Rebuild tree post-pipeline |
| 6.2.10 | Persist `targetGroup` | `[x]` | FR-GRP-10 | Save to clientStorage |

### 6.3 Deep Nesting

| # | Task | Status | SRS Ref | Notes |
|---|---|---|---|---|
| 6.3.1 | Allow `/` in folder input | `[x]` | FR-NEST-01 | Remove previous restriction |
| 6.3.2 | Add breadcrumb preview below input | `[x]` | FR-NEST-03 | Real-time as user types |
| 6.3.3 | Add depth warning at 5+ levels | `[x]` | FR-NEST-04 | Non-blocking helper text |
| 6.3.4 | Update counter regex for deep paths | `[x]` | FR-NEST-05 | Multi-segment folder matching |

### 6.4 UX Polish & Design System

| # | Task | Status | SRS Ref | Notes |
|---|---|---|---|---|
| 6.4.1 | Replace color palette with zinc-gray + ember | `[x]` | NFR-UXP-01 | See Design.md §2 |
| 6.4.2 | Load DM Sans from Google Fonts | `[x]` | NFR-UXP-02 | `@import` in ui.html |
| 6.4.3 | Replace shadows with hairline borders | `[x]` | NFR-UXP-03 | 1px solid `--color-cloud` |
| 6.4.4 | Update all border-radius values | `[x]` | NFR-UXP-04 | 12px panels, 8px inputs, 10000px pills |
| 6.4.5 | Add micro-animations | `[x]` | NFR-UXP-05 | Toggle bounce, expand slide, status slide-in |
| 6.4.6 | Add `prefers-reduced-motion` support | `[x]` | NFR-UXP-06 | 0ms duration for all transitions |
| 6.4.7 | Overhaul dark mode with new token set | `[x]` | NFR-UXP-01 | Inverted surfaces, see Design.md §12 |
| 6.4.8 | Redesign primary button (dark filled) | `[x]` | Design.md §5.9 | `--color-obsidian` bg, hairline border |

**Phase 6 Exit Criteria:**
- [x] Frame name toggle creates styles with node names (AC-13, AC-14)
- [x] Name collisions produce correct suffixes (AC-14)
- [x] Toggle state persists across sessions (AC-15)
- [x] Group browser displays existing groups as tree (AC-17)
- [x] Group selection updates breadcrumb and folder path (AC-18)
- [x] New folder creation works with deep nesting (AC-19)
- [x] Empty state displays when no groups exist (AC-20)
- [x] Slash-separated folders produce nested styles (AC-22)
- [x] Design system uses zinc-gray + ember palette (AC-25)
- [x] Micro-animations are smooth and respect reduced motion (AC-26, AC-27)

---

## Blockers & Issues

| # | Issue | Severity | Status | Resolution |
|---|---|---|---|---|
| — | *No blockers recorded yet* | — | — | — |

---

## Decision Log

| # | Date | Decision | Rationale |
|---|---|---|---|
| D1 | 2026-07-20 | Use esbuild over webpack | Faster build times, simpler config for a small plugin |
| D2 | 2026-07-20 | Iterative GROUP traversal (not recursive) | Avoids stack overflow on deeply nested groups (Risk R5) |
| D3 | 2026-07-20 | Sequential node processing | Minimizes peak memory; meets NFR-PERF-05 |
| D4 | 2026-07-20 | 300ms debounce on settings save | Prevents excessive clientStorage writes on rapid input changes |
| D5 | 2026-07-26 | Frame name collision uses ` (2)` suffix | Consistent with common file naming conventions; checks both existing styles AND current-run |
| D6 | 2026-07-26 | Group browser parses Paint Style names (not Figma layer groups) | Paint Style names are the authoritative source for folder structure |
| D7 | 2026-07-26 | Support both `/` in input AND group browser for nesting | Users benefit from both quick typing and visual browsing |
| D8 | 2026-07-26 | No hard limit on nesting depth | Designers should have full control; warning at 5+ levels is sufficient |
| D9 | 2026-07-26 | Awesomic-inspired design system (zinc-gray + ember) | Clean, monochrome, infrastructure-grade aesthetic with warmth from generous rounding and micro-animations |
| D10 | 2026-07-26 | DM Sans as font family | Closest Google Fonts substitute for Cosmica; geometric sans with good weight range |

---

## Change Log

| Date | Author | Change |
|---|---|---|
| 2026-07-20 | — | Initial tracker created from implementation roadmap |
| 2026-07-21 | — | Phase 1 completed: esbuild config, manifest.json, entry files |
| 2026-07-21 | — | Phase 2 completed: selection, validation, counter, naming, styleCreator, pipeline, types |
| 2026-07-21 | — | Phase 3 completed: full UI layout, CSS styling, form bindings, message protocol wiring |
| 2026-07-21 | — | Phase 4 completed: extracted storage, notifications, duplicates, added dark mode |
| 2026-07-26 | — | Phase 6 planned: frame name preservation, group browser, deep nesting, UX polish |
| 2026-07-26 | — | Created Design.md: Awesomic-inspired visual specification for plugin UI |
| 2026-07-26 | — | Updated PRD, SRS, agent.md, implementation_roadmap.md with Phase 6 requirements |
| 2026-07-26 | — | Phase 6 completed: frame name preservation, group browser, deep nesting, Awesomic UI overhaul |
