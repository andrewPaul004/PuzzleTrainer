/**
 * Assessment Query Functions
 * Story 5.7: Assessment History & Progress
 *
 * Provides query functions for retrieving assessment data from Dexie.
 * Optimized for offline-first usage with indexed queries.
 */

import { db } from '@/lib/db';
import type { Assessment } from '@/lib/db/schema';

/**
 * Retrieves assessment history for a specific user, sorted by completion date (newest first).
 *
 * @param userId - The user ID to query assessments for
 * @param limit - Maximum number of assessments to return (default: 10)
 * @returns Promise<Assessment[]> - Array of assessments sorted newest first
 *
 * @example
 * ```typescript
 * // Get last 10 assessments for user
 * const history = await getAssessmentHistory('user-123');
 *
 * // Get last 5 assessments
 * const recentHistory = await getAssessmentHistory('user-123', 5);
 * ```
 *
 * @remarks
 * - Uses indexed query on userId for O(log n) lookup performance
 * - Results are sorted by completedAt descending (newest first)
 * - Default limit of 10 balances history depth with performance
 * - Returns empty array if no assessments found (not an error)
 * - Queries local Dexie database (offline-first)
 */
export async function getAssessmentHistory(
  userId: string,
  limit: number = 10
): Promise<Assessment[]> {
  return db.assessments
    .where('userId')
    .equals(userId)
    .reverse()
    .sortBy('completedAt')
    .then((results) => results.slice(0, limit));
}
