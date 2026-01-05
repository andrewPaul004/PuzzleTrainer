/**
 * Progress Page
 * Story 1-3: Core Layout Components (placeholder)
 * Story 3-8: Training Session Persistence (session history - AC5)
 */

'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { db, type Session } from '@/lib/db';
import { formatDistanceToNow } from 'date-fns';

export default function ProgressPage() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadSessions() {
      try {
        // Story 3.8 AC5: Query all sessions ordered by startedAt
        const allSessions = await db.sessions
          .orderBy('startedAt')
          .reverse()
          .toArray();

        setSessions(allSessions);
      } catch (error) {
        console.error('Failed to load sessions:', error);
      } finally {
        setLoading(false);
      }
    }

    loadSessions();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Progress</h1>
        <p className="text-muted-foreground">Loading session history...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Progress</h1>
        <p className="text-muted-foreground">
          Track your training sessions and progress over time.
        </p>
      </div>

      {/* Story 3.8 AC5: Session History */}
      <Card>
        <CardHeader>
          <CardTitle>Session History</CardTitle>
          <CardDescription>
            Your recent training sessions ({sessions.length} total)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {sessions.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No training sessions yet. Start a training module to begin!
            </p>
          ) : (
            <div className="space-y-4" data-testid="session-history">
              {sessions.map((session) => {
                const statusColor =
                  session.status === 'completed'
                    ? 'bg-green-500'
                    : session.status === 'abandoned'
                    ? 'bg-yellow-500'
                    : 'bg-blue-500';

                const statusLabel =
                  session.status === 'in_progress' ? 'In Progress' :
                  session.status === 'completed' ? 'Completed' :
                  'Abandoned';

                return (
                  <div
                    key={session.id}
                    className="flex items-center justify-between border-b pb-4 last:border-0"
                    data-testid={`session-item-${session.status}`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium capitalize">
                          {session.moduleId.replace(/-/g, ' ')}
                        </span>
                        <Badge
                          variant="secondary"
                          className={statusColor}
                          data-testid={`status-badge-${session.status}`}
                        >
                          {statusLabel}
                        </Badge>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {formatDistanceToNow(new Date(session.startedAt), {
                          addSuffix: true,
                        })}
                        {' • '}
                        {session.rounds.length}/{10} rounds
                        {session.status === 'completed' && (
                          <>
                            {' • '}
                            Score: {session.score}%
                          </>
                        )}
                        {' • '}
                        Difficulty: {session.difficulty}
                      </div>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {Math.round(session.durationMs / 1000)}s
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
