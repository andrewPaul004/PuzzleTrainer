'use client';

/**
 * Progress Page Client Component
 * Story 6.2: Skill Progress Cards - Full Skills Grid
 * Story 6.3: Trend Graphs - Interactive XP and Skill Progress Charts
 * Displays comprehensive skill progress with tabs for different views
 */

import { useState, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { getAllSkillProgress } from '@/lib/utils/skill-progress';
import { SkillsGrid } from '@/components/progress/skills-grid';
import { SkillProgressCardSkeleton } from '@/components/progress/skill-progress-card-skeleton';
import { useUserStore } from '@/lib/stores/user-store';
import { useRouter } from 'next/navigation';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { db } from '@/lib/db';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';

// Story 6.3: Trend Graphs imports
import { TrendGraph } from '@/components/shared/trend-graph';
import { TrendGraphTooltip } from '@/components/shared/trend-graph-tooltip';
import { TrendGraphSkeleton } from '@/components/shared/trend-graph-skeleton';
import { TimeRangeSelector } from '@/components/progress/time-range-selector';
import { SkillSelector } from '@/components/progress/skill-selector';
import {
  getOverallXPGraphData,
  getSkillGraphData,
  type TimeRange,
  type GraphDataPoint,
} from '@/lib/utils/trend-data';
import { calculateTrendLine } from '@/lib/utils/trend-line';
import { SKILLS } from '@/lib/constants/skills';

export interface ProgressClientProps {
  userId: string;
}

export function ProgressClient({ userId: initialUserId }: ProgressClientProps) {
  const router = useRouter();
  const { currentUser } = useUserStore();
  const userId = currentUser?.id || initialUserId;

  // Story 6.3: Graph state
  const [timeRange, setTimeRange] = useState<TimeRange>('month');
  const [selectedSkillId, setSelectedSkillId] = useState<string | null>(null);

  // Reactive skill progress
  const skillProgress = useLiveQuery(
    () => getAllSkillProgress(userId),
    [userId]
  );

  // Reactive session history
  const sessions = useLiveQuery(
    () => db.sessions.orderBy('startedAt').reverse().toArray(),
    []
  );

  // Story 6.3: Graph data
  const graphData = useLiveQuery(
    async () => {
      if (!userId) return [];
      if (selectedSkillId === null) {
        return getOverallXPGraphData(userId, timeRange);
      } else {
        return getSkillGraphData(userId, selectedSkillId, timeRange);
      }
    },
    [userId, selectedSkillId, timeRange]
  );

  // Story 6.3: Calculate trend line for skill graphs
  const chartData = useMemo(() => {
    if (!graphData || graphData.length === 0) return [];

    // Only calculate trend line for skill graphs with 3+ data points
    if (selectedSkillId && graphData.length >= 3) {
      const withTrend = calculateTrendLine(graphData);
      return withTrend;
    }

    return graphData;
  }, [graphData, selectedSkillId]);

  // Story 6.3: Generate graph title
  const graphTitle = useMemo(() => {
    if (selectedSkillId === null) {
      return 'Overall XP Growth';
    }
    const skill = SKILLS.find((s) => s.id === selectedSkillId);
    return skill ? `${skill.name} Progress` : 'Skill Progress';
  }, [selectedSkillId]);

  // Story 6.3: Handle empty state CTA
  const handleStartTraining = () => {
    if (selectedSkillId) {
      router.push(`/train/${selectedSkillId}`);
    }
  };

  // Story 6.3: Empty state message
  const emptyStateMessage = useMemo(() => {
    if (selectedSkillId) {
      const skill = SKILLS.find((s) => s.id === selectedSkillId);
      return skill
        ? `No training data yet for ${skill.name}`
        : 'No training data for this skill';
    }
    return 'No training sessions yet';
  }, [selectedSkillId]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Progress</h1>
        <p className="text-muted-foreground">
          Track your training sessions and skill development over time.
        </p>
      </div>

      <Tabs defaultValue="skills" className="w-full">
        <TabsList>
          <TabsTrigger value="skills">Skills</TabsTrigger>
          <TabsTrigger value="graphs">Graphs</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>

        {/* Skills Tab */}
        <TabsContent value="skills" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Skill Progress</h2>
            <p className="text-sm text-muted-foreground">
              {skillProgress?.length || 0} skills tracked
            </p>
          </div>

          {!skillProgress ? (
            // Loading state: Show skeleton grid
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <SkillProgressCardSkeleton key={i} />
              ))}
            </div>
          ) : skillProgress.length > 0 ? (
            <SkillsGrid
              skills={skillProgress}
              recommendedSkillIds={[]} // TODO: Get from assessment
              onSkillClick={(skillId) => router.push(`/train/${skillId}`)}
            />
          ) : (
            <Card>
              <CardContent className="pt-6 text-center text-muted-foreground">
                <p>No skills data yet. Complete a training session to get started!</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Graphs Tab - Story 6.3 */}
        <TabsContent value="graphs" className="space-y-4">
          <div className="space-y-4">
            {/* Controls Section */}
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
              {/* Skill Selector */}
              <div className="w-full sm:w-64">
                <SkillSelector
                  selectedSkillId={selectedSkillId}
                  onChange={setSelectedSkillId}
                />
              </div>

              {/* Time Range Selector */}
              <div className="w-full sm:w-auto">
                <TimeRangeSelector
                  value={timeRange}
                  onChange={setTimeRange}
                />
              </div>
            </div>

            {/* Graph Section */}
            {!graphData ? (
              // Loading state
              <TrendGraphSkeleton height={300} />
            ) : (
              <TrendGraph
                data={chartData}
                type={selectedSkillId ? 'score' : 'xp'}
                title={graphTitle}
                showTrendLine={selectedSkillId !== null && chartData.length >= 3}
                height={300}
                emptyStateMessage={emptyStateMessage}
                onEmptyStateCTA={selectedSkillId ? handleStartTraining : undefined}
                tooltipContent={
                  <TrendGraphTooltip
                    type={selectedSkillId ? 'score' : 'xp'}
                    sessions={sessions || []}
                  />
                }
              />
            )}
          </div>
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle>Session History</CardTitle>
              <CardDescription>
                Your recent training sessions ({sessions?.length || 0} total)
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!sessions || sessions.length === 0 ? (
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
        </TabsContent>
      </Tabs>
    </div>
  );
}
