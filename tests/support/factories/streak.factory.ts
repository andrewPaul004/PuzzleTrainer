/**
 * Data Factory: Streak Testing (Story 6.5)
 *
 * Provides factory functions for creating streak-related test data.
 * Includes helpers for generating sessions with specific date patterns,
 * streak states, and achievement data.
 *
 * Uses @faker-js/faker for random data generation with override support.
 */

import { faker } from '@faker-js/faker';
import type { Session } from '@/lib/db/schema';
import type { StreakState } from '@/lib/utils/streak-calculator';

/**
 * Create a training session with optional overrides
 * @param overrides - Optional fields to override defaults
 * @returns Session object
 */
export const createSession = (overrides: Partial<Session> = {}): Session => {
  return {
    id: faker.string.uuid(),
    userId: faker.string.uuid(),
    moduleId: faker.helpers.arrayElement(['color-discrimination', 'mental-rotation', 'visual-search', 'pattern-recognition']),
    skillId: faker.string.uuid(),
    difficulty: faker.helpers.arrayElement(['easy', 'medium', 'hard'] as const),
    startedAt: faker.date.recent({ days: 7 }),
    completedAt: faker.date.recent({ days: 7 }),
    status: 'completed' as const,
    durationMs: faker.number.int({ min: 60000, max: 300000 }), // 1-5 minutes in ms
    score: faker.number.int({ min: 0, max: 100 }),
    rounds: [],
    xpEarned: faker.number.int({ min: 10, max: 50 }),
    synced: false,
    ...overrides,
  };
};

/**
 * Create multiple sessions with specific date pattern
 * @param userId - User ID for sessions
 * @param dates - Array of dates for sessions
 * @returns Array of Session objects
 */
export const createSessionsWithDates = (
  userId: string,
  dates: Date[]
): Session[] => {
  return dates.map((date) =>
    createSession({
      userId,
      completedAt: date,
    })
  );
};

/**
 * Create sessions for consecutive days streak
 * @param userId - User ID for sessions
 * @param streakLength - Number of consecutive days
 * @param endDate - End date of streak (default: today)
 * @returns Array of Session objects
 */
export const createConsecutiveDaySessions = (
  userId: string,
  streakLength: number,
  endDate: Date = new Date()
): Session[] => {
  const sessions: Session[] = [];
  for (let i = 0; i < streakLength; i++) {
    const sessionDate = new Date(endDate);
    sessionDate.setDate(sessionDate.getDate() - i);
    sessions.push(
      createSession({
        userId,
        completedAt: sessionDate,
      })
    );
  }
  return sessions;
};

/**
 * Create sessions with gap in the middle
 * @param userId - User ID for sessions
 * @param firstStreakLength - Length of first streak
 * @param gapDays - Number of days gap
 * @param secondStreakLength - Length of second streak
 * @returns Array of Session objects
 */
export const createSessionsWithGap = (
  userId: string,
  firstStreakLength: number,
  gapDays: number,
  secondStreakLength: number
): Session[] => {
  const today = new Date();
  const sessions: Session[] = [];

  // Create second streak (most recent)
  for (let i = 0; i < secondStreakLength; i++) {
    const sessionDate = new Date(today);
    sessionDate.setDate(sessionDate.getDate() - i);
    sessions.push(
      createSession({
        userId,
        completedAt: sessionDate,
      })
    );
  }

  // Create first streak (older, with gap)
  const gapEndDate = new Date(today);
  gapEndDate.setDate(gapEndDate.getDate() - secondStreakLength - gapDays);

  for (let i = 0; i < firstStreakLength; i++) {
    const sessionDate = new Date(gapEndDate);
    sessionDate.setDate(sessionDate.getDate() - i);
    sessions.push(
      createSession({
        userId,
        completedAt: sessionDate,
      })
    );
  }

  return sessions;
};

/**
 * Create multiple sessions on same day
 * @param userId - User ID for sessions
 * @param count - Number of sessions
 * @param date - Date for all sessions (default: today)
 * @returns Array of Session objects
 */
export const createSameDaySessions = (
  userId: string,
  count: number,
  date: Date = new Date()
): Session[] => {
  const sessions: Session[] = [];
  for (let i = 0; i < count; i++) {
    const sessionDate = new Date(date);
    sessionDate.setHours(10 + i * 2, 0, 0, 0); // Different times same day
    sessions.push(
      createSession({
        userId,
        completedAt: sessionDate,
      })
    );
  }
  return sessions;
};

