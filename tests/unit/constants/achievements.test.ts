/**
 * Unit Tests - Story 7.4: Achievement Definitions
 *
 * Tests the comprehensive achievement catalog including:
 * - 20+ achievements across 5 categories
 * - Complete metadata on each achievement
 * - Training achievements (session milestones)
 * - Streak achievements (consecutive days)
 * - Skill achievements (level-based)
 * - Performance achievements (exceptional results)
 * - Level achievements (XP progression)
 * - Hidden achievements (secrets)
 * - Helper functions (getAchievementsByCategory, getAchievementsByRarity)
 *
 * @see docs/sprint-artifacts/7-4-achievement-definitions.md
 * @see src/lib/constants/achievements.ts
 */

import { describe, it, expect } from 'vitest';

// Import will use existing implementation from Story 7.3
// This story validates and extends those definitions
import {
  ACHIEVEMENT_DEFINITIONS,
  TRAINING_ACHIEVEMENTS,
  STREAK_ACHIEVEMENTS,
  SKILL_ACHIEVEMENTS,
  PERFORMANCE_ACHIEVEMENTS,
  LEVEL_ACHIEVEMENTS,
  getAchievementDefinition,
  getAchievementsByCategory,
  getAchievementsByRarity,
  getVisibleAchievements,
  type AchievementDefinition,
} from '@/lib/constants/achievements';

// Import types
import type { AchievementCategory, AchievementRarity } from '@/types/gamification';

