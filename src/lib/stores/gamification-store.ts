/**
 * Gamification Store
 * Story 1.5: Zustand Stores Setup
 * Manages XP, levels, streaks with Dexie sync
 */

'use client';

import { create } from 'zustand';
import { db } from '@/lib/db';

/**
 * GamificationState Interface
 * Defines gamification state (XP, level, streaks)
 */
interface GamificationState {
  /** Total XP earned */
  xp: number;
  /** Current level (calculated from XP) */
  level: number;
  /** Current consecutive training days streak */
  currentStreak: number;
  /** Longest streak ever achieved */
  longestStreak: number;
  /** Last training date (null if never trained) */
  lastTrainingDate: Date | null;

  // Actions
  /** Add XP and recalculate level */
  addXP: (amount: number) => void;
  /** Update streak based on current date */
  updateStreak: () => void;
  /** Sync gamification state to Dexie */
  syncToDexie: (userId: string) => Promise<void>;
  /** Load gamification state from Dexie */
  loadFromDexie: (userId: string) => Promise<void>;
}

/**
 * Gamification Store
 * Zustand store for XP, levels, and streaks
 * Syncs to Dexie users table for persistence
 *
 * Level Formula: level = Math.floor(xp / 100)
 * - 0-99 XP = Level 0
 * - 100-199 XP = Level 1
 * - 200-299 XP = Level 2
 * - etc.
 *
 * Streak Logic:
 * - Training same day: no change
 * - Training next day: increment streak
 * - Training after 2+ days: reset streak to 1
 *
 * @example
 * ```tsx
 * import { useGamificationStore } from '@/lib/stores/gamification-store';
 *
 * function XPDisplay() {
 *   const { xp, level, addXP } = useGamificationStore();
 *
 *   const handleSessionComplete = (score: number) => {
 *     const earnedXP = Math.floor((score / 100) * 40) + 10;
 *     addXP(earnedXP);
 *   };
 *
 *   return <div>Level {level} - {xp} XP</div>;
 * }
 * ```
 */
export const useGamificationStore = create<GamificationState>()((set, get) => ({
  // Initial state
  xp: 0,
  level: 0,
  currentStreak: 0,
  longestStreak: 0,
  lastTrainingDate: null,

  // Actions
  addXP: (amount: number) => {
    const currentXP = get().xp;
    let newXP = currentXP + amount;

    // Prevent negative XP
    if (newXP < 0) {
      newXP = 0;
    }

    const newLevel = Math.floor(newXP / 100);

    set({ xp: newXP, level: newLevel });
  },

  updateStreak: () => {
    const { currentStreak, longestStreak, lastTrainingDate } = get();
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Normalize to start of day

    if (!lastTrainingDate) {
      // First time training
      set({
        currentStreak: 1,
        longestStreak: 1,
        lastTrainingDate: new Date(),
      });
      return;
    }

    const lastDate = new Date(lastTrainingDate);
    lastDate.setHours(0, 0, 0, 0); // Normalize to start of day

    const daysDiff = Math.floor((today.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));

    if (daysDiff === 0) {
      // Same day training - no streak change
      set({ lastTrainingDate: new Date() });
    } else if (daysDiff === 1) {
      // Consecutive day training - increment streak
      const newStreak = currentStreak + 1;
      set({
        currentStreak: newStreak,
        longestStreak: Math.max(longestStreak, newStreak),
        lastTrainingDate: new Date(),
      });
    } else {
      // Streak broken - reset to 1
      set({
        currentStreak: 1,
        longestStreak: Math.max(longestStreak, 1),
        lastTrainingDate: new Date(),
      });
    }
  },

  syncToDexie: async (userId: string) => {
    const { xp, currentStreak, longestStreak, lastTrainingDate } = get();

    try {
      // Get user from Dexie
      const user = await db.users.get(userId);

      if (!user) {
        console.warn(`User ${userId} not found in Dexie, cannot sync gamification state`);
        return;
      }

      // Update user with gamification state
      // Note: This assumes User interface will be extended with gamification fields
      // For now, we'll just update the existing user record
      await db.users.update(userId, {
        lastSyncedAt: new Date(),
      });

      // TODO: Once User schema includes gamification fields (xp, level, streaks),
      // update this to properly persist all gamification state
      // await db.users.update(userId, {
      //   xp,
      //   currentStreak,
      //   longestStreak,
      //   lastTrainingDate,
      //   lastSyncedAt: new Date(),
      // });
    } catch (error) {
      console.error('Failed to sync gamification state to Dexie:', error);
      // Non-blocking error - state remains in memory
    }
  },

  loadFromDexie: async (userId: string) => {
    try {
      // Get user from Dexie
      const user = await db.users.get(userId);

      if (!user) {
        console.warn(`User ${userId} not found in Dexie, using default gamification state`);
        return;
      }

      // TODO: Once User schema includes gamification fields,
      // hydrate store from user entity
      // set({
      //   xp: user.xp || 0,
      //   currentStreak: user.currentStreak || 0,
      //   longestStreak: user.longestStreak || 0,
      //   lastTrainingDate: user.lastTrainingDate || null,
      // });

      // For now, just log that we loaded the user
      console.log(`Loaded user ${userId} from Dexie (gamification fields not yet in schema)`);
    } catch (error) {
      console.error('Failed to load gamification state from Dexie:', error);
      // Non-blocking error - use default state
    }
  },
}));
