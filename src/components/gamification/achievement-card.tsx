'use client';

/**
 * AchievementCard Component
 * Story 7.5: Achievements Gallery
 *
 * Displays achievement with earned/locked/hidden states, progress bars,
 * and rarity badges. Supports click interaction to open detail modal.
 *
 * Visual States:
 * - Earned: Full color icon, name, description, earned date, primary border
 * - Locked: Grayed-out icon, criteria hint, progress bar (if trackable), muted border
 * - Hidden (locked): "???" icon, "Secret Achievement" text, no progress
 * - Hidden (earned): Full details revealed (treated as earned)
 *
 * @see AC-7.5.3, AC-7.5.4, AC-7.5.5, AC-7.5.8
 * @see docs/sprint-artifacts/7-5-achievements-gallery.md:449-463
 */

import { formatDistanceToNow } from 'date-fns';
import { motion } from 'framer-motion';
import * as LucideIcons from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import type { AchievementDefinition } from '@/types/gamification';

/**
 * Achievement with display metadata
 */
export interface AchievementCardProps {
  achievement: AchievementDefinition & {
    earned: boolean;
    earnedAt?: Date;
    progress?: {
      current: number;
      target: number;
      percent: number;
      formatted?: string;
    };
  };
  onClick?: (achievement: AchievementCardProps['achievement']) => void;
}

/**
 * Rarity color mappings (AC-7.5.3)
 * @see docs/sprint-artifacts/7-5-achievements-gallery.md:440-447
 */
const RARITY_STYLES = {
  common: 'bg-gray-600 border-gray-500 text-gray-100',
  rare: 'bg-blue-600 border-blue-500 text-blue-100',
  epic: 'bg-purple-600 border-purple-500 text-purple-100',
  legendary: 'bg-gradient-to-r from-yellow-600 to-orange-600 border-yellow-500 text-yellow-100',
} as const;

/**
 * AchievementCard Component
 *
 * @param achievement - Achievement data with earned/locked state and progress
 * @param onClick - Callback when card is clicked (opens detail modal)
 */
