/**
 * Gamification Store
 * Story 1.5: Zustand Stores Setup
 * Story 6.5: Enhanced with timezone-aware streak tracking
 * Story 7.1: Enhanced with XP calculation and level-up celebration
 * Story 7.7: Enhanced with streak milestone celebrations and deduplication
 * Manages XP, levels, streaks with Dexie sync
 */

'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { db } from '@/lib/db';
import type { StreakState } from '@/lib/utils/streak-calculator';
import { calculateLevel } from '@/lib/utils/level-calculator';

/**
 * GamificationState Interface
 * Defines gamification state (XP, level, streaks)
 */
interface GamificationState {
  /** Total XP earned (aliased as totalXP for Story 7.1) */
  xp: number;
  /** Alias for xp field (Story 7.1 requirement) */
  totalXP: number;
  /** Current level (calculated from XP) */
  level: number;
  /** Alias for level field (Story 7.1 requirement) */
  currentLevel: number;
  /** Last level at which celebration was triggered (prevents duplicate celebrations) */
  lastCelebratedLevel: number;
  /** Current consecutive training days streak */
  currentStreak: number;
  /** Previous streak value (before most recent update, for milestone detection) */
  previousStreak: number;
  /** Longest streak ever achieved */
  longestStreak: number;
  /** Last training date (null if never trained) */
  lastTrainingDate: Date | null;
  /** Set of milestone days already celebrated (7, 14, 30, 60, 100) - Story 7.7 */
  celebratedMilestones: Set<number>;

  // Actions
  /** Add XP and recalculate level (Story 7.1: with level-up detection) */
  addXP: (amount: number) => void;
  /** Get current level from state */
  getCurrentLevel: () => number;
  /** Get XP remaining to next level */
  getXPToNextLevel: () => number;
  /** Update streak with new streak state from calculator (Story 7.7: with milestone detection) */
  updateStreak: (newStreakState: StreakState) => void;
  /** Add a celebrated milestone to the set (Story 7.7) */
  addCelebratedMilestone: (milestone: number) => void;
  /** Clear all celebrated milestones (called on streak break) */
  clearCelebratedMilestones: () => void;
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
      get totalXP() {
        return get().xp;
      },
      level: 1, // Start at level 1, not 0
      get currentLevel() {
        return get().level;
      },
      lastCelebratedLevel: 0,
      currentStreak: 0,
      previousStreak: 0, // Story 7.7: Track previous streak for milestone detection
      longestStreak: 0,
      lastTrainingDate: null,
      celebratedMilestones: new Set<number>(), // Story 7.7: Milestone deduplication

      // Actions
      addXP: (amount: number) => {
        const state = get();
        const oldLevel = state.level;
        let newXP = state.xp + amount;

        // Prevent negative XP
        if (newXP < 0) {
          newXP = 0;
        }

        // Calculate new level using level-calculator
        const levelResult = calculateLevel(newXP);
        const newLevel = levelResult.currentLevel;

        // Detect level-up
        const leveledUp = newLevel > oldLevel;

        // Only celebrate if level increased AND we haven't celebrated this level yet
        if (leveledUp && newLevel > state.lastCelebratedLevel) {
          // Import celebration orchestrator dynamically to avoid circular deps
          import('@/lib/gamification/celebration-orchestrator').then(({ celebrateLevelUp }) => {
            celebrateLevelUp(newLevel);
          });

          // Check for level achievements (Story 7.3)
          // Note: This is fire-and-forget to avoid blocking the sync addXP action
          import('@/lib/gamification/achievement-checker').then(({ checkAchievements }) => {
            import('@/lib/gamification/achievement-unlocker').then(({ unlockAchievements }) => {
              // Need to get userId from somewhere - this will be passed from context
              // For now, we'll handle this in the session completion flow
              // Future: Consider adding userId to gamificationStore state
              if (process.env.NODE_ENV === 'development') {
                console.log('[Gamification Store] Level-up detected, achievement checking handled by session complete flow');
              }
            });
          });

          // Update state with new XP, level, and lastCelebratedLevel
          set({
            xp: newXP,
            level: newLevel,
            lastCelebratedLevel: newLevel,
          });
        } else {
          // Update state without celebration
          set({
            xp: newXP,
            level: newLevel,
          });
        }
      },

