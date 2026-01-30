'use client';

/**
 * Challenges Client Component
 * Story 7.6: Daily Challenges
 *
 * Displays today's challenge, challenge history, and completion stats
 * Client component with reactive data using useLiveQuery
 *
 * @see AC-7.6.3
 * @see docs/sprint-artifacts/7-6-daily-challenges.md
 */

import { useLiveQuery } from 'dexie-react-hooks';
import { format, startOfDay, subDays } from 'date-fns';
import { Trophy, Target, Calendar, Flame } from 'lucide-react';
import { db } from '@/lib/db';
import { useUserStore } from '@/lib/stores/user-store';
import { useDailyChallenge } from '@/hooks/use-daily-challenge';
import { DailyChallenge } from '@/components/gamification/daily-challenge';
import { Card } from '@/components/ui/card';
import { StatsCard } from '@/components/shared/stats-card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { DailyChallengeEntity } from '@/lib/db/schema';

/**
 * Challenge history item component
 */
function ChallengeHistoryItem({ challenge }: { challenge: DailyChallengeEntity }) {
  const isCompleted = challenge.completed;
  const challengeDate = new Date(challenge.date);

  // Get challenge description based on type
  function getDescription() {
    switch (challenge.type) {
      case 'complete_sessions':
        return `Complete ${challenge.targetCount} session${challenge.targetCount! > 1 ? 's' : ''}`;
      case 'score_threshold':
        return `Score ${challenge.targetScorePercent}% or higher`;
      case 'train_skill':
        const moduleName = challenge.targetModuleId
          ?.split('-')
          .map(word => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' ');
        return `Complete ${moduleName} session`;
      case 'streak_maintain':
        return 'Maintain training streak';
      default:
        return 'Complete challenge';
    }
  }

  return (
    <Card
      className={cn(
        'p-4 transition-all',
        isCompleted ? 'border-green-500/30 bg-green-500/5' : 'border-muted bg-card/50 opacity-60'
      )}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={cn(
            'flex items-center justify-center w-10 h-10 rounded-full',
            isCompleted ? 'bg-green-500/10' : 'bg-muted'
          )}>
            {isCompleted ? (
              <Trophy className="w-5 h-5 text-green-500" />
            ) : (
              <Target className="w-5 h-5 text-muted-foreground" />
            )}
          </div>
          <div>
            <p className="font-medium">{getDescription()}</p>
            <p className="text-sm text-muted-foreground">
              {format(challengeDate, 'EEEE, MMM d, yyyy')}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isCompleted ? (
            <Badge className="bg-green-600 text-green-100 border-green-500">
              +{challenge.bonusXP} XP
            </Badge>
          ) : (
            <Badge variant="outline" className="text-muted-foreground">
              Missed
            </Badge>
          )}
        </div>
      </div>
    </Card>
  );
}

/**
 * Challenges Client Component
 */
export default function ChallengesClient() {
  const { currentUser } = useUserStore();
  const userId = currentUser?.id || 'guest';

  // Get today's challenge
  const { challenge, timeUntilReset } = useDailyChallenge(userId);

  // Get challenge history (last 7 days)
  const challengeHistory = useLiveQuery(
    async () => {
      const today = format(new Date(), 'yyyy-MM-dd');
      const sevenDaysAgo = format(subDays(new Date(), 6), 'yyyy-MM-dd');

      const challenges = await db.dailyChallenges
        .where('userId')
        .equals(userId)
        .and(challenge => challenge.date >= sevenDaysAgo && challenge.date <= today)
        .reverse()
        .sortBy('date');

      return challenges;
    },
    [userId]
  );

  // Calculate stats from history
  const completedThisWeek = challengeHistory?.filter(c => c.completed).length || 0;
  const totalBonusXP = challengeHistory?.filter(c => c.completed).reduce((sum, c) => sum + c.bonusXP, 0) || 0;

  // Calculate challenge streak (consecutive days completed)
  const challengeStreak = (() => {
    if (!challengeHistory || challengeHistory.length === 0) return 0;

    let streak = 0;
    const sortedHistory = [...challengeHistory].reverse(); // Most recent first

    for (const challenge of sortedHistory) {
      if (challenge.completed) {
        streak++;
      } else {
        break; // Streak broken
      }
    }

    return streak;
  })();

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Daily Challenges</h1>
        <p className="text-muted-foreground">
          Complete daily challenges to earn bonus XP and maintain your streak
        </p>
      </div>

      {/* Today's Challenge */}
      <div className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
          <Trophy className="w-6 h-6 text-primary" />
          Today's Challenge
        </h2>
        <div className="max-w-2xl">
          <DailyChallenge challenge={challenge || null} timeUntilReset={timeUntilReset} />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <StatsCard
          title="Completed This Week"
          value={completedThisWeek}
          icon={<Trophy className="w-5 h-5 text-primary" />}
          testId="stat-challenges-week"
        />
        <StatsCard
          title="Bonus XP This Week"
          value={totalBonusXP}
          icon={<Target className="w-5 h-5 text-yellow-500" />}
          testId="stat-bonus-xp-week"
        />
        <StatsCard
          title="Challenge Streak"
          value={challengeStreak}
          icon={<Flame className="w-5 h-5 text-orange-500" />}
          testId="stat-challenge-streak"
        />
      </div>

      {/* Challenge History */}
      <div className="mb-8" data-testid="challenge-history">
        <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
          <Calendar className="w-6 h-6 text-primary" />
          Challenge History
        </h2>

        {!challengeHistory ? (
          // Loading state
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-20 bg-muted animate-pulse rounded" />
            ))}
          </div>
        ) : challengeHistory.length > 0 ? (
          <div className="space-y-3">
            {challengeHistory.map((challenge) => (
              <ChallengeHistoryItem key={challenge.id} challenge={challenge} />
            ))}
          </div>
        ) : (
          <Card className="p-8 text-center">
            <Trophy className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <p className="text-muted-foreground">
              No challenge history yet. Complete today's challenge to get started!
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}
