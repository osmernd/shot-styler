/**
 * UI iframe entry point — Phase 6 complete.
 *
 * Handles:
 * - Dark/light theme detection (NFR-ACC-04)
 * - DOM element references and form state
 * - Frame name preservation mode toggle & dynamic window resizing (FR-FRN-01, PRD §6)
 * - Target group tree browser & breadcrumb navigation (FR-GRP-01–10)
 * - Deep nesting warning check (5+ levels) (FR-NEST-04)
 * - Incoming messages from plugin sandbox (settings, selection, next number, existing groups, results)
 * - Outgoing messages to plugin sandbox (createStyles, updateSettings, requestNextNumber, requestGroups, resizeWindow)
 */

import { PluginToUIMessage, UIToPluginMessage, GroupNode } from './types/messages';
import { Settings } from './types/settings';

// ─── Theme Detection (NFR-ACC-04) ────────────────────────────────

function applyTheme(): void {
  const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
}

applyTheme();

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

// Phase 6 DOM References
const toggleFrameNames = document.getElementById('toggle-frame-names') as HTMLDivElement;
const sequentialFields = document.getElementById('sequential-fields') as HTMLDivElement;
const groupBrowserTree = document.getElementById('group-browser-tree') as HTMLDivElement;
const groupEmptyState = document.getElementById('group-empty-state') as HTMLDivElement;
const btnNewFolder = document.getElementById('btn-new-folder') as HTMLButtonElement;
const newFolderWrapper = document.getElementById('new-folder-input-wrapper') as HTMLDivElement;
const inputNewFolder = document.getElementById('input-new-folder') as HTMLInputElement;
const btnAddFolder = document.getElementById('btn-add-folder') as HTMLButtonElement;
const btnCancelFolder = document.getElementById('btn-cancel-folder') as HTMLButtonElement;
const breadcrumbBar = document.getElementById('breadcrumb-bar') as HTMLDivElement;
const nestingWarning = document.getElementById('nesting-warning') as HTMLParagraphElement;

// ─── UI State ────────────────────────────────────────────────────

let currentSelectionCount = 0;
let isProcessing = false;
let useFrameNamesState = false;
let targetGroupState = '';
let existingGroupsData: GroupNode[] = [];
const expandedGroupPaths = new Set<string>();

// ─── Helpers ─────────────────────────────────────────────────────

function postToPlugin(message: UIToPluginMessage): void {
  parent.postMessage({ pluginMessage: message }, '*');
}

function updateButtonState(): void {
  createButton.disabled = currentSelectionCount === 0 || isProcessing;
}

function setStatus(text: string, style?: 'success' | 'error' | 'progress'): void {
  statusMessage.textContent = text;
  statusMessage.className = 'status-bar__message';
  if (style) {
    statusMessage.classList.add(`status-bar__message--${style}`);
  }
}

function clearStatusAfter(ms: number): void {
  setTimeout(() => {
    setStatus('');
  }, ms);
}

function checkNestingDepth(path: string): void {
  const levels = path.split('/').filter((s) => s.trim().length > 0).length;
  if (levels >= 5) {
    nestingWarning.classList.remove('hidden');
  } else {
    nestingWarning.classList.add('hidden');
  }
}

function collectSettings(): Settings {
  return {
    folder: folderInput.value.trim() || 'Picture',
    baseName: baseNameInput.value.trim() || 'Shot',
    padding: parseInt(paddingSelect.value, 10) as 2 | 3 | 4,
    duplicateDetection: duplicateCheckbox.checked,
    autoApply: true,
    useFrameNames: useFrameNamesState,
    targetGroup: targetGroupState || folderInput.value.trim() || 'Picture',
  };
}

// ─── Phase 6: Toggle Frame Names Mode ────────────────────────────

function applyFrameNamesMode(enabled: boolean, notifyPlugin = true): void {
  useFrameNamesState = enabled;
  toggleFrameNames.setAttribute('aria-checked', String(enabled));

  if (enabled) {
    sequentialFields.classList.add('hidden');
    postToPlugin({ type: 'resizeWindow', width: 480, height: 550 });
  } else {
    sequentialFields.classList.remove('hidden');
    postToPlugin({ type: 'resizeWindow', width: 480, height: 700 });
  }

  if (notifyPlugin) {
    postToPlugin({ type: 'updateSettings', key: 'useFrameNames', value: enabled });
  }
}

