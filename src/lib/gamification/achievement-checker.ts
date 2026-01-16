/**
 * Achievement Checker
 * Story 7.3: Achievement System Core
 * Evaluates achievement criteria and returns newly unlocked achievements
 */

import { db } from '@/lib/db';
import {
  ACHIEVEMENT_DEFINITIONS,
  type AchievementDefinition,
} from '@/lib/constants/achievements';
import type { AchievementCheckContext } from '@/types/gamification';

/**
 * Check which achievements should be unlocked based on current context
 *
 * Evaluates all achievement criteria and returns array of newly unlocked achievement IDs.
 * Implements idempotency - achievements already earned are skipped.
 *
 * @param userId - User ID to check achievements for
 * @param eventType - Type of event triggering the check
 * @param context - Context data with user stats (sessionCount, score, streak, etc.)
 * @returns Promise resolving to array of newly unlocked achievement IDs
 *
 * @example
 * ```ts
 * // Check after session complete
 * const unlockedIds = await checkAchievements('user-123', 'session_complete', {
 *   sessionCount: 1,
 *   score: 85,
 *   currentStreak: 1,
 * });
 * // Returns: ['first-steps'] if this was user's first session
 * ```
 *
 * @example
 * ```ts
 * // Check after level-up
 * const unlockedIds = await checkAchievements('user-123', 'level_up', {
 *   currentLevel: 5,
 * });
 * // Returns: ['rising-star'] if user just hit level 5
 * ```
 */
export async function checkAchievements(
  userId: string,
  eventType: 'session_complete' | 'streak_update' | 'level_up',
  context: AchievementCheckContext
): Promise<string[]> {
  try {
    // Get all achievements already earned by this user (idempotency check)
    const earnedAchievements = await db.achievements.where('userId').equals(userId).toArray();
    const earnedAchievementIds = new Set(earnedAchievements.map((a) => a.achievementId));

    // Filter achievements relevant to this event type
    const relevantAchievements = ACHIEVEMENT_DEFINITIONS.filter((def) => {
      // Skip if already earned
      if (earnedAchievementIds.has(def.id)) {
        return false;
      }

      // Filter by event type to reduce checks
      switch (eventType) {
        case 'session_complete':
          return (
            def.criteria.type === 'session_count' ||
            def.criteria.type === 'perfect_score' ||
            def.criteria.type === 'custom'
          );
        case 'streak_update':
          return def.criteria.type === 'streak';
        case 'level_up':
          return def.criteria.type === 'level';
        default:
          return true;
      }
    });

    // Evaluate criteria for each relevant achievement
    const newlyUnlockedIds: string[] = [];

    for (const def of relevantAchievements) {
      const shouldUnlock = await evaluateCriteria(def, context, userId);
      if (shouldUnlock) {
        newlyUnlockedIds.push(def.id);
      }
    }

    if (process.env.NODE_ENV === 'development' && newlyUnlockedIds.length > 0) {
      console.log('[Achievement Checker] Newly unlocked:', newlyUnlockedIds);
    }

    return newlyUnlockedIds;
  } catch (error) {
    console.error('[Achievement Checker] Error checking achievements:', error);
    return []; // Return empty array on error (non-blocking)
  }
}

/**
 * Evaluate whether achievement criteria is met
 *
 * @param def - Achievement definition
 * @param context - Context data with user stats
 * @param userId - User ID (for Dexie queries if needed)
 * @returns Promise resolving to true if criteria met
 */
async function evaluateCriteria(
  def: AchievementDefinition,
  context: AchievementCheckContext,
  userId: string
): Promise<boolean> {
  const { criteria } = def;

  switch (criteria.type) {
    case 'session_count':
      // Check if user has completed target number of sessions
      if (context.sessionCount !== undefined && criteria.target !== undefined) {
        return context.sessionCount >= criteria.target;
      }
      return false;

    case 'streak':
      // Check if user has reached streak target
      if (context.currentStreak !== undefined && criteria.target !== undefined) {
        return context.currentStreak >= criteria.target;
      }
      return false;

    case 'level':
      // Check if user has reached level target
      if (context.currentLevel !== undefined && criteria.target !== undefined) {
        return context.currentLevel >= criteria.target;
      }
      return false;

    case 'skill_level':
      // Check if user has reached target level for specific skill
      if (
        criteria.skillId &&
        criteria.target !== undefined &&
        context.skillLevels?.[criteria.skillId] !== undefined
      ) {
        return context.skillLevels[criteria.skillId] >= criteria.target;
      }
      return false;

    case 'perfect_score':
      // Check if session score is 100%
      if (context.score !== undefined && criteria.target !== undefined) {
        return context.score >= criteria.target;
      }
      return false;

    case 'custom':
      // Evaluate custom conditions
      return await evaluateCustomCondition(criteria.condition, context, userId);

    default:
      // Unknown criteria type
      console.warn(`[Achievement Checker] Unknown criteria type: ${criteria.type}`);
      return false;
  }
}

/**
 * Evaluate custom achievement conditions
 *
 * Handles complex criteria that don't fit standard patterns
 *
 * @param condition - Condition string identifier
 * @param context - Context data with user stats
 * @param userId - User ID (for Dexie queries if needed)
 * @returns Promise resolving to true if condition met
 */
async function evaluateCustomCondition(
  condition: string | undefined,
  context: AchievementCheckContext,
  userId: string
): Promise<boolean> {
  if (!condition) {
    return false;
  }

  switch (condition) {
    case 'all_skills_level_10':
      // Check if all 4 skills are at level 10+
      if (context.skillLevels) {
        const requiredSkills = [
          'pattern-recognition',
          'color-discrimination',
          'mental-rotation',
          'visual-search',
        ];
        return requiredSkills.every((skillId) => {
          const level = context.skillLevels?.[skillId] || 0;
          return level >= 10;
        });
      }
      return false;

    case 'response_time_under_1000ms':
      // Check if average response time < 1000ms
      if (context.responseTime !== undefined) {
        return context.responseTime < 1000;
      }
      return false;

    case '5_consecutive_sessions_80_percent':
      // Check if last 5 sessions all have 80%+ score
      try {
        const recentSessions = await db.sessions
          .where('userId')
          .equals(userId)
          .reverse()
          .limit(5)
          .toArray();

        if (recentSessions.length < 5) {
          return false; // Need at least 5 sessions
        }

        return recentSessions.every((session) => session.score >= 80);
      } catch (error) {
        console.error('[Achievement Checker] Error checking consecutive sessions:', error);
        return false;
      }

    default:
      console.warn(`[Achievement Checker] Unknown custom condition: ${condition}`);
      return false;
  }
}
