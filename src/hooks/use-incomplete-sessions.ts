/**
 * useIncompleteSessions Hook
 * Story 3.8: Training Session Persistence (AC3)
 * Detects incomplete sessions on app load
 */

'use client';

import { useEffect, useState } from 'react';
import { db } from '@/lib/db';
import type { Session } from '@/lib/db/schema';

/**
 * useIncompleteSessions
 * Detects and returns incomplete training sessions from Dexie
 * Only shows sessions from last 24 hours (auto-cleanup old ones)
 *
 * @returns Object with incomplete sessions array and loading state
 *
 * @example
 * ```tsx
 * function App() {
 *   const { incompleteSessions, loading } = useIncompleteSessions();
 *
 *   if (loading) return <div>Loading...</div>;
 *
 *   return incompleteSessions.length > 0 ? (
 *     <ResumeSessionDialog session={incompleteSessions[0]} />
 *   ) : (
 *     <div>No incomplete sessions</div>
 *   );
 * }
 * ```
 */
export function useIncompleteSessions() {
  const [incompleteSessions, setIncompleteSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadIncompleteSessions() {
      try {
        // Query Dexie for sessions with status='in_progress'
        const sessions = await db.sessions
          .where('status')
          .equals('in_progress')
          .toArray();

        // Filter to only sessions from last 24 hours
        const twentyFourHoursAgo = Date.now() - 24 * 60 * 60 * 1000;
        const recentSessions = sessions.filter((session) => {
          const startedAt = session.startedAt instanceof Date
            ? session.startedAt.getTime()
            : new Date(session.startedAt).getTime();

          return startedAt > twentyFourHoursAgo;
        });

        // Auto-cleanup old incomplete sessions (mark as abandoned)
        const oldSessions = sessions.filter((session) => {
          const startedAt = session.startedAt instanceof Date
            ? session.startedAt.getTime()
            : new Date(session.startedAt).getTime();

          return startedAt <= twentyFourHoursAgo;
        });

        for (const oldSession of oldSessions) {
          await db.sessions.update(oldSession.id, {
            status: 'abandoned',
            synced: false,
          });
        }

        setIncompleteSessions(recentSessions);
      } catch (error) {
        console.error('Failed to load incomplete sessions:', error);
        setIncompleteSessions([]);
      } finally {
        setLoading(false);
      }
    }

    loadIncompleteSessions();
  }, []); // Run once on mount

  return { incompleteSessions, loading };
}
