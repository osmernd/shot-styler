Product Requirements Document (PRD)

Product Name

Shot Styles
A Figma plugin that automatically converts selected image fills into reusable Paint Styles with sequential naming.

---

1. Executive Summary

Problem

UI/UX designers frequently import screenshots, mockups, illustrations, and marketing images into Figma.

Although Figma supports Paint Styles, creating them is tedious because designers must:

- Create a new Paint Style manually.
- Copy the image fill.
- Name it.
- Organize it inside folders.
- Repeat the process dozens or hundreds of times.

Large design systems may contain hundreds of screenshots.

This repetitive work wastes time and often results in inconsistent naming.

---

Solution

Shot Styles automates the entire workflow.

The designer simply selects image layers and runs the plugin.

The plugin automatically:

- Creates reusable Paint Styles
- Applies them back to the selected layers
- Uses automatic sequential naming
- Organizes styles into folders
- Continues numbering from previous runs

Example:

Picture/
    Shot 001
    Shot 002
    Shot 003

Run again

Picture/
    Shot 004
    Shot 005

No duplicates.

No manual naming.

No searching.

---

2. Goals

Primary Goals

Reduce image style creation time from minutes to seconds.

Automatically generate reusable Paint Styles.

Maintain consistent naming conventions.

Support design system workflows.

Allow designers to build large screenshot libraries.

---

Success Metrics

Create 100 paint styles in under 5 seconds.

Zero duplicate numbering.

100% successful application of styles.

One-click workflow.

---

3. Target Users

Primary

UI Designers

Product Designers

UX Designers

Design System Teams

---

Secondary

Marketing Designers

Presentation Designers

Freelancers

Agencies

---

4. User Stories

Story 1

As a designer,

I want to select multiple screenshots,

so that I can instantly convert them into reusable Paint Styles.

---

Story 2

As a designer,

I want numbering to continue automatically,

so I never rename styles manually.

---

Story 3

As a design system maintainer,

I want styles organized inside folders,

so my Assets panel stays clean.

---

Story 4

As a power user,

I want custom prefixes,

so different projects have different naming systems.

---

5. Functional Requirements

5.1 Selection Detection

Plugin detects the current selection.

Supported:

- Rectangles
- Frames
- Components
- Instances
- Groups (containing image fills)
- Shapes

Ignore unsupported nodes.

---

5.2 Image Validation

Each selected node must:

Contain at least one Image Paint.

Skip nodes with:

Solid fills

Gradients

Videos

No fills

Provide a summary afterward.

Example:

12 styles created

2 skipped

Reason:
No image fill

---

5.3 Style Creation

For every valid image:

Create a Paint Style.

Assign the exact Image Paint.

Apply style back onto node.

---

5.4 Automatic Naming

Default:

Picture/Shot 001
Picture/Shot 002
Picture/Shot 003

Three-digit numbering.

After 999

Picture/Shot 1000

---

5.5 Folder Structure

Default folder:

Picture

Result

Picture/
    Shot 001
    Shot 002

Future custom folders:

Marketing/

Dashboard/

Mobile/

Illustrations/

Screenshots/

---

5.6 Counter Detection

Plugin scans every existing Paint Style.

Finds:

Picture/Shot 001
Picture/Shot 002
Picture/Shot 009
Picture/Shot 015

Returns:

15

Next becomes:

16

---

5.7 Duplicate Detection

Optional setting.

Compare image hashes.

If image already has a style:

Reuse style.

Do not create another.

---

5.8 Apply Newly Created Style

After creation:

Automatically replace local image fill

with

Paint Style reference.

No manual relinking.

---

5.9 Frame Name Preservation (Phase 6)

Toggle: "Use frame names"

When enabled:

The plugin uses the selected frame/node's actual Figma name as the style name.

No sequential numbering.

No base name prefix.

The folder prefix is still applied.

Example:

Selected frame: "hero-banner"

Folder: "Marketing"

Result: Marketing/hero-banner

Name collision handling:

If two frames share the same name,
append a suffix:

Marketing/hero-banner
Marketing/hero-banner (2)
Marketing/hero-banner (3)

Check collisions against both:
- Other frames in the current run
- Existing Paint Styles in the file

---

5.10 Group Browser (Phase 6)

Plugin automatically fetches existing style group paths from local Paint Styles.

Display as a tree picker with:

📁 Folder icons for groups

🖼️ Image icons for leaf styles (non-selectable, context only)

▸/▾ Expand/collapse chevrons for nested groups

"+ New folder…" action at the bottom

User selects a target group from the browser.

Selected group becomes the folder path for new styles.

Breadcrumb display shows the selected path.

Example tree:

📁 Picture
📁 Marketing
  📁 Social
  📁 Banners
📁 Dashboard

Empty state:

When no groups exist, show:
"No style groups yet — create styles to see your groups here"
with the "New folder" action still available.

---

5.11 Deep Nesting (Phase 6)

Users can create arbitrarily nested folder paths.

Two input methods (both supported):

1. Type `/` in the folder input to separate levels.

   Example: Marketing/Social/Instagram/Stories

2. Use the "New folder" action in the group browser, which also accepts `/`.

No hard limit on nesting depth.

Visual warning at 5+ levels deep (helper text only, not blocking).

Breadcrumb preview updates in real-time as the user types.

Example result:

Marketing/Social/Instagram/Stories/Shot 001
Marketing/Social/Instagram/Stories/Shot 002

