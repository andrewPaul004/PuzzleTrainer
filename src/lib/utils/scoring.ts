import { db } from '@/lib/db';

/**
 * Calculate XP earned from session score.
 * Formula: Base 10 XP + (score% * 40) = max 50 XP
 */
export function calculateXP(score: number): number {
  if (score < 0 || score > 100) {
    throw new Error('Score must be between 0 and 100');
  }
  return Math.round(10 + (score / 100) * 40);
}

/**
 * Check if current score is a personal best for the module.
 */
export async function isPersonalBest(
  currentScore: number,
  moduleId: string,
  userId: string
): Promise<boolean> {
  const previousSessions = await db.sessions
    .where(['userId', 'moduleId'])
    .equals([userId, moduleId])
    .toArray();

  if (previousSessions.length === 0) {
    return true;
  }

  const maxScore = Math.max(...previousSessions.map(s => s.score));
  return currentScore > maxScore;
}

/**
 * Format duration in milliseconds to MM:SS or HH:MM:SS.
 */
export function formatDuration(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const hours = Math.floor(minutes / 60);

  if (hours > 0) {
    const remainingMinutes = minutes % 60;
    return hours + ':' + String(remainingMinutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0');
  }
  return minutes + ':' + String(seconds).padStart(2, '0');
}
