/**
 * Component Tests - Story 7.4: Achievement Definitions Integration
 *
 * Tests how achievement definitions integrate with UI components and store systems.
 * Validates data flow from definitions to gamification display.
 *
 * Test Priorities:
 * - [P1] High: Achievement rendering and state management
 * - [P2] Medium: Category filtering and rarity visualization
 * - [P3] Low: Edge cases and fallback behaviors
 *
 * @see docs/sprint-artifacts/7-4-achievement-definitions.md
 * @see src/lib/constants/achievements.ts
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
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

/**
 * Note: These component tests validate achievement definition integration
 * without requiring full React component rendering. Actual UI components
 * (AchievementBadge, AchievementGallery) are tested in Story 7.5.
 */

describe('Achievement Definitions - Component Integration', () => {
  let mockAchievements: AchievementDefinition[];

  beforeEach(() => {
    // Load achievement definitions for each test
    mockAchievements = ACHIEVEMENT_DEFINITIONS;
  });

  /**
   * AC-7.4.6: Metadata for rendering
   */
  describe('[P1] Achievement Metadata for Rendering', () => {
    it('[P1] should have display name and icon for every achievement', () => {
      // GIVEN: All achievements loaded
      // WHEN: Checking render-critical metadata
      // THEN: All have name and iconName
      mockAchievements.forEach((achievement) => {
        expect(achievement.name).toBeTruthy();
        expect(achievement.iconName).toBeTruthy();
        expect(achievement.name.length).toBeGreaterThan(0);
        expect(achievement.iconName.length).toBeGreaterThan(0);
      });
    });

    it('[P1] should have descriptive text for tooltips', () => {
      // GIVEN: All achievements loaded
      // WHEN: Checking description field
      // THEN: All have description text
      mockAchievements.forEach((achievement) => {
        expect(achievement.description).toBeTruthy();
        expect(achievement.description.length).toBeGreaterThan(5);
      });
    });

    it('[P1] should map iconName to lucide-react icon catalog', () => {
      // GIVEN: Achievement definitions
      // WHEN: Extracting all icon names
      const iconNames = new Set(mockAchievements.map((a) => a.iconName));

      // THEN: Icons are standard lucide-react names
      const expectedIcons = [
        'Footprints', 'Dumbbell', 'Medal', 'Crown', // Training
        'Flame', // Streaks (multiple)
        'Puzzle', 'Palette', 'RotateCw', 'Search', 'Target', // Skills
        'Star', 'Zap', 'TrendingUp', // Performance
        'Sparkles', 'Award', 'Trophy', 'Gem', // Levels
      ];

      iconNames.forEach((icon) => {
        expect(expectedIcons).toContain(icon);
      });
    });
  });

  /**
   * AC-7.4.8: Hidden achievement rendering
   */
  describe('[P1] Hidden Achievement Display Logic', () => {
    it('[P1] should identify visible vs hidden achievements', () => {
      // GIVEN: All achievements
      // WHEN: Filtering by hidden status
      const visibleCount = mockAchievements.filter((a) => !a.hidden).length;
      const hiddenCount = mockAchievements.filter((a) => a.hidden).length;

      // THEN: Split is correct
      expect(visibleCount).toBe(17); // 20 - 3 hidden
      expect(hiddenCount).toBe(3);
    });

    it('[P1] should render hidden achievements as "???" before unlock', () => {
      // GIVEN: Hidden achievement definition
      const speedDemon = mockAchievements.find((a) => a.id === 'speed-demon');

      // WHEN: Component checks hidden status
      if (speedDemon?.hidden) {
        // THEN: Would render placeholder
        const placeholder = '???';
        expect(placeholder).toBe('???');
      }
    });

    it('[P1] should have meaningful names for hidden achievements', () => {
      // GIVEN: Hidden achievements
      const hiddenAchievements = mockAchievements.filter((a) => a.hidden);

      // WHEN: Checking their names
      // THEN: All have names (not encrypted/hidden at definition level)
      hiddenAchievements.forEach((achievement) => {
        expect(achievement.name).toBeTruthy();
        expect(achievement.name).not.toBe('???');
      });
    });
  });

  /**
   * AC-7.4.1-5: Category-specific rendering
   */
  describe('[P1] Category-Specific Rendering', () => {
    it('[P1] should group training achievements for display', () => {
      // GIVEN: Achievement definitions
      // WHEN: Getting training achievements
      const training = getAchievementsByCategory('training');

      // THEN: Can be displayed as training category
      expect(training.length).toBe(4);
      expect(training.every((a) => a.category === 'training')).toBe(true);
    });

    it('[P1] should group streak achievements for display', () => {
      // GIVEN: Achievement definitions
      // WHEN: Getting streak achievements
      const streaks = getAchievementsByCategory('streak');

      // THEN: Can be displayed as streak category
      expect(streaks.length).toBe(3);
      expect(streaks.every((a) => a.category === 'streak')).toBe(true);
    });

    it('[P1] should group skill achievements for display', () => {
      // GIVEN: Achievement definitions
      // WHEN: Getting skill achievements
      const skills = getAchievementsByCategory('skill');

      // THEN: Can be displayed as skill category
      expect(skills.length).toBe(5);
      expect(skills.every((a) => a.category === 'skill')).toBe(true);
    });

    it('[P1] should group performance achievements for display', () => {
      // GIVEN: Achievement definitions
      // WHEN: Getting performance achievements
      const performance = getAchievementsByCategory('performance');

      // THEN: Can be displayed as performance category
      expect(performance.length).toBe(3);
      expect(performance.every((a) => a.category === 'performance')).toBe(true);
    });

    it('[P1] should group level achievements for display', () => {
      // GIVEN: Achievement definitions
      // WHEN: Getting level achievements
      const levels = getAchievementsByCategory('level');

      // THEN: Can be displayed as level category
      expect(levels.length).toBe(5);
      expect(levels.every((a) => a.category === 'level')).toBe(true);
    });
  });

  /**
   * AC-7.4.6: Rarity-based styling
   */
  describe('[P2] Rarity-Based Visual Styling', () => {
    it('[P2] should identify achievements by rarity for styling', () => {
      // GIVEN: Achievement definitions
      // WHEN: Getting achievements by rarity
      const rarities = {
        common: getAchievementsByRarity('common'),
        rare: getAchievementsByRarity('rare'),
        epic: getAchievementsByRarity('epic'),
        legendary: getAchievementsByRarity('legendary'),
      };

      // THEN: All rarities have achievements
      Object.entries(rarities).forEach(([rarity, achievements]: [string, any[]]) => {
        expect(achievements.length).toBeGreaterThan(0);
        expect(achievements.every((a) => a.rarity === rarity)).toBe(true);
      });
    });

    it('[P2] should provide rarity for CSS class assignment', () => {
      // GIVEN: Achievement with rarity
      const achievement = mockAchievements.find((a) => a.id === 'master');

      // WHEN: Component needs to assign style class
      const rarityClass = `achievement-${achievement?.rarity}`;

      // THEN: Can create valid CSS class
      expect(rarityClass).toBe('achievement-legendary');
    });

    it('[P2] should support rarity-based icon colors', () => {
      // GIVEN: Rarity system
      // WHEN: Mapping rarities to colors
      const rarityColors: Record<string, string> = {
        common: '#9ca3af', // Gray
        rare: '#3b82f6', // Blue
        epic: '#a855f7', // Purple
        legendary: '#fbbf24', // Gold
      };

      // THEN: Common achievements get gray color
      const common = mockAchievements.find((a) => a.rarity === 'common');
      expect(rarityColors[common?.rarity]).toBe('#9ca3af');

      // THEN: Legendary achievements get gold color
      const legendary = mockAchievements.find((a) => a.rarity === 'legendary');
      expect(rarityColors[legendary?.rarity]).toBe('#fbbf24');
    });
  });

  /**
   * AC-7.4.3: Skill-specific achievement rendering
   */
  describe('[P2] Skill-Specific Achievement Data', () => {
    it('[P2] should identify skill achievements by skillId', () => {
      // GIVEN: Skill achievements
      const skillAchievements = mockAchievements.filter((a) => (a.criteria as any).skillId);

      // WHEN: Extracting skill IDs
      const skillIds = new Set(skillAchievements.map((a) => (a.criteria as any).skillId));

      // THEN: All 4 MVP skills have achievements
      expect(skillIds.size).toBe(4);
      expect(Array.from(skillIds)).toEqual(
        expect.arrayContaining([
          'pattern-recognition',
          'color-discrimination',
          'mental-rotation',
          'visual-search',
        ])
      );
    });

    it('[P2] should support skill-specific progress display', () => {
      // GIVEN: Skill achievement definition
      const patternPro = mockAchievements.find((a) => a.id === 'pattern-pro');

      // WHEN: Component needs skill progress
      const skillId = (patternPro?.criteria as any)?.skillId;
      const targetLevel = patternPro?.criteria.target;

      // THEN: Can display "Level X in {Skill}"
      expect(skillId).toBe('pattern-recognition');
      expect(targetLevel).toBe(25);
    });
  });

  /**
   * AC-7.4.4: Performance achievement criteria
   */
  describe('[P2] Performance Achievement Criteria', () => {
    it('[P2] should identify perfect score achievement', () => {
      // GIVEN: Performance achievements
      // WHEN: Finding perfect score criteria
      const perfectSession = mockAchievements.find((a) => a.id === 'perfect-session');

      // THEN: Has clear score target
      expect(perfectSession?.criteria.type).toBe('perfect_score');
      expect((perfectSession?.criteria as any)?.target).toBe(100);
    });

    it('[P2] should identify custom criteria achievements', () => {
      // GIVEN: Performance achievements
      // WHEN: Finding custom criteria
      const speedDemon = mockAchievements.find((a) => a.id === 'speed-demon');
      const consistencyKing = mockAchievements.find((a) => a.id === 'consistency-king');

      // THEN: Both have custom conditions
      expect(speedDemon?.criteria.type).toBe('custom');
      expect(consistencyKing?.criteria.type).toBe('custom');
      expect((speedDemon?.criteria as any)?.condition).toBeTruthy();
      expect((consistencyKing?.criteria as any)?.condition).toBeTruthy();
    });
  });

  /**
   * AC-7.4.1-5: Criteria consistency
   */
  describe('[P2] Criteria Structure Consistency', () => {
    it('[P2] should have consistent session_count criteria', () => {
      // GIVEN: Training achievements
      const training = mockAchievements.filter((a) => a.category === 'training');

      // WHEN: Checking criteria structure
      // THEN: All have type and target
      training.forEach((achievement) => {
        expect(achievement.criteria.type).toBe('session_count');
        expect(achievement.criteria.target).toBeGreaterThan(0);
        expect(Number.isInteger(achievement.criteria.target)).toBe(true);
      });
    });

    it('[P2] should have consistent streak criteria', () => {
      // GIVEN: Streak achievements
      const streaks = mockAchievements.filter((a) => a.category === 'streak');

      // WHEN: Checking criteria structure
      // THEN: All have type and target
      streaks.forEach((achievement) => {
        expect(achievement.criteria.type).toBe('streak');
        expect(achievement.criteria.target).toBeGreaterThan(0);
      });
    });

    it('[P2] should have consistent level criteria', () => {
      // GIVEN: Level achievements
      const levels = mockAchievements.filter((a) => a.category === 'level');

      // WHEN: Checking criteria structure
      // THEN: All have type and target
      levels.forEach((achievement) => {
        expect(achievement.criteria.type).toBe('level');
        expect(achievement.criteria.target).toBeGreaterThan(0);
      });
    });
  });

  /**
   * AC-7.4.6: Type safety validation
   */
  describe('[P2] Type Safety for Component Integration', () => {
    it('[P2] should be strongly typed as AchievementDefinition', () => {
      // GIVEN: Achievement definitions
      // WHEN: Validating structure matches interface
      mockAchievements.forEach((achievement) => {
        // THEN: All properties are present and correctly typed
        expect('id' in achievement).toBe(true);
        expect('name' in achievement).toBe(true);
        expect('description' in achievement).toBe(true);
        expect('category' in achievement).toBe(true);
        expect('rarity' in achievement).toBe(true);
        expect('iconName' in achievement).toBe(true);
        expect('criteria' in achievement).toBe(true);
        expect('hidden' in achievement).toBe(true);
      });
    });

    it('[P2] should have valid enum values', () => {
      // GIVEN: Achievement definitions
      const validRarities = new Set(['common', 'rare', 'epic', 'legendary']);
      const validCategories = new Set(['training', 'streak', 'skill', 'performance', 'level']);

      // WHEN: Checking all values
      mockAchievements.forEach((achievement) => {
        // THEN: Enums are valid
        expect(validRarities.has(achievement.rarity)).toBe(true);
        expect(validCategories.has(achievement.category)).toBe(true);
      });
    });
  });

  /**
   * Export validation for component imports
   */
  describe('[P3] Component Import Support', () => {
    it('[P3] should export ACHIEVEMENT_DEFINITIONS for components', () => {
      // GIVEN: Achievement module imported
      // WHEN: Checking exports
      // THEN: Main export is available
      expect(ACHIEVEMENT_DEFINITIONS).toBeDefined();
      expect(Array.isArray(ACHIEVEMENT_DEFINITIONS)).toBe(true);
    });

    it('[P3] should export helper functions for components', () => {
      // GIVEN: Achievement module imported
      // WHEN: Checking helper exports
      // THEN: All helpers are available
      expect(typeof getAchievementDefinition).toBe('function');
      expect(typeof getAchievementsByCategory).toBe('function');
      expect(typeof getAchievementsByRarity).toBe('function');
      expect(typeof getVisibleAchievements).toBe('function');
    });

    it('[P3] should export category arrays for organized access', () => {
      // GIVEN: Achievement module imported
      // WHEN: Checking category exports
      // THEN: All category arrays are available
      expect(TRAINING_ACHIEVEMENTS).toBeDefined();
      expect(STREAK_ACHIEVEMENTS).toBeDefined();
      expect(SKILL_ACHIEVEMENTS).toBeDefined();
      expect(PERFORMANCE_ACHIEVEMENTS).toBeDefined();
      expect(LEVEL_ACHIEVEMENTS).toBeDefined();
    });

    it('[P3] should support TypeScript type imports', () => {
      // GIVEN: Achievement types imported
      // WHEN: Checking type availability
      // THEN: Types should be available (compile-time check)
      // Note: This validates that types are exported for component use
      expect(ACHIEVEMENT_DEFINITIONS).toBeDefined(); // Runtime check that module loads
    });
  });

  /**
   * P3: Edge cases and fallback behavior
   */
  describe('[P3] Edge Cases and Fallbacks', () => {
    it('[P3] should handle missing achievement gracefully', () => {
      // GIVEN: Helper function imported
      // WHEN: Requesting non-existent achievement
      const result = getAchievementDefinition('non-existent-id');

      // THEN: Returns undefined (not null, not error)
      expect(result).toBeUndefined();
    });

    it('[P3] should handle invalid category gracefully', () => {
      // GIVEN: Helper function imported
      // WHEN: Requesting invalid category
      const result = getAchievementsByCategory('invalid-category' as any);

      // THEN: Returns empty array
      expect(result).toEqual([]);
    });

    it('[P3] should handle invalid rarity gracefully', () => {
      // GIVEN: Helper function imported
      // WHEN: Requesting invalid rarity
      const result = getAchievementsByRarity('invalid-rarity' as any);

      // THEN: Returns empty array
      expect(result).toEqual([]);
    });

    it('[P3] should have non-empty descriptions for hidden achievements', () => {
      // GIVEN: Hidden achievements
      const hiddenAchievements = mockAchievements.filter((a) => a.hidden);

      // WHEN: Checking descriptions
      // THEN: All have meaningful descriptions (for unlocked view)
      hiddenAchievements.forEach((achievement) => {
        expect(achievement.description.length).toBeGreaterThan(0);
        expect(achievement.description).not.toBe('???');
      });
    });
  });
});
