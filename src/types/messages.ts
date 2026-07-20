import { Settings } from './settings';

// ─── Plugin Code → UI Messages ───────────────────────────────────
// See agent.md §6.1

export interface SelectionChangeMessage {
  type: 'selectionChange';
  count: number;
}

export interface SettingsLoadedMessage {
  type: 'settingsLoaded';
  settings: Settings;
}

export interface NextNumberMessage {
  type: 'nextNumber';
  next: number;
  formatted: string;
}

export interface ProgressMessage {
  type: 'progress';
  current: number;
  total: number;
}

export interface CompleteMessage {
  type: 'complete';
  created: number;
  skipped: number;
  reused: number;
  reasons: string[];
}

export interface ErrorMessage {
  type: 'error';
  message: string;
}

/** Union of all messages sent from the plugin sandbox to the UI. */
export type PluginToUIMessage =
  | SelectionChangeMessage
  | SettingsLoadedMessage
  | NextNumberMessage
  | ProgressMessage
  | CompleteMessage
  | ErrorMessage;

// ─── UI → Plugin Code Messages ───────────────────────────────────
// See agent.md §6.2

export interface CreateStylesMessage {
  type: 'createStyles';
  settings: Settings;
}

export interface UpdateSettingsMessage {
  type: 'updateSettings';
  key: keyof Settings;
  value: string | number | boolean;
}

export interface RequestNextNumberMessage {
  type: 'requestNextNumber';
  folder: string;
  baseName: string;
}

/** Union of all messages sent from the UI to the plugin sandbox. */
export type UIToPluginMessage =
  | CreateStylesMessage
  | UpdateSettingsMessage
  | RequestNextNumberMessage;
