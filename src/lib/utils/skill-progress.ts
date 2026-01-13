/**
 * Skill Progress Calculation Utility
 *
 * Provides functions to calculate skill levels, progress, and trends from session history.
 * Used by dashboard and progress pages to display user skill development.
 *
 * @see docs/sprint-artifacts/6-2-skill-progress-cards.md - Story requirements
 * @see docs/sprint-artifacts/tech-spec-epic-6.md - Technical specification
 */

import { db } from '@/lib/db';
import type { Session } from '@/lib/db/schema';
import { getSkillById, SKILLS } from '@/lib/constants/skills';
import { subDays } from 'date-fns';

/**
 * Skill Progress with Trend Information
 *
 * Extends basic skill progress with calculated trend indicators
 * and recent activity metrics.
 */
export interface SkillProgressWithTrend {
  /** Unique skill identifier */
  skillId: string;

  /** Display name of the skill */
  skillName: string;

  /** Icon name for the skill (Lucide icon) */
  skillIcon: string;

  /** Current skill level (0-100) */
  level: number;

  /** Progress percentage to next level (0-100) */
  progressToNextLevel: number;

  /** Total sessions completed for this skill */
  sessionsCompleted: number;

  /** Date of last training session, or null if never trained */
  lastTrainedAt: Date | null;

  /** Trend indicator based on recent vs previous performance */
  trend: 'improving' | 'stable' | 'declining' | null;

  /** Average score across all sessions (0-100) */
  averageScore: number;

  /** Number of sessions in the last 7 days */
  recentSessions: number;
}

/**
 * Calculate Skill Level from Session History
 *
 * Formula: Sum of all session scores / 100 = level (rounded down, capped at 100)
 *
 * @param sessions - Array of session records for a specific skill
 * @returns Skill level (0-100)
 *
 * @example
 * // 10 sessions averaging 75% = 750 total points / 100 = Level 7
 * const sessions = [...]; // 10 sessions with score 75 each
 * calculateSkillLevel(sessions); // => 7
 *
 * @example
 * // 100 sessions averaging 100% = 10000 points / 100 = Level 100 (capped)
 * const sessions = [...]; // 100 sessions with score 100 each
 * calculateSkillLevel(sessions); // => 100
 */
export function calculateSkillLevel(sessions: { score: number }[]): number {
  if (sessions.length === 0) return 0;

  const totalPoints = sessions.reduce((sum, session) => sum + session.score, 0);
  const level = Math.floor(totalPoints / 100);

  // Cap at level 100 maximum
  return Math.min(level, 100);
}

/**
 * Calculate Progress to Next Level
 *
 * Returns the percentage progress toward the next level based on
 * points accumulated beyond the current level threshold.
 *
 * @param sessions - Array of session records
 * @param currentLevel - Current skill level
 * @returns Progress percentage (0-100)
 *
 * @example
 * // 750 points total, level 7, need 800 for level 8
 * // 750 % 100 = 50 points toward next level = 50%
 * calculateProgressToNextLevel(sessions, 7); // => 50
 *
 * @example
 * // Level 100 (max level) has no progress
 * calculateProgressToNextLevel(sessions, 100); // => 0
 */
export function calculateProgressToNextLevel(
  sessions: { score: number }[],
  currentLevel: number
): number {
  // At max level, no progress to next level
  if (currentLevel >= 100) return 0;
  if (sessions.length === 0) return 0;

  const totalPoints = sessions.reduce((sum, session) => sum + session.score, 0);
  const pointsTowardNext = totalPoints % 100;

  return pointsTowardNext;
}

/**
 * Calculate Trend from Session History
 *
 * Compares the average score of the last 5 sessions to the previous 5 sessions
 * to determine if performance is improving, stable, or declining.
 *
 * Thresholds:
 * - Improving: ≥5% increase
 * - Declining: ≥5% decrease
 * - Stable: <5% change
 *
 * @param sessions - Array of session records (must be sorted by completedAt DESC)
 * @returns Trend indicator ('improving', 'stable', 'declining'), or null if fewer than 10 sessions
 *
 * @example
 * // Last 5 avg: 80%, Previous 5 avg: 70% → 14.3% gain → 'improving'
 * calculateTrend(sessions); // => 'improving'
 *
 * @example
 * // Last 5 avg: 72%, Previous 5 avg: 70% → 2.9% gain → 'stable'
 * calculateTrend(sessions); // => 'stable'
 *
 * @example
 * // Only 8 sessions → not enough data
 * calculateTrend(sessions); // => null
 */
