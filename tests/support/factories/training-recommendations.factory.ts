/**
 * Training Recommendations Factories
 * Story 5.6: Training Recommendations Engine
 *
 * Provides test data for TrainingRecommendation entities and Assessments with recommendations
 * Uses consistent patterns for deterministic testing
 */

import type { Assessment } from '@/lib/db/schema';
import type { TrainingRecommendation } from '@/lib/utils/training-recommendations';

/**
 * Factory: createTrainingRecommendation
 * Creates a test TrainingRecommendation with sensible defaults
 */
export const createTrainingRecommendation = (
  overrides: Partial<TrainingRecommendation> = {}
): TrainingRecommendation => ({
  moduleId: 'pattern-recognition',
  moduleName: 'Pattern Recognition',
  skillTargeted: 'Pattern Recognition',
  reason: 'Your pattern recognition scored 65%',
  priority: 1,
  skillScore: 65,
  ...overrides,
});

/**
 * Factory: createRecommendationsForWeakSkills
 * Creates recommendations based on weak skill distribution
 */
export const createRecommendationsForWeakSkills = (
  weakSkills: Array<{ skillId: string; score: number }>
): TrainingRecommendation[] => {
  const skillToModuleMap: Record<string, { name: string; displayName: string }> = {
    'pattern-recognition': {
      name: 'pattern-recognition',
      displayName: 'Pattern Recognition',
    },
    'color-discrimination': {
      name: 'color-discrimination',
      displayName: 'Color Discrimination',
    },
    'mental-rotation': { name: 'mental-rotation', displayName: 'Mental Rotation' },
    'visual-search': { name: 'visual-search', displayName: 'Visual Search' },
  };

  return weakSkills.map((skill, index) => {
    const moduleInfo = skillToModuleMap[skill.skillId];
    return {
      moduleId: moduleInfo.name,
      moduleName: moduleInfo.displayName,
      skillTargeted: moduleInfo.displayName,
      reason: `Your ${moduleInfo.displayName.toLowerCase()} scored ${Math.round(skill.score)}%`,
      priority: index + 1,
      skillScore: skill.score,
    };
  });
};

/**
 * Factory: createAssessmentWithRecommendations
 * Creates complete Assessment with recommendations array
 */
export const createAssessmentWithRecommendations = (
  overrides: Partial<Assessment> = {}
): Assessment => {
  const baseAssessment: Assessment = {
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
    weakestSkills: ['color-discrimination', 'visual-search', 'pattern-recognition'],
    exerciseResults: [],
    synced: false,
    recommendations: [
      {
        moduleId: 'color-discrimination',
        moduleName: 'Color Discrimination',
        skillTargeted: 'Color Discrimination',
        reason: 'Your color discrimination scored 42%',
        priority: 1,
        skillScore: 42,
      },
      {
        moduleId: 'visual-search',
        moduleName: 'Visual Search',
        skillTargeted: 'Visual Search',
        reason: 'Your visual search scored 60%',
        priority: 2,
        skillScore: 60,
      },
      {
        moduleId: 'pattern-recognition',
        moduleName: 'Pattern Recognition',
        skillTargeted: 'Pattern Recognition',
        reason: 'Your pattern recognition scored 78%',
        priority: 3,
        skillScore: 78,
      },
    ],
    ...overrides,
  };

  return baseAssessment;
};

/**
 * Factory: createAssessmentWithTopRecommendation
 * Creates Assessment with specific skill as top (priority 1) recommendation
 */
export const createAssessmentWithTopRecommendation = (
  skillId: string,
  score: number
): Assessment => {
  const skillToModuleMap: Record<string, { name: string; displayName: string }> = {
    'pattern-recognition': {
      name: 'pattern-recognition',
      displayName: 'Pattern Recognition',
    },
    'color-discrimination': {
      name: 'color-discrimination',
      displayName: 'Color Discrimination',
    },
    'mental-rotation': { name: 'mental-rotation', displayName: 'Mental Rotation' },
    'visual-search': { name: 'visual-search', displayName: 'Visual Search' },
  };

  const moduleInfo = skillToModuleMap[skillId];

  return {
    id: `test-assessment-${skillId}`,
    userId: 'user-1',
    startedAt: new Date(),
    completedAt: new Date(),
    skillScores: {
      [skillId]: score,
    },
    weakestSkills: [skillId],
    exerciseResults: [],
    synced: false,
    recommendations: [
      {
        moduleId: moduleInfo.name,
        moduleName: moduleInfo.displayName,
        skillTargeted: moduleInfo.displayName,
        reason: `Your ${moduleInfo.displayName.toLowerCase()} scored ${Math.round(score)}%`,
        priority: 1,
        skillScore: score,
      },
    ],
  };
};

/**
 * Factory: createAssessmentWithNoRecommendations
 * Creates Assessment with no recommendations (all skills strong)
 */
export const createAssessmentWithNoRecommendations = (): Assessment => ({
  id: 'test-assessment-no-recommendations',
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
  recommendations: [],
});

/**
 * Factory: createAssessmentWithAllSkillsRecommended
 * Creates Assessment with all 4 skills as recommendations
 */
export const createAssessmentWithAllSkillsRecommended = (): Assessment => ({
  id: 'test-assessment-all-skills',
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
  recommendations: [
    {
      moduleId: 'color-discrimination',
      moduleName: 'Color Discrimination',
      skillTargeted: 'Color Discrimination',
      reason: 'Your color discrimination scored 42%',
      priority: 1,
      skillScore: 42,
    },
    {
      moduleId: 'visual-search',
      moduleName: 'Visual Search',
      skillTargeted: 'Visual Search',
      reason: 'Your visual search scored 51%',
      priority: 2,
      skillScore: 51,
    },
    {
      moduleId: 'mental-rotation',
      moduleName: 'Mental Rotation',
      skillTargeted: 'Mental Rotation',
      reason: 'Your mental rotation scored 58%',
      priority: 3,
      skillScore: 58,
    },
    {
      moduleId: 'pattern-recognition',
      moduleName: 'Pattern Recognition',
      skillTargeted: 'Pattern Recognition',
      reason: 'Your pattern recognition scored 65%',
      priority: 4,
      skillScore: 65,
    },
  ],
});

/**
 * Helper: createMultipleAssessmentsWithRecommendations
 * Creates multiple assessments with different completion dates
 */
export const createMultipleAssessmentsWithRecommendations = (
  count: number,
  userId: string = 'user-1'
): Assessment[] =>
  Array.from({ length: count }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (count - i - 1)); // Spread across past days

    return createAssessmentWithRecommendations({
      id: `test-assessment-${i + 1}`,
      userId,
      completedAt: date,
    });
  });
