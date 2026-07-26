/**
 * Plugin sandbox entry point.
 *
 * Initializes the Figma plugin UI, handles messages from the UI iframe,
 * and wires up selection change listeners.
 *
 * Uses extracted storage, counter, naming and notifications modules.
 */

import { UIToPluginMessage } from './types/messages';
import { Settings, DEFAULT_SETTINGS } from './types/settings';
import { runPipeline } from './core/pipeline';
import { getNextNumber } from './core/counter';
import { formatNumber } from './core/naming';
import { loadSettings, saveSettings } from './core/storage';
import { showResult } from './core/notifications';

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

// ─── Plugin initialization ──────────────────────────────────────
let currentSettings: Settings = { ...DEFAULT_SETTINGS };

async function initialize(): Promise<void> {
  // FR-SET-02: Load settings on plugin launch
  currentSettings = await loadSettings();

  // Send loaded settings to UI to populate form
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

// ─── Helper: send next number to UI ─────────────────────────────
function sendNextNumber(): void {
  const next = getNextNumber(currentSettings.folder, currentSettings.baseName);
  figma.ui.postMessage({
    type: 'nextNumber',
    next,
    formatted: formatNumber(next, currentSettings.padding),
  });
}

// ─── Message handler (UI → Plugin) ──────────────────────────────
figma.ui.onmessage = async (msg: UIToPluginMessage) => {
  switch (msg.type) {
    case 'createStyles': {
      // Use the settings sent from the UI
      currentSettings = msg.settings;
      await saveSettings(currentSettings);

      // Run the pipeline
      const result = runPipeline(currentSettings);

      // FR-NOT-01–05: show summary notification via notifications module
      if (result.created > 0 || result.reused > 0 || result.skipped > 0) {
        showResult(result);
      }
      // Error cases (no selection, no valid nodes) are handled in pipeline.ts
      break;
    }

    case 'updateSettings': {
      // FR-SET-04: save settings on input change
      const { key, value } = msg;
      (currentSettings as unknown as Record<string, unknown>)[key] = value;
      await saveSettings(currentSettings);

      // Recalculate next number if relevant fields changed
      if (key === 'folder' || key === 'baseName' || key === 'padding') {
        sendNextNumber();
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
