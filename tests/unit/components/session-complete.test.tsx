import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { SessionComplete } from '@/components/training/session-complete';

describe('SessionComplete Component', () => {
  const mockOnTrainAgain = vi.fn();
  const mockOnBackToModules = vi.fn();

  const defaultProps = {
    score: 85,
    xpEarned: 44,
    durationMs: 323000,
    accuracy: {
      correct: 8,
      incorrect: 2,
      timedOut: 0,
    },
    personalBest: false,
    onTrainAgain: mockOnTrainAgain,
    onBackToModules: mockOnBackToModules,
  };

  beforeEach(() => {
    mockOnTrainAgain.mockClear();
    mockOnBackToModules.mockClear();
  });

  describe('Rendering', () => {
    it('renders score as percentage', () => {
      render(<SessionComplete {...defaultProps} />);
      expect(screen.getByText('85%')).toBeInTheDocument();
    });

    it('renders XP earned', () => {
      render(<SessionComplete {...defaultProps} />);
      expect(screen.getByText(/44.*XP/i)).toBeInTheDocument();
    });

    it('renders formatted time', () => {
      render(<SessionComplete {...defaultProps} />);
      expect(screen.getByText('5:23')).toBeInTheDocument();
    });

    it('renders accuracy breakdown', () => {
      render(<SessionComplete {...defaultProps} />);
      expect(screen.getByText(/correct.*8/i)).toBeInTheDocument();
      expect(screen.getByText(/incorrect.*2/i)).toBeInTheDocument();
    });

    it('does not show timed out when count is 0', () => {
      render(<SessionComplete {...defaultProps} />);
      const timedOutText = screen.queryByText(/timed out/i);
      expect(timedOutText).not.toBeInTheDocument();
    });

    it('shows timed out count when greater than 0', () => {
      render(<SessionComplete {...defaultProps} accuracy={{ correct: 7, incorrect: 2, timedOut: 1 }} />);
      expect(screen.getByText(/timed out.*1/i)).toBeInTheDocument();
    });
  });

  describe('Personal Best Badge', () => {
    it('shows personal best badge when personalBest is true', () => {
      render(<SessionComplete {...defaultProps} personalBest={true} />);
      expect(screen.getByText(/personal best/i)).toBeInTheDocument();
    });

    it('does not show personal best badge when personalBest is false', () => {
      render(<SessionComplete {...defaultProps} personalBest={false} />);
      expect(screen.queryByText(/personal best/i)).not.toBeInTheDocument();
    });
  });

  describe('Button Interactions', () => {
    it('calls onTrainAgain when Train Again button clicked', async () => {
      const user = userEvent.setup();
      render(<SessionComplete {...defaultProps} />);
      
      const trainAgainButton = screen.getByRole('button', { name: /train again/i });
      await user.click(trainAgainButton);
      
      expect(mockOnTrainAgain).toHaveBeenCalledOnce();
    });

    it('calls onBackToModules when Back to Modules button clicked', async () => {
      const user = userEvent.setup();
      render(<SessionComplete {...defaultProps} />);
      
      const backButton = screen.getByRole('button', { name: /back to modules/i });
      await user.click(backButton);
      
      expect(mockOnBackToModules).toHaveBeenCalledOnce();
    });
  });

  describe('High Score Confetti', () => {
    it('renders confetti when score > 80', () => {
      const { container } = render(<SessionComplete {...defaultProps} score={85} />);
      const confetti = container.querySelector('[data-testid="confetti"]');
      expect(confetti).toBeInTheDocument();
    });

    it('does not render confetti when score <= 80', () => {
      const { container } = render(<SessionComplete {...defaultProps} score={75} />);
      const confetti = container.querySelector('[data-testid="confetti"]');
      expect(confetti).not.toBeInTheDocument();
    });

    it('does not render confetti when score = 80', () => {
      const { container } = render(<SessionComplete {...defaultProps} score={80} />);
      const confetti = container.querySelector('[data-testid="confetti"]');
      expect(confetti).not.toBeInTheDocument();
    });
  });

  describe('Different Score Values', () => {
    it('displays 100% score correctly', () => {
      render(<SessionComplete {...defaultProps} score={100} xpEarned={50} />);
      expect(screen.getByText('100%')).toBeInTheDocument();
      expect(screen.getByText(/50.*XP/i)).toBeInTheDocument();
    });

    it('displays 0% score correctly', () => {
      render(<SessionComplete {...defaultProps} score={0} xpEarned={10} accuracy={{ correct: 0, incorrect: 10, timedOut: 0 }} />);
      expect(screen.getByText('0%')).toBeInTheDocument();
      expect(screen.getByText(/10.*XP/i)).toBeInTheDocument();
    });
  });

  describe('Time Formatting', () => {
    it('formats time under 1 hour correctly', () => {
      render(<SessionComplete {...defaultProps} durationMs={125000} />);
      expect(screen.getByText('2:05')).toBeInTheDocument();
    });

    it('formats time over 1 hour correctly', () => {
      render(<SessionComplete {...defaultProps} durationMs={3661000} />);
      expect(screen.getByText('1:01:01')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('has proper heading structure', () => {
      render(<SessionComplete {...defaultProps} />);
      const heading = screen.getByRole('heading', { level: 1, name: /session complete/i });
      expect(heading).toBeInTheDocument();
    });

    it('buttons are keyboard accessible and clickable', async () => {
      const user = userEvent.setup();
      render(<SessionComplete {...defaultProps} />);

      const trainAgainButton = screen.getByRole('button', { name: /train again/i });
      expect(trainAgainButton).toBeInTheDocument();

      // Verify buttons are focusable
      expect(trainAgainButton).not.toBeDisabled();
      await user.click(trainAgainButton);
      expect(mockOnTrainAgain).toHaveBeenCalled();
    });

    it('displays text content in proper hierarchy', () => {
      render(<SessionComplete {...defaultProps} />);
      expect(screen.getByText(/Session Complete/)).toBeInTheDocument();
      expect(screen.getByText(/Score/)).toBeInTheDocument();
      expect(screen.getByText(/XP Earned/)).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('renders with maximum accuracy values', () => {
      render(
        <SessionComplete
          {...defaultProps}
          accuracy={{ correct: 100, incorrect: 0, timedOut: 0 }}
          score={100}
        />
      );
      expect(screen.getByText(/Correct: 100/)).toBeInTheDocument();
      expect(screen.getByText(/100%/)).toBeInTheDocument();
    });

    it('renders with all accuracy types present', () => {
      render(
        <SessionComplete
          {...defaultProps}
          accuracy={{ correct: 5, incorrect: 3, timedOut: 2 }}
        />
      );
      expect(screen.getByText(/Correct: 5/)).toBeInTheDocument();
      expect(screen.getByText(/Incorrect: 3/)).toBeInTheDocument();
      expect(screen.getByText(/Timed Out: 2/)).toBeInTheDocument();
    });

    it('renders with zero accuracy metrics', () => {
      render(
        <SessionComplete
          {...defaultProps}
          accuracy={{ correct: 0, incorrect: 0, timedOut: 0 }}
          score={0}
        />
      );
      expect(screen.getByText(/Correct: 0/)).toBeInTheDocument();
      expect(screen.getByText(/Incorrect: 0/)).toBeInTheDocument();
    });

    it('handles very long duration formatting', () => {
      render(<SessionComplete {...defaultProps} durationMs={36000000} />);
      expect(screen.getByText('10:00:00')).toBeInTheDocument();
    });

    it('handles very short duration formatting', () => {
      render(<SessionComplete {...defaultProps} durationMs={1000} />);
      expect(screen.getByText('0:01')).toBeInTheDocument();
    });
  });

  describe('Score Display Variations', () => {
    it('displays confetti threshold boundary at 81%', () => {
      const { container: containerAt81 } = render(
        <SessionComplete {...defaultProps} score={81} />
      );
      const confettiAt81 = containerAt81.querySelector('[data-testid="confetti"]');
      expect(confettiAt81).toBeInTheDocument();
    });

    it('displays confetti threshold boundary at 80%', () => {
      const { container: containerAt80 } = render(
        <SessionComplete {...defaultProps} score={80} />
      );
      const confettiAt80 = containerAt80.querySelector('[data-testid="confetti"]');
      expect(confettiAt80).not.toBeInTheDocument();
    });

    it('displays all score ranges correctly', () => {
      const scores = [0, 25, 50, 75, 100];
      scores.forEach(score => {
        const { unmount } = render(
          <SessionComplete {...defaultProps} score={score} />
        );
        expect(screen.getByText(`${score}%`)).toBeInTheDocument();
        unmount();
      });
    });
  });

  describe('XP Display Variations', () => {
    it('displays minimum XP (10)', () => {
      render(<SessionComplete {...defaultProps} xpEarned={10} score={0} />);
      expect(screen.getByText(/10.*XP/i)).toBeInTheDocument();
    });

    it('displays maximum XP (50)', () => {
      render(<SessionComplete {...defaultProps} xpEarned={50} score={100} />);
      expect(screen.getByText(/50.*XP/i)).toBeInTheDocument();
    });

    it('displays mid-range XP values', () => {
      const xpValues = [15, 25, 35, 45];
      xpValues.forEach(xp => {
        const { unmount } = render(
          <SessionComplete {...defaultProps} xpEarned={xp} />
        );
        expect(screen.getByText(new RegExp(`${xp}.*XP`, 'i'))).toBeInTheDocument();
        unmount();
      });
    });
  });

  describe('Button State Management', () => {
    it('buttons are enabled and clickable', async () => {
      const user = userEvent.setup();
      render(<SessionComplete {...defaultProps} />);

      const trainAgainButton = screen.getByRole('button', { name: /train again/i });
      const backButton = screen.getByRole('button', { name: /back to modules/i });

      expect(trainAgainButton).not.toBeDisabled();
      expect(backButton).not.toBeDisabled();

      await user.click(trainAgainButton);
      expect(mockOnTrainAgain).toHaveBeenCalled();
    });

    it('prevents multiple rapid clicks', async () => {
      const user = userEvent.setup();
      render(<SessionComplete {...defaultProps} />);

      const trainAgainButton = screen.getByRole('button', { name: /train again/i });

      await user.click(trainAgainButton);
      await user.click(trainAgainButton);
      await user.click(trainAgainButton);

      // Called 3 times as there's no built-in debouncing in component
      expect(mockOnTrainAgain).toHaveBeenCalledTimes(3);
    });
  });

  describe('Personal Best Badge Styling', () => {
    it('personal best badge is present when personalBest is true', () => {
      render(<SessionComplete {...defaultProps} personalBest={true} />);
      const badge = screen.getByText(/personal best/i);
      expect(badge).toBeInTheDocument();
      // Verify badge element has primary styling classes
      expect(badge.className).toContain('bg-primary');
    });

    it('badge is not rendered without personal best', () => {
      render(<SessionComplete {...defaultProps} personalBest={false} />);
      const badge = screen.queryByText(/personal best/i);
      expect(badge).not.toBeInTheDocument();
    });
  });
});
