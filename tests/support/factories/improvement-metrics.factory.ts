/**
 * Data Factory: Improvement Metrics Testing (Story 6.6)
 *
 * Provides factory functions for creating improvement metrics test data.
 * Includes helpers for generating sessions with score/time patterns,
 * personal bests, and baseline/current averages.
 *
 * Uses @faker-js/faker for random data generation with override support.
 */

import { faker } from '@faker-js/faker';
import type { Session, RoundResult } from '@/lib/db/schema';

/**
 * Create a session with specific score and response time
 * @param overrides - Optional fields to override defaults
 * @returns Session object
 */
export const createSessionWithMetrics = (overrides: Partial<Session> = {}): Session => {
  const score = overrides.score ?? faker.number.int({ min: 0, max: 100 });
  const avgResponseTimeMs = overrides.rounds?.[0]?.responseTimeMs ?? faker.number.int({ min: 2000, max: 8000 });

  // Generate 10 rounds with consistent response time pattern
  const rounds: RoundResult[] = Array.from({ length: 10 }, (_, i) => ({
    roundNumber: i + 1,
    correct: i < Math.floor(score / 10), // Correct based on score
    responseTimeMs: avgResponseTimeMs + faker.number.int({ min: -500, max: 500 }),
    timestamp: new Date(),
  }));

  return {
    id: faker.string.uuid(),
    userId: faker.string.uuid(),
    moduleId: faker.helpers.arrayElement(['color-discrimination', 'mental-rotation', 'visual-search', 'pattern-recognition']),
    skillId: faker.string.uuid(),
    difficulty: faker.helpers.arrayElement(['easy', 'medium', 'hard'] as const),
    startedAt: faker.date.recent({ days: 30 }),
    completedAt: faker.date.recent({ days: 30 }),
    status: 'completed' as const,
    durationMs: faker.number.int({ min: 60000, max: 300000 }), // 1-5 minutes
    score,
    rounds,
    xpEarned: Math.floor(10 + (score * 0.4)), // XP formula from Story 3.4
    synced: false,
    ...overrides,
  };
};

/**
 * Create sessions with baseline and current improvement pattern
 * @param userId - User ID for sessions
 * @param skillId - Skill ID for sessions
 * @param baselineAvg - Average score for first 5 sessions (baseline)
 * @param currentAvg - Average score for last 5 sessions (current)
 * @returns Array of 10 Session objects (5 baseline + 5 current)
 */
export const createImprovementSessions = (
  userId: string,
  skillId: string,
  baselineAvg: number,
  currentAvg: number
): Session[] => {
  const sessions: Session[] = [];
  const today = new Date();

  // Create 5 baseline sessions (oldest)
  for (let i = 9; i >= 5; i--) {
    const sessionDate = new Date(today);
    sessionDate.setDate(sessionDate.getDate() - i);
    const score = baselineAvg + faker.number.int({ min: -5, max: 5 }); // Variance around avg
    sessions.push(
      createSessionWithMetrics({
        userId,
        skillId,
        completedAt: sessionDate,
        score: Math.max(0, Math.min(100, score)), // Clamp 0-100
      })
    );
  }

  // Create 5 current sessions (most recent)
  for (let i = 4; i >= 0; i--) {
    const sessionDate = new Date(today);
    sessionDate.setDate(sessionDate.getDate() - i);
    const score = currentAvg + faker.number.int({ min: -5, max: 5 }); // Variance around avg
    sessions.push(
      createSessionWithMetrics({
        userId,
        skillId,
        completedAt: sessionDate,
        score: Math.max(0, Math.min(100, score)), // Clamp 0-100
      })
    );
  }

  return sessions;
};

/**
 * Create sessions with response time improvement pattern
 * @param userId - User ID for sessions
 * @param skillId - Skill ID for sessions
 * @param baselineResponseMs - Average response time for first 5 sessions
 * @param currentResponseMs - Average response time for last 5 sessions
 * @returns Array of 10 Session objects
 */
export const createResponseTimeImprovementSessions = (
  userId: string,
  skillId: string,
  baselineResponseMs: number,
  currentResponseMs: number
): Session[] => {
  const sessions: Session[] = [];
  const today = new Date();

  // Create 5 baseline sessions (oldest)
  for (let i = 9; i >= 5; i--) {
    const sessionDate = new Date(today);
    sessionDate.setDate(sessionDate.getDate() - i);
    const avgResponseTime = baselineResponseMs + faker.number.int({ min: -200, max: 200 });

    // Generate rounds with baseline response time
    const rounds: RoundResult[] = Array.from({ length: 10 }, (_, j) => ({
      roundNumber: j + 1,
      correct: faker.datatype.boolean(),
      responseTimeMs: avgResponseTime + faker.number.int({ min: -300, max: 300 }),
      timestamp: new Date(),
    }));

    sessions.push(
      createSessionWithMetrics({
        userId,
        skillId,
        completedAt: sessionDate,
        rounds,
      })
    );
  }

  // Create 5 current sessions (most recent) with improved response time
  for (let i = 4; i >= 0; i--) {
    const sessionDate = new Date(today);
    sessionDate.setDate(sessionDate.getDate() - i);
    const avgResponseTime = currentResponseMs + faker.number.int({ min: -200, max: 200 });

    // Generate rounds with improved response time
    const rounds: RoundResult[] = Array.from({ length: 10 }, (_, j) => ({
      roundNumber: j + 1,
      correct: faker.datatype.boolean(),
      responseTimeMs: avgResponseTime + faker.number.int({ min: -300, max: 300 }),
      timestamp: new Date(),
    }));

    sessions.push(
      createSessionWithMetrics({
        userId,
        skillId,
        completedAt: sessionDate,
        rounds,
      })
    );
  }

  return sessions;
};

