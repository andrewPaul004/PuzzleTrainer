/**
 * Unit Tests: UUID Generation
 * Story 1.4: Dexie Database Setup & Schema
 * Test Level: Unit (pure function)
 * Priority: P0 (critical utility)
 */

import { describe, it, expect } from 'vitest';
import { isUUID } from '../../support/helpers/db';
import { generateId } from '@/lib/utils/id';

describe('[P0] UUID Generation', () => {
  it('[P0] AC6: should generate valid UUID using crypto.randomUUID()', () => {
    // GIVEN: UUID generation function from utils

    // WHEN: Generating a new UUID
    const id = generateId();

    // THEN: Should return a valid UUID string
    expect(id).toBeDefined();
    expect(typeof id).toBe('string');
    expect(isUUID(id)).toBe(true);
  });

  it('[P0] AC6: should generate unique UUIDs', () => {
    // GIVEN: UUID generation function from utils

    // WHEN: Generating multiple UUIDs
    const id1 = generateId();
    const id2 = generateId();
    const id3 = generateId();

    // THEN: All UUIDs should be unique
    expect(id1).not.toBe(id2);
    expect(id1).not.toBe(id3);
    expect(id2).not.toBe(id3);
  });

  it('[P1] should generate UUIDs matching RFC 4122 format', () => {
    // GIVEN: UUID generation function from utils

    // WHEN: Generating a UUID
    const id = generateId();

    // THEN: Should match UUID v4 format (8-4-4-4-12 hex characters)
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    expect(id).toMatch(uuidRegex);
  });

  it('[P2] should handle fallback for browsers without crypto.randomUUID', () => {
    // GIVEN: UUID generation function from utils

    // Save original crypto.randomUUID
    const originalRandomUUID = crypto.randomUUID;

    try {
      // WHEN: crypto.randomUUID is not available
      // @ts-ignore - intentionally deleting for test
      delete (crypto as any).randomUUID;

      const id = generateId();

      // THEN: Should still generate valid UUID using fallback
      expect(id).toBeDefined();
      expect(typeof id).toBe('string');
      expect(isUUID(id)).toBe(true);
    } finally {
      // Restore original
      crypto.randomUUID = originalRandomUUID;
    }
  });
});
