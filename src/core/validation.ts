/**
 * Image validation module.
 *
 * Inspects each node's `fills` array and separates nodes into "valid"
 * (has at least one IMAGE fill) and "skipped" (with a reason string).
 *
 * Requirements: FR-VAL-01 through FR-VAL-06
 */

/** A node that was skipped during validation, along with the reason. */
export interface SkippedNode {
  node: SceneNode;
  reason: string;
}

/** The result of validating a set of nodes for image fills. */
export interface ValidationResult {
  /** Nodes that have at least one IMAGE fill. */
  valid: SceneNode[];
  /** Nodes that were skipped, with reasons. */
  skipped: SkippedNode[];
}

/**
 * Type guard: checks whether a node has a `fills` property that is
 * a readable array (not the special figma.mixed symbol).
 */
function hasFills(
  node: SceneNode
): node is SceneNode & { fills: ReadonlyArray<Paint> } {
  return (
    'fills' in node &&
    Array.isArray((node as GeometryMixin).fills)
  );
}

/**
 * Returns the first IMAGE-type paint from a fills array, or null.
 * FR-VAL-06: uses the first IMAGE fill if multiple fills exist.
 */
export function getFirstImagePaint(
  fills: ReadonlyArray<Paint>
): ImagePaint | null {
  for (const fill of fills) {
    if (fill.type === 'IMAGE') {
      return fill as ImagePaint;
    }
  }
  return null;
}

/**
 * Validates an array of scene nodes for image fills.
 *
 * @param nodes - Eligible scene nodes (output of `getEligibleNodes`).
 * @returns A `ValidationResult` with valid and skipped arrays.
 */
export function validateImageFills(nodes: SceneNode[]): ValidationResult {
  const valid: SceneNode[] = [];
  const skipped: SkippedNode[] = [];

  for (const node of nodes) {
    // FR-VAL-04: skip nodes with no fills property
    if (!hasFills(node)) {
      skipped.push({ node, reason: 'No fills property' });
      continue;
    }

    const fills = node.fills as ReadonlyArray<Paint>;

    // FR-VAL-04: skip nodes with empty fills array
    if (fills.length === 0) {
      skipped.push({ node, reason: 'Empty fills array' });
      continue;
    }

    // FR-VAL-01 + FR-VAL-02: check for at least one IMAGE fill
    const imagePaint = getFirstImagePaint(fills);
    if (!imagePaint) {
      // FR-VAL-03: only non-image fills present
      skipped.push({ node, reason: 'No image fill' });
      continue;
    }

    valid.push(node);
  }

  return { valid, skipped };
}
