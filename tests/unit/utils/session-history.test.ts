import { describe, it, expect, beforeEach } from 'vitest';
import { faker } from '@faker-js/faker';
import {
  getSessionHistory,
  getDateRangePresets,
  type SessionHistoryFilters,
  type SessionHistoryPagination,
} from '@/lib/utils/session-history';
import { db } from '@/lib/db';
import type { Session } from '@/lib/db/schema';
import { subDays } from 'date-fns';

// Helper to create mock session
function createMockSession(userId: string, overrides: Partial<Session> = {}): Session {
  const now = new Date();
  return {
    id: faker.string.uuid(),
    userId,
    moduleId: 'pattern-recognition',
    skillId: 'fragment-matching',
    difficulty: 'medium',
    status: 'completed',
    startedAt: subDays(now, faker.number.int({ min: 0, max: 90 })),
    completedAt: subDays(now, faker.number.int({ min: 0, max: 90 })),
    durationMs: faker.number.int({ min: 60000, max: 300000 }),
    score: faker.number.int({ min: 0, max: 100 }),
    rounds: [],
    xpEarned: faker.number.int({ min: 10, max: 50 }),
    synced: false,
    ...overrides,
  };
}

describe('Session History Utility', () => {
  const userId = 'test-user-id';

  beforeEach(async () => {
    // Clear database before each test
    await db.sessions.clear();
  });

  describe('getSessionHistory', () => {
    it('should return all sessions with no filters (page 1)', async () => {
      // Arrange: Create 100 sessions
      const sessions = Array.from({ length: 100 }, () => createMockSession(userId));
      await db.sessions.bulkAdd(sessions);

      const filters: SessionHistoryFilters = {};
      const pagination: SessionHistoryPagination = { page: 1, limit: 50 };

      // Act
      const result = await getSessionHistory(userId, filters, pagination);

      // Assert
      expect(result.sessions).toHaveLength(50);
      expect(result.total).toBe(100);
      expect(result.hasMore).toBe(true);
      expect(result.page).toBe(1);
      expect(result.totalPages).toBe(2);
    });

    it('should return second page of sessions', async () => {
      // Arrange
      const sessions = Array.from({ length: 100 }, () => createMockSession(userId));
      await db.sessions.bulkAdd(sessions);

      const filters: SessionHistoryFilters = {};
      const pagination: SessionHistoryPagination = { page: 2, limit: 50 };

      // Act
      const result = await getSessionHistory(userId, filters, pagination);

      // Assert
      expect(result.sessions).toHaveLength(50);
      expect(result.total).toBe(100);
      expect(result.hasMore).toBe(false);
      expect(result.page).toBe(2);
      expect(result.totalPages).toBe(2);
    });

    it('should filter sessions by moduleId', async () => {
      // Arrange: 20 pattern-recognition, 15 color-discrimination
      const prSessions = Array.from({ length: 20 }, () =>
        createMockSession(userId, { moduleId: 'pattern-recognition' })
      );
      const cdSessions = Array.from({ length: 15 }, () =>
        createMockSession(userId, { moduleId: 'color-discrimination' })
      );
      await db.sessions.bulkAdd([...prSessions, ...cdSessions]);

      const filters: SessionHistoryFilters = { moduleId: 'pattern-recognition' };
      const pagination: SessionHistoryPagination = { page: 1, limit: 50 };

      // Act
      const result = await getSessionHistory(userId, filters, pagination);

      // Assert
      expect(result.sessions).toHaveLength(20);
      expect(result.total).toBe(20);
      expect(result.sessions.every((s) => s.moduleId === 'pattern-recognition')).toBe(true);
    });

    it('should filter sessions by date range', async () => {
      // Arrange: Sessions from Jan 1 - Jan 31
      const now = new Date('2026-01-15T12:00:00Z');
      const sessions = Array.from({ length: 31 }, (_, i) =>
        createMockSession(userId, {
          completedAt: new Date(`2026-01-${String(i + 1).padStart(2, '0')}T12:00:00Z`),
          startedAt: new Date(`2026-01-${String(i + 1).padStart(2, '0')}T11:00:00Z`),
        })
      );
      await db.sessions.bulkAdd(sessions);

      // Filter: Jan 10 - Jan 20 (11 days: 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20)
      const filters: SessionHistoryFilters = {
        startDate: new Date('2026-01-10T00:00:00.000Z'),
        endDate: new Date('2026-01-20T00:00:00.000Z'),
      };
      const pagination: SessionHistoryPagination = { page: 1, limit: 50 };

      // Act
      const result = await getSessionHistory(userId, filters, pagination);

      // Assert: Should return 11 sessions (Jan 10-20 inclusive)
      expect(result.total).toBe(11);
      expect(result.sessions.length).toBe(11);
    });

    it('should combine module and date range filters (AND logic)', async () => {
      // Arrange: 10 PR sessions in Jan, 5 PR sessions in Feb, 8 CD sessions in Jan
      const prJan = Array.from({ length: 10 }, (_, i) =>
        createMockSession(userId, {
          moduleId: 'pattern-recognition',
          completedAt: new Date(`2026-01-${String(i + 1).padStart(2, '0')}T12:00:00Z`),
        })
      );
      const prFeb = Array.from({ length: 5 }, (_, i) =>
        createMockSession(userId, {
          moduleId: 'pattern-recognition',
          completedAt: new Date(`2026-02-${String(i + 1).padStart(2, '0')}T12:00:00Z`),
        })
      );
      const cdJan = Array.from({ length: 8 }, (_, i) =>
        createMockSession(userId, {
          moduleId: 'color-discrimination',
          completedAt: new Date(`2026-01-${String(i + 1).padStart(2, '0')}T12:00:00Z`),
        })
      );
      await db.sessions.bulkAdd([...prJan, ...prFeb, ...cdJan]);

      // Filter: PR + January only
      const filters: SessionHistoryFilters = {
        moduleId: 'pattern-recognition',
        startDate: new Date('2026-01-01T00:00:00Z'),
        endDate: new Date('2026-01-31T23:59:59Z'),
      };
      const pagination: SessionHistoryPagination = { page: 1, limit: 50 };

      // Act
      const result = await getSessionHistory(userId, filters, pagination);

      // Assert
      expect(result.total).toBe(10); // Only PR sessions in January
    });

    it('should sort sessions newest first (completedAt DESC)', async () => {
      // Arrange: 5 sessions with specific dates
      const sessions = [
        createMockSession(userId, { completedAt: new Date('2026-01-01T12:00:00Z') }),
        createMockSession(userId, { completedAt: new Date('2026-01-05T12:00:00Z') }),
        createMockSession(userId, { completedAt: new Date('2026-01-03T12:00:00Z') }),
        createMockSession(userId, { completedAt: new Date('2026-01-10T12:00:00Z') }),
        createMockSession(userId, { completedAt: new Date('2026-01-07T12:00:00Z') }),
      ];
      await db.sessions.bulkAdd(sessions);

      const filters: SessionHistoryFilters = {};
      const pagination: SessionHistoryPagination = { page: 1, limit: 50 };

      // Act
      const result = await getSessionHistory(userId, filters, pagination);

      // Assert
      expect(result.sessions[0].completedAt?.toISOString()).toBe('2026-01-10T12:00:00.000Z');
      expect(result.sessions[4].completedAt?.toISOString()).toBe('2026-01-01T12:00:00.000Z');
    });

    it('should return empty result when no sessions match filters', async () => {
      // Arrange
      const sessions = Array.from({ length: 10 }, () =>
        createMockSession(userId, { moduleId: 'pattern-recognition' })
      );
      await db.sessions.bulkAdd(sessions);

      const filters: SessionHistoryFilters = { moduleId: 'mental-rotation' };
      const pagination: SessionHistoryPagination = { page: 1, limit: 50 };

      // Act
      const result = await getSessionHistory(userId, filters, pagination);

      // Assert
      expect(result.sessions).toHaveLength(0);
      expect(result.total).toBe(0);
      expect(result.hasMore).toBe(false);
      expect(result.totalPages).toBe(0);
    });

    it('should handle page beyond total pages gracefully', async () => {
      // Arrange: 10 sessions (1 page with limit 50)
      const sessions = Array.from({ length: 10 }, () => createMockSession(userId));
      await db.sessions.bulkAdd(sessions);

      const filters: SessionHistoryFilters = {};
      const pagination: SessionHistoryPagination = { page: 5, limit: 50 };

      // Act
      const result = await getSessionHistory(userId, filters, pagination);

      // Assert
      expect(result.sessions).toHaveLength(0);
      expect(result.total).toBe(10);
      expect(result.page).toBe(5);
      expect(result.totalPages).toBe(1);
    });

    it('should handle negative page gracefully', async () => {
      // Arrange
      const sessions = Array.from({ length: 10 }, () => createMockSession(userId));
      await db.sessions.bulkAdd(sessions);

      const filters: SessionHistoryFilters = {};
      const pagination: SessionHistoryPagination = { page: 0, limit: 50 };

      // Act
      const result = await getSessionHistory(userId, filters, pagination);

      // Assert: Treat page 0 as page 1
      expect(result.sessions).toHaveLength(10);
      expect(result.page).toBe(1); // Normalized to page 1
    });
  });

  describe('getDateRangePresets', () => {
    it('should return 3 preset date ranges', () => {
      // Act
      const presets = getDateRangePresets();

      // Assert
      expect(presets).toHaveLength(3);
      expect(presets[0].label).toBe('Last 7 days');
      expect(presets[1].label).toBe('Last 30 days');
      expect(presets[2].label).toBe('Last 90 days');
    });

    it('should calculate correct date ranges for presets', () => {
      // Act
      const presets = getDateRangePresets();
      const now = new Date();

      // Assert: Last 7 days
      const preset7 = presets.find((p) => p.label === 'Last 7 days');
      expect(preset7).toBeDefined();
      if (preset7) {
        const daysDiff7 = Math.round(
          (now.getTime() - preset7.startDate.getTime()) / (1000 * 60 * 60 * 24)
        );
        expect(daysDiff7).toBeGreaterThanOrEqual(6);
        expect(daysDiff7).toBeLessThanOrEqual(7);
      }

      // Assert: Last 30 days
      const preset30 = presets.find((p) => p.label === 'Last 30 days');
      expect(preset30).toBeDefined();
      if (preset30) {
        const daysDiff30 = Math.round(
          (now.getTime() - preset30.startDate.getTime()) / (1000 * 60 * 60 * 24)
        );
        expect(daysDiff30).toBeGreaterThanOrEqual(29);
        expect(daysDiff30).toBeLessThanOrEqual(30);
      }
    });
  });
});
