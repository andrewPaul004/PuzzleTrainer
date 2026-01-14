import { db } from '@/lib/db';

/**
 * Personal best record for a training module
 */
export interface PersonalBest {
  /** Module identifier */
  moduleId: string;
  /** Human-readable module name */
  moduleName: string;
  /** Best score achieved (0-100) */
  bestScore: number;
  /** Date when personal best was achieved */
  achievedAt: Date;
  /** Session ID where personal best was achieved */
  sessionId: string;
}

/**
 * Get all personal bests for a user across all modules
 *
 * Queries all training sessions and finds the highest score for each module.
 * Results are sorted by score descending (best scores first).
 *
 * @param userId - User identifier
 * @returns Array of PersonalBest objects, sorted by score DESC
 *
 * @example
 * ```typescript
 * const bests = await getPersonalBests('user-123');
 * bests.forEach(best => {
 *   console.log(`${best.moduleName}: ${best.bestScore}% on ${best.achievedAt.toLocaleDateString()}`);
 * });
 * ```
 *
 * @remarks
 * - Returns empty array if user has no training sessions
 * - If a module has multiple sessions, only the highest score is returned
 * - Module name is derived from moduleId (kebab-case to Title Case)
 * - Results sorted by bestScore DESC (highest scores first)
 */
export async function getPersonalBests(userId: string): Promise<PersonalBest[]> {
  // Query all sessions for this user
  const sessions = await db.sessions.where('userId').equals(userId).toArray();

  if (sessions.length === 0) {
    return [];
  }

  // Group sessions by moduleId and find max score per module
  const bestsByModule = new Map<
    string,
    {
      score: number;
      achievedAt: Date;
      sessionId: string;
    }
  >();

  for (const session of sessions) {
    const existing = bestsByModule.get(session.moduleId);

    if (!existing || session.score > existing.score) {
      bestsByModule.set(session.moduleId, {
        score: session.score,
        achievedAt: session.completedAt || new Date(),
        sessionId: session.id,
      });
    }
  }

  // Convert to PersonalBest array
  const bests: PersonalBest[] = Array.from(bestsByModule.entries()).map(([moduleId, data]) => ({
    moduleId,
    moduleName: formatModuleName(moduleId),
    bestScore: data.score,
    achievedAt: data.achievedAt,
    sessionId: data.sessionId,
  }));

  // Sort by score descending (best first)
  bests.sort((a, b) => b.bestScore - a.bestScore);

  return bests;
}

/**
 * Check if a score is a new personal best for a module
 *
 * Compares the given score against all previous session scores for the module.
 * Returns true if the new score is strictly greater than the previous best.
 *
 * @param userId - User identifier
 * @param moduleId - Module identifier
 * @param score - New score to check (0-100)
 * @returns True if score beats previous best, false otherwise
 *
 * @example
 * ```typescript
 * const isNewBest = await checkNewPersonalBest('user-123', 'pattern-recognition', 95);
 * if (isNewBest) {
 *   console.log('Congratulations! New personal best!');
 * }
 * ```
 *
 * @remarks
 * - Returns true for the first session on a module (always a personal best)
 * - Requires score to be strictly greater than previous best (ties return false)
 * - Queries all previous sessions for the module to find highest score
 */
export async function checkNewPersonalBest(
  userId: string,
  moduleId: string,
  score: number
): Promise<boolean> {
  // Query all sessions for this user and module
  const sessions = await db.sessions
    .where('userId')
    .equals(userId)
    .and((session) => session.moduleId === moduleId)
    .toArray();

  // First session is always a personal best
  if (sessions.length === 0) {
    return true;
  }

  // Find highest previous score
  const previousBest = Math.max(...sessions.map((s) => s.score));

  // New best if score beats previous best (not equal)
  return score > previousBest;
}

/**
 * Format moduleId to human-readable name
 * Converts kebab-case to Title Case
 *
 * @param moduleId - Module identifier in kebab-case
 * @returns Human-readable module name
 *
 * @example
 * ```typescript
 * formatModuleName('pattern-recognition') // "Pattern Recognition"
 * formatModuleName('color-discrimination') // "Color Discrimination"
 * ```
 */
function formatModuleName(moduleId: string): string {
  return moduleId
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}
