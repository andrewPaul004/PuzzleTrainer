/**
 * Streak Calculator Utility
 * Story 6.5: Streak Tracking System
 * Timezone-aware streak calculation for training sessions
 */

import { toZonedTime, format } from 'date-fns-tz';

/**
 * StreakState Interface
 * Represents current and historical streak information
 */
export interface StreakState {
  /** Current consecutive training days streak */
  currentStreak: number;
  /** Longest streak ever achieved */
  longestStreak: number;
  /** Last training date (null if never trained) */
  lastTrainingDate: Date | null;
}

/**
 * Session Interface (minimal for streak calculation)
 * Matches Session type from Dexie schema
 */
export interface Session {
  completedAt: Date;
  [key: string]: unknown;
}

/**
 * Get calendar day string in user's timezone
 * Converts date to YYYY-MM-DD format in specified timezone
 *
 * @param date - Date to convert
 * @param timezone - IANA timezone (e.g., 'America/New_York')
 * @returns Calendar day string (YYYY-MM-DD)
 *
 * @example
 * ```ts
 * const date = new Date('2026-01-13T05:00:00Z'); // Midnight EST
 * getCalendarDay(date, 'America/New_York'); // '2026-01-13'
 * ```
 */
export function getCalendarDay(date: Date, timezone: string): string {
  const zonedDate = toZonedTime(date, timezone);
  return format(zonedDate, 'yyyy-MM-dd', { timeZone: timezone });
}

/**
 * Calculate days difference between two dates in user's timezone
 * Uses calendar days (not 24-hour periods) for accurate streak logic
 *
 * @param date1 - First date
 * @param date2 - Second date
 * @param timezone - IANA timezone (e.g., 'America/New_York')
 * @returns Absolute difference in days
 *
 * @example
 * ```ts
 * const date1 = new Date('2026-01-13T10:00:00Z');
 * const date2 = new Date('2026-01-11T10:00:00Z');
 * getDaysDifference(date1, date2, 'America/New_York'); // 2
 * ```
 */
export function getDaysDifference(date1: Date, date2: Date, timezone: string): number {
  const day1 = getCalendarDay(date1, timezone);
  const day2 = getCalendarDay(date2, timezone);

  const date1Ms = new Date(day1).getTime();
  const date2Ms = new Date(day2).getTime();

  const diffMs = Math.abs(date1Ms - date2Ms);
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

/**
 * Calculate streak from session history
 * Timezone-aware streak calculation with consecutive day logic
 *
 * Algorithm:
 * 1. Sort sessions by completedAt DESC (newest first)
 * 2. Group sessions by calendar day in user's timezone
 * 3. Count consecutive days backward from most recent training day
 * 4. Track longest streak found in history
 *
 * Streak continues if sessions exist on consecutive calendar days (user's local timezone).
 * Multiple sessions on same day count as single training day.
 *
 * @param sessions - Array of training sessions
 * @param timezone - IANA timezone (defaults to browser timezone)
 * @returns Streak state with current and longest streak
 *
 * @example
 * ```ts
 * const sessions = [
 *   { completedAt: new Date('2026-01-13T10:00:00Z') },
 *   { completedAt: new Date('2026-01-12T10:00:00Z') },
 *   { completedAt: new Date('2026-01-11T10:00:00Z') },
 * ];
 * calculateStreak(sessions, 'America/New_York');
 * // Returns: { currentStreak: 3, longestStreak: 3, lastTrainingDate: Date(...) }
 * ```
 */
export function calculateStreak(
  sessions: Session[],
  timezone: string = Intl.DateTimeFormat().resolvedOptions().timeZone
): StreakState {
  if (sessions.length === 0) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      lastTrainingDate: null,
    };
  }

  // Sort sessions by completedAt DESC (newest first)
  const sortedSessions = [...sessions].sort(
    (a, b) => b.completedAt.getTime() - a.completedAt.getTime()
  );

  // Group sessions by calendar day
  const daySet = new Set<string>();
  const days: string[] = [];

  for (const session of sortedSessions) {
    const day = getCalendarDay(session.completedAt, timezone);
    if (!daySet.has(day)) {
      daySet.add(day);
      days.push(day);
    }
  }

  // Calculate current streak (consecutive days from most recent)
  let currentStreak = 0;
  if (days.length > 0) {
    currentStreak = 1; // Most recent day counts

    for (let i = 0; i < days.length - 1; i++) {
      const currentDay = new Date(days[i]).getTime();
      const nextDay = new Date(days[i + 1]).getTime();
      const diffDays = (currentDay - nextDay) / (1000 * 60 * 60 * 24);

      if (diffDays === 1) {
        currentStreak++;
      } else {
        break; // Gap found, streak ends
      }
    }
  }

  // Calculate longest streak in history
  let longestStreak = currentStreak;
  let tempStreak = 0;

  for (let i = 0; i < days.length; i++) {
    if (i === 0) {
      tempStreak = 1;
    } else {
      const currentDay = new Date(days[i - 1]).getTime();
      const nextDay = new Date(days[i]).getTime();
      const diffDays = (currentDay - nextDay) / (1000 * 60 * 60 * 24);

      if (diffDays === 1) {
        tempStreak++;
      } else {
        tempStreak = 1; // Reset for new streak
      }
    }

    longestStreak = Math.max(longestStreak, tempStreak);
  }

  return {
    currentStreak,
    longestStreak,
    lastTrainingDate: sortedSessions[0].completedAt,
  };
}

