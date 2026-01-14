/**
 * StreakDisplay Component
 * Story 6.5: Streak Tracking System
 * Enhanced streak display with milestone visualization, tooltips, animations
 */

'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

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
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);

    // Check for prefers-reduced-motion
    if (typeof window !== 'undefined' && window.matchMedia) {
      const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      setPrefersReducedMotion(mediaQuery.matches);

      const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
      mediaQuery.addEventListener('change', handler);
      return () => mediaQuery.removeEventListener('change', handler);
    }
  }, []);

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

  // Determine flame emoji and styling based on milestone
  const getFlameConfig = (streak: number) => {
    if (streak === 0) {
      return {
        emoji: '🔥',
        color: 'text-muted-foreground opacity-50',
        animate: false,
        gradient: false,
      };
    }
    if (streak >= 100) {
      return {
        emoji: '🔥🔥🔥',
        color: 'text-primary',
        animate: true,
        gradient: true,
      };
    }
    if (streak >= 30) {
      return {
        emoji: '🔥🔥',
        color: 'text-primary',
        animate: false,
        gradient: true,
      };
    }
    if (streak >= 7) {
      return {
        emoji: '🔥',
        color: 'text-primary',
        animate: false,
        gradient: false,
      };
    }
    return {
      emoji: '🔥',
      color: 'text-muted-foreground',
      animate: false,
      gradient: false,
    };
  };

  const flameConfig = getFlameConfig(currentStreak);

  // Animation configuration
  const animateProps = flameConfig.animate && !prefersReducedMotion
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
          className={`${styles.icon} ${flameConfig.color}`}
          role="img"
          aria-label="Flame icon"
        >
          {flameConfig.emoji}
        </span>
        <div>
          <div className={`${styles.number} text-muted-foreground`}>
            Start your streak today!
          </div>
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
    </div>
  );

  // Gradient background for milestone streaks
  const gradientClass = flameConfig.gradient
    ? 'bg-gradient-to-r from-primary/20 to-primary/5 rounded-lg px-3 py-2'
    : '';

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div
            data-testid={testId}
            className={`flex items-center ${styles.gap} ${gradientClass} cursor-help`}
            aria-label={`Training streak: ${currentStreak} days`}
            role="status"
          >
            {isMounted ? (
              <motion.span
                className={`${styles.icon} ${flameConfig.color}`}
                role="img"
                aria-label="Flame icon"
                initial={{ scale: 1 }}
                animate={animateProps}
              >
                {flameConfig.emoji}
              </motion.span>
            ) : (
              <span
                className={`${styles.icon} ${flameConfig.color}`}
                role="img"
                aria-label="Flame icon"
              >
                {flameConfig.emoji}
              </span>
            )}
            <div>
              <div className={`${styles.number}`} data-testid="streak-days">
                {currentStreak} {currentStreak === 1 ? 'day' : 'days'}
              </div>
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
