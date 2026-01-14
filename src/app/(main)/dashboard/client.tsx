/**
 * Dashboard Client Component
 * Story 6.1: Dashboard Layout & Overview
 * Client component with reactive data using useLiveQuery
 */

'use client';

import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { useUserStore } from '@/lib/stores/user-store';
import { useGamificationStore } from '@/lib/stores/gamification-store';
import { getDashboardStats, formatDuration, type DashboardStats } from '@/lib/utils/dashboard-stats';
import { StatsCard } from '@/components/shared/stats-card';
import { XPBar } from '@/components/gamification/xp-bar';
import { StreakDisplay } from '@/components/gamification/streak-display';
import { DailyChallenge, type DailyChallengeData } from '@/components/gamification/daily-challenge';
import { RecentActivity, type RecentActivitySession } from '@/components/dashboard/recent-activity';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import React, { useMemo } from 'react';
import { SkillsGrid } from '@/components/progress/skills-grid';
import { SkillProgressCardSkeleton } from '@/components/progress/skill-progress-card-skeleton';
import { getAllSkillProgress } from '@/lib/utils/skill-progress';
import { TotalTrainingTimeCard } from '@/components/progress/total-training-time-card';

/**
 * Dashboard Client Props Interface
 */
export interface DashboardClientProps {
  /** User ID for data queries */
  userId: string;
  /** Initial stats from server component */
  initialStats: DashboardStats;
  /** User display name */
  userName: string;
  /** Initial XP value */
  initialXP: number;
  /** Initial level */
  initialLevel: number;
  /** Initial streak */
  initialStreak: number;
}

/**
 * Dashboard Client Component
 * Renders dashboard with reactive data using useLiveQuery
 *
 * @example
 * ```tsx
 * <DashboardClient
 *   userId="user-123"
 *   initialStats={stats}
 *   userName="Andrew"
 *   initialXP={450}
 *   initialLevel={12}
 *   initialStreak={7}
 * />
 * ```
 */
