'use client';

/**
 * DailyChallenge Component
 * Story 7.6: Daily Challenges
 *
 * Displays today's daily challenge with progress, time until reset, bonus XP,
 * and CTA button. Supports completed/incomplete states with visual feedback.
 *
 * Visual States:
 * - Incomplete: Primary border, progress bar, "Start Challenge" CTA
 * - Completed: Success border, checkmark, "Completed" badge, disabled CTA
 * - Loading: Skeleton loader
 *
 * @see AC-7.6.3, AC-7.6.4, AC-7.6.5
 * @see docs/sprint-artifacts/7-6-daily-challenges.md:449-660
 */

import { motion } from 'framer-motion';
import { Trophy, Target, Brain, Flame, CheckCircle, Clock } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { useRouter } from 'next/navigation';
import type { DailyChallenge as DailyChallengeType, ChallengeType } from '@/types/gamification';

/**
 * DailyChallenge Component Props
 */
export interface DailyChallengeProps {
  challenge: DailyChallengeType | null;
  className?: string;
  timeUntilReset?: string;
}

/**
 * Get challenge icon based on type
 */
function getChallengeIcon(type: ChallengeType) {
  switch (type) {
    case 'complete_sessions':
      return Trophy;
    case 'score_threshold':
      return Target;
    case 'train_skill':
      return Brain;
    case 'streak_maintain':
      return Flame;
    default:
      return Trophy;
  }
}

/**
 * Get challenge description text
 */
function getChallengeDescription(challenge: DailyChallengeType): string {
  switch (challenge.type) {
    case 'complete_sessions':
      return `Complete ${challenge.target.count} training session${
        challenge.target.count! > 1 ? 's' : ''
      } today`;

    case 'score_threshold':
      return `Score ${challenge.target.scorePercent}% or higher on a session`;

    case 'train_skill': {
      const moduleName = challenge.target.moduleId
        ?.split('-')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
      return `Complete a ${moduleName} session`;
    }

    case 'streak_maintain':
      return 'Maintain your training streak';

    default:
      return 'Complete daily challenge';
  }
}

/**
 * Get difficulty tier based on bonus XP
 * Story 7.6: Difficulty scaling (AC-7.6.6)
 */
function getDifficultyTier(bonusXP: number): {
  tier: 'beginner' | 'intermediate' | 'advanced';
  label: string;
  color: string;
} {
  if (bonusXP <= 25) {
    return {
      tier: 'beginner',
      label: 'Beginner',
      color: 'bg-green-500/10 text-green-600 border-green-500/20',
    };
  } else if (bonusXP <= 35) {
    return {
      tier: 'intermediate',
      label: 'Intermediate',
      color: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
    };
  } else {
    return {
      tier: 'advanced',
      label: 'Advanced',
      color: 'bg-purple-500/10 text-purple-600 border-purple-500/20',
    };
  }
}

/**
 * Get CTA button path based on challenge type
 */
function getCTAPath(challenge: DailyChallengeType): string {
  switch (challenge.type) {
    case 'train_skill':
      return `/train/${challenge.target.moduleId}`;
    case 'complete_sessions':
    case 'score_threshold':
    case 'streak_maintain':
    default:
      return '/train';
  }
}

/**
 * Calculate progress percentage
 */
function getProgressPercent(challenge: DailyChallengeType): number {
  if (challenge.completed) return 100;

  switch (challenge.type) {
    case 'complete_sessions':
      return (challenge.progress / (challenge.target.count || 1)) * 100;
    case 'score_threshold':
    case 'train_skill':
    case 'streak_maintain':
      return challenge.progress * 100; // Already 0-1
    default:
      return 0;
  }
}

/**
 * Get progress text
 */
function getProgressText(challenge: DailyChallengeType): string {
  if (challenge.completed) {
    return challenge.completedAt
      ? `Completed ${formatDistanceToNow(challenge.completedAt, { addSuffix: true })}`
      : 'Completed';
  }

  switch (challenge.type) {
    case 'complete_sessions':
      return `${challenge.progress}/${challenge.target.count} sessions`;
    case 'score_threshold':
    case 'train_skill':
    case 'streak_maintain':
      return challenge.progress > 0 ? 'In progress' : 'Not started';
    default:
      return 'Not started';
  }
}

/**
 * DailyChallenge Component
 *
 * @param challenge - Today's daily challenge data
 * @param className - Optional CSS class name
 * @param timeUntilReset - Time until challenge resets (from hook)
 */
