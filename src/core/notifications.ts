/**
 * Notifications module.
 *
 * Provides a centralized wrapper around `figma.notify()` for
 * consistent, user-friendly in-canvas feedback.
 *
 * Requirements: FR-NOT-01 through FR-NOT-05
 */

import { PipelineResult } from './pipeline';

/**
 * Shows a summary notification after the pipeline completes.
 *
 * Message format follows the SRS notification requirements:
 * - FR-NOT-01: "Created {N} Paint Styles"
 * - FR-NOT-02: "Created {N}, Skipped {M}"
 * - FR-NOT-03: "No image layers found in selection."
 * - FR-NOT-04: "Select at least one image layer."
 * - FR-NOT-05: Uses `figma.notify()` for in-canvas feedback.
 *
 * @param result - The pipeline execution result.
 */
export function showResult(result: PipelineResult): void {
  const { created, skipped, reused } = result;

  if (created === 0 && skipped === 0 && reused === 0) {
    // This case is typically handled before pipeline runs,
    // but guard against it here too.
    return;
  }

  const parts: string[] = [];

  if (created > 0) {
    parts.push(`Created ${created} Paint Style${created !== 1 ? 's' : ''}`);
  }

  if (reused > 0) {
    parts.push(`Reused ${reused}`);
  }

  if (skipped > 0) {
    parts.push(`Skipped ${skipped}`);
  }

  const message = parts.join(', ');
  figma.notify(message, { timeout: 4000 });
}

/**
 * Shows an error notification for when no valid nodes are found.
 *
 * @param message - The error message to display.
 */
export function showError(message: string): void {
  figma.notify(message, { timeout: 3000, error: true });
}

/**
 * Shows a simple informational notification.
 *
 * @param message - The message to display.
 */
export function showInfo(message: string): void {
  figma.notify(message, { timeout: 3000 });
}