/**
 * Update streak state after session completion
 * Integrates with gamificationStore for live streak updates
 *
 * Logic:
 * - Same day (difference === 0): Keep current streak
 * - Consecutive day (difference === 1): Increment current streak
 * - Gap > 1 day: Reset current streak to 1
 * - Update longest streak if current exceeds it
 *
 * @param userId - User ID for Dexie sync
 * @param sessionDate - Completion date of current session
 * @param currentState - Current streak state from gamificationStore
 * @param timezone - IANA timezone (defaults to browser timezone)
 * @returns Updated streak state
 *
 * @example
 * ```ts
 * const store = useGamificationStore.getState();
 * const currentState = {
 *   currentStreak: store.currentStreak,
 *   longestStreak: store.longestStreak,
 *   lastTrainingDate: store.lastTrainingDate,
 * };
 *
 * const newState = await updateStreakOnSessionComplete(
 *   'user-123',
 *   new Date(),
 *   currentState
 * );
 *
 * store.updateStreak(newState);
 * ```
 */
export async function updateStreakOnSessionComplete(
  userId: string,
  sessionDate: Date,
  currentState: StreakState,
  timezone: string = Intl.DateTimeFormat().resolvedOptions().timeZone
): Promise<StreakState> {
  const { currentStreak, longestStreak, lastTrainingDate } = currentState;

  if (!lastTrainingDate) {
    // First session ever
    return {
      currentStreak: 1,
      longestStreak: 1,
      lastTrainingDate: sessionDate,
    };
  }

  const daysDiff = getDaysDifference(sessionDate, lastTrainingDate, timezone);

  let newCurrentStreak: number;

  if (daysDiff === 0) {
    // Same day, keep streak
    newCurrentStreak = currentStreak;
  } else if (daysDiff === 1) {
    // Consecutive day, increment
    newCurrentStreak = currentStreak + 1;
  } else {
    // Gap > 1, reset
    newCurrentStreak = 1;
  }

  const newLongestStreak = Math.max(longestStreak, newCurrentStreak);

  // Log streak update in dev mode
  if (process.env.NODE_ENV === 'development') {
    console.log('[Streak Calculator] Update:', {
      userId,
      sessionDate: format(sessionDate, 'yyyy-MM-dd HH:mm:ss', { timeZone: timezone }),
      lastTrainingDate: format(lastTrainingDate, 'yyyy-MM-dd HH:mm:ss', { timeZone: timezone }),
      daysDiff,
      currentStreak: newCurrentStreak,
      longestStreak: newLongestStreak,
    });
  }

  return {
    currentStreak: newCurrentStreak,
    longestStreak: newLongestStreak,
    lastTrainingDate: sessionDate,
  };
}

