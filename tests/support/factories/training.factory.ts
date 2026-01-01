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
  xp: number;
  sessionsCompleted: number;
  lastSessionAt: string;
  createdAt: string;
  updatedAt: string;
}

export const createSkillProgress = (
  overrides: Partial<SkillProgressData> = {}
): SkillProgressData => ({
  id: faker.string.uuid(),
  userId: faker.string.uuid(),
  skillId: 'pattern-recognition', // Default to MVP skill
  level: faker.number.int({ min: 1, max: 5 }),
  xp: faker.number.int({ min: 0, max: 500 }),
  sessionsCompleted: faker.number.int({ min: 0, max: 20 }),
  lastSessionAt: faker.date.recent({ days: 7 }).toISOString(),
  createdAt: faker.date.past({ years: 1 }).toISOString(),
  updatedAt: faker.date.recent({ days: 1 }).toISOString(),
  ...overrides,
});

/**
 * Assessment factory
 * Creates assessment data with recommendations
 */
export interface AssessmentData {
  id: string;
  userId: string;
  completedAt: string;
  overallScore: number;
  recommendations: string[]; // Array of skill IDs to recommend
  results: {
    skillId: string;
    score: number;
    percentile: number;
  }[];
  duration: number; // in seconds
}

export const createAssessment = (
  overrides: Partial<AssessmentData> = {}
): AssessmentData => ({
  id: faker.string.uuid(),
  userId: faker.string.uuid(),
  completedAt: faker.date.recent({ days: 30 }).toISOString(),
  overallScore: faker.number.int({ min: 50, max: 100 }),
  recommendations: ['pattern-recognition', 'mental-rotation'], // Default recommendations
  results: [
    {
      skillId: 'pattern-recognition',
      score: faker.number.int({ min: 40, max: 80 }),
      percentile: faker.number.int({ min: 20, max: 60 }),
    },
    {
      skillId: 'mental-rotation',
      score: faker.number.int({ min: 40, max: 80 }),
      percentile: faker.number.int({ min: 20, max: 60 }),
    },
  ],
  duration: faker.number.int({ min: 300, max: 1800 }), // 5-30 minutes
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
  return createAssessment({
    userId,
    recommendations: weakSkillIds,
    results: weakSkillIds.map((skillId) => ({
      skillId,
      score: faker.number.int({ min: 30, max: 60 }), // Low scores
      percentile: faker.number.int({ min: 10, max: 40 }), // Low percentiles
    })),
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
      xp: 0,
      sessionsCompleted: 0,
      lastSessionAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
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
      xp: faker.number.int({ min: 200, max: 1000 }),
      sessionsCompleted: faker.number.int({ min: 10, max: 50 }),
    })
  );
};
