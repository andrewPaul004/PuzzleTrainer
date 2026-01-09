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
  startedAt: Date;
  completedAt: Date;
  skillScores: Record<string, number>; // skillId -> score (0-100)
  weakestSkills: string[]; // Array of skillIds, sorted by weakness
  recommendations: string[]; // Array of recommended moduleIds
  synced: boolean;
}

export const createAssessment = (
  overrides: Partial<AssessmentData> = {}
): AssessmentData => {
  const completedAt = faker.date.recent({ days: 30 });
  const startedAt = new Date(completedAt.getTime() - 30 * 60 * 1000); // 30 minutes before completion
  return {
    id: faker.string.uuid(),
    userId: faker.string.uuid(),
    startedAt,
    completedAt,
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
  };
};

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

/**
 * RoundResult factory
 * Story 3.4: Session Completion & Scoring
 * Creates round result data for a session
 */
export interface RoundResultData {
  roundNumber: number;
  correct: boolean;
  responseTimeMs: number;
  userAnswer: string | null;
  correctAnswer: string;
  timedOut?: boolean;
}

export const createRoundResult = (
  overrides: Partial<RoundResultData> = {}
): RoundResultData => ({
  roundNumber: faker.number.int({ min: 1, max: 10 }),
  correct: faker.datatype.boolean(),
  responseTimeMs: faker.number.int({ min: 1000, max: 10000 }),
  userAnswer: `option-${faker.helpers.arrayElement(['a', 'b', 'c', 'd'])}`,
  correctAnswer: `option-${faker.helpers.arrayElement(['a', 'b', 'c', 'd'])}`,
  timedOut: false,
  ...overrides,
});

/**
 * Session factory
 * Story 3.4: Session Completion & Scoring
 * Creates session data with rounds
 */
export interface SessionData {
  id: string;
  userId: string;
  moduleId: string;
  skillId: string;
  difficulty: 'easy' | 'medium' | 'hard';
  startedAt: Date;
  completedAt: Date | null;
  durationMs: number;
  score: number;
  rounds: RoundResultData[];
  xpEarned: number;
  status: 'in_progress' | 'completed' | 'abandoned';
  synced: boolean;
}

export const createSession = (
  overrides: Partial<SessionData> = {}
): SessionData => {
  const difficulty = overrides.difficulty || faker.helpers.arrayElement(['easy', 'medium', 'hard'] as const);
  const isCompleted = overrides.status === 'completed' || faker.datatype.boolean();
  const score = overrides.score ?? faker.number.int({ min: 0, max: 100 });
  const xpEarned = overrides.xpEarned ?? Math.round(10 + (score / 100) * 40);

  return {
    id: faker.string.uuid(),
    userId: faker.string.uuid(),
    moduleId: 'pattern-recognition',
    skillId: 'pattern-recognition',
    difficulty,
    startedAt: faker.date.recent({ days: 1 }),
    completedAt: isCompleted ? faker.date.recent({ days: 1 }) : null,
    durationMs: faker.number.int({ min: 60000, max: 600000 }), // 1-10 minutes
    score,
    rounds: [],
    xpEarned,
    status: isCompleted ? 'completed' : 'in_progress',
    synced: false,
    ...overrides,
  };
};

/**
 * Creates session with full round results
 */
export const createCompletedSession = (
  userId: string,
  moduleId: string,
  correctRounds: number = 7
): SessionData => {
  const rounds: RoundResultData[] = [];

  for (let i = 1; i <= 10; i++) {
    const isCorrect = i <= correctRounds;
    rounds.push(
      createRoundResult({
        roundNumber: i,
        correct: isCorrect,
        userAnswer: isCorrect ? 'option-a' : 'option-b',
        correctAnswer: 'option-a',
        responseTimeMs: faker.number.int({ min: 2000, max: 8000 }),
      })
    );
  }

  const score = (correctRounds / 10) * 100;
  const xpEarned = Math.round(10 + (score / 100) * 40);

  return createSession({
    userId,
    moduleId,
    skillId: moduleId,
    status: 'completed',
    completedAt: new Date(),
    rounds,
    score,
    xpEarned,
  });
};

/**
 * Creates high-scoring session (>80%)
 */
export const createHighScoreSession = (
  userId: string,
  moduleId: string
): SessionData => {
  return createCompletedSession(userId, moduleId, 9); // 90% score
};

/**
 * Creates low-scoring session (<50%)
 */
export const createLowScoreSession = (
  userId: string,
  moduleId: string
): SessionData => {
  return createCompletedSession(userId, moduleId, 4); // 40% score
};
