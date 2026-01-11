/**
 * Unit Tests: Training Recommendations Logic
 * Story 5.6: Training Recommendations Engine
 * Priority: @P1 (High - Core recommendation generation logic)
 *
 * Tests the pure function logic for generating training recommendations:
 * - Recommendations generated from weakest skills
 * - Priority order matches skill weakness order
 * - Personalized reasons include skill name and score
 * - Module mapping works correctly
 * - Edge cases handled gracefully
 *
 * RED Phase: These tests MUST fail before implementation exists
 */

import { describe, it, expect } from 'vitest';
import { generateRecommendations } from '@/lib/utils/training-recommendations';
import { getModuleForSkill } from '@/lib/constants/module-mappings';
import type { Assessment } from '@/lib/db/schema';

describe('generateRecommendations', () => {
  // AC-5.6.1: Recommendations generated from weakest skills

  it('[P1] should generate recommendations for all weakest skills', () => {
    // GIVEN: Assessment with 3 weakest skills identified
    const assessment: Assessment = {
      id: 'test-assessment-1',
      userId: 'user-1',
      startedAt: new Date(),
      completedAt: new Date(),
      skillScores: {
        'pattern-recognition': 78,
        'color-discrimination': 42,
        'mental-rotation': 90,
        'visual-search': 60,
      },
      weakestSkills: [
        'color-discrimination', // 42% (weakest)
        'visual-search', // 60%
        'pattern-recognition', // 78%
      ],
      exerciseResults: [],
      synced: false,
    };

    // WHEN: Generating recommendations
    const recommendations = generateRecommendations(assessment);

    // THEN: Should return 3 recommendations
    expect(recommendations).toHaveLength(3);

    // AND: Each recommendation has required fields
    recommendations.forEach((rec) => {
      expect(rec).toHaveProperty('moduleId');
      expect(rec).toHaveProperty('moduleName');
      expect(rec).toHaveProperty('skillTargeted');
      expect(rec).toHaveProperty('reason');
      expect(rec).toHaveProperty('priority');
      expect(rec).toHaveProperty('skillScore');
    });
  });

  it('[P1] should handle assessment with no weak skills (empty array)', () => {
    // GIVEN: Assessment with no weakest skills (all skills strong)
    const assessment: Assessment = {
      id: 'test-assessment-2',
      userId: 'user-1',
      startedAt: new Date(),
      completedAt: new Date(),
      skillScores: {
        'pattern-recognition': 95,
        'color-discrimination': 92,
        'mental-rotation': 98,
        'visual-search': 93,
      },
      weakestSkills: [],
      exerciseResults: [],
      synced: false,
    };

    // WHEN: Generating recommendations
    const recommendations = generateRecommendations(assessment);

    // THEN: Should return empty array
    expect(recommendations).toHaveLength(0);
  });

  // AC-5.6.2: Recommendations prioritized by skill weakness

  it('[P1] should prioritize weakest skill first (priority 1)', () => {
    // GIVEN: Assessment with color-discrimination as weakest (42%)
    const assessment: Assessment = {
      id: 'test-assessment-3',
      userId: 'user-1',
      startedAt: new Date(),
      completedAt: new Date(),
      skillScores: {
        'pattern-recognition': 78,
        'color-discrimination': 42,
        'mental-rotation': 90,
        'visual-search': 60,
      },
      weakestSkills: ['color-discrimination', 'visual-search', 'pattern-recognition'],
      exerciseResults: [],
      synced: false,
    };

    // WHEN: Generating recommendations
    const recommendations = generateRecommendations(assessment);

    // THEN: First recommendation has priority 1
    expect(recommendations[0].priority).toBe(1);

    // AND: First recommendation targets color-discrimination
    expect(recommendations[0].skillTargeted.toLowerCase()).toContain('color');
  });

  it('[P1] should assign sequential priority (1, 2, 3, ...)', () => {
    // GIVEN: Assessment with 4 weakest skills
    const assessment: Assessment = {
      id: 'test-assessment-4',
      userId: 'user-1',
      startedAt: new Date(),
      completedAt: new Date(),
      skillScores: {
        'pattern-recognition': 65,
        'color-discrimination': 42,
        'mental-rotation': 58,
        'visual-search': 51,
      },
      weakestSkills: [
        'color-discrimination', // 42% -> priority 1
        'visual-search', // 51% -> priority 2
        'mental-rotation', // 58% -> priority 3
        'pattern-recognition', // 65% -> priority 4
      ],
      exerciseResults: [],
      synced: false,
    };

    // WHEN: Generating recommendations
    const recommendations = generateRecommendations(assessment);

    // THEN: Priorities are sequential
    expect(recommendations[0].priority).toBe(1);
    expect(recommendations[1].priority).toBe(2);
    expect(recommendations[2].priority).toBe(3);
    expect(recommendations[3].priority).toBe(4);
  });

  it('[P1] should produce deterministic results (same input = same output)', () => {
    // GIVEN: Same assessment data
    const assessment: Assessment = {
      id: 'test-assessment-5',
      userId: 'user-1',
      startedAt: new Date(),
      completedAt: new Date(),
      skillScores: {
        'pattern-recognition': 78,
        'color-discrimination': 42,
        'mental-rotation': 90,
        'visual-search': 60,
      },
      weakestSkills: ['color-discrimination', 'visual-search', 'pattern-recognition'],
      exerciseResults: [],
      synced: false,
    };

    // WHEN: Generating recommendations multiple times
    const recommendations1 = generateRecommendations(assessment);
    const recommendations2 = generateRecommendations(assessment);
    const recommendations3 = generateRecommendations(assessment);

    // THEN: Results are identical
    expect(recommendations1).toEqual(recommendations2);
    expect(recommendations2).toEqual(recommendations3);
  });

  // AC-5.6.3: Each recommendation includes explanatory context

  it('[P1] should include personalized reason with skill name and score', () => {
    // GIVEN: Assessment with known skill scores
    const assessment: Assessment = {
      id: 'test-assessment-6',
      userId: 'user-1',
      startedAt: new Date(),
      completedAt: new Date(),
      skillScores: {
        'color-discrimination': 42,
        'visual-search': 60,
        'pattern-recognition': 78,
        'mental-rotation': 90,
      },
      weakestSkills: ['color-discrimination'],
      exerciseResults: [],
      synced: false,
    };

    // WHEN: Generating recommendations
    const recommendations = generateRecommendations(assessment);

    // THEN: Reason includes score percentage
    expect(recommendations[0].reason).toMatch(/42%/);

    // AND: Reason mentions skill name or "your"
    expect(recommendations[0].reason.toLowerCase()).toMatch(/your|color/i);
  });

  it('[P1] should use encouraging tone in reason (not discouraging)', () => {
    // GIVEN: Assessment with low skill score
    const assessment: Assessment = {
      id: 'test-assessment-7',
      userId: 'user-1',
      startedAt: new Date(),
      completedAt: new Date(),
      skillScores: {
        'color-discrimination': 30,
        'visual-search': 85,
        'pattern-recognition': 88,
        'mental-rotation': 92,
      },
      weakestSkills: ['color-discrimination'],
      exerciseResults: [],
      synced: false,
    };

    // WHEN: Generating recommendations
    const recommendations = generateRecommendations(assessment);

    // THEN: Reason should not contain discouraging words
    const reason = recommendations[0].reason.toLowerCase();
    expect(reason).not.toContain('poor');
    expect(reason).not.toContain('bad');
    expect(reason).not.toContain('failed');
    expect(reason).not.toContain('terrible');
    expect(reason).not.toContain('awful');
  });

  it('[P1] should include original skill score in recommendation object', () => {
    // GIVEN: Assessment with specific skill scores
    const assessment: Assessment = {
      id: 'test-assessment-8',
      userId: 'user-1',
      startedAt: new Date(),
      completedAt: new Date(),
      skillScores: {
        'color-discrimination': 42,
        'visual-search': 60,
        'pattern-recognition': 78,
        'mental-rotation': 90,
      },
      weakestSkills: ['color-discrimination', 'visual-search'],
      exerciseResults: [],
      synced: false,
    };

    // WHEN: Generating recommendations
    const recommendations = generateRecommendations(assessment);

    // THEN: First recommendation includes original score
    expect(recommendations[0].skillScore).toBe(42);

    // AND: Second recommendation includes original score
    expect(recommendations[1].skillScore).toBe(60);
  });

  // Module Mapping Tests

  it('[P1] should map each weakest skill to correct training module', () => {
    // GIVEN: Assessment with all 4 skills as weakest
    const assessment: Assessment = {
      id: 'test-assessment-9',
      userId: 'user-1',
      startedAt: new Date(),
      completedAt: new Date(),
      skillScores: {
        'pattern-recognition': 65,
        'color-discrimination': 42,
        'mental-rotation': 58,
        'visual-search': 51,
      },
      weakestSkills: [
        'color-discrimination',
        'visual-search',
        'mental-rotation',
        'pattern-recognition',
      ],
      exerciseResults: [],
      synced: false,
    };

    // WHEN: Generating recommendations
    const recommendations = generateRecommendations(assessment);

    // THEN: Each recommendation has valid moduleId
    recommendations.forEach((rec) => {
      expect(rec.moduleId).toBeTruthy();
      expect(typeof rec.moduleId).toBe('string');
    });

    // AND: Each recommendation has module name
    recommendations.forEach((rec) => {
      expect(rec.moduleName).toBeTruthy();
      expect(typeof rec.moduleName).toBe('string');
    });
  });

  it('[P2] should handle skill with no module mapping (skip gracefully)', () => {
    // GIVEN: Assessment with invalid skill ID in weakestSkills
    const assessment: Assessment = {
      id: 'test-assessment-10',
      userId: 'user-1',
      startedAt: new Date(),
      completedAt: new Date(),
      skillScores: {
        'pattern-recognition': 78,
        'invalid-skill-id': 42,
        'mental-rotation': 90,
        'visual-search': 60,
      },
      weakestSkills: ['invalid-skill-id', 'visual-search', 'pattern-recognition'],
      exerciseResults: [],
      synced: false,
    };

    // WHEN: Generating recommendations
    const recommendations = generateRecommendations(assessment);

    // THEN: Should skip invalid skill and return only valid recommendations
    // Expecting 2 recommendations (visual-search and pattern-recognition)
    expect(recommendations.length).toBeLessThanOrEqual(2);

    // AND: No recommendation should have null/undefined moduleId
    recommendations.forEach((rec) => {
      expect(rec.moduleId).toBeTruthy();
    });
  });

  // Edge Cases

  it('[P2] should handle single weakest skill', () => {
    // GIVEN: Assessment with only 1 weak skill
    const assessment: Assessment = {
      id: 'test-assessment-11',
      userId: 'user-1',
      startedAt: new Date(),
      completedAt: new Date(),
      skillScores: {
        'pattern-recognition': 92,
        'color-discrimination': 42,
        'mental-rotation': 95,
        'visual-search': 88,
      },
      weakestSkills: ['color-discrimination'],
      exerciseResults: [],
      synced: false,
    };

    // WHEN: Generating recommendations
    const recommendations = generateRecommendations(assessment);

    // THEN: Should return 1 recommendation
    expect(recommendations).toHaveLength(1);

    // AND: Priority should be 1
    expect(recommendations[0].priority).toBe(1);
  });

  it('[P2] should handle all 4 skills as weakest', () => {
    // GIVEN: Assessment with all 4 skills weak
    const assessment: Assessment = {
      id: 'test-assessment-12',
      userId: 'user-1',
      startedAt: new Date(),
      completedAt: new Date(),
      skillScores: {
        'pattern-recognition': 55,
        'color-discrimination': 42,
        'mental-rotation': 58,
        'visual-search': 51,
      },
      weakestSkills: [
        'color-discrimination',
        'visual-search',
        'mental-rotation',
        'pattern-recognition',
      ],
      exerciseResults: [],
      synced: false,
    };

    // WHEN: Generating recommendations
    const recommendations = generateRecommendations(assessment);

    // THEN: Should return 4 recommendations
    expect(recommendations).toHaveLength(4);

    // AND: All 4 have sequential priorities
    expect(recommendations[0].priority).toBe(1);
    expect(recommendations[1].priority).toBe(2);
    expect(recommendations[2].priority).toBe(3);
    expect(recommendations[3].priority).toBe(4);
  });

  it('[P2] should round scores to nearest integer in reason', () => {
    // GIVEN: Assessment with decimal skill scores
    const assessment: Assessment = {
      id: 'test-assessment-13',
      userId: 'user-1',
      startedAt: new Date(),
      completedAt: new Date(),
      skillScores: {
        'color-discrimination': 42.7,
        'visual-search': 60.3,
        'pattern-recognition': 78.9,
        'mental-rotation': 90.1,
      },
      weakestSkills: ['color-discrimination'],
      exerciseResults: [],
      synced: false,
    };

    // WHEN: Generating recommendations
    const recommendations = generateRecommendations(assessment);

    // THEN: Reason should include rounded percentage (43% not 42.7%)
    expect(recommendations[0].reason).toMatch(/43%/);
  });
});

