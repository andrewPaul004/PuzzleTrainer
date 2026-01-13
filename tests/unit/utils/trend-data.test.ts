/**
 * Unit Tests: Trend Data Utility Functions
 * Tests data aggregation, time filtering, and graph data transformation
 *
 * ATDD Phase: RED (Write Failing Tests First)
 * These tests define the expected behavior before implementation
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { subDays, subMonths, format, addDays } from 'date-fns';
import {
  getOverallXPGraphData,
  getSkillGraphData,
  formatDateLabel,
  aggregateSessionsByDay,
  type GraphDataPoint,
  type TimeRange,
} from '@/lib/utils/trend-data';
import { db } from '@/lib/db';
import type { Session } from '@/lib/db/schema';

// Use fake-indexeddb for Dexie testing (like Story 6.2)
import 'fake-indexeddb/auto';
import { IDBFactory } from 'fake-indexeddb';

describe('trend-data utilities', () => {
  const userId = 'test-user-123';

  beforeEach(async () => {
    // Reset IndexedDB before each test
    globalThis.indexedDB = new IDBFactory();

    // Open database fresh
    await db.open();
  });

  afterEach(async () => {
    // Clean up database after each test
    await db.sessions.clear();
    await db.delete();
  });

  describe('getOverallXPGraphData', () => {
    it('[P1] should return cumulative XP data points for 10 sessions over 5 days', async () => {
      // GIVEN: 10 sessions over 5 days (2 sessions per day)
      const now = new Date();
      const sessions: Partial<Session>[] = [];

      for (let day = 0; day < 5; day++) {
        const sessionDate = subDays(now, 4 - day); // Day 0 = 4 days ago, Day 4 = today

        // 2 sessions per day, 30 XP each
        sessions.push({
          id: `session-${day}-1`,
          userId,
          skillId: 'pattern-recognition',
          moduleId: 'pattern-recognition',
          score: 75,
          xpEarned: 30,
          completedAt: sessionDate.toISOString(),
          durationMs: 120000,
        });

        sessions.push({
          id: `session-${day}-2`,
          userId,
          skillId: 'pattern-recognition',
          moduleId: 'pattern-recognition',
          score: 75,
          xpEarned: 30,
          completedAt: addDays(sessionDate, 0.1).toISOString(), // Same day, slightly later
          durationMs: 120000,
        });
      }

      await db.sessions.bulkAdd(sessions as Session[]);

      // WHEN: Getting Overall XP data for 'month' time range
      const graphData = await getOverallXPGraphData(userId, 'month');

      // THEN: Should return 5 data points (one per day, aggregated)
      expect(graphData).toHaveLength(5);

      // AND: First day cumulative XP is 60 (2 sessions × 30 XP)
      expect(graphData[0].value).toBe(60);

      // AND: Second day cumulative XP is 120 (60 + 60)
      expect(graphData[1].value).toBe(120);

      // AND: Fifth day cumulative XP is 300 (60 × 5)
      expect(graphData[4].value).toBe(300);

      // AND: Each data point has date and dateLabel
      expect(graphData[0].date).toBeTruthy();
      expect(graphData[0].dateLabel).toBeTruthy();

      // AND: Session count is 2 for aggregated days
      expect(graphData[0].sessionCount).toBe(2);
    });

    it('[P1] should filter sessions to last 7 days when timeRange is "week"', async () => {
      // GIVEN: 20 sessions spanning 30 days
      const now = new Date();
      const sessions: Partial<Session>[] = [];

      for (let day = 0; day < 30; day++) {
        sessions.push({
          id: `session-${day}`,
          userId,
          skillId: 'pattern-recognition',
          moduleId: 'pattern-recognition',
          score: 80,
          xpEarned: 40,
          completedAt: subDays(now, 29 - day).toISOString(),
          durationMs: 120000,
        });
      }

      await db.sessions.bulkAdd(sessions as Session[]);

      // WHEN: Getting data for 'week' time range
      const graphData = await getOverallXPGraphData(userId, 'week');

      // THEN: Should return only last 7 days of data
      expect(graphData.length).toBeLessThanOrEqual(7);
      expect(graphData.length).toBeGreaterThan(0);

      // AND: All dates are within last 7 days
      const cutoff = subDays(now, 7);
      graphData.forEach((point) => {
        const pointDate = new Date(point.date);
        expect(pointDate >= cutoff).toBe(true);
      });
    });

    it('[P1] should return all sessions when timeRange is "all"', async () => {
      // GIVEN: 50 sessions spanning 90 days
      const now = new Date();
      const sessions: Partial<Session>[] = [];

      for (let day = 0; day < 50; day++) {
        sessions.push({
          id: `session-${day}`,
          userId,
          skillId: 'color-discrimination',
          moduleId: 'color-discrimination',
          score: 70,
          xpEarned: 35,
          completedAt: subDays(now, 89 - day * 1.8).toISOString(),
          durationMs: 120000,
        });
      }

      await db.sessions.bulkAdd(sessions as Session[]);

      // WHEN: Getting data for 'all' time range
      const graphData = await getOverallXPGraphData(userId, 'all');

      // THEN: Should return all 50 sessions (no filtering)
      expect(graphData.length).toBe(50);

      // AND: Cumulative XP increases monotonically
      for (let i = 1; i < graphData.length; i++) {
        expect(graphData[i].value).toBeGreaterThanOrEqual(graphData[i - 1].value);
      }
    });

    it('[P1] should aggregate multiple sessions on same day into single data point', async () => {
      // GIVEN: 3 sessions on the same day
      const today = new Date();
      const sessions: Partial<Session>[] = [
        {
          id: 'session-1',
          userId,
          skillId: 'pattern-recognition',
          moduleId: 'pattern-recognition',
          score: 80,
          xpEarned: 40,
          completedAt: new Date(today.setHours(9, 0, 0)).toISOString(),
          durationMs: 60000,
        },
        {
          id: 'session-2',
          userId,
          skillId: 'pattern-recognition',
          moduleId: 'pattern-recognition',
          score: 90,
          xpEarned: 45,
          completedAt: new Date(today.setHours(14, 0, 0)).toISOString(),
          durationMs: 60000,
        },
        {
          id: 'session-3',
          userId,
          skillId: 'pattern-recognition',
          moduleId: 'pattern-recognition',
          score: 70,
          xpEarned: 35,
          completedAt: new Date(today.setHours(20, 0, 0)).toISOString(),
          durationMs: 60000,
        },
      ];

      await db.sessions.bulkAdd(sessions as Session[]);

      // WHEN: Getting Overall XP data
      const graphData = await getOverallXPGraphData(userId, 'week');

      // THEN: Should return 1 data point (aggregated day)
      expect(graphData).toHaveLength(1);

      // AND: Cumulative XP is sum of all 3 sessions
      expect(graphData[0].value).toBe(120); // 40 + 45 + 35

      // AND: Session count is 3
      expect(graphData[0].sessionCount).toBe(3);
    });

    it('[P2] should return empty array when user has no sessions', async () => {
      // GIVEN: No sessions in database
      // (Database is clean from beforeEach)

      // WHEN: Getting Overall XP data
      const graphData = await getOverallXPGraphData(userId, 'month');

      // THEN: Should return empty array
      expect(graphData).toEqual([]);
    });

    it('[P2] should handle single session correctly', async () => {
      // GIVEN: 1 session
      const session: Partial<Session> = {
        id: 'session-1',
        userId,
        skillId: 'mental-rotation',
        moduleId: 'mental-rotation',
        score: 85,
        xpEarned: 42,
        completedAt: new Date().toISOString(),
        durationMs: 120000,
      };

      await db.sessions.add(session as Session);

      // WHEN: Getting Overall XP data
      const graphData = await getOverallXPGraphData(userId, 'week');

      // THEN: Should return 1 data point
      expect(graphData).toHaveLength(1);

      // AND: Cumulative XP equals session XP
      expect(graphData[0].value).toBe(42);
    });
  });

  describe('getSkillGraphData', () => {
    it('[P1] should return skill-specific session scores (8 sessions)', async () => {
      // GIVEN: 8 sessions for "pattern-recognition" skill
      const now = new Date();
      const sessions: Partial<Session>[] = [];

      for (let i = 0; i < 8; i++) {
        sessions.push({
          id: `session-${i}`,
          userId,
          skillId: 'pattern-recognition',
          moduleId: 'pattern-recognition',
          score: 70 + i * 5, // Scores: 70, 75, 80, 85, 90, 95, 100, 105 (capped at 100)
          xpEarned: 35,
          completedAt: subDays(now, 7 - i).toISOString(),
          durationMs: 120000,
        });
      }

      await db.sessions.bulkAdd(sessions as Session[]);

      // WHEN: Getting skill-specific data
      const graphData = await getSkillGraphData(userId, 'pattern-recognition', 'week');

      // THEN: Should return 8 data points (one per session)
      expect(graphData).toHaveLength(8);

      // AND: First point has score 70
      expect(graphData[0].value).toBe(70);

      // AND: Last point has score 100 (capped)
      expect(graphData[7].value).toBe(100);

      // AND: Each data point has sessionId for tooltip lookup
      expect(graphData[0].sessionId).toBe('session-0');
    });

    it('[P1] should filter by time range for skill data', async () => {
      // GIVEN: 20 sessions spanning 60 days for "color-discrimination"
      const now = new Date();
      const sessions: Partial<Session>[] = [];

      for (let day = 0; day < 20; day++) {
        sessions.push({
          id: `session-${day}`,
          userId,
          skillId: 'color-discrimination',
          moduleId: 'color-discrimination',
          score: 60 + day * 2,
          xpEarned: 30,
          completedAt: subDays(now, 59 - day * 3).toISOString(),
          durationMs: 120000,
        });
      }

      await db.sessions.bulkAdd(sessions as Session[]);

      // WHEN: Getting data for 'month' time range (last 30 days)
      const graphData = await getSkillGraphData(userId, 'color-discrimination', 'month');

      // THEN: Should filter to sessions within last 30 days
      const cutoff = subMonths(now, 1);
      graphData.forEach((point) => {
        const pointDate = new Date(point.date);
        expect(pointDate >= cutoff).toBe(true);
      });

      // AND: Should have fewer than 20 sessions (some filtered out)
      expect(graphData.length).toBeLessThan(20);
      expect(graphData.length).toBeGreaterThan(0);
    });

    it('[P2] should return empty array for skill with no sessions', async () => {
      // GIVEN: Sessions for pattern-recognition, but NOT for visual-search
      const session: Partial<Session> = {
        id: 'session-1',
        userId,
        skillId: 'pattern-recognition',
        moduleId: 'pattern-recognition',
        score: 80,
        xpEarned: 40,
        completedAt: new Date().toISOString(),
        durationMs: 120000,
      };

      await db.sessions.add(session as Session);

      // WHEN: Getting data for visual-search skill
      const graphData = await getSkillGraphData(userId, 'visual-search', 'week');

      // THEN: Should return empty array
      expect(graphData).toEqual([]);
    });

    it('[P1] should NOT aggregate skill sessions by day (each session = data point)', async () => {
      // GIVEN: 3 sessions for same skill on same day
      const today = new Date();
      const sessions: Partial<Session>[] = [
        {
          id: 'session-1',
          userId,
          skillId: 'mental-rotation',
          moduleId: 'mental-rotation',
          score: 70,
          xpEarned: 35,
          completedAt: new Date(today.setHours(9, 0, 0)).toISOString(),
          durationMs: 60000,
        },
        {
          id: 'session-2',
          userId,
          skillId: 'mental-rotation',
          moduleId: 'mental-rotation',
          score: 80,
          xpEarned: 40,
          completedAt: new Date(today.setHours(14, 0, 0)).toISOString(),
          durationMs: 60000,
        },
        {
          id: 'session-3',
          userId,
          skillId: 'mental-rotation',
          moduleId: 'mental-rotation',
          score: 90,
          xpEarned: 45,
          completedAt: new Date(today.setHours(20, 0, 0)).toISOString(),
          durationMs: 60000,
        },
      ];

      await db.sessions.bulkAdd(sessions as Session[]);

      // WHEN: Getting skill-specific data
      const graphData = await getSkillGraphData(userId, 'mental-rotation', 'week');

      // THEN: Should return 3 separate data points (NOT aggregated)
      expect(graphData).toHaveLength(3);

      // AND: Each has its own score value
      expect(graphData[0].value).toBe(70);
      expect(graphData[1].value).toBe(80);
      expect(graphData[2].value).toBe(90);
    });
  });

  describe('formatDateLabel', () => {
    it('[P1] should format date as day name for "week" time range', () => {
      // GIVEN: A Monday date
      const monday = new Date('2025-01-13'); // Monday, Jan 13, 2025

      // WHEN: Formatting for 'week' time range
      const label = formatDateLabel(monday, 'week');

      // THEN: Should return day name (Mon, Tue, etc.)
      expect(label).toMatch(/mon/i);
    });

    it('[P1] should format date as short date for "month" time range', () => {
      // GIVEN: January 15th
      const date = new Date('2025-01-15');

      // WHEN: Formatting for 'month' time range
      const label = formatDateLabel(date, 'month');

      // THEN: Should return "Jan 15" format
      expect(label).toMatch(/jan.*15/i);
    });

    it('[P1] should format date as month name for "all" time range', () => {
      // GIVEN: January date
      const date = new Date('2025-01-15');

      // WHEN: Formatting for 'all' time range
      const label = formatDateLabel(date, 'all');

      // THEN: Should return month name "Jan"
      expect(label).toMatch(/jan/i);
    });

    it('[P2] should handle different months correctly', () => {
      const dates = [
        new Date('2025-02-15'),
        new Date('2025-03-15'),
        new Date('2025-12-25'),
      ];

      // WHEN: Formatting for 'all' time range
      const labels = dates.map((date) => formatDateLabel(date, 'all'));

      // THEN: Should return correct month names
      expect(labels[0]).toMatch(/feb/i);
      expect(labels[1]).toMatch(/mar/i);
      expect(labels[2]).toMatch(/dec/i);
    });
  });

  describe('aggregateSessionsByDay', () => {
    it('[P1] should aggregate 3 sessions on same day into 1 with summed XP', () => {
      // GIVEN: 3 sessions on same day
      const today = new Date('2025-01-15');
      const sessions: Partial<Session>[] = [
        {
          id: 'session-1',
          userId,
          skillId: 'pattern-recognition',
          moduleId: 'pattern-recognition',
          score: 80,
          xpEarned: 40,
          completedAt: new Date(today.setHours(9, 0, 0)).toISOString(),
          durationMs: 60000,
        },
        {
          id: 'session-2',
          userId,
          skillId: 'color-discrimination',
          moduleId: 'color-discrimination',
          score: 90,
          xpEarned: 45,
          completedAt: new Date(today.setHours(14, 0, 0)).toISOString(),
          durationMs: 60000,
        },
        {
          id: 'session-3',
          userId,
          skillId: 'mental-rotation',
          moduleId: 'mental-rotation',
          score: 70,
          xpEarned: 35,
          completedAt: new Date(today.setHours(20, 0, 0)).toISOString(),
          durationMs: 60000,
        },
      ];

      // WHEN: Aggregating by day
      const aggregated = aggregateSessionsByDay(sessions as Session[]);

      // THEN: Should return 1 session
      expect(aggregated).toHaveLength(1);

      // AND: XP is summed (40 + 45 + 35 = 120)
      expect(aggregated[0].xpEarned).toBe(120);
    });

    it('[P1] should keep sessions on different days separate', () => {
      // GIVEN: Sessions on 3 different days
      const sessions: Partial<Session>[] = [
        {
          id: 'session-1',
          userId,
          skillId: 'pattern-recognition',
          moduleId: 'pattern-recognition',
          score: 80,
          xpEarned: 40,
          completedAt: new Date('2025-01-13T10:00:00').toISOString(),
          durationMs: 60000,
        },
        {
          id: 'session-2',
          userId,
          skillId: 'color-discrimination',
          moduleId: 'color-discrimination',
          score: 90,
          xpEarned: 45,
          completedAt: new Date('2025-01-14T10:00:00').toISOString(),
          durationMs: 60000,
        },
        {
          id: 'session-3',
          userId,
          skillId: 'mental-rotation',
          moduleId: 'mental-rotation',
          score: 70,
          xpEarned: 35,
          completedAt: new Date('2025-01-15T10:00:00').toISOString(),
          durationMs: 60000,
        },
      ];

      // WHEN: Aggregating by day
      const aggregated = aggregateSessionsByDay(sessions as Session[]);

      // THEN: Should return 3 separate sessions
      expect(aggregated).toHaveLength(3);

      // AND: Each has its own XP (not summed)
      expect(aggregated[0].xpEarned).toBe(40);
      expect(aggregated[1].xpEarned).toBe(45);
      expect(aggregated[2].xpEarned).toBe(35);
    });

    it('[P2] should return empty array for no sessions', () => {
      // GIVEN: Empty sessions array
      const sessions: Session[] = [];

      // WHEN: Aggregating by day
      const aggregated = aggregateSessionsByDay(sessions);

      // THEN: Should return empty array
      expect(aggregated).toEqual([]);
    });

    it('[P2] should handle single session without modification', () => {
      // GIVEN: 1 session
      const sessions: Partial<Session>[] = [
        {
          id: 'session-1',
          userId,
          skillId: 'pattern-recognition',
          moduleId: 'pattern-recognition',
          score: 85,
          xpEarned: 42,
          completedAt: new Date('2025-01-15T10:00:00').toISOString(),
          durationMs: 120000,
        },
      ];

      // WHEN: Aggregating by day
      const aggregated = aggregateSessionsByDay(sessions as Session[]);

      // THEN: Should return 1 session unchanged
      expect(aggregated).toHaveLength(1);
      expect(aggregated[0].xpEarned).toBe(42);
      expect(aggregated[0].id).toBe('session-1');
    });
  });
});
