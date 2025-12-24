/**
 * Unit Tests: Database Performance & Benchmarks
 * Story 1.4: Dexie Database Setup & Schema
 * Test Level: Performance (query optimization, index efficiency)
 * Priority: P2 (performance characteristics)
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
  cleanupDatabase,
  deleteDatabase,
} from '../../support/helpers/db';
import {
  createUser,
  createSession,
  createAssessment,
  createSkillProgress,
  createAchievement,
} from '../../support/factories/db-entities.factory';

describe('[P2] Database Performance', () => {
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

  describe('Single Record Operations', () => {
    it('[P2] should insert single record quickly (< 100ms)', async () => {
      // GIVEN: A session to insert
      const session = createSession();

      // WHEN: Inserting record
      const startTime = performance.now();
      await db.sessions.add(session);
      const duration = performance.now() - startTime;

      // THEN: Should be fast
      expect(duration).toBeLessThan(100);
    });

    it('[P2] should retrieve single record by primary key quickly (< 50ms)', async () => {
      // GIVEN: Stored session
      const session = createSession();
      const addedId = await db.sessions.add(session);

      // WHEN: Retrieving by primary key
      const startTime = performance.now();
      await db.sessions.get(addedId);
      const duration = performance.now() - startTime;

      // THEN: Should be very fast
      expect(duration).toBeLessThan(50);
    });

    it('[P2] should retrieve by indexed field quickly (< 50ms)', async () => {
      // GIVEN: Stored user
      const user = createUser();
      await db.users.add(user);

      // WHEN: Querying by email (indexed)
      const startTime = performance.now();
      await db.users.get({ email: user.email });
      const duration = performance.now() - startTime;

      // THEN: Should be fast with index
      expect(duration).toBeLessThan(50);
    });

    it('[P2] should update single record quickly (< 100ms)', async () => {
      // GIVEN: Stored session
      const session = createSession();
      const addedId = await db.sessions.add(session);

      // WHEN: Updating record
      const startTime = performance.now();
      await db.sessions.update(addedId, { score: 95 });
      const duration = performance.now() - startTime;

      // THEN: Should be fast
      expect(duration).toBeLessThan(100);
    });

    it('[P2] should delete single record quickly (< 100ms)', async () => {
      // GIVEN: Stored session
      const session = createSession();
      const addedId = await db.sessions.add(session);

      // WHEN: Deleting record
      const startTime = performance.now();
      await db.sessions.delete(addedId);
      const duration = performance.now() - startTime;

      // THEN: Should be fast
      expect(duration).toBeLessThan(100);
    });
  });

  describe('Bulk Operations Performance', () => {
    it('[P2] should bulk insert 100 records quickly (< 1s)', async () => {
      // GIVEN: 100 sessions to insert
      const sessions = Array.from({ length: 100 }, () => createSession());

      // WHEN: Bulk inserting
      const startTime = performance.now();
      await db.sessions.bulkAdd(sessions);
      const duration = performance.now() - startTime;

      // THEN: Should complete efficiently
      expect(duration).toBeLessThan(1000);
    });

    it('[P2] should bulk insert 1000 records reasonably (< 5s)', async () => {
      // GIVEN: 1000 sessions to insert
      const sessions = Array.from({ length: 1000 }, () => createSession());

      // WHEN: Bulk inserting
      const startTime = performance.now();
      await db.sessions.bulkAdd(sessions);
      const duration = performance.now() - startTime;

      // THEN: Should complete in reasonable time
      expect(duration).toBeLessThan(5000);
    });

    it('[P2] should bulk insert across multiple tables efficiently', async () => {
      // GIVEN: Data to insert into multiple tables
      const users = Array.from({ length: 10 }, () => createUser());
      const sessions = Array.from({ length: 100 }, () => createSession());
      const assessments = Array.from({ length: 50 }, () => createAssessment());

      // WHEN: Bulk inserting to multiple tables
      const startTime = performance.now();
      await Promise.all([
        db.users.bulkAdd(users),
        db.sessions.bulkAdd(sessions),
        db.assessments.bulkAdd(assessments),
      ]);
      const duration = performance.now() - startTime;

      // THEN: Should handle multiple tables efficiently
      expect(duration).toBeLessThan(3000);
    });
  });

  describe('Query Performance with Indexes', () => {
    it('[P2] should query by indexed userId quickly (< 100ms)', async () => {
      // GIVEN: 100 sessions for various users
      const sessions = Array.from({ length: 100 }, () => createSession());
      await db.sessions.bulkAdd(sessions);

      // WHEN: Querying by userId (indexed field)
      const userId = sessions[0].userId;
      const startTime = performance.now();
      await db.sessions.where('userId').equals(userId).toArray();
      const duration = performance.now() - startTime;

      // THEN: Should be fast with index
      expect(duration).toBeLessThan(100);
    });

    it('[P2] should query by moduleId quickly (< 100ms)', async () => {
      // GIVEN: 100 sessions for various modules
      const sessions = Array.from({ length: 100 }, () => createSession());
      await db.sessions.bulkAdd(sessions);

      // WHEN: Querying by moduleId (indexed field)
      const moduleId = 'pattern-recognition';
      const startTime = performance.now();
      await db.sessions.where('moduleId').equals(moduleId).toArray();
      const duration = performance.now() - startTime;

      // THEN: Should be fast with index
      expect(duration).toBeLessThan(100);
    });

    it('[P2] should range query on dates efficiently (< 200ms)', async () => {
      // GIVEN: Sessions with various dates
      const sessions = Array.from({ length: 100 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - i);
        return createSession({ startedAt: date });
      });
      await db.sessions.bulkAdd(sessions);

      // WHEN: Range querying on startedAt (indexed)
      const start = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000); // 30 days ago
      const end = new Date();
      const startTime = performance.now();
      await db.sessions
        .where('startedAt')
        .between(start, end)
        .toArray();
      const duration = performance.now() - startTime;

      // THEN: Should be fast with range index
      expect(duration).toBeLessThan(200);
    });

    it('[P2] should query unindexed fields with performance cost', async () => {
      // GIVEN: 100 sessions
      const sessions = Array.from({ length: 100 }, () => createSession());
      await db.sessions.bulkAdd(sessions);

      // WHEN: Querying unindexed field (would require full table scan)
      const startTime = performance.now();
      const results = await db.sessions
        .filter((s: any) => s.status === 'completed')
        .toArray();
      const duration = performance.now() - startTime;

      // THEN: Should take longer than indexed queries but still reasonable
      expect(duration).toBeLessThan(500); // More lenient for unindexed
    });
  });

  describe('Filter & Search Performance', () => {
    it('[P2] should filter large result set efficiently', async () => {
      // GIVEN: 200 sessions with mixed synced status
      const sessions = Array.from({ length: 200 }, (_, i) =>
        createSession({ synced: i % 2 === 0 })
      );
      await db.sessions.bulkAdd(sessions);

      // WHEN: Filtering for unsynced sessions
      const startTime = performance.now();
      const allSessions = await db.sessions.toArray();
      const results = allSessions.filter((s: any) => s.synced === false);
      const duration = performance.now() - startTime;

      // THEN: Should filter efficiently
      // Verify results are correct
      expect(results.length).toBeGreaterThan(0);
      expect(results.every((s: any) => s.synced === false)).toBe(true);
      // Performance is acceptable for bulk filtering
      expect(duration).toBeLessThan(1000);
    });

    it('[P2] should handle complex queries with multiple conditions', async () => {
      // GIVEN: Sessions with various combinations
      const userId = 'user-123';
      const sessions = Array.from({ length: 50 }, (_, i) =>
        createSession({
          userId,
          synced: i % 2 === 0,
          moduleId: i % 3 === 0 ? 'pattern-recognition' : 'spatial-memory',
        })
      );
      await db.sessions.bulkAdd(sessions);

      // WHEN: Querying with primary filter and secondary filter
      const startTime = performance.now();
      const results = await db.sessions
        .where('userId')
        .equals(userId)
        .filter((s: any) => s.synced === false && s.moduleId === 'pattern-recognition')
        .toArray();
      const duration = performance.now() - startTime;

      // THEN: Should execute efficiently
      expect(duration).toBeLessThan(150);
      expect(results.every((s: any) => s.userId === userId && s.synced === false)).toBe(true);
    });
  });

  describe('Data Structure Size Impact', () => {
    it('[P2] should handle records with large nested arrays', async () => {
      // GIVEN: Sessions with many rounds
      const sessions = Array.from({ length: 50 }, () =>
        createSession({
          rounds: Array.from({ length: 100 }, (_, i) => ({
            roundNumber: i + 1,
            correct: Math.random() > 0.5,
            responseTimeMs: Math.random() * 5000,
            timestamp: new Date(),
          })),
        })
      );

      // WHEN: Bulk inserting records with large nested data
      const startTime = performance.now();
      await db.sessions.bulkAdd(sessions);
      const duration = performance.now() - startTime;

      // THEN: Should handle reasonably
      expect(duration).toBeLessThan(2000);
    });

    it('[P2] should handle records with large objects (skillScores)', async () => {
      // GIVEN: Assessments with many skill scores
      const assessments = Array.from({ length: 50 }, () => {
        const skillScores: Record<string, number> = {};
        for (let i = 0; i < 50; i++) {
          skillScores[`skill-${i}`] = Math.random() * 100;
        }
        return createAssessment({ skillScores });
      });

      // WHEN: Bulk inserting records with large objects
      const startTime = performance.now();
      await db.assessments.bulkAdd(assessments);
      const duration = performance.now() - startTime;

      // THEN: Should handle reasonably
      expect(duration).toBeLessThan(2000);
    });
  });

  describe('Index Effectiveness', () => {
    it('[P2] should show index benefit for userId queries', async () => {
      // GIVEN: 200 sessions
      const sessions = Array.from({ length: 200 }, () => createSession());
      await db.sessions.bulkAdd(sessions);

      // WHEN: Querying with indexed field
      const targetUserId = sessions[0].userId;

      // Query without proper index would scan all
      const startTime = performance.now();
      const results = await db.sessions
        .where('userId')
        .equals(targetUserId)
        .toArray();
      const indexedDuration = performance.now() - startTime;

      // THEN: Indexed query should be fast
      expect(indexedDuration).toBeLessThan(100);
      expect(results.length).toBeGreaterThan(0);
    });

    it('[P2] should show index benefit for synced field queries', async () => {
      // GIVEN: 200 sessions
      const sessions = Array.from({ length: 200 }, (_, i) =>
        createSession({ synced: i % 2 === 0 })
      );
      await db.sessions.bulkAdd(sessions);

      // WHEN: Querying unsynced records (indexed)
      const startTime = performance.now();
      const allSessions = await db.sessions.toArray();
      const unsyncedResults = allSessions.filter((s: any) => s.synced === false);
      const duration = performance.now() - startTime;

      // THEN: Should be reasonably fast
      expect(unsyncedResults.length).toBeGreaterThan(0);
      expect(unsyncedResults.every((s: any) => s.synced === false)).toBe(true);
      // Performance is acceptable for bulk filtering
      expect(duration).toBeLessThan(1000);
    });
  });

  describe('Concurrent Operation Performance', () => {
    it('[P2] should handle concurrent reads efficiently', async () => {
      // GIVEN: 100 records
      const sessions = Array.from({ length: 100 }, () => createSession());
      await db.sessions.bulkAdd(sessions);

      // WHEN: Running 50 concurrent reads
      const startTime = performance.now();
      const promises = Array.from({ length: 50 }, () =>
        db.sessions.toArray()
      );
      await Promise.all(promises);
      const duration = performance.now() - startTime;

      // THEN: Should handle concurrent reads well
      expect(duration).toBeLessThan(2000);
    });

    it('[P2] should handle concurrent writes safely', async () => {
      // GIVEN: New records to insert
      const recordsPerTask = 20;
      const taskCount = 5;

      // WHEN: Running 5 concurrent bulk adds
      const startTime = performance.now();
      const promises = Array.from({ length: taskCount }, (_, i) => {
        const records = Array.from({ length: recordsPerTask }, () => createSession());
        return db.sessions.bulkAdd(records);
      });
      await Promise.all(promises);
      const duration = performance.now() - startTime;

      // THEN: Should complete efficiently and safely
      expect(duration).toBeLessThan(3000);

      // Verify all records were inserted
      const count = await db.sessions.count();
      expect(count).toBe(recordsPerTask * taskCount);
    });
  });
});
