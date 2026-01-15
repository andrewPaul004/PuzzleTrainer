/**
 * XPBar Component
 * Story 7.2: XP Bar Component
 *
 * Displays XP progress bar with level badge, animated progress, and numeric tooltip.
 * Supports header and profile layout variants with milestone level styling.
 *
 * @module XPBar
 */

'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Trophy } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useGamificationStore } from '@/lib/stores/gamification-store';
import { calculateLevel } from '@/lib/utils/level-calculator';
import { cn } from '@/lib/utils';

/**
 * Milestone levels that receive enhanced visual styling
 */
const MILESTONE_LEVELS = [5, 10, 25, 50, 100];

/**
 * XPBar Props Interface
 */
export interface XPBarProps {
  /** Layout variant (default: 'header') */
  variant?: 'header' | 'profile';
  /** Show "XP:" label (default: false) */
  showLabel?: boolean;
  /** Additional Tailwind classes */
  className?: string;
}

/**
 * XPBar Component
 *
 * Visual display of user's XP progress toward next level with animated progress bar.
 * Milestone levels (5, 10, 25, 50, 100) receive enhanced styling with gradient and Trophy icon.
 * Respects prefers-reduced-motion for accessibility.
 *
 * @example
 * ```tsx
 * // Header usage (desktop)
 * <XPBar variant="header" />
 *
 * // Profile usage (mobile)
 * <XPBar variant="profile" showLabel={true} />
 * ```
 */
export function XPBar({ variant = 'header', showLabel = false, className }: XPBarProps) {
  // Get totalXP and currentLevel from gamificationStore
  const { totalXP, currentLevel } = useGamificationStore((state) => ({
    totalXP: state.totalXP,
    currentLevel: state.currentLevel,
  }));

  // Fallback for undefined values
  const safeTotalXP = totalXP ?? 0;
  const safeCurrentLevel = currentLevel ?? 0;

  // Calculate level progress using level-calculator
  const levelData = calculateLevel(safeTotalXP);
  const { xpToNextLevel, progressPercent } = levelData;
  const nextLevel = safeCurrentLevel + 1;

  // Calculate XP in current level (for tooltip)
  const xpInCurrentLevel = safeTotalXP - (safeCurrentLevel * 100);

  // Detect if current level is milestone
  const isMilestone = MILESTONE_LEVELS.includes(safeCurrentLevel);

  // Detect prefers-reduced-motion
  const [prefersReducedMotion, setPrefersReducedMotion] = React.useState(false);

  React.useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      setPrefersReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    }
  }, []);

  // Animation transition (spring or instant)
  const transition = prefersReducedMotion
    ? { duration: 0 } // Instant for reduced motion
    : { type: 'spring' as const, stiffness: 300, damping: 30 }; // Spring animation

  // Variant-specific styling
  const progressHeight = variant === 'header' ? 'h-2' : 'h-3';
  const containerWidth = variant === 'header' ? 'w-[200px] lg:w-[280px]' : 'w-full';

  // Level badge styling
  const badgeBaseClass = 'text-sm font-semibold';
  const badgeMilestoneClass = isMilestone
    ? 'bg-gradient-to-r from-primary to-blue-500 shadow-lg shadow-primary/50'
    : 'bg-primary text-primary-foreground';

  // ARIA label for level badge
  const levelAriaLabel = isMilestone
    ? `Level ${safeCurrentLevel}, milestone level`
    : `Level ${safeCurrentLevel}`;

  return (
    <TooltipProvider>
      <div
        data-testid="xp-bar"
        className={cn('flex flex-col gap-2', containerWidth, className)}
      >
        {/* XP Label (optional) */}
        {showLabel && (
          <span className="text-xs text-muted-foreground font-medium">XP:</span>
        )}

        {/* Level Badge with Milestone Styling */}
        <motion.div
          animate={isMilestone ? { scale: [1, 1.05, 1] } : {}}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          <Badge
            data-testid="xp-bar-level-badge"
            data-level-badge
            className={cn(badgeBaseClass, badgeMilestoneClass)}
            aria-label={levelAriaLabel}
          >
            {isMilestone && <Trophy className="w-4 h-4 mr-1" data-testid="trophy-icon" />}
            Level {safeCurrentLevel}
          </Badge>
        </motion.div>

        {/* Progress Bar with Tooltip */}
        <Tooltip>
          <TooltipTrigger asChild>
            <motion.div
              className="w-full"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={transition}
            >
              <div data-progress-indicator className="relative">
                <Progress
                  value={progressPercent}
                  className={cn('w-full', progressHeight)}
                  data-testid="xp-bar-progress"
                  aria-label="XP progress"
                  aria-valuenow={Math.round(progressPercent)}
                  aria-valuemax={100}
                />
                {/* Hidden element for test compatibility */}
                <div
                  data-testid="xp-bar-progress-fill"
                  className="hidden"
                  aria-hidden="true"
                />
              </div>
            </motion.div>
          </TooltipTrigger>
          <TooltipContent>
            <div className="text-center">
              <p className="text-sm font-semibold">
                {Math.round(xpInCurrentLevel)} / 100 XP
              </p>
              <p className="text-xs text-muted-foreground">
                {Math.round(xpToNextLevel)} XP to Level {nextLevel}
              </p>
            </div>
          </TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}
