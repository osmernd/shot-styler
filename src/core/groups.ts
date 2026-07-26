/**
 * Group browser module.
 *
 * Scans local Paint Styles and builds a hierarchical tree of folder groups
 * for display in the UI group browser picker.
 *
 * Requirements: FR-GRP-01, FR-GRP-09, FR-GRP-10
 */

import { GroupNode } from '../types/messages';

/**
 * Scans `figma.getLocalPaintStyles()`, parses `/`-separated style names,
 * and constructs a hierarchical folder tree.
 *
 * - FR-GRP-01: Parses local style names on `/`.
 * - Sorts folder groups alphabetically at each level.
 * - Counts leaf styles contained directly within each group.
 *
 * @returns An array of root-level GroupNode objects representing the folder tree.
 */
export function getExistingGroups(): GroupNode[] {
  const existingStyles = figma.getLocalPaintStyles();
  const rootGroups: GroupNode[] = [];

  for (const style of existingStyles) {
    const segments = style.name.split('/');
    if (segments.length > 1) {
      // All segments except the last one represent folder levels
      const folderSegments = segments.slice(0, -1);
      let currentLevel = rootGroups;
      let currentPath = '';

      for (let i = 0; i < folderSegments.length; i++) {
        const segment = folderSegments[i].trim();
        if (!segment) continue;

        currentPath = currentPath ? `${currentPath}/${segment}` : segment;
        let existingNode = currentLevel.find((node) => node.name.toLowerCase() === segment.toLowerCase());

        if (!existingNode) {
          existingNode = {
            name: segment,
            path: currentPath,
            children: [],
            styleCount: 0,
          };
          currentLevel.push(existingNode);
        }

        // If this is the deepest folder in the path, increment its styleCount
        if (i === folderSegments.length - 1) {
          existingNode.styleCount++;
        }

        currentLevel = existingNode.children;
      }
    }
  }

  // Sort groups alphabetically at each level
  sortGroupsRecursively(rootGroups);

  return rootGroups;
}

/**
 * Recursively sorts group nodes alphabetically by name.
 *
 * @param groups - Array of GroupNode objects to sort in place.
 */
function sortGroupsRecursively(groups: GroupNode[]): void {
  groups.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
  for (const group of groups) {
    if (group.children.length > 0) {
      sortGroupsRecursively(group.children);
    }
  }
}
