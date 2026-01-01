/**
 * Factory functions for training-related test data
 * Story 3.1: Training Module Browser
 *
 * Factories for:
 * - Skill progress data
 * - Assessment with recommendations
 * - Training session results
 */

import { faker } from '@faker-js/faker';

/**
 * SkillProgress factory
 * Creates skill progress data for a user
 */
export interface SkillProgressData {
  id: string;
  userId: string;
  skillId: string;
  level: number;
  sessionsCompleted: number;
  lastTrainedAt: Date;
  recordedAt: Date;
  synced: boolean;
}

export const createSkillProgress = (
  overrides: Partial<SkillProgressData> = {}
): SkillProgressData => ({
  id: faker.string.uuid(),
  userId: faker.string.uuid(),
  skillId: 'pattern-recognition', // Default to MVP skill
  level: faker.number.int({ min: 1, max: 5 }),
  sessionsCompleted: faker.number.int({ min: 0, max: 20 }),
  lastTrainedAt: faker.date.recent({ days: 7 }),
  recordedAt: faker.date.recent({ days: 1 }),
  synced: false,
  ...overrides,
});

/**
 * Assessment factory
 * Creates assessment data with recommendations
 */
export interface AssessmentData {
  id: string;
  userId: string;
  completedAt: Date;
  skillScores: Record<string, number>; // skillId -> score (0-100)
  weakestSkills: string[]; // Array of skillIds, sorted by weakness
  recommendations: string[]; // Array of recommended moduleIds
  synced: boolean;
}

export const createAssessment = (
  overrides: Partial<AssessmentData> = {}
): AssessmentData => ({
  id: faker.string.uuid(),
  userId: faker.string.uuid(),
  completedAt: faker.date.recent({ days: 30 }),
  skillScores: {
    'pattern-recognition': faker.number.int({ min: 40, max: 80 }),
    'mental-rotation': faker.number.int({ min: 40, max: 80 }),
    'color-discrimination': faker.number.int({ min: 50, max: 90 }),
    'visual-search': faker.number.int({ min: 50, max: 90 }),
  },
  weakestSkills: ['pattern-recognition', 'mental-rotation'],
  recommendations: ['pattern-recognition', 'mental-rotation'], // Default recommendations
  synced: false,
  ...overrides,
});

/**
 * Creates multiple skill progress records for a user
 */
export const createSkillProgressForUser = (
  userId: string,
  skillIds: string[],
  overrides: Partial<SkillProgressData> = {}
): SkillProgressData[] => {
  return skillIds.map((skillId) =>
    createSkillProgress({
      userId,
      skillId,
      ...overrides,
    })
  );
};

/**
 * Creates assessment with specific weak skills (for recommendation testing)
 */
export const createAssessmentWithWeakSkills = (
  userId: string,
  weakSkillIds: string[]
): AssessmentData => {
  const skillScores: Record<string, number> = {};
  weakSkillIds.forEach((skillId) => {
    skillScores[skillId] = faker.number.int({ min: 30, max: 60 }); // Low scores
  });

  return createAssessment({
    userId,
    skillScores,
    weakestSkills: weakSkillIds,
    recommendations: weakSkillIds,
  });
};

/**
 * Creates complete progress data for first-time user (all skills level 1, 0 progress)
 */
export const createFirstTimeUserProgress = (userId: string): SkillProgressData[] => {
  const allSkillIds = [
    // Visual Processing
    'pattern-recognition',
    'color-discrimination',
    'edge-detection',
    'contrast-sensitivity',
    // Spatial Reasoning
    'mental-rotation',
    'spatial-relations',
    'depth-perception',
    'perspective-taking',
    // Motor Skills
    'fine-motor',
    'hand-eye-coordination',
    'bimanual-coordination',
    // Executive Function
    'working-memory',
    'planning',
    'decision-making',
    // Memory
    'visual-memory',
    'procedural-memory',
    // Endurance & Focus
    'visual-search',
    'sustained-attention',
    'fatigue-resistance',
    // Performance Psychology
    'stress-management',
    'flow-state',
  ];

  return allSkillIds.map((skillId) =>
    createSkillProgress({
      userId,
      skillId,
      level: 1,
      sessionsCompleted: 0,
      lastTrainedAt: new Date(),
      recordedAt: new Date(),
      synced: false,
    })
  );
};

/**
 * Creates advanced user progress (higher levels, more sessions)
 */
export const createAdvancedUserProgress = (
  userId: string,
  skillIds: string[]
): SkillProgressData[] => {
  return skillIds.map((skillId) =>
    createSkillProgress({
      userId,
      skillId,
      level: faker.number.int({ min: 3, max: 10 }),
      sessionsCompleted: faker.number.int({ min: 10, max: 50 }),
    })
  );
};
