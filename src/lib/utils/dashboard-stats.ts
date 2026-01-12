/**
 * Dashboard Stats Utility
 * Story 6.1: Dashboard Layout & Overview
 * Aggregates dashboard statistics from Dexie sessions and assessments
 */

import { db } from '@/lib/db';
import { subDays } from 'date-fns';

/**
 * Dashboard Stats Interface
 * Aggregates key metrics for dashboard display
 */
export interface DashboardStats {
  /** Number of sessions completed in the last 7 days */
  sessionsThisWeek: number;
  /** Total XP earned across all sessions */
  totalXP: number;
  /** Total training time in milliseconds */
  totalTimeMs: number;
  /** Module ID of most recent training session */
  lastModuleTrained: string | null;
  /** Recommended module from latest assessment */
  recommendedModule: string | null;
}

/**
 * Get Dashboard Stats
 * Queries Dexie for aggregated dashboard statistics
 *
 * @param userId - User ID to fetch stats for
 * @returns Promise<DashboardStats> - Aggregated dashboard statistics
 *
 * @example
 * ```typescript
 * const stats = await getDashboardStats('user-123');
 * console.log(`Sessions this week: ${stats.sessionsThisWeek}`);
 * console.log(`Total XP: ${stats.totalXP}`);
 * ```
 */
export async function getDashboardStats(userId: string): Promise<DashboardStats> {
  // Sessions this week (last 7 days)
  const oneWeekAgo = subDays(new Date(), 7);
  const sessionsThisWeek = await db.sessions
    .where('userId')
    .equals(userId)
    .filter((s) => {
      if (!s.completedAt) return false;
      return new Date(s.completedAt) >= oneWeekAgo;
    })
    .count();

  // Get all sessions for total XP and time calculations
  const allSessions = await db.sessions.where('userId').equals(userId).toArray();

  // Total XP (sum all session xpEarned)
  const totalXP = allSessions.reduce((sum, s) => sum + (s.xpEarned || 0), 0);

  // Total time trained (sum all session durationMs)
  const totalTimeMs = allSessions.reduce((sum, s) => sum + (s.durationMs || 0), 0);

  // Last module trained (most recent session)
  const lastSession = await db.sessions
    .where('userId')
    .equals(userId)
    .reverse()
    .sortBy('completedAt')
    .then((sessions) => sessions[0]);
  const lastModuleTrained = lastSession?.moduleId || null;

  // Recommended module (from latest assessment)
  const latestAssessment = await db.assessments
    .where('userId')
    .equals(userId)
    .reverse()
    .sortBy('completedAt')
    .then((assessments) => assessments[0]);
  const recommendedModule = latestAssessment?.recommendations?.[0]?.moduleId || null;

  return {
    sessionsThisWeek,
    totalXP,
    totalTimeMs,
    lastModuleTrained,
    recommendedModule,
  };
}

/**
 * Format duration from milliseconds to human-readable string
 *
 * @param ms - Duration in milliseconds
 * @returns Formatted string (e.g., "2.5 hrs", "45 min")
 *
 * @example
 * ```typescript
 * formatDuration(9000000); // "2.5 hrs"
 * formatDuration(2700000); // "45 min"
 * ```
 */
export function formatDuration(ms: number): string {
  const hours = ms / (1000 * 60 * 60);
  const minutes = ms / (1000 * 60);

  if (hours >= 1) {
    return `${hours.toFixed(1)} hrs`;
  } else if (minutes >= 1) {
    return `${Math.round(minutes)} min`;
  } else {
    return '< 1 min';
  }
}
