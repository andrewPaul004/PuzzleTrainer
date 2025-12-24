/**
 * UUID Generation Utility
 * Story 1.4: Dexie Database Setup & Schema
 * Generates UUIDs for entity IDs using crypto.randomUUID() with fallback
 */

/**
 * Generates a UUID v4 string
 * Uses crypto.randomUUID() when available, falls back to manual generation
 * @returns A valid UUID v4 string in format xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
 */
export function generateId(): string {
  // Use native crypto.randomUUID() if available (modern browsers & Node.js 19+)
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }

  // Fallback implementation for older browsers
  return fallbackUUID();
}

/**
 * Fallback UUID v4 generator for browsers without crypto.randomUUID()
 * Implements RFC 4122 UUID v4 specification
 * @returns A valid UUID v4 string
 */
function fallbackUUID(): string {
  // Use crypto.getRandomValues if available, otherwise Math.random
  const getRandomValues = typeof crypto !== 'undefined' && crypto.getRandomValues
    ? (array: Uint8Array) => crypto.getRandomValues(array)
    : (array: Uint8Array) => {
        for (let i = 0; i < array.length; i++) {
          array[i] = Math.floor(Math.random() * 256);
        }
        return array;
      };

  // Generate 16 random bytes
  const bytes = new Uint8Array(16);
  getRandomValues(bytes);

  // Set version (4) and variant bits according to RFC 4122
  // Version: bits 12-15 of time_hi_and_version field = 0100 (4)
  bytes[6] = (bytes[6] & 0x0f) | 0x40;

  // Variant: bits 6-7 of clock_seq_hi_and_reserved field = 10
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  // Convert bytes to hex string with dashes
  const hex = Array.from(bytes)
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');

  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}
