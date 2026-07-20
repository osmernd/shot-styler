# Project Tracker

## Shot Styles — Figma Plugin MVP

**Last Updated:** 2026-07-20  
**Roadmap:** [implementation_roadmap.md](file:///c:/Users/usman/inage-styler/docs/implementation_roadmap.md)  
**Requirements:** [srs.md](file:///c:/Users/usman/inage-styler/docs/srs.md)

---

## Progress Summary

| Phase | Status | Progress | Tasks |
|---|---|---|---|
| Phase 1 — Scaffold | 🔄 In Progress | 3/6 | [Jump ↓](#phase-1--project-scaffold) |
| Phase 2 — Core Engine | 🔲 Not Started | 0/12 | [Jump ↓](#phase-2--core-engine) |
| Phase 3 — UI Layer | 🔲 Not Started | 0/9 | [Jump ↓](#phase-3--ui-layer) |
| Phase 4 — Persistence & Polish | 🔲 Not Started | 0/8 | [Jump ↓](#phase-4--persistence--polish) |
| Phase 5 — Testing & Release | 🔲 Not Started | 0/8 | [Jump ↓](#phase-5--testing--release) |
| **Total** | | **3/43** | |

---

## Phase 1 — Project Scaffold

| # | Task | Status | SRS Ref | Notes |
|---|---|---|---|---|
| 1.1 | Initialize git repository | `[x]` | — | `.gitignore` for node_modules, dist |
| 1.2 | `npm init` + install dev dependencies | `[x]` | NFR-MNT-01 | typescript, @figma/plugin-typings, esbuild |
| 1.3 | Configure `tsconfig.json` (strict mode) | `[x]` | NFR-MNT-01 | `strict: true`, target ES2020 |
| 1.4 | Configure bundler (esbuild) | `[ ]` | — | Separate builds for code.ts and ui.ts |
| 1.5 | Create `manifest.json` | `[ ]` | — | Plugin name, API version, main/ui paths |
| 1.6 | Create entry files (`code.ts`, `ui.html`, `ui.ts`, `ui.css`) | `[ ]` | NFR-MNT-02 | Minimal shell that opens empty window |

**Phase 1 Exit Criteria:**
- [ ] Plugin appears in Figma → Plugins → Development
- [ ] Running it opens an empty plugin window
- [ ] Zero console errors

---

## Phase 2 — Core Engine

### Selection & Validation

| # | Task | Status | SRS Ref | Notes |
|---|---|---|---|---|
| 2.1 | Create `src/core/selection.ts` | `[ ]` | FR-SEL-01, 02 | `getEligibleNodes()` function |
| 2.2 | Support all required node types | `[ ]` | FR-SEL-02 | RECTANGLE, FRAME, COMPONENT, INSTANCE, GROUP, shapes |
| 2.3 | Recursive GROUP traversal | `[ ]` | FR-SEL-03 | Iterative approach to avoid stack overflow |
| 2.4 | Create `src/core/validation.ts` | `[ ]` | FR-VAL-01–06 | `validateImageFills()` returns valid + skipped |

### Naming & Counter

| # | Task | Status | SRS Ref | Notes |
|---|---|---|---|---|
| 2.5 | Create `src/core/counter.ts` | `[ ]` | FR-NUM-01–04 | Scan existing styles, regex match, find max |
| 2.6 | Create `src/core/naming.ts` | `[ ]` | FR-NUM-05–06 | `formatStyleName()` with padding + overflow |

### Style Creation

| # | Task | Status | SRS Ref | Notes |
|---|---|---|---|---|
| 2.7 | Create `src/core/styleCreator.ts` | `[ ]` | FR-STY-01–03 | `createStyleForNode()` |
| 2.8 | Auto-apply style to source node | `[ ]` | FR-STY-04 | Set `node.fillStyleId` |
| 2.9 | Ensure no other node properties modified | `[ ]` | FR-STY-05 | — |

### Pipeline

| # | Task | Status | SRS Ref | Notes |
|---|---|---|---|---|
| 2.10 | Create `src/types/messages.ts` | `[ ]` | NFR-MNT-03 | All message interfaces |
| 2.11 | Create `src/types/settings.ts` | `[ ]` | FR-SET-03 | Settings interface + defaults |
| 2.12 | Create `src/core/pipeline.ts` | `[ ]` | — | Orchestrates the full 8-step flow |

**Phase 2 Exit Criteria:**
- [ ] Selecting image nodes and triggering pipeline creates correctly named Paint Styles
- [ ] Styles appear in Assets panel under correct folder
- [ ] Counter increments on subsequent runs
- [ ] Non-image nodes skipped with logged reasons

---

## Phase 3 — UI Layer

### Layout

| # | Task | Status | SRS Ref | Notes |
|---|---|---|---|---|
| 3.1 | Build HTML structure in `ui.html` | `[ ]` | SRS §5.1 | Header, inputs, button, footer |
| 3.2 | Style with `ui.css` (base light theme) | `[ ]` | NFR-USA-01 | Clean, minimal design |
| 3.3 | Implement Folder input field | `[ ]` | FR-FLD-02 | Default: "Picture" |
| 3.4 | Implement Base Name input field | `[ ]` | FR-SET-03 | Default: "Shot" |
| 3.5 | Implement Next Number display (read-only) | `[ ]` | FR-NUM-07 | Updated via message |
| 3.6 | Implement Padding dropdown (2/3/4 digits) | `[ ]` | FR-NUM-05 | Default: 3 digits |
| 3.7 | Implement Duplicate Detection checkbox | `[ ]` | FR-DUP-01 | Default: unchecked |

### Interactivity

| # | Task | Status | SRS Ref | Notes |
|---|---|---|---|---|
| 3.8 | Wire "Create Styles" button → postMessage | `[ ]` | — | Sends `createStyles` with all form values |
| 3.9 | Wire incoming messages → UI updates | `[ ]` | — | `selectionChange`, `settingsLoaded`, `nextNumber`, `complete`, `error` |

**Phase 3 Exit Criteria:**
- [ ] Plugin window renders all UI elements correctly
- [ ] Clicking "Create Styles" triggers the pipeline
- [ ] Footer shows selection count
- [ ] Next number displays correctly

---

## Phase 4 — Persistence & Polish

### Settings

| # | Task | Status | SRS Ref | Notes |
|---|---|---|---|---|
| 4.1 | Create `src/core/storage.ts` | `[ ]` | FR-SET-01 | `loadSettings()` / `saveSettings()` |
| 4.2 | Load settings on plugin launch | `[ ]` | FR-SET-02 | Populate UI with saved values |
| 4.3 | Save settings on input change (debounced) | `[ ]` | FR-SET-04 | 300ms debounce |

### Duplicate Detection

| # | Task | Status | SRS Ref | Notes |
|---|---|---|---|---|
| 4.4 | Create `src/core/duplicates.ts` | `[ ]` | FR-DUP-02–04 | Hash map build + lookup |
| 4.5 | Integrate into pipeline | `[ ]` | FR-DUP-03 | Reuse existing style when match found |

### Error Handling & Notifications

| # | Task | Status | SRS Ref | Notes |
|---|---|---|---|---|
| 4.6 | Create `src/core/notifications.ts` | `[ ]` | FR-NOT-01–05 | `figma.notify()` wrapper |
| 4.7 | Add try/catch in pipeline per-node | `[ ]` | FR-ERR-01–04 | Skip failing nodes, continue processing |

### Theme Support

| # | Task | Status | SRS Ref | Notes |
|---|---|---|---|---|
| 4.8 | Dark/Light mode CSS variables | `[ ]` | NFR-ACC-04 | `:root` + `[data-theme="dark"]` |

**Phase 4 Exit Criteria:**
- [ ] Settings persist after close/reopen
- [ ] Duplicate detection correctly reuses styles
- [ ] All error scenarios show user-friendly messages
- [ ] UI is legible in both light and dark mode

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

---

## Change Log

| Date | Author | Change |
|---|---|---|
| 2026-07-20 | — | Initial tracker created from implementation roadmap |
