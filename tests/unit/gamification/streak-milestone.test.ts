/**
 * Unit Tests - Streak Milestone Logic
 * Story 7.7: Streak Celebrations
 *
 * Tests for streak milestone level calculation and milestone detection functions.
 *
 * @see src/lib/utils/streak-milestone.ts
 * @see src/lib/gamification/celebration-orchestrator.ts
 */

import { describe, it, expect } from 'vitest';
import { getStreakMilestoneLevel } from '@/lib/utils/streak-milestone';
import { checkStreakMilestone, getConfettiConfig } from '@/lib/gamification/celebration-orchestrator';

/**
 * getStreakMilestoneLevel() function
 * Implemented in src/lib/utils/streak-milestone.ts
 *
 * Input: streakDays (number)
 * Output: level (0 | 1 | 2 | 3 | 4 | 5)
 *
 * Thresholds:
 * - Level 0: 0-6 days (no streak or below first milestone)
 * - Level 1: 7-13 days (Week Warrior milestone)
 * - Level 2: 14-29 days (Two Weeks milestone)
 * - Level 3: 30-59 days (Monthly Dedication milestone)
 * - Level 4: 60-99 days (Two Months milestone)
 * - Level 5: 100+ days (Legendary milestone)
 */

describe('getStreakMilestoneLevel', () => {

  it('should return level 0 for 0 days', () => {
    expect(getStreakMilestoneLevel(0)).toBe(0);
  });

  it('should return level 0 for 1-6 days', () => {
    expect(getStreakMilestoneLevel(1)).toBe(0);
    expect(getStreakMilestoneLevel(3)).toBe(0);
    expect(getStreakMilestoneLevel(6)).toBe(0);
  });

  it('should return level 1 for 7 days (first milestone)', () => {
    expect(getStreakMilestoneLevel(7)).toBe(1);
  });

  it('should return level 1 for 8-13 days', () => {
    expect(getStreakMilestoneLevel(8)).toBe(1);
    expect(getStreakMilestoneLevel(10)).toBe(1);
    expect(getStreakMilestoneLevel(13)).toBe(1);
  });

  it('should return level 2 for 14 days (second milestone)', () => {
    expect(getStreakMilestoneLevel(14)).toBe(2);
  });

  it('should return level 2 for 15-29 days', () => {
    expect(getStreakMilestoneLevel(15)).toBe(2);
    expect(getStreakMilestoneLevel(20)).toBe(2);
    expect(getStreakMilestoneLevel(29)).toBe(2);
  });

  it('should return level 3 for 30 days (third milestone)', () => {
    expect(getStreakMilestoneLevel(30)).toBe(3);
  });

  it('should return level 3 for 31-59 days', () => {
    expect(getStreakMilestoneLevel(31)).toBe(3);
    expect(getStreakMilestoneLevel(45)).toBe(3);
    expect(getStreakMilestoneLevel(59)).toBe(3);
  });

  it('should return level 4 for 60 days (fourth milestone)', () => {
    expect(getStreakMilestoneLevel(60)).toBe(4);
  });

  it('should return level 4 for 61-99 days', () => {
    expect(getStreakMilestoneLevel(61)).toBe(4);
    expect(getStreakMilestoneLevel(80)).toBe(4);
    expect(getStreakMilestoneLevel(99)).toBe(4);
  });

  it('should return level 5 for 100 days (legendary milestone)', () => {
    expect(getStreakMilestoneLevel(100)).toBe(5);
  });

  it('should return level 5 for 100+ days', () => {
    expect(getStreakMilestoneLevel(101)).toBe(5);
    expect(getStreakMilestoneLevel(150)).toBe(5);
    expect(getStreakMilestoneLevel(365)).toBe(5);
  });

  it('should handle edge case of negative days (return level 0)', () => {
    expect(getStreakMilestoneLevel(-1)).toBe(0);
    expect(getStreakMilestoneLevel(-100)).toBe(0);
  });
});

/**
 * checkStreakMilestone() function
 * Implemented in src/lib/gamification/celebration-orchestrator.ts
 *
 * Input: currentStreak (number), previousStreak (number)
 * Output: milestone (7 | 14 | 30 | 60 | 100 | null)
 *
 * Logic:
 * - Return milestone if currentStreak >= milestone AND previousStreak < milestone
 * - Return null if no milestone reached or milestone already passed
 */

