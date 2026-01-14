'use client';

/**
 * Progress Page Client Component
 * Story 6.2: Skill Progress Cards - Full Skills Grid
 * Story 6.3: Trend Graphs - Interactive XP and Skill Progress Charts
 * Displays comprehensive skill progress with tabs for different views
 */

import { useState, useMemo, useEffect } from 'react';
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
import type { Session } from '@/lib/db/schema';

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

// Story 6.4: Session History imports
import { SessionHistoryList } from '@/components/progress/session-history-list';
import { SessionHistoryListSkeleton } from '@/components/progress/session-history-list-skeleton';
import { SessionHistoryFilters } from '@/components/progress/session-history-filters';
import { SessionDetailModal } from '@/components/progress/session-detail-modal';
import {
  getSessionHistory,
  type SessionHistoryFilters as HistoryFilters,
} from '@/lib/utils/session-history';

// Story 6.6: Improvement Metrics imports
import { ImprovementMetricsCard } from '@/components/progress/improvement-metrics-card';
import { PersonalBestsCard } from '@/components/progress/personal-bests-card';
import { calculateImprovementMetrics } from '@/lib/utils/improvement-metrics';
import { getPersonalBests } from '@/lib/utils/personal-bests';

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

  // Story 6.4: Session History state
  const [historyFilters, setHistoryFilters] = useState<HistoryFilters>({});
  const [historyPage, setHistoryPage] = useState(1);
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Story 6.6: Improvement Metrics state
  const [selectedMetricSkillId, setSelectedMetricSkillId] = useState<string | null>(null);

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

  // Story 6.4: Session history query
  const historyResult = useLiveQuery(
    async () => {
      if (!userId) return null;
      return getSessionHistory(userId, historyFilters, { page: historyPage, limit: 50 });
    },
    [userId, historyFilters, historyPage]
  );

  // Story 6.6: Improvement metrics query
  const improvementMetrics = useLiveQuery(
    async () => {
      if (!userId || !selectedMetricSkillId) return null;
      return calculateImprovementMetrics(userId, selectedMetricSkillId);
    },
    [userId, selectedMetricSkillId]
  );

  // Story 6.6: Personal bests query
  const personalBests = useLiveQuery(
    async () => {
      if (!userId) return [];
      return getPersonalBests(userId);
    },
    [userId]
  );

  // Story 6.4: Update URL when filters/page change (optional - for shareable links)
  useEffect(() => {
    // Skip URL update if no filters/pagination active (avoid unnecessary navigation)
    const hasFiltersOrPagination =
      historyFilters.moduleId ||
      historyFilters.startDate ||
      historyFilters.endDate ||
      historyPage > 1;

    if (!hasFiltersOrPagination) return;

    const params = new URLSearchParams();
    if (historyFilters.moduleId) params.set('module', historyFilters.moduleId);
    if (historyFilters.startDate) params.set('startDate', historyFilters.startDate.toISOString().split('T')[0]);
    if (historyFilters.endDate) params.set('endDate', historyFilters.endDate.toISOString().split('T')[0]);
    if (historyPage > 1) params.set('page', historyPage.toString());

    const queryString = params.toString();
    const newUrl = `/progress?${queryString}`;
    router.replace(newUrl, { scroll: false });
  }, [historyFilters, historyPage, router]);

  // Story 6.4: Reset page to 1 when filters change
  useEffect(() => {
    setHistoryPage(1);
  }, [historyFilters]);

  // Story 6.4: Handle session click
  const handleSessionClick = (session: Session) => {
    setSelectedSession(session);
    setModalOpen(true);
  };

  // Story 6.4: Handle modal close
  const handleCloseModal = () => {
    setModalOpen(false);
    setTimeout(() => setSelectedSession(null), 300);
  };

  // Story 6.4: Handle clear filters
  const handleClearFilters = () => {
    setHistoryFilters({});
  };

  // Story 6.4: Get modules and skills for filters
  const modules = [
    { id: 'pattern-recognition', name: 'Pattern Recognition' },
    { id: 'color-discrimination', name: 'Color Discrimination' },
    { id: 'mental-rotation', name: 'Mental Rotation' },
    { id: 'visual-search', name: 'Visual Search' },
  ];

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
          <TabsTrigger value="metrics">Metrics</TabsTrigger>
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

        {/* Metrics Tab - Story 6.6 */}
        <TabsContent value="metrics" className="space-y-4">
          <div className="space-y-4">
            {/* Personal Bests Section */}
            <div>
              <h2 className="text-xl font-semibold mb-4">Personal Bests</h2>
              <PersonalBestsCard
                personalBests={personalBests || []}
                isLoading={personalBests === undefined}
                maxDisplay={10}
                size="md"
              />
            </div>

            {/* Improvement Metrics Section */}
            <div>
              <h2 className="text-xl font-semibold mb-4">Improvement Analysis</h2>

              {/* Skill Selector for Metrics */}
              <div className="mb-4">
                <p className="text-sm text-muted-foreground mb-2">
                  Select a skill to view detailed improvement metrics
                </p>
                <SkillSelector
                  selectedSkillId={selectedMetricSkillId}
                  onChange={setSelectedMetricSkillId}
                />
              </div>

              {/* Improvement Metrics Card */}
              {selectedMetricSkillId ? (
                <ImprovementMetricsCard
                  metrics={improvementMetrics || null}
                  isLoading={improvementMetrics === undefined}
                  size="md"
                />
              ) : (
                <Card>
                  <CardContent className="pt-6 text-center text-muted-foreground">
                    <p>Select a skill above to view improvement metrics</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </TabsContent>

        {/* History Tab - Story 6.4 */}
        <TabsContent value="history" className="space-y-4">
          {/* Filters */}
          <SessionHistoryFilters
            filters={historyFilters}
            onFiltersChange={setHistoryFilters}
            modules={modules}
          />

          {/* Session List */}
          {!historyResult ? (
            // Loading state
            <SessionHistoryListSkeleton />
          ) : (
            <SessionHistoryList
              sessions={historyResult.sessions}
              total={historyResult.total}
              page={historyResult.page}
              totalPages={historyResult.totalPages}
              onPageChange={setHistoryPage}
              onSessionClick={handleSessionClick}
              hasActiveFilters={
                Boolean(historyFilters.moduleId) ||
                Boolean(historyFilters.startDate) ||
                Boolean(historyFilters.endDate)
              }
              onClearFilters={handleClearFilters}
            />
          )}

          {/* Session Detail Modal */}
          <SessionDetailModal
            session={selectedSession}
            isOpen={modalOpen}
            onClose={handleCloseModal}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