toggleFrameNames.addEventListener('click', () => {
  applyFrameNamesMode(!useFrameNamesState);
});

toggleFrameNames.addEventListener('keydown', (e: KeyboardEvent) => {
  if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault();
    applyFrameNamesMode(!useFrameNamesState);
  }
});

// ─── Phase 6: Breadcrumb Navigation ──────────────────────────────

function updateBreadcrumbs(path: string): void {
  breadcrumbBar.innerHTML = '';

  const rootItem = document.createElement('span');
  rootItem.className = 'breadcrumb-item breadcrumb-item--root';
  rootItem.textContent = '📁 Root';
  rootItem.addEventListener('click', () => {
    selectGroupPath('');
  });
  breadcrumbBar.appendChild(rootItem);

  const segments = path.split('/').filter((s) => s.trim().length > 0);
  let currentAccumulated = '';

  for (const segment of segments) {
    const sep = document.createElement('span');
    sep.className = 'breadcrumb-separator';
    sep.textContent = ' / ';
    breadcrumbBar.appendChild(sep);

    currentAccumulated = currentAccumulated ? `${currentAccumulated}/${segment}` : segment;
    const itemPath = currentAccumulated;

    const item = document.createElement('span');
    item.className = 'breadcrumb-item';
    item.textContent = segment;
    item.addEventListener('click', () => {
      selectGroupPath(itemPath);
    });
    breadcrumbBar.appendChild(item);
  }
}

// ─── Phase 6: Group Browser Rendering ────────────────────────────

function selectGroupPath(path: string, notifyPlugin = true): void {
  targetGroupState = path;
  if (path) {
    folderInput.value = path;
  }
  updateBreadcrumbs(path);
  checkNestingDepth(path);
  renderGroupTree();

  if (notifyPlugin) {
    postToPlugin({ type: 'updateSettings', key: 'targetGroup', value: path });
    postToPlugin({ type: 'updateSettings', key: 'folder', value: path || 'Picture' });
  }
}

function createGroupNodeElement(node: GroupNode): HTMLElement {
  const wrapper = document.createElement('div');
  wrapper.className = 'group-node';

  const row = document.createElement('div');
  row.className = 'group-row';
  if (node.path.toLowerCase() === targetGroupState.toLowerCase()) {
    row.classList.add('group-row--selected');
  }

  const hasChildren = node.children.length > 0;
  const isExpanded = expandedGroupPaths.has(node.path);

  const chevron = document.createElement('span');
  chevron.className = 'group-row__chevron';
  chevron.textContent = hasChildren ? (isExpanded ? '▼' : '▶') : '';
  row.appendChild(chevron);

  const icon = document.createElement('span');
  icon.className = 'group-row__icon';
  icon.textContent = '📁';
  row.appendChild(icon);

  const name = document.createElement('span');
  name.className = 'group-row__name';
  name.textContent = node.name;
  row.appendChild(name);

  const count = document.createElement('span');
  name.title = node.path;
  count.className = 'group-row__count';
  count.textContent = `${node.styleCount} style${node.styleCount === 1 ? '' : 's'}`;
  row.appendChild(count);

  // Chevron click toggles expansion
  chevron.addEventListener('click', (e: Event) => {
    e.stopPropagation();
    if (hasChildren) {
      if (expandedGroupPaths.has(node.path)) {
        expandedGroupPaths.delete(node.path);
      } else {
        expandedGroupPaths.add(node.path);
      }
      renderGroupTree();
    }
  });

  // Row click selects folder
  row.addEventListener('click', () => {
    selectGroupPath(node.path);
    if (hasChildren && !expandedGroupPaths.has(node.path)) {
      expandedGroupPaths.add(node.path);
      renderGroupTree();
    }
  });

  wrapper.appendChild(row);

  if (hasChildren && isExpanded) {
    const childrenContainer = document.createElement('div');
    childrenContainer.className = 'group-children';
    for (const child of node.children) {
      childrenContainer.appendChild(createGroupNodeElement(child));
    }
    wrapper.appendChild(childrenContainer);
  }

  return wrapper;
}

