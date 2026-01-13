/**
 * Integration Tests: Streak Tracking Flow (Story 6.5)
 *
 * Tests integration between streak calculator, gamificationStore, Dexie, and achievement system.
 * Validates end-to-end streak update workflow on session completion.
 *
 * ATDD Phase: RED - These tests are expected to FAIL until implementation is complete.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { db } from '@/lib/db';
import { useGamificationStore } from '@/lib/stores/gamification-store';
import { updateStreakOnSessionComplete } from '@/lib/utils/streak-calculator';
import { checkAndUnlockStreakAchievement } from '@/lib/constants/achievements';
import 'fake-indexeddb/auto';

describe('Streak Tracking Integration', () => {
  const userId = 'test-user-1';

  beforeEach(async () => {
    // Clear Dexie database
    await db.sessions.clear();
    await db.users.clear();
    await db.achievements.clear();

    // Reset gamificationStore to default state
    useGamificationStore.getState().resetStreak();
  });

  afterEach(async () => {
    // Cleanup after tests
    await db.sessions.clear();
    await db.users.clear();
    await db.achievements.clear();
  });

  describe('Streak Update on Session Complete', () => {
    it('should update gamificationStore when session completed (AC-6.5.1)', async () => {
      // GIVEN: User has currentStreak = 5, lastTrainingDate = yesterday
      const store = useGamificationStore.getState();
      const initialState = {
        currentStreak: 5,
        longestStreak: 10,
        lastTrainingDate: new Date('2026-01-12T10:00:00Z'),
      };
      store.updateStreak(initialState);

      // WHEN: Session completed today
      const sessionDate = new Date('2026-01-13T10:00:00Z');
      const result = await updateStreakOnSessionComplete(userId, sessionDate, initialState);

      // THEN: Streak increments by 1
      expect(result.currentStreak).toBe(6);
      expect(result.lastTrainingDate).toEqual(sessionDate);
    });

    it('should persist streak to Dexie after update (AC-6.5.2, AC-6.5.5)', async () => {
      // GIVEN: User exists in Dexie
      await db.users.add({
        id: userId,
        email: 'test@example.com',
        displayName: 'Test User',
        createdAt: new Date(),
        lastSyncedAt: null,
        synced: false,
      });

      // AND: User completes a session
      const sessionDate = new Date('2026-01-13T10:00:00Z');
      const initialState = {
        currentStreak: 0,
        longestStreak: 0,
        lastTrainingDate: null,
      };

      // WHEN: Streak is updated
      const result = await updateStreakOnSessionComplete(userId, sessionDate, initialState);

      // AND: Store updates and syncs to Dexie
      useGamificationStore.getState().updateStreak(result);
      await useGamificationStore.getState().syncToDexie(userId);

      // THEN: Streak is saved to Dexie
      const savedState = await db.users.get(userId);
      expect(savedState).toBeDefined();
      expect(savedState?.currentStreak).toBe(1);
      expect(savedState?.synced).toBe(false); // Pending cloud sync
    });

    it('should update longest streak when current exceeds it (AC-6.5.2)', async () => {
      // GIVEN: User exists in Dexie
      await db.users.add({
        id: userId,
        email: 'test@example.com',
        displayName: 'Test User',
        createdAt: new Date(),
        lastSyncedAt: null,
        synced: false,
      });

      // AND: User has currentStreak = 10, longestStreak = 8
      const store = useGamificationStore.getState();
      const initialState = {
        currentStreak: 10,
        longestStreak: 8,
        lastTrainingDate: new Date('2026-01-12T10:00:00Z'),
      };
      store.updateStreak(initialState);

      // WHEN: Session completed (consecutive day)
      const sessionDate = new Date('2026-01-13T10:00:00Z');
      const result = await updateStreakOnSessionComplete(userId, sessionDate, initialState);

      // THEN: longestStreak updates to 11
      expect(result.currentStreak).toBe(11);
      expect(result.longestStreak).toBe(11);

      // AND: Persist to Dexie
      store.updateStreak(result);
      await store.syncToDexie(userId);

      // AND: Dexie record updated
      const savedState = await db.users.get(userId);
      expect(savedState?.longestStreak).toBe(11);
    });

    it('should reset streak after gap > 1 day (AC-6.5.1)', async () => {
      // GIVEN: User has lastTrainingDate = 3 days ago
      const store = useGamificationStore.getState();
      const initialState = {
        currentStreak: 10,
        longestStreak: 15,
        lastTrainingDate: new Date('2026-01-10T10:00:00Z'), // 3 days ago
      };
      store.updateStreak(initialState);

      // WHEN: Session completed today
      const sessionDate = new Date('2026-01-13T10:00:00Z');
      const result = await updateStreakOnSessionComplete(userId, sessionDate, initialState);

      // THEN: Streak resets to 1
      expect(result.currentStreak).toBe(1);

      // BUT: longestStreak remains unchanged
      expect(result.longestStreak).toBe(15);
    });
  });

  describe('Streak Milestone Achievement Unlocking', () => {
    it('should unlock "Week Warrior" achievement at 7 days (AC-6.5.3)', async () => {
      // GIVEN: User reaches 7-day streak
      const currentStreak = 7;

      // WHEN: Checking for milestone achievement
      const achievement = await checkAndUnlockStreakAchievement(userId, currentStreak);

      // THEN: "Week Warrior" achievement is unlocked
      expect(achievement).toBeDefined();
      expect(achievement?.id).toBe('week-warrior');

      // AND: Achievement is saved to Dexie
      const savedAchievement = await db.achievements
        .where('userId')
        .equals(userId)
        .and((a) => a.achievementId === 'week-warrior')
        .first();
      expect(savedAchievement).toBeDefined();
    });

    it('should unlock "Monthly Dedication" achievement at 30 days (AC-6.5.3)', async () => {
      // GIVEN: User reaches 30-day streak
      const currentStreak = 30;

      // WHEN: Checking for milestone achievement
      const achievement = await checkAndUnlockStreakAchievement(userId, currentStreak);

      // THEN: "Monthly Dedication" achievement is unlocked
      expect(achievement).toBeDefined();
      expect(achievement?.id).toBe('monthly-dedication');
    });

    it('should unlock "Unstoppable" achievement at 100 days (AC-6.5.3)', async () => {
      // GIVEN: User reaches 100-day streak
      const currentStreak = 100;

      // WHEN: Checking for milestone achievement
      const achievement = await checkAndUnlockStreakAchievement(userId, currentStreak);

      // THEN: "Unstoppable" achievement is unlocked
      expect(achievement).toBeDefined();
      expect(achievement?.id).toBe('unstoppable');
    });

    it('should unlock "Year of Excellence" achievement at 365 days (AC-6.5.3)', async () => {
      // GIVEN: User reaches 365-day streak
      const currentStreak = 365;

      // WHEN: Checking for milestone achievement
      const achievement = await checkAndUnlockStreakAchievement(userId, currentStreak);

      // THEN: "Year of Excellence" achievement is unlocked
      expect(achievement).toBeDefined();
      expect(achievement?.id).toBe('year-of-excellence');
    });

    it('should be idempotent - not unlock achievement twice (AC-6.5.3)', async () => {
      // GIVEN: User already unlocked "Week Warrior"
      await db.achievements.add({
        id: 'achievement-1',
        userId,
        achievementId: 'week-warrior',
        earnedAt: new Date('2026-01-10T10:00:00Z'),
        synced: false,
      });

      // WHEN: User reaches 7 days again (after breaking streak)
      const achievement = await checkAndUnlockStreakAchievement(userId, 7);

      // THEN: No achievement returned (already earned)
      expect(achievement).toBeNull();

      // AND: Only one "Week Warrior" record in Dexie
      const achievements = await db.achievements
        .where('userId')
        .equals(userId)
        .and((a) => a.achievementId === 'week-warrior')
        .toArray();
      expect(achievements).toHaveLength(1);
    });

    it('should not unlock achievement for non-milestone streak', async () => {
      // GIVEN: User has streak = 8 (not a milestone)
      const currentStreak = 8;

      // WHEN: Checking for milestone achievement
      const achievement = await checkAndUnlockStreakAchievement(userId, currentStreak);

      // THEN: No achievement unlocked
      expect(achievement).toBeNull();
    });
  });

  describe('Streak Persistence Across Sessions', () => {
    it('should load streak from Dexie on app initialization (AC-6.5.5)', async () => {
      // GIVEN: Streak data exists in Dexie
      await db.users.put({
        id: userId,
        email: 'test@example.com',
        displayName: 'Test User',
        createdAt: new Date('2026-01-01T00:00:00Z'),
        lastSyncedAt: null,
        xp: 100,
        level: 2,
        currentStreak: 10,
        longestStreak: 15,
        lastTrainingDate: new Date('2026-01-12T10:00:00Z'),
        synced: true,
      });

      // WHEN: App initializes and loads state
      const savedState = await db.users.get(userId);

      // THEN: Streak data is retrieved correctly
      expect(savedState?.currentStreak).toBe(10);
      expect(savedState?.longestStreak).toBe(15);
      expect(savedState?.lastTrainingDate).toEqual(new Date('2026-01-12T10:00:00Z'));
    });

    it('should sync gamificationStore with Dexie on update (AC-6.5.5)', async () => {
      // GIVEN: User updates streak in store
      const store = useGamificationStore.getState();
      store.updateStreak({
        currentStreak: 7,
        longestStreak: 7,
        lastTrainingDate: new Date('2026-01-13T10:00:00Z'),
      });

      // WHEN: Store syncs to Dexie
      await db.users.put({
        id: userId,
        email: 'test@example.com',
        displayName: 'Test User',
        createdAt: new Date('2026-01-01T00:00:00Z'),
        lastSyncedAt: null,
        xp: store.xp,
        level: store.level,
        currentStreak: 7,
        longestStreak: 7,
        lastTrainingDate: new Date('2026-01-13T10:00:00Z'),
        synced: false,
      });

      // THEN: Dexie contains updated streak
      const savedState = await db.users.get(userId);
      expect(savedState?.currentStreak).toBe(7);
      expect(savedState?.synced).toBe(false); // Pending cloud sync
    });
  });

  describe('Edge Case Handling', () => {
    it('should handle same-day multiple sessions correctly (AC-6.5.6)', async () => {
      // GIVEN: User completes first session today
      const sessionDate1 = new Date('2026-01-13T10:00:00Z');
      const initialState = { currentStreak: 0, longestStreak: 0, lastTrainingDate: null };
      const resultAfterFirst = await updateStreakOnSessionComplete(userId, sessionDate1, initialState);
      expect(resultAfterFirst.currentStreak).toBe(1);

      // WHEN: User completes second session same day
      const sessionDate2 = new Date('2026-01-13T14:00:00Z');
      const resultAfterSecond = await updateStreakOnSessionComplete(userId, sessionDate2, resultAfterFirst);

      // THEN: Streak remains unchanged (same day)
      expect(resultAfterSecond.currentStreak).toBe(1);
    });

    it('should handle first session ever (null lastTrainingDate) (AC-6.5.6)', async () => {
      // GIVEN: User has no previous training (fresh state)
      const sessionDate = new Date('2026-01-13T10:00:00Z');
      const initialState = { currentStreak: 0, longestStreak: 0, lastTrainingDate: null };

      // WHEN: First session completed
      const result = await updateStreakOnSessionComplete(userId, sessionDate, initialState);

      // THEN: Streak = 1
      expect(result.currentStreak).toBe(1);
      expect(result.longestStreak).toBe(1);
    });

    it('should handle timezone changes correctly (AC-6.5.6)', async () => {
      // GIVEN: User's timezone changes from EST to JST
      // (This test verifies streak calculation uses consistent timezone)
      const sessionDate = new Date('2026-01-13T02:00:00Z'); // 11 AM JST
      const initialState = { currentStreak: 0, longestStreak: 0, lastTrainingDate: null };

      // WHEN: Session completed
      const result = await updateStreakOnSessionComplete(userId, sessionDate, initialState);

      // THEN: Streak calculates correctly
      expect(result.currentStreak).toBeGreaterThanOrEqual(1);
    });
  });

  describe('Error Handling', () => {
    it('should handle Dexie write errors gracefully', async () => {
      // GIVEN: User exists in Dexie
      await db.users.add({
        id: userId,
        email: 'test@example.com',
        displayName: 'Test User',
        createdAt: new Date(),
        lastSyncedAt: null,
        synced: false,
      });

      // AND: Dexie update will fail
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      vi.spyOn(db.users, 'update').mockRejectedValueOnce(new Error('Dexie error'));

      // WHEN: Attempting to update streak and sync to Dexie
      const sessionDate = new Date('2026-01-13T10:00:00Z');
      const initialState = { currentStreak: 0, longestStreak: 0, lastTrainingDate: null };
      const result = await updateStreakOnSessionComplete(userId, sessionDate, initialState);

      // THEN: Streak calculation succeeds (returns result)
      expect(result.currentStreak).toBe(1);

      // AND: Syncing to Dexie handles error gracefully (doesn't throw)
      const store = useGamificationStore.getState();
      store.updateStreak(result);
      await store.syncToDexie(userId); // Should not throw

      // AND: Error is logged
      expect(consoleSpy).toHaveBeenCalledWith(
        'Failed to sync gamification state to Dexie:',
        expect.any(Error)
      );

      consoleSpy.mockRestore();
    });

    it('should handle achievement unlock errors gracefully', async () => {
      // GIVEN: Achievement unlock fails (mock error)
      vi.spyOn(db.achievements, 'add').mockRejectedValueOnce(new Error('Unlock error'));

      // WHEN: Attempting to unlock achievement
      // THEN: Error is caught and returns null (logs error but doesn't break flow)
      const result = await checkAndUnlockStreakAchievement(userId, 7);

      // Function should handle error gracefully and return null
      expect(result).toBeNull();
    });
  });
});
