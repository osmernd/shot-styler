/**
 * Pipeline orchestrator module.
 *
 * Chains all core modules into the sequential pipeline described in
 * agent.md §3. Processes nodes one-by-one to minimize peak memory
 * (NFR-PERF-05), wraps each node in try/catch (FR-ERR-01), and sends
 * progress messages back to the UI.
 *
 * Phase 4 refactor: uses extracted duplicates module.
 *
 * Requirements: agent.md §3 pipeline steps 1–8
 */

import { Settings } from '../types/settings';
import { PluginToUIMessage } from '../types/messages';
import { getEligibleNodes } from './selection';
import { validateImageFills, getFirstImagePaint } from './validation';
import { getNextNumber } from './counter';
import { formatStyleName, formatFrameStyleName, formatNumber } from './naming';
import { createStyleForNode, applyExistingStyle } from './styleCreator';
import { buildHashMap, findExistingStyle, registerStyle } from './duplicates';
import { getExistingGroups } from './groups';

/** Summary returned after pipeline execution. */
export interface PipelineResult {
  created: number;
  skipped: number;
  reused: number;
  reasons: string[];
}

/**
 * Sends a typed message from the plugin sandbox to the UI iframe.
 */
function sendToUI(message: PluginToUIMessage): void {
  figma.ui.postMessage(message);
}

/**
 * Runs the full style-creation pipeline.
 *
 * Pipeline steps (see agent.md §3):
 * 1. Gather selection
 * 2. Filter & validate
 * 3. Load settings (passed in as parameter)
 * 4. Resolve folder path & detect counter / collision tracker
 * 5. (Optional) Hash check for duplicates
 * 6. Create styles — one node at a time
 * 7. Persist state (handled by caller in code.ts)
 * 8. Refresh groups and report results
 *
 * @param settings - The current user settings.
 * @returns A `PipelineResult` summarizing what happened.
 */
export function runPipeline(settings: Settings): PipelineResult {
  const result: PipelineResult = {
    created: 0,
    skipped: 0,
    reused: 0,
    reasons: [],
  };

  // ── Step 1: Gather selection ──────────────────────────────────
  const selection = figma.currentPage.selection;

  if (selection.length === 0) {
    sendToUI({ type: 'error', message: 'Select at least one image layer.' });
    return result;
  }

  // ── Step 2: Filter & validate ─────────────────────────────────
  const eligible = getEligibleNodes(selection);
  const { valid, skipped } = validateImageFills(eligible);

  result.skipped = skipped.length;

  // Aggregate skip reasons
  const reasonCounts = new Map<string, number>();
  for (const s of skipped) {
    const count = reasonCounts.get(s.reason) || 0;
    reasonCounts.set(s.reason, count + 1);
  }
  for (const [reason, count] of reasonCounts) {
    result.reasons.push(`${reason} (${count})`);
  }

  if (valid.length === 0) {
    sendToUI({
      type: 'error',
      message: 'No image layers found in selection.',
    });
    return result;
  }

  // ── Step 4: Resolve folder path & counter/collision setup ─────
  const folderPath = settings.targetGroup || settings.folder;
  let nextNumber = 0;
  const existingStyleNames = new Set<string>();
  const runNames = new Set<string>();

  if (settings.useFrameNames) {
    // Collect existing style names for collision detection (FR-FRN-06)
    for (const style of figma.getLocalPaintStyles()) {
      existingStyleNames.add(style.name.toLowerCase());
    }
  } else {
    nextNumber = getNextNumber(folderPath, settings.baseName);
  }

  // ── Step 5: (Optional) Build hash map for duplicate detection ─
  let hashMap: Map<string, PaintStyle> | null = null;
  if (settings.duplicateDetection) {
    hashMap = buildHashMap();
  }

  // ── Step 6: Create styles — sequential processing ─────────────
  const total = valid.length;

  for (let i = 0; i < total; i++) {
    const node = valid[i];

    // Send progress to UI
    sendToUI({ type: 'progress', current: i + 1, total });

    try {
      // FR-DUP-03: Check for duplicate (if enabled)
      if (hashMap) {
        const fills = (node as GeometryMixin).fills as ReadonlyArray<Paint>;
        const imagePaint = getFirstImagePaint(fills);

        if (imagePaint && imagePaint.imageHash) {
          const existingStyle = findExistingStyle(hashMap, imagePaint.imageHash);

          if (existingStyle) {
            // FR-DUP-04: Reuse existing style — do NOT increment counter
            if (settings.autoApply) {
              applyExistingStyle(node, existingStyle);
            }
            result.reused++;
            continue;
          }
        }
      }

      // Determine style name based on naming mode
      let styleName: string;
      if (settings.useFrameNames) {
        let attempt = 1;
        styleName = formatFrameStyleName(folderPath, node.name, attempt);
        while (
          existingStyleNames.has(styleName.toLowerCase()) ||
          runNames.has(styleName.toLowerCase())
        ) {
          attempt++;
          styleName = formatFrameStyleName(folderPath, node.name, attempt);
        }
        runNames.add(styleName.toLowerCase());
      } else {
        styleName = formatStyleName(
          folderPath,
          settings.baseName,
          nextNumber,
          settings.padding
        );
      }

      const newStyle = createStyleForNode(node, styleName, settings.autoApply);

      // Register in hash map for intra-run duplicate detection
      if (hashMap && newStyle.paints.length > 0) {
        const paint = newStyle.paints[0] as ImagePaint;
        if (paint.imageHash) {
          registerStyle(hashMap, paint.imageHash, newStyle);
        }
      }

      if (!settings.useFrameNames) {
        nextNumber++;
      }
      result.created++;
    } catch (err) {
      // FR-ERR-01: skip failing node, log reason, continue processing
      const message = err instanceof Error ? err.message : String(err);
      result.skipped++;
      result.reasons.push(`Failed on "${node.name}": ${message}`);
      console.warn(`[Shot Styles] Error processing node "${node.name}":`, err);
    }
  }

  // ── Step 8: Refresh groups and report results ─────────────────
  // Broadcast updated group tree to UI (FR-GRP-09)
  sendToUI({
    type: 'existingGroups',
    groups: getExistingGroups(),
  });

  sendToUI({
    type: 'complete',
    created: result.created,
    skipped: result.skipped,
    reused: result.reused,
    reasons: result.reasons,
  });

  // Send next number update (if in sequential mode)
  if (!settings.useFrameNames) {
    sendToUI({
      type: 'nextNumber',
      next: nextNumber,
      formatted: formatNumber(nextNumber, settings.padding),
    });
  }

  return result;
}