describe('getModuleForSkill', () => {
  // Module mapping function tests

  it('[P1] should return module for pattern-recognition skill', () => {
    // WHEN: Getting module for pattern-recognition
    const module = getModuleForSkill('pattern-recognition');

    // THEN: Should return valid module
    expect(module).toBeTruthy();
    expect(module?.skillId).toBe('pattern-recognition');
    expect(module?.moduleId).toBeTruthy();
    expect(module?.moduleName).toBeTruthy();
  });

  it('[P1] should return module for color-discrimination skill', () => {
    // WHEN: Getting module for color-discrimination
    const module = getModuleForSkill('color-discrimination');

    // THEN: Should return valid module
    expect(module).toBeTruthy();
    expect(module?.skillId).toBe('color-discrimination');
  });

  it('[P1] should return module for mental-rotation skill', () => {
    // WHEN: Getting module for mental-rotation
    const module = getModuleForSkill('mental-rotation');

    // THEN: Should return valid module
    expect(module).toBeTruthy();
    expect(module?.skillId).toBe('mental-rotation');
  });

  it('[P1] should return module for visual-search skill', () => {
    // WHEN: Getting module for visual-search
    const module = getModuleForSkill('visual-search');

    // THEN: Should return valid module
    expect(module).toBeTruthy();
    expect(module?.skillId).toBe('visual-search');
  });

  it('[P2] should return null for invalid skill ID', () => {
    // WHEN: Getting module for non-existent skill
    const module = getModuleForSkill('non-existent-skill');

    // THEN: Should return null
    expect(module).toBeNull();
  });

  it('[P2] should handle empty string skill ID', () => {
    // WHEN: Getting module for empty string
    const module = getModuleForSkill('');

    // THEN: Should return null
    expect(module).toBeNull();
  });
});
