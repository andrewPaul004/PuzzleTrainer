/**
 * Integration Tests - Story 7.4: Achievement Definitions Integration
 *
 * Tests integration between achievement definitions and achievement-checker.
 * Validates that all achievement types are correctly recognized and evaluated.
 *
 * @see docs/sprint-artifacts/7-4-achievement-definitions.md
 * @see src/lib/constants/achievements.ts
 * @see src/lib/gamification/achievement-checker.ts
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { db } from '@/lib/db';
import { checkAchievements } from '@/lib/gamification/achievement-checker';
import {
  ACHIEVEMENT_DEFINITIONS,
  TRAINING_ACHIEVEMENTS,
  STREAK_ACHIEVEMENTS,
  SKILL_ACHIEVEMENTS,
  PERFORMANCE_ACHIEVEMENTS,
  LEVEL_ACHIEVEMENTS,
} from '@/lib/constants/achievements';

describe('Achievement Definitions Integration', () => {
  const testUserId = 'test-user-integration';

  beforeEach(async () => {
    // Clean database before each test
    await db.achievements.where('userId').equals(testUserId).delete();
    await db.sessions.where('userId').equals(testUserId).delete();
    // Note: skillProgress table doesn't exist yet in schema
  });

  afterEach(async () => {
    // Clean up after each test
    await db.achievements.where('userId').equals(testUserId).delete();
    await db.sessions.where('userId').equals(testUserId).delete();
    // Note: skillProgress table doesn't exist yet in schema
  });

  /**
   * AC-7.4.1: Training achievement integration with checker
   */
  describe('Training achievement integration', () => {
    it('should unlock First Steps on first session', async () => {
      // GIVEN: User completes their first session

      // WHEN: Checking achievements after session 1
      const unlockedIds = await checkAchievements(testUserId, 'session_complete', {
        sessionCount: 1,
        score: 85,
        responseTime: 1500,
        currentStreak: 1,
        currentLevel: 1,
      });

      // THEN: First Steps achievement is unlocked
      expect(unlockedIds).toContain('first-steps');

      // Verify achievement definition is correct
      const firstSteps = TRAINING_ACHIEVEMENTS.find((a) => a.id === 'first-steps');
      expect(firstSteps?.criteria.type).toBe('session_count');
      expect(firstSteps?.criteria.target).toBe(1);
    });

    it('should unlock Dedicated Trainer at 10 sessions', async () => {
      // GIVEN: User has completed 10 sessions

      // WHEN: Checking achievements
      const unlockedIds = await checkAchievements(testUserId, 'session_complete', {
        sessionCount: 10,
        score: 80,
        responseTime: 1500,
        currentStreak: 1,
        currentLevel: 2,
      });

      // THEN: Dedicated Trainer achievement is unlocked
      expect(unlockedIds).toContain('dedicated-trainer');
    });

    it('should unlock Training Veteran at 50 sessions', async () => {
      // GIVEN: User has completed 50 sessions

      // WHEN: Checking achievements
      const unlockedIds = await checkAchievements(testUserId, 'session_complete', {
        sessionCount: 50,
        score: 90,
        responseTime: 1200,
        currentStreak: 5,
        currentLevel: 10,
      });

      // THEN: Training Veteran achievement is unlocked
      expect(unlockedIds).toContain('training-veteran');
    });

    it('should unlock Training Master at 100 sessions', async () => {
      // GIVEN: User has completed 100 sessions

      // WHEN: Checking achievements
      const unlockedIds = await checkAchievements(testUserId, 'session_complete', {
        sessionCount: 100,
        score: 95,
        responseTime: 1000,
        currentStreak: 10,
        currentLevel: 20,
      });

      // THEN: Training Master achievement is unlocked
      expect(unlockedIds).toContain('training-master');
    });
  });

  /**
   * AC-7.4.2: Streak achievement integration with checker
   */
  describe('Streak achievement integration', () => {
    it('should unlock Week Warrior at 7-day streak', async () => {
      // GIVEN: User has a 7-day streak

      // WHEN: Checking achievements after streak update
      const unlockedIds = await checkAchievements(testUserId, 'streak_update', {
        sessionCount: 10,
        currentStreak: 7,
        currentLevel: 2,
      });

      // THEN: Week Warrior achievement is unlocked
      expect(unlockedIds).toContain('week-warrior');

      // Verify achievement definition is correct
      const weekWarrior = STREAK_ACHIEVEMENTS.find((a) => a.id === 'week-warrior');
      expect(weekWarrior?.criteria.type).toBe('streak');
      expect(weekWarrior?.criteria.target).toBe(7);
    });

    it('should unlock Monthly Dedication at 30-day streak', async () => {
      // GIVEN: User has a 30-day streak

      // WHEN: Checking achievements
      const unlockedIds = await checkAchievements(testUserId, 'streak_update', {
        sessionCount: 35,
        currentStreak: 30,
        currentLevel: 8,
      });

      // THEN: Monthly Dedication achievement is unlocked
      expect(unlockedIds).toContain('monthly-dedication');
    });

    it('should unlock Unstoppable at 100-day streak', async () => {
      // GIVEN: User has a 100-day streak

      // WHEN: Checking achievements
      const unlockedIds = await checkAchievements(testUserId, 'streak_update', {
        sessionCount: 120,
        currentStreak: 100,
        currentLevel: 25,
      });

      // THEN: Unstoppable achievement is unlocked
      expect(unlockedIds).toContain('unstoppable');
    });
  });

  /**
   * AC-7.4.3: Skill achievement integration with checker
   */
  describe('Skill achievement integration', () => {
    it('should recognize Pattern Pro achievement criteria', async () => {
      // GIVEN: Pattern Pro achievement definition

      // WHEN: Getting achievement
      const patternPro = SKILL_ACHIEVEMENTS.find((a) => a.id === 'pattern-pro');

      // THEN: Criteria is correctly structured for checker
      expect(patternPro?.criteria.type).toBe('skill_level');
      expect(patternPro?.criteria.target).toBe(25);
      expect(patternPro?.criteria.skillId).toBe('pattern-recognition');
    });

    it('should recognize Color Connoisseur achievement criteria', async () => {
      // GIVEN: Color Connoisseur achievement definition

      // WHEN: Getting achievement
      const colorConnoisseur = SKILL_ACHIEVEMENTS.find((a) => a.id === 'color-connoisseur');

      // THEN: Criteria is correctly structured for checker
      expect(colorConnoisseur?.criteria.type).toBe('skill_level');
      expect(colorConnoisseur?.criteria.target).toBe(25);
      expect(colorConnoisseur?.criteria.skillId).toBe('color-discrimination');
    });

    it('should recognize Rotation Ruler achievement criteria', async () => {
      // GIVEN: Rotation Ruler achievement definition

      // WHEN: Getting achievement
      const rotationRuler = SKILL_ACHIEVEMENTS.find((a) => a.id === 'rotation-ruler');

      // THEN: Criteria is correctly structured for checker
      expect(rotationRuler?.criteria.type).toBe('skill_level');
      expect(rotationRuler?.criteria.target).toBe(25);
      expect(rotationRuler?.criteria.skillId).toBe('mental-rotation');
    });

    it('should recognize Search Specialist achievement criteria', async () => {
      // GIVEN: Search Specialist achievement definition

      // WHEN: Getting achievement
      const searchSpecialist = SKILL_ACHIEVEMENTS.find((a) => a.id === 'search-specialist');

      // THEN: Criteria is correctly structured for checker
      expect(searchSpecialist?.criteria.type).toBe('skill_level');
      expect(searchSpecialist?.criteria.target).toBe(25);
      expect(searchSpecialist?.criteria.skillId).toBe('visual-search');
    });

    it('should recognize Well-Rounded achievement custom criteria', async () => {
      // GIVEN: Well-Rounded achievement definition

      // WHEN: Getting achievement
      const wellRounded = SKILL_ACHIEVEMENTS.find((a) => a.id === 'well-rounded');

      // THEN: Criteria is correctly structured for checker
      expect(wellRounded?.criteria.type).toBe('custom');
      expect(wellRounded?.criteria.condition).toContain('all_skills');
    });
  });

  /**
   * AC-7.4.4: Performance achievement integration with checker
   */
  describe('Performance achievement integration', () => {
    it('should unlock Perfect Session on 100% score', async () => {
      // GIVEN: User achieves 100% score

      // WHEN: Checking achievements after perfect session
      const unlockedIds = await checkAchievements(testUserId, 'session_complete', {
        sessionCount: 5,
        score: 100,
        responseTime: 1200,
        currentStreak: 3,
        currentLevel: 2,
      });

      // THEN: Perfect Session achievement is unlocked
      expect(unlockedIds).toContain('perfect-session');

      // Verify achievement definition is correct
      const perfectSession = PERFORMANCE_ACHIEVEMENTS.find((a) => a.id === 'perfect-session');
      expect(perfectSession?.criteria.type).toBe('perfect_score');
      expect(perfectSession?.criteria.target).toBe(100);
    });

    it('should recognize Speed Demon custom criteria', async () => {
      // GIVEN: Speed Demon achievement definition

      // WHEN: Getting achievement
      const speedDemon = PERFORMANCE_ACHIEVEMENTS.find((a) => a.id === 'speed-demon');

      // THEN: Criteria is correctly structured for checker
      expect(speedDemon?.criteria.type).toBe('custom');
      expect(speedDemon?.criteria.condition).toContain('response_time');
    });

    it('should recognize Consistency King custom criteria', async () => {
      // GIVEN: Consistency King achievement definition

      // WHEN: Getting achievement
      const consistencyKing = PERFORMANCE_ACHIEVEMENTS.find((a) => a.id === 'consistency-king');

      // THEN: Criteria is correctly structured for checker
      expect(consistencyKing?.criteria.type).toBe('custom');
      expect(consistencyKing?.criteria.condition).toContain('consecutive');
    });
  });

  /**
   * AC-7.4.5: Level achievement integration with checker
   */
  describe('Level achievement integration', () => {
    it('should unlock Rising Star at level 5', async () => {
      // GIVEN: User reaches level 5

      // WHEN: Checking achievements after level-up
      const unlockedIds = await checkAchievements(testUserId, 'level_up', {
        sessionCount: 15,
        currentLevel: 5,
        currentStreak: 2,
      });

      // THEN: Rising Star achievement is unlocked
      expect(unlockedIds).toContain('rising-star');

      // Verify achievement definition is correct
      const risingStar = LEVEL_ACHIEVEMENTS.find((a) => a.id === 'rising-star');
      expect(risingStar?.criteria.type).toBe('level');
      expect(risingStar?.criteria.target).toBe(5);
    });

    it('should unlock Intermediate at level 10', async () => {
      // GIVEN: User reaches level 10

      // WHEN: Checking achievements
      const unlockedIds = await checkAchievements(testUserId, 'level_up', {
        sessionCount: 30,
        currentLevel: 10,
        currentStreak: 5,
      });

      // THEN: Intermediate achievement is unlocked
      expect(unlockedIds).toContain('intermediate');
    });

    it('should unlock Advanced at level 25', async () => {
      // GIVEN: User reaches level 25

      // WHEN: Checking achievements
      const unlockedIds = await checkAchievements(testUserId, 'level_up', {
        sessionCount: 75,
        currentLevel: 25,
        currentStreak: 10,
      });

      // THEN: Advanced achievement is unlocked
      expect(unlockedIds).toContain('advanced');
    });

    it('should unlock Expert at level 50', async () => {
      // GIVEN: User reaches level 50

      // WHEN: Checking achievements
      const unlockedIds = await checkAchievements(testUserId, 'level_up', {
        sessionCount: 150,
        currentLevel: 50,
        currentStreak: 15,
      });

      // THEN: Expert achievement is unlocked
      expect(unlockedIds).toContain('expert');
    });

    it('should unlock Master at level 100', async () => {
      // GIVEN: User reaches level 100

      // WHEN: Checking achievements
      const unlockedIds = await checkAchievements(testUserId, 'level_up', {
        sessionCount: 300,
        currentLevel: 100,
        currentStreak: 30,
      });

      // THEN: Master achievement is unlocked
      expect(unlockedIds).toContain('master');
    });
  });

  /**
   * AC-7.4.8: Hidden achievements integration
   */
  describe('Hidden achievement integration', () => {
    it('should still check hidden achievements during evaluation', async () => {
      // GIVEN: Hidden achievements exist in catalog
      const hiddenAchievements = ACHIEVEMENT_DEFINITIONS.filter((a) => a.hidden === true);

      // WHEN: Hidden achievement criteria is met
      // (Checker should still evaluate them, just not display them until earned)

      // THEN: Hidden achievements should be in ACHIEVEMENT_DEFINITIONS
      expect(hiddenAchievements.length).toBeGreaterThan(0);

      // Hidden achievements should have complete criteria
      hiddenAchievements.forEach((achievement) => {
        expect(achievement.criteria).toBeDefined();
        expect(achievement.criteria.type).toBeTruthy();
      });
    });

    it('should be able to unlock hidden achievements', async () => {
      // GIVEN: A hidden achievement exists
      const hiddenAchievement = ACHIEVEMENT_DEFINITIONS.find((a) => a.hidden === true);

      // WHEN: User meets criteria for hidden achievement
      // (Test depends on which achievements are marked hidden)

      // THEN: Checker should still evaluate and unlock it
      expect(hiddenAchievement).toBeDefined();
      expect(hiddenAchievement?.criteria).toBeDefined();

      // Note: Actual unlocking test would require knowing which achievements are hidden
      // and simulating their criteria. This test validates structure.
    });
  });

  /**
   * Achievement checker loads all definitions correctly
   */
  describe('Achievement checker definition loading', () => {
    it('should load all 20+ achievement definitions', () => {
      // GIVEN: Achievement definitions module

      // WHEN: Importing ACHIEVEMENT_DEFINITIONS

      // THEN: All definitions are accessible to checker
      expect(ACHIEVEMENT_DEFINITIONS.length).toBeGreaterThanOrEqual(20);
    });

    it('should handle all criteria types correctly', async () => {
      // GIVEN: Achievements with different criteria types

      // WHEN: Checking criteria types in definitions
      const criteriaTypes = new Set(ACHIEVEMENT_DEFINITIONS.map((a) => a.criteria.type));

      // THEN: All expected types are present
      expect(criteriaTypes).toContain('session_count');
      expect(criteriaTypes).toContain('streak');
      expect(criteriaTypes).toContain('level');
      expect(criteriaTypes).toContain('skill_level');
      expect(criteriaTypes).toContain('perfect_score');
      expect(criteriaTypes).toContain('custom');
    });

    it('should not unlock achievements twice (idempotency)', async () => {
      // GIVEN: User has already earned an achievement
      await db.achievements.add({
        id: 'ach-1',
        userId: testUserId,
        achievementId: 'first-steps',
        earnedAt: new Date(),
        synced: false,
      });

      // WHEN: Checking achievements again with same criteria
      const unlockedIds = await checkAchievements(testUserId, 'session_complete', {
        sessionCount: 1,
        score: 85,
        responseTime: 1500,
        currentStreak: 1,
        currentLevel: 1,
      });

      // THEN: First Steps is NOT unlocked again
      expect(unlockedIds).not.toContain('first-steps');
    });

    it('should filter achievements by event type correctly', async () => {
      // GIVEN: Various achievement types

      // WHEN: Checking with streak_update event
      const streakUnlocked = await checkAchievements(testUserId, 'streak_update', {
        sessionCount: 10,
        currentStreak: 7,
        currentLevel: 2,
      });

      // THEN: Only streak-related achievements are checked
      const trainingIds = TRAINING_ACHIEVEMENTS.map((a) => a.id);

      streakUnlocked.forEach((unlockedId) => {
        // Should not unlock training achievements on streak_update event
        // (unless criteria overlap, but typically shouldn't)
        expect(trainingIds).not.toContain(unlockedId);
      });
    });
  });

  /**
   * Category arrays work correctly with checker
   */
  describe('Category arrays integration', () => {
    it('should check training achievements on session_complete', async () => {
      // GIVEN: Training achievements exist

      // WHEN: Session completes
      const unlockedIds = await checkAchievements(testUserId, 'session_complete', {
        sessionCount: 1,
        score: 85,
        responseTime: 1500,
        currentStreak: 1,
        currentLevel: 1,
      });

      // THEN: Training achievement can be unlocked
      const hasTrainingAchievement = unlockedIds.some((id) =>
        TRAINING_ACHIEVEMENTS.some((a) => a.id === id)
      );
      expect(hasTrainingAchievement).toBe(true);
    });

    it('should check streak achievements on streak_update', async () => {
      // GIVEN: Streak achievements exist

      // WHEN: Streak updates
      const unlockedIds = await checkAchievements(testUserId, 'streak_update', {
        sessionCount: 10,
        currentStreak: 7,
        currentLevel: 2,
      });

      // THEN: Streak achievement can be unlocked
      const hasStreakAchievement = unlockedIds.some((id) =>
        STREAK_ACHIEVEMENTS.some((a) => a.id === id)
      );
      expect(hasStreakAchievement).toBe(true);
    });

    it('should check level achievements on level_up', async () => {
      // GIVEN: Level achievements exist

      // WHEN: Level up occurs
      const unlockedIds = await checkAchievements(testUserId, 'level_up', {
        sessionCount: 15,
        currentLevel: 5,
        currentStreak: 2,
      });

      // THEN: Level achievement can be unlocked
      const hasLevelAchievement = unlockedIds.some((id) =>
        LEVEL_ACHIEVEMENTS.some((a) => a.id === id)
      );
      expect(hasLevelAchievement).toBe(true);
    });
  });
});