export function DashboardClient({
  userId: initialUserId,
  initialStats,
  userName: initialUserName,
  initialXP,
  initialLevel,
  initialStreak,
}: DashboardClientProps) {
  const router = useRouter();

  // Get user from store
  const { currentUser } = useUserStore();
  const userId = currentUser?.id || initialUserId;
  const userName = currentUser?.displayName || initialUserName;

  // Reactive stats from Dexie
  const liveStats = useLiveQuery(
    () => getDashboardStats(userId),
    [userId],
    initialStats
  );

  // Reactive gamification data from store
  const { xp, level, currentStreak, longestStreak } = useGamificationStore();

  // Use store values if available, otherwise use initial values
  const displayXP = xp || initialXP;
  const displayLevel = level || initialLevel;
  const displayStreak = currentStreak || initialStreak;
  const displayLongestStreak = longestStreak || initialStreak; // Use initialStreak as fallback

  // Calculate XP to next level (level * 100 per architecture)
  const xpToNextLevel = (displayLevel + 1) * 100;

  // Reactive recent sessions (last 3)
  const recentSessions = useLiveQuery(
    () =>
      db.sessions
        .where('userId')
        .equals(userId)
        .reverse()
        .sortBy('completedAt')
        .then((sessions) => sessions.slice(0, 3)),
    [userId]
  );

  // Transform sessions to RecentActivitySession format
  const recentActivitySessions: RecentActivitySession[] = useMemo(() => {
    if (!recentSessions) return [];
    return recentSessions
      .filter((session) => session.completedAt) // Filter out sessions without completedAt
      .map((session) => ({
        id: session.id,
        moduleId: session.moduleId,
        moduleName: session.moduleId
          .split('-')
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' '),
        score: session.score,
        completedAt: new Date(session.completedAt!), // Safe because we filtered
        xpEarned: session.xpEarned || 0,
      }));
  }, [recentSessions]);

  // Daily challenge data (placeholder - will be implemented in Epic 7)
  const dailyChallenge: DailyChallengeData | null = null;

  // Reactive skill progress data
  const skillProgress = useLiveQuery(
    () => getAllSkillProgress(userId),
    [userId]
  );

  // Get top 3-4 skills for dashboard preview (recommended + most recent)
  const previewSkills = useMemo(() => {
    if (!skillProgress) return [];
    // Return first 4 skills (already sorted by recommended → recent → level)
    return skillProgress.slice(0, 4);
  }, [skillProgress]);

  // Determine Continue Training CTA text and navigation
  const getContinueTrainingAction = () => {
    if (liveStats?.recommendedModule) {
      return {
        text: `Continue ${liveStats.recommendedModule
          .split('-')
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' ')}`,
        path: `/train/${liveStats.recommendedModule}`,
      };
    } else if (liveStats?.lastModuleTrained) {
      return {
        text: `Continue ${liveStats.lastModuleTrained
          .split('-')
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' ')}`,
        path: `/train/${liveStats.lastModuleTrained}`,
      };
    } else {
      return {
        text: 'Start Training',
        path: '/train',
      };
    }
  };

  const continueTrainingAction = getContinueTrainingAction();

  return (
    <div className="space-y-6">
      {/* Greeting + XP + Streak */}
      <div className="space-y-4">
        <div className="flex justify-between items-center flex-wrap gap-4">
          <h1
            data-testid="dashboard-greeting"
            className="text-2xl font-bold"
          >
            Welcome back, {userName}! Level {displayLevel}
          </h1>
          {/* Desktop: Streak in header */}
          <div className="hidden md:block">
            <StreakDisplay
              currentStreak={displayStreak}
              longestStreak={displayLongestStreak}
              size="md"
            />
          </div>
        </div>

        <XPBar
          currentXP={displayXP}
          xpToNextLevel={xpToNextLevel}
          currentLevel={displayLevel}
        />
      </div>

      {/* Mobile: Streak in quick stats */}
      <div className="block md:hidden mb-4">
        <div className="bg-card rounded-lg border border-border p-4">
          <StreakDisplay
            currentStreak={displayStreak}
            longestStreak={displayLongestStreak}
            size="md"
          />
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatsCard
          title="Sessions This Week"
          value={liveStats?.sessionsThisWeek || 0}
          testId="stat-sessions-week"
        />
        <StatsCard
          title="Total XP"
          value={liveStats?.totalXP || 0}
          testId="stat-total-xp"
        />
        {/* Story 6.6: Total Training Time Card */}
        <TotalTrainingTimeCard
          userId={userId}
          size="sm"
          testId="total-training-time"
        />
      </div>

      {/* Continue Training CTA */}
      <div className="flex justify-center">
        <Button
          size="lg"
          data-testid="continue-training-cta"
          onClick={() => router.push(continueTrainingAction.path)}
        >
          {continueTrainingAction.text}
        </Button>
      </div>

      {/* Daily Challenge + Recent Activity */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {dailyChallenge && <DailyChallenge challenge={dailyChallenge} />}
        <RecentActivity sessions={recentActivitySessions} />
      </div>

      {/* Your Skills Section */}
      <div className="space-y-4" data-testid="skills-section">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold">Your Skills</h2>
          <Button
            variant="link"
            onClick={() => router.push('/progress')}
            data-testid="view-all-skills-link"
          >
            View All Skills →
          </Button>
        </div>
        {!skillProgress ? (
          // Loading state: Show skeleton grid
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <SkillProgressCardSkeleton key={i} />
            ))}
          </div>
        ) : previewSkills.length > 0 ? (
          <SkillsGrid
            skills={previewSkills}
            recommendedSkillIds={[]} // TODO: Get from assessment when implemented
            onSkillClick={(skillId) => {
              // Navigate to skill training module
              router.push(`/train/${skillId}`);
            }}
          />
        ) : null}
      </div>
    </div>
  );
}