function renderGroupTree(): void {
  // Remove existing rendered nodes while preserving empty state element
  const children = Array.from(groupBrowserTree.children);
  for (const child of children) {
    if (child.id !== 'group-empty-state') {
      groupBrowserTree.removeChild(child);
    }
  }

  if (existingGroupsData.length === 0) {
    groupEmptyState.classList.remove('hidden');
  } else {
    groupEmptyState.classList.add('hidden');
    for (const rootNode of existingGroupsData) {
      groupBrowserTree.appendChild(createGroupNodeElement(rootNode));
    }
  }
}

// ─── Phase 6: New Folder Inline Creation ─────────────────────────

function showNewFolderInput(): void {
  btnNewFolder.classList.add('hidden');
  newFolderWrapper.classList.remove('hidden');
  inputNewFolder.value = '';
  inputNewFolder.focus();
}

function hideNewFolderInput(): void {
  newFolderWrapper.classList.add('hidden');
  btnNewFolder.classList.remove('hidden');
}

function submitNewFolder(): void {
  const val = inputNewFolder.value.trim();
  if (val) {
    // If targetGroup is selected and val doesn't start with / or root, append to current group
    let newPath = val;
    if (targetGroupState && !val.includes('/')) {
      newPath = `${targetGroupState}/${val}`;
    }
    selectGroupPath(newPath);
  }
  hideNewFolderInput();
}

btnNewFolder.addEventListener('click', showNewFolderInput);
btnCancelFolder.addEventListener('click', hideNewFolderInput);
btnAddFolder.addEventListener('click', submitNewFolder);

inputNewFolder.addEventListener('keydown', (e: KeyboardEvent) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    submitNewFolder();
  } else if (e.key === 'Escape') {
    hideNewFolderInput();
  }
});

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

folderInput.addEventListener('input', () => {
  const value = folderInput.value.trim();
  targetGroupState = value;
  updateBreadcrumbs(value);
  checkNestingDepth(value);
  renderGroupTree();
  debouncedSettingsUpdate('folder', value || 'Picture');
  debouncedSettingsUpdate('targetGroup', value);
});

baseNameInput.addEventListener('input', () => {
  const value = baseNameInput.value.trim();
  debouncedSettingsUpdate('baseName', value || 'Shot');
});

paddingSelect.addEventListener('change', () => {
  const value = parseInt(paddingSelect.value, 10);
  postToPlugin({ type: 'updateSettings', key: 'padding', value });
});

duplicateCheckbox.addEventListener('change', () => {
  postToPlugin({
    type: 'updateSettings',
    key: 'duplicateDetection',
    value: duplicateCheckbox.checked,
  });
});

// ─── Populate Form ───────────────────────────────────────────────

function populateForm(settings: Settings): void {
  folderInput.value = settings.folder;
  baseNameInput.value = settings.baseName;
  paddingSelect.value = String(settings.padding);
  duplicateCheckbox.checked = settings.duplicateDetection;

  targetGroupState = settings.targetGroup || settings.folder;
  updateBreadcrumbs(targetGroupState);
  checkNestingDepth(targetGroupState);

  applyFrameNamesMode(Boolean(settings.useFrameNames), false);
}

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
    case 'selectionChange': {
      currentSelectionCount = msg.count;
      selectionCount.textContent = `${msg.count} selected`;
      updateButtonState();
      break;
    }

    case 'settingsLoaded': {
      populateForm(msg.settings);
      break;
    }

    case 'nextNumber': {
      nextNumberInput.value = msg.formatted;
      break;
    }

    case 'existingGroups': {
      existingGroupsData = msg.groups;
      // Auto-expand root level groups on first load
      if (expandedGroupPaths.size === 0) {
        for (const g of existingGroupsData) {
          expandedGroupPaths.add(g.path);
        }
      }
      renderGroupTree();
      break;
    }

    case 'progress': {
      setStatus(`Processing ${msg.current} of ${msg.total}…`, 'progress');
      break;
    }

    case 'complete': {
      isProcessing = false;
      createButton.textContent = 'Create Styles';
      updateButtonState();

      const parts: string[] = [];
      if (msg.created > 0) parts.push(`Created ${msg.created}`);
      if (msg.reused > 0) parts.push(`Reused ${msg.reused}`);
      if (msg.skipped > 0) parts.push(`Skipped ${msg.skipped}`);

      const resultText = parts.join(', ');
      setStatus(resultText || 'Done', 'success');
      clearStatusAfter(5000);
      break;
    }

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