export function DailyChallenge({ challenge, className, timeUntilReset }: DailyChallengeProps) {
  const router = useRouter();

  // Show skeleton if challenge is loading
  if (!challenge) {
    return <DailyChallengeSkeleton className={className} />;
  }

  const Icon = getChallengeIcon(challenge.type);
  const description = getChallengeDescription(challenge);
  const ctaPath = getCTAPath(challenge);
  const progressPercent = getProgressPercent(challenge);
  const progressText = getProgressText(challenge);
  const isCompleted = challenge.completed;
  const difficulty = getDifficultyTier(challenge.bonusXP);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={className}
    >
      <Card
        className={cn(
          'p-6 transition-all duration-200',
          isCompleted
            ? 'border-green-500/50 bg-green-500/5'
            : 'border-primary bg-card hover:border-primary/80'
        )}
        data-testid="daily-challenge-card"
        data-challenge-type={challenge.type}
        data-completed={isCompleted.toString()}
      >
        {/* Header: Icon + Title + Status Badge */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div
              className={cn(
                'flex items-center justify-center w-12 h-12 rounded-full',
                isCompleted ? 'bg-green-500/10' : 'bg-primary/10'
              )}
            >
              {isCompleted ? (
                <CheckCircle
                  className="w-6 h-6 text-green-500"
                  data-testid="challenge-checkmark"
                />
              ) : (
                <Icon
                  className={cn('w-6 h-6', isCompleted ? 'text-green-500' : 'text-primary')}
                />
              )}
            </div>
            <div>
              <h3 className="text-lg font-semibold">Daily Challenge</h3>
              <p className="text-sm text-muted-foreground">
                {isCompleted ? 'Completed!' : 'Active'}
              </p>
            </div>
          </div>

          {isCompleted && (
            <Badge
              className="bg-green-600 text-green-100 border-green-500"
              data-testid="challenge-completed-badge"
            >
              Complete ✓
            </Badge>
          )}
        </div>

        {/* Challenge Description */}
        <p className="text-base mb-4 font-medium" data-testid="challenge-description">
          {description}
        </p>

        {/* Difficulty Tier Badge (AC-7.6.6) */}
        {!isCompleted && (
          <div className="mb-4">
            <Badge variant="outline" className={cn('text-xs', difficulty.color)}>
              {difficulty.label} Challenge
            </Badge>
          </div>
        )}

        {/* Progress Bar */}
        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-muted-foreground">Progress</span>
            <span className="text-sm font-medium" data-testid="challenge-progress-text">
              {progressText}
            </span>
          </div>
          <Progress
            value={progressPercent}
            className={cn(
              'h-2',
              isCompleted ? '[&>div]:bg-green-500' : '[&>div]:bg-primary'
            )}
            data-testid="challenge-progress-bar"
          />
        </div>

        {/* Bonus XP + Time Until Reset */}
        <div className="flex items-center justify-between mb-4 text-sm">
          <div className="flex items-center gap-2">
            <Badge
              variant="secondary"
              className="bg-yellow-500/10 text-yellow-600 border-yellow-500/20"
              data-testid="challenge-bonus-xp"
            >
              +{challenge.bonusXP} XP
            </Badge>
          </div>
          <div
            className="flex items-center gap-1 text-muted-foreground"
            data-testid="challenge-time-remaining"
          >
            <Clock className="w-4 h-4" />
            <span>Resets in {timeUntilReset || '24h'}</span>
          </div>
        </div>

        {/* CTA Button */}
        <Button
          size="lg"
          className="w-full"
          variant={isCompleted ? 'outline' : 'default'}
          disabled={isCompleted}
          onClick={() => router.push(ctaPath)}
          data-testid="challenge-start-button"
        >
          {isCompleted ? 'Completed ✓' : 'Start Challenge →'}
        </Button>
      </Card>
    </motion.div>
  );
}

/**
 * DailyChallenge Skeleton Loader
 * Shows loading state while challenge is being generated/fetched
 */
export function DailyChallengeSkeleton({ className }: { className?: string }) {
  return (
    <Card className={cn('p-6', className)} data-testid="daily-challenge-skeleton">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-muted animate-pulse" />
          <div>
            <div className="h-5 w-32 bg-muted animate-pulse rounded mb-2" />
            <div className="h-4 w-16 bg-muted animate-pulse rounded" />
          </div>
        </div>
      </div>
      <div className="h-5 w-full bg-muted animate-pulse rounded mb-4" />
      <div className="h-2 w-full bg-muted animate-pulse rounded mb-4" />
      <div className="flex justify-between mb-4">
        <div className="h-6 w-20 bg-muted animate-pulse rounded" />
        <div className="h-6 w-24 bg-muted animate-pulse rounded" />
      </div>
      <div className="h-10 w-full bg-muted animate-pulse rounded" />
    </Card>
  );
}

/**
 * Legacy export for backwards compatibility with dashboard
 * TODO: Remove after dashboard is updated
 */
export interface DailyChallengeData {
  id: string;
  type: ChallengeType;
  description: string;
  progress: number;
  target: number;
  bonusXP: number;
  timeRemaining: string;
  completed: boolean;
}