/**
 * Create sessions across DST transition
 * @param userId - User ID for sessions
 * @param dstDate - Date of DST transition (e.g., March 10, 2024)
 * @returns Array of Session objects spanning DST
 */
export const createDSTTransitionSessions = (
  userId: string,
  dstDate: Date
): Session[] => {
  const sessions: Session[] = [];

  // Day before DST
  const dayBefore = new Date(dstDate);
  dayBefore.setDate(dayBefore.getDate() - 1);
  sessions.push(createSession({ userId, completedAt: dayBefore }));

  // DST day
  sessions.push(createSession({ userId, completedAt: new Date(dstDate) }));

  // Day after DST
  const dayAfter = new Date(dstDate);
  dayAfter.setDate(dayAfter.getDate() + 1);
  sessions.push(createSession({ userId, completedAt: dayAfter }));

  return sessions;
};

/**
 * Create sessions at midnight boundary
 * @param userId - User ID for sessions
 * @param timezone - Timezone string (e.g., 'America/New_York')
 * @returns Array of Session objects at midnight boundary
 */
export const createMidnightBoundarySessions = (
  userId: string,
  timezone: string = 'America/New_York'
): Session[] => {
  // Session at 11:59 PM EST (Jan 11)
  const beforeMidnight = new Date('2026-01-12T04:59:00Z'); // UTC

  // Session at 12:01 AM EST (Jan 12)
  const afterMidnight = new Date('2026-01-12T05:01:00Z'); // UTC

  return [
    createSession({ userId, completedAt: afterMidnight }),
    createSession({ userId, completedAt: beforeMidnight }),
  ];
};

/**
 * Create a StreakState object with optional overrides
 * @param overrides - Optional fields to override defaults
 * @returns StreakState object
 */
export const createStreakState = (
  overrides: Partial<StreakState> = {}
): StreakState => {
  return {
    currentStreak: faker.number.int({ min: 0, max: 30 }),
    longestStreak: faker.number.int({ min: 0, max: 100 }),
    lastTrainingDate: faker.date.recent({ days: 7 }),
    ...overrides,
  };
};

/**
 * Create a StreakState for milestone testing
 * @param milestone - Milestone value (7, 30, 100, 365)
 * @returns StreakState at milestone
 */
export const createMilestoneStreakState = (
  milestone: 7 | 30 | 100 | 365
): StreakState => {
  return {
    currentStreak: milestone,
    longestStreak: milestone,
    lastTrainingDate: new Date(),
  };
};

/**
 * Create achievement data for streak milestone
 * @param userId - User ID
 * @param achievementId - Achievement ID (e.g., 'week-warrior')
 * @param overrides - Optional overrides
 * @returns Achievement object
 */
export const createStreakAchievement = (
  userId: string,
  achievementId: string,
  overrides: any = {}
) => {
  return {
    id: faker.string.uuid(),
    userId,
    achievementId,
    unlockedAt: faker.date.recent({ days: 7 }),
    synced: false,
    ...overrides,
  };
};

/**
 * Create gamification state with streak data
 * @param userId - User ID
 * @param overrides - Optional overrides
 * @returns Gamification state object
 */
export const createGamificationState = (
  userId: string,
  overrides: any = {}
) => {
  return {
    userId,
    xp: faker.number.int({ min: 0, max: 1000 }),
    level: faker.number.int({ min: 1, max: 10 }),
    currentStreak: faker.number.int({ min: 0, max: 30 }),
    longestStreak: faker.number.int({ min: 0, max: 100 }),
    lastTrainingDate: faker.date.recent({ days: 7 }),
    synced: false,
    ...overrides,
  };
};

/**
 * Streak milestone definitions for testing
 */
export const STREAK_MILESTONES = {
  WEEK_WARRIOR: { days: 7, id: 'week-warrior', name: 'Week Warrior' },
  MONTHLY_DEDICATION: { days: 30, id: 'monthly-dedication', name: 'Monthly Dedication' },
  UNSTOPPABLE: { days: 100, id: 'unstoppable', name: 'Unstoppable' },
  YEAR_OF_EXCELLENCE: { days: 365, id: 'year-of-excellence', name: 'Year of Excellence' },
} as const;

/**
 * Helper: Get milestone for streak value
 * @param streakDays - Current streak days
 * @returns Milestone object or null
 */
export const getMilestoneForStreak = (streakDays: number) => {
  const milestones = Object.values(STREAK_MILESTONES);
  return milestones.find((m) => m.days === streakDays) || null;
};