export function AchievementCard({ achievement, onClick }: AchievementCardProps) {
  const { earned, earnedAt, progress, hidden, name, description, rarity, iconName, criteria } = achievement;

  // Determine if this is a hidden achievement that hasn't been earned yet (AC-7.5.5)
  const isHiddenLocked = hidden && !earned;

  // Get the icon component dynamically
  const IconComponent = (LucideIcons[iconName as keyof typeof LucideIcons] as React.ComponentType<any>) || LucideIcons.Trophy;

  /**
   * Render earned achievement (AC-7.5.3)
   */
  const renderEarned = () => (
    <>
      {/* Full color icon */}
      <div className="flex justify-center mb-4" data-testid="achievement-icon">
        <div className="relative w-16 h-16 flex items-center justify-center rounded-full bg-primary/10">
          <IconComponent className="w-10 h-10 text-primary" />
        </div>
      </div>

      {/* Achievement name */}
      <h3 className="text-lg font-semibold text-center mb-2">{name}</h3>

      {/* Description */}
      <p className="text-sm text-muted-foreground text-center mb-3">{description}</p>

      {/* Earned date */}
      {earnedAt && (
        <p className="text-xs text-muted-foreground text-center mb-3">
          Earned {formatDistanceToNow(earnedAt, { addSuffix: true })}
        </p>
      )}

      {/* Rarity badge */}
      <div className="flex justify-center">
        <Badge className={cn('text-xs px-2 py-1', RARITY_STYLES[rarity])}>
          {rarity.charAt(0).toUpperCase() + rarity.slice(1)}
        </Badge>
      </div>
    </>
  );

  /**
   * Render locked achievement (AC-7.5.4)
   */
  const renderLocked = () => (
    <>
      {/* Grayed-out icon */}
      <div className="flex justify-center mb-4" data-testid="achievement-icon">
        <div className="relative w-16 h-16 flex items-center justify-center rounded-full bg-muted/50">
          <IconComponent className="w-10 h-10 text-muted-foreground opacity-40" />
        </div>
      </div>

      {/* Achievement name */}
      <h3 className="text-lg font-semibold text-center mb-2 text-muted-foreground">{name}</h3>

      {/* Criteria hint */}
      <p className="text-sm text-muted-foreground text-center mb-3">
        {getCriteriaHint(criteria)}
      </p>

      {/* Progress bar (if trackable) - AC-7.5.8 */}
      {progress && progress.percent > 0 && (
        <div className="mb-3">
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs text-muted-foreground">Progress</span>
            <span className="text-xs font-medium text-muted-foreground">
              {progress.formatted || `${progress.current}/${progress.target}`}
            </span>
          </div>
          <Progress value={progress.percent} className="h-2" />
        </div>
      )}

      {/* Rarity badge (grayed) */}
      <div className="flex justify-center">
        <Badge className={cn('text-xs px-2 py-1 opacity-50', RARITY_STYLES[rarity])}>
          {rarity.charAt(0).toUpperCase() + rarity.slice(1)}
        </Badge>
      </div>
    </>
  );

  /**
   * Render hidden locked achievement (AC-7.5.5)
   */
  const renderHiddenLocked = () => (
    <>
      {/* "???" icon */}
      <div className="flex justify-center mb-4" data-testid="achievement-icon">
        <div className="relative w-16 h-16 flex items-center justify-center rounded-full bg-muted/50">
          <span className="text-4xl text-muted-foreground opacity-40">???</span>
        </div>
      </div>

      {/* Secret Achievement text */}
      <h3 className="text-lg font-semibold text-center mb-2 text-muted-foreground">Secret Achievement</h3>

      {/* Mystery description */}
      <p className="text-sm text-muted-foreground text-center mb-3">
        Complete this achievement to discover its details
      </p>

      {/* No progress bar for hidden achievements */}

      {/* Rarity badge (grayed) */}
      <div className="flex justify-center">
        <Badge className="text-xs px-2 py-1 opacity-50 bg-muted text-muted-foreground">
          ???
        </Badge>
      </div>
    </>
  );

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    >
      <Card
        role="button"
        tabIndex={0}
        onClick={() => onClick?.(achievement)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onClick?.(achievement);
          }
        }}
        aria-label={
          isHiddenLocked
            ? 'Secret Achievement - not yet earned'
            : `${name} - ${earned ? 'earned' : 'locked'}`
        }
        className={cn(
          'p-4 cursor-pointer transition-all duration-200',
          'hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
          earned && !isHiddenLocked ? 'border-primary bg-card' : 'border-muted bg-card/50'
        )}
      >
        {isHiddenLocked ? renderHiddenLocked() : earned ? renderEarned() : renderLocked()}
      </Card>
    </motion.div>
  );
}

/**
 * Generate criteria hint text based on achievement criteria
 *
 * @param criteria - Achievement unlock criteria
 * @returns Human-readable hint text (e.g., "Complete 10 sessions")
 */
function getCriteriaHint(criteria: AchievementDefinition['criteria']): string {
  switch (criteria.type) {
    case 'session_count':
      return `Complete ${criteria.target ?? 1} training session${(criteria.target ?? 1) > 1 ? 's' : ''}`;
    case 'streak':
      return `Maintain a ${criteria.target}-day training streak`;
    case 'skill_level':
      return `Reach level ${criteria.target ?? 25} in ${criteria.skillId?.replace('-', ' ')}`;
    case 'level':
      return `Reach level ${criteria.target}`;
    case 'perfect_score':
      return `Score 100% on a training session`;
    case 'custom':
      if ('condition' in criteria && criteria.condition === 'all_skills_level_10') {
        return 'Reach level 10 in all skills';
      }
      return 'Complete special requirement';
    default:
      return 'Unlock this achievement';
  }
}