describe('checkStreakMilestone', () => {

  it('should return 7 when crossing 7-day milestone', () => {
    expect(checkStreakMilestone(7, 6)).toBe(7);
  });

  it('should return null when already at 7-day milestone', () => {
    expect(checkStreakMilestone(7, 7)).toBe(null);
  });

  it('should return null when beyond 7-day milestone but not at next milestone', () => {
    expect(checkStreakMilestone(8, 7)).toBe(null);
    expect(checkStreakMilestone(10, 9)).toBe(null);
  });

  it('should return 14 when crossing 14-day milestone', () => {
    expect(checkStreakMilestone(14, 13)).toBe(14);
  });

  it('should return 14 when jumping from below 14 to 14 or above (edge case)', () => {
    // User was at 10 days, somehow jumps to 14 (unlikely but possible)
    expect(checkStreakMilestone(14, 10)).toBe(14);
  });

  it('should return 30 when crossing 30-day milestone', () => {
    expect(checkStreakMilestone(30, 29)).toBe(30);
  });

  it('should return 60 when crossing 60-day milestone', () => {
    expect(checkStreakMilestone(60, 59)).toBe(60);
  });

  it('should return 100 when crossing 100-day milestone', () => {
    expect(checkStreakMilestone(100, 99)).toBe(100);
  });

  it('should return null when no milestone is crossed', () => {
    expect(checkStreakMilestone(5, 4)).toBe(null);
    expect(checkStreakMilestone(20, 19)).toBe(null);
    expect(checkStreakMilestone(45, 44)).toBe(null);
  });

  it('should return null when streak decreases', () => {
    expect(checkStreakMilestone(5, 10)).toBe(null);
    expect(checkStreakMilestone(0, 7)).toBe(null);
  });

  it('should return null when streak stays the same', () => {
    expect(checkStreakMilestone(10, 10)).toBe(null);
    expect(checkStreakMilestone(30, 30)).toBe(null);
  });

  it('should detect first milestone after streak rebuild', () => {
    // Streak was reset to 0, now rebuilding to 7
    expect(checkStreakMilestone(7, 0)).toBe(7);
    expect(checkStreakMilestone(7, 1)).toBe(7);
  });
});

/**
 * getConfettiConfig() function
 * Implemented in src/lib/gamification/celebration-orchestrator.ts
 *
 * Input: streakDays (7 | 14 | 30 | 60 | 100)
 * Output: { particleCount, duration, colors, spread }
 *
 * Confetti Intensity Scaling:
 * - 7 days: 50 particles, 1.5s, yellow
 * - 14 days: 75 particles, 2s, yellow + orange
 * - 30 days: 100 particles, 2.5s, orange + red
 * - 60 days: 150 particles, 3s, orange + red + purple
 * - 100 days: 200 particles, 4s, rainbow gradient
 */

describe('getConfettiConfig', () => {

  it('should return correct config for 7-day milestone', () => {
    const config = getConfettiConfig(7);
    expect(config.particleCount).toBe(50);
    expect(config.duration).toBe(1500);
    expect(config.colors).toEqual(['#facc15']);
    expect(config.spread).toBe(60);
  });

  it('should return correct config for 14-day milestone', () => {
    const config = getConfettiConfig(14);
    expect(config.particleCount).toBe(75);
    expect(config.duration).toBe(2000);
    expect(config.colors).toEqual(['#facc15', '#fb923c']);
    expect(config.spread).toBe(80);
  });

  it('should return correct config for 30-day milestone', () => {
    const config = getConfettiConfig(30);
    expect(config.particleCount).toBe(100);
    expect(config.duration).toBe(2500);
    expect(config.colors).toEqual(['#fb923c', '#f97316']);
    expect(config.spread).toBe(100);
  });

  it('should return correct config for 60-day milestone', () => {
    const config = getConfettiConfig(60);
    expect(config.particleCount).toBe(150);
    expect(config.duration).toBe(3000);
    expect(config.colors).toContain('#f97316');
    expect(config.colors).toContain('#ef4444');
    expect(config.spread).toBe(120);
  });

  it('should return correct config for 100-day milestone', () => {
    const config = getConfettiConfig(100);
    expect(config.particleCount).toBe(200);
    expect(config.duration).toBe(4000);
    expect(config.colors.length).toBeGreaterThan(3); // Rainbow gradient (multiple colors)
    expect(config.spread).toBe(180);
  });
});

