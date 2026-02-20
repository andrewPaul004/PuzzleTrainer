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
import { useSettingsStore } from '@/lib/stores/settings-store';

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

  // Story 8.1: Check settingsStore.soundEnabled and play success sound
  const soundEnabled = useSettingsStore.getState().soundEnabled;
  if (soundEnabled) {
    // TODO Story 7.3: Add actual success sound playback
    if (process.env.NODE_ENV === 'development') {
      console.log(`[Celebration] Would play success sound for level ${newLevel}`);
    }
  }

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

    // Story 8.1: Check settingsStore.soundEnabled and play success sound
    const soundEnabled = useSettingsStore.getState().soundEnabled;
    if (soundEnabled) {
      // TODO Story 7.3+: Add actual success sound playback
      if (process.env.NODE_ENV === 'development') {
        console.log(`[Celebration] Would play success sound for achievement ${achievementId}`);
      }
    }

    if (process.env.NODE_ENV === 'development') {
      console.log(`[Celebration] Achievement celebrated: ${def.name} (${achievementId})`);
    }
  });
}

/**
 * Check if a streak milestone was just reached
 *
 * Compares current streak against previous streak to detect when
 * a milestone (7, 14, 30, 60, or 100 days) has been crossed.
 *
 * @param currentStreak - Current streak days
 * @param previousStreak - Previous streak days (before increment)
 * @returns Milestone day value if milestone reached, null otherwise
 *
 * @example
 * checkStreakMilestone(7, 6);  // 7 (Week Warrior milestone reached)
 * checkStreakMilestone(8, 7);  // null (no new milestone)
 * checkStreakMilestone(30, 29); // 30 (Monthly Dedication milestone reached)
 */
export function checkStreakMilestone(
  currentStreak: number,
  previousStreak: number
): 7 | 14 | 30 | 60 | 100 | null {
  const milestones = [7, 14, 30, 60, 100] as const;

  // Find the first milestone that current streak has reached but previous didn't
  for (const milestone of milestones) {
    if (currentStreak >= milestone && previousStreak < milestone) {
      return milestone;
    }
  }

  return null;
}

/**
 * Get confetti configuration for streak milestone
 *
 * Returns particle count, duration, colors, and spread angle
 * scaled to the milestone importance.
 *
 * @param streakDays - Milestone day value (7, 14, 30, 60, or 100)
 * @returns Confetti configuration object
 *
 * @example
 * const config = getConfettiConfig(7);
 * // { particleCount: 50, duration: 1500, colors: ['#facc15'], spread: 60 }
 */
export function getConfettiConfig(streakDays: 7 | 14 | 30 | 60 | 100): {
  particleCount: number;
  duration: number;
  colors: string[];
  spread: number;
} {
  switch (streakDays) {
    case 7:
      return {
        particleCount: 50,
        duration: 1500,
        colors: ['#facc15'], // yellow-500
        spread: 60,
      };
    case 14:
      return {
        particleCount: 75,
        duration: 2000,
        colors: ['#facc15', '#fb923c'], // yellow + orange
        spread: 80,
      };
    case 30:
      return {
        particleCount: 100,
        duration: 2500,
        colors: ['#fb923c', '#f97316'], // orange shades
        spread: 100,
      };
    case 60:
      return {
        particleCount: 150,
        duration: 3000,
        colors: ['#f97316', '#ef4444', '#9333ea'], // orange + red + purple
        spread: 120,
      };
    case 100:
      return {
        particleCount: 200,
        duration: 4000,
        colors: [
          '#ef4444', // red
          '#f97316', // orange
          '#facc15', // yellow
          '#10b981', // green
          '#3b82f6', // blue
          '#9333ea', // purple
        ], // rainbow gradient
        spread: 180,
      };
  }
}

/**
 * Get toast message for streak milestone
 *
 * @param streakDays - Milestone day value
 * @returns Toast message text
 */
function getStreakMilestoneMessage(streakDays: 7 | 14 | 30 | 60 | 100): string {
  switch (streakDays) {
    case 7:
      return "🔥 7-Day Streak! You're on fire!";
    case 14:
      return '🔥 14-Day Streak! Incredible consistency!';
    case 30:
      return "🔥🔥 30-Day Streak! You're unstoppable!";
    case 60:
      return '🔥🔥 60-Day Streak! Legendary dedication!';
    case 100:
      return '🔥🔥🔥 100-Day Streak! Absolute mastery!';
  }
}

/**
 * Celebrate a streak milestone
 *
 * Triggers enhanced celebration for streak milestones (7, 14, 30, 60, 100 days):
 * - Toast notification with milestone-specific message
 * - Confetti animation with intensity scaled to milestone (if motion allowed)
 * - Success sound (if soundEnabled) - TODO Story 7.3+
 *
 * @param streakDays - Milestone day value (7, 14, 30, 60, or 100)
 *
 * @example
 * celebrateStreakMilestone(7);
 * // Shows: "🔥 7-Day Streak! You're on fire!" toast
 * // Plays confetti with 50 particles, yellow color, 1.5s duration
 */
export function celebrateStreakMilestone(streakDays: 7 | 14 | 30 | 60 | 100): void {
  // Show toast notification with milestone-specific message
  const message = getStreakMilestoneMessage(streakDays);
  toast.success(message, {
    duration: 5000,
  });

  // Check for prefers-reduced-motion (with fallback for test environments)
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!prefersReducedMotion) {
    const confettiConfig = getConfettiConfig(streakDays);

    // TODO Story 7.7: Integrate actual confetti animation library
    // For now, log the config
    if (process.env.NODE_ENV === 'development') {
      console.log(`[Celebration] Streak milestone ${streakDays} days:`, confettiConfig);
    }
  }

  // Story 8.1: Check settingsStore.soundEnabled and play success sound
  const soundEnabled = useSettingsStore.getState().soundEnabled;
  if (soundEnabled) {
    // TODO Story 7.3+: Add actual success sound playback
    if (process.env.NODE_ENV === 'development') {
      console.log(`[Celebration] Would play success sound for streak milestone ${streakDays}`);
    }
  }

  if (process.env.NODE_ENV === 'development') {
    console.log(`[Celebration] Streak milestone celebrated: ${streakDays} days`);
  }
}

/**
 * Show streak break message
 *
 * Displays an empathetic message when user's streak has been broken.
 * Uses neutral tone with no negative feedback or punishment messaging.
 *
 * @param longestStreak - User's previous longest streak in days
 *
 * @example
 * showStreakBreakMessage(15);
 * // Shows: "Your 15-day streak ended. Ready to start fresh?" (7s duration, neutral tone)
 */
export function showStreakBreakMessage(longestStreak: number): void {
  toast.info(`Your ${longestStreak}-day streak ended. Ready to start fresh?`, {
    duration: 7000, // 7s - longer than default to ensure it's seen
    icon: '🔥', // Neutral flame icon, not error icon
  });

  if (process.env.NODE_ENV === 'development') {
    console.log(`[Celebration] Streak break message shown: ${longestStreak} days`);
  }
}
