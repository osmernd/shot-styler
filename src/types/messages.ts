import { Settings } from './settings';

/** Node structure representing a folder or leaf style in the group browser hierarchy (Phase 6). */
export interface GroupNode {
  name: string;
  path: string;
  children: GroupNode[];
  styleCount: number;
}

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

export interface ExistingGroupsMessage {
  type: 'existingGroups';
  groups: GroupNode[];
}

/** Union of all messages sent from the plugin sandbox to the UI. */
export type PluginToUIMessage =
  | SelectionChangeMessage
  | SettingsLoadedMessage
  | NextNumberMessage
  | ProgressMessage
  | CompleteMessage
  | ErrorMessage
  | ExistingGroupsMessage;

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

export interface RequestGroupsMessage {
  type: 'requestGroups';
}

export interface ResizeWindowMessage {
  type: 'resizeWindow';
  width: number;
  height: number;
}

/** Union of all messages sent from the UI to the plugin sandbox. */
export type UIToPluginMessage =
  | CreateStylesMessage
  | UpdateSettingsMessage
  | RequestNextNumberMessage
  | RequestGroupsMessage
  | ResizeWindowMessage;
