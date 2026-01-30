/**
 * Unit Tests - Achievement Progress Utility
 *
 * Tests for calculating achievement progress based on different criteria types:
 * session_count, streak, skill_level, level, perfect_score, custom.
 *
 * Test Priorities:
 * - [P1] High: Core progress calculations
 * - [P2] Medium: Edge cases and non-trackable types
 *
 * @see src/lib/gamification/achievement-progress.ts
 * @see docs/sprint-artifacts/7-5-achievements-gallery.md
 */

import { describe, it, expect } from 'vitest';
import { getAchievementProgress } from '@/lib/gamification/achievement-progress';

describe('Achievement Progress Utility', () => {
  /**
   * session_count progress calculation
   */
  describe('[Progress Type] session_count', () => {
    it('[P1] should calculate progress for session_count (7/10 = 70%)', () => {
      // GIVEN: User has 7 sessions, achievement requires 10
      const achievement = {
        id: 'dedicated-trainer',
        criteria: {
          type: 'session_count' as const,
          target: 10,
        },
      };
      const userStats = {
        sessionCount: 7,
      };

      // WHEN: Calculating progress
      const progress = getAchievementProgress(achievement, userStats);

      // THEN: Progress is 70%
      expect(progress).toEqual({
        current: 7,
        target: 10,
        percent: 70,
        trackable: true,
        formatted: '7/10 sessions',
      });

    });

    it('[P1] should handle 0 sessions (0/10 = 0%)', () => {
      // GIVEN: User has 0 sessions
      const achievement = {
        id: 'first-steps',
        criteria: {
          type: 'session_count' as const,
          target: 10,
        },
      };
      const userStats = {
        sessionCount: 0,
      };

      // WHEN: Calculating progress
      const progress = getAchievementProgress(achievement, userStats);

      // THEN: Progress is 0%
      expect(progress.percent).toBe(0);
      expect(progress.current).toBe(0);

    });

    it('[P1] should handle exactly at target (10/10 = 100%)', () => {
      // GIVEN: User has exactly 10 sessions
      const achievement = {
        id: 'dedicated-trainer',
        criteria: {
          type: 'session_count' as const,
          target: 10,
        },
      };
      const userStats = {
        sessionCount: 10,
      };

      // WHEN: Calculating progress
      const progress = getAchievementProgress(achievement, userStats);

      // THEN: Progress is 100% (achievement should unlock)
      expect(progress.percent).toBe(100);
      expect(progress.current).toBe(10);

    });

    it('[P2] should cap progress at 100% if exceeded', () => {
      // GIVEN: User has 15 sessions, target is 10
      const achievement = {
        id: 'dedicated-trainer',
        criteria: {
          type: 'session_count' as const,
          target: 10,
        },
      };
      const userStats = {
        sessionCount: 15,
      };

      // WHEN: Calculating progress
      const progress = getAchievementProgress(achievement, userStats);

      // THEN: Progress is capped at 100%
      expect(progress.percent).toBe(100);
      expect(progress.current).toBe(15); // Show actual count
      expect(progress.target).toBe(10);

    });
  });

  /**
   * streak progress calculation
   */
  describe('[Progress Type] streak', () => {
    it('[P1] should calculate progress for streak (15/30 = 50%)', () => {
      // GIVEN: User has 15-day streak, achievement requires 30
      const achievement = {
        id: 'monthly-dedication',
        criteria: {
          type: 'streak' as const,
          target: 30,
        },
      };
      const userStats = {
        currentStreak: 15,
      };

      // WHEN: Calculating progress
      const progress = getAchievementProgress(achievement, userStats);

      // THEN: Progress is 50%
      expect(progress).toEqual({
        current: 15,
        target: 30,
        percent: 50,
        trackable: true,
        formatted: '15/30 days',
      });

    });

    it('[P1] should handle 0 day streak (0/7 = 0%)', () => {
      // GIVEN: User has no streak
      const achievement = {
        id: 'week-warrior',
        criteria: {
          type: 'streak' as const,
          target: 7,
        },
      };
      const userStats = {
        currentStreak: 0,
      };

      // WHEN: Calculating progress
      const progress = getAchievementProgress(achievement, userStats);

      // THEN: Progress is 0%
      expect(progress.percent).toBe(0);

    });

    it('[P1] should handle 100-day streak (100/100 = 100%)', () => {
      // GIVEN: User has 100-day streak (legendary achievement)
      const achievement = {
        id: 'unstoppable',
        criteria: {
          type: 'streak' as const,
          target: 100,
        },
      };
      const userStats = {
        currentStreak: 100,
      };

      // WHEN: Calculating progress
      const progress = getAchievementProgress(achievement, userStats);

      // THEN: Progress is 100%
      expect(progress.percent).toBe(100);

    });
  });

  /**
   * skill_level progress calculation
   */
  describe('[Progress Type] skill_level', () => {
    it('[P1] should calculate progress for skill_level (20/25 = 80%)', () => {
      // GIVEN: User's pattern recognition skill is level 20, target is 25
      const achievement = {
        id: 'pattern-pro',
        criteria: {
          type: 'skill_level' as const,
          target: 25,
          skillId: 'pattern-recognition',
        },
      };
      const userStats = {
        skillLevels: {
          'pattern-recognition': 20,
        },
      };

      // WHEN: Calculating progress
      const progress = getAchievementProgress(achievement, userStats);

      // THEN: Progress is 80%
      expect(progress).toEqual({
        current: 20,
        target: 25,
        percent: 80,
        trackable: true,
        formatted: 'Level 20/25',
      });

    });

    it('[P1] should handle skill at level 0 (0/25 = 0%)', () => {
      // GIVEN: User has not trained skill yet
      const achievement = {
        id: 'color-connoisseur',
        criteria: {
          type: 'skill_level' as const,
          target: 25,
          skillId: 'color-discrimination',
        },
      };
      const userStats = {
        skillLevels: {
          'color-discrimination': 0,
        },
      };

      // WHEN: Calculating progress
      const progress = getAchievementProgress(achievement, userStats);

      // THEN: Progress is 0%
      expect(progress.percent).toBe(0);

    });

    it('[P2] should handle missing skill data gracefully', () => {
      // GIVEN: User stats don't include the required skill
      const achievement = {
        id: 'rotation-ruler',
        criteria: {
          type: 'skill_level' as const,
          target: 25,
          skillId: 'mental-rotation',
        },
      };
      const userStats = {
        skillLevels: {}, // No mental-rotation data
      };

      // WHEN: Calculating progress
      const progress = getAchievementProgress(achievement, userStats);

      // THEN: Defaults to 0% progress
      expect(progress.current).toBe(0);
      expect(progress.percent).toBe(0);

    });
  });

  /**
   * level progress calculation
   */
  describe('[Progress Type] level', () => {
    it('[P1] should calculate progress for level (40/50 = 80%)', () => {
      // GIVEN: User is level 40, achievement requires level 50
      const achievement = {
        id: 'expert',
        criteria: {
          type: 'level' as const,
          target: 50,
        },
      };
      const userStats = {
        currentLevel: 40,
      };

      // WHEN: Calculating progress
      const progress = getAchievementProgress(achievement, userStats);

      // THEN: Progress is 80%
      expect(progress).toEqual({
        current: 40,
        target: 50,
        percent: 80,
        trackable: true,
        formatted: 'Level 40/50',
      });

    });

    it('[P1] should handle level 1 (1/5 = 20%)', () => {
      // GIVEN: User is level 1, achievement requires level 5
      const achievement = {
        id: 'rising-star',
        criteria: {
          type: 'level' as const,
          target: 5,
        },
      };
      const userStats = {
        currentLevel: 1,
      };

      // WHEN: Calculating progress
      const progress = getAchievementProgress(achievement, userStats);

      // THEN: Progress is 20%
      expect(progress.percent).toBe(20);

    });

    it('[P1] should handle level 100 (100/100 = 100%)', () => {
      // GIVEN: User is level 100 (master)
      const achievement = {
        id: 'master',
        criteria: {
          type: 'level' as const,
          target: 100,
        },
      };
      const userStats = {
        currentLevel: 100,
      };

      // WHEN: Calculating progress
      const progress = getAchievementProgress(achievement, userStats);

      // THEN: Progress is 100%
      expect(progress.percent).toBe(100);

    });
  });

  /**
   * perfect_score (non-trackable)
   */
  describe('[Progress Type] perfect_score (non-trackable)', () => {
    it('[P1] should return non-trackable for perfect_score achievements', () => {
      // GIVEN: Perfect score achievement (binary: either earned or not)
      const achievement = {
        id: 'perfect-session',
        criteria: {
          type: 'perfect_score' as const,
          target: 100,
        },
      };
      const userStats = {
        sessionCount: 10,
      };

      // WHEN: Calculating progress
      const progress = getAchievementProgress(achievement, userStats);

      // THEN: Returns trackable: false
      expect(progress).toEqual({
        current: 0,
        target: 1,
        percent: 0,
        trackable: false,
        formatted: 'Not yet achieved',
      });

    });
  });

  /**
   * custom (non-trackable or special handling)
   */
  describe('[Progress Type] custom', () => {
    it('[P1] should return non-trackable for custom achievements', () => {
      // GIVEN: Custom achievement (e.g., "Speed Demon")
      const achievement = {
        id: 'speed-demon',
        criteria: {
          type: 'custom' as const,
          condition: 'response_time_under_1000ms',
        },
      };
      const userStats = {
        averageResponseTime: 1500,
      };

      // WHEN: Calculating progress
      const progress = getAchievementProgress(achievement, userStats);

      // THEN: Returns trackable: false
      expect(progress.trackable).toBe(false);
      expect(progress.percent).toBe(0);

    });

    it('[P2] should handle "all_skills_level_10" custom condition', () => {
      // GIVEN: Custom achievement requiring all skills at level 10
      const achievement = {
        id: 'well-rounded',
        criteria: {
          type: 'custom' as const,
          condition: 'all_skills_level_10',
        },
      };
      const userStats = {
        skillLevels: {
          'pattern-recognition': 10,
          'color-discrimination': 8, // Not yet 10
          'mental-rotation': 10,
          'visual-search': 10,
        },
      };

      // WHEN: Calculating progress
      const progress = getAchievementProgress(achievement, userStats);

      // THEN: Custom logic checks all skills (3/4 = 75%)
      expect(progress.current).toBe(3);
      expect(progress.target).toBe(4);
      expect(progress.percent).toBe(75);
      expect(progress.trackable).toBe(true);

    });
  });

  /**
   * Edge cases
   */
  describe('[Edge Cases] Boundary Conditions', () => {
    it('[P2] should handle division by zero (target = 0)', () => {
      // GIVEN: Invalid achievement with target = 0
      const achievement = {
        id: 'invalid',
        criteria: {
          type: 'session_count' as const,
          target: 0,
        },
      };
      const userStats = {
        sessionCount: 5,
      };

      // WHEN: Calculating progress
      const progress = getAchievementProgress(achievement, userStats);

      // THEN: Safely returns 0% or handles error
      expect(progress.percent).toBe(0);

    });

    it('[P2] should handle negative current value', () => {
      // GIVEN: Invalid state with negative current
      const achievement = {
        id: 'test',
        criteria: {
          type: 'session_count' as const,
          target: 10,
        },
      };
      const userStats = {
        sessionCount: -5,
      };

      // WHEN: Calculating progress
      const progress = getAchievementProgress(achievement, userStats);

      // THEN: Clamps to 0%
      expect(progress.current).toBe(0);
      expect(progress.percent).toBe(0);

    });

    it('[P2] should handle missing userStats gracefully', () => {
      // GIVEN: No user stats provided
      const achievement = {
        id: 'test',
        criteria: {
          type: 'session_count' as const,
          target: 10,
        },
      };
      const userStats = undefined;

      // WHEN: Calculating progress
      const progress = getAchievementProgress(achievement, userStats);

      // THEN: Returns 0% progress
      expect(progress.current).toBe(0);
      expect(progress.percent).toBe(0);

    });

    it('[P2] should handle percentage precision (17/30 = 56.67%)', () => {
      // GIVEN: Progress that results in decimal percentage
      const achievement = {
        id: 'test',
        criteria: {
          type: 'session_count' as const,
          target: 30,
        },
      };
      const userStats = {
        sessionCount: 17,
      };

      // WHEN: Calculating progress
      const progress = getAchievementProgress(achievement, userStats);

      // THEN: Percent is rounded to 1 decimal place
      expect(progress.percent).toBe(56.7);

    });
  });

  /**
   * Formatted output
   */
  describe('[Formatting] Progress Display Text', () => {
    it('[P2] should format session_count as "X/Y sessions"', () => {
      // GIVEN: Session progress
      const achievement = {
        id: 'test',
        criteria: {
          type: 'session_count' as const,
          target: 10,
        },
      };
      const userStats = {
        sessionCount: 7,
      };

      // WHEN: Calculating progress
      const progress = getAchievementProgress(achievement, userStats);

      // THEN: Formatted as "7/10 sessions"
      expect(progress.formatted).toBe('7/10 sessions');

    });

    it('[P2] should format streak as "X/Y days"', () => {
      // GIVEN: Streak progress
      const achievement = {
        id: 'test',
        criteria: {
          type: 'streak' as const,
          target: 30,
        },
      };
      const userStats = {
        currentStreak: 15,
      };

      // WHEN: Calculating progress
      const progress = getAchievementProgress(achievement, userStats);

      // THEN: Formatted as "15/30 days"
      expect(progress.formatted).toBe('15/30 days');

    });

    it('[P2] should format skill_level as "Level X/Y"', () => {
      // GIVEN: Skill level progress
      const achievement = {
        id: 'test',
        criteria: {
          type: 'skill_level' as const,
          target: 25,
          skillId: 'pattern-recognition',
        },
      };
      const userStats = {
        skillLevels: {
          'pattern-recognition': 20,
        },
      };

      // WHEN: Calculating progress
      const progress = getAchievementProgress(achievement, userStats);

      // THEN: Formatted as "Level 20/25"
      expect(progress.formatted).toBe('Level 20/25');

    });

    it('[P2] should format level as "Level X/Y"', () => {
      // GIVEN: User level progress
      const achievement = {
        id: 'test',
        criteria: {
          type: 'level' as const,
          target: 50,
        },
      };
      const userStats = {
        currentLevel: 40,
      };

      // WHEN: Calculating progress
      const progress = getAchievementProgress(achievement, userStats);

      // THEN: Formatted as "Level 40/50"
      expect(progress.formatted).toBe('Level 40/50');

    });
  });
});
