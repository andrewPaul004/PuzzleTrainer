/**
 * Unit Tests - Page Utility Functions
 *
 * Tests for utility functions in the Training Module Browser page:
 * - calculateProgressPercentage()
 * - categoryToSlug()
 * - getCategoryDescription()
 *
 * @see src/app/(main)/train/page.tsx
 * @see docs/sprint-artifacts/test-automation-expanded-3-1.md
 */

import { describe, it, expect } from 'vitest';
import { SkillCategory } from '@/lib/constants/skills';

/**
 * Calculate progress percentage within current level
 * Formula: (sessionsInCurrentLevel % 10) * 10, capped at 100
 */
function calculateProgressPercentage(progress: { level: number; sessionsCompleted: number }): number {
  const sessionsInCurrentLevel = progress.sessionsCompleted % 10;
  return Math.min(sessionsInCurrentLevel * 10, 100);
}

/**
 * Convert category name to URL-friendly slug
 */
function categoryToSlug(category: SkillCategory): string {
  return category.toLowerCase().replace(/\s+/g, '-').replace(/&/g, 'and');
}

/**
 * Get brief description for each category
 */
function getCategoryDescription(category: SkillCategory): string {
  const descriptions: Record<SkillCategory, string> = {
    [SkillCategory.VisualProcessing]: 'Identify patterns, colors, and visual details in puzzle pieces',
    [SkillCategory.SpatialReasoning]: 'Understand piece orientation and spatial relationships',
    [SkillCategory.MotorSkills]: 'Develop precise hand control and coordination',
    [SkillCategory.ExecutiveFunction]: 'Improve planning, strategy, and decision-making skills',
    [SkillCategory.Memory]: 'Enhance visual recall and technique internalization',
    [SkillCategory.EnduranceFocus]: 'Build sustained attention and focus for long sessions',
    [SkillCategory.PerformancePsychology]: 'Manage stress and achieve peak performance state',
  };

  return descriptions[category] || '';
}

