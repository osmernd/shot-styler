/**
 * UI iframe entry point — Phase 3 + Phase 4 complete.
 *
 * Handles:
 * - Dark/light theme detection (NFR-ACC-04)
 * - DOM element references and form state
 * - Incoming messages from the plugin sandbox (settings, selection, next number, results)
 * - Outgoing messages to the plugin sandbox (createStyles, updateSettings, requestNextNumber)
 * - Button state management (disabled when no selection)
 */

import { PluginToUIMessage, UIToPluginMessage } from './types/messages';
import { Settings } from './types/settings';

// ─── Theme Detection (NFR-ACC-04) ────────────────────────────────

/**
 * Detects the current Figma theme and applies the data-theme attribute.
 * Figma's iframe inherits the system dark mode preference.
 */
function applyTheme(): void {
  const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
}

// Apply on load
applyTheme();

// Listen for system theme changes
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
  applyTheme();
});

// ─── DOM References ──────────────────────────────────────────────

const folderInput = document.getElementById('input-folder') as HTMLInputElement;
const baseNameInput = document.getElementById('input-baseName') as HTMLInputElement;
const nextNumberInput = document.getElementById('input-nextNumber') as HTMLInputElement;
const paddingSelect = document.getElementById('select-padding') as HTMLSelectElement;
const duplicateCheckbox = document.getElementById('check-duplicates') as HTMLInputElement;
const createButton = document.getElementById('btn-create') as HTMLButtonElement;
const selectionCount = document.getElementById('selection-count') as HTMLSpanElement;
const statusMessage = document.getElementById('status-message') as HTMLSpanElement;
const settingsForm = document.getElementById('settings-form') as HTMLFormElement;

// ─── UI State ────────────────────────────────────────────────────

let currentSelectionCount = 0;
let isProcessing = false;

// ─── Helpers ─────────────────────────────────────────────────────

/**
 * Sends a typed message from the UI to the plugin sandbox.
 */
function postToPlugin(message: UIToPluginMessage): void {
  parent.postMessage({ pluginMessage: message }, '*');
}

/**
 * Updates the Create button's disabled state.
 * Disabled when: no selection, or currently processing.
 */
function updateButtonState(): void {
  createButton.disabled = currentSelectionCount === 0 || isProcessing;
}

/**
 * Sets the status bar message with an optional style class.
 */
function setStatus(text: string, style?: 'success' | 'error' | 'progress'): void {
  statusMessage.textContent = text;
  statusMessage.className = 'status-bar__message';
  if (style) {
    statusMessage.classList.add(`status-bar__message--${style}`);
  }
}

/**
 * Clears the status bar after a delay.
 */
function clearStatusAfter(ms: number): void {
  setTimeout(() => {
    setStatus('');
  }, ms);
}

/**
 * Collects current form values into a Settings object.
 */
function collectSettings(): Settings {
  return {
    folder: folderInput.value.trim() || 'Picture',
    baseName: baseNameInput.value.trim() || 'Shot',
    padding: parseInt(paddingSelect.value, 10) as 2 | 3 | 4,
    duplicateDetection: duplicateCheckbox.checked,
    autoApply: true,
  };
}

/**
 * Populates form fields from a Settings object.
 */
function populateForm(settings: Settings): void {
  folderInput.value = settings.folder;
  baseNameInput.value = settings.baseName;
  paddingSelect.value = String(settings.padding);
  duplicateCheckbox.checked = settings.duplicateDetection;
}

// ─── Debounced settings update ───────────────────────────────────

let settingsDebounceTimer: ReturnType<typeof setTimeout> | null = null;

function debouncedSettingsUpdate(key: keyof Settings, value: string | number | boolean): void {
  if (settingsDebounceTimer) {
    clearTimeout(settingsDebounceTimer);
  }
  settingsDebounceTimer = setTimeout(() => {
    postToPlugin({ type: 'updateSettings', key, value });
  }, 300);
}

// ─── Form Event Handlers ─────────────────────────────────────────

// Folder input
folderInput.addEventListener('input', () => {
  const value = folderInput.value.trim();
  debouncedSettingsUpdate('folder', value || 'Picture');
});

// Base Name input
baseNameInput.addEventListener('input', () => {
  const value = baseNameInput.value.trim();
  debouncedSettingsUpdate('baseName', value || 'Shot');
});

// Padding dropdown
paddingSelect.addEventListener('change', () => {
  const value = parseInt(paddingSelect.value, 10);
  postToPlugin({ type: 'updateSettings', key: 'padding', value });
});

// Duplicate detection checkbox
duplicateCheckbox.addEventListener('change', () => {
  postToPlugin({
    type: 'updateSettings',
    key: 'duplicateDetection',
    value: duplicateCheckbox.checked,
  });
});

// ─── Form Submit (Create Styles) ─────────────────────────────────

settingsForm.addEventListener('submit', (e: Event) => {
  e.preventDefault();

  if (isProcessing || currentSelectionCount === 0) return;

  isProcessing = true;
  updateButtonState();
  createButton.textContent = 'Creating…';
  setStatus('Processing…', 'progress');

  const settings = collectSettings();
  postToPlugin({ type: 'createStyles', settings });
});

// ─── Incoming Messages (Plugin → UI) ─────────────────────────────

window.onmessage = (event: MessageEvent) => {
  const msg = event.data.pluginMessage as PluginToUIMessage;
  if (!msg || !msg.type) return;

  switch (msg.type) {
    // ── Selection count update ──
    case 'selectionChange': {
      currentSelectionCount = msg.count;
      selectionCount.textContent = `${msg.count} selected`;
      updateButtonState();
      break;
    }

    // ── Settings loaded on init ──
    case 'settingsLoaded': {
      populateForm(msg.settings);
      break;
    }

    // ── Next number update ──
    case 'nextNumber': {
      nextNumberInput.value = msg.formatted;
      break;
    }

    // ── Progress during batch ──
    case 'progress': {
      setStatus(`Processing ${msg.current} of ${msg.total}…`, 'progress');
      break;
    }

    // ── Pipeline complete ──
    case 'complete': {
      isProcessing = false;
      createButton.textContent = 'Create Styles';
      updateButtonState();

      // Build result message
      const parts: string[] = [];
      if (msg.created > 0) parts.push(`Created ${msg.created}`);
      if (msg.reused > 0) parts.push(`Reused ${msg.reused}`);
      if (msg.skipped > 0) parts.push(`Skipped ${msg.skipped}`);

      const resultText = parts.join(', ');
      setStatus(resultText || 'Done', 'success');
      clearStatusAfter(5000);
      break;
    }

    // ── Error ──
    case 'error': {
      isProcessing = false;
      createButton.textContent = 'Create Styles';
      updateButtonState();

      setStatus(msg.message, 'error');
      clearStatusAfter(5000);
      break;
    }
  }
};
