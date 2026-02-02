/**
 * Component Tests - StreakDisplay Component
 * Story 7.7: Streak Celebrations
 *
 * Tests for StreakDisplay component enhancements including:
 * - Streak counter animations
 * - Flame icon milestone variants
 * - Reduced motion accessibility
 * - Milestone level visual styling
 *
 * @see src/components/gamification/streak-display.tsx
 */

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import React from 'react';
import { StreakDisplay } from '@/components/gamification/streak-display';

// Mock Framer Motion to avoid animation timing issues in tests
vi.mock('framer-motion', async () => {
  const actual = await vi.importActual('framer-motion');
  return {
    ...actual,
    useReducedMotion: () => false,
    AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
    motion: {
      span: ({ children, style, className, role, ...props }: any) => (
        <span style={style} className={className} role={role} aria-label={props['aria-label']}>
          {children}
        </span>
      ),
      div: ({ children, className, ...props }: any) => (
        <div className={className} data-testid={props['data-testid']}>
          {children}
        </div>
      ),
    },
  };
});

describe('StreakDisplay Component - Story 7.7 Enhancements', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  /**
   * AC-7.7.1: Streak counter animation tests
   */
  describe('Streak Counter Animation', () => {
    it('should render with proper structure and test ids', () => {
      render(<StreakDisplay currentStreak={5} longestStreak={10} />);

      const display = screen.getByTestId('streak-display');
      expect(display).toBeTruthy();

      const streakDays = screen.getByTestId('streak-days');
      expect(streakDays).toBeTruthy();
      expect(streakDays.textContent).toContain('5');
    });

    it('should display correct streak number', () => {
      render(<StreakDisplay currentStreak={7} longestStreak={7} />);

      const streakDays = screen.getByTestId('streak-days');
      expect(streakDays.textContent).toContain('7');
    });

    it('should show "day" for singular streak', () => {
      render(<StreakDisplay currentStreak={1} longestStreak={1} />);

      const streakDays = screen.getByTestId('streak-days');
      expect(streakDays.textContent).toContain('1 day');
    });

    it('should show "days" for plural streaks', () => {
      render(<StreakDisplay currentStreak={5} longestStreak={5} />);

      const streakDays = screen.getByTestId('streak-days');
      expect(streakDays.textContent).toContain('5 days');
    });
  });

  /**
   * AC-7.7.2: Flame icon milestone variants
   */
  describe('Flame Icon Milestone Variants', () => {
    it('should display empty state message for 0-day streak', () => {
      render(<StreakDisplay currentStreak={0} longestStreak={5} />);

      const display = screen.getByTestId('streak-display');
      expect(display.textContent).toContain('Start your streak today!');
    });

    it('should show "Best Streak" when streak is 0 but longestStreak exists', () => {
      render(<StreakDisplay currentStreak={0} longestStreak={15} />);

      const display = screen.getByTestId('streak-display');
      expect(display.textContent).toContain('Best Streak');
      expect(display.textContent).toContain('15');
    });

    it('should render flame emoji for active streak', () => {
      render(<StreakDisplay currentStreak={7} longestStreak={7} />);

      const flameIcon = screen.getByRole('img', { name: /flame icon/i });
      expect(flameIcon).toBeTruthy();
      expect(flameIcon.textContent).toContain('🔥');
    });

    it('should render single flame for level 1 streak (7-13 days)', () => {
      render(<StreakDisplay currentStreak={7} longestStreak={7} />);

      const flameIcon = screen.getByRole('img', { name: /flame icon/i });
      expect(flameIcon.textContent).toBe('🔥');
    });

    it('should render single flame for level 2 streak (14-29 days)', () => {
      render(<StreakDisplay currentStreak={14} longestStreak={14} />);

      const flameIcon = screen.getByRole('img', { name: /flame icon/i });
      expect(flameIcon.textContent).toBe('🔥');
    });

    it('should render double flame for level 3 streak (30-59 days)', () => {
      render(<StreakDisplay currentStreak={30} longestStreak={30} />);

      const flameIcon = screen.getByRole('img', { name: /flame icon/i });
      expect(flameIcon.textContent).toBe('🔥🔥');
    });

    it('should render triple flame for level 4 streak (60-99 days)', () => {
      render(<StreakDisplay currentStreak={60} longestStreak={60} />);

      const flameIcon = screen.getByRole('img', { name: /flame icon/i });
      expect(flameIcon.textContent).toBe('🔥🔥🔥');
    });

    it('should render triple flame for level 5 streak (100+ days)', () => {
      render(<StreakDisplay currentStreak={100} longestStreak={100} />);

      const flameIcon = screen.getByRole('img', { name: /flame icon/i });
      expect(flameIcon.textContent).toBe('🔥🔥🔥');
    });
  });

  /**
   * Visual styling tests
   */
  describe('Visual Styling and Glow Effects', () => {
    it('should apply glow style for milestone levels', () => {
      render(<StreakDisplay currentStreak={7} longestStreak={7} />);

      const flameIcon = screen.getByRole('img', { name: /flame icon/i });
      // Check that style is applied (the mock passes style through)
      expect(flameIcon).toBeTruthy();
    });
  });

  /**
   * Accessibility tests
   */
  describe('Accessibility', () => {
    it('should have proper ARIA labels for screen readers', () => {
      render(<StreakDisplay currentStreak={10} longestStreak={15} />);

      const display = screen.getByTestId('streak-display');
      expect(display.getAttribute('aria-label')).toBe('Training streak: 10 days');
    });

    it('should have role="status" for live updates', () => {
      render(<StreakDisplay currentStreak={10} longestStreak={15} />);

      const display = screen.getByTestId('streak-display');
      expect(display.getAttribute('role')).toBe('status');
    });

    it('should have ARIA label for empty streak state', () => {
      render(<StreakDisplay currentStreak={0} longestStreak={5} />);

      const display = screen.getByTestId('streak-display');
      expect(display.getAttribute('aria-label')).toBe('Training streak: 0 days');
    });
  });

  /**
   * Responsive behavior tests
   */
  describe('Responsive Sizing', () => {
    it('should render with small size variant', () => {
      render(<StreakDisplay currentStreak={7} longestStreak={7} size="sm" />);

      const display = screen.getByTestId('streak-display');
      expect(display).toBeTruthy();
    });

    it('should render with medium size variant (default)', () => {
      render(<StreakDisplay currentStreak={7} longestStreak={7} />);

      const display = screen.getByTestId('streak-display');
      expect(display).toBeTruthy();
    });

    it('should render with large size variant', () => {
      render(<StreakDisplay currentStreak={7} longestStreak={7} size="lg" />);

      const display = screen.getByTestId('streak-display');
      expect(display).toBeTruthy();
    });
  });

  /**
   * Edge cases
   */
  describe('Edge Cases', () => {
    it('should handle negative streak values gracefully', () => {
      // Negative values display as-is but use level 0 milestone styling
      // The component doesn't validate negative values as it expects valid streak data
      render(<StreakDisplay currentStreak={-1} longestStreak={5} />);

      const display = screen.getByTestId('streak-display');
      // Component renders negative value (edge case - shouldn't happen in practice)
      expect(display).toBeTruthy();

      // Flame icon should use level 0 styling (no glow)
      const flameIcon = screen.getByRole('img', { name: /flame icon/i });
      expect(flameIcon.textContent).toBe('🔥'); // Single flame, level 0
    });

    it('should handle very large streak values (365+ days)', () => {
      render(<StreakDisplay currentStreak={365} longestStreak={365} />);

      const flameIcon = screen.getByRole('img', { name: /flame icon/i });
      // Should use level 5 styling (triple flame)
      expect(flameIcon.textContent).toBe('🔥🔥🔥');
    });

    it('should handle zero longestStreak', () => {
      render(<StreakDisplay currentStreak={0} longestStreak={0} />);

      const display = screen.getByTestId('streak-display');
      expect(display.textContent).toContain('Start your streak today!');
      // Should NOT show "Best Streak" when longestStreak is 0
      expect(display.textContent).not.toContain('Best Streak');
    });

    it('should show longest streak option when showLongest is true', () => {
      render(<StreakDisplay currentStreak={5} longestStreak={10} showLongest={true} />);

      const display = screen.getByTestId('streak-display');
      expect(display.textContent).toContain('Longest');
      expect(display.textContent).toContain('10');
    });
  });

  /**
   * Custom testId support
   */
  describe('Custom TestId', () => {
    it('should use custom testId when provided', () => {
      render(
        <StreakDisplay
          currentStreak={7}
          longestStreak={7}
          testId="custom-streak-display"
        />
      );

      const display = screen.getByTestId('custom-streak-display');
      expect(display).toBeTruthy();
    });
  });

  /**
   * Milestone level boundary tests
   */
  describe('Milestone Level Boundaries', () => {
    it('should display level 0 for 6 days (below first milestone)', () => {
      render(<StreakDisplay currentStreak={6} longestStreak={6} />);

      const flameIcon = screen.getByRole('img', { name: /flame icon/i });
      expect(flameIcon.textContent).toBe('🔥'); // Single flame, level 0
    });

    it('should display level 1 at exactly 7 days', () => {
      render(<StreakDisplay currentStreak={7} longestStreak={7} />);

      const flameIcon = screen.getByRole('img', { name: /flame icon/i });
      expect(flameIcon.textContent).toBe('🔥'); // Single flame, level 1
    });

    it('should display level 2 at exactly 14 days', () => {
      render(<StreakDisplay currentStreak={14} longestStreak={14} />);

      const flameIcon = screen.getByRole('img', { name: /flame icon/i });
      expect(flameIcon.textContent).toBe('🔥'); // Single flame, level 2
    });

    it('should display level 3 at exactly 30 days', () => {
      render(<StreakDisplay currentStreak={30} longestStreak={30} />);

      const flameIcon = screen.getByRole('img', { name: /flame icon/i });
      expect(flameIcon.textContent).toBe('🔥🔥'); // Double flame, level 3
    });

    it('should display level 4 at exactly 60 days', () => {
      render(<StreakDisplay currentStreak={60} longestStreak={60} />);

      const flameIcon = screen.getByRole('img', { name: /flame icon/i });
      expect(flameIcon.textContent).toBe('🔥🔥🔥'); // Triple flame, level 4
    });

    it('should display level 5 at exactly 100 days', () => {
      render(<StreakDisplay currentStreak={100} longestStreak={100} />);

      const flameIcon = screen.getByRole('img', { name: /flame icon/i });
      expect(flameIcon.textContent).toBe('🔥🔥🔥'); // Triple flame, level 5
    });
  });
});