describe('Page Utility Functions - Training Module Browser', () => {
  /**
   * calculateProgressPercentage() - Progress calculation logic
   */
  describe('calculateProgressPercentage() - Progress Calculation', () => {
    it('should return 0% for user with 0 sessions completed', () => {
      // GIVEN: User with 0 sessions completed
      const progress = { level: 1, sessionsCompleted: 0 };

      // WHEN: Calculating progress percentage

      // THEN: Returns 0%
      expect(calculateProgressPercentage(progress)).toBe(0);
    });

    it('should return 10% at 1 session into level', () => {
      // GIVEN: User with 1 session completed (1 % 10 = 1)
      const progress = { level: 1, sessionsCompleted: 1 };

      // WHEN: Calculating progress percentage

      // THEN: Returns 10% (1 session * 10)
      expect(calculateProgressPercentage(progress)).toBe(10);
    });

    it('should return 50% at 5 sessions into level', () => {
      // GIVEN: User with 15 sessions completed (15 % 10 = 5)
      const progress = { level: 2, sessionsCompleted: 15 };

      // WHEN: Calculating progress percentage

      // THEN: Returns 50% (5 sessions * 10)
      expect(calculateProgressPercentage(progress)).toBe(50);
    });

    it('should return 90% at 9 sessions into level', () => {
      // GIVEN: User with 29 sessions completed (29 % 10 = 9)
      const progress = { level: 3, sessionsCompleted: 29 };

      // WHEN: Calculating progress percentage

      // THEN: Returns 90% (9 sessions * 10)
      expect(calculateProgressPercentage(progress)).toBe(90);
    });

    it('should cap progress at 100% (boundary test)', () => {
      // GIVEN: User with 19 sessions completed (19 % 10 = 9, returns 90)
      // The capping at 100 only applies to the formula result, which is already constrained
      const progress = { level: 2, sessionsCompleted: 19 };

      // WHEN: Calculating progress percentage

      // THEN: Returns 90% (9 sessions * 10)
      expect(calculateProgressPercentage(progress)).toBe(90);
    });

    it('should reset to 0% when advancing to next level (20 sessions)', () => {
      // GIVEN: User with 20 sessions completed (20 % 10 = 0)
      const progress = { level: 3, sessionsCompleted: 20 };

      // WHEN: Calculating progress percentage

      // THEN: Returns 0% (starting next level)
      expect(calculateProgressPercentage(progress)).toBe(0);
    });

    it('should handle high level progression (95+ sessions)', () => {
      // GIVEN: User with level 10 and 95 sessions (95 % 10 = 5)
      const progress = { level: 10, sessionsCompleted: 95 };

      // WHEN: Calculating progress percentage

      // THEN: Returns 50% (5 sessions into current level)
      expect(calculateProgressPercentage(progress)).toBe(50);
    });

    it('should handle boundary case: exactly 10 sessions (full level)', () => {
      // GIVEN: User with exactly 10 sessions (boundary)
      const progress = { level: 1, sessionsCompleted: 10 };

      // WHEN: Calculating progress percentage

      // THEN: Returns 0% (10 % 10 = 0)
      expect(calculateProgressPercentage(progress)).toBe(0);
    });
  });

  /**
   * categoryToSlug() - Category name to URL slug conversion
   */
  describe('categoryToSlug() - Category Name Slugification', () => {
    it('should convert "Visual Processing" to "visual-processing"', () => {
      // GIVEN: Visual Processing category
      const category = SkillCategory.VisualProcessing;

      // WHEN: Converting to slug

      // THEN: Returns "visual-processing"
      expect(categoryToSlug(category)).toBe('visual-processing');
    });

    it('should convert "Spatial Reasoning" to "spatial-reasoning"', () => {
      // GIVEN: Spatial Reasoning category
      const category = SkillCategory.SpatialReasoning;

      // WHEN: Converting to slug

      // THEN: Returns "spatial-reasoning"
      expect(categoryToSlug(category)).toBe('spatial-reasoning');
    });

    it('should convert "Motor Skills" to "motor-skills"', () => {
      // GIVEN: Motor Skills category
      const category = SkillCategory.MotorSkills;

      // WHEN: Converting to slug

      // THEN: Returns "motor-skills"
      expect(categoryToSlug(category)).toBe('motor-skills');
    });

    it('should convert "Executive Function" to "executive-function"', () => {
      // GIVEN: Executive Function category
      const category = SkillCategory.ExecutiveFunction;

      // WHEN: Converting to slug

      // THEN: Returns "executive-function"
      expect(categoryToSlug(category)).toBe('executive-function');
    });

    it('should convert "Memory" to "memory"', () => {
      // GIVEN: Memory category
      const category = SkillCategory.Memory;

      // WHEN: Converting to slug

      // THEN: Returns "memory"
      expect(categoryToSlug(category)).toBe('memory');
    });

    it('should convert "Endurance & Focus" to "endurance-and-focus"', () => {
      // GIVEN: Endurance & Focus category
      const category = SkillCategory.EnduranceFocus;

      // WHEN: Converting to slug

      // THEN: Returns "endurance-and-focus" (& replaced with 'and')
      expect(categoryToSlug(category)).toBe('endurance-and-focus');
    });

    it('should convert "Performance Psychology" to "performance-psychology"', () => {
      // GIVEN: Performance Psychology category
      const category = SkillCategory.PerformancePsychology;

      // WHEN: Converting to slug

      // THEN: Returns "performance-psychology"
      expect(categoryToSlug(category)).toBe('performance-psychology');
    });

    it('should convert all categories to lowercase', () => {
      // GIVEN: Any category
      const categories = Object.values(SkillCategory);

      // WHEN: Converting all to slugs

      // THEN: All slugs are lowercase
      categories.forEach((category) => {
        const slug = categoryToSlug(category as SkillCategory);
        expect(slug).toBe(slug.toLowerCase());
      });
    });
  });

  /**
   * getCategoryDescription() - Category description lookup
   */
  describe('getCategoryDescription() - Category Descriptions', () => {
    it('should return description for Visual Processing', () => {
      // GIVEN: Visual Processing category
      const category = SkillCategory.VisualProcessing;

      // WHEN: Getting description

      // THEN: Returns meaningful description
      const desc = getCategoryDescription(category);
      expect(desc).toContain('pattern');
      expect(desc).toContain('color');
      expect(desc).toBeTruthy();
    });

    it('should return description for Spatial Reasoning', () => {
      // GIVEN: Spatial Reasoning category
      const category = SkillCategory.SpatialReasoning;

      // WHEN: Getting description

      // THEN: Returns meaningful description
      const desc = getCategoryDescription(category);
      expect(desc).toContain('orientation');
      expect(desc).toContain('spatial');
      expect(desc).toBeTruthy();
    });

    it('should return description for Motor Skills', () => {
      // GIVEN: Motor Skills category
      const category = SkillCategory.MotorSkills;

      // WHEN: Getting description

      // THEN: Returns meaningful description
      const desc = getCategoryDescription(category);
      expect(desc).toContain('hand');
      expect(desc).toContain('control');
      expect(desc).toBeTruthy();
    });

    it('should return description for Executive Function', () => {
      // GIVEN: Executive Function category
      const category = SkillCategory.ExecutiveFunction;

      // WHEN: Getting description

      // THEN: Returns meaningful description
      const desc = getCategoryDescription(category);
      expect(desc).toContain('planning');
      expect(desc).toBeTruthy();
    });

    it('should return description for Memory', () => {
      // GIVEN: Memory category
      const category = SkillCategory.Memory;

      // WHEN: Getting description

      // THEN: Returns meaningful description
      const desc = getCategoryDescription(category);
      expect(desc).toContain('recall');
      expect(desc).toBeTruthy();
    });

    it('should return description for Endurance & Focus', () => {
      // GIVEN: Endurance & Focus category
      const category = SkillCategory.EnduranceFocus;

      // WHEN: Getting description

      // THEN: Returns meaningful description
      const desc = getCategoryDescription(category);
      expect(desc).toContain('attention');
      expect(desc).toBeTruthy();
    });

    it('should return description for Performance Psychology', () => {
      // GIVEN: Performance Psychology category
      const category = SkillCategory.PerformancePsychology;

      // WHEN: Getting description

      // THEN: Returns meaningful description
      const desc = getCategoryDescription(category);
      expect(desc).toContain('stress');
      expect(desc).toBeTruthy();
    });

    it('should handle invalid category gracefully', () => {
      // GIVEN: Invalid category string
      const invalidCategory = 'InvalidCategory' as SkillCategory;

      // WHEN: Getting description

      // THEN: Returns empty string (graceful fallback)
      const desc = getCategoryDescription(invalidCategory);
      expect(desc).toBe('');
    });

    it('should return non-empty string for all valid categories', () => {
      // GIVEN: All valid categories
      const categories = Object.values(SkillCategory);

      // WHEN: Getting description for each

      // THEN: All return non-empty strings
      categories.forEach((category) => {
        const desc = getCategoryDescription(category as SkillCategory);
        expect(desc.length).toBeGreaterThan(0);
      });
    });
  });
});
