'use client';

/**
 * AchievementDetailModal Component
 * Story 7.5: Achievements Gallery
 *
 * Enhanced modal dialog for displaying achievement details using shadcn/ui Dialog.
 * Shows full achievement information including large icon, description, criteria,
 * progress, and earned status.
 *
 * Features (AC-7.5.9):
 * - Large achievement icon (2x size)
 * - Full achievement name and description
 * - Rarity with visual styling
 * - Category display
 * - For earned: Earned date with full timestamp
 * - For locked: Full criteria explanation and current progress
 * - Close button (X) and ESC key support
 * - Click-outside-to-close
 * - Keyboard navigation (Tab, ESC)
 * - Fade in/out animations with Framer Motion
 *
 * @see AC-7.5.9
 * @see docs/sprint-artifacts/7-5-achievements-gallery.md
 */

import { formatDistanceToNow, format } from 'date-fns';
import { motion } from 'framer-motion';
import * as LucideIcons from 'lucide-react';
import { X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import type { AchievementDefinition } from '@/types/gamification';

/**
 * Achievement with display metadata
 */
export interface AchievementDetailModalProps {
  achievement: (AchievementDefinition & {
    earned: boolean;
    earnedAt?: Date;
    progress?: {
      current: number;
      target: number;
      percent: number;
      formatted?: string;
    };
  }) | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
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
 * AchievementDetailModal Component
 *
 * @param achievement - Achievement data with earned/locked state and progress
 * @param open - Whether the modal is open
 * @param onOpenChange - Callback when modal open state changes
 */
export function AchievementDetailModal({
  achievement,
  open,
  onOpenChange,
}: AchievementDetailModalProps) {
  if (!achievement) return null;

  const { earned, earnedAt, progress, hidden, name, description, rarity, iconName, criteria, category } = achievement;

  // Determine if this is a hidden achievement that hasn't been earned yet (AC-7.5.5)
  const isHiddenLocked = hidden && !earned;

  // Get the icon component dynamically
  const IconComponent = (LucideIcons[iconName as keyof typeof LucideIcons] as React.ComponentType<any>) || LucideIcons.Trophy;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]" data-testid="achievement-detail-modal">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.2 }}
        >
          <DialogHeader>
            <DialogTitle className="sr-only">
              {isHiddenLocked ? 'Secret Achievement' : name}
            </DialogTitle>
            <DialogDescription className="sr-only">
              {isHiddenLocked ? 'Complete this achievement to discover its details' : description}
            </DialogDescription>
          </DialogHeader>

          <div className="py-4">
            {/* Large achievement icon (2x size) - AC-7.5.9 */}
            <div className="flex justify-center mb-6" data-testid="achievement-icon-large">
              {isHiddenLocked ? (
                <div className="relative w-32 h-32 flex items-center justify-center rounded-full bg-muted/50">
                  <span className="text-7xl text-muted-foreground opacity-40">???</span>
                </div>
              ) : (
                <div className={cn(
                  "relative w-32 h-32 flex items-center justify-center rounded-full",
                  earned ? "bg-primary/10" : "bg-muted/50"
                )}>
                  <IconComponent className={cn(
                    "w-20 h-20",
                    earned ? "text-primary" : "text-muted-foreground opacity-40"
                  )} />
                </div>
              )}
            </div>

            {/* Achievement name */}
            <h2 className="text-2xl font-bold text-center mb-2" data-testid="achievement-name">
              {isHiddenLocked ? 'Secret Achievement' : name}
            </h2>

            {/* Description */}
            <p className="text-center text-muted-foreground mb-4" data-testid="achievement-description">
              {isHiddenLocked ? 'Complete this achievement to discover its details' : description}
            </p>

            {/* Metadata row: Rarity and Category */}
            <div className="flex justify-center items-center gap-4 mb-6">
              {/* Rarity badge */}
              <Badge className={cn('text-sm px-3 py-1', isHiddenLocked ? 'opacity-50 bg-muted text-muted-foreground' : RARITY_STYLES[rarity])}>
                {isHiddenLocked ? '???' : rarity.charAt(0).toUpperCase() + rarity.slice(1)}
              </Badge>

              {/* Category */}
              {!isHiddenLocked && (
                <Badge variant="outline" className="text-sm px-3 py-1">
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </Badge>
              )}
            </div>

            {/* Divider */}
            <div className="border-t border-border my-4" />

            {/* Earned state: Display earned date with full timestamp (AC-7.5.9) */}
            {earned && earnedAt && (
              <div className="space-y-2">
                <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Earned</h3>
                <div className="bg-primary/10 p-4 rounded-lg">
                  <p className="text-sm mb-1">
                    {formatDistanceToNow(earnedAt, { addSuffix: true })}
                  </p>
                  <p className="text-xs text-muted-foreground" data-testid="earned-timestamp">
                    {format(earnedAt, 'PPpp')} {/* Full date and time */}
                  </p>
                </div>
              </div>
            )}

            {/* Locked state: Display full criteria explanation and progress (AC-7.5.9) */}
            {!earned && !isHiddenLocked && (
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide mb-2">
                    How to Unlock
                  </h3>
                  <p className="text-sm" data-testid="criteria-explanation">
                    {getCriteriaExplanation(criteria)}
                  </p>
                </div>

                {/* Progress (if trackable) */}
                {progress && progress.percent > 0 && (
                  <div>
                    <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide mb-2">
                      Progress
                    </h3>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">
                          {progress.formatted || `${progress.current}/${progress.target}`}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {Math.round(progress.percent)}%
                        </span>
                      </div>
                      <Progress value={progress.percent} className="h-3" />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Hidden locked state: No additional details */}
            {isHiddenLocked && (
              <div className="bg-muted/50 p-4 rounded-lg text-center">
                <p className="text-sm text-muted-foreground">
                  Keep training to discover this secret achievement!
                </p>
              </div>
            )}
          </div>
        </motion.div>
      </DialogContent>
    </Dialog>
  );
}

/**
 * Generate full criteria explanation text based on achievement criteria
 *
 * @param criteria - Achievement unlock criteria
 * @returns Detailed explanation text for how to unlock the achievement
 */
function getCriteriaExplanation(criteria: AchievementDefinition['criteria']): string {
  switch (criteria.type) {
    case 'session_count':
      return `Complete ${criteria.target ?? 1} training session${(criteria.target ?? 1) > 1 ? 's' : ''} to unlock this achievement. Each training session you complete brings you closer to this goal.`;
    case 'streak':
      return `Maintain a training streak of ${criteria.target} consecutive days. Train at least once every day to keep your streak alive and unlock this achievement.`;
    case 'skill_level':
      return `Reach level ${criteria.target ?? 25} in ${criteria.skillId?.replace('-', ' ')}. Keep training this specific skill to improve your performance and level up.`;
    case 'level':
      return `Reach overall level ${criteria.target} by earning XP through training sessions. Complete sessions with high scores and maintain streaks to earn more XP.`;
    case 'perfect_score':
      return `Score 100% on any training session. Answer every question correctly without any mistakes to unlock this achievement.`;
    case 'custom':
      if ('condition' in criteria && criteria.condition === 'all_skills_level_10') {
        return 'Reach level 10 in every skill. This requires mastery across all cognitive training areas.';
      }
      return 'Complete the special requirement for this achievement.';
    default:
      return 'Complete the requirements to unlock this achievement.';
  }
}
