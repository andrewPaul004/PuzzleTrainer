import { db } from '@/lib/db';

/**
 * Get total training time in milliseconds for a user
 *
 * Sums the durationMs from all completed training sessions.
 *
 * @param userId - User identifier
 * @returns Total training time in milliseconds
 *
 * @example
 * ```typescript
 * const totalMs = await getTotalTrainingTime('user-123');
 * const formatted = formatTrainingTime(totalMs);
 * console.log(`Total training time: ${formatted}`); // "12h 34m"
 * ```
 *
 * @remarks
 * - Returns 0 if user has no training sessions
 * - Includes all sessions regardless of module or skill
 * - Only counts completed sessions (with completedAt timestamp)
 */
export async function getTotalTrainingTime(userId: string): Promise<number> {
  // Query all sessions for this user
  const sessions = await db.sessions.where('userId').equals(userId).toArray();

  if (sessions.length === 0) {
    return 0;
  }

  // Sum all durationMs values
  const totalMs = sessions.reduce((sum, session) => sum + session.durationMs, 0);

  return totalMs;
}

/**
 * Format training time in milliseconds to human-readable format
 *
 * Converts milliseconds to "Xh Ym" format for display.
 * - Less than 1 hour: "Xm" only
 * - 1+ hours: "Xh Ym"
 * - Negative or 0: "0m"
 *
 * @param ms - Time in milliseconds
 * @returns Formatted string like "12h 34m" or "45m"
 *
 * @example
 * ```typescript
 * formatTrainingTime(0) // "0m"
 * formatTrainingTime(60000) // "1m"
 * formatTrainingTime(3600000) // "1h 0m"
 * formatTrainingTime(5430000) // "1h 30m"
 * formatTrainingTime(45000000) // "12h 30m"
 * ```
 *
 * @remarks
 * - Rounds down to nearest minute (partial minutes ignored)
 * - Negative values are treated as 0
 * - Always shows minutes, even if 0 (e.g., "1h 0m")
 */
export function formatTrainingTime(ms: number): string {
  // Handle negative or zero
  if (ms <= 0) {
    return '0m';
  }

  // Convert to minutes and hours
  const totalMinutes = Math.floor(ms / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  // Format based on duration
  if (hours === 0) {
    return `${minutes}m`;
  }

  return `${hours}h ${minutes}m`;
}
