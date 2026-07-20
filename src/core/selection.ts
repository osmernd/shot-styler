/**
 * Selection detection module.
 *
 * Filters the user's current Figma selection down to eligible scene nodes,
 * supporting recursive GROUP traversal via an iterative approach (Risk R5).
 *
 * Requirements: FR-SEL-01 through FR-SEL-04
 */

/** Node types that the plugin considers eligible for processing. */
const SUPPORTED_TYPES: ReadonlySet<string> = new Set([
  'RECTANGLE',
  'FRAME',
  'COMPONENT',
  'INSTANCE',
  'GROUP',
  'ELLIPSE',
  'POLYGON',
  'STAR',
  'LINE',
  'VECTOR',
]);

/**
 * Returns all eligible scene nodes from the current selection.
 *
 * GROUP nodes are traversed iteratively (not recursively) to avoid
 * stack overflow on deeply nested groups. The GROUP node itself is
 * not included in the result — only its leaf children.
 *
 * Unsupported node types are silently ignored (FR-SEL-04).
 *
 * @param selection - The current `figma.currentPage.selection` array.
 * @returns An array of scene nodes eligible for image-fill validation.
 */
export function getEligibleNodes(
  selection: ReadonlyArray<SceneNode>
): SceneNode[] {
  const eligible: SceneNode[] = [];
  // Iterative stack to traverse GROUP children without recursion.
  const stack: SceneNode[] = [...selection];

  while (stack.length > 0) {
    const node = stack.pop()!;

    if (!SUPPORTED_TYPES.has(node.type)) {
      // FR-SEL-04: silently ignore unsupported types
      continue;
    }

    if (node.type === 'GROUP') {
      // FR-SEL-03: traverse GROUP children iteratively
      const group = node as GroupNode;
      for (let i = group.children.length - 1; i >= 0; i--) {
        stack.push(group.children[i]);
      }
      continue;
    }

    eligible.push(node);
  }

  return eligible;
}
