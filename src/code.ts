/**
 * Plugin sandbox entry point.
 *
 * Initializes the Figma plugin UI, handles messages from the UI iframe,
 * and wires up selection change listeners.
 */

import { UIToPluginMessage } from './types/messages';
import { Settings, DEFAULT_SETTINGS } from './types/settings';
import { runPipeline } from './core/pipeline';
import { getNextNumber } from './core/counter';
import { formatNumber } from './core/naming';

// ─── Show UI ─────────────────────────────────────────────────────
figma.showUI(__html__, { width: 320, height: 400 });

// ─── Selection change listener (FR-SEL-05, FR-SEL-06) ───────────
function sendSelectionCount(): void {
  const count = figma.currentPage.selection.length;
  figma.ui.postMessage({ type: 'selectionChange', count });
}

figma.on('selectionchange', () => {
  sendSelectionCount();
});

// ─── Settings helpers ────────────────────────────────────────────
const STORAGE_KEY = 'shotStyles_settings';

async function loadSettings(): Promise<Settings> {
  try {
    const stored = await figma.clientStorage.getAsync(STORAGE_KEY);
    if (stored && typeof stored === 'object') {
      return { ...DEFAULT_SETTINGS, ...stored } as Settings;
    }
  } catch (err) {
    // FR-ERR-02: fall back to defaults without blocking
    console.warn('[Shot Styles] Failed to load settings:', err);
  }
  return { ...DEFAULT_SETTINGS };
}

async function saveSettings(settings: Settings): Promise<void> {
  try {
    await figma.clientStorage.setAsync(STORAGE_KEY, settings);
  } catch (err) {
    // FR-ERR-03: log warning but don't interrupt
    console.warn('[Shot Styles] Failed to save settings:', err);
  }
}

// ─── Plugin initialization ──────────────────────────────────────
let currentSettings: Settings = { ...DEFAULT_SETTINGS };

async function initialize(): Promise<void> {
  currentSettings = await loadSettings();

  // Send loaded settings to UI
  figma.ui.postMessage({
    type: 'settingsLoaded',
    settings: currentSettings,
  });

  // Send initial selection count
  sendSelectionCount();

  // Send initial next number
  const next = getNextNumber(currentSettings.folder, currentSettings.baseName);
  figma.ui.postMessage({
    type: 'nextNumber',
    next,
    formatted: formatNumber(next, currentSettings.padding),
  });
}

initialize();

// ─── Message handler (UI → Plugin) ──────────────────────────────
figma.ui.onmessage = async (msg: UIToPluginMessage) => {
  switch (msg.type) {
    case 'createStyles': {
      // Use the settings sent from the UI
      currentSettings = msg.settings;
      await saveSettings(currentSettings);

      // Run the pipeline
      const result = runPipeline(currentSettings);

      // FR-NOT-01 through FR-NOT-05: figma.notify summary
      if (result.created > 0 && result.skipped > 0) {
        figma.notify(`Created ${result.created}, Skipped ${result.skipped}`);
      } else if (result.created > 0) {
        const reusedInfo = result.reused > 0 ? `, Reused ${result.reused}` : '';
        figma.notify(`Created ${result.created} Paint Styles${reusedInfo}`);
      }
      // Error cases (no selection, no valid nodes) are handled in pipeline.ts
      break;
    }

    case 'updateSettings': {
      // Update a single setting key
      const { key, value } = msg;
      (currentSettings as unknown as Record<string, unknown>)[key] = value;
      await saveSettings(currentSettings);

      // If folder or baseName changed, recalculate next number
      if (key === 'folder' || key === 'baseName') {
        const next = getNextNumber(currentSettings.folder, currentSettings.baseName);
        figma.ui.postMessage({
          type: 'nextNumber',
          next,
          formatted: formatNumber(next, currentSettings.padding),
        });
      }

      // If padding changed, reformat the next number display
      if (key === 'padding') {
        const next = getNextNumber(currentSettings.folder, currentSettings.baseName);
        figma.ui.postMessage({
          type: 'nextNumber',
          next,
          formatted: formatNumber(next, currentSettings.padding),
        });
      }
      break;
    }

    case 'requestNextNumber': {
      const next = getNextNumber(msg.folder, msg.baseName);
      figma.ui.postMessage({
        type: 'nextNumber',
        next,
        formatted: formatNumber(next, currentSettings.padding),
      });
      break;
    }
  }
};
