/**
 * StreakDisplay Component
 * Story 6.5: Streak Tracking System
 * Story 7.7: Enhanced with streak counter animation and milestone flame variants
 * Enhanced streak display with milestone visualization, tooltips, animations
 */

'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { getStreakMilestoneLevel, getFlameConfig as getFlameIconConfig } from '@/lib/utils/streak-milestone';

/**
 * StreakDisplay Props Interface
 */
export interface StreakDisplayProps {
  /** Current consecutive training days streak */
  currentStreak: number;
  /** Longest streak ever achieved */
  longestStreak: number;
  /** Size variant */
  size?: 'sm' | 'md' | 'lg';
  /** Show longest streak in display (default: false, shows in tooltip) */
  showLongest?: boolean;
  /** Test ID for E2E tests */
  testId?: string;
}

/**
 * StreakDisplay Component
 * Shows training streak with milestone-based flame intensity, animation, and accessibility
 *
 * Milestone Visual Intensity:
 * - 0 days: Gray muted flame, empty state message
 * - 1-6 days: Single flame 🔥 (muted color)
 * - 7-29 days: Single flame 🔥 (primary color)
 * - 30-99 days: Double flame 🔥🔥 (gradient color)
 * - 100+ days: Triple flame 🔥🔥🔥 (animated gradient)
 *
 * @example
 * ```tsx
 * <StreakDisplay currentStreak={7} longestStreak={15} size="md" />
 * ```
 */
export const StreakDisplay = React.memo<StreakDisplayProps>(function StreakDisplay({
  currentStreak,
  longestStreak,
  size = 'md',
  showLongest = false,
  testId = 'streak-display',
}) {
  const reducedMotion = useReducedMotion();
  const [isMounted, setIsMounted] = useState(false);
  const [prevStreak, setPrevStreak] = useState(currentStreak);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Track previous streak for animation trigger detection
  useEffect(() => {
    if (currentStreak !== prevStreak) {
      setPrevStreak(currentStreak);
    }
  }, [currentStreak, prevStreak]);

  // Size variants
  const sizeStyles = {
    sm: {
      icon: 'text-xl',
      number: 'text-base font-semibold',
      label: 'text-xs',
      gap: 'gap-1.5',
    },
    md: {
      icon: 'text-2xl',
      number: 'text-lg font-bold',
      label: 'text-sm',
      gap: 'gap-2',
    },
    lg: {
      icon: 'text-4xl',
      number: 'text-3xl font-bold',
      label: 'text-base',
      gap: 'gap-3',
    },
  };

  const styles = sizeStyles[size];

  // Get milestone level and flame configuration (Story 7.7)
  const milestoneLevel = getStreakMilestoneLevel(currentStreak);
  const flameIconConfig = getFlameIconConfig(milestoneLevel);

  // Determine if streak is broken (for gray styling)
  const isBroken = currentStreak === 0;

  // Animation variants for streak counter (Story 7.7)
  const counterVariants = {
    initial: { scale: 1, opacity: 1 },
    increment: reducedMotion
      ? { opacity: [0.5, 1] } // Reduced motion: simple fade
      : {
          scale: [1, 1.2, 1], // Spring animation
          opacity: [1, 1, 1],
          transition: {
            type: 'spring' as const,
            stiffness: 300,
            damping: 20,
            duration: 0.5,
          },
        },
  };

  // Flame icon pulse animation (Story 7.7)
  const flamePulseVariants = {
    pulse: reducedMotion
      ? {} // No animation if reduced motion
      : {
          scale: [1, 1.3, 1],
          transition: {
            duration: 0.5,
            ease: 'easeInOut' as const,
          },
        },
  };

  // Continuous animation for level 5 (100+ days)
  const animateProps = milestoneLevel === 5 && !reducedMotion
    ? {
        scale: [1, 1.1, 1],
        transition: {
          duration: 2,
          repeat: Infinity,
          ease: 'easeInOut' as const,
        },
      }
    : undefined;

  // Render empty state
  if (currentStreak === 0) {
    return (
      <div
        data-testid={testId}
        className={`flex items-center ${styles.gap}`}
        aria-label="Training streak: 0 days"
        role="status"
      >
        <span
          className={`${styles.icon} text-muted-foreground opacity-30 grayscale`}
          role="img"
          aria-label="Flame icon"
        >
          {flameIconConfig.emoji}
        </span>
        <div>
          <div className={`${styles.number} text-muted-foreground`}>
            Start your streak today!
          </div>
          {longestStreak > 0 && (
            <div className={`${styles.label} text-muted-foreground`}>
              Best Streak: {longestStreak} {longestStreak === 1 ? 'day' : 'days'}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Tooltip content
  const tooltipContent = (
    <div className="text-center">
      <div className="font-semibold">Training Streak</div>
      <div className="text-sm">
        Current: {currentStreak} {currentStreak === 1 ? 'day' : 'days'}
      </div>
      <div className="text-sm">
        Longest: {longestStreak} {longestStreak === 1 ? 'day' : 'days'}
      </div>
      <div className="text-xs text-muted-foreground mt-1">
        Milestone Level: {milestoneLevel}/5
      </div>
    </div>
  );

  // Apply glow effect styling (Story 7.7)
  const flameStyle = flameIconConfig.boxShadow !== 'none'
    ? {
        filter: `drop-shadow(${flameIconConfig.boxShadow})`,
        transform: `scale(${flameIconConfig.scale})`,
      }
    : {
        transform: `scale(${flameIconConfig.scale})`,
      };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div
            data-testid={testId}
            className={`flex items-center ${styles.gap} cursor-help`}
            aria-label={`Training streak: ${currentStreak} days`}
            role="status"
          >
            {isMounted ? (
              <motion.span
                className={`${styles.icon}`}
                style={flameStyle}
                role="img"
                aria-label="Flame icon"
                initial={{ scale: flameIconConfig.scale }}
                animate={animateProps}
                variants={flamePulseVariants}
                whileHover="pulse"
              >
                {flameIconConfig.emoji}
              </motion.span>
            ) : (
              <span
                className={`${styles.icon}`}
                style={flameStyle}
                role="img"
                aria-label="Flame icon"
              >
                {flameIconConfig.emoji}
              </span>
            )}
            <div>
              {isMounted ? (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentStreak}
                    className={`${styles.number}`}
                    data-testid="streak-days"
                    initial="initial"
                    animate="increment"
                    variants={counterVariants}
                  >
                    {currentStreak} {currentStreak === 1 ? 'day' : 'days'}
                  </motion.div>
                </AnimatePresence>
              ) : (
                <div className={`${styles.number}`} data-testid="streak-days">
                  {currentStreak} {currentStreak === 1 ? 'day' : 'days'}
                </div>
              )}
              {showLongest && (
                <div className={`${styles.label} text-muted-foreground`}>
                  Longest: {longestStreak}
                </div>
              )}
              {!showLongest && (
                <div className={`${styles.label} text-muted-foreground`}>
                  Current Streak
                </div>
              )}
            </div>
          </div>
        </TooltipTrigger>
        <TooltipContent>
          {tooltipContent}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
});
