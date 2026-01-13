/**
 * Session History Utility
 *
 * Provides query functions for retrieving and filtering training session history
 * with pagination support. Designed for the Session History feature (Story 6.4).
 *
 * @module session-history
 */

import { db } from '@/lib/db';
import type { Session } from '@/lib/db/schema';
import { subDays } from 'date-fns';

/**
 * Filter criteria for session history queries
 */
export interface SessionHistoryFilters {
  /** Filter by module ID (e.g., "pattern-recognition") */
  moduleId?: string;
  /** Filter by specific skill ID (e.g., "fragment-matching") */
  skillId?: string;
  /** Filter sessions starting from this date (inclusive) */
  startDate?: Date;
  /** Filter sessions up to this date (inclusive, end of day) */
  endDate?: Date;
}

/**
 * Pagination parameters for session history
 */
export interface SessionHistoryPagination {
  /** Page number (1-indexed) */
  page: number;
  /** Number of sessions per page */
  limit: number;
}

/**
 * Result of paginated session history query
 */
export interface SessionHistoryResult {
  /** Sessions for the current page */
  sessions: Session[];
  /** Total number of sessions matching filters */
  total: number;
  /** Whether there are more pages available */
  hasMore: boolean;
  /** Current page number */
  page: number;
  /** Total number of pages */
  totalPages: number;
}

/**
 * Preset date range for quick filtering
 */
export interface DateRangePreset {
  /** Display label (e.g., "Last 7 days") */
  label: string;
  /** Start date of range */
  startDate: Date;
  /** End date of range */
  endDate: Date;
}

/**
 * Query session history with optional filters and pagination
 *
 * Retrieves training sessions from Dexie IndexedDB, applies filters (AND logic),
 * sorts by completedAt DESC (newest first), and returns paginated results.
 *
 * @param userId - User ID to filter sessions
 * @param filters - Optional filters (moduleId, skillId, date range)
 * @param pagination - Page number and limit
 * @returns Paginated session history result
 *
 * @example
 * ```typescript
 * // Get first 50 sessions for user
 * const result = await getSessionHistory(userId, {}, { page: 1, limit: 50 });
 *
 * // Filter by module and date range
 * const filtered = await getSessionHistory(
 *   userId,
 *   {
 *     moduleId: 'pattern-recognition',
 *     startDate: subDays(new Date(), 7),
 *     endDate: new Date(),
 *   },
 *   { page: 1, limit: 50 }
 * );
 * ```
 */
export async function getSessionHistory(
  userId: string,
  filters: SessionHistoryFilters,
  pagination: SessionHistoryPagination
): Promise<SessionHistoryResult> {
  let { page, limit } = pagination;

  // Handle edge case: page 0 or negative, treat as page 1
  if (page < 1) {
    page = 1;
  }

  // Query all sessions for user
  const allUserSessions = await db.sessions.where('userId').equals(userId).toArray();

  // Apply filters (AND logic)
  const filteredSessions = allUserSessions.filter((session) => {
    // Skip sessions without completedAt (shouldn't happen for completed sessions)
    if (!session.completedAt) {
      return false;
    }

    // Module filter
    if (filters.moduleId && session.moduleId !== filters.moduleId) {
      return false;
    }

    // Skill filter
    if (filters.skillId && session.skillId !== filters.skillId) {
      return false;
    }

    // Date range filter
    const sessionDate = new Date(session.completedAt);

    if (filters.startDate) {
      const startOfDay = new Date(filters.startDate);
      startOfDay.setHours(0, 0, 0, 0);
      if (sessionDate < startOfDay) {
        return false;
      }
    }

    if (filters.endDate) {
      // End date should include full day (23:59:59.999)
      const endOfDay = new Date(filters.endDate);
      endOfDay.setHours(23, 59, 59, 999);
      if (sessionDate > endOfDay) {
        return false;
      }
    }

    return true;
  });

  // Sort by completedAt DESC (newest first)
  filteredSessions.sort((a, b) => {
    const aDate = a.completedAt ? new Date(a.completedAt).getTime() : 0;
    const bDate = b.completedAt ? new Date(b.completedAt).getTime() : 0;
    return bDate - aDate;
  });

  // Calculate pagination
  const total = filteredSessions.length;
  const totalPages = Math.ceil(total / limit) || 0;
  const offset = (page - 1) * limit;

  // Apply pagination (handle page beyond bounds gracefully)
  const paginatedSessions = filteredSessions.slice(offset, offset + limit);

  return {
    sessions: paginatedSessions,
    total,
    hasMore: page < totalPages,
    page,
    totalPages,
  };
}

/**
 * Get preset date range options for quick filtering
 *
 * Returns commonly used date ranges: Last 7 days, Last 30 days, Last 90 days.
 * All ranges end at the current date/time.
 *
 * @returns Array of preset date ranges
 *
 * @example
 * ```typescript
 * const presets = getDateRangePresets();
 * // [
 * //   { label: 'Last 7 days', startDate: Date(7 days ago), endDate: Date(now) },
 * //   { label: 'Last 30 days', startDate: Date(30 days ago), endDate: Date(now) },
 * //   { label: 'Last 90 days', startDate: Date(90 days ago), endDate: Date(now) }
 * // ]
 * ```
 */
export function getDateRangePresets(): DateRangePreset[] {
  const now = new Date();

  return [
    {
      label: 'Last 7 days',
      startDate: subDays(now, 7),
      endDate: now,
    },
    {
      label: 'Last 30 days',
      startDate: subDays(now, 30),
      endDate: now,
    },
    {
      label: 'Last 90 days',
      startDate: subDays(now, 90),
      endDate: now,
    },
  ];
}
