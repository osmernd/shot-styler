/**
 * Storage module.
 *
 * Wraps `figma.clientStorage` for loading and saving plugin settings.
 * Handles read/write failures gracefully per FR-ERR-02 and FR-ERR-03.
 *
 * Requirements: FR-SET-01 through FR-SET-04
 */

import { Settings, DEFAULT_SETTINGS } from '../types/settings';

/** Key used in figma.clientStorage. */
const STORAGE_KEY = 'shotStyles_settings';

/**
 * Loads saved settings from `figma.clientStorage`.
 *
 * - FR-SET-02: Called on plugin launch to populate the UI.
 * - FR-ERR-02: Falls back to `DEFAULT_SETTINGS` if read fails.
 *
 * @returns The saved settings merged with defaults, or defaults on failure.
 */
export async function loadSettings(): Promise<Settings> {
  try {
    const stored = await figma.clientStorage.getAsync(STORAGE_KEY);
    if (stored && typeof stored === 'object') {
      // Merge with defaults to handle missing keys from older versions
      return { ...DEFAULT_SETTINGS, ...stored } as Settings;
    }
  } catch (err) {
    // FR-ERR-02: fall back to defaults without blocking
    console.warn('[Shot Styles] Failed to load settings:', err);
  }
  return { ...DEFAULT_SETTINGS };
}

/**
 * Saves settings to `figma.clientStorage`.
 *
 * - FR-SET-01: Persists folder, baseName, padding, duplicateDetection, autoApply, useFrameNames, targetGroup.
 * - FR-ERR-03: Logs a warning if write fails, but does not interrupt the user.
 *
 * @param settings - The current settings to persist.
 */
export async function saveSettings(settings: Settings): Promise<void> {
  try {
    await figma.clientStorage.setAsync(STORAGE_KEY, settings);
  } catch (err) {
    // FR-ERR-03: log warning but don't interrupt
    console.warn('[Shot Styles] Failed to save settings:', err);
  }
}
