/**
 * Streak Milestone Utilities
 * Story 7.7: Streak Celebrations
 *
 * Provides utility functions for determining streak milestone levels
 * and flame icon intensity based on streak days.
 *
 * @module streak-milestone
 */

/**
 * Milestone thresholds for streak levels
 */
export const MILESTONE_THRESHOLDS = {
  LEVEL_0: 0,   // 0-6 days: No streak or below first milestone
  LEVEL_1: 7,   // 7-13 days: Week Warrior milestone
  LEVEL_2: 14,  // 14-29 days: Two Weeks milestone
  LEVEL_3: 30,  // 30-59 days: Monthly Dedication milestone
  LEVEL_4: 60,  // 60-99 days: Two Months milestone
  LEVEL_5: 100, // 100+ days: Legendary milestone
} as const;

/**
 * Milestone days array for easy iteration
 */
export const MILESTONES = [7, 14, 30, 60, 100] as const;

/**
 * Calculate the milestone level based on streak days
 *
 * Returns a level from 0-5 that determines the visual intensity
 * of the flame icon and celebration effects.
 *
 * Levels:
 * - 0 (0-6 days): Gray flame, no glow
 * - 1 (7-13 days): Yellow glow
 * - 2 (14-29 days): Orange glow, larger size
 * - 3 (30-59 days): Double flame, orange-red glow
 * - 4 (60-99 days): Triple flame, red glow
 * - 5 (100+ days): Epic flame with rainbow gradient glow
 *
 * @param streakDays - Number of consecutive training days
 * @returns Milestone level (0-5)
 *
 * @example
 * ```typescript
 * getStreakMilestoneLevel(0);   // 0 (no streak)
 * getStreakMilestoneLevel(7);   // 1 (Week Warrior)
 * getStreakMilestoneLevel(30);  // 3 (Monthly Dedication)
 * getStreakMilestoneLevel(100); // 5 (Legendary)
 * ```
 */
export function getStreakMilestoneLevel(streakDays: number): 0 | 1 | 2 | 3 | 4 | 5 {
  // Handle negative days (treat as 0)
  if (streakDays < 0) {
    return 0;
  }

  // Determine level based on thresholds
  if (streakDays >= MILESTONE_THRESHOLDS.LEVEL_5) return 5;
  if (streakDays >= MILESTONE_THRESHOLDS.LEVEL_4) return 4;
  if (streakDays >= MILESTONE_THRESHOLDS.LEVEL_3) return 3;
  if (streakDays >= MILESTONE_THRESHOLDS.LEVEL_2) return 2;
  if (streakDays >= MILESTONE_THRESHOLDS.LEVEL_1) return 1;
  return 0;
}

/**
 * Get the flame icon configuration for a given streak level
 *
 * Returns the emoji, glow color, and box-shadow CSS for the flame icon.
 *
 * @param level - Milestone level (0-5)
 * @returns Flame configuration object
 *
 * @example
 * ```typescript
 * const config = getFlameConfig(3);
 * // { emoji: '🔥🔥', glowColor: '#f97316', boxShadow: '0 0 16px rgba(249, 115, 22, 0.8)', scale: 1.3 }
 * ```
 */
export function getFlameConfig(level: 0 | 1 | 2 | 3 | 4 | 5): {
  emoji: string;
  glowColor: string;
  boxShadow: string;
  scale: number;
} {
  switch (level) {
    case 0:
      return {
        emoji: '🔥',
        glowColor: 'transparent',
        boxShadow: 'none',
        scale: 1.0,
      };
    case 1:
      return {
        emoji: '🔥',
        glowColor: '#facc15', // yellow-500
        boxShadow: '0 0 8px rgba(250, 204, 21, 0.6)',
        scale: 1.0,
      };
    case 2:
      return {
        emoji: '🔥',
        glowColor: '#fb923c', // orange-400
        boxShadow: '0 0 12px rgba(251, 146, 60, 0.7)',
        scale: 1.2,
      };
    case 3:
      return {
        emoji: '🔥🔥',
        glowColor: '#f97316', // orange-600
        boxShadow: '0 0 16px rgba(249, 115, 22, 0.8)',
        scale: 1.3,
      };
    case 4:
      return {
        emoji: '🔥🔥🔥',
        glowColor: '#ef4444', // red-500
        boxShadow: '0 0 20px rgba(239, 68, 68, 0.9)',
        scale: 1.4,
      };
    case 5:
      return {
        emoji: '🔥🔥🔥',
        glowColor: '#9333ea', // purple-600 (rainbow gradient base)
        boxShadow: '0 0 24px rgba(147, 51, 234, 1)',
        scale: 1.5,
      };
  }
}

/**
 * Get the next milestone days after current streak
 *
 * @param currentStreak - Current streak days
 * @returns Next milestone days or null if at max milestone
 *
 * @example
 * ```typescript
 * getNextMilestone(5);  // 7 (next milestone is Week Warrior)
 * getNextMilestone(20); // 30 (next milestone is Monthly Dedication)
 * getNextMilestone(150); // null (already at max milestone)
 * ```
 */
export function getNextMilestone(currentStreak: number): number | null {
  for (const milestone of MILESTONES) {
    if (currentStreak < milestone) {
      return milestone;
    }
  }
  return null; // Already at or past max milestone
}
