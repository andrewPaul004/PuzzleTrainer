/**
 * Unit Tests - Celebration Orchestrator
 * Story 7.7: Streak Celebrations
 *
 * Tests for celebration orchestrator functions that handle streak milestone
 * celebrations, break messaging, and confetti configuration.
 *
 * @see src/lib/gamification/celebration-orchestrator.ts
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  checkStreakMilestone,
  getConfettiConfig,
  celebrateStreakMilestone,
  showStreakBreakMessage,
} from '@/lib/gamification/celebration-orchestrator';
import { toast } from 'sonner';

// Mock sonner toast
vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    info: vi.fn(),
    error: vi.fn(),
    warning: vi.fn(),
  },
}));

// Mock window.matchMedia for reduced motion detection
const mockMatchMedia = (matches: boolean) => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query) => ({
      matches: query === '(prefers-reduced-motion: reduce)' ? matches : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
};

describe('Celebration Orchestrator - Story 7.7', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockMatchMedia(false); // Default to no reduced motion
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  /**
   * checkStreakMilestone() tests
   */
  describe('checkStreakMilestone', () => {
    it('should detect 7-day milestone when crossing from 6 to 7', () => {
      expect(checkStreakMilestone(7, 6)).toBe(7);
    });

    it('should detect 14-day milestone when crossing from 13 to 14', () => {
      expect(checkStreakMilestone(14, 13)).toBe(14);
    });

    it('should detect 30-day milestone when crossing from 29 to 30', () => {
      expect(checkStreakMilestone(30, 29)).toBe(30);
    });

    it('should detect 60-day milestone when crossing from 59 to 60', () => {
      expect(checkStreakMilestone(60, 59)).toBe(60);
    });

    it('should detect 100-day milestone when crossing from 99 to 100', () => {
      expect(checkStreakMilestone(100, 99)).toBe(100);
    });

    it('should return null when no milestone is crossed', () => {
      expect(checkStreakMilestone(5, 4)).toBe(null);
      expect(checkStreakMilestone(10, 9)).toBe(null);
      expect(checkStreakMilestone(50, 49)).toBe(null);
    });

    it('should return null when streak decreases', () => {
      expect(checkStreakMilestone(5, 7)).toBe(null);
      expect(checkStreakMilestone(0, 10)).toBe(null);
    });

    it('should return null when staying at same milestone', () => {
      expect(checkStreakMilestone(7, 7)).toBe(null);
      expect(checkStreakMilestone(30, 30)).toBe(null);
    });

    it('should detect milestone after streak break and rebuild', () => {
      // User had streak broken (was at 0), now rebuilding to 7
      expect(checkStreakMilestone(7, 0)).toBe(7);
      expect(checkStreakMilestone(7, 1)).toBe(7);
      expect(checkStreakMilestone(7, 5)).toBe(7);
    });

    it('should detect only the first milestone when jumping multiple', () => {
      // Jumping from 5 to 35 should detect only first crossed milestone (7)
      // The function returns the FIRST milestone crossed
      expect(checkStreakMilestone(35, 5)).toBe(7);
    });
  });

  /**
   * getConfettiConfig() tests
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

    it('should return correct config for 100-day milestone (rainbow)', () => {
      const config = getConfettiConfig(100);
      expect(config.particleCount).toBe(200);
      expect(config.duration).toBe(4000);
      expect(config.colors.length).toBe(6); // Rainbow gradient
      expect(config.colors).toContain('#ef4444'); // red
      expect(config.colors).toContain('#f97316'); // orange
      expect(config.colors).toContain('#facc15'); // yellow
      expect(config.colors).toContain('#10b981'); // green
      expect(config.colors).toContain('#3b82f6'); // blue
      expect(config.colors).toContain('#9333ea'); // purple
      expect(config.spread).toBe(180);
    });

    it('should have increasing particle count with milestone level', () => {
      const milestones = [7, 14, 30, 60, 100] as const;
      const particleCounts = milestones.map((m) => getConfettiConfig(m).particleCount);

      for (let i = 1; i < particleCounts.length; i++) {
        expect(particleCounts[i]).toBeGreaterThan(particleCounts[i - 1]);
      }
    });

    it('should have increasing duration with milestone level', () => {
      const milestones = [7, 14, 30, 60, 100] as const;
      const durations = milestones.map((m) => getConfettiConfig(m).duration);

      for (let i = 1; i < durations.length; i++) {
        expect(durations[i]).toBeGreaterThan(durations[i - 1]);
      }
    });

    it('should have increasing spread with milestone level', () => {
      const milestones = [7, 14, 30, 60, 100] as const;
      const spreads = milestones.map((m) => getConfettiConfig(m).spread);

      for (let i = 1; i < spreads.length; i++) {
        expect(spreads[i]).toBeGreaterThan(spreads[i - 1]);
      }
    });
  });

  /**
   * celebrateStreakMilestone() tests
   */
  describe('celebrateStreakMilestone', () => {
    it('should show toast with correct message for 7-day milestone', () => {
      celebrateStreakMilestone(7);

      expect(toast.success).toHaveBeenCalledWith(
        "🔥 7-Day Streak! You're on fire!",
        expect.objectContaining({ duration: 5000 })
      );
    });

    it('should show toast with correct message for 14-day milestone', () => {
      celebrateStreakMilestone(14);

      expect(toast.success).toHaveBeenCalledWith(
        '🔥 14-Day Streak! Incredible consistency!',
        expect.objectContaining({ duration: 5000 })
      );
    });

    it('should show toast with correct message for 30-day milestone', () => {
      celebrateStreakMilestone(30);

      expect(toast.success).toHaveBeenCalledWith(
        "🔥🔥 30-Day Streak! You're unstoppable!",
        expect.objectContaining({ duration: 5000 })
      );
    });

    it('should show toast with correct message for 60-day milestone', () => {
      celebrateStreakMilestone(60);

      expect(toast.success).toHaveBeenCalledWith(
        '🔥🔥 60-Day Streak! Legendary dedication!',
        expect.objectContaining({ duration: 5000 })
      );
    });

    it('should show toast with correct message for 100-day milestone', () => {
      celebrateStreakMilestone(100);

      expect(toast.success).toHaveBeenCalledWith(
        '🔥🔥🔥 100-Day Streak! Absolute mastery!',
        expect.objectContaining({ duration: 5000 })
      );
    });

    it('should always call toast.success', () => {
      const milestones = [7, 14, 30, 60, 100] as const;

      milestones.forEach((milestone) => {
        vi.clearAllMocks();
        celebrateStreakMilestone(milestone);
        expect(toast.success).toHaveBeenCalledTimes(1);
      });
    });
  });

  /**
   * showStreakBreakMessage() tests
   */
  describe('showStreakBreakMessage', () => {
    it('should show info toast with empathetic message', () => {
      showStreakBreakMessage(15);

      expect(toast.info).toHaveBeenCalledWith(
        'Your 15-day streak ended. Ready to start fresh?',
        expect.objectContaining({
          duration: 7000,
          icon: '🔥',
        })
      );
    });

    it('should include correct streak days in message', () => {
      showStreakBreakMessage(30);

      expect(toast.info).toHaveBeenCalledWith(
        'Your 30-day streak ended. Ready to start fresh?',
        expect.anything()
      );
    });

    it('should use neutral info toast (not error)', () => {
      showStreakBreakMessage(7);

      expect(toast.info).toHaveBeenCalled();
      expect(toast.error).not.toHaveBeenCalled();
      expect(toast.warning).not.toHaveBeenCalled();
    });

    it('should have 7 second duration (longer than default)', () => {
      showStreakBreakMessage(10);

      expect(toast.info).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ duration: 7000 })
      );
    });

    it('should include flame icon (empathetic, not error icon)', () => {
      showStreakBreakMessage(5);

      expect(toast.info).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ icon: '🔥' })
      );
    });

    it('should handle single day streak', () => {
      showStreakBreakMessage(1);

      expect(toast.info).toHaveBeenCalledWith(
        'Your 1-day streak ended. Ready to start fresh?',
        expect.anything()
      );
    });

    it('should handle large streak values', () => {
      showStreakBreakMessage(365);

      expect(toast.info).toHaveBeenCalledWith(
        'Your 365-day streak ended. Ready to start fresh?',
        expect.anything()
      );
    });
  });

  /**
   * Reduced motion handling tests
   */
  describe('Reduced Motion Handling', () => {
    it('should still show toast when prefers-reduced-motion is enabled', () => {
      mockMatchMedia(true); // Enable reduced motion

      celebrateStreakMilestone(7);

      // Toast should still be shown
      expect(toast.success).toHaveBeenCalled();
    });

    // Note: Confetti suppression is handled within the function and would
    // require more complex testing. The function logs to console in dev mode
    // when confetti would be triggered, which we can't easily test here.
  });
});
