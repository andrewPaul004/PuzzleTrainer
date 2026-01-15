/**
 * File Download Utility
 * Story 6.7: Data Export
 * Triggers browser download of JSON data as a file
 */

/**
 * Download data as a JSON file in the browser
 *
 * Creates a Blob with pretty-printed JSON (2-space indentation)
 * and triggers browser download via temporary anchor element.
 *
 * Cross-browser compatible (Chrome, Firefox, Safari, Edge).
 * Cleans up resources after download.
 *
 * @param data - Any JSON-serializable data structure
 * @param filename - Download filename (e.g., "export-2026-01-14.json")
 * @throws Error if JSON.stringify fails (e.g., circular reference)
 *
 * @example
 * ```ts
 * const exportData = { user: { id: '123', name: 'Andrew' } };
 * downloadAsJson(exportData, 'puzzletrainer-export-2026-01-14.json');
 * // Browser downloads file with pretty-printed JSON
 * ```
 */
export function downloadAsJson(data: unknown, filename: string): void {
  try {
    // 1. Convert data to JSON string with pretty-print (2-space indentation)
    const jsonString = JSON.stringify(data, null, 2);

    // 2. Create Blob with JSON content type
    const blob = new Blob([jsonString], { type: 'application/json' });

    // 3. Create object URL for the Blob
    const url = URL.createObjectURL(blob);

    // 4. Create temporary anchor element
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;

    // 5. Append to body (required for Firefox compatibility)
    document.body.appendChild(anchor);

    // 6. Programmatically click anchor to trigger download
    anchor.click();

    // 7. Clean up: remove anchor from DOM
    document.body.removeChild(anchor);

    // 8. Revoke object URL to free memory
    URL.revokeObjectURL(url);
  } catch (error) {
    // Handle JSON.stringify errors (e.g., circular reference)
    if (error instanceof Error) {
      throw new Error(`Failed to download file: ${error.message}`);
    }
    throw new Error('Failed to download file: Unknown error');
  }
}