      getCurrentLevel: () => {
        return get().level;
      },

      getXPToNextLevel: () => {
        const state = get();
        const levelResult = calculateLevel(state.xp);
        return levelResult.xpToNextLevel;
      },

      updateStreak: (newStreakState: StreakState) => {
        const state = get();
        const previousStreak = state.currentStreak;

        // Detect streak break (currentStreak was reset to 0 or decreased)
        const streakBroken = newStreakState.currentStreak === 0 && previousStreak > 0;

        if (streakBroken) {
          // Clear celebrated milestones on streak break (Story 7.7)
          state.celebratedMilestones.clear();

          if (process.env.NODE_ENV === 'development') {
            console.log('[Gamification Store] Streak broken, cleared celebrated milestones');
          }
        }

        // Update store with new streak state from streak-calculator
        set({
          previousStreak: previousStreak, // Store previous value for milestone detection
          currentStreak: newStreakState.currentStreak,
          longestStreak: newStreakState.longestStreak,
          lastTrainingDate: newStreakState.lastTrainingDate,
        });

        // Check for milestone celebration (Story 7.7)
        // Import dynamically to avoid circular deps
        import('@/lib/gamification/celebration-orchestrator').then(({ checkStreakMilestone, celebrateStreakMilestone }) => {
          const milestone = checkStreakMilestone(newStreakState.currentStreak, previousStreak);

          if (milestone && !state.celebratedMilestones.has(milestone)) {
            // Celebrate milestone
            celebrateStreakMilestone(milestone);

            // Mark milestone as celebrated
            get().addCelebratedMilestone(milestone);

            if (process.env.NODE_ENV === 'development') {
              console.log(`[Gamification Store] Celebrated ${milestone}-day streak milestone`);
            }
          }
        });

        // Log update in dev mode
        if (process.env.NODE_ENV === 'development') {
          console.log('[Gamification Store] Streak updated:', newStreakState);
        }
      },

      addCelebratedMilestone: (milestone: number) => {
        const state = get();
        state.celebratedMilestones.add(milestone);

        if (process.env.NODE_ENV === 'development') {
          console.log(`[Gamification Store] Added celebrated milestone: ${milestone}`);
        }
      },

      clearCelebratedMilestones: () => {
        const state = get();
        state.celebratedMilestones.clear();

        if (process.env.NODE_ENV === 'development') {
          console.log('[Gamification Store] Cleared all celebrated milestones');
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
      // Serialize Date objects and Sets correctly
      partialize: (state) => ({
        xp: state.xp,
        level: state.level,
        lastCelebratedLevel: state.lastCelebratedLevel,
        currentStreak: state.currentStreak,
        previousStreak: state.previousStreak, // Story 7.7
        longestStreak: state.longestStreak,
        lastTrainingDate: state.lastTrainingDate ? state.lastTrainingDate.toISOString() : null,
        celebratedMilestones: Array.from(state.celebratedMilestones), // Convert Set to Array for serialization
      }),
      // Deserialize Date objects from ISO strings and Arrays to Sets
      onRehydrateStorage: () => (state) => {
        if (state) {
          // Deserialize Date
          if (state.lastTrainingDate && typeof state.lastTrainingDate === 'string') {
            state.lastTrainingDate = new Date(state.lastTrainingDate);
          }

          // Deserialize Set from Array (Story 7.7)
          if (Array.isArray((state as any).celebratedMilestones)) {
            state.celebratedMilestones = new Set((state as any).celebratedMilestones);
          } else {
            state.celebratedMilestones = new Set();
          }
        }
      },
    }
  )
);