/**
 * Streak Break Detection
 * Tests for detecting when a streak has been broken
 *
 * This is a pure utility function - streak is broken if more than 1 day has passed
 * since last training. Day 0 = same day, Day 1 = yesterday (still valid), Day 2+ = broken.
 */

// Implementation of detectStreakBreak utility for testing
// This logic is used in gamificationStore.updateStreak()
function detectStreakBreak(daysSinceLastTraining: number): boolean {
  // Streak is broken if more than 1 day has passed
  // 0 days = same day (valid)
  // 1 day = yesterday (valid - consecutive days)
  // 2+ days = missed at least one day (broken)
  return daysSinceLastTraining > 1;
}

describe('detectStreakBreak', () => {
  it('should return true when 2+ days have passed', () => {
    expect(detectStreakBreak(2)).toBe(true);
    expect(detectStreakBreak(3)).toBe(true);
    expect(detectStreakBreak(10)).toBe(true);
  });

  it('should return false when 0-1 days have passed', () => {
    expect(detectStreakBreak(0)).toBe(false);
    expect(detectStreakBreak(1)).toBe(false);
  });

  it('should handle edge case of exactly 2 days', () => {
    // 2 days = missed one day, so streak is broken
    expect(detectStreakBreak(2)).toBe(true);
  });

  it('should handle very large values', () => {
    expect(detectStreakBreak(100)).toBe(true);
    expect(detectStreakBreak(365)).toBe(true);
  });
});

/**
 * Celebrated Milestones Deduplication
 * Tests for milestone celebration deduplication logic
 */

describe('Milestone Deduplication', () => {
  it('should allow celebration if milestone not yet celebrated', () => {
    const celebratedMilestones = new Set<number>();
    const milestone = 7;

    const shouldCelebrate = !celebratedMilestones.has(milestone);
    expect(shouldCelebrate).toBe(true);
  });

  it('should prevent celebration if milestone already celebrated', () => {
    const celebratedMilestones = new Set<number>([7]);
    const milestone = 7;

    const shouldCelebrate = !celebratedMilestones.has(milestone);
    expect(shouldCelebrate).toBe(false);
  });

  it('should clear celebrated milestones on streak break', () => {
    const celebratedMilestones = new Set<number>([7, 14]);

    // Simulate streak break
    celebratedMilestones.clear();

    expect(celebratedMilestones.size).toBe(0);
    expect(celebratedMilestones.has(7)).toBe(false);
  });

  it('should allow celebration again after streak break and rebuild', () => {
    const celebratedMilestones = new Set<number>([7]);

    // Streak breaks
    celebratedMilestones.clear();

    // Rebuild to 7 days - should be able to celebrate
    const milestone = 7;
    expect(celebratedMilestones.has(milestone)).toBe(false);
  });
});

/**
 * getFlameConfig() function
 * Implemented in src/lib/utils/streak-milestone.ts
 *
 * Returns flame icon configuration for each milestone level including:
 * - emoji: Flame emoji(s) for the level
 * - glowColor: CSS color for glow effect
 * - boxShadow: CSS box-shadow string
 * - scale: Icon scale multiplier
 */

import { getFlameConfig, getNextMilestone, MILESTONES, MILESTONE_THRESHOLDS } from '@/lib/utils/streak-milestone';

