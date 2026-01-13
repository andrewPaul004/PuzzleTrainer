/**
 * Trend Data Utilities
 * Handles time-series data aggregation, filtering, and transformation for trend graphs
 *
 * @module trend-data
 */

import { db } from '@/lib/db';
import type { Session } from '@/lib/db/schema';
import { format, subDays, subMonths } from 'date-fns';

/**
 * Time range options for filtering trend data
 */
export type TimeRange = 'week' | 'month' | 'all';

/**
 * Data point structure for Recharts line charts
 */
export interface GraphDataPoint {
  /** ISO date string (YYYY-MM-DD) */
  date: string;
  /** Formatted label for X-axis display */
  dateLabel: string;
  /** Y-axis value (XP or score depending on graph type) */
  value: number;
  /** Session ID for tooltip lookup (optional) */
  sessionId?: string;
  /** Number of sessions aggregated into this data point (for Overall XP) */
  sessionCount?: number;
}

/**
 * Get consistent date key for grouping sessions by day (YYYY-MM-DD format)
 * Uses local timezone to match how sessions are stored
 *
 * @param date - Date to extract key from
 * @returns Date string in YYYY-MM-DD format (local timezone)
 *
 * @example
 * getDateKey(new Date('2024-01-15T10:00:00')) // => '2024-01-15'
 */
