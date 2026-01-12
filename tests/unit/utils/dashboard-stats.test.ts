/**
 * Unit Tests: Dashboard Stats Utility
 * Story 6.1: Dashboard Layout & Overview
 * Test Level: Unit (utility functions)
 * Priority: P1 (dashboard stats calculation)
 *
 * Tests getDashboardStats() and formatDuration() utility functions
 * with Dexie database mocking for comprehensive edge case coverage.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { subDays } from 'date-fns';
import { getDashboardStats, formatDuration } from '@/lib/utils/dashboard-stats';
import {
  cleanupDatabase,
  deleteDatabase,
} from '../../support/helpers/db';
import {
  createSession,
  createAssessment,
} from '../../support/factories/db-entities.factory';

describe('[P1] getDashboardStats() - Dashboard Stats Calculation', () => {
  let db: any;
  const TEST_USER_ID = 'test-user-123';

  beforeEach(async () => {
    // GIVEN: Fresh database for each test
    await deleteDatabase('puzzletrainer');
    const { db: testDb } = await import('@/lib/db');
    db = testDb;
    await cleanupDatabase(db);
  });

  afterEach(async () => {
    // CLEANUP: Clean and delete test database
    if (db) {
      await cleanupDatabase(db);
    }
    await deleteDatabase('puzzletrainer');
  });

  describe('sessionsThisWeek calculation', () => {
    it('[P1] should count sessions in the last 7 days', async () => {
      // GIVEN: 5 sessions completed in the last week
      const today = new Date();
      const sessionsThisWeek = [
        createSession({ userId: TEST_USER_ID, completedAt: today }),
        createSession({ userId: TEST_USER_ID, completedAt: subDays(today, 1) }),
        createSession({ userId: TEST_USER_ID, completedAt: subDays(today, 3) }),
        createSession({ userId: TEST_USER_ID, completedAt: subDays(today, 5) }),
        createSession({ userId: TEST_USER_ID, completedAt: subDays(today, 6) }),
      ];

      for (const session of sessionsThisWeek) {
        await db.sessions.add(session);
      }

      // WHEN: Calculating dashboard stats
      const stats = await getDashboardStats(TEST_USER_ID);

      // THEN: Should count exactly 5 sessions this week
      expect(stats.sessionsThisWeek).toBe(5);
    });

    it('[P1] should exclude sessions older than 7 days', async () => {
      // GIVEN: 3 recent sessions + 2 old sessions (8 days ago)
      const today = new Date();
      const recentSessions = [
        createSession({ userId: TEST_USER_ID, completedAt: today }),
        createSession({ userId: TEST_USER_ID, completedAt: subDays(today, 2) }),
        createSession({ userId: TEST_USER_ID, completedAt: subDays(today, 6) }),
      ];
      const oldSessions = [
        createSession({ userId: TEST_USER_ID, completedAt: subDays(today, 8) }),
        createSession({ userId: TEST_USER_ID, completedAt: subDays(today, 14) }),
      ];

      for (const session of [...recentSessions, ...oldSessions]) {
        await db.sessions.add(session);
      }

      // WHEN: Calculating dashboard stats
      const stats = await getDashboardStats(TEST_USER_ID);

      // THEN: Should only count recent 3 sessions (exclude 8+ days ago)
      expect(stats.sessionsThisWeek).toBe(3);
    });

    it('[P1] should return 0 when no sessions this week', async () => {
      // GIVEN: No sessions for this user
      // (empty database)

      // WHEN: Calculating dashboard stats
      const stats = await getDashboardStats(TEST_USER_ID);

      // THEN: Should return 0 sessions this week
      expect(stats.sessionsThisWeek).toBe(0);
    });

    it('[P2] should filter by userId correctly (multi-user)', async () => {
      // GIVEN: Sessions from different users
      const today = new Date();
      const user1Sessions = [
        createSession({ userId: TEST_USER_ID, completedAt: today }),
        createSession({ userId: TEST_USER_ID, completedAt: subDays(today, 1) }),
      ];
      const user2Sessions = [
        createSession({ userId: 'other-user-456', completedAt: today }),
        createSession({ userId: 'other-user-456', completedAt: subDays(today, 1) }),
      ];

      for (const session of [...user1Sessions, ...user2Sessions]) {
        await db.sessions.add(session);
      }

      // WHEN: Calculating dashboard stats for user 1
      const stats = await getDashboardStats(TEST_USER_ID);

      // THEN: Should only count user 1's sessions (2), not user 2's
      expect(stats.sessionsThisWeek).toBe(2);
    });
  });

  describe('totalXP calculation', () => {
    it('[P1] should sum xpEarned from all sessions', async () => {
      // GIVEN: 3 sessions with different XP values
      const sessions = [
        createSession({ userId: TEST_USER_ID, xpEarned: 50, completedAt: new Date() }),
        createSession({ userId: TEST_USER_ID, xpEarned: 45, completedAt: new Date() }),
        createSession({ userId: TEST_USER_ID, xpEarned: 38, completedAt: new Date() }),
      ];

      for (const session of sessions) {
        await db.sessions.add(session);
      }

      // WHEN: Calculating dashboard stats
      const stats = await getDashboardStats(TEST_USER_ID);

      // THEN: Should sum to 133 XP total
      expect(stats.totalXP).toBe(133);
    });

    it('[P1] should handle sessions with 0 XP', async () => {
      // GIVEN: Mix of sessions with XP and 0 XP
      const sessions = [
        createSession({ userId: TEST_USER_ID, xpEarned: 50, completedAt: new Date() }),
        createSession({ userId: TEST_USER_ID, xpEarned: 0, completedAt: new Date() }),
        createSession({ userId: TEST_USER_ID, xpEarned: 30, completedAt: new Date() }),
      ];

      for (const session of sessions) {
        await db.sessions.add(session);
      }

      // WHEN: Calculating dashboard stats
      const stats = await getDashboardStats(TEST_USER_ID);

      // THEN: Should sum to 80 XP (ignoring 0 XP session)
      expect(stats.totalXP).toBe(80);
    });

    it('[P1] should return 0 when no sessions exist', async () => {
      // GIVEN: No sessions for this user
      // (empty database)

      // WHEN: Calculating dashboard stats
      const stats = await getDashboardStats(TEST_USER_ID);

      // THEN: Should return 0 total XP
      expect(stats.totalXP).toBe(0);
    });

    it('[P2] should include old sessions in total XP (not just this week)', async () => {
      // GIVEN: Recent and old sessions
      const today = new Date();
      const sessions = [
        createSession({ userId: TEST_USER_ID, xpEarned: 50, completedAt: today }),
        createSession({ userId: TEST_USER_ID, xpEarned: 45, completedAt: subDays(today, 10) }),
        createSession({ userId: TEST_USER_ID, xpEarned: 40, completedAt: subDays(today, 30) }),
      ];

      for (const session of sessions) {
        await db.sessions.add(session);
      }

      // WHEN: Calculating dashboard stats
      const stats = await getDashboardStats(TEST_USER_ID);

      // THEN: Should include ALL sessions (135 XP), not just this week
      expect(stats.totalXP).toBe(135);
    });
  });

  describe('totalTimeMs calculation', () => {
    it('[P1] should sum durationMs from all sessions', async () => {
      // GIVEN: 3 sessions with different durations
      const sessions = [
        createSession({ userId: TEST_USER_ID, durationMs: 300000, completedAt: new Date() }), // 5 min
        createSession({ userId: TEST_USER_ID, durationMs: 600000, completedAt: new Date() }), // 10 min
        createSession({ userId: TEST_USER_ID, durationMs: 180000, completedAt: new Date() }), // 3 min
      ];

      for (const session of sessions) {
        await db.sessions.add(session);
      }

      // WHEN: Calculating dashboard stats
      const stats = await getDashboardStats(TEST_USER_ID);

      // THEN: Should sum to 1,080,000 ms (18 minutes)
      expect(stats.totalTimeMs).toBe(1080000);
    });

    it('[P1] should return 0 when no sessions exist', async () => {
      // GIVEN: No sessions for this user
      // (empty database)

      // WHEN: Calculating dashboard stats
      const stats = await getDashboardStats(TEST_USER_ID);

      // THEN: Should return 0 total time
      expect(stats.totalTimeMs).toBe(0);
    });

    it('[P2] should handle sessions with 0 duration', async () => {
      // GIVEN: Mix of sessions with duration and 0 duration
      const sessions = [
        createSession({ userId: TEST_USER_ID, durationMs: 300000, completedAt: new Date() }),
        createSession({ userId: TEST_USER_ID, durationMs: 0, completedAt: new Date() }),
        createSession({ userId: TEST_USER_ID, durationMs: 180000, completedAt: new Date() }),
      ];

      for (const session of sessions) {
        await db.sessions.add(session);
      }

      // WHEN: Calculating dashboard stats
      const stats = await getDashboardStats(TEST_USER_ID);

      // THEN: Should sum to 480,000 ms (ignoring 0 duration session)
      expect(stats.totalTimeMs).toBe(480000);
    });
  });

  describe('lastModuleTrained calculation', () => {
    it('[P1] should return most recent module ID', async () => {
      // GIVEN: 3 sessions with different timestamps
      const today = new Date();
      const sessions = [
        createSession({
          userId: TEST_USER_ID,
          moduleId: 'pattern-recognition',
          completedAt: subDays(today, 2)
        }),
        createSession({
          userId: TEST_USER_ID,
          moduleId: 'color-discrimination',
          completedAt: subDays(today, 1)
        }),
        createSession({
          userId: TEST_USER_ID,
          moduleId: 'mental-rotation',
          completedAt: today // Most recent
        }),
      ];

      for (const session of sessions) {
        await db.sessions.add(session);
      }

      // WHEN: Calculating dashboard stats
      const stats = await getDashboardStats(TEST_USER_ID);

      // THEN: Should return most recent module (mental-rotation)
      expect(stats.lastModuleTrained).toBe('mental-rotation');
    });

    it('[P1] should return null when no sessions exist', async () => {
      // GIVEN: No sessions for this user
      // (empty database)

      // WHEN: Calculating dashboard stats
      const stats = await getDashboardStats(TEST_USER_ID);

      // THEN: Should return null for last module
      expect(stats.lastModuleTrained).toBeNull();
    });

    it('[P2] should handle multiple sessions of same module', async () => {
      // GIVEN: 3 sessions of same module at different times
      const today = new Date();
      const sessions = [
        createSession({
          userId: TEST_USER_ID,
          moduleId: 'pattern-recognition',
          completedAt: subDays(today, 2)
        }),
        createSession({
          userId: TEST_USER_ID,
          moduleId: 'pattern-recognition',
          completedAt: subDays(today, 1)
        }),
        createSession({
          userId: TEST_USER_ID,
          moduleId: 'pattern-recognition',
          completedAt: today
        }),
      ];

      for (const session of sessions) {
        await db.sessions.add(session);
      }

      // WHEN: Calculating dashboard stats
      const stats = await getDashboardStats(TEST_USER_ID);

      // THEN: Should return pattern-recognition (correct module)
      expect(stats.lastModuleTrained).toBe('pattern-recognition');
    });
  });

  describe('recommendedModule calculation', () => {
    it('[P1] should return first module from latest assessment recommendations', async () => {
      // GIVEN: Assessment with recommendations array
      const assessment = createAssessment({
        userId: TEST_USER_ID,
        completedAt: new Date(),
        recommendations: [
          { moduleId: 'color-discrimination', priority: 1 },
          { moduleId: 'mental-rotation', priority: 2 },
        ],
      });

      await db.assessments.add(assessment);

      // WHEN: Calculating dashboard stats
      const stats = await getDashboardStats(TEST_USER_ID);

      // THEN: Should return first recommendation (color-discrimination)
      expect(stats.recommendedModule).toBe('color-discrimination');
    });

    it('[P1] should return null when no assessments exist', async () => {
      // GIVEN: No assessments for this user
      // (empty database)

      // WHEN: Calculating dashboard stats
      const stats = await getDashboardStats(TEST_USER_ID);

      // THEN: Should return null for recommended module
      expect(stats.recommendedModule).toBeNull();
    });

    it('[P1] should use most recent assessment when multiple exist', async () => {
      // GIVEN: 2 assessments with different timestamps
      const today = new Date();
      const oldAssessment = createAssessment({
        userId: TEST_USER_ID,
        completedAt: subDays(today, 7),
        recommendations: [
          { moduleId: 'pattern-recognition', priority: 1 },
        ],
      });
      const newAssessment = createAssessment({
        userId: TEST_USER_ID,
        completedAt: today,
        recommendations: [
          { moduleId: 'mental-rotation', priority: 1 },
        ],
      });

      await db.assessments.add(oldAssessment);
      await db.assessments.add(newAssessment);

      // WHEN: Calculating dashboard stats
      const stats = await getDashboardStats(TEST_USER_ID);

      // THEN: Should use most recent assessment recommendation (mental-rotation)
      expect(stats.recommendedModule).toBe('mental-rotation');
    });

    it('[P2] should handle assessment with empty recommendations array', async () => {
      // GIVEN: Assessment with empty recommendations
      const assessment = createAssessment({
        userId: TEST_USER_ID,
        completedAt: new Date(),
        recommendations: [],
      });

      await db.assessments.add(assessment);

      // WHEN: Calculating dashboard stats
      const stats = await getDashboardStats(TEST_USER_ID);

      // THEN: Should return null (no recommendations available)
      expect(stats.recommendedModule).toBeNull();
    });
  });

  describe('complete dashboard stats object', () => {
    it('[P0] should return all fields with correct types', async () => {
      // GIVEN: No data in database
      // (empty database)

      // WHEN: Calculating dashboard stats
      const stats = await getDashboardStats(TEST_USER_ID);

      // THEN: Should return complete DashboardStats interface
      expect(stats).toHaveProperty('sessionsThisWeek');
      expect(stats).toHaveProperty('totalXP');
      expect(stats).toHaveProperty('totalTimeMs');
      expect(stats).toHaveProperty('lastModuleTrained');
      expect(stats).toHaveProperty('recommendedModule');

      // Type checks
      expect(typeof stats.sessionsThisWeek).toBe('number');
      expect(typeof stats.totalXP).toBe('number');
      expect(typeof stats.totalTimeMs).toBe('number');
      expect(stats.lastModuleTrained === null || typeof stats.lastModuleTrained === 'string').toBe(true);
      expect(stats.recommendedModule === null || typeof stats.recommendedModule === 'string').toBe(true);
    });

    it('[P1] should calculate all stats correctly with real data', async () => {
      // GIVEN: Realistic user data (sessions + assessment)
      const today = new Date();
      const sessions = [
        createSession({
          userId: TEST_USER_ID,
          moduleId: 'pattern-recognition',
          xpEarned: 45,
          durationMs: 300000,
          completedAt: today
        }),
        createSession({
          userId: TEST_USER_ID,
          moduleId: 'color-discrimination',
          xpEarned: 50,
          durationMs: 420000,
          completedAt: subDays(today, 3)
        }),
        createSession({
          userId: TEST_USER_ID,
          moduleId: 'mental-rotation',
          xpEarned: 38,
          durationMs: 360000,
          completedAt: subDays(today, 10) // Outside 7-day window
        }),
      ];

      const assessment = createAssessment({
        userId: TEST_USER_ID,
        completedAt: subDays(today, 1),
        recommendations: [
          { moduleId: 'visual-search', priority: 1 },
        ],
      });

      for (const session of sessions) {
        await db.sessions.add(session);
      }
      await db.assessments.add(assessment);

      // WHEN: Calculating dashboard stats
      const stats = await getDashboardStats(TEST_USER_ID);

      // THEN: Should return accurate stats
      expect(stats.sessionsThisWeek).toBe(2); // Only 2 sessions in last 7 days
      expect(stats.totalXP).toBe(133); // All 3 sessions: 45 + 50 + 38
      expect(stats.totalTimeMs).toBe(1080000); // All 3 sessions: 300k + 420k + 360k
      expect(stats.lastModuleTrained).toBe('pattern-recognition'); // Most recent
      expect(stats.recommendedModule).toBe('visual-search'); // From assessment
    });
  });
});

describe('[P1] formatDuration() - Time Formatting', () => {
  describe('hours formatting', () => {
    it('[P1] should format hours with 1 decimal place', () => {
      // GIVEN: 2.5 hours in milliseconds (9,000,000 ms)
      const ms = 9000000;

      // WHEN: Formatting duration
      const formatted = formatDuration(ms);

      // THEN: Should display "2.5 hrs"
      expect(formatted).toBe('2.5 hrs');
    });

    it('[P1] should format hours >= 1 hour', () => {
      // GIVEN: Exactly 1 hour (3,600,000 ms)
      const ms = 3600000;

      // WHEN: Formatting duration
      const formatted = formatDuration(ms);

      // THEN: Should display "1.0 hrs"
      expect(formatted).toBe('1.0 hrs');
    });

    it('[P2] should handle large hour values', () => {
      // GIVEN: 10.8 hours (38,880,000 ms)
      const ms = 38880000;

      // WHEN: Formatting duration
      const formatted = formatDuration(ms);

      // THEN: Should display "10.8 hrs"
      expect(formatted).toBe('10.8 hrs');
    });
  });

  describe('minutes formatting', () => {
    it('[P1] should format minutes without decimal places', () => {
      // GIVEN: 45 minutes (2,700,000 ms)
      const ms = 2700000;

      // WHEN: Formatting duration
      const formatted = formatDuration(ms);

      // THEN: Should display "45 min"
      expect(formatted).toBe('45 min');
    });

    it('[P1] should round minutes to nearest integer', () => {
      // GIVEN: 44.5 minutes (2,670,000 ms)
      const ms = 2670000;

      // WHEN: Formatting duration
      const formatted = formatDuration(ms);

      // THEN: Should round to "45 min"
      expect(formatted).toBe('45 min');
    });

    it('[P2] should format exactly 1 minute', () => {
      // GIVEN: Exactly 1 minute (60,000 ms)
      const ms = 60000;

      // WHEN: Formatting duration
      const formatted = formatDuration(ms);

      // THEN: Should display "1 min"
      expect(formatted).toBe('1 min');
    });
  });

  describe('seconds formatting', () => {
    it('[P1] should format durations less than 1 minute as "< 1 min"', () => {
      // GIVEN: 45 seconds (45,000 ms)
      const ms = 45000;

      // WHEN: Formatting duration
      const formatted = formatDuration(ms);

      // THEN: Should display "< 1 min"
      expect(formatted).toBe('< 1 min');
    });

    it('[P1] should handle 0 milliseconds', () => {
      // GIVEN: 0 milliseconds
      const ms = 0;

      // WHEN: Formatting duration
      const formatted = formatDuration(ms);

      // THEN: Should display "< 1 min"
      expect(formatted).toBe('< 1 min');
    });

    it('[P2] should handle very small values', () => {
      // GIVEN: 1 millisecond
      const ms = 1;

      // WHEN: Formatting duration
      const formatted = formatDuration(ms);

      // THEN: Should display "< 1 min"
      expect(formatted).toBe('< 1 min');
    });
  });

  describe('edge cases', () => {
    it('[P2] should handle boundary between minutes and hours (59 min)', () => {
      // GIVEN: 59 minutes (3,540,000 ms)
      const ms = 3540000;

      // WHEN: Formatting duration
      const formatted = formatDuration(ms);

      // THEN: Should display "59 min" (not hours)
      expect(formatted).toBe('59 min');
    });

    it('[P2] should handle boundary at exactly 60 minutes', () => {
      // GIVEN: Exactly 60 minutes (3,600,000 ms)
      const ms = 3600000;

      // WHEN: Formatting duration
      const formatted = formatDuration(ms);

      // THEN: Should display "1.0 hrs" (hours format)
      expect(formatted).toBe('1.0 hrs');
    });
  });
});
