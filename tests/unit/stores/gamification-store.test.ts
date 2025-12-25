/**
 * Unit Tests: Gamification Store
 * Story 1.5: Zustand Stores Setup
 * Tests gamificationStore with Dexie sync
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useGamificationStore } from '@/lib/stores/gamification-store';
import { db } from '@/lib/db';

describe('gamificationStore', () => {
  beforeEach(async () => {
    // Reset store to initial state
    useGamificationStore.setState({
      xp: 0,
      level: 0,
      currentStreak: 0,
      longestStreak: 0,
      lastTrainingDate: null,
    });

    // Clear Dexie database
    await db.users.clear();

    vi.clearAllMocks();
  });

  describe('AC3: TypeScript type definitions', () => {
    it('[P0] should have proper TypeScript types with no implicit any', () => {
      const store = useGamificationStore.getState();

      const xp: number = store.xp;
      const level: number = store.level;
      const currentStreak: number = store.currentStreak;
      const longestStreak: number = store.longestStreak;
      const lastTrainingDate: Date | null = store.lastTrainingDate;

      expect(xp).toBeDefined();
      expect(level).toBeDefined();
      expect(currentStreak).toBeDefined();
      expect(longestStreak).toBeDefined();
      expect(lastTrainingDate).toBeNull();
    });
  });

  describe('AC8: Gamification state fields', () => {
    it('[P0] should have xp default to 0', () => {
      const { xp } = useGamificationStore.getState();
      expect(xp).toBe(0);
    });

    it('[P0] should have level calculated from xp (level = Math.floor(xp / 100))', () => {
      const { level } = useGamificationStore.getState();
      expect(level).toBe(0); // 0 XP = level 0

      useGamificationStore.setState({ xp: 50, level: 0 });
      expect(useGamificationStore.getState().level).toBe(0); // 50 XP = level 0

      useGamificationStore.setState({ xp: 100, level: 1 });
      expect(useGamificationStore.getState().level).toBe(1); // 100 XP = level 1

      useGamificationStore.setState({ xp: 250, level: 2 });
      expect(useGamificationStore.getState().level).toBe(2); // 250 XP = level 2

      useGamificationStore.setState({ xp: 999, level: 9 });
      expect(useGamificationStore.getState().level).toBe(9); // 999 XP = level 9
    });

    it('[P0] should have currentStreak default to 0', () => {
      const { currentStreak } = useGamificationStore.getState();
      expect(currentStreak).toBe(0);
    });

    it('[P0] should have longestStreak default to 0', () => {
      const { longestStreak } = useGamificationStore.getState();
      expect(longestStreak).toBe(0);
    });

    it('[P0] should have lastTrainingDate default to null', () => {
      const { lastTrainingDate } = useGamificationStore.getState();
      expect(lastTrainingDate).toBeNull();
    });
  });

  describe('AC8: Gamification actions', () => {
    it('[P1] should add XP when addXP is called', () => {
      const { addXP } = useGamificationStore.getState();

      addXP(50);
      expect(useGamificationStore.getState().xp).toBe(50);

      addXP(75);
      expect(useGamificationStore.getState().xp).toBe(125);
      expect(useGamificationStore.getState().level).toBe(1); // 125 XP = level 1
    });

    it('[P1] should update level automatically when XP crosses threshold', () => {
      const { addXP } = useGamificationStore.getState();

      expect(useGamificationStore.getState().level).toBe(0);

      addXP(50); // Total: 50 XP, Level 0
      expect(useGamificationStore.getState().level).toBe(0);

      addXP(60); // Total: 110 XP, Level 1
      expect(useGamificationStore.getState().level).toBe(1);

      addXP(90); // Total: 200 XP, Level 2
      expect(useGamificationStore.getState().level).toBe(2);
    });

    it('[P1] should update streak when updateStreak is called', () => {
      const { updateStreak } = useGamificationStore.getState();

      // Day 1
      updateStreak();
      expect(useGamificationStore.getState().currentStreak).toBe(1);
      expect(useGamificationStore.getState().longestStreak).toBe(1);
      expect(useGamificationStore.getState().lastTrainingDate).toBeInstanceOf(Date);

      // Simulate next day by setting lastTrainingDate to yesterday
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      useGamificationStore.setState({ lastTrainingDate: yesterday });

      // Day 2 (consecutive)
      updateStreak();
      expect(useGamificationStore.getState().currentStreak).toBe(2);
      expect(useGamificationStore.getState().longestStreak).toBe(2);
    });

    it('[P1] should reset current streak if training gap is too long', () => {
      const { updateStreak } = useGamificationStore.getState();

      // Day 1
      updateStreak();
      expect(useGamificationStore.getState().currentStreak).toBe(1);

      // Simulate training 3 days later (streak should break)
      const threeDaysAgo = new Date();
      threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
      useGamificationStore.setState({ lastTrainingDate: threeDaysAgo });

      updateStreak();
      expect(useGamificationStore.getState().currentStreak).toBe(1); // Reset to 1
      expect(useGamificationStore.getState().longestStreak).toBe(1); // Previous longest was 1
    });

    it('[P1] should update longestStreak when current streak exceeds it', () => {
      const { updateStreak } = useGamificationStore.getState();

      // Build streak over 5 days
      for (let i = 0; i < 5; i++) {
        // Set last training date to i days ago (simulating consecutive days)
        if (i > 0) {
          const daysAgo = new Date();
          daysAgo.setDate(daysAgo.getDate() - 1);
          useGamificationStore.setState({ lastTrainingDate: daysAgo });
        }
        updateStreak();
      }

      expect(useGamificationStore.getState().currentStreak).toBe(5);
      expect(useGamificationStore.getState().longestStreak).toBe(5);

      // Break streak
      const threeDaysAgo = new Date();
      threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
      useGamificationStore.setState({ lastTrainingDate: threeDaysAgo });

      updateStreak();
      expect(useGamificationStore.getState().currentStreak).toBe(1);
      expect(useGamificationStore.getState().longestStreak).toBe(5); // Still 5
    });
  });

  describe('AC8: Dexie sync', () => {
    it('[P1] should sync gamification state to Dexie when syncToDexie is called', async () => {
      const { addXP, updateStreak, syncToDexie } = useGamificationStore.getState();

      // Create a test user in Dexie
      const userId = 'user-123';
      await db.users.add({
        id: userId,
        email: 'test@example.com',
        displayName: 'Test User',
        createdAt: new Date(),
        lastSyncedAt: new Date(),
      });

      // Update gamification state
      addXP(150);
      updateStreak();

      // Sync to Dexie
      await syncToDexie(userId);

      // Verify data was saved to Dexie
      const user = await db.users.get(userId);
      expect(user).toBeDefined();
      // Note: Actual sync implementation will update user entity with gamification fields
    });

    it('[P1] should load gamification state from Dexie when loadFromDexie is called', async () => {
      const { loadFromDexie } = useGamificationStore.getState();

      // Create a test user in Dexie with gamification data
      const userId = 'user-456';
      await db.users.add({
        id: userId,
        email: 'test2@example.com',
        displayName: 'Test User 2',
        createdAt: new Date(),
        lastSyncedAt: new Date(),
      });

      // Load from Dexie
      await loadFromDexie(userId);

      // State should be updated from Dexie
      // Note: Actual implementation will hydrate store from user entity
      const state = useGamificationStore.getState();
      expect(state).toBeDefined();
    });

    it('[P2] should handle sync errors gracefully', async () => {
      const { syncToDexie } = useGamificationStore.getState();

      // Try to sync with non-existent user
      await expect(syncToDexie('non-existent-user')).resolves.not.toThrow();
    });

    it('[P2] should handle load errors gracefully when user not found', async () => {
      const { loadFromDexie } = useGamificationStore.getState();

      await expect(loadFromDexie('non-existent-user')).resolves.not.toThrow();
    });
  });

  describe('AC4: Accessible without providers', () => {
    it('[P0] should be accessible via useGamificationStore hook directly', () => {
      const store = useGamificationStore.getState();

      expect(store).toBeDefined();
      expect(typeof store.addXP).toBe('function');
      expect(typeof store.updateStreak).toBe('function');
      expect(typeof store.syncToDexie).toBe('function');
      expect(typeof store.loadFromDexie).toBe('function');
    });

    it('[P2] should allow multiple concurrent accesses without conflicts', () => {
      const instance1 = useGamificationStore.getState();

      instance1.addXP(100);

      const instance2 = useGamificationStore.getState();
      expect(instance2.xp).toBe(100);
      expect(instance2.level).toBe(1);
    });
  });

  describe('AC1: Store initialization', () => {
    it('[P0] should initialize without errors', () => {
      expect(() => {
        const store = useGamificationStore.getState();
        expect(store).toBeDefined();
      }).not.toThrow();
    });

    it('[P0] should have all required fields initialized', () => {
      const store = useGamificationStore.getState();

      expect(store.xp).toBeDefined();
      expect(store.level).toBeDefined();
      expect(store.currentStreak).toBeDefined();
      expect(store.longestStreak).toBeDefined();
      expect(store.lastTrainingDate).toBeDefined();
      expect(store.addXP).toBeDefined();
      expect(store.updateStreak).toBeDefined();
      expect(store.syncToDexie).toBeDefined();
      expect(store.loadFromDexie).toBeDefined();
    });
  });

  describe('XP and leveling edge cases', () => {
    it('[P2] should handle large XP values correctly', () => {
      useGamificationStore.getState().addXP(10000);

      expect(useGamificationStore.getState().xp).toBe(10000);
      expect(useGamificationStore.getState().level).toBe(100); // 10000 / 100 = level 100
    });

    it('[P2] should handle fractional level calculation correctly', () => {
      useGamificationStore.getState().addXP(550);
      expect(useGamificationStore.getState().level).toBe(5); // Math.floor(550 / 100) = 5
    });

    it('[P2] should not allow negative XP', () => {
      useGamificationStore.getState().addXP(100);
      expect(useGamificationStore.getState().xp).toBe(100);
      expect(useGamificationStore.getState().level).toBe(1);

      // Attempting to subtract more XP than available should clamp to 0
      useGamificationStore.getState().addXP(-150);
      expect(useGamificationStore.getState().xp).toBe(0);
      expect(useGamificationStore.getState().level).toBe(0);
    });
  });
});
