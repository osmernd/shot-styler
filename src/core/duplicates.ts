/**
 * Duplicate detection module.
 *
 * Builds a hash map of existing Paint Styles keyed by imageHash,
 * and provides lookup to find an existing style for a given hash.
 *
 * Requirements: FR-DUP-02 through FR-DUP-04
 */

/**
 * Builds a hash map of imageHash → PaintStyle for all existing
 * local Paint Styles that have an IMAGE fill as their first paint.
 *
 * @returns A Map keyed by imageHash pointing to the corresponding PaintStyle.
 */
export function buildHashMap(): Map<string, PaintStyle> {
  const map = new Map<string, PaintStyle>();
  const styles = figma.getLocalPaintStyles();

  for (const style of styles) {
    if (style.paints.length > 0 && style.paints[0].type === 'IMAGE') {
      const imagePaint = style.paints[0] as ImagePaint;
      if (imagePaint.imageHash) {
        map.set(imagePaint.imageHash, style);
      }
    }
  }

  return map;
}

/**
 * Looks up an existing Paint Style by image hash.
 *
 * @param hashMap  - The pre-built hash map from `buildHashMap()`.
 * @param imageHash - The imageHash to search for.
 * @returns The matching PaintStyle, or null if not found.
 */
export function findExistingStyle(
  hashMap: Map<string, PaintStyle>,
  imageHash: string
): PaintStyle | null {
  return hashMap.get(imageHash) ?? null;
}

/**
 * Registers a newly created style in the hash map so that
 * subsequent nodes with the same image can be detected as duplicates
 * within the same run.
 *
 * @param hashMap  - The hash map to update.
 * @param imageHash - The imageHash of the new style's paint.
 * @param style    - The newly created PaintStyle.
 */
export function registerStyle(
  hashMap: Map<string, PaintStyle>,
  imageHash: string,
  style: PaintStyle
): void {
  hashMap.set(imageHash, style);
}