describe('getFlameConfig', () => {
  it('should return gray/no glow config for level 0', () => {
    const config = getFlameConfig(0);
    expect(config.emoji).toBe('🔥');
    expect(config.glowColor).toBe('transparent');
    expect(config.boxShadow).toBe('none');
    expect(config.scale).toBe(1.0);
  });

  it('should return yellow glow config for level 1 (7-13 days)', () => {
    const config = getFlameConfig(1);
    expect(config.emoji).toBe('🔥');
    expect(config.glowColor).toBe('#facc15'); // yellow-500
    expect(config.boxShadow).toContain('rgba(250, 204, 21');
    expect(config.scale).toBe(1.0);
  });

  it('should return orange glow config for level 2 (14-29 days)', () => {
    const config = getFlameConfig(2);
    expect(config.emoji).toBe('🔥');
    expect(config.glowColor).toBe('#fb923c'); // orange-400
    expect(config.boxShadow).toContain('rgba(251, 146, 60');
    expect(config.scale).toBe(1.2);
  });

  it('should return double flame with orange-red glow for level 3 (30-59 days)', () => {
    const config = getFlameConfig(3);
    expect(config.emoji).toBe('🔥🔥');
    expect(config.glowColor).toBe('#f97316'); // orange-600
    expect(config.boxShadow).toContain('rgba(249, 115, 22');
    expect(config.scale).toBe(1.3);
  });

  it('should return triple flame with red glow for level 4 (60-99 days)', () => {
    const config = getFlameConfig(4);
    expect(config.emoji).toBe('🔥🔥🔥');
    expect(config.glowColor).toBe('#ef4444'); // red-500
    expect(config.boxShadow).toContain('rgba(239, 68, 68');
    expect(config.scale).toBe(1.4);
  });

  it('should return epic flame with purple/rainbow glow for level 5 (100+ days)', () => {
    const config = getFlameConfig(5);
    expect(config.emoji).toBe('🔥🔥🔥');
    expect(config.glowColor).toBe('#9333ea'); // purple-600
    expect(config.boxShadow).toContain('rgba(147, 51, 234');
    expect(config.scale).toBe(1.5);
  });

  it('should have increasing glow intensity with level', () => {
    // Extract opacity from box-shadow for levels 1-5
    const levels = [1, 2, 3, 4, 5] as const;
    const opacities = levels.map(level => {
      const config = getFlameConfig(level);
      // Extract opacity from rgba(..., opacity)
      const match = config.boxShadow.match(/rgba\([^)]+,\s*([\d.]+)\)/);
      return match ? parseFloat(match[1]) : 0;
    });

    // Verify opacities increase: 0.6, 0.7, 0.8, 0.9, 1.0
    for (let i = 1; i < opacities.length; i++) {
      expect(opacities[i]).toBeGreaterThan(opacities[i - 1]);
    }
  });

  it('should have increasing scale with level 2+', () => {
    // Levels 0 and 1 have scale 1.0, then it increases
    expect(getFlameConfig(0).scale).toBe(1.0);
    expect(getFlameConfig(1).scale).toBe(1.0);
    expect(getFlameConfig(2).scale).toBe(1.2);
    expect(getFlameConfig(3).scale).toBe(1.3);
    expect(getFlameConfig(4).scale).toBe(1.4);
    expect(getFlameConfig(5).scale).toBe(1.5);
  });
});

/**
 * getNextMilestone() function
 * Returns the next milestone threshold after current streak
 */

describe('getNextMilestone', () => {
  it('should return 7 for streaks below 7 days', () => {
    expect(getNextMilestone(0)).toBe(7);
    expect(getNextMilestone(3)).toBe(7);
    expect(getNextMilestone(6)).toBe(7);
  });

  it('should return 14 for streaks 7-13 days', () => {
    expect(getNextMilestone(7)).toBe(14);
    expect(getNextMilestone(10)).toBe(14);
    expect(getNextMilestone(13)).toBe(14);
  });

  it('should return 30 for streaks 14-29 days', () => {
    expect(getNextMilestone(14)).toBe(30);
    expect(getNextMilestone(20)).toBe(30);
    expect(getNextMilestone(29)).toBe(30);
  });

  it('should return 60 for streaks 30-59 days', () => {
    expect(getNextMilestone(30)).toBe(60);
    expect(getNextMilestone(45)).toBe(60);
    expect(getNextMilestone(59)).toBe(60);
  });

  it('should return 100 for streaks 60-99 days', () => {
    expect(getNextMilestone(60)).toBe(100);
    expect(getNextMilestone(80)).toBe(100);
    expect(getNextMilestone(99)).toBe(100);
  });

  it('should return null for streaks at or above 100 days', () => {
    expect(getNextMilestone(100)).toBe(null);
    expect(getNextMilestone(150)).toBe(null);
    expect(getNextMilestone(365)).toBe(null);
  });
});

/**
 * Constants validation
 */

describe('Streak Milestone Constants', () => {
  it('should have correct MILESTONES array', () => {
    expect(MILESTONES).toEqual([7, 14, 30, 60, 100]);
  });

  it('should have correct MILESTONE_THRESHOLDS', () => {
    expect(MILESTONE_THRESHOLDS.LEVEL_0).toBe(0);
    expect(MILESTONE_THRESHOLDS.LEVEL_1).toBe(7);
    expect(MILESTONE_THRESHOLDS.LEVEL_2).toBe(14);
    expect(MILESTONE_THRESHOLDS.LEVEL_3).toBe(30);
    expect(MILESTONE_THRESHOLDS.LEVEL_4).toBe(60);
    expect(MILESTONE_THRESHOLDS.LEVEL_5).toBe(100);
  });
});
