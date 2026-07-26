/**
 * Counter detection module.
 *
 * Scans all existing local Paint Styles and determines the next
 * sequential number for a given folder + base name combination.
 *
 * Requirements: FR-NUM-01 through FR-NUM-04
 */

/**
 * Builds a regex that matches style names in the format:
 * `{folder}/{baseName} {digits}`
 *
 * Escapes special regex characters in folder and baseName.
 */
function buildPattern(folder: string, baseName: string): RegExp {
  const cleanFolder = folder.replace(/\/+$/, '').trim();
  const escFolder = cleanFolder.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const escBase = baseName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return cleanFolder ? new RegExp(`^${escFolder}/${escBase} (\\d+)$`) : new RegExp(`^${escBase} (\\d+)$`);
}

/**
 * Scans all local Paint Styles and returns the next sequential number
 * for the given folder/baseName combination.
 *
 * - If matching styles exist, returns `max(existingNumbers) + 1`.
 * - If no matching styles exist, returns `1` (FR-NUM-04).
 *
 * @param folder   - The folder portion of the style name (e.g. "Picture").
 * @param baseName - The base name prefix (e.g. "Shot").
 * @returns The next number to use.
 */
export function getNextNumber(folder: string, baseName: string): number {
  const pattern = buildPattern(folder, baseName);
  const styles = figma.getLocalPaintStyles();
  let maxNumber = 0;

  for (const style of styles) {
    const match = style.name.match(pattern);
    if (match) {
      const num = parseInt(match[1], 10);
      if (num > maxNumber) {
        maxNumber = num;
      }
    }
  }

  // FR-NUM-04: if no matching styles, start at 1
  return maxNumber + 1;
}
