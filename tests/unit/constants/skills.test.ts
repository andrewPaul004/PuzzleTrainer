/**
 * Unit Tests - Story 3.1: Skills Constants
 *
 * Tests the 21-skill model definitions including:
 * - Complete skill array with all 21 skills
 * - Required fields on each skill
 * - MVP module availability (4 available)
 * - Non-MVP module lock state (17 locked)
 * - Helper functions (getSkillById, getSkillsByCategory)
 * - Category grouping
 *
 * @see docs/sprint-artifacts/3-1-training-module-browser.md
 * @see src/lib/constants/skills.ts
 */

import { describe, it, expect } from 'vitest';

// Import will fail until implementation is created
// This is expected in RED phase of TDD
import {
  SKILLS,
  Skill,
  SkillCategory,
  getSkillById,
  getSkillsByCategory,
  getAvailableSkills,
} from '@/lib/constants/skills';

describe('Skills Constants - 21-Skill Model', () => {
  /**
   * AC2, AC3: Skills array has 21 skills with all required fields
   */
  describe('SKILLS array', () => {
    it('should contain exactly 21 skills', () => {
      // GIVEN: SKILLS constant is imported

      // WHEN: Checking array length

      // THEN: Array contains 21 skills (complete model)
      expect(SKILLS).toHaveLength(21);
    });

    it('should have all required fields on each skill', () => {
      // GIVEN: SKILLS constant is imported

      // WHEN: Checking each skill object

      // THEN: All skills have required fields
      SKILLS.forEach((skill) => {
        expect(skill).toHaveProperty('id');
        expect(skill).toHaveProperty('name');
        expect(skill).toHaveProperty('description');
        expect(skill).toHaveProperty('category');
        expect(skill).toHaveProperty('iconName');
        expect(skill).toHaveProperty('isAvailable');

        // Field types
        expect(typeof skill.id).toBe('string');
        expect(typeof skill.name).toBe('string');
        expect(typeof skill.description).toBe('string');
        expect(typeof skill.category).toBe('string');
        expect(typeof skill.iconName).toBe('string');
        expect(typeof skill.isAvailable).toBe('boolean');

        // Non-empty strings
        expect(skill.id.length).toBeGreaterThan(0);
        expect(skill.name.length).toBeGreaterThan(0);
        expect(skill.description.length).toBeGreaterThan(0);
        expect(skill.iconName.length).toBeGreaterThan(0);
      });
    });

    it('should have unique IDs for all skills', () => {
      // GIVEN: SKILLS constant is imported

      // WHEN: Extracting all skill IDs
      const ids = SKILLS.map((skill) => skill.id);

      // THEN: All IDs are unique
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(21);
    });

    it('should have valid category for each skill', () => {
      // GIVEN: SKILLS constant is imported

      // WHEN: Checking categories

      // THEN: All categories are valid SkillCategory values
      const validCategories = Object.values(SkillCategory);

      SKILLS.forEach((skill) => {
        expect(validCategories).toContain(skill.category);
      });
    });
  });

  /**
   * AC4: MVP modules marked as available (4 skills)
   */
  describe('MVP modules availability', () => {
    it('should have exactly 4 MVP modules marked as available', () => {
      // GIVEN: SKILLS constant with isAvailable flags

      // WHEN: Filtering available skills
      const availableSkills = SKILLS.filter((skill) => skill.isAvailable);

      // THEN: Exactly 4 skills are available
      expect(availableSkills).toHaveLength(4);
    });

    it('should mark pattern-recognition as available', () => {
      // GIVEN: SKILLS constant

      // WHEN: Finding pattern-recognition skill
      const skill = SKILLS.find((s) => s.id === 'pattern-recognition');

      // THEN: Skill exists and is available
      expect(skill).toBeDefined();
      expect(skill?.isAvailable).toBe(true);
      expect(skill?.moduleId).toBe('pattern-recognition');
    });

    it('should mark color-discrimination as available', () => {
      // GIVEN: SKILLS constant

      // WHEN: Finding color-discrimination skill
      const skill = SKILLS.find((s) => s.id === 'color-discrimination');

      // THEN: Skill exists and is available
      expect(skill).toBeDefined();
      expect(skill?.isAvailable).toBe(true);
      expect(skill?.moduleId).toBe('color-discrimination');
    });

    it('should mark mental-rotation as available', () => {
      // GIVEN: SKILLS constant

      // WHEN: Finding mental-rotation skill
      const skill = SKILLS.find((s) => s.id === 'mental-rotation');

      // THEN: Skill exists and is available
      expect(skill).toBeDefined();
      expect(skill?.isAvailable).toBe(true);
      expect(skill?.moduleId).toBe('mental-rotation');
    });

    it('should mark visual-search as available', () => {
      // GIVEN: SKILLS constant

      // WHEN: Finding visual-search skill
      const skill = SKILLS.find((s) => s.id === 'visual-search');

      // THEN: Skill exists and is available
      expect(skill).toBeDefined();
      expect(skill?.isAvailable).toBe(true);
      expect(skill?.moduleId).toBe('visual-search');
    });

    it('should include moduleId for all available skills', () => {
      // GIVEN: SKILLS constant

      // WHEN: Filtering available skills
      const availableSkills = SKILLS.filter((skill) => skill.isAvailable);

      // THEN: All available skills have moduleId
      availableSkills.forEach((skill) => {
        expect(skill.moduleId).toBeDefined();
        expect(typeof skill.moduleId).toBe('string');
        expect(skill.moduleId!.length).toBeGreaterThan(0);
      });
    });
  });

  /**
   * AC4: Non-MVP modules marked as locked (17 skills)
   */
  describe('Non-MVP modules lock state', () => {
    it('should have exactly 17 modules marked as locked', () => {
      // GIVEN: SKILLS constant with isAvailable flags

      // WHEN: Filtering locked skills
      const lockedSkills = SKILLS.filter((skill) => !skill.isAvailable);

      // THEN: Exactly 17 skills are locked
      expect(lockedSkills).toHaveLength(17);
    });

    it('should mark edge-detection as locked', () => {
      // GIVEN: SKILLS constant

      // WHEN: Finding edge-detection skill
      const skill = SKILLS.find((s) => s.id === 'edge-detection');

      // THEN: Skill exists and is locked
      expect(skill).toBeDefined();
      expect(skill?.isAvailable).toBe(false);
    });

    it('should mark spatial-relations as locked', () => {
      // GIVEN: SKILLS constant

      // WHEN: Finding spatial-relations skill
      const skill = SKILLS.find((s) => s.id === 'spatial-relations');

      // THEN: Skill exists and is locked
      expect(skill).toBeDefined();
      expect(skill?.isAvailable).toBe(false);
    });

    it('should mark fine-motor as locked', () => {
      // GIVEN: SKILLS constant

      // WHEN: Finding fine-motor skill
      const skill = SKILLS.find((s) => s.id === 'fine-motor');

      // THEN: Skill exists and is locked
      expect(skill).toBeDefined();
      expect(skill?.isAvailable).toBe(false);
    });
  });

  /**
   * AC3: Skills grouped by category
   */
  describe('Category grouping', () => {
    it('should have skills in Visual Processing category', () => {
      // GIVEN: SKILLS constant

      // WHEN: Filtering by Visual Processing category
      const visualSkills = SKILLS.filter(
        (skill) => skill.category === SkillCategory.VisualProcessing
      );

      // THEN: At least 4 skills in this category
      expect(visualSkills.length).toBeGreaterThanOrEqual(4);
    });

    it('should have skills in Spatial Reasoning category', () => {
      // GIVEN: SKILLS constant

      // WHEN: Filtering by Spatial Reasoning category
      const spatialSkills = SKILLS.filter(
        (skill) => skill.category === SkillCategory.SpatialReasoning
      );

      // THEN: At least 4 skills in this category
      expect(spatialSkills.length).toBeGreaterThanOrEqual(4);
    });

    it('should have skills in Motor Skills category', () => {
      // GIVEN: SKILLS constant

      // WHEN: Filtering by Motor Skills category
      const motorSkills = SKILLS.filter(
        (skill) => skill.category === SkillCategory.MotorSkills
      );

      // THEN: At least 3 skills in this category
      expect(motorSkills.length).toBeGreaterThanOrEqual(3);
    });

    it('should have skills in Executive Function category', () => {
      // GIVEN: SKILLS constant

      // WHEN: Filtering by Executive Function category
      const executiveSkills = SKILLS.filter(
        (skill) => skill.category === SkillCategory.ExecutiveFunction
      );

      // THEN: At least 3 skills in this category
      expect(executiveSkills.length).toBeGreaterThanOrEqual(3);
    });

    it('should have skills in Memory category', () => {
      // GIVEN: SKILLS constant

      // WHEN: Filtering by Memory category
      const memorySkills = SKILLS.filter(
        (skill) => skill.category === SkillCategory.Memory
      );

      // THEN: At least 2 skills in this category
      expect(memorySkills.length).toBeGreaterThanOrEqual(2);
    });

    it('should have skills in Endurance & Focus category', () => {
      // GIVEN: SKILLS constant

      // WHEN: Filtering by Endurance & Focus category
      const enduranceSkills = SKILLS.filter(
        (skill) => skill.category === SkillCategory.EnduranceFocus
      );

      // THEN: At least 3 skills in this category
      expect(enduranceSkills.length).toBeGreaterThanOrEqual(3);
    });

    it('should have skills in Performance Psychology category', () => {
      // GIVEN: SKILLS constant

      // WHEN: Filtering by Performance Psychology category
      const psychologySkills = SKILLS.filter(
        (skill) => skill.category === SkillCategory.PerformancePsychology
      );

      // THEN: At least 2 skills in this category
      expect(psychologySkills.length).toBeGreaterThanOrEqual(2);
    });

    it('should distribute all 21 skills across categories', () => {
      // GIVEN: SKILLS constant

      // WHEN: Grouping by category
      const categories = Object.values(SkillCategory);
      let totalSkills = 0;

      categories.forEach((category) => {
        const skillsInCategory = SKILLS.filter((skill) => skill.category === category);
        totalSkills += skillsInCategory.length;
      });

      // THEN: All 21 skills are categorized
      expect(totalSkills).toBe(21);
    });
  });

  /**
   * Helper function: getSkillById
   */
  describe('getSkillById helper', () => {
    it('should return skill when valid ID is provided', () => {
      // GIVEN: Valid skill ID

      // WHEN: Calling getSkillById
      const skill = getSkillById('pattern-recognition');

      // THEN: Skill object is returned
      expect(skill).toBeDefined();
      expect(skill?.id).toBe('pattern-recognition');
      expect(skill?.name).toBe('Pattern Recognition');
    });

    it('should return undefined when invalid ID is provided', () => {
      // GIVEN: Invalid skill ID

      // WHEN: Calling getSkillById
      const skill = getSkillById('invalid-skill-id');

      // THEN: undefined is returned
      expect(skill).toBeUndefined();
    });

    it('should be case-sensitive for skill IDs', () => {
      // GIVEN: Skill ID with wrong case

      // WHEN: Calling getSkillById
      const skill = getSkillById('PATTERN-RECOGNITION');

      // THEN: undefined is returned (case-sensitive)
      expect(skill).toBeUndefined();
    });
  });

  /**
   * Helper function: getSkillsByCategory
   */
  describe('getSkillsByCategory helper', () => {
    it('should return all skills in Visual Processing category', () => {
      // GIVEN: Visual Processing category

      // WHEN: Calling getSkillsByCategory
      const skills = getSkillsByCategory(SkillCategory.VisualProcessing);

      // THEN: Array of skills is returned
      expect(skills.length).toBeGreaterThan(0);

      // All skills have correct category
      skills.forEach((skill) => {
        expect(skill.category).toBe(SkillCategory.VisualProcessing);
      });
    });

    it('should return all skills in Spatial Reasoning category', () => {
      // GIVEN: Spatial Reasoning category

      // WHEN: Calling getSkillsByCategory
      const skills = getSkillsByCategory(SkillCategory.SpatialReasoning);

      // THEN: Array of skills is returned
      expect(skills.length).toBeGreaterThan(0);

      // All skills have correct category
      skills.forEach((skill) => {
        expect(skill.category).toBe(SkillCategory.SpatialReasoning);
      });
    });

    it('should return empty array for category with no skills', () => {
      // GIVEN: Invalid category (edge case)

      // WHEN: Calling getSkillsByCategory with non-existent category
      const skills = getSkillsByCategory('NonExistentCategory' as SkillCategory);

      // THEN: Empty array is returned
      expect(skills).toEqual([]);
    });
  });

  /**
   * Helper function: getAvailableSkills
   */
  describe('getAvailableSkills helper', () => {
    it('should return only available skills (4 MVP modules)', () => {
      // GIVEN: Skills with isAvailable flag

      // WHEN: Calling getAvailableSkills
      const availableSkills = getAvailableSkills();

      // THEN: Exactly 4 skills are returned
      expect(availableSkills).toHaveLength(4);

      // All skills are marked as available
      availableSkills.forEach((skill) => {
        expect(skill.isAvailable).toBe(true);
      });
    });

    it('should include all MVP module IDs', () => {
      // GIVEN: MVP module IDs

      // WHEN: Calling getAvailableSkills
      const availableSkills = getAvailableSkills();
      const availableIds = availableSkills.map((s) => s.id);

      // THEN: All MVP modules are included
      expect(availableIds).toContain('pattern-recognition');
      expect(availableIds).toContain('color-discrimination');
      expect(availableIds).toContain('mental-rotation');
      expect(availableIds).toContain('visual-search');
    });

    it('should not include locked skills', () => {
      // GIVEN: Skills with isAvailable flag

      // WHEN: Calling getAvailableSkills
      const availableSkills = getAvailableSkills();

      // THEN: No locked skills are included
      const lockedSkillIds = ['edge-detection', 'spatial-relations', 'fine-motor'];
      const availableIds = availableSkills.map((s) => s.id);

      lockedSkillIds.forEach((lockedId) => {
        expect(availableIds).not.toContain(lockedId);
      });
    });
  });

  /**
   * SkillCategory enum
   */
  describe('SkillCategory enum', () => {
    it('should have all 7 categories defined', () => {
      // GIVEN: SkillCategory enum

      // WHEN: Getting all category values
      const categories = Object.values(SkillCategory);

      // THEN: Exactly 7 categories exist
      expect(categories).toHaveLength(7);
    });

    it('should include Visual Processing category', () => {
      // GIVEN: SkillCategory enum

      // WHEN: Checking for category

      // THEN: Category exists
      expect(SkillCategory.VisualProcessing).toBe('Visual Processing');
    });

    it('should include Spatial Reasoning category', () => {
      // GIVEN: SkillCategory enum

      // WHEN: Checking for category

      // THEN: Category exists
      expect(SkillCategory.SpatialReasoning).toBe('Spatial Reasoning');
    });

    it('should include Motor Skills category', () => {
      // GIVEN: SkillCategory enum

      // WHEN: Checking for category

      // THEN: Category exists
      expect(SkillCategory.MotorSkills).toBe('Motor Skills');
    });

    it('should include Executive Function category', () => {
      // GIVEN: SkillCategory enum

      // WHEN: Checking for category

      // THEN: Category exists
      expect(SkillCategory.ExecutiveFunction).toBe('Executive Function');
    });

    it('should include Memory category', () => {
      // GIVEN: SkillCategory enum

      // WHEN: Checking for category

      // THEN: Category exists
      expect(SkillCategory.Memory).toBe('Memory');
    });

    it('should include Endurance & Focus category', () => {
      // GIVEN: SkillCategory enum

      // WHEN: Checking for category

      // THEN: Category exists
      expect(SkillCategory.EnduranceFocus).toBe('Endurance & Focus');
    });

    it('should include Performance Psychology category', () => {
      // GIVEN: SkillCategory enum

      // WHEN: Checking for category

      // THEN: Category exists
      expect(SkillCategory.PerformancePsychology).toBe('Performance Psychology');
    });
  });
});
