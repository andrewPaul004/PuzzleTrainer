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
});
