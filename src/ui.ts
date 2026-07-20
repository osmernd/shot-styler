/**
 * UI iframe entry point.
 *
 * Listens for messages from the plugin sandbox and handles
 * DOM updates. Full interactivity is implemented in Phase 3.
 */

import { PluginToUIMessage } from './types/messages';

// ─── Message handler (Plugin → UI) ──────────────────────────────
window.onmessage = (event: MessageEvent) => {
  const msg = event.data.pluginMessage as PluginToUIMessage;
  if (!msg || !msg.type) return;

  switch (msg.type) {
    case 'selectionChange':
      console.log(`[Shot Styles UI] Selection: ${msg.count} nodes`);
      break;

    case 'settingsLoaded':
      console.log('[Shot Styles UI] Settings loaded:', msg.settings);
      break;

    case 'nextNumber':
      console.log(`[Shot Styles UI] Next number: ${msg.formatted}`);
      break;

    case 'progress':
      console.log(`[Shot Styles UI] Progress: ${msg.current}/${msg.total}`);
      break;

    case 'complete':
      console.log(
        `[Shot Styles UI] Complete: created=${msg.created}, skipped=${msg.skipped}, reused=${msg.reused}`
      );
      break;

    case 'error':
      console.warn(`[Shot Styles UI] Error: ${msg.message}`);
      break;
  }
};