export function calculateTrend(
  sessions: { score: number; completedAt?: Date }[]
): 'improving' | 'stable' | 'declining' | null {
  // Need at least 10 sessions to calculate trend
  if (sessions.length < 10) return null;

  // Filter out sessions without completedAt
  const completedSessions = sessions.filter((s) => s.completedAt !== undefined);
  if (completedSessions.length < 10) return null;

  // Sort sessions by completedAt DESC (most recent first)
  const sorted = [...completedSessions].sort(
    (a, b) => new Date(b.completedAt!).getTime() - new Date(a.completedAt!).getTime()
  );

  // Get last 5 sessions (most recent)
  const last5 = sorted.slice(0, 5);
  const last5Avg = last5.reduce((sum, s) => sum + s.score, 0) / 5;

  // Get previous 5 sessions (index 5-9)
  const prev5 = sorted.slice(5, 10);
  const prev5Avg = prev5.reduce((sum, s) => sum + s.score, 0) / 5;

  // Calculate percentage change
  const diff = last5Avg - prev5Avg;
  const percentChange = (diff / prev5Avg) * 100;

  // Determine trend
  if (percentChange >= 5) return 'improving';
  if (percentChange <= -5) return 'declining';
  return 'stable';
}

/**
 * Get Skill Progress with Trend for a Specific Skill
 *
 * Queries Dexie for all sessions for a user's skill, calculates level, progress,
 * trend, and returns complete progress data.
 *
 * @param userId - User ID to query sessions for
 * @param skillId - Skill ID to get progress for
 * @returns Promise resolving to skill progress data
 *
 * @example
 * const progress = await getSkillProgressWithTrend('user-123', 'pattern-recognition');
 * // => {
 * //   skillId: 'pattern-recognition',
 * //   skillName: 'Pattern Recognition',
 * //   level: 12,
 * //   progressToNextLevel: 45,
 * //   trend: 'improving',
 * //   ...
 * // }
 */
export async function getSkillProgressWithTrend(
  userId: string,
  skillId: string
): Promise<SkillProgressWithTrend> {
  // Query sessions for this user and skill
  const sessions = await db.sessions
    .where('userId')
    .equals(userId)
    .filter((s) => s.skillId === skillId)
    .sortBy('completedAt');

  // Get skill metadata
  const skill = getSkillById(skillId);
  const skillName = skill?.name || skillId;
  const skillIcon = skill?.iconName || 'circle-help';

  // Handle untrained skill (no sessions)
  if (sessions.length === 0) {
    return {
      skillId,
      skillName,
      skillIcon,
      level: 0,
      progressToNextLevel: 0,
      sessionsCompleted: 0,
      lastTrainedAt: null,
      trend: null,
      averageScore: 0,
      recentSessions: 0,
    };
  }

  // Calculate metrics
  const level = calculateSkillLevel(sessions);
  const progressToNextLevel = calculateProgressToNextLevel(sessions, level);
  const trend = calculateTrend(sessions);
  const averageScore =
    sessions.reduce((sum, s) => sum + s.score, 0) / sessions.length;

  // Get last trained date (handle undefined completedAt)
  const lastSession = sessions[sessions.length - 1];
  const lastTrainedAt = lastSession.completedAt ? lastSession.completedAt : null;

  // Calculate recent sessions (last 7 days)
  const sevenDaysAgo = subDays(new Date(), 7);
  const recentSessions = sessions.filter(
    (s) => s.completedAt && new Date(s.completedAt) >= sevenDaysAgo
  ).length;

  return {
    skillId,
    skillName,
    skillIcon,
    level,
    progressToNextLevel,
    sessionsCompleted: sessions.length,
    lastTrainedAt,
    trend,
    averageScore,
    recentSessions,
  };
}

/**
 * Get All Skill Progress for a User
 *
 * Returns progress data for all skills (both trained and untrained).
 * Untrained skills are included with level 0 and null trend.
 *
 * @param userId - User ID to get progress for
 * @returns Promise resolving to array of skill progress data
 *
 * @example
 * const allProgress = await getAllSkillProgress('user-123');
 * // => [
 * //   { skillId: 'pattern-recognition', level: 12, ... },
 * //   { skillId: 'color-discrimination', level: 8, ... },
 * //   { skillId: 'mental-rotation', level: 0, ... }, // untrained
 * //   ...
 * // ]
 */
export async function getAllSkillProgress(
  userId: string
): Promise<SkillProgressWithTrend[]> {
  // Get all unique skill IDs from user's sessions
  const allSessions = await db.sessions.where('userId').equals(userId).toArray();
  const trainedSkillIds = new Set(allSessions.map((s) => s.skillId));

  // Build progress for all skills (trained and untrained)
  const progressPromises = SKILLS.map(async (skill) => {
    return await getSkillProgressWithTrend(userId, skill.id);
  });

  const allProgress = await Promise.all(progressPromises);

  return allProgress;
}
