/**
 * Unit Tests: Streak Calculator Utility (Story 6.5)
 *
 * Tests timezone-aware streak calculation logic with comprehensive edge case coverage.
 * Validates consecutive day detection, gap handling, DST transitions, and midnight edge cases.
 *
 * ATDD Phase: RED - These tests are expected to FAIL until implementation is complete.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import {
  calculateStreak,
  updateStreakOnSessionComplete,
  getCalendarDay,
  getDaysDifference,
  type StreakState,
} from '@/lib/utils/streak-calculator';

describe('streak-calculator', () => {
  describe('calculateStreak', () => {
    it('should calculate streak for consecutive days (AC-6.5.1)', () => {
      // GIVEN: Sessions on Jan 13, 12, 11 (consecutive)
      const sessions = [
        { id: '1', completedAt: new Date('2026-01-13T10:00:00Z'), userId: 'user1' },
        { id: '2', completedAt: new Date('2026-01-12T10:00:00Z'), userId: 'user1' },
        { id: '3', completedAt: new Date('2026-01-11T10:00:00Z'), userId: 'user1' },
      ];

      // WHEN: Calculating streak
      const result = calculateStreak(sessions, 'America/New_York');

      // THEN: Current streak is 3
      expect(result.currentStreak).toBe(3);
      expect(result.longestStreak).toBe(3);
      expect(result.lastTrainingDate).toEqual(new Date('2026-01-13T10:00:00Z'));
    });

    it('should reset streak after gap > 1 day (AC-6.5.1)', () => {
      // GIVEN: Sessions on Jan 13 and Jan 10 (3-day gap)
      const sessions = [
        { id: '1', completedAt: new Date('2026-01-13T10:00:00Z'), userId: 'user1' },
        { id: '2', completedAt: new Date('2026-01-10T10:00:00Z'), userId: 'user1' },
      ];

      // WHEN: Calculating streak
      const result = calculateStreak(sessions, 'America/New_York');

      // THEN: Current streak is 1 (reset)
      expect(result.currentStreak).toBe(1);
    });

    it('should count same-day multiple sessions as 1 day (AC-6.5.1, AC-6.5.6)', () => {
      // GIVEN: 3 sessions on Jan 13 at different times
      const sessions = [
        { id: '1', completedAt: new Date('2026-01-13T18:00:00Z'), userId: 'user1' },
        { id: '2', completedAt: new Date('2026-01-13T14:00:00Z'), userId: 'user1' },
        { id: '3', completedAt: new Date('2026-01-13T10:00:00Z'), userId: 'user1' },
      ];

      // WHEN: Calculating streak
      const result = calculateStreak(sessions, 'America/New_York');

      // THEN: Current streak is 1 (all same day)
      expect(result.currentStreak).toBe(1);
      expect(result.longestStreak).toBe(1);
    });

    it('should handle DST transition correctly (AC-6.5.6)', () => {
      // GIVEN: Sessions across Spring DST (March 9-11, 2024 in US)
      const sessions = [
        { id: '1', completedAt: new Date('2024-03-11T15:00:00Z'), userId: 'user1' }, // After DST
        { id: '2', completedAt: new Date('2024-03-10T15:00:00Z'), userId: 'user1' }, // DST day (spring forward)
        { id: '3', completedAt: new Date('2024-03-09T15:00:00Z'), userId: 'user1' }, // Before DST
      ];

      // WHEN: Calculating streak
      const result = calculateStreak(sessions, 'America/New_York');

      // THEN: Streak continues across DST (3 consecutive days)
      expect(result.currentStreak).toBe(3);
      expect(result.longestStreak).toBe(3);
    });

    it('should handle midnight edge case (AC-6.5.6)', () => {
      // GIVEN: Session at 11:59 PM Jan 11 EST, and 12:01 AM Jan 12 EST
      const sessions = [
        { id: '1', completedAt: new Date('2026-01-12T05:01:00Z'), userId: 'user1' }, // 12:01 AM EST (Jan 12)
        { id: '2', completedAt: new Date('2026-01-12T04:59:00Z'), userId: 'user1' }, // 11:59 PM EST (Jan 11)
      ];

      // WHEN: Calculating streak
      const result = calculateStreak(sessions, 'America/New_York');

      // THEN: Streak is 2 (different calendar days)
      expect(result.currentStreak).toBe(2);
    });

    it('should track longest streak across gaps (AC-6.5.2)', () => {
      // GIVEN: Two streaks - Jan 1-5 (5 days), gap, Jan 11-13 (3 days)
      const sessions = [
        { id: '1', completedAt: new Date('2026-01-13T10:00:00Z'), userId: 'user1' },
        { id: '2', completedAt: new Date('2026-01-12T10:00:00Z'), userId: 'user1' },
        { id: '3', completedAt: new Date('2026-01-11T10:00:00Z'), userId: 'user1' },
        // Gap (Jan 6-10)
        { id: '4', completedAt: new Date('2026-01-05T10:00:00Z'), userId: 'user1' },
        { id: '5', completedAt: new Date('2026-01-04T10:00:00Z'), userId: 'user1' },
        { id: '6', completedAt: new Date('2026-01-03T10:00:00Z'), userId: 'user1' },
        { id: '7', completedAt: new Date('2026-01-02T10:00:00Z'), userId: 'user1' },
        { id: '8', completedAt: new Date('2026-01-01T10:00:00Z'), userId: 'user1' },
      ];

      // WHEN: Calculating streak
      const result = calculateStreak(sessions, 'America/New_York');

      // THEN: Current = 3, longest = 5
      expect(result.currentStreak).toBe(3);
      expect(result.longestStreak).toBe(5);
    });

    it('should return 0 for empty sessions (AC-6.5.6)', () => {
      // GIVEN: No sessions
      const sessions: any[] = [];

      // WHEN: Calculating streak
      const result = calculateStreak(sessions, 'America/New_York');

      // THEN: Streak is 0
      expect(result.currentStreak).toBe(0);
      expect(result.longestStreak).toBe(0);
      expect(result.lastTrainingDate).toBeNull();
    });

    it('should handle first session ever (AC-6.5.6)', () => {
      // GIVEN: Single session (user's first)
      const sessions = [
        { id: '1', completedAt: new Date('2026-01-13T10:00:00Z'), userId: 'user1' },
      ];

      // WHEN: Calculating streak
      const result = calculateStreak(sessions, 'America/New_York');

      // THEN: Streak is 1
      expect(result.currentStreak).toBe(1);
      expect(result.longestStreak).toBe(1);
    });

    it('should handle timezone changes correctly (AC-6.5.6)', () => {
      // GIVEN: Sessions in UTC, calculate in Tokyo timezone
      const sessions = [
        { id: '1', completedAt: new Date('2026-01-13T02:00:00Z'), userId: 'user1' }, // 11:00 AM JST Jan 13
        { id: '2', completedAt: new Date('2026-01-12T02:00:00Z'), userId: 'user1' }, // 11:00 AM JST Jan 12
      ];

      // WHEN: Calculating streak in Tokyo timezone
      const result = calculateStreak(sessions, 'Asia/Tokyo');

      // THEN: Streak is 2 (consecutive days in JST)
      expect(result.currentStreak).toBe(2);
    });

    it('should handle Fall DST transition (clocks back) (AC-6.5.6)', () => {
      // GIVEN: Sessions across Fall DST (November 3, 2024 in US)
      const sessions = [
        { id: '1', completedAt: new Date('2024-11-04T15:00:00Z'), userId: 'user1' }, // After DST
        { id: '2', completedAt: new Date('2024-11-03T15:00:00Z'), userId: 'user1' }, // DST day (fall back)
        { id: '3', completedAt: new Date('2024-11-02T15:00:00Z'), userId: 'user1' }, // Before DST
      ];

      // WHEN: Calculating streak
      const result = calculateStreak(sessions, 'America/New_York');

      // THEN: Streak continues across DST (3 consecutive days)
      expect(result.currentStreak).toBe(3);
    });
  });

  describe('getCalendarDay', () => {
    it('should convert date to calendar day in timezone (AC-6.5.6)', () => {
      // GIVEN: UTC date at midnight EST
      const date = new Date('2026-01-13T05:00:00Z'); // Midnight EST

      // WHEN: Converting to calendar day
      const day = getCalendarDay(date, 'America/New_York');

      // THEN: Returns Jan 13 in EST
      expect(day).toBe('2026-01-13');
    });

    it('should handle UTC timezone', () => {
      // GIVEN: UTC date
      const date = new Date('2026-01-13T00:00:00Z');

      // WHEN: Converting to calendar day in UTC
      const day = getCalendarDay(date, 'UTC');

      // THEN: Returns Jan 13
      expect(day).toBe('2026-01-13');
    });

    it('should handle date at end of day', () => {
      // GIVEN: Date at 11:59 PM EST
      const date = new Date('2026-01-14T04:59:00Z'); // 11:59 PM EST Jan 13

      // WHEN: Converting to calendar day
      const day = getCalendarDay(date, 'America/New_York');

      // THEN: Returns Jan 13 (not Jan 14)
      expect(day).toBe('2026-01-13');
    });

    it('should handle timezone offset changes across date boundary', () => {
      // GIVEN: Date in UTC that crosses date boundary when converted to JST
      const date = new Date('2026-01-12T16:00:00Z'); // 1:00 AM JST Jan 13

      // WHEN: Converting to calendar day in Tokyo
      const day = getCalendarDay(date, 'Asia/Tokyo');

      // THEN: Returns Jan 13 (JST)
      expect(day).toBe('2026-01-13');
    });
  });

  describe('getDaysDifference', () => {
    it('should calculate days difference in timezone (AC-6.5.6)', () => {
      // GIVEN: Two dates 2 days apart
      const date1 = new Date('2026-01-13T10:00:00Z');
      const date2 = new Date('2026-01-11T10:00:00Z');

      // WHEN: Calculating difference
      const diff = getDaysDifference(date1, date2, 'America/New_York');

      // THEN: Difference is 2 days
      expect(diff).toBe(2);
    });

    it('should return 0 for same calendar day', () => {
      // GIVEN: Two dates on same calendar day (different times)
      const date1 = new Date('2026-01-13T10:00:00Z');
      const date2 = new Date('2026-01-13T20:00:00Z');

      // WHEN: Calculating difference
      const diff = getDaysDifference(date1, date2, 'America/New_York');

      // THEN: Difference is 0
      expect(diff).toBe(0);
    });

    it('should return 1 for consecutive days', () => {
      // GIVEN: Two dates on consecutive days
      const date1 = new Date('2026-01-13T10:00:00Z');
      const date2 = new Date('2026-01-12T10:00:00Z');

      // WHEN: Calculating difference
      const diff = getDaysDifference(date1, date2, 'America/New_York');

      // THEN: Difference is 1
      expect(diff).toBe(1);
    });

    it('should handle dates across timezone boundaries', () => {
      // GIVEN: Dates that are same calendar day in UTC but different in EST
      const date1 = new Date('2026-01-13T04:00:00Z'); // 11 PM EST Jan 12
      const date2 = new Date('2026-01-13T06:00:00Z'); // 1 AM EST Jan 13

      // WHEN: Calculating difference in EST
      const diff = getDaysDifference(date1, date2, 'America/New_York');

      // THEN: Difference is 1 day (different calendar days in EST)
      expect(diff).toBe(1);
    });

    it('should handle negative differences (date2 > date1)', () => {
      // GIVEN: date2 is later than date1
      const date1 = new Date('2026-01-11T10:00:00Z');
      const date2 = new Date('2026-01-13T10:00:00Z');

      // WHEN: Calculating difference
      const diff = getDaysDifference(date1, date2, 'America/New_York');

      // THEN: Difference is 2 days (absolute)
      expect(diff).toBe(2);
    });
  });

  describe('updateStreakOnSessionComplete', () => {
    beforeEach(() => {
      // Reset gamificationStore mock state before each test
      // Note: This will be implemented with actual store in implementation
    });

    it('should increment streak on consecutive day (AC-6.5.1)', async () => {
      // GIVEN: User has currentStreak = 5, lastTrainingDate = yesterday
      const userId = 'user1';
      const sessionDate = new Date('2026-01-13T10:00:00Z');
      const currentState: StreakState = {
        currentStreak: 5,
        longestStreak: 5,
        lastTrainingDate: new Date('2026-01-12T10:00:00Z'), // Yesterday
      };

      // WHEN: Session completed today
      const result = await updateStreakOnSessionComplete(userId, sessionDate, currentState);

      // THEN: Streak increments to 6
      expect(result.currentStreak).toBe(6);
      expect(result.lastTrainingDate).toEqual(sessionDate);
    });

    it('should keep streak same on same-day session (AC-6.5.1)', async () => {
      // GIVEN: User has currentStreak = 5, lastTrainingDate = today (earlier)
      const userId = 'user1';
      const sessionDate = new Date('2026-01-13T14:00:00Z'); // 2 PM
      const currentState: StreakState = {
        currentStreak: 5,
        longestStreak: 10,
        lastTrainingDate: new Date('2026-01-13T10:00:00Z'), // Today, earlier
      };

      // WHEN: Session completed later same day
      const result = await updateStreakOnSessionComplete(userId, sessionDate, currentState);

      // THEN: Streak remains 5
      expect(result.currentStreak).toBe(5);
    });

    it('should reset streak to 1 after gap (AC-6.5.1)', async () => {
      // GIVEN: User has lastTrainingDate = 3 days ago
      const userId = 'user1';
      const sessionDate = new Date('2026-01-13T10:00:00Z');
      const currentState: StreakState = {
        currentStreak: 5,
        longestStreak: 10,
        lastTrainingDate: new Date('2026-01-10T10:00:00Z'), // 3 days ago
      };

      // WHEN: Session completed today
      const result = await updateStreakOnSessionComplete(userId, sessionDate, currentState);

      // THEN: Streak resets to 1
      expect(result.currentStreak).toBe(1);
    });

    it('should update longest streak when current exceeds it (AC-6.5.2)', async () => {
      // GIVEN: User has currentStreak = 15, longestStreak = 12
      const userId = 'user1';
      const sessionDate = new Date('2026-01-13T10:00:00Z');
      const currentState: StreakState = {
        currentStreak: 15,
        longestStreak: 12,
        lastTrainingDate: new Date('2026-01-12T10:00:00Z'), // Yesterday
      };

      // WHEN: Session completed (consecutive day)
      const result = await updateStreakOnSessionComplete(userId, sessionDate, currentState);

      // THEN: longestStreak updates to 16
      expect(result.longestStreak).toBe(16);
    });

    it('should not decrease longest streak when current is lower (AC-6.5.2)', async () => {
      // GIVEN: User has currentStreak = 3, longestStreak = 20
      const userId = 'user1';
      const sessionDate = new Date('2026-01-13T10:00:00Z');
      const currentState: StreakState = {
        currentStreak: 3,
        longestStreak: 20,
        lastTrainingDate: new Date('2026-01-12T10:00:00Z'), // Yesterday
      };

      // WHEN: Session completed
      const result = await updateStreakOnSessionComplete(userId, sessionDate, currentState);

      // THEN: longestStreak remains 20
      expect(result.longestStreak).toBe(20);
    });

    it('should handle first session (null lastTrainingDate) (AC-6.5.6)', async () => {
      // GIVEN: User has no previous sessions (lastTrainingDate = null)
      const userId = 'user1';
      const sessionDate = new Date('2026-01-13T10:00:00Z');
      const currentState: StreakState = {
        currentStreak: 0,
        longestStreak: 0,
        lastTrainingDate: null,
      };

      // WHEN: First session completed
      const result = await updateStreakOnSessionComplete(userId, sessionDate, currentState);

      // THEN: Streak = 1
      expect(result.currentStreak).toBe(1);
      expect(result.longestStreak).toBe(1);
      expect(result.lastTrainingDate).toEqual(sessionDate);
    });

    it('should use user timezone from settings (AC-6.5.6)', async () => {
      // GIVEN: User has custom timezone set (Tokyo)
      const userId = 'user1';
      const sessionDate = new Date('2026-01-13T02:00:00Z'); // 11 AM JST
      const currentState: StreakState = {
        currentStreak: 5,
        longestStreak: 10,
        lastTrainingDate: new Date('2026-01-12T02:00:00Z'), // Yesterday in JST
      };

      // WHEN: Session completed
      const result = await updateStreakOnSessionComplete(userId, sessionDate, currentState, 'Asia/Tokyo');

      // THEN: Streak calculated using Tokyo timezone
      expect(result.currentStreak).toBe(6); // Consecutive day in JST
    });
  });
});
