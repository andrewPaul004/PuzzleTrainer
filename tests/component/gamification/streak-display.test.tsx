/**
 * Component Tests: StreakDisplay Component (Story 6.5)
 *
 * Tests visual rendering, size variants, tooltips, and accessibility.
 * Validates flame intensity states, empty state, and ARIA attributes.
 *
 * ATDD Phase: RED - These tests are expected to FAIL until implementation is complete.
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StreakDisplay } from '@/components/gamification/streak-display';

describe('StreakDisplay Component', () => {
  describe('Empty State (streak = 0)', () => {
    it('should display "Start your streak today!" when streak is 0 (AC-6.5.4)', () => {
      // GIVEN: Streak is 0
      render(<StreakDisplay currentStreak={0} longestStreak={0} />);

      // THEN: Empty state message is displayed
      expect(screen.getByText(/Start your streak today!/i)).toBeInTheDocument();

      // AND: Flame icon is visible (muted)
      expect(screen.getByText('🔥')).toBeInTheDocument();
    });

    it('should not display streak number when streak is 0', () => {
      // GIVEN: Streak is 0
      render(<StreakDisplay currentStreak={0} longestStreak={0} />);

      // THEN: No numeric streak value displayed
      expect(screen.queryByTestId('streak-days')).not.toBeInTheDocument();
    });
  });

  describe('Active Streak Display', () => {
    it('should display current streak number (AC-6.5.4)', () => {
      // GIVEN: Streak is 5
      render(<StreakDisplay currentStreak={5} longestStreak={5} />);

      // THEN: Streak number is displayed
      expect(screen.getByTestId('streak-days')).toHaveTextContent('5');

      // AND: Flame icon is displayed
      expect(screen.getByText('🔥')).toBeInTheDocument();
    });

    it('should display single flame for streak 1-6 days (AC-6.5.4)', () => {
      // GIVEN: Streak is 5
      render(<StreakDisplay currentStreak={5} longestStreak={5} />);

      // THEN: Single flame icon is displayed
      const flameIcon = screen.getByText('🔥');
      expect(flameIcon).toBeInTheDocument();

      // AND: No double or triple flame
      expect(screen.queryByText('🔥🔥')).not.toBeInTheDocument();
      expect(screen.queryByText('🔥🔥🔥')).not.toBeInTheDocument();
    });

    it('should display single flame for streak 7-29 days (AC-6.5.4)', () => {
      // GIVEN: Streak is 10
      render(<StreakDisplay currentStreak={10} longestStreak={10} />);

      // THEN: Single flame icon is displayed (with enhanced color)
      const flameIcon = screen.getByText('🔥');
      expect(flameIcon).toBeInTheDocument();
    });

    it('should display double flame for streak 30-99 days (AC-6.5.4)', () => {
      // GIVEN: Streak is 30
      render(<StreakDisplay currentStreak={30} longestStreak={30} />);

      // THEN: Double flame icon is displayed
      expect(screen.getByText('🔥🔥')).toBeInTheDocument();
    });

    it('should display triple flame for streak 100+ days (AC-6.5.4)', () => {
      // GIVEN: Streak is 100
      render(<StreakDisplay currentStreak={100} longestStreak={100} />);

      // THEN: Triple flame icon is displayed
      expect(screen.getByText('🔥🔥🔥')).toBeInTheDocument();
    });
  });

  describe('Tooltip with Longest Streak', () => {
    it('should show longest streak in tooltip on hover (AC-6.5.4)', async () => {
      // GIVEN: Current = 10, longest = 15
      const user = userEvent.setup();
      render(<StreakDisplay currentStreak={10} longestStreak={15} />);

      // WHEN: User hovers over streak display
      const streakDisplay = screen.getByTestId('streak-display');
      await user.hover(streakDisplay);

      // THEN: Tooltip shows longest streak
      const tooltip = await screen.findByRole('tooltip');
      expect(tooltip).toHaveTextContent(/Longest:.*15/i);
    });

    it('should show current and longest in tooltip', async () => {
      // GIVEN: Current = 10, longest = 20
      const user = userEvent.setup();
      render(<StreakDisplay currentStreak={10} longestStreak={20} />);

      // WHEN: User hovers over streak display
      const streakDisplay = screen.getByTestId('streak-display');
      await user.hover(streakDisplay);

      // THEN: Tooltip shows both values
      const tooltip = await screen.findByRole('tooltip');
      expect(tooltip).toHaveTextContent(/Current:.*10/i);
      expect(tooltip).toHaveTextContent(/Longest:.*20/i);
    });

    it('should not show tooltip when showLongest is false', async () => {
      // GIVEN: showLongest = false
      const user = userEvent.setup();
      render(<StreakDisplay currentStreak={10} longestStreak={15} showLongest={false} />);

      // WHEN: User hovers over streak display
      const streakDisplay = screen.getByTestId('streak-display');
      await user.hover(streakDisplay);

      // THEN: No tooltip is displayed
      expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    });
  });

  describe('Size Variants', () => {
    it('should render small size variant (AC-6.5.4)', () => {
      // GIVEN: Size = sm
      render(<StreakDisplay currentStreak={5} longestStreak={5} size="sm" />);

      // THEN: Component renders with small styling
      const streakDisplay = screen.getByTestId('streak-display');
      expect(streakDisplay).toBeInTheDocument();
      // Note: Actual size verification may require visual regression testing
    });

    it('should render medium size variant (default)', () => {
      // GIVEN: Size = md (default)
      render(<StreakDisplay currentStreak={5} longestStreak={5} size="md" />);

      // THEN: Component renders with medium styling
      const streakDisplay = screen.getByTestId('streak-display');
      expect(streakDisplay).toBeInTheDocument();
    });

    it('should render large size variant', () => {
      // GIVEN: Size = lg
      render(<StreakDisplay currentStreak={5} longestStreak={5} size="lg" />);

      // THEN: Component renders with large styling
      const streakDisplay = screen.getByTestId('streak-display');
      expect(streakDisplay).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('should have ARIA label with streak count (AC-6.5.4)', () => {
      // GIVEN: Streak is 10
      render(<StreakDisplay currentStreak={10} longestStreak={15} />);

      // THEN: ARIA label describes streak
      const streakDisplay = screen.getByTestId('streak-display');
      const ariaLabel = streakDisplay.getAttribute('aria-label');
      expect(ariaLabel).toBe('Training streak: 10 days');
    });

    it('should have ARIA label for empty state', () => {
      // GIVEN: Streak is 0
      render(<StreakDisplay currentStreak={0} longestStreak={0} />);

      // THEN: ARIA label describes empty state
      const streakDisplay = screen.getByTestId('streak-display');
      const ariaLabel = streakDisplay.getAttribute('aria-label');
      expect(ariaLabel).toBe('Training streak: 0 days');
    });

    it('should have proper role for tooltip', async () => {
      // GIVEN: Component with tooltip
      const user = userEvent.setup();
      render(<StreakDisplay currentStreak={10} longestStreak={15} />);

      // WHEN: Tooltip is displayed
      const streakDisplay = screen.getByTestId('streak-display');
      await user.hover(streakDisplay);

      // THEN: Tooltip has role="tooltip"
      const tooltip = await screen.findByRole('tooltip');
      expect(tooltip).toBeInTheDocument();
    });
  });

  describe('Visual States and Styling', () => {
    it('should apply muted styling for streak 0', () => {
      // GIVEN: Streak is 0
      const { container } = render(<StreakDisplay currentStreak={0} longestStreak={0} />);

      // THEN: Component has muted/gray styling
      const streakDisplay = screen.getByTestId('streak-display');
      // Note: CSS class verification depends on implementation
      expect(streakDisplay).toBeInTheDocument();
    });

    it('should apply primary color for streak 7-29', () => {
      // GIVEN: Streak is 10
      const { container } = render(<StreakDisplay currentStreak={10} longestStreak={10} />);

      // THEN: Component has primary color styling
      const streakDisplay = screen.getByTestId('streak-display');
      expect(streakDisplay).toBeInTheDocument();
    });

    it('should apply gradient color for streak 30-99', () => {
      // GIVEN: Streak is 30
      const { container } = render(<StreakDisplay currentStreak={30} longestStreak={30} />);

      // THEN: Component has gradient styling
      const streakDisplay = screen.getByTestId('streak-display');
      expect(streakDisplay).toBeInTheDocument();
    });

    it('should apply animated gradient for streak 100+', () => {
      // GIVEN: Streak is 100
      const { container } = render(<StreakDisplay currentStreak={100} longestStreak={100} />);

      // THEN: Component has animated gradient styling
      const streakDisplay = screen.getByTestId('streak-display');
      expect(streakDisplay).toBeInTheDocument();
      // Note: Animation verification requires advanced testing
    });
  });

  describe('Edge Cases', () => {
    it('should handle very large streak numbers (365+)', () => {
      // GIVEN: Streak is 365
      render(<StreakDisplay currentStreak={365} longestStreak={365} />);

      // THEN: Displays correctly
      expect(screen.getByTestId('streak-days')).toHaveTextContent('365');
      expect(screen.getByText('🔥🔥🔥')).toBeInTheDocument();
    });

    it('should handle longest > current correctly in tooltip', async () => {
      // GIVEN: Current = 5, longest = 100
      const user = userEvent.setup();
      render(<StreakDisplay currentStreak={5} longestStreak={100} />);

      // WHEN: User hovers
      await user.hover(screen.getByTestId('streak-display'));

      // THEN: Tooltip shows both values correctly
      const tooltip = await screen.findByRole('tooltip');
      expect(tooltip).toHaveTextContent(/Current:.*5/i);
      expect(tooltip).toHaveTextContent(/Longest:.*100/i);
    });

    it('should handle current === longest', async () => {
      // GIVEN: Current = 10, longest = 10
      const user = userEvent.setup();
      render(<StreakDisplay currentStreak={10} longestStreak={10} />);

      // WHEN: User hovers
      await user.hover(screen.getByTestId('streak-display'));

      // THEN: Tooltip shows equal values
      const tooltip = await screen.findByRole('tooltip');
      expect(tooltip).toHaveTextContent(/Current:.*10/i);
      expect(tooltip).toHaveTextContent(/Longest:.*10/i);
    });
  });
});
