/**
 * Gamification Store
 * Story 1.5: Zustand Stores Setup
 * Story 6.5: Enhanced with timezone-aware streak tracking
 * Manages XP, levels, streaks with Dexie sync
 */

'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { db } from '@/lib/db';
import type { StreakState } from '@/lib/utils/streak-calculator';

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
  /** Update streak with new streak state from calculator */
  updateStreak: (newStreakState: StreakState) => void;
  /** Reset streak to 0 (for testing/debugging) */
  resetStreak: () => void;
  /** Get current streak state */
  getStreakState: () => StreakState;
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
export const useGamificationStore = create<GamificationState>()(
  persist(
    (set, get) => ({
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

      updateStreak: (newStreakState: StreakState) => {
        // Update store with new streak state from streak-calculator
        set({
          currentStreak: newStreakState.currentStreak,
          longestStreak: newStreakState.longestStreak,
          lastTrainingDate: newStreakState.lastTrainingDate,
        });

        // Log update in dev mode
        if (process.env.NODE_ENV === 'development') {
          console.log('[Gamification Store] Streak updated:', newStreakState);
        }
      },

      resetStreak: () => {
        // For testing/debugging only
        set({
          currentStreak: 0,
          longestStreak: 0,
          lastTrainingDate: null,
        });

        if (process.env.NODE_ENV === 'development') {
          console.log('[Gamification Store] Streak reset');
        }
      },

      getStreakState: () => {
        const { currentStreak, longestStreak, lastTrainingDate } = get();
        return {
          currentStreak,
          longestStreak,
          lastTrainingDate,
        };
      },

      syncToDexie: async (userId: string) => {
        const { xp, level, currentStreak, longestStreak, lastTrainingDate } = get();

        try {
          // Get user from Dexie
          const user = await db.users.get(userId);

          if (!user) {
            console.warn(`User ${userId} not found in Dexie, cannot sync gamification state`);
            return;
          }

          // Update user with gamification state (Story 6.5)
          await db.users.update(userId, {
            xp,
            level,
            currentStreak,
            longestStreak,
            lastTrainingDate,
            lastSyncedAt: new Date(),
          });

          if (process.env.NODE_ENV === 'development') {
            console.log('[Gamification Store] Synced to Dexie:', {
              userId,
              xp,
              level,
              currentStreak,
              longestStreak,
              lastTrainingDate,
            });
          }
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

          // Hydrate store from user entity (Story 6.5)
          set({
            xp: user.xp || 0,
            level: user.level || 0,
            currentStreak: user.currentStreak || 0,
            longestStreak: user.longestStreak || 0,
            lastTrainingDate: user.lastTrainingDate ? new Date(user.lastTrainingDate) : null,
          });

          if (process.env.NODE_ENV === 'development') {
            console.log('[Gamification Store] Loaded from Dexie:', {
              userId,
              xp: user.xp,
              level: user.level,
              currentStreak: user.currentStreak,
              longestStreak: user.longestStreak,
              lastTrainingDate: user.lastTrainingDate,
            });
          }
        } catch (error) {
          console.error('Failed to load gamification state from Dexie:', error);
          // Non-blocking error - use default state
        }
      },
    }),
    {
      name: 'gamification-storage',
      // Serialize Date objects correctly
      partialize: (state) => ({
        xp: state.xp,
        level: state.level,
        currentStreak: state.currentStreak,
        longestStreak: state.longestStreak,
        lastTrainingDate: state.lastTrainingDate ? state.lastTrainingDate.toISOString() : null,
      }),
      // Deserialize Date objects from ISO strings
      onRehydrateStorage: () => (state) => {
        if (state && state.lastTrainingDate && typeof state.lastTrainingDate === 'string') {
          state.lastTrainingDate = new Date(state.lastTrainingDate);
        }
      },
    }
  )
);
