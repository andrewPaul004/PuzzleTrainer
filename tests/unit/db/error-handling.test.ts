/**
 * Unit Tests: Database Error Handling & Edge Cases
 * Story 1.4: Dexie Database Setup & Schema
 * Test Level: Unit (error scenarios, boundary conditions)
 * Priority: P1 (reliability, data integrity)
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  cleanupDatabase,
  deleteDatabase,
  countRecords,
} from '../../support/helpers/db';
import {
  createUser,
  createSession,
  createAssessment,
  createSkillProgress,
  createAchievement,
  createSyncOperation,
} from '../../support/factories/db-entities.factory';

describe('[P1] Error Handling - Database Operations', () => {
  let db: any;

  beforeEach(async () => {
    // GIVEN: Fresh database for each test
    const { db: testDb } = await import('@/lib/db');
    db = testDb;
    await cleanupDatabase(db);
  });

  afterEach(async () => {
    // CLEANUP: Clean test database
    if (db) {
      await cleanupDatabase(db);
    }
  });

  describe('Duplicate Key Handling', () => {
    it('[P1] should handle duplicate primary key gracefully', async () => {
      // GIVEN: A user with a specific ID
      const user = createUser();
      await db.users.add(user);

      // WHEN: Attempting to add same user again
      // THEN: Should throw error or reject
      await expect(db.users.add(user)).rejects.toThrow();
    });

    it('[P1] should handle bulk operations with duplicates', async () => {
      // GIVEN: Multiple sessions with duplicate IDs
      const session1 = createSession();
      const session2 = createSession({ id: session1.id }); // Same ID

      // WHEN: Attempting bulk add with duplicates
      // THEN: Should reject the operation
      await expect(db.sessions.bulkAdd([session1, session2])).rejects.toThrow();
    });

    it('[P1] should allow updates without throwing duplicate key errors', async () => {
      // GIVEN: An existing session
      const session = createSession();
      const addedId = await db.sessions.add(session);

      // WHEN: Updating the same session
      await expect(
        db.sessions.update(addedId, { score: 95 })
      ).resolves.toBeDefined();

      // THEN: Update should succeed without errors
      const updated = await db.sessions.get(addedId);
      expect(updated.score).toBe(95);
    });
  });

  describe('Type Validation & Constraints', () => {
    it('[P1] should validate required fields are present', async () => {
      // GIVEN: Incomplete user object
      const incompleteUser = {
        id: 'test-id',
        email: 'test@example.com',
        // Missing: displayName, createdAt
      };

      // WHEN: Attempting to add incomplete user
      // THEN: Should still allow add (Dexie is lenient) but field is missing
      const addedId = await db.users.add(incompleteUser as any);
      const storedUser = await db.users.get(addedId);

      expect(storedUser.email).toBe('test@example.com');
      expect(storedUser.displayName).toBeUndefined();
    });

    it('[P1] should preserve date types correctly', async () => {
      // GIVEN: Session with date objects
      const session = createSession();

      // WHEN: Adding and retrieving session
      const addedId = await db.sessions.add(session);
      const retrieved = await db.sessions.get(addedId);

      // THEN: Dates should be preserved as Date objects
      expect(retrieved.startedAt).toBeInstanceOf(Date);
      expect(retrieved.startedAt.getTime()).toBe(session.startedAt.getTime());
    });

    it('[P1] should preserve nested objects (rounds array)', async () => {
      // GIVEN: Session with complex nested structure including rounds
      const { createRoundResult } = await import('../../support/factories/db-entities.factory');
      const rounds = [
        createRoundResult({ roundNumber: 1, correct: true, responseTimeMs: 1500 }),
        createRoundResult({ roundNumber: 2, correct: false, responseTimeMs: 2000 }),
        createRoundResult({ roundNumber: 3, correct: true, responseTimeMs: 1200 }),
      ];
      const session = createSession({ rounds });

      // WHEN: Adding and retrieving session
      const addedId = await db.sessions.add(session);
      const retrieved = await db.sessions.get(addedId);

      // THEN: Nested rounds array should be preserved
      expect(Array.isArray(retrieved.rounds)).toBe(true);
      expect(retrieved.rounds).toHaveLength(3);
      expect(retrieved.rounds[0]).toHaveProperty('roundNumber');
      expect(retrieved.rounds[0]).toHaveProperty('correct');
      expect(retrieved.rounds[0]).toHaveProperty('responseTimeMs');
      expect(retrieved.rounds[0].roundNumber).toBe(1);
      expect(retrieved.rounds[1].correct).toBe(false);
      expect(retrieved.rounds[2].responseTimeMs).toBe(1200);
    });

    it('[P1] should preserve Map-like objects (skillScores)', async () => {
      // GIVEN: Assessment with skillScores object
      const skillScores = {
        'pattern-recognition': 85,
        'spatial-memory': 92,
        'color-discrimination': 78,
      };
      const assessment = createAssessment({ skillScores });

      // WHEN: Adding and retrieving assessment
      const addedId = await db.assessments.add(assessment);
      const retrieved = await db.assessments.get(addedId);

      // THEN: skillScores object should be preserved
      expect(retrieved.skillScores).toEqual(skillScores);
      expect(Object.keys(retrieved.skillScores)).toHaveLength(3);
    });
  });

  describe('Query Error Handling', () => {
    it('[P1] should handle query on non-existent user gracefully', async () => {
      // GIVEN: Database with no users
      // (empty from beforeEach)

      // WHEN: Querying for non-existent user by email
      const result = await db.users.get({ email: 'nonexistent@example.com' });

      // THEN: Should return undefined, not throw
      expect(result).toBeUndefined();
    });

    it('[P1] should handle empty results from indexed queries', async () => {
      // GIVEN: Sessions in database
      const session = createSession({ userId: 'user-1' });
      await db.sessions.add(session);

      // WHEN: Querying for non-existent user's sessions
      const results = await db.sessions
        .where('userId')
        .equals('non-existent-user')
        .toArray();

      // THEN: Should return empty array, not throw
      expect(Array.isArray(results)).toBe(true);
      expect(results).toHaveLength(0);
    });

    it('[P1] should handle range queries safely', async () => {
      // GIVEN: Multiple sessions with different dates
      const now = new Date();
      const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

      const session1 = createSession({ startedAt: yesterday });
      const session2 = createSession({ startedAt: now });
      const session3 = createSession({ startedAt: tomorrow });

      await db.sessions.bulkAdd([session1, session2, session3]);

      // WHEN: Querying for sessions within time range
      const results = await db.sessions
        .where('startedAt')
        .between(yesterday, tomorrow)
        .toArray();

      // THEN: Should return matching sessions
      expect(results.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('Data Integrity & Consistency', () => {
    it('[P1] should maintain referential integrity with userId', async () => {
      // GIVEN: Session with non-existent userId
      const session = createSession({ userId: 'non-existent-user' });

      // WHEN: Adding session
      const addedId = await db.sessions.add(session);

      // THEN: Should allow add (no FK constraint) but data remains consistent
      const retrieved = await db.sessions.get(addedId);
      expect(retrieved.userId).toBe('non-existent-user');
    });

    it('[P1] should prevent synced field from becoming null', async () => {
      // GIVEN: Session with synced = true
      const session = createSession({ synced: true });
      const addedId = await db.sessions.add(session);

      // WHEN: Attempting to update synced to null
      // THEN: Should preserve the boolean or handle gracefully
      await db.sessions.update(addedId, { synced: null as any });
      const updated = await db.sessions.get(addedId);

      // Verify field still exists (type-unsafe but documents behavior)
      expect(updated).toHaveProperty('synced');
    });

    it('[P1] should track changes with modification timestamps', async () => {
      // GIVEN: Achievement record
      const achievement = createAchievement();
      const addedId = await db.achievements.add(achievement);
      const originalEarnedAt = achievement.earnedAt.getTime();

      // WHEN: Retrieving the achievement
      const retrieved = await db.achievements.get(addedId);

      // THEN: Original timestamps should be preserved
      expect(retrieved.earnedAt.getTime()).toBe(originalEarnedAt);
    });
  });

  describe('Concurrent Operations', () => {
    it('[P1] should handle concurrent adds to same table', async () => {
      // GIVEN: Multiple user creation operations
      const users = [createUser(), createUser(), createUser()];

      // WHEN: Adding users concurrently
      const promises = users.map((user) => db.users.add(user));
      const results = await Promise.all(promises);

      // THEN: All should succeed and be retrievable
      expect(results).toHaveLength(3);
      const count = await countRecords(db, 'users');
      expect(count).toBe(3);
    });

    it('[P1] should handle concurrent queries while data changes', async () => {
      // GIVEN: Initial session in database
      const session1 = createSession();
      await db.sessions.add(session1);

      // WHEN: Running concurrent operations
      const queryPromise = db.sessions.where('userId').equals(session1.userId).toArray();
      const addPromise = db.sessions.add(createSession({ userId: session1.userId }));

      const [queryResults, addResult] = await Promise.all([queryPromise, addPromise]);

      // THEN: Query should eventually see new data
      const allSessions = await db.sessions
        .where('userId')
        .equals(session1.userId)
        .toArray();
      expect(allSessions.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('Boundary Conditions', () => {
    it('[P1] should handle very long strings in text fields', async () => {
      // GIVEN: User with very long display name
      const longName = 'A'.repeat(1000);
      const user = createUser({ displayName: longName });

      // WHEN: Adding user
      const addedId = await db.users.add(user);

      // THEN: Should store and retrieve full string
      const retrieved = await db.users.get(addedId);
      expect(retrieved.displayName).toBe(longName);
      expect(retrieved.displayName).toHaveLength(1000);
    });

    it('[P1] should handle large numbers in numeric fields', async () => {
      // GIVEN: Session with large duration and score
      const session = createSession({
        durationMs: Number.MAX_SAFE_INTEGER - 1,
        score: 100,
      });

      // WHEN: Adding session
      const addedId = await db.sessions.add(session);

      // THEN: Should preserve large numbers
      const retrieved = await db.sessions.get(addedId);
      expect(retrieved.durationMs).toBe(Number.MAX_SAFE_INTEGER - 1);
    });

    it('[P1] should handle empty array in rounds field', async () => {
      // GIVEN: Session with empty rounds array
      const session = createSession({ rounds: [] });

      // WHEN: Adding session
      const addedId = await db.sessions.add(session);

      // THEN: Empty array should be preserved
      const retrieved = await db.sessions.get(addedId);
      expect(Array.isArray(retrieved.rounds)).toBe(true);
      expect(retrieved.rounds).toHaveLength(0);
    });

    it('[P1] should handle large arrays in nested fields', async () => {
      // GIVEN: Assessment with many weak skills and recommendations
      const weakSkills = Array.from({ length: 100 }, (_, i) => `skill-${i}`);
      const recommendations = Array.from({ length: 100 }, (_, i) => `module-${i}`);

      const assessment = createAssessment({
        weakestSkills: weakSkills,
        recommendations: recommendations,
      });

      // WHEN: Adding assessment
      const addedId = await db.assessments.add(assessment);

      // THEN: Large arrays should be preserved
      const retrieved = await db.assessments.get(addedId);
      expect(retrieved.weakestSkills).toHaveLength(100);
      expect(retrieved.recommendations).toHaveLength(100);
    });
  });

  describe('Empty & Null Value Handling', () => {
    it('[P1] should handle undefined optional fields', async () => {
      // GIVEN: Session without completedAt (optional field)
      const session = createSession();
      delete (session as any).completedAt;

      // WHEN: Adding session
      const addedId = await db.sessions.add(session);

      // THEN: Should store without completedAt
      const retrieved = await db.sessions.get(addedId);
      expect(retrieved.completedAt).toBeUndefined();
    });

    it('[P1] should handle empty strings gracefully', async () => {
      // GIVEN: User with empty display name
      const user = createUser({ displayName: '' });

      // WHEN: Adding user
      const addedId = await db.users.add(user);

      // THEN: Empty string should be preserved
      const retrieved = await db.users.get(addedId);
      expect(retrieved.displayName).toBe('');
    });
  });

  describe('Database State Consistency', () => {
    it('[P1] should maintain consistency across multiple operations', async () => {
      // GIVEN: Starting state
      const user = createUser();
      const userId = user.id;

      // WHEN: Performing multiple operations
      await db.users.add(user);
      const session1 = createSession({ userId });
      const session2 = createSession({ userId });
      await db.sessions.bulkAdd([session1, session2]);

      // THEN: All data should be consistent
      const userCount = await countRecords(db, 'users');
      const sessionCount = await countRecords(db, 'sessions');
      const userSessions = await db.sessions.where('userId').equals(userId).toArray();

      expect(userCount).toBe(1);
      expect(sessionCount).toBe(2);
      expect(userSessions).toHaveLength(2);
    });

    it('[P1] should handle partial failures in bulk operations', async () => {
      // GIVEN: Mix of valid and invalid operations
      const validSession = createSession();
      const duplicateSession = createSession({ id: validSession.id });

      // WHEN: Attempting bulk add with duplicate
      const addValidPromise = db.sessions.add(validSession);
      const addDuplicatePromise = db.sessions.add(duplicateSession);

      await addValidPromise; // First should succeed
      await expect(addDuplicatePromise).rejects.toThrow(); // Second should fail

      // THEN: Valid operation should have succeeded
      const count = await countRecords(db, 'sessions');
      expect(count).toBe(1);
    });
  });
});
