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

6. UI Requirements

Minimal window.

---

Header

Shot Styles

Subtitle

Create reusable Paint Styles

---

Prefix

Folder

[ Picture ]

---

Base Name

Style Name

[ Shot ]

---

Starting Number

Read only.

Displays

Next

016

---

Padding

Dropdown

2 digits

3 digits

4 digits

Examples

01

001

0001

---

Duplicate Handling

Checkbox

Reuse existing image styles

---

Button

Primary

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

High contrast.

Dark mode.

Light mode.

Proper focus states.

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

---

14. Non-Functional Requirements

- Fast startup (<500 ms)
- Reliable sequential numbering
- No duplicate style names
- No modification of unsupported layers
- No network access required (works fully offline)

---

15. MVP Scope

Included

- Multi-selection support
- Image validation
- Paint Style creation
- Automatic sequential numbering
- Folder organization
- Persistent settings
- Auto-apply created styles
- Summary notification

Excluded (Future Releases)

- AI naming
- Cloud synchronization
- Export to JSON/CSV
- Team analytics
- Image categorization
- Style management dashboard

---

16. Release Vision

Shot Styles aims to become the fastest way for designers to transform imported images into organized, reusable Figma Paint Styles. By eliminating repetitive manual work and enforcing consistent naming conventions, it helps individuals and design teams maintain clean, scalable design systems with a single click.