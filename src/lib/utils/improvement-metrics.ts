import { db } from '@/lib/db';

/**
 * Improvement metrics interface
 * Tracks skill progress metrics compared to baseline performance
 */
export interface ImprovementMetrics {
  /** Skill identifier */
  skillId: string;
  /** Human-readable skill name */
  skillName: string;
  /** Percentage improvement compared to first 5 sessions baseline */
  percentageImprovement: number;
  /** Average score from first 5 sessions (baseline) */
  baselineAverage: number;
  /** Average score from last 5 sessions (current) */
  currentAverage: number;
  /** Average response time in milliseconds for current period */
  averageResponseTimeMs: number;
  /** Response time improvement percentage (positive = faster) */
  responseTimeImprovement: number;
  /** Average response time from baseline period */
  baselineResponseTimeMs: number;
  /** Total number of sessions for this skill */
  sessionCount: number;
  /** Whether there's enough data for meaningful metrics (>= 5 sessions) */
  hasEnoughData: boolean;
}

/**
 * Calculate improvement metrics for a specific skill
 *
 * Compares the user's current performance (last 5 sessions) against their baseline
 * performance (first 5 sessions) to quantify improvement over time.
 *
 * @param userId - User identifier
 * @param skillId - Skill identifier
 * @returns ImprovementMetrics object or null if less than 5 sessions
 *
 * @example
 * ```typescript
 * const metrics = await calculateImprovementMetrics('user-123', 'skill-pattern-recognition');
 * if (metrics) {
 *   console.log(`Score improvement: ${metrics.percentageImprovement.toFixed(1)}%`);
 *   console.log(`Response time improvement: ${metrics.responseTimeImprovement.toFixed(1)}%`);
 * } else {
 *   console.log('Not enough data - complete at least 5 sessions');
 * }
 * ```
 *
 * @remarks
 * - Returns null if the user has completed fewer than 5 sessions for the skill
 * - Baseline: Average of first 5 sessions (chronologically by completedAt)
 * - Current: Average of last 5 sessions
 * - Score improvement formula: ((currentAvg - baselineAvg) / baselineAvg) * 100
 * - Response time improvement formula: ((baselineTime - currentTime) / baselineTime) * 100
 *   (Note: positive value means faster/better, negative means slower/worse)
 * - For exactly 5 sessions, baseline equals current (0% improvement)
 * - Works with sessions of any difficulty level
 */
export async function calculateImprovementMetrics(
  userId: string,
  skillId: string
): Promise<ImprovementMetrics | null> {
  // Query all sessions for this user and skill, ordered by completion date
  const sessions = await db.sessions
    .where('userId')
    .equals(userId)
    .and((session) => session.skillId === skillId)
    .sortBy('completedAt');

  // Need at least 5 sessions for baseline
  if (sessions.length < 5) {
    return null;
  }

  // Calculate baseline (first 5 sessions)
  const baselineSessions = sessions.slice(0, 5);
  const baselineScores = baselineSessions.map((s) => s.score);
  const baselineAverage = baselineScores.reduce((sum, score) => sum + score, 0) / 5;

  // Calculate baseline response times
  const baselineResponseTimes = baselineSessions.flatMap((session) =>
    session.rounds.map((round) => round.responseTimeMs)
  );
  const baselineResponseTimeMs =
    baselineResponseTimes.reduce((sum, time) => sum + time, 0) / baselineResponseTimes.length;

  // Calculate current (last 5 sessions)
  const currentSessions = sessions.slice(-5);
  const currentScores = currentSessions.map((s) => s.score);
  const currentAverage = currentScores.reduce((sum, score) => sum + score, 0) / 5;

  // Calculate current response times
  const currentResponseTimes = currentSessions.flatMap((session) =>
    session.rounds.map((round) => round.responseTimeMs)
  );
  const averageResponseTimeMs =
    currentResponseTimes.reduce((sum, time) => sum + time, 0) / currentResponseTimes.length;

  // Calculate percentage improvements
  const percentageImprovement = ((currentAverage - baselineAverage) / baselineAverage) * 100;

  // Response time improvement: positive = faster (better)
  const responseTimeImprovement =
    ((baselineResponseTimeMs - averageResponseTimeMs) / baselineResponseTimeMs) * 100;

  // Derive skill name from skillId (convert kebab-case to Title Case)
  const skillName = skillId
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  return {
    skillId,
    skillName,
    percentageImprovement,
    baselineAverage,
    currentAverage,
    averageResponseTimeMs,
    responseTimeImprovement,
    baselineResponseTimeMs,
    sessionCount: sessions.length,
    hasEnoughData: true,
  };
}