/**
 * Recalculate streak on app load
 * Checks if streak is still valid or has been broken due to inactivity
 *
 * If days since last training > 1, streak is broken (reset to 0).
 * If days === 0 or 1, streak continues (maintain current value).
 *
 * @param currentState - Current streak state from gamificationStore
 * @param timezone - IANA timezone (defaults to user's system timezone)
 * @returns Updated streak state (may have broken streak)
 *
 * @example Basic usage - Check streak on app initialization
 * ```ts
 * const store = useGamificationStore.getState();
 * const currentState = {
 *   currentStreak: store.currentStreak,
 *   longestStreak: store.longestStreak,
 *   lastTrainingDate: store.lastTrainingDate,
 * };
 *
 * const newState = recalculateStreakOnLoad(currentState);
 * if (newState.currentStreak === 0 && currentState.currentStreak > 0) {
 *   toast.info(`Your ${currentState.currentStreak} day streak has ended. Start a new one today!`);
 * }
 * ```
 *
 * @example Edge Case: Same day training (no change)
 * ```ts
 * // User trained earlier today, opens app again same day
 * const state = {
 *   currentStreak: 5,
 *   longestStreak: 10,
 *   lastTrainingDate: new Date('2026-01-13T09:00:00'), // This morning
 * };
 * const result = recalculateStreakOnLoad(state, 'America/New_York');
 * // result.currentStreak === 5 (unchanged, same calendar day)
 * ```
 *
 * @example Edge Case: Next day (streak continues)
 * ```ts
 * // User trained yesterday, opens app today (consecutive days)
 * const state = {
 *   currentStreak: 7,
 *   longestStreak: 15,
 *   lastTrainingDate: new Date('2026-01-12T23:00:00'), // Yesterday
 * };
 * const result = recalculateStreakOnLoad(state, 'America/New_York');
 * // result.currentStreak === 7 (streak continues, will increment on next session)
 * ```
 *
 * @example Edge Case: Missed a day (streak broken)
 * ```ts
 * // User trained 2+ days ago, streak is broken
 * const state = {
 *   currentStreak: 30,
 *   longestStreak: 30,
 *   lastTrainingDate: new Date('2026-01-10T12:00:00'), // 3 days ago
 * };
 * const result = recalculateStreakOnLoad(state, 'America/New_York');
 * // result.currentStreak === 0 (broken)
 * // result.longestStreak === 30 (preserved)
 * ```
 *
 * @example Edge Case: DST transition
 * ```ts
 * // User trained at 1:00 AM on DST spring-forward day (clock jumped to 3:00 AM)
 * const state = {
 *   currentStreak: 10,
 *   longestStreak: 20,
 *   lastTrainingDate: new Date('2026-03-08T01:00:00-05:00'), // Before DST
 * };
 * // App loads next day after DST transition
 * const result = recalculateStreakOnLoad(state, 'America/New_York');
 * // result.currentStreak === 10 (DST handled correctly, uses calendar days not hours)
 * ```
 *
 * @example Edge Case: Midnight boundary
 * ```ts
 * // User trained at 11:59 PM, app loads at 12:01 AM (next calendar day)
 * const state = {
 *   currentStreak: 5,
 *   longestStreak: 8,
 *   lastTrainingDate: new Date('2026-01-12T23:59:00'), // 11:59 PM yesterday
 * };
 * const result = recalculateStreakOnLoad(state, 'America/New_York');
 * // result.currentStreak === 5 (different calendar days but consecutive, streak continues)
 * ```
 *
 * @example Edge Case: No training history
 * ```ts
 * // New user or user who never trained
 * const state = {
 *   currentStreak: 0,
 *   longestStreak: 0,
 *   lastTrainingDate: null,
 * };
 * const result = recalculateStreakOnLoad(state);
 * // result === state (no change, nothing to recalculate)
 * ```
 */
export function recalculateStreakOnLoad(
  currentState: StreakState,
  timezone: string = Intl.DateTimeFormat().resolvedOptions().timeZone
): StreakState {
  const { currentStreak, longestStreak, lastTrainingDate } = currentState;

  if (!lastTrainingDate) {
    // No training history, nothing to recalculate
    return currentState;
  }

  const today = new Date();
  const daysSinceLastTraining = getDaysDifference(today, lastTrainingDate, timezone);

  if (daysSinceLastTraining > 1) {
    // Streak is broken
    if (process.env.NODE_ENV === 'development') {
      console.log('[Streak Calculator] Streak broken:', {
        lastTrainingDate: format(lastTrainingDate, 'yyyy-MM-dd', { timeZone: timezone }),
        daysSinceLastTraining,
        previousStreak: currentStreak,
      });
    }

    return {
      currentStreak: 0,
      longestStreak,
      lastTrainingDate,
    };
  }

  // Streak continues
  return currentState;
}