---

5.12 Friendly UX Polish (Phase 6)

Design system overhaul:

Zinc-gray monochrome palette with ember orange (#ff5a00) accent.

DM Sans font (Google Fonts).

Hairline 1px borders instead of shadows for elevation.

Generous border-radius on all surfaces (8px–12px).

Micro-animations:

Toggle switch with bounce easing.

Group expand/collapse with slide transitions.

Status bar slide-in and fade-out.

Button hover brightness lift and active press scale.

Checkbox check bounce.

Field show/hide transitions when toggle changes.

Contextual helper text:

Below the "Use frame names" toggle.

Below the folder input (explaining / nesting).

Inside the group browser empty state.

Reduced motion support via @media (prefers-reduced-motion: reduce).

See [Design.md](file:///c:/Users/usman/shot-styler/docs/Design.md) for complete visual specification.

---

6. UI Requirements

Minimal window (480×700px).

---

Header

Shot Styles

Subtitle

Create reusable Paint Styles

---

Use Frame Names Toggle (Phase 6)

Toggle switch: "Use frame names"

When ON: hide Style Name, Next Number, and Padding fields.

When OFF: show all sequential naming fields (default).

Helper text below toggle when ON.

---

Target Group (Phase 6)

Group browser panel with tree view.

Folder/image icons for intuitive browsing.

Breadcrumb display of selected path.

"+ New folder…" inline action.

Replaces the plain folder text input as primary folder selection.

---

Folder

[ Picture ]

Supports `/` for deep nesting.

Helper text: "Use / to create nested folders"

---

Base Name

Style Name

[ Shot ]

Hidden when "Use frame names" toggle is ON.

---

Starting Number

Read only.

Displays

Next

016

Hidden when "Use frame names" toggle is ON.

---

Padding

Dropdown

2 digits

3 digits

4 digits

Hidden when "Use frame names" toggle is ON.

---

Duplicate Handling

Checkbox

Reuse existing image styles

---

Button

Primary (Dark filled)

Create Styles

---

Footer

12 selected

---

7. Settings

Remember previous settings.

Store locally.

Settings:

Folder

Base name

Padding

Duplicate detection

Auto-apply style

Use frame names (Phase 6)

Target group (Phase 6)

---

8. Error Handling

No selection

Select at least one image layer.

Unsupported node

Skipped
No image fill

Existing style conflict

Continuing numbering...

Image loading failure

Could not create style.

Name collision (Phase 6)

Automatic suffix: (2), (3), etc.

---

9. Notifications

Success

Created 14 Paint Styles

Mixed

Created 9

Skipped 3

Failure

No image layers selected.

---

10. Performance

Target:

10 images

<100 ms

100 images

<1 s

500 images

<5 s

Memory usage should remain minimal by processing nodes sequentially and avoiding unnecessary copies.

---

11. Accessibility

Keyboard support.

Large click targets.

High contrast (WCAG 2.1 AA).

Dark mode.

Light mode.

Proper focus states (ember accent ring).

Reduced motion support.

Toggle has role="switch" with aria-checked.

Group browser navigable with arrow keys.

---

12. Future Features

Batch Rename

Rename existing Paint Styles.

---

Export

CSV

JSON

Documentation

---

Auto Categories

Detect image type.

Examples

Desktop/

Mobile/

Tablet/

Logo/

---

AI Naming

Analyze image contents.

Suggest names.

Login Screen

Dashboard

Settings

Checkout

---

Style Manager

Search.

Rename.

Merge.

Delete.

Preview.

---

Reverse Lookup

Select an image.

Reveal its Paint Style.

---

Sync Across Libraries

Publish newly created styles directly to a team library.

---

13. Technical Requirements

Platform: Figma Plugin API

Language: TypeScript

Framework: Official Figma Plugin Starter

Storage: "figma.clientStorage"

Minimum Figma Version: Latest stable Plugin API

Font: DM Sans (loaded via Google Fonts in UI iframe)

---

14. Non-Functional Requirements

- Fast startup (<500 ms)
- Reliable sequential numbering
- No duplicate style names
- No modification of unsupported layers
- No network access required (works fully offline, except Google Fonts CDN)
- Micro-animations follow "felt, not seen" principle
- All transitions respect prefers-reduced-motion
- Hairline borders only — no box shadows on content surfaces

---

15. MVP Scope

Included (Phases 1–4)

- Multi-selection support
- Image validation
- Paint Style creation
- Automatic sequential numbering
- Folder organization
- Persistent settings
- Auto-apply created styles
- Summary notification

Phase 6 Additions

- Frame name preservation toggle
- Group browser with folder/image icons
- Deep nesting (arbitrary folder depth)
- Friendly UX overhaul (zinc-gray + ember design system)

Excluded (Future Releases)

- AI naming
- Cloud synchronization
- Export to JSON/CSV
- Team analytics
- Image categorization
- Style management dashboard

---

16. Release Vision

Shot Styles aims to become the fastest way for designers to transform imported images into organized, reusable Figma Paint Styles. By eliminating repetitive manual work and enforcing consistent naming conventions, it helps individuals and design teams maintain clean, scalable design systems with a single click. With Phase 6, the plugin evolves from a utility tool into a friendly, intuitive companion — letting designers preserve their own naming conventions, browse existing style hierarchies visually, and nest folders as deeply as their organizational structure demands.