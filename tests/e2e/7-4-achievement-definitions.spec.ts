/**
 * E2E Tests - Story 7.4: Achievement Definitions
 *
 * Test Automation Coverage for comprehensive achievement catalog (20+ achievements).
 * Validates all 8 acceptance criteria for achievement definitions.
 *
 * Test Priorities:
 * - [P0] Critical: Catalog structure and metadata validation
 * - [P1] High: Achievement category coverage and distribution
 * - [P2] Medium: Helper function integration and edge cases
 *
 * @see docs/sprint-artifacts/7-4-achievement-definitions.md
 * @see src/lib/constants/achievements.ts
 */

import { test, expect } from '@playwright/test';

test.describe('[Story 7.4] Achievement Definitions - E2E Validation', () => {
  test.beforeAll(() => {
    // No backend server setup needed for constant validation
    // Tests validate static achievement definitions directly
  });

  /**
   * AC-7.4.7: Achievement catalog totals 20+ achievements
   * AC-7.4.1: Training achievements exist covering session milestones
   */
  test.describe('[P0] Catalog Structure & Distribution', () => {
    test('[P0] should load achievement catalog with 20+ achievements', async () => {
      // GIVEN: Application loads with achievement system
      const catalog = require('@/lib/constants/achievements');

      // WHEN: Accessing the achievement definitions array
      const allAchievements = catalog.ACHIEVEMENT_DEFINITIONS;

      // THEN: Catalog has at least 20 achievements
      expect(allAchievements.length).toBeGreaterThanOrEqual(20);
      console.log(`✓ Catalog has ${allAchievements.length} achievements`);
    });

    test('[P0] should distribute achievements across all 5 categories', async () => {
      // GIVEN: Achievement definitions with categories
      const catalog = require('@/lib/constants/achievements');

      // WHEN: Extracting all categories
      const categories = new Set(
        catalog.ACHIEVEMENT_DEFINITIONS.map((a: any) => a.category)
      );

      // THEN: All 5 categories are present
      expect(categories.size).toBe(5);
      expect(Array.from(categories)).toContain('training');
      expect(Array.from(categories)).toContain('streak');
      expect(Array.from(categories)).toContain('skill');
      expect(Array.from(categories)).toContain('performance');
      expect(Array.from(categories)).toContain('level');
    });

    test('[P0] should have at least 3 achievements per category', async () => {
      // GIVEN: Achievement definitions
      const catalog = require('@/lib/constants/achievements');
      const categories = ['training', 'streak', 'skill', 'performance', 'level'];

      // WHEN: Counting achievements in each category
      categories.forEach((category) => {
        const count = catalog.ACHIEVEMENT_DEFINITIONS.filter(
          (a: any) => a.category === category
        ).length;

        // THEN: Each category has at least 3 achievements
        expect(count).toBeGreaterThanOrEqual(3);
        console.log(`✓ ${category}: ${count} achievements`);
      });
    });
  });

  /**
   * AC-7.4.1: Training achievements with session milestones
   */
  test.describe('[P1] Training Achievements (Session Milestones)', () => {
    test('[P1] should have First Steps (1 session, common)', async () => {
      // GIVEN: Training achievements catalog
      const catalog = require('@/lib/constants/achievements');

      // WHEN: Searching for First Steps
      const achievement = catalog.ACHIEVEMENT_DEFINITIONS.find(
        (a: any) => a.id === 'first-steps'
      );

      // THEN: Achievement has correct properties
      expect(achievement).toBeDefined();
      expect(achievement?.name).toBe('First Steps');
      expect(achievement?.category).toBe('training');
      expect(achievement?.rarity).toBe('common');
      expect(achievement?.criteria.type).toBe('session_count');
      expect(achievement?.criteria.target).toBe(1);
    });

    test('[P1] should have Dedicated Trainer (10 sessions, rare)', async () => {
      // GIVEN: Training achievements
      const catalog = require('@/lib/constants/achievements');

      // WHEN: Searching for Dedicated Trainer
      const achievement = catalog.ACHIEVEMENT_DEFINITIONS.find(
        (a: any) => a.id === 'dedicated-trainer'
      );

      // THEN: Achievement matches specification
      expect(achievement?.name).toBe('Dedicated Trainer');
      expect(achievement?.criteria.target).toBe(10);
      expect(achievement?.rarity).toBe('rare');
    });

    test('[P1] should have Training Veteran (50 sessions, epic)', async () => {
      // GIVEN: Training achievements
      const catalog = require('@/lib/constants/achievements');

      // WHEN: Searching for Training Veteran
      const achievement = catalog.ACHIEVEMENT_DEFINITIONS.find(
        (a: any) => a.id === 'training-veteran'
      );

      // THEN: Achievement matches specification
      expect(achievement?.name).toBe('Training Veteran');
      expect(achievement?.criteria.target).toBe(50);
      expect(achievement?.rarity).toBe('epic');
    });

    test('[P1] should have Training Master (100 sessions, legendary, hidden)', async () => {
      // GIVEN: Training achievements
      const catalog = require('@/lib/constants/achievements');

      // WHEN: Searching for Training Master
      const achievement = catalog.ACHIEVEMENT_DEFINITIONS.find(
        (a: any) => a.id === 'training-master'
      );

      // THEN: Achievement matches specification
      expect(achievement?.name).toBe('Training Master');
      expect(achievement?.criteria.target).toBe(100);
      expect(achievement?.rarity).toBe('legendary');
      expect(achievement?.hidden).toBe(true);
    });
  });

  /**
   * AC-7.4.2: Streak achievements covering consecutive training days
   */
  test.describe('[P1] Streak Achievements (Consecutive Days)', () => {
    test('[P1] should have Week Warrior (7 days, common)', async () => {
      // GIVEN: Streak achievements
      const catalog = require('@/lib/constants/achievements');

      // WHEN: Searching for Week Warrior
      const achievement = catalog.ACHIEVEMENT_DEFINITIONS.find(
        (a: any) => a.id === 'week-warrior'
      );

      // THEN: Achievement matches specification
      expect(achievement?.name).toBe('Week Warrior');
      expect(achievement?.criteria.type).toBe('streak');
      expect(achievement?.criteria.target).toBe(7);
      expect(achievement?.rarity).toBe('common');
    });

    test('[P1] should have Monthly Dedication (30 days, epic)', async () => {
      // GIVEN: Streak achievements
      const catalog = require('@/lib/constants/achievements');

      // WHEN: Searching for Monthly Dedication
      const achievement = catalog.ACHIEVEMENT_DEFINITIONS.find(
        (a: any) => a.id === 'monthly-dedication'
      );

      // THEN: Achievement matches specification
      expect(achievement?.name).toBe('Monthly Dedication');
      expect(achievement?.criteria.target).toBe(30);
      expect(achievement?.rarity).toBe('epic');
    });

    test('[P1] should have Unstoppable (100 days, legendary, hidden)', async () => {
      // GIVEN: Streak achievements
      const catalog = require('@/lib/constants/achievements');

      // WHEN: Searching for Unstoppable
      const achievement = catalog.ACHIEVEMENT_DEFINITIONS.find(
        (a: any) => a.id === 'unstoppable'
      );

      // THEN: Achievement matches specification
      expect(achievement?.name).toBe('Unstoppable');
      expect(achievement?.criteria.target).toBe(100);
      expect(achievement?.rarity).toBe('legendary');
      expect(achievement?.hidden).toBe(true);
    });
  });

  /**
   * AC-7.4.3: Skill achievements for all four training modules
   */
  test.describe('[P1] Skill Achievements (Module Mastery)', () => {
    test('[P1] should have Pattern Pro (level 25, rare)', async () => {
      // GIVEN: Skill achievements
      const catalog = require('@/lib/constants/achievements');

      // WHEN: Searching for Pattern Pro
      const achievement = catalog.ACHIEVEMENT_DEFINITIONS.find(
        (a: any) => a.id === 'pattern-pro'
      );

      // THEN: Achievement has skill-specific criteria
      expect(achievement?.name).toBe('Pattern Pro');
      expect(achievement?.category).toBe('skill');
      expect(achievement?.criteria.type).toBe('skill_level');
      expect(achievement?.criteria.target).toBe(25);
      expect(achievement?.criteria.skillId).toBe('pattern-recognition');
    });

    test('[P1] should have Color Connoisseur (level 25, rare)', async () => {
      // GIVEN: Skill achievements
      const catalog = require('@/lib/constants/achievements');

      // WHEN: Searching for Color Connoisseur
      const achievement = catalog.ACHIEVEMENT_DEFINITIONS.find(
        (a: any) => a.id === 'color-connoisseur'
      );

      // THEN: Achievement has color discrimination skill
      expect(achievement?.criteria.skillId).toBe('color-discrimination');
      expect(achievement?.rarity).toBe('rare');
    });

    test('[P1] should have Rotation Ruler (level 25, rare)', async () => {
      // GIVEN: Skill achievements
      const catalog = require('@/lib/constants/achievements');

      // WHEN: Searching for Rotation Ruler
      const achievement = catalog.ACHIEVEMENT_DEFINITIONS.find(
        (a: any) => a.id === 'rotation-ruler'
      );

      // THEN: Achievement has mental rotation skill
      expect(achievement?.criteria.skillId).toBe('mental-rotation');
    });

    test('[P1] should have Search Specialist (level 25, rare)', async () => {
      // GIVEN: Skill achievements
      const catalog = require('@/lib/constants/achievements');

      // WHEN: Searching for Search Specialist
      const achievement = catalog.ACHIEVEMENT_DEFINITIONS.find(
        (a: any) => a.id === 'search-specialist'
      );

      // THEN: Achievement has visual search skill
      expect(achievement?.criteria.skillId).toBe('visual-search');
    });

    test('[P1] should have Well-Rounded (all skills level 10, epic)', async () => {
      // GIVEN: Skill achievements
      const catalog = require('@/lib/constants/achievements');

      // WHEN: Searching for Well-Rounded
      const achievement = catalog.ACHIEVEMENT_DEFINITIONS.find(
        (a: any) => a.id === 'well-rounded'
      );

      // THEN: Achievement has custom criteria for all skills
      expect(achievement?.name).toBe('Well-Rounded');
      expect(achievement?.criteria.type).toBe('custom');
      expect(achievement?.criteria.condition).toBe('all_skills_level_10');
      expect(achievement?.rarity).toBe('epic');
    });
  });

  /**
   * AC-7.4.4: Performance achievements for exceptional session results
   */
  test.describe('[P1] Performance Achievements (Exceptional Results)', () => {
    test('[P1] should have Perfect Session (100% score, epic)', async () => {
      // GIVEN: Performance achievements
      const catalog = require('@/lib/constants/achievements');

      // WHEN: Searching for Perfect Session
      const achievement = catalog.ACHIEVEMENT_DEFINITIONS.find(
        (a: any) => a.id === 'perfect-session'
      );

      // THEN: Achievement has perfect score criteria
      expect(achievement?.name).toBe('Perfect Session');
      expect(achievement?.criteria.type).toBe('perfect_score');
      expect(achievement?.criteria.target).toBe(100);
      expect(achievement?.rarity).toBe('epic');
    });

    test('[P1] should have Speed Demon (avg response <1s, hidden)', async () => {
      // GIVEN: Performance achievements
      const catalog = require('@/lib/constants/achievements');

      // WHEN: Searching for Speed Demon
      const achievement = catalog.ACHIEVEMENT_DEFINITIONS.find(
        (a: any) => a.id === 'speed-demon'
      );

      // THEN: Achievement has custom timing criteria
      expect(achievement?.name).toBe('Speed Demon');
      expect(achievement?.criteria.type).toBe('custom');
      expect(achievement?.criteria.condition).toBe('response_time_under_1000ms');
      expect(achievement?.hidden).toBe(true);
    });

    test('[P1] should have Consistency King (5 sessions 80%+, epic)', async () => {
      // GIVEN: Performance achievements
      const catalog = require('@/lib/constants/achievements');

      // WHEN: Searching for Consistency King
      const achievement = catalog.ACHIEVEMENT_DEFINITIONS.find(
        (a: any) => a.id === 'consistency-king'
      );

      // THEN: Achievement has consecutive session criteria
      expect(achievement?.name).toBe('Consistency King');
      expect(achievement?.criteria.type).toBe('custom');
      expect(achievement?.criteria.condition).toBe('5_consecutive_sessions_80_percent');
      expect(achievement?.rarity).toBe('epic');
    });
  });

  /**
   * AC-7.4.5: Level achievements for XP-based progression
   */
  test.describe('[P1] Level Achievements (XP Progression)', () => {
    test('[P1] should have Rising Star (level 5, common)', async () => {
      // GIVEN: Level achievements
      const catalog = require('@/lib/constants/achievements');

      // WHEN: Searching for Rising Star
      const achievement = catalog.ACHIEVEMENT_DEFINITIONS.find(
        (a: any) => a.id === 'rising-star'
      );

      // THEN: Achievement matches specification
      expect(achievement?.name).toBe('Rising Star');
      expect(achievement?.category).toBe('level');
      expect(achievement?.criteria.type).toBe('level');
      expect(achievement?.criteria.target).toBe(5);
      expect(achievement?.rarity).toBe('common');
    });

    test('[P1] should have Intermediate (level 10, rare)', async () => {
      // GIVEN: Level achievements
      const catalog = require('@/lib/constants/achievements');

      // WHEN: Searching for Intermediate
      const achievement = catalog.ACHIEVEMENT_DEFINITIONS.find(
        (a: any) => a.id === 'intermediate'
      );

      // THEN: Achievement matches specification
      expect(achievement?.criteria.target).toBe(10);
      expect(achievement?.rarity).toBe('rare');
    });

    test('[P1] should have Advanced (level 25, epic)', async () => {
      // GIVEN: Level achievements
      const catalog = require('@/lib/constants/achievements');

      // WHEN: Searching for Advanced
      const achievement = catalog.ACHIEVEMENT_DEFINITIONS.find(
        (a: any) => a.id === 'advanced'
      );

      // THEN: Achievement matches specification
      expect(achievement?.criteria.target).toBe(25);
      expect(achievement?.rarity).toBe('epic');
    });

    test('[P1] should have Expert (level 50, epic)', async () => {
      // GIVEN: Level achievements
      const catalog = require('@/lib/constants/achievements');

      // WHEN: Searching for Expert
      const achievement = catalog.ACHIEVEMENT_DEFINITIONS.find(
        (a: any) => a.id === 'expert'
      );

      // THEN: Achievement matches specification
      expect(achievement?.criteria.target).toBe(50);
      expect(achievement?.rarity).toBe('epic');
    });

    test('[P1] should have Master (level 100, legendary)', async () => {
      // GIVEN: Level achievements
      const catalog = require('@/lib/constants/achievements');

      // WHEN: Searching for Master
      const achievement = catalog.ACHIEVEMENT_DEFINITIONS.find(
        (a: any) => a.id === 'master'
      );

      // THEN: Achievement matches specification
      expect(achievement?.criteria.target).toBe(100);
      expect(achievement?.rarity).toBe('legendary');
    });
  });

  /**
   * AC-7.4.6: Complete metadata validation
   */
  test.describe('[P1] Achievement Metadata Completeness', () => {
    test('[P1] should have all required metadata fields', async () => {
      // GIVEN: All achievements
      const catalog = require('@/lib/constants/achievements');

      // WHEN: Checking each achievement
      catalog.ACHIEVEMENT_DEFINITIONS.forEach((achievement: any) => {
        // THEN: All required fields exist
        expect(achievement).toHaveProperty('id');
        expect(achievement).toHaveProperty('name');
        expect(achievement).toHaveProperty('description');
        expect(achievement).toHaveProperty('category');
        expect(achievement).toHaveProperty('rarity');
        expect(achievement).toHaveProperty('iconName');
        expect(achievement).toHaveProperty('criteria');
        expect(achievement).toHaveProperty('hidden');

        // Validate types
        expect(typeof achievement.id).toBe('string');
        expect(typeof achievement.name).toBe('string');
        expect(typeof achievement.description).toBe('string');
        expect(typeof achievement.category).toBe('string');
        expect(typeof achievement.rarity).toBe('string');
        expect(typeof achievement.iconName).toBe('string');
        expect(typeof achievement.hidden).toBe('boolean');
      });
    });

    test('[P1] should use kebab-case for all achievement IDs', async () => {
      // GIVEN: Achievement definitions
      const catalog = require('@/lib/constants/achievements');
      const kebabCaseRegex = /^[a-z0-9]+(-[a-z0-9]+)*$/;

      // WHEN: Validating ID format
      catalog.ACHIEVEMENT_DEFINITIONS.forEach((achievement: any) => {
        // THEN: All IDs are kebab-case
        expect(achievement.id).toMatch(kebabCaseRegex);
      });
    });

    test('[P1] should have all valid rarity values', async () => {
      // GIVEN: Achievement definitions
      const catalog = require('@/lib/constants/achievements');
      const validRarities = ['common', 'rare', 'epic', 'legendary'];

      // WHEN: Checking rarity values
      catalog.ACHIEVEMENT_DEFINITIONS.forEach((achievement: any) => {
        // THEN: All have valid rarity
        expect(validRarities).toContain(achievement.rarity);
      });
    });

    test('[P1] should have all valid category values', async () => {
      // GIVEN: Achievement definitions
      const catalog = require('@/lib/constants/achievements');
      const validCategories = ['training', 'streak', 'skill', 'performance', 'level'];

      // WHEN: Checking category values
      catalog.ACHIEVEMENT_DEFINITIONS.forEach((achievement: any) => {
        // THEN: All have valid category
        expect(validCategories).toContain(achievement.category);
      });
    });
  });

  /**
   * AC-7.4.8: Hidden (secret) achievements
   */
  test.describe('[P2] Hidden Achievements (Secrets)', () => {
    test('[P2] should have 2-5 hidden achievements', async () => {
      // GIVEN: All achievements
      const catalog = require('@/lib/constants/achievements');

      // WHEN: Filtering hidden achievements
      const hidden = catalog.ACHIEVEMENT_DEFINITIONS.filter((a: any) => a.hidden);

      // THEN: Between 2-5 are hidden
      expect(hidden.length).toBeGreaterThanOrEqual(2);
      expect(hidden.length).toBeLessThanOrEqual(5);
      console.log(`✓ ${hidden.length} hidden achievements found`);
    });

    test('[P2] should identify specific hidden achievements', async () => {
      // GIVEN: Achievement catalog
      const catalog = require('@/lib/constants/achievements');

      // WHEN: Searching for known hidden achievements
      const trainingMaster = catalog.ACHIEVEMENT_DEFINITIONS.find(
        (a: any) => a.id === 'training-master'
      );
      const unstoppable = catalog.ACHIEVEMENT_DEFINITIONS.find(
        (a: any) => a.id === 'unstoppable'
      );
      const speedDemon = catalog.ACHIEVEMENT_DEFINITIONS.find(
        (a: any) => a.id === 'speed-demon'
      );

      // THEN: These are marked as hidden
      expect(trainingMaster?.hidden).toBe(true);
      expect(unstoppable?.hidden).toBe(true);
      expect(speedDemon?.hidden).toBe(true);
    });
  });

  /**
   * AC-7.4.6: Helper functions for achievement access
   */
  test.describe('[P2] Helper Functions (Achievement Access)', () => {
    test('[P2] should support getAchievementDefinition() helper', async () => {
      // GIVEN: Helper function available
      const catalog = require('@/lib/constants/achievements');

      // WHEN: Calling helper function
      const achievement = catalog.getAchievementDefinition('first-steps');

      // THEN: Returns correct achievement
      expect(achievement).toBeDefined();
      expect(achievement?.name).toBe('First Steps');
    });

    test('[P2] should support getAchievementsByCategory() helper', async () => {
      // GIVEN: Helper function available
      const catalog = require('@/lib/constants/achievements');

      // WHEN: Getting achievements by category
      const trainingAchievements = catalog.getAchievementsByCategory('training');
      const skillAchievements = catalog.getAchievementsByCategory('skill');

      // THEN: Returns correctly filtered arrays
      expect(trainingAchievements.length).toBe(4);
      expect(skillAchievements.length).toBe(5);
      expect(trainingAchievements.every((a: any) => a.category === 'training')).toBe(true);
    });

    test('[P2] should support getAchievementsByRarity() helper', async () => {
      // GIVEN: Helper function available
      const catalog = require('@/lib/constants/achievements');

      // WHEN: Getting achievements by rarity
      const legendaryAchievements = catalog.getAchievementsByRarity('legendary');
      const commonAchievements = catalog.getAchievementsByRarity('common');

      // THEN: Returns correctly filtered arrays
      expect(legendaryAchievements.length).toBe(3);
      expect(commonAchievements.length).toBe(3);
    });

    test('[P2] should support getVisibleAchievements() helper', async () => {
      // GIVEN: Helper function available
      const catalog = require('@/lib/constants/achievements');

      // WHEN: Getting visible achievements
      const visibleAchievements = catalog.getVisibleAchievements();
      const allAchievements = catalog.ACHIEVEMENT_DEFINITIONS;

      // THEN: Excludes hidden achievements
      expect(visibleAchievements.length).toBe(allAchievements.length - 3);
      expect(visibleAchievements.every((a: any) => !a.hidden)).toBe(true);
    });
  });

  /**
   * Category array exports for easy access
   */
  test.describe('[P2] Category Arrays (Organized Access)', () => {
    test('[P2] should export TRAINING_ACHIEVEMENTS array', async () => {
      // GIVEN: Category arrays available
      const catalog = require('@/lib/constants/achievements');

      // WHEN: Accessing training achievements
      const trainingAchievements = catalog.TRAINING_ACHIEVEMENTS;

      // THEN: Array is properly exported with 4 items
      expect(trainingAchievements).toBeDefined();
      expect(trainingAchievements.length).toBe(4);
    });

    test('[P2] should export STREAK_ACHIEVEMENTS array', async () => {
      // GIVEN: Category arrays available
      const catalog = require('@/lib/constants/achievements');

      // WHEN: Accessing streak achievements
      const streakAchievements = catalog.STREAK_ACHIEVEMENTS;

      // THEN: Array is properly exported with 3 items
      expect(streakAchievements).toBeDefined();
      expect(streakAchievements.length).toBe(3);
    });

    test('[P2] should export SKILL_ACHIEVEMENTS array', async () => {
      // GIVEN: Category arrays available
      const catalog = require('@/lib/constants/achievements');

      // WHEN: Accessing skill achievements
      const skillAchievements = catalog.SKILL_ACHIEVEMENTS;

      // THEN: Array is properly exported with 5 items
      expect(skillAchievements).toBeDefined();
      expect(skillAchievements.length).toBe(5);
    });

    test('[P2] should export PERFORMANCE_ACHIEVEMENTS array', async () => {
      // GIVEN: Category arrays available
      const catalog = require('@/lib/constants/achievements');

      // WHEN: Accessing performance achievements
      const performanceAchievements = catalog.PERFORMANCE_ACHIEVEMENTS;

      // THEN: Array is properly exported with 3 items
      expect(performanceAchievements).toBeDefined();
      expect(performanceAchievements.length).toBe(3);
    });

    test('[P2] should export LEVEL_ACHIEVEMENTS array', async () => {
      // GIVEN: Category arrays available
      const catalog = require('@/lib/constants/achievements');

      // WHEN: Accessing level achievements
      const levelAchievements = catalog.LEVEL_ACHIEVEMENTS;

      // THEN: Array is properly exported with 5 items
      expect(levelAchievements).toBeDefined();
      expect(levelAchievements.length).toBe(5);
    });
  });

  /**
   * Rarity distribution analysis
   */
  test.describe('[P2] Rarity Distribution Analysis', () => {
    test('[P2] should have balanced rarity distribution', async () => {
      // GIVEN: All achievements
      const catalog = require('@/lib/constants/achievements');

      // WHEN: Analyzing rarity distribution
      const byRarity = {
        common: catalog.ACHIEVEMENT_DEFINITIONS.filter((a: any) => a.rarity === 'common').length,
        rare: catalog.ACHIEVEMENT_DEFINITIONS.filter((a: any) => a.rarity === 'rare').length,
        epic: catalog.ACHIEVEMENT_DEFINITIONS.filter((a: any) => a.rarity === 'epic').length,
        legendary: catalog.ACHIEVEMENT_DEFINITIONS.filter((a: any) => a.rarity === 'legendary').length,
      };

      // THEN: Distribution is reasonable
      expect(byRarity.common).toBeGreaterThanOrEqual(3);
      expect(byRarity.rare).toBeGreaterThanOrEqual(5);
      expect(byRarity.epic).toBeGreaterThanOrEqual(5);
      expect(byRarity.legendary).toBeGreaterThanOrEqual(2);

      console.log('Rarity Distribution:', byRarity);
    });
  });
});
