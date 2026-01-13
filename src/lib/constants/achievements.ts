/**
 * Achievements Constants
 * Story 6.5: Streak Tracking System
 * Defines achievement definitions including streak milestones
 */

import { db } from '@/lib/db';
import { generateId } from '@/lib/utils/id';
import { toast } from 'sonner';

/**
 * Achievement Interface
 * Defines structure of achievement definition
 */
export interface Achievement {
  id: string;
  name: string;
  description: string;
  category: 'streak' | 'score' | 'completion' | 'skill';
  criteria: Record<string, unknown>;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  icon: string;
}

/**
 * Streak Achievement Definitions
 * Milestone achievements for consecutive training days
 */
export const STREAK_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'week-warrior',
    name: 'Week Warrior',
    description: 'Maintain a 7-day training streak',
    category: 'streak',
    criteria: { streakDays: 7 },
    rarity: 'common',
    icon: '🔥',
  },
  {
    id: 'monthly-dedication',
    name: 'Monthly Dedication',
    description: 'Maintain a 30-day training streak',
    category: 'streak',
    criteria: { streakDays: 30 },
    rarity: 'rare',
    icon: '🔥🔥',
  },
  {
    id: 'unstoppable',
    name: 'Unstoppable',
    description: 'Maintain a 100-day training streak',
    category: 'streak',
    criteria: { streakDays: 100 },
    rarity: 'epic',
    icon: '🔥🔥🔥',
  },
  {
    id: 'year-of-excellence',
    name: 'Year of Excellence',
    description: 'Maintain a 365-day training streak',
    category: 'streak',
    criteria: { streakDays: 365 },
    rarity: 'legendary',
    icon: '👑🔥',
  },
];

/**
 * All Achievements
 * Combined list of all achievement definitions
 */
export const ACHIEVEMENTS: Achievement[] = [
  ...STREAK_ACHIEVEMENTS,
  // Additional achievements will be added in future stories
];

/**
 * Check and unlock streak achievement if milestone reached
 * Idempotent - won't unlock same achievement twice
 *
 * @param userId - User ID
 * @param currentStreak - Current streak days
 * @returns Unlocked achievement or null if already unlocked or no milestone
 *
 * @example
 * ```ts
 * const achievement = await checkAndUnlockStreakAchievement('user-123', 7);
 * if (achievement) {
 *   console.log('Unlocked:', achievement.name);
 * }
 * ```
 */
export async function checkAndUnlockStreakAchievement(
  userId: string,
  currentStreak: number
): Promise<Achievement | null> {
  // Find achievement for this streak threshold
  const achievement = STREAK_ACHIEVEMENTS.find(
    (a) => (a.criteria as { streakDays: number }).streakDays === currentStreak
  );

  if (!achievement) {
    // No achievement for this streak level
    return null;
  }

  try {
    // Check if already unlocked (idempotent)
    const existing = await db.achievements
      .where('userId')
      .equals(userId)
      .and((a) => a.achievementId === achievement.id)
      .first();

    if (existing) {
      // Already unlocked, return null
      if (process.env.NODE_ENV === 'development') {
        console.log('[Achievements] Already unlocked:', achievement.name);
      }
      return null;
    }

    // Unlock achievement - save to Dexie
    await db.achievements.add({
      id: generateId(),
      userId,
      achievementId: achievement.id,
      earnedAt: new Date(),
      synced: false,
    });

    // Show achievement toast notification
    toast.success(`Achievement Unlocked: ${achievement.name}`, {
      description: achievement.description,
      icon: achievement.icon,
      duration: 5000,
    });

    // TODO: Trigger confetti animation (future enhancement)
    // confetti();

    if (process.env.NODE_ENV === 'development') {
      console.log('[Achievements] Unlocked:', achievement);
    }

    return achievement;
  } catch (error) {
    console.error('Failed to unlock achievement:', error);
    return null;
  }
}

/**
 * Get user's unlocked achievements
 * @param userId - User ID
 * @returns Array of unlocked achievement IDs
 */
export async function getUserAchievements(userId: string): Promise<string[]> {
  try {
    const achievements = await db.achievements.where('userId').equals(userId).toArray();
    return achievements.map((a) => a.achievementId);
  } catch (error) {
    console.error('Failed to get user achievements:', error);
    return [];
  }
}

/**
 * Check if user has unlocked specific achievement
 * @param userId - User ID
 * @param achievementId - Achievement ID to check
 * @returns True if unlocked
 */
export async function hasAchievement(userId: string, achievementId: string): Promise<boolean> {
  try {
    const achievement = await db.achievements
      .where('userId')
      .equals(userId)
      .and((a) => a.achievementId === achievementId)
      .first();

    return !!achievement;
  } catch (error) {
    console.error('Failed to check achievement:', error);
    return false;
  }
}
