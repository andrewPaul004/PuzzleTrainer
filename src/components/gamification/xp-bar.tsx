/**
 * XPBar Component
 * Story 6.1: Dashboard Layout & Overview
 * Displays XP progress bar with current XP, target XP, and animated progress
 *
 * NOTE: This is a placeholder implementation for Story 6.1.
 * Full XPBar with gradient and animations will be implemented in Epic 7 Story 7.2.
 */

'use client';

import { Progress } from '@/components/ui/progress';
import { motion } from 'framer-motion';
import React from 'react';

/**
 * XPBar Props Interface
 */
export interface XPBarProps {
  /** Current XP amount */
  currentXP: number;
  /** XP required for next level */
  xpToNextLevel: number;
  /** Current level */
  currentLevel: number;
  /** Test ID for E2E tests */
  testId?: string;
}

/**
 * XPBar Component
 * Shows XP progress with animated progress bar
 *
 * @example
 * ```tsx
 * <XPBar
 *   currentXP={450}
 *   xpToNextLevel={500}
 *   currentLevel={12}
 * />
 * // Displays: "Level 12" | "450 / 500 XP to Level 13" | [Progress Bar: 90%]
 * ```
 */
export function XPBar({ currentXP, xpToNextLevel, currentLevel, testId = 'xp-bar' }: XPBarProps) {
  // Calculate progress percentage
  const progress = xpToNextLevel > 0 ? (currentXP / xpToNextLevel) * 100 : 0;
  const nextLevel = currentLevel + 1;

  return (
    <div data-testid={testId} className="w-full">
      <div className="flex justify-between text-sm mb-2">
        <span className="text-muted-foreground">Level {currentLevel}</span>
        <span className="font-medium">
          {currentXP} / {xpToNextLevel} XP to Level {nextLevel}
        </span>
      </div>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <Progress
          value={progress}
          className="h-3"
          data-testid="xp-progress-bar"
          aria-label={`XP progress: ${currentXP} of ${xpToNextLevel} XP to Level ${nextLevel}`}
        />
      </motion.div>
    </div>
  );
}
