/**
 * Achievement Unlocker
 * Story 7.3: Achievement System Core
 * Handles unlocking achievements and triggering celebrations
 */

import { db } from '@/lib/db';
import { generateId } from '@/lib/utils/id';
import { celebrateAchievement } from '@/lib/gamification/celebration-orchestrator';
import { getAchievementDefinition } from '@/lib/constants/achievements';

/**
 * Unlock an achievement for the current user
 *
 * Creates Achievement record in Dexie, adds to sync queue, and triggers celebration.
 * This function should only be called after achievement criteria have been verified
 * by checkAchievements().
 *
 * @param userId - User ID
 * @param achievementId - Achievement ID to unlock
 * @returns Promise resolving when unlock complete
 *
 * @example
 * ```ts
 * // After checking achievements
 * const unlockedIds = await checkAchievements(userId, 'session_complete', context);
 * for (const id of unlockedIds) {
 *   await unlockAchievement(userId, id);
 * }
 * ```
 *
 * @throws Error if achievement definition not found or Dexie operation fails
 */
export async function unlockAchievement(userId: string, achievementId: string): Promise<void> {
  try {
    // Get achievement definition to validate it exists
    const def = getAchievementDefinition(achievementId);
    if (!def) {
      throw new Error(`Achievement definition not found: ${achievementId}`);
    }

    // Create Achievement record
    const achievement = {
      id: generateId(),
      userId,
      achievementId,
      earnedAt: new Date(),
      synced: false,
    };

    // Save to Dexie achievements table
    await db.achievements.add(achievement);

    // Add to sync queue for cloud sync
    await db.syncQueue.add({
      id: generateId(),
      operation: 'create',
      table: 'achievements',
      recordId: achievement.id,
      payload: achievement,
      createdAt: new Date().toISOString(),
      synced: false,
    });

    // Trigger celebration (toast + confetti)
    celebrateAchievement(achievementId);

    if (process.env.NODE_ENV === 'development') {
      console.log('[Achievement Unlocker] Unlocked:', {
        achievementId,
        userId,
        name: def.name,
      });
    }
  } catch (error) {
    console.error('[Achievement Unlocker] Error unlocking achievement:', error);
    throw error; // Re-throw to allow caller to handle
  }
}

/**
 * Unlock multiple achievements at once
 *
 * Convenience function to unlock an array of achievement IDs.
 * Continues even if individual unlocks fail (logs errors but doesn't throw).
 *
 * @param userId - User ID
 * @param achievementIds - Array of achievement IDs to unlock
 * @returns Promise resolving to array of successfully unlocked IDs
 *
 * @example
 * ```ts
 * const unlockedIds = await checkAchievements(userId, 'session_complete', context);
 * const successful = await unlockAchievements(userId, unlockedIds);
 * console.log(`Unlocked ${successful.length} achievements`);
 * ```
 */
export async function unlockAchievements(
  userId: string,
  achievementIds: string[]
): Promise<string[]> {
  const successful: string[] = [];

  for (const id of achievementIds) {
    try {
      await unlockAchievement(userId, id);
      successful.push(id);
    } catch (error) {
      console.error(`[Achievement Unlocker] Failed to unlock ${id}:`, error);
      // Continue with next achievement
    }
  }

  return successful;
}
