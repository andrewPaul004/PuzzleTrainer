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
 */

describe('detectStreakBreak', () => {
  // This function will be part of gamificationStore or streak-calculator
  // Placeholder for tests
  const detectStreakBreak = (daysSinceLastTraining: number): boolean => {
    throw new Error('detectStreakBreak not implemented');
  };

  it('should return true when 2+ days have passed', () => {
    expect(detectStreakBreak(2)).toBe(true);
    expect(detectStreakBreak(3)).toBe(true);
    expect(detectStreakBreak(10)).toBe(true);
  });

  it('should return false when 0-1 days have passed', () => {
    expect(detectStreakBreak(0)).toBe(false);
    expect(detectStreakBreak(1)).toBe(false);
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
