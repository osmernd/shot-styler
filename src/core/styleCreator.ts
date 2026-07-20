/**
 * Style creator module.
 *
 * Creates a new Figma PaintStyle from a node's image fill,
 * assigns the image paint to the style, and optionally applies
 * the style reference back to the source node.
 *
 * Requirements: FR-STY-01 through FR-STY-05
 */

import { getFirstImagePaint } from './validation';

/**
 * Creates a new Paint Style for the given node's image fill.
 *
 * - FR-STY-01: calls `figma.createPaintStyle()`.
 * - FR-STY-02: assigns the node's ImagePaint to the style's paints array,
 *   preserving `imageHash`, `scaleMode`, and all other ImagePaint properties.
 * - FR-STY-03: sets the style name to the provided `name`.
 * - FR-STY-05: does NOT modify any node property other than `fillStyleId`
 *   (and only when `autoApply` is true).
 *
 * @param node      - The scene node containing an image fill.
 * @param name      - The fully formatted style name (e.g. "Picture/Shot 001").
 * @param autoApply - Whether to set `node.fillStyleId` to the new style (FR-STY-04).
 * @returns The newly created PaintStyle object.
 * @throws If the node has no image fill (caller should guard against this).
 */
export function createStyleForNode(
  node: SceneNode,
  name: string,
  autoApply: boolean
): PaintStyle {
  // Retrieve the node's fills — we know it has been validated upstream
  const fills = (node as GeometryMixin).fills as ReadonlyArray<Paint>;
  const imagePaint = getFirstImagePaint(fills);

  if (!imagePaint) {
    throw new Error(`Node "${node.name}" has no image fill.`);
  }

  // FR-STY-01: create a new Paint Style
  const style = figma.createPaintStyle();

  // FR-STY-03: set the style name
  style.name = name;

  // FR-STY-02: assign the image paint to the style
  // Spread to create a fresh object — preserves imageHash, scaleMode, etc.
  style.paints = [{ ...imagePaint }];

  // FR-STY-04: optionally apply the style back to the node
  if (autoApply && 'fillStyleId' in node) {
    (node as MinimalFillsMixin).fillStyleId = style.id;
  }

  return style;
}

/**
 * Applies an existing Paint Style to a node (used for duplicate reuse).
 *
 * @param node  - The scene node to apply the style to.
 * @param style - The existing PaintStyle to apply.
 */
export function applyExistingStyle(
  node: SceneNode,
  style: PaintStyle
): void {
  if ('fillStyleId' in node) {
    (node as MinimalFillsMixin).fillStyleId = style.id;
  }
}
