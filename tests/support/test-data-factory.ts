/**
 * Test Data Factory
 * Helper functions to create valid test data for unit and integration tests
 */

import type { Session, RoundResult } from '@/lib/db/schema';

/**
 * Create a valid test session with all required fields
 * Provides sensible defaults while allowing overrides
 */
export function createTestSession(overrides: Partial<Session> = {}): Session {
  return {
    id: 's-' + Math.random().toString(36).substr(2, 9),
    userId: 'test-user-123',
    moduleId: 'test-module',
    skillId: 'test-skill',
    difficulty: 'medium',
    startedAt: new Date(),
    completedAt: new Date(),
    status: 'completed',
    durationMs: 60000,
    score: 75,
    rounds: [],
    xpEarned: 35,
    synced: false,
    ...overrides,
  };
}

/**
 * Create a valid test round result with all required fields
 */
export function createTestRound(overrides: Partial<RoundResult> = {}): RoundResult {
  return {
    roundNumber: 1,
    correct: true,
    responseTimeMs: 2000,
    timestamp: new Date(),
    ...overrides,
  };
}

/**
 * Create multiple test sessions with sequential IDs
 */
export function createTestSessions(count: number, baseOverrides: Partial<Session> = {}): Session[] {
  return Array.from({ length: count }, (_, i) =>
    createTestSession({
      id: `s${i + 1}`,
      ...baseOverrides,
    })
  );
}
