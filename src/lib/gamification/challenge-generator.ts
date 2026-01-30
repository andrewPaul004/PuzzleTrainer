/**
 * Daily Challenge Generator
 * Story 7.6: Daily Challenges
 *
 * Deterministic daily challenge generation using seeded random.
 * Challenges are based on date + userId hash for reproducibility.
 * Difficulty scales with user level and average score.
 *
 * Challenge Types:
 * - complete_sessions: Complete X sessions today (1-3 based on tier)
 * - score_threshold: Score Y% or higher (70-90% based on tier)
 * - train_skill: Complete specific module session (targets weakest skill)
 * - streak_maintain: Maintain training streak (any session, only if streak > 0)
 *
 * Difficulty Tiers:
 * - Beginner (Level 1-5, <70% avg): 1 session, 70% score, 25 XP
 * - Intermediate (Level 6-15, 70-85% avg): 2 sessions, 80% score, 35 XP
 * - Advanced (Level 16+, >85% avg): 3 sessions, 90% score, 50 XP
 */

import seedrandom from 'seedrandom';
import type { DailyChallenge, ChallengeType, DifficultyTier } from '@/types/gamification';
import { db } from '@/lib/db';

/**
 * UserStats
 * Context needed for challenge generation
 */
export interface UserStats {
  currentLevel: number;
  avgScore: number; // 0-100
  currentStreak: number;
  weakestSkillId?: string;
}

/**
 * Generate deterministic daily challenge
 * Uses date + userId as seed for reproducible randomization
 *
 * @param params - Challenge generation parameters
 * @returns DailyChallenge object
 */
export function generateDailyChallenge(params: {
  date: string;
  userId: string;
  userStats: UserStats;
}): DailyChallenge {
  const { date, userId, userStats } = params;

  // Create deterministic seed from date + userId
  const seed = `${date}-${userId}`;
  const rng = seedrandom(seed);

  // Determine difficulty tier
  const tier = getDifficultyTier(userStats);

  // Select challenge type (25% each, but exclude streak_maintain if no streak)
  const challengeType = selectChallengeType(rng, userStats.currentStreak);

  // Build target based on type and tier
  const target = buildChallengeTarget(challengeType, tier, userStats, rng);

  // Assign bonus XP based on difficulty tier
  const bonusXP = getBonusXP(tier);

  // Generate unique ID from seed
  const id = hashSeed(seed);

  return {
    id,
    date,
    userId,
    type: challengeType,
    target,
    bonusXP,
    completed: false,
    progress: 0,
  };
}

/**
 * Determine difficulty tier based on user level and avg score
 *
 * @param userStats - User statistics
 * @returns Difficulty tier (beginner | intermediate | advanced)
 */
export function getDifficultyTier(userStats: UserStats): DifficultyTier {
  const { currentLevel, avgScore } = userStats;

  // Beginner: Level 1-5 OR avgScore < 70
  if (currentLevel <= 5 || avgScore < 70) {
    return 'beginner';
  }

  // Intermediate: Level 6-15 AND avgScore 70-85
  if (currentLevel <= 15 && avgScore < 85) {
    return 'intermediate';
  }

  // Advanced: Level 16+ OR avgScore >= 85
  return 'advanced';
}

/**
 * Select challenge type using seeded random
 * Excludes streak_maintain if user has no active streak
 *
 * @param rng - Seeded random number generator
 * @param currentStreak - User's current streak
 * @returns Challenge type
 */
function selectChallengeType(rng: () => number, currentStreak: number): ChallengeType {
  const types: ChallengeType[] = [
    'complete_sessions',
    'score_threshold',
    'train_skill',
  ];

  // Only include streak_maintain if user has active streak
  if (currentStreak > 0) {
    types.push('streak_maintain');
  }

  // Select random type
  const randomIndex = Math.floor(rng() * types.length);
  return types[randomIndex];
}

/**
 * Build challenge target based on type, tier, and user stats
 *
 * @param type - Challenge type
 * @param tier - Difficulty tier
 * @param userStats - User statistics
 * @param rng - Seeded random (for skill selection variety)
 * @returns Challenge target object
 */
function buildChallengeTarget(
  type: ChallengeType,
  tier: DifficultyTier,
  userStats: UserStats,
  rng: () => number
): DailyChallenge['target'] {
  switch (type) {
    case 'complete_sessions':
      return {
        count: tier === 'beginner' ? 1 : tier === 'intermediate' ? 2 : 3,
      };

    case 'score_threshold':
      return {
        scorePercent: tier === 'beginner' ? 70 : tier === 'intermediate' ? 80 : 90,
      };

    case 'train_skill':
      // Use weakest skill if available, otherwise select random module
      const moduleId = userStats.weakestSkillId || selectRandomModule(rng);
      return {
        moduleId,
      };

    case 'streak_maintain':
      // No specific target - any session maintains streak
      return {};

    default:
      return {};
  }
}

/**
 * Get bonus XP based on difficulty tier
 *
 * @param tier - Difficulty tier
 * @returns Bonus XP amount
 */
function getBonusXP(tier: DifficultyTier): number {
  switch (tier) {
    case 'beginner':
      return 25;
    case 'intermediate':
      return 35;
    case 'advanced':
      return 50;
  }
}

/**
 * Select random training module
 * Used when weakestSkillId is not available
 *
 * @param rng - Seeded random number generator
 * @returns Module ID
 */
function selectRandomModule(rng: () => number): string {
  const modules = [
    'pattern-recognition',
    'color-discrimination',
    'mental-rotation',
    'visual-search',
  ];

  const randomIndex = Math.floor(rng() * modules.length);
  return modules[randomIndex];
}

/**
 * Generate unique ID from seed string
 * Simple hash function for deterministic IDs
 *
 * @param seed - Seed string (date + userId)
 * @returns Hashed ID
 */
function hashSeed(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    const char = seed.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return `challenge-${Math.abs(hash)}`;
}

/**
 * Check if challenge is completed based on latest session
 * Queries Dexie for session data when needed (e.g., session count)
 *
 * @param challenge - Daily challenge to check
 * @param latestSession - Latest completed session
 * @param userId - User ID
 * @returns True if challenge is completed
 */
export async function checkChallengeCompletion(
  challenge: DailyChallenge,
  latestSession: { id: string; userId: string; moduleId: string; score: number; completedAt: Date },
  userId: string
): Promise<boolean> {
  switch (challenge.type) {
    case 'complete_sessions': {
      // Count sessions completed today
      const today = challenge.date;
      const todayStart = new Date(today);
      todayStart.setHours(0, 0, 0, 0);
      const todayEnd = new Date(today);
      todayEnd.setHours(23, 59, 59, 999);

      const sessionCount = await db.sessions
        .where('userId')
        .equals(userId)
        .and((session) => {
          if (!session.completedAt) return false;
          const completedDate = new Date(session.completedAt);
          return completedDate >= todayStart && completedDate <= todayEnd;
        })
        .count();

      return sessionCount >= (challenge.target.count || 0);
    }

    case 'score_threshold':
      // Check if latest session score meets threshold
      return latestSession.score >= (challenge.target.scorePercent || 0);

    case 'train_skill':
      // Check if latest session module matches target
      return latestSession.moduleId === challenge.target.moduleId;

    case 'streak_maintain':
      // Any session completes streak maintenance
      return true;

    default:
      return false;
  }
}

/**
 * Export types for testing
 */
export type { ChallengeType, DifficultyTier, DailyChallenge };
