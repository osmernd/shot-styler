/**
 * Naming module.
 *
 * Formats a style name with folder, base name, and zero-padded number.
 * Handles overflow gracefully — when the number exceeds the padding
 * capacity, the natural number is used without truncation.
 *
 * Requirements: FR-NUM-05, FR-NUM-06
 */

/**
 * Formats a complete style name in the form `{folder}/{baseName} {paddedNumber}`.
 *
 * @param folder   - The folder portion (e.g. "Picture" or deep path "Marketing/Social").
 * @param baseName - The base name (e.g. "Shot").
 * @param number   - The sequential number to format.
 * @param padding  - The number of digits to zero-pad to (2, 3, or 4).
 * @returns The fully formatted style name.
 *
 * @example
 * formatStyleName('Picture', 'Shot', 1, 3)   // → 'Picture/Shot 001'
 * formatStyleName('Picture', 'Shot', 999, 3)  // → 'Picture/Shot 999'
 * formatStyleName('Picture', 'Shot', 1000, 3) // → 'Picture/Shot 1000'  (overflow)
 */
export function formatStyleName(
  folder: string,
  baseName: string,
  number: number,
  padding: number
): string {
  const cleanFolder = folder.replace(/\/+$/, '').trim();
  // FR-NUM-05: zero-pad using padStart
  // FR-NUM-06: if number exceeds max for padding, natural number is used
  const paddedNumber = String(number).padStart(padding, '0');
  return cleanFolder ? `${cleanFolder}/${baseName} ${paddedNumber}` : `${baseName} ${paddedNumber}`;
}

/**
 * Formats a style name using the node's actual name (Phase 6).
 * Handles name collisions by appending ` (2)`, ` (3)`, etc.
 *
 * @param folder         - The folder portion (e.g. "Marketing").
 * @param frameName      - The node's name (e.g. "hero-banner").
 * @param collisionCount - The 1-based occurrence count of this name (1 = no suffix, 2 = ` (2)`).
 * @returns The formatted style name.
 */
export function formatFrameStyleName(
  folder: string,
  frameName: string,
  collisionCount: number
): string {
  const cleanFolder = folder.replace(/\/+$/, '').trim();
  const suffix = collisionCount > 1 ? ` (${collisionCount})` : '';
  return cleanFolder ? `${cleanFolder}/${frameName}${suffix}` : `${frameName}${suffix}`;
}

/**
 * Formats just the number portion (used for UI display of "Next" number).
 *
 * @param number  - The number to format.
 * @param padding - The number of digits to pad to.
 * @returns The zero-padded number string.
 */
export function formatNumber(number: number, padding: number): string {
  return String(number).padStart(padding, '0');
}
