/**
 * Database Entity Factories
 * Provides test data for Dexie database entities
 * Story 1.4: Dexie Database Setup & Schema
 */

/**
 * Factory: createUser
 * Creates a test User entity with sensible defaults
 */
export const createUser = (overrides: Partial<any> = {}): any => ({
  id: crypto.randomUUID(),
  email: `user-${Date.now()}@example.com`,
  displayName: `Test User ${Date.now()}`,
  createdAt: new Date(),
  lastSyncedAt: null,
  ...overrides,
});

/**
 * Factory: createSession
 * Creates a test Session entity with sensible defaults
 */
export const createSession = (overrides: Partial<any> = {}): any => ({
  id: crypto.randomUUID(),
  userId: crypto.randomUUID(),
  moduleId: 'pattern-recognition',
  skillId: 'fragment-matching',
  difficulty: 'medium',
  startedAt: new Date(),
  completedAt: null,
  status: 'in_progress',
  durationMs: 0,
  score: 0,
  rounds: [],
  xpEarned: 0,
  synced: false,
  ...overrides,
});

/**
 * Factory: createAssessment
 * Creates a test Assessment entity with sensible defaults
 */
export const createAssessment = (overrides: Partial<any> = {}): any => ({
  id: crypto.randomUUID(),
  userId: crypto.randomUUID(),
  completedAt: new Date(),
  skillScores: {
    'pattern-recognition': 75,
    'spatial-memory': 80,
    'speed-accuracy': 70,
  },
  weakestSkills: ['speed-accuracy'],
  recommendations: ['Focus on speed training'],
  synced: false,
  ...overrides,
});

/**
 * Factory: createSkillProgress
 * Creates a test SkillProgress entity with sensible defaults
 */
export const createSkillProgress = (overrides: Partial<any> = {}): any => ({
  id: crypto.randomUUID(),
  userId: crypto.randomUUID(),
  skillId: 'pattern-recognition',
  level: 1,
  sessionsCompleted: 0,
  lastTrainedAt: new Date(),
  recordedAt: new Date(),
  synced: false,
  ...overrides,
});

/**
 * Factory: createAchievement
 * Creates a test Achievement entity with sensible defaults
 */
export const createAchievement = (overrides: Partial<any> = {}): any => ({
  id: crypto.randomUUID(),
  userId: crypto.randomUUID(),
  achievementId: 'first-session',
  earnedAt: new Date(),
  synced: false,
  ...overrides,
});

/**
 * Factory: createSyncOperation
 * Creates a test SyncOperation entity with sensible defaults
 */
export const createSyncOperation = (overrides: Partial<any> = {}): any => ({
  id: crypto.randomUUID(),
  operation: 'create',
  table: 'sessions',
  recordId: crypto.randomUUID(),
  payload: {},
  createdAt: new Date(),
  attempts: 0,
  ...overrides,
});

/**
 * Factory: createRoundResult
 * Creates a test RoundResult for Session.rounds array
 */
export const createRoundResult = (overrides: Partial<any> = {}): any => ({
  roundNumber: 1,
  correct: true,
  responseTimeMs: 5000,
  timestamp: new Date(),
  ...overrides,
});

/**
 * Helper: createUsers
 * Creates multiple User entities
 */
export const createUsers = (count: number): any[] =>
  Array.from({ length: count }, () => createUser());

/**
 * Helper: createSessions
 * Creates multiple Session entities
 */
export const createSessions = (count: number, userId?: string): any[] =>
  Array.from({ length: count }, () =>
    createSession(userId ? { userId } : {})
  );

/**
 * Helper: createAssessments
 * Creates multiple Assessment entities
 */
export const createAssessments = (count: number, userId?: string): any[] =>
  Array.from({ length: count }, () =>
    createAssessment(userId ? { userId } : {})
  );