function getDateKey(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

/**
 * Format date label based on time range selection
 *
 * @param date - Date to format
 * @param timeRange - Selected time range filter
 * @returns Formatted date string for X-axis
 *
 * @example
 * formatDateLabel(new Date('2024-01-15'), 'week') // => 'Mon'
 * formatDateLabel(new Date('2024-01-15'), 'month') // => 'Jan 15'
 * formatDateLabel(new Date('2024-01-15'), 'all') // => 'Jan'
 */
export function formatDateLabel(date: Date, timeRange: TimeRange): string {
  switch (timeRange) {
    case 'week':
      return format(date, 'EEE'); // Mon, Tue, Wed
    case 'month':
      return format(date, 'MMM d'); // Jan 1, Jan 8
    case 'all':
      return format(date, 'MMM'); // Jan, Feb, Mar
    default:
      return format(date, 'MMM d');
  }
}

/**
 * Aggregate multiple sessions on the same day into a single session
 * Used for Overall XP chart to reduce clutter on X-axis
 *
 * @param sessions - Array of sessions sorted by completedAt ASC
 * @returns Array of sessions with XP summed by day
 *
 * @example
 * // 3 sessions on same day with XP 30, 30, 40
 * // Returns: 1 session with XP 100
 */
export function aggregateSessionsByDay(sessions: Session[]): Session[] {
  if (sessions.length === 0) return [];

  // Group sessions by date (YYYY-MM-DD) using local timezone
  const grouped = new Map<string, Session[]>();

  sessions.forEach((session) => {
    const date = new Date(session.completedAt || session.startedAt);
    const dateKey = getDateKey(date);

    if (!grouped.has(dateKey)) {
      grouped.set(dateKey, []);
    }
    grouped.get(dateKey)!.push(session);
  });

  // Aggregate sessions for each date
  const aggregated: Session[] = [];

  // Sort keys to maintain chronological order
  const sortedKeys = Array.from(grouped.keys()).sort();

  sortedKeys.forEach((dateKey) => {
    const daySessions = grouped.get(dateKey)!;

    // Use first session as base
    const firstSession = daySessions[0];

    // Sum XP from all sessions on this day
    const totalXP = daySessions.reduce((sum, s) => sum + s.xpEarned, 0);

    aggregated.push({
      ...firstSession,
      xpEarned: totalXP,
    });
  });

  return aggregated;
}

/**
 * Get Overall XP growth data for line chart
 * Returns cumulative XP over time with sessions aggregated by day
 *
 * @param userId - User ID to query
 * @param timeRange - Time range filter (week/month/all)
 * @returns Array of graph data points with cumulative XP
 *
 * @example
 * const data = await getOverallXPGraphData('user1', 'month');
 * // Returns: [{ date: '2024-01-01', dateLabel: 'Jan 1', value: 100, sessionCount: 2 }, ...]
 */
export async function getOverallXPGraphData(
  userId: string,
  timeRange: TimeRange
): Promise<GraphDataPoint[]> {
  // Calculate cutoff date based on time range
  const now = new Date();
  let cutoffDate: Date;

  switch (timeRange) {
    case 'week':
      cutoffDate = subDays(now, 7);
      break;
    case 'month':
      cutoffDate = subMonths(now, 1);
      break;
    case 'all':
      cutoffDate = new Date(0); // Epoch start (all time)
      break;
  }

  // Query sessions from Dexie
  const allSessions = await db.sessions
    .where('userId')
    .equals(userId)
    .sortBy('completedAt');

  // Filter by time range
  const filteredSessions = allSessions.filter((session) => {
    const sessionDate = new Date(session.completedAt || session.startedAt);
    return sessionDate >= cutoffDate && sessionDate <= now;
  });

  if (filteredSessions.length === 0) return [];

  // Aggregate sessions by day
  const aggregatedSessions = aggregateSessionsByDay(filteredSessions);

  // Calculate cumulative XP and format data points
  let cumulativeXP = 0;
  const dataPoints: GraphDataPoint[] = [];

  // Count sessions per day for tooltip
  const sessionCountsByDay = new Map<string, number>();
  filteredSessions.forEach((session) => {
    const dateKey = getDateKey(new Date(session.completedAt || session.startedAt));
    sessionCountsByDay.set(dateKey, (sessionCountsByDay.get(dateKey) || 0) + 1);
  });

  aggregatedSessions.forEach((session) => {
    cumulativeXP += session.xpEarned;

    const sessionDate = new Date(session.completedAt || session.startedAt);
    const dateKey = getDateKey(sessionDate);

    dataPoints.push({
      date: dateKey,
      dateLabel: formatDateLabel(sessionDate, timeRange),
      value: cumulativeXP,
      sessionId: session.id,
      sessionCount: sessionCountsByDay.get(dateKey) || 1,
    });
  });

  return dataPoints;
}

/**
 * Get skill-specific progress data for line chart
 * Returns session scores over time (NOT aggregated by day)
 *
 * @param userId - User ID to query
 * @param skillId - Skill ID to filter by
 * @param timeRange - Time range filter (week/month/all)
 * @returns Array of graph data points with session scores
 *
 * @example
 * const data = await getSkillGraphData('user1', 'pattern-recognition', 'week');
 * // Returns: [{ date: '2024-01-15', dateLabel: 'Mon', value: 85, sessionId: 'session-1' }, ...]
 */
export async function getSkillGraphData(
  userId: string,
  skillId: string,
  timeRange: TimeRange
): Promise<GraphDataPoint[]> {
  // Calculate cutoff date based on time range
  const now = new Date();
  let cutoffDate: Date;

  switch (timeRange) {
    case 'week':
      cutoffDate = subDays(now, 7);
      break;
    case 'month':
      cutoffDate = subMonths(now, 1);
      break;
    case 'all':
      cutoffDate = new Date(0); // Epoch start (all time)
      break;
  }

  // Query sessions from Dexie for specific skill
  const allSessions = await db.sessions
    .where('userId')
    .equals(userId)
    .sortBy('completedAt');

  // Filter by skillId and time range
  const filteredSessions = allSessions.filter((session) => {
    const sessionDate = new Date(session.completedAt || session.startedAt);
    return (
      session.skillId === skillId &&
      sessionDate >= cutoffDate &&
      sessionDate <= now
    );
  });

  if (filteredSessions.length === 0) return [];

  // Map sessions to data points (one per session, NOT aggregated)
  const dataPoints: GraphDataPoint[] = filteredSessions.map((session) => {
    const sessionDate = new Date(session.completedAt || session.startedAt);
    const dateKey = getDateKey(sessionDate);

    return {
      date: dateKey,
      dateLabel: formatDateLabel(sessionDate, timeRange),
      value: Math.min(session.score, 100), // Cap at 100 for display
      sessionId: session.id,
    };
  });

  return dataPoints;
}
