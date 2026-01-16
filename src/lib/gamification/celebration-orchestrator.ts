/**
 * Celebration Orchestrator
 * Story 7.1: XP & Level System Core
 * 
 * Orchestrates celebrations for gamification events (level-ups, achievements, streaks).
 * Handles toast notifications, confetti animations, and sound effects.
 * 
 * @module celebration-orchestrator
 */

'use client';

import { toast } from 'sonner';

/**
 * Celebrate a level-up event
 * 
 * Triggers:
 * - Toast notification with level achieved
 * - Confetti animation (if prefers-reduced-motion is not enabled)
 * - Success sound (if soundEnabled in settingsStore)
 * 
 * @example
 * celebrateLevelUp(5);
 * // Shows: "Level Up! You're now level 5" toast
 * // Plays confetti animation (unless reduced motion)
 * 
 * @param newLevel - The level just achieved
 */
export function celebrateLevelUp(newLevel: number): void {
  // Show toast notification
  toast.success(`Level Up! You're now level ${newLevel}`, {
    duration: 5000,
    description: 'Keep training to reach even higher levels!',
  });

  // Check for prefers-reduced-motion (with fallback for test environments)
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!prefersReducedMotion) {
    // TODO Story 7.3: Add confetti animation using Framer Motion or canvas-confetti
    // For now, just log that we would trigger confetti
    if (process.env.NODE_ENV === 'development') {
      console.log(`[Celebration] Would trigger confetti for level ${newLevel}`);
    }
  }

  // TODO Story 7.3: Check settingsStore.soundEnabled and play success sound
  // For now, skip sound playback

  if (process.env.NODE_ENV === 'development') {
    console.log(`[Celebration] Level-up celebrated: Level ${newLevel}`);
  }
}

/**
 * Celebrate an achievement unlock
 *
 * Triggers:
 * - Toast notification with achievement name and description (5s duration)
 * - Confetti animation (if prefers-reduced-motion is not enabled)
 * - Success sound (if soundEnabled in settingsStore) - TODO Story 7.3+
 *
 * @example
 * celebrateAchievement('first-steps');
 * // Shows: "Achievement Unlocked! First Steps" toast with description
 * // Plays confetti animation (unless reduced motion)
 *
 * @param achievementId - The ID of the achievement that was unlocked
 */
export function celebrateAchievement(achievementId: string): void {
  // Dynamically import achievement definitions to avoid circular deps
  import('@/lib/constants/achievements').then(({ getAchievementDefinition }) => {
    const def = getAchievementDefinition(achievementId);

    if (!def) {
      console.warn(`[Celebration] Achievement definition not found: ${achievementId}`);
      return;
    }

    // Show toast notification (5 seconds for achievements, longer than standard 3s)
    toast.success('Achievement Unlocked!', {
      description: `${def.name}: ${def.description}`,
      duration: 5000,
    });

    // Check for prefers-reduced-motion (with fallback for test environments)
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!prefersReducedMotion) {
      // TODO Story 7.3: Add confetti animation using Framer Motion or canvas-confetti
      // Primary color palette: violet #8b5cf6, blue #3b82f6
      // Duration: 3 seconds
      if (process.env.NODE_ENV === 'development') {
        console.log(`[Celebration] Would trigger confetti for achievement ${achievementId}`);
      }
    }

    // TODO Story 7.3+: Check settingsStore.soundEnabled and play success sound
    // For now, skip sound playback

    if (process.env.NODE_ENV === 'development') {
      console.log(`[Celebration] Achievement celebrated: ${def.name} (${achievementId})`);
    }
  });
}

/**
 * Celebrate a streak milestone
 * 
 * @param streakDays - Number of consecutive training days
 */
export function celebrateStreakMilestone(streakDays: number): void {
  // Placeholder for Story 7.7
  const milestones = [7, 14, 30, 60, 100];

  if (milestones.includes(streakDays)) {
    toast.success(`🔥 ${streakDays}-Day Streak! You're on fire!`, {
      duration: 5000,
    });

    if (process.env.NODE_ENV === 'development') {
      console.log(`[Celebration] Streak milestone: ${streakDays} days`);
    }
  }
}