describe('Achievement Definitions - Comprehensive Catalog', () => {
  /**
   * AC-7.4.7: Achievement catalog totals 20+ achievements
   */
  describe('Catalog completeness', () => {
    it('should have at least 20 achievements total', () => {
      // GIVEN: Complete achievement catalog

      // WHEN: Checking total count

      // THEN: At least 20 achievements exist
      expect(ACHIEVEMENT_DEFINITIONS.length).toBeGreaterThanOrEqual(20);
    });

    it('should distribute achievements across all 5 categories', () => {
      // GIVEN: Achievement definitions with categories

      // WHEN: Grouping by category
      const categories = new Set(ACHIEVEMENT_DEFINITIONS.map((a) => a.category));

      // THEN: All 5 categories are represented
      expect(categories.size).toBe(5);
      expect(categories).toContain('training');
      expect(categories).toContain('streak');
      expect(categories).toContain('skill');
      expect(categories).toContain('performance');
      expect(categories).toContain('level');
    });

    it('should have at least 3 achievements per category', () => {
      // GIVEN: Achievement definitions

      // WHEN: Counting achievements per category
      const categories: AchievementCategory[] = ['training', 'streak', 'skill', 'performance', 'level'];

      categories.forEach((category) => {
        const count = ACHIEVEMENT_DEFINITIONS.filter((a) => a.category === category).length;

        // THEN: Each category has at least 3 achievements
        expect(count, `Category ${category} should have at least 3 achievements`).toBeGreaterThanOrEqual(3);
      });
    });
  });

  /**
   * AC-7.4.6: Each achievement has complete metadata
   */
  describe('Achievement metadata completeness', () => {
    it('should have all required fields on each achievement', () => {
      // GIVEN: All achievement definitions

      // WHEN: Checking each achievement

      // THEN: All required fields exist
      ACHIEVEMENT_DEFINITIONS.forEach((achievement) => {
        expect(achievement, 'Achievement should be defined').toBeDefined();
        expect(achievement).toHaveProperty('id');
        expect(achievement).toHaveProperty('name');
        expect(achievement).toHaveProperty('description');
        expect(achievement).toHaveProperty('category');
        expect(achievement).toHaveProperty('rarity');
        expect(achievement).toHaveProperty('iconName');
        expect(achievement).toHaveProperty('criteria');
        expect(achievement).toHaveProperty('hidden');

        // Field types
        expect(typeof achievement.id).toBe('string');
        expect(typeof achievement.name).toBe('string');
        expect(typeof achievement.description).toBe('string');
        expect(typeof achievement.category).toBe('string');
        expect(typeof achievement.rarity).toBe('string');
        expect(typeof achievement.iconName).toBe('string');
        expect(typeof achievement.criteria).toBe('object');
        expect(typeof achievement.hidden).toBe('boolean');

        // Non-empty strings
        expect(achievement.id.length).toBeGreaterThan(0);
        expect(achievement.name.length).toBeGreaterThan(0);
        expect(achievement.description.length).toBeGreaterThan(0);
        expect(achievement.iconName.length).toBeGreaterThan(0);
      });
    });

    it('should have unique IDs for all achievements', () => {
      // GIVEN: All achievement definitions

      // WHEN: Extracting all achievement IDs
      const ids = ACHIEVEMENT_DEFINITIONS.map((a) => a.id);

      // THEN: All IDs are unique
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(ACHIEVEMENT_DEFINITIONS.length);
    });

    it('should use kebab-case for achievement IDs', () => {
      // GIVEN: All achievement definitions

      // WHEN: Checking ID format

      // THEN: All IDs are kebab-case
      const kebabCaseRegex = /^[a-z0-9]+(-[a-z0-9]+)*$/;

      ACHIEVEMENT_DEFINITIONS.forEach((achievement) => {
        expect(achievement.id).toMatch(kebabCaseRegex);
      });
    });

    it('should have valid category for each achievement', () => {
      // GIVEN: Achievement definitions

      // WHEN: Checking categories

      // THEN: All categories are valid values
      const validCategories: AchievementCategory[] = ['training', 'streak', 'skill', 'performance', 'level'];

      ACHIEVEMENT_DEFINITIONS.forEach((achievement) => {
        expect(validCategories).toContain(achievement.category);
      });
    });

    it('should have valid rarity for each achievement', () => {
      // GIVEN: Achievement definitions

      // WHEN: Checking rarities

      // THEN: All rarities are valid values
      const validRarities: AchievementRarity[] = ['common', 'rare', 'epic', 'legendary'];

      ACHIEVEMENT_DEFINITIONS.forEach((achievement) => {
        expect(validRarities).toContain(achievement.rarity);
      });
    });

    it('should have valid criteria type for each achievement', () => {
      // GIVEN: Achievement definitions

      // WHEN: Checking criteria types

      // THEN: All criteria types are valid
      const validCriteriaTypes = ['session_count', 'streak', 'level', 'skill_level', 'perfect_score', 'custom'];

      ACHIEVEMENT_DEFINITIONS.forEach((achievement) => {
        expect(achievement.criteria).toHaveProperty('type');
        expect(validCriteriaTypes).toContain(achievement.criteria.type);
      });
    });
  });

  /**
   * AC-7.4.1: Training achievements exist covering session milestones
   */
  describe('Training achievements', () => {
    it('should have First Steps achievement (1 session, common)', () => {
      // GIVEN: Training achievements

      // WHEN: Finding First Steps
      const achievement = TRAINING_ACHIEVEMENTS.find((a) => a.id === 'first-steps');

      // THEN: Achievement exists with correct properties
      expect(achievement).toBeDefined();
      expect(achievement?.name).toBe('First Steps');
      expect(achievement?.criteria.type).toBe('session_count');
      expect(achievement?.criteria.target).toBe(1);
      expect(achievement?.rarity).toBe('common');
      expect(achievement?.category).toBe('training');
    });

    it('should have Dedicated Trainer achievement (10 sessions, rare)', () => {
      // GIVEN: Training achievements

      // WHEN: Finding Dedicated Trainer
      const achievement = TRAINING_ACHIEVEMENTS.find((a) => a.id === 'dedicated-trainer');

      // THEN: Achievement exists with correct properties
      expect(achievement).toBeDefined();
      expect(achievement?.name).toBe('Dedicated Trainer');
      expect(achievement?.criteria.type).toBe('session_count');
      expect(achievement?.criteria.target).toBe(10);
      expect(achievement?.rarity).toBe('rare');
    });

    it('should have Training Veteran achievement (50 sessions, epic)', () => {
      // GIVEN: Training achievements

      // WHEN: Finding Training Veteran
      const achievement = TRAINING_ACHIEVEMENTS.find((a) => a.id === 'training-veteran');

      // THEN: Achievement exists with correct properties
      expect(achievement).toBeDefined();
      expect(achievement?.name).toBe('Training Veteran');
      expect(achievement?.criteria.type).toBe('session_count');
      expect(achievement?.criteria.target).toBe(50);
      expect(achievement?.rarity).toBe('epic');
    });

    it('should have Training Master achievement (100 sessions, legendary)', () => {
      // GIVEN: Training achievements

      // WHEN: Finding Training Master
      const achievement = TRAINING_ACHIEVEMENTS.find((a) => a.id === 'training-master');

      // THEN: Achievement exists with correct properties
      expect(achievement).toBeDefined();
      expect(achievement?.name).toBe('Training Master');
      expect(achievement?.criteria.type).toBe('session_count');
      expect(achievement?.criteria.target).toBe(100);
      expect(achievement?.rarity).toBe('legendary');
    });

    it('should have rarity scaling with difficulty', () => {
      // GIVEN: Training achievements sorted by target

      // WHEN: Checking rarity progression
      const sorted = [...TRAINING_ACHIEVEMENTS].sort(
        (a, b) => (a.criteria.target || 0) - (b.criteria.target || 0)
      );

      // THEN: Rarity increases with target
      const rarityOrder: AchievementRarity[] = ['common', 'rare', 'epic', 'legendary'];

      for (let i = 0; i < sorted.length - 1; i++) {
        const currentRarityIndex = rarityOrder.indexOf(sorted[i].rarity);
        const nextRarityIndex = rarityOrder.indexOf(sorted[i + 1].rarity);
        expect(nextRarityIndex).toBeGreaterThanOrEqual(currentRarityIndex);
      }
    });
  });

  /**
   * AC-7.4.2: Streak achievements exist covering consecutive training days
   */
  describe('Streak achievements', () => {
    it('should have Week Warrior achievement (7 days, common)', () => {
      // GIVEN: Streak achievements

      // WHEN: Finding Week Warrior
      const achievement = STREAK_ACHIEVEMENTS.find((a) => a.id === 'week-warrior');

      // THEN: Achievement exists with correct properties
      expect(achievement).toBeDefined();
      expect(achievement?.name).toBe('Week Warrior');
      expect(achievement?.criteria.type).toBe('streak');
      expect(achievement?.criteria.target).toBe(7);
      expect(achievement?.rarity).toBe('common');
      expect(achievement?.category).toBe('streak');
    });

    it('should have Monthly Dedication achievement (30 days)', () => {
      // GIVEN: Streak achievements

      // WHEN: Finding Monthly Dedication
      const achievement = STREAK_ACHIEVEMENTS.find((a) => a.id === 'monthly-dedication');

      // THEN: Achievement exists with correct properties
      expect(achievement).toBeDefined();
      expect(achievement?.name).toBe('Monthly Dedication');
      expect(achievement?.criteria.type).toBe('streak');
      expect(achievement?.criteria.target).toBe(30);
      expect(['rare', 'epic']).toContain(achievement?.rarity);
    });

    it('should have Unstoppable achievement (100 days)', () => {
      // GIVEN: Streak achievements

      // WHEN: Finding Unstoppable
      const achievement = STREAK_ACHIEVEMENTS.find((a) => a.id === 'unstoppable');

      // THEN: Achievement exists with correct properties
      expect(achievement).toBeDefined();
      expect(achievement?.name).toBe('Unstoppable');
      expect(achievement?.criteria.type).toBe('streak');
      expect(achievement?.criteria.target).toBe(100);
      expect(['epic', 'legendary']).toContain(achievement?.rarity);
    });

    it('should have rarity scaling with streak length', () => {
      // GIVEN: Streak achievements

      // WHEN: Sorting by target days
      const sorted = [...STREAK_ACHIEVEMENTS].sort(
        (a, b) => (a.criteria.target || 0) - (b.criteria.target || 0)
      );

      // THEN: Rarity increases with streak difficulty
      const rarityOrder: AchievementRarity[] = ['common', 'rare', 'epic', 'legendary'];

      for (let i = 0; i < sorted.length - 1; i++) {
        const currentRarityIndex = rarityOrder.indexOf(sorted[i].rarity);
        const nextRarityIndex = rarityOrder.indexOf(sorted[i + 1].rarity);
        expect(nextRarityIndex).toBeGreaterThanOrEqual(currentRarityIndex);
      }
    });
  });

  /**
   * AC-7.4.3: Skill achievements exist for all four training modules
   */
  describe('Skill achievements', () => {
    it('should have Pattern Pro achievement (Pattern Recognition level 25, rare)', () => {
      // GIVEN: Skill achievements

      // WHEN: Finding Pattern Pro
      const achievement = SKILL_ACHIEVEMENTS.find((a) => a.id === 'pattern-pro');

      // THEN: Achievement exists with correct properties
      expect(achievement).toBeDefined();
      expect(achievement?.name).toBe('Pattern Pro');
      expect(achievement?.criteria.type).toBe('skill_level');
      expect(achievement?.criteria.target).toBe(25);
      expect(achievement?.criteria.skillId).toBe('pattern-recognition');
      expect(achievement?.rarity).toBe('rare');
      expect(achievement?.category).toBe('skill');
    });

    it('should have Color Connoisseur achievement (Color Discrimination level 25, rare)', () => {
      // GIVEN: Skill achievements

      // WHEN: Finding Color Connoisseur
      const achievement = SKILL_ACHIEVEMENTS.find((a) => a.id === 'color-connoisseur');

      // THEN: Achievement exists with correct properties
      expect(achievement).toBeDefined();
      expect(achievement?.name).toBe('Color Connoisseur');
      expect(achievement?.criteria.type).toBe('skill_level');
      expect(achievement?.criteria.target).toBe(25);
      expect(achievement?.criteria.skillId).toBe('color-discrimination');
      expect(achievement?.rarity).toBe('rare');
    });

    it('should have Rotation Ruler achievement (Mental Rotation level 25, rare)', () => {
      // GIVEN: Skill achievements

      // WHEN: Finding Rotation Ruler
      const achievement = SKILL_ACHIEVEMENTS.find((a) => a.id === 'rotation-ruler');

      // THEN: Achievement exists with correct properties
      expect(achievement).toBeDefined();
      expect(achievement?.name).toBe('Rotation Ruler');
      expect(achievement?.criteria.type).toBe('skill_level');
      expect(achievement?.criteria.target).toBe(25);
      expect(achievement?.criteria.skillId).toBe('mental-rotation');
      expect(achievement?.rarity).toBe('rare');
    });

    it('should have Search Specialist achievement (Visual Search level 25, rare)', () => {
      // GIVEN: Skill achievements

      // WHEN: Finding Search Specialist
      const achievement = SKILL_ACHIEVEMENTS.find((a) => a.id === 'search-specialist');

      // THEN: Achievement exists with correct properties
      expect(achievement).toBeDefined();
      expect(achievement?.name).toBe('Search Specialist');
      expect(achievement?.criteria.type).toBe('skill_level');
      expect(achievement?.criteria.target).toBe(25);
      expect(achievement?.criteria.skillId).toBe('visual-search');
      expect(achievement?.rarity).toBe('rare');
    });

    it('should have Well-Rounded achievement (All skills level 10, epic)', () => {
      // GIVEN: Skill achievements

      // WHEN: Finding Well-Rounded
      const achievement = SKILL_ACHIEVEMENTS.find((a) => a.id === 'well-rounded');

      // THEN: Achievement exists with correct properties
      expect(achievement).toBeDefined();
      expect(achievement?.name).toBe('Well-Rounded');
      expect(achievement?.criteria.type).toBe('custom');
      expect(achievement?.criteria.condition).toContain('all_skills');
      expect(achievement?.rarity).toBe('epic');
    });

    it('should include skillId for skill-specific achievements', () => {
      // GIVEN: Skill achievements

      // WHEN: Filtering skill_level achievements
      const skillLevelAchievements = SKILL_ACHIEVEMENTS.filter(
        (a) => a.criteria.type === 'skill_level'
      );

      // THEN: All have skillId in criteria
      skillLevelAchievements.forEach((achievement) => {
        expect(achievement.criteria).toHaveProperty('skillId');
        expect(typeof achievement.criteria.skillId).toBe('string');
        expect(achievement.criteria.skillId!.length).toBeGreaterThan(0);
      });
    });

    it('should cover all four MVP skills', () => {
      // GIVEN: Skill achievements

      // WHEN: Extracting skillIds
      const skillIds = SKILL_ACHIEVEMENTS
        .filter((a) => a.criteria.skillId)
        .map((a) => a.criteria.skillId);

      // THEN: All four MVP skills are covered
      expect(skillIds).toContain('pattern-recognition');
      expect(skillIds).toContain('color-discrimination');
      expect(skillIds).toContain('mental-rotation');
      expect(skillIds).toContain('visual-search');
    });
  });

  /**
   * AC-7.4.4: Performance achievements exist for exceptional session results
   */
  describe('Performance achievements', () => {
    it('should have Perfect Session achievement (100% score, epic)', () => {
      // GIVEN: Performance achievements

      // WHEN: Finding Perfect Session
      const achievement = PERFORMANCE_ACHIEVEMENTS.find((a) => a.id === 'perfect-session');

      // THEN: Achievement exists with correct properties
      expect(achievement).toBeDefined();
      expect(achievement?.name).toBe('Perfect Session');
      expect(achievement?.criteria.type).toBe('perfect_score');
      expect(achievement?.criteria.target).toBe(100);
      expect(['rare', 'epic']).toContain(achievement?.rarity);
      expect(achievement?.category).toBe('performance');
    });

    it('should have Speed Demon achievement (avg response time <1s, rare/epic)', () => {
      // GIVEN: Performance achievements

      // WHEN: Finding Speed Demon
      const achievement = PERFORMANCE_ACHIEVEMENTS.find((a) => a.id === 'speed-demon');

      // THEN: Achievement exists with correct properties
      expect(achievement).toBeDefined();
      expect(achievement?.name).toBe('Speed Demon');
      expect(achievement?.criteria.type).toBe('custom');
      expect(achievement?.criteria.condition).toContain('response_time');
      expect(['rare', 'epic']).toContain(achievement?.rarity);
    });

    it('should have Consistency King achievement (5 sessions 80%+, epic)', () => {
      // GIVEN: Performance achievements

      // WHEN: Finding Consistency King
      const achievement = PERFORMANCE_ACHIEVEMENTS.find((a) => a.id === 'consistency-king');

      // THEN: Achievement exists with correct properties
      expect(achievement).toBeDefined();
      expect(achievement?.name).toBe('Consistency King');
      expect(achievement?.criteria.type).toBe('custom');
      expect(achievement?.criteria.condition).toContain('consecutive');
      expect(achievement?.rarity).toBe('epic');
    });

    it('should have appropriate rarity for performance achievements', () => {
      // GIVEN: Performance achievements

      // WHEN: Checking rarities

      // THEN: All are rare or higher (performance is challenging)
      PERFORMANCE_ACHIEVEMENTS.forEach((achievement) => {
        expect(['rare', 'epic', 'legendary']).toContain(achievement.rarity);
      });
    });
  });

  /**
   * AC-7.4.5: Level achievements exist for XP-based progression
   */
  describe('Level achievements', () => {
    it('should have Rising Star achievement (Level 5, common)', () => {
      // GIVEN: Level achievements

      // WHEN: Finding Rising Star
      const achievement = LEVEL_ACHIEVEMENTS.find((a) => a.id === 'rising-star');

      // THEN: Achievement exists with correct properties
      expect(achievement).toBeDefined();
      expect(achievement?.name).toBe('Rising Star');
      expect(achievement?.criteria.type).toBe('level');
      expect(achievement?.criteria.target).toBe(5);
      expect(achievement?.rarity).toBe('common');
      expect(achievement?.category).toBe('level');
    });

    it('should have Intermediate achievement (Level 10, rare)', () => {
      // GIVEN: Level achievements

      // WHEN: Finding Intermediate
      const achievement = LEVEL_ACHIEVEMENTS.find((a) => a.id === 'intermediate');

      // THEN: Achievement exists with correct properties
      expect(achievement).toBeDefined();
      expect(achievement?.name).toBe('Intermediate');
      expect(achievement?.criteria.type).toBe('level');
      expect(achievement?.criteria.target).toBe(10);
      expect(achievement?.rarity).toBe('rare');
    });

    it('should have Advanced achievement (Level 25, epic)', () => {
      // GIVEN: Level achievements

      // WHEN: Finding Advanced
      const achievement = LEVEL_ACHIEVEMENTS.find((a) => a.id === 'advanced');

      // THEN: Achievement exists with correct properties
      expect(achievement).toBeDefined();
      expect(achievement?.name).toBe('Advanced');
      expect(achievement?.criteria.type).toBe('level');
      expect(achievement?.criteria.target).toBe(25);
      expect(achievement?.rarity).toBe('epic');
    });

    it('should have Expert achievement (Level 50, epic)', () => {
      // GIVEN: Level achievements

      // WHEN: Finding Expert
      const achievement = LEVEL_ACHIEVEMENTS.find((a) => a.id === 'expert');

      // THEN: Achievement exists with correct properties
      expect(achievement).toBeDefined();
      expect(achievement?.name).toBe('Expert');
      expect(achievement?.criteria.type).toBe('level');
      expect(achievement?.criteria.target).toBe(50);
      expect(achievement?.rarity).toBe('epic');
    });

    it('should have Master achievement (Level 100, legendary)', () => {
      // GIVEN: Level achievements

      // WHEN: Finding Master
      const achievement = LEVEL_ACHIEVEMENTS.find((a) => a.id === 'master');

      // THEN: Achievement exists with correct properties
      expect(achievement).toBeDefined();
      expect(achievement?.name).toBe('Master');
      expect(achievement?.criteria.type).toBe('level');
      expect(achievement?.criteria.target).toBe(100);
      expect(achievement?.rarity).toBe('legendary');
    });

    it('should have rarity increasing with level requirement', () => {
      // GIVEN: Level achievements sorted by target

      // WHEN: Checking rarity progression
      const sorted = [...LEVEL_ACHIEVEMENTS].sort(
        (a, b) => (a.criteria.target || 0) - (b.criteria.target || 0)
      );

      // THEN: Rarity increases with level
      const rarityOrder: AchievementRarity[] = ['common', 'rare', 'epic', 'legendary'];

      for (let i = 0; i < sorted.length - 1; i++) {
        const currentRarityIndex = rarityOrder.indexOf(sorted[i].rarity);
        const nextRarityIndex = rarityOrder.indexOf(sorted[i + 1].rarity);
        expect(nextRarityIndex).toBeGreaterThanOrEqual(currentRarityIndex);
      }
    });
  });

  /**
   * AC-7.4.8: Some achievements are marked as hidden (secret)
   */
  describe('Hidden achievements', () => {
    it('should have 2-5 achievements marked as hidden', () => {
      // GIVEN: All achievement definitions

      // WHEN: Filtering hidden achievements
      const hiddenAchievements = ACHIEVEMENT_DEFINITIONS.filter((a) => a.hidden === true);

      // THEN: 2-5 achievements are hidden
      expect(hiddenAchievements.length).toBeGreaterThanOrEqual(2);
      expect(hiddenAchievements.length).toBeLessThanOrEqual(5);
    });

    it('should mark appropriate achievements as hidden', () => {
      // GIVEN: Achievement definitions

      // WHEN: Checking hidden flags

      // THEN: Hidden achievements are surprise achievements
      // (Speed Demon, Training Master, or Unstoppable are good candidates)
      const hiddenAchievements = ACHIEVEMENT_DEFINITIONS.filter((a) => a.hidden === true);

      hiddenAchievements.forEach((achievement) => {
        // Hidden achievements should have complete metadata
        expect(achievement.name).toBeTruthy();
        expect(achievement.description).toBeTruthy();
        expect(achievement.criteria).toBeTruthy();
      });
    });

    it('should keep most achievements visible', () => {
      // GIVEN: Achievement definitions

      // WHEN: Filtering visible achievements
      const visibleAchievements = ACHIEVEMENT_DEFINITIONS.filter((a) => a.hidden === false);

      // THEN: Majority (15+) are visible
      expect(visibleAchievements.length).toBeGreaterThanOrEqual(15);
    });
  });

  /**
   * Helper function: getAchievementDefinition (from Story 7.3)
   */
  describe('getAchievementDefinition helper', () => {
    it('should return achievement when valid ID is provided', () => {
      // GIVEN: Valid achievement ID

      // WHEN: Calling getAchievementDefinition
      const achievement = getAchievementDefinition('first-steps');

      // THEN: Achievement object is returned
      expect(achievement).toBeDefined();
      expect(achievement?.id).toBe('first-steps');
      expect(achievement?.name).toBe('First Steps');
    });

    it('should return undefined when invalid ID is provided', () => {
      // GIVEN: Invalid achievement ID

      // WHEN: Calling getAchievementDefinition
      const achievement = getAchievementDefinition('invalid-achievement-id');

      // THEN: undefined is returned
      expect(achievement).toBeUndefined();
    });

    it('should be case-sensitive for achievement IDs', () => {
      // GIVEN: Achievement ID with wrong case

      // WHEN: Calling getAchievementDefinition
      const achievement = getAchievementDefinition('FIRST-STEPS');

      // THEN: undefined is returned (case-sensitive)
      expect(achievement).toBeUndefined();
    });
  });

  /**
   * Helper function: getAchievementsByCategory (NEW in Story 7.4)
   */
  describe('getAchievementsByCategory helper', () => {
    it('should return all training achievements', () => {
      // GIVEN: Training category

      // WHEN: Calling getAchievementsByCategory
      const achievements = getAchievementsByCategory('training');

      // THEN: All training achievements returned
      expect(achievements.length).toBeGreaterThanOrEqual(4);
      achievements.forEach((a) => {
        expect(a.category).toBe('training');
      });
    });

    it('should return all streak achievements', () => {
      // GIVEN: Streak category

      // WHEN: Calling getAchievementsByCategory
      const achievements = getAchievementsByCategory('streak');

      // THEN: All streak achievements returned
      expect(achievements.length).toBeGreaterThanOrEqual(3);
      achievements.forEach((a) => {
        expect(a.category).toBe('streak');
      });
    });

    it('should return all skill achievements', () => {
      // GIVEN: Skill category

      // WHEN: Calling getAchievementsByCategory
      const achievements = getAchievementsByCategory('skill');

      // THEN: All skill achievements returned
      expect(achievements.length).toBeGreaterThanOrEqual(5);
      achievements.forEach((a) => {
        expect(a.category).toBe('skill');
      });
    });

    it('should return all performance achievements', () => {
      // GIVEN: Performance category

      // WHEN: Calling getAchievementsByCategory
      const achievements = getAchievementsByCategory('performance');

      // THEN: All performance achievements returned
      expect(achievements.length).toBeGreaterThanOrEqual(3);
      achievements.forEach((a) => {
        expect(a.category).toBe('performance');
      });
    });

    it('should return all level achievements', () => {
      // GIVEN: Level category

      // WHEN: Calling getAchievementsByCategory
      const achievements = getAchievementsByCategory('level');

      // THEN: All level achievements returned
      expect(achievements.length).toBeGreaterThanOrEqual(5);
      achievements.forEach((a) => {
        expect(a.category).toBe('level');
      });
    });
  });

  /**
   * Helper function: getAchievementsByRarity (NEW in Story 7.4)
   */
  describe('getAchievementsByRarity helper', () => {
    it('should return all common rarity achievements', () => {
      // GIVEN: Common rarity

      // WHEN: Calling getAchievementsByRarity
      const achievements = getAchievementsByRarity('common');

      // THEN: All common achievements returned
      expect(achievements.length).toBeGreaterThan(0);
      achievements.forEach((a) => {
        expect(a.rarity).toBe('common');
      });
    });

    it('should return all rare rarity achievements', () => {
      // GIVEN: Rare rarity

      // WHEN: Calling getAchievementsByRarity
      const achievements = getAchievementsByRarity('rare');

      // THEN: All rare achievements returned
      expect(achievements.length).toBeGreaterThan(0);
      achievements.forEach((a) => {
        expect(a.rarity).toBe('rare');
      });
    });

    it('should return all epic rarity achievements', () => {
      // GIVEN: Epic rarity

      // WHEN: Calling getAchievementsByRarity
      const achievements = getAchievementsByRarity('epic');

      // THEN: All epic achievements returned
      expect(achievements.length).toBeGreaterThan(0);
      achievements.forEach((a) => {
        expect(a.rarity).toBe('epic');
      });
    });

    it('should return all legendary rarity achievements', () => {
      // GIVEN: Legendary rarity

      // WHEN: Calling getAchievementsByRarity
      const achievements = getAchievementsByRarity('legendary');

      // THEN: All legendary achievements returned
      expect(achievements.length).toBeGreaterThanOrEqual(2);
      achievements.forEach((a) => {
        expect(a.rarity).toBe('legendary');
      });
    });
  });

  /**
   * Helper function: getVisibleAchievements (NEW in Story 7.4)
   */
  describe('getVisibleAchievements helper', () => {
    it('should return only non-hidden achievements', () => {
      // GIVEN: Achievement definitions with hidden flags

      // WHEN: Calling getVisibleAchievements
      const achievements = getVisibleAchievements();

      // THEN: All returned achievements have hidden: false
      expect(achievements.length).toBeGreaterThan(0);
      achievements.forEach((a) => {
        expect(a.hidden).toBe(false);
      });
    });

    it('should exclude hidden achievements', () => {
      // GIVEN: Achievement definitions

      // WHEN: Calling getVisibleAchievements
      const visible = getVisibleAchievements();
      const hidden = ACHIEVEMENT_DEFINITIONS.filter((a) => a.hidden);

      // THEN: Visible count + hidden count = total
      expect(visible.length + hidden.length).toBe(ACHIEVEMENT_DEFINITIONS.length);
    });

    it('should return most achievements as visible', () => {
      // GIVEN: Achievement definitions

      // WHEN: Calling getVisibleAchievements
      const visible = getVisibleAchievements();

      // THEN: Most achievements (15+) are visible
      expect(visible.length).toBeGreaterThanOrEqual(15);
    });
  });

  /**
   * Category-specific arrays (from Story 7.3)
   */
  describe('Category-specific arrays', () => {
    it('should export TRAINING_ACHIEVEMENTS array', () => {
      // GIVEN: Training achievements

      // WHEN: Checking export

      // THEN: Array exists and has training achievements
      expect(TRAINING_ACHIEVEMENTS).toBeDefined();
      expect(Array.isArray(TRAINING_ACHIEVEMENTS)).toBe(true);
      expect(TRAINING_ACHIEVEMENTS.length).toBeGreaterThan(0);
    });

    it('should export STREAK_ACHIEVEMENTS array', () => {
      // GIVEN: Streak achievements

      // WHEN: Checking export

      // THEN: Array exists and has streak achievements
      expect(STREAK_ACHIEVEMENTS).toBeDefined();
      expect(Array.isArray(STREAK_ACHIEVEMENTS)).toBe(true);
      expect(STREAK_ACHIEVEMENTS.length).toBeGreaterThan(0);
    });

    it('should export SKILL_ACHIEVEMENTS array', () => {
      // GIVEN: Skill achievements

      // WHEN: Checking export

      // THEN: Array exists and has skill achievements
      expect(SKILL_ACHIEVEMENTS).toBeDefined();
      expect(Array.isArray(SKILL_ACHIEVEMENTS)).toBe(true);
      expect(SKILL_ACHIEVEMENTS.length).toBeGreaterThan(0);
    });

    it('should export PERFORMANCE_ACHIEVEMENTS array', () => {
      // GIVEN: Performance achievements

      // WHEN: Checking export

      // THEN: Array exists and has performance achievements
      expect(PERFORMANCE_ACHIEVEMENTS).toBeDefined();
      expect(Array.isArray(PERFORMANCE_ACHIEVEMENTS)).toBe(true);
      expect(PERFORMANCE_ACHIEVEMENTS.length).toBeGreaterThan(0);
    });

    it('should export LEVEL_ACHIEVEMENTS array', () => {
      // GIVEN: Level achievements

      // WHEN: Checking export

      // THEN: Array exists and has level achievements
      expect(LEVEL_ACHIEVEMENTS).toBeDefined();
      expect(Array.isArray(LEVEL_ACHIEVEMENTS)).toBe(true);
      expect(LEVEL_ACHIEVEMENTS.length).toBeGreaterThan(0);
    });

    it('should combine all category arrays into ACHIEVEMENT_DEFINITIONS', () => {
      // GIVEN: Category-specific arrays

      // WHEN: Combining all categories
      const expectedCount =
        TRAINING_ACHIEVEMENTS.length +
        STREAK_ACHIEVEMENTS.length +
        SKILL_ACHIEVEMENTS.length +
        PERFORMANCE_ACHIEVEMENTS.length +
        LEVEL_ACHIEVEMENTS.length;

      // THEN: Total matches ACHIEVEMENT_DEFINITIONS
      expect(ACHIEVEMENT_DEFINITIONS.length).toBe(expectedCount);
    });
  });
});
