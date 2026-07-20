// ─── Plugin Settings ─────────────────────────────────────────────

/**
 * Persistent user settings stored in figma.clientStorage.
 * See SRS §6.1 for key definitions and constraints.
 */
export interface Settings {
  /** Parent folder for style names (e.g. "Picture"). Max 100 chars, no `/`. */
  folder: string;
  /** Base name prefix before the number (e.g. "Shot"). Max 100 chars. */
  baseName: string;
  /** Number of zero-padded digits: 2, 3, or 4. */
  padding: 2 | 3 | 4;
  /** Whether to check for duplicate image hashes before creating a style. */
  duplicateDetection: boolean;
  /** Whether to auto-apply the created style back onto the source node. */
  autoApply: boolean;
}

/** Default settings used when no saved state exists (FR-SET-03). */
export const DEFAULT_SETTINGS: Settings = {
  folder: 'Picture',
  baseName: 'Shot',
  padding: 3,
  duplicateDetection: false,
  autoApply: true,
};