/**
 * Create sessions for personal best testing
 * @param userId - User ID for sessions
 * @param moduleId - Module ID for sessions
 * @param scores - Array of scores (in chronological order)
 * @returns Array of Session objects
 */
export const createPersonalBestSessions = (
  userId: string,
  moduleId: string,
  scores: number[]
): Session[] => {
  const today = new Date();
  return scores.map((score, index) => {
    const sessionDate = new Date(today);
    sessionDate.setDate(sessionDate.getDate() - (scores.length - index - 1));
    return createSessionWithMetrics({
      userId,
      moduleId,
      completedAt: sessionDate,
      score,
    });
  });
};

/**
 * Create sessions with not enough data (less than 5)
 * @param userId - User ID for sessions
 * @param skillId - Skill ID for sessions
 * @param count - Number of sessions (1-4)
 * @returns Array of Session objects
 */
export const createInsufficientDataSessions = (
  userId: string,
  skillId: string,
  count: number
): Session[] => {
  if (count >= 5) {
    throw new Error('Use createImprovementSessions for 5+ sessions');
  }

  const sessions: Session[] = [];
  const today = new Date();

  for (let i = count - 1; i >= 0; i--) {
    const sessionDate = new Date(today);
    sessionDate.setDate(sessionDate.getDate() - i);
    sessions.push(
      createSessionWithMetrics({
        userId,
        skillId,
        completedAt: sessionDate,
        score: faker.number.int({ min: 50, max: 80 }),
      })
    );
  }

  return sessions;
};

/**
 * Create sessions for trend indicator testing (10+ sessions)
 * @param userId - User ID for sessions
 * @param skillId - Skill ID for sessions
 * @param trend - Trend type: 'improving', 'stable', or 'declining'
 * @returns Array of 10 Session objects
 */
export const createTrendSessions = (
  userId: string,
  skillId: string,
  trend: 'improving' | 'stable' | 'declining'
): Session[] => {
  const sessions: Session[] = [];
  const today = new Date();

  let previousFiveAvg: number;
  let lastFiveAvg: number;

  // Set averages based on trend
  if (trend === 'improving') {
    previousFiveAvg = 70;
    lastFiveAvg = 80; // >5% improvement (14.3%)
  } else if (trend === 'declining') {
    previousFiveAvg = 80;
    lastFiveAvg = 70; // >5% decline (-12.5%)
  } else {
    // stable
    previousFiveAvg = 75;
    lastFiveAvg = 77; // <5% change (2.7%)
  }

  // Create previous 5 sessions
  for (let i = 9; i >= 5; i--) {
    const sessionDate = new Date(today);
    sessionDate.setDate(sessionDate.getDate() - i);
    const score = previousFiveAvg + faker.number.int({ min: -3, max: 3 });
    sessions.push(
      createSessionWithMetrics({
        userId,
        skillId,
        completedAt: sessionDate,
        score: Math.max(0, Math.min(100, score)),
      })
    );
  }

  // Create last 5 sessions
  for (let i = 4; i >= 0; i--) {
    const sessionDate = new Date(today);
    sessionDate.setDate(sessionDate.getDate() - i);
    const score = lastFiveAvg + faker.number.int({ min: -3, max: 3 });
    sessions.push(
      createSessionWithMetrics({
        userId,
        skillId,
        completedAt: sessionDate,
        score: Math.max(0, Math.min(100, score)),
      })
    );
  }

  return sessions;
};

/**
 * Create sessions for total training time testing
 * @param userId - User ID for sessions
 * @param sessionDurations - Array of durations in ms
 * @returns Array of Session objects
 */
export const createTrainingTimeSessions = (
  userId: string,
  sessionDurations: number[]
): Session[] => {
  const today = new Date();
  return sessionDurations.map((durationMs, index) => {
    const sessionDate = new Date(today);
    sessionDate.setDate(sessionDate.getDate() - (sessionDurations.length - index - 1));
    return createSessionWithMetrics({
      userId,
      completedAt: sessionDate,
      durationMs,
    });
  });
};

/**
 * Improvement metrics calculation constants (from story spec)
 */
export const IMPROVEMENT_METRICS = {
  MIN_SESSIONS_FOR_BASELINE: 5,
  MIN_SESSIONS_FOR_TREND: 10,
  TREND_THRESHOLD_PERCENT: 5, // 5% threshold for improving/declining
} as const;

/**
 * Helper: Calculate expected improvement percentage
 * @param baseline - Baseline average
 * @param current - Current average
 * @returns Improvement percentage
 */
export const calculateExpectedImprovement = (baseline: number, current: number): number => {
  if (baseline === 0) return 0;
  return ((current - baseline) / baseline) * 100;
};

/**
 * Helper: Calculate expected response time improvement percentage
 * Note: Faster time = positive improvement (inverted formula)
 * @param baselineMs - Baseline average response time
 * @param currentMs - Current average response time
 * @returns Improvement percentage (positive = faster)
 */
export const calculateExpectedResponseTimeImprovement = (
  baselineMs: number,
  currentMs: number
): number => {
  if (baselineMs === 0) return 0;
  return ((baselineMs - currentMs) / baselineMs) * 100;
};

/**
 * Helper: Format training time as "Xh Ym"
 * @param ms - Time in milliseconds
 * @returns Formatted string
 */
export const formatExpectedTrainingTime = (ms: number): string => {
  if (ms === 0) return '0m';
  const hours = Math.floor(ms / 3600000);
  const minutes = Math.floor((ms % 3600000) / 60000);

  if (hours === 0) return `${minutes}m`;
  if (minutes === 0) return `${hours}h 0m`;
  return `${hours}h ${minutes}m`;
};
