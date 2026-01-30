/**
 * Achievement Progress Utility
 * Story 7.5: Achievements Gallery
 *
 * Calculates progress toward achievement completion based on different criteria types:
 * - session_count: Based on total training sessions
 * - streak: Based on current streak days
 * - skill_level: Based on specific skill level
 * - level: Based on user level
 * - perfect_score: Non-trackable (binary)
 * - custom: Special handling or non-trackable
 *
 * @see AC-7.5.8: Progress tracking for in-progress achievements
 * @see docs/sprint-artifacts/7-5-achievements-gallery.md:386-416
 */

import type { AchievementDefinition } from '@/types/gamification';

/**
 * User statistics for progress calculation
 */
export interface UserStats {
  sessionCount?: number;
  currentStreak?: number;
  skillLevels?: Record<string, number>;
  currentLevel?: number;
  averageResponseTime?: number;
}

/**
 * Achievement progress result
 */
export interface AchievementProgress {
  current: number;
  target: number;
  percent: number;
  trackable: boolean;
  formatted: string;
}

/**
 * Calculate achievement progress based on criteria type
 *
 * @param achievement - Achievement definition with criteria
 * @param userStats - Current user statistics
 * @returns Progress information with current/target/percent
 *
 * @example
 * ```typescript
 * const achievement = {
 *   id: 'dedicated-trainer',
 *   criteria: { type: 'session_count', target: 10 }
 * };
 * const userStats = { sessionCount: 7 };
 * const progress = getAchievementProgress(achievement, userStats);
 * // Returns: { current: 7, target: 10, percent: 70, trackable: true, formatted: '7/10 sessions' }
 * ```
 */
export function getAchievementProgress(
  achievement: Pick<AchievementDefinition, 'id' | 'criteria'>,
  userStats?: UserStats
): AchievementProgress {
  // Handle missing userStats
  if (!userStats) {
    return {
      current: 0,
      target: 1,
      percent: 0,
      trackable: false,
      formatted: 'Not yet achieved',
    };
  }

  const { criteria } = achievement;

  // Handle different criteria types
  switch (criteria.type) {
    case 'session_count': {
      const current = Math.max(0, userStats.sessionCount ?? 0);
      const target = criteria.target ?? 1;
      // Handle invalid target (0 or negative)
      if (target <= 0) {
        return {
          current,
          target: 1,
          percent: 0,
          trackable: true,
          formatted: `${current}/1 sessions`,
        };
      }
      const percent = calculatePercent(current, target);
      return {
        current,
        target,
        percent,
        trackable: true,
        formatted: `${current}/${target} sessions`,
      };
    }

    case 'streak': {
      const current = Math.max(0, userStats.currentStreak ?? 0);
      const target = criteria.target || 1;
      const percent = calculatePercent(current, target);
      return {
        current,
        target,
        percent,
        trackable: true,
        formatted: `${current}/${target} days`,
      };
    }

    case 'skill_level': {
      const skillId = criteria.skillId || '';
      const current = Math.max(0, userStats.skillLevels?.[skillId] ?? 0);
      const target = criteria.target || 25;
      const percent = calculatePercent(current, target);
      return {
        current,
        target,
        percent,
        trackable: true,
        formatted: `Level ${current}/${target}`,
      };
    }

    case 'level': {
      const current = Math.max(0, userStats.currentLevel ?? 0);
      const target = criteria.target || 1;
      const percent = calculatePercent(current, target);
      return {
        current,
        target,
        percent,
        trackable: true,
        formatted: `Level ${current}/${target}`,
      };
    }

    case 'perfect_score': {
      return {
        current: 0,
        target: 1,
        percent: 0,
        trackable: false,
        formatted: 'Not yet achieved',
      };
    }

    case 'custom': {
      // Special handling for "all_skills_level_10" condition
      if (
        'condition' in criteria &&
        criteria.condition === 'all_skills_level_10'
      ) {
        const skillLevels = userStats.skillLevels || {};
        const skillsAtLevel10 = Object.values(skillLevels).filter(
          (level) => level >= 10
        ).length;
        const totalSkills = Object.keys(skillLevels).length || 1;
        const percent = calculatePercent(skillsAtLevel10, totalSkills);
        return {
          current: skillsAtLevel10,
          target: totalSkills,
          percent,
          trackable: true,
          formatted: `${skillsAtLevel10}/${totalSkills} skills at level 10`,
        };
      }

      // Default: non-trackable
      return {
        current: 0,
        target: 1,
        percent: 0,
        trackable: false,
        formatted: 'Not yet achieved',
      };
    }

    default: {
      return {
        current: 0,
        target: 1,
        percent: 0,
        trackable: false,
        formatted: 'Unknown criteria type',
      };
    }
  }
}

/**
 * Calculate percentage progress, capped at 100%
 *
 * @param current - Current value
 * @param target - Target value
 * @returns Percentage (0-100), rounded to 1 decimal place
 */
function calculatePercent(current: number, target: number): number {
  if (target <= 0) {
    return 0;
  }

  const percent = (current / target) * 100;
  const capped = Math.min(percent, 100);
  return Math.round(capped * 10) / 10; // Round to 1 decimal place
}
