import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SessionComplete } from '@/components/training/session-complete';

/**
 * Component Tests: SessionComplete Component
 * Story 3.4 - Component Tests (RED Phase)
 *
 * These tests WILL FAIL until implementation is complete.
 * This is intentional - we're following TDD red-green-refactor cycle.
 */

describe('SessionComplete Component - Story 3.4', () => {
  const defaultProps = {
    score: 85,
    xpEarned: 44,
    durationMs: 323000, // 5:23
    accuracy: {
      correct: 8,
      incorrect: 2,
      timedOut: 0,
    },
    personalBest: true,
    onTrainAgain: vi.fn(),
    onBackToModules: vi.fn(),
  };

  it('[AC1] @P1 should render total score as percentage', () => {
    // GIVEN: SessionComplete component with 85% score
    render(<SessionComplete {...defaultProps} />);

    // THEN: Score is displayed as percentage
    expect(screen.getByText('85%')).toBeInTheDocument();
    expect(screen.getByText(/score/i)).toBeInTheDocument();
  });

  it('[AC2] @P1 should render XP earned', () => {
    // GIVEN: SessionComplete component with 44 XP
    render(<SessionComplete {...defaultProps} />);

    // THEN: XP is displayed with "+" prefix
    expect(screen.getByText(/\+44\s*XP/i)).toBeInTheDocument();
  });

  it('[AC3] @P1 should render time taken in MM:SS format', () => {
    // GIVEN: SessionComplete component with 5:23 duration
    render(<SessionComplete {...defaultProps} />);

    // THEN: Time is displayed in MM:SS format
    expect(screen.getByText(/5:23/)).toBeInTheDocument();
  });

  it('[AC3] @P1 should render time taken in HH:MM:SS format for long sessions', () => {
    // GIVEN: SessionComplete component with 1:05:23 duration (3923000ms)
    const props = {
      ...defaultProps,
      durationMs: 3923000,
    };
    render(<SessionComplete {...props} />);

    // THEN: Time is displayed in HH:MM:SS format
    expect(screen.getByText(/1:05:23/)).toBeInTheDocument();
  });

  it('[AC4] @P1 should render accuracy breakdown with correct count', () => {
    // GIVEN: SessionComplete component with accuracy data
    render(<SessionComplete {...defaultProps} />);

    // THEN: Correct count is displayed
    expect(screen.getByText(/correct.*8/i)).toBeInTheDocument();
  });

  it('[AC4] @P1 should render accuracy breakdown with incorrect count', () => {
    // GIVEN: SessionComplete component with accuracy data
    render(<SessionComplete {...defaultProps} />);

    // THEN: Incorrect count is displayed
    expect(screen.getByText(/incorrect.*2/i)).toBeInTheDocument();
  });

  it('[AC4] @P1 should render accuracy breakdown with timed out count', () => {
    // GIVEN: SessionComplete component with timed out rounds
    const props = {
      ...defaultProps,
      accuracy: {
        correct: 6,
        incorrect: 2,
        timedOut: 2,
      },
    };
    render(<SessionComplete {...props} />);

    // THEN: Timed out count is displayed
    expect(screen.getByText(/timed out.*2/i)).toBeInTheDocument();
  });

  it('[AC5] @P1 should show personal best badge when personalBest is true', () => {
    // GIVEN: SessionComplete component with personalBest=true
    render(<SessionComplete {...defaultProps} personalBest={true} />);

    // THEN: Personal best badge is visible
    expect(screen.getByText(/personal best/i)).toBeInTheDocument();
  });

  it('[AC5] @P1 should NOT show personal best badge when personalBest is false', () => {
    // GIVEN: SessionComplete component with personalBest=false
    render(<SessionComplete {...defaultProps} personalBest={false} />);

    // THEN: Personal best badge is NOT visible
    expect(screen.queryByText(/personal best/i)).not.toBeInTheDocument();
  });

  it('[AC6] @P1 should render "Train Again" button', () => {
    // GIVEN: SessionComplete component
    render(<SessionComplete {...defaultProps} />);

    // THEN: "Train Again" button is visible
    const button = screen.getByRole('button', { name: /train again/i });
    expect(button).toBeInTheDocument();
    expect(button).toBeEnabled();
  });

  it('[AC6] @P1 should call onTrainAgain when "Train Again" button is clicked', async () => {
    // GIVEN: SessionComplete component with onTrainAgain callback
    const onTrainAgain = vi.fn();
    const user = userEvent.setup();

    render(<SessionComplete {...defaultProps} onTrainAgain={onTrainAgain} />);

    // WHEN: User clicks "Train Again"
    const button = screen.getByRole('button', { name: /train again/i });
    await user.click(button);

    // THEN: onTrainAgain callback is called
    expect(onTrainAgain).toHaveBeenCalledTimes(1);
  });

  it('[AC7] @P1 should render "Back to Modules" button', () => {
    // GIVEN: SessionComplete component
    render(<SessionComplete {...defaultProps} />);

    // THEN: "Back to Modules" button is visible
    const button = screen.getByRole('button', { name: /back to modules/i });
    expect(button).toBeInTheDocument();
    expect(button).toBeEnabled();
  });

  it('[AC7] @P1 should call onBackToModules when "Back to Modules" button is clicked', async () => {
    // GIVEN: SessionComplete component with onBackToModules callback
    const onBackToModules = vi.fn();
    const user = userEvent.setup();

    render(<SessionComplete {...defaultProps} onBackToModules={onBackToModules} />);

    // WHEN: User clicks "Back to Modules"
    const button = screen.getByRole('button', { name: /back to modules/i });
    await user.click(button);

    // THEN: onBackToModules callback is called
    expect(onBackToModules).toHaveBeenCalledTimes(1);
  });

  it('[AC8] @P2 should render confetti animation for scores >80%', () => {
    // GIVEN: SessionComplete component with score >80%
    render(<SessionComplete {...defaultProps} score={85} />);

    // THEN: Confetti animation element is present
    const confetti = screen.getByTestId('confetti-animation');
    expect(confetti).toBeInTheDocument();
  });

  it('[AC8] @P2 should NOT render confetti animation for scores ≤80%', () => {
    // GIVEN: SessionComplete component with score ≤80%
    render(<SessionComplete {...defaultProps} score={75} />);

    // THEN: Confetti animation element is NOT present
    const confetti = screen.queryByTestId('confetti-animation');
    expect(confetti).not.toBeInTheDocument();
  });

  it('[AC8] @P2 should render confetti animation for exactly 81% score', () => {
    // GIVEN: SessionComplete component with score exactly 81%
    render(<SessionComplete {...defaultProps} score={81} />);

    // THEN: Confetti animation element is present (edge case: >80%)
    const confetti = screen.getByTestId('confetti-animation');
    expect(confetti).toBeInTheDocument();
  });

  it('@P1 should render all elements in correct layout', () => {
    // GIVEN: SessionComplete component
    render(<SessionComplete {...defaultProps} />);

    // THEN: All primary elements are present
    expect(screen.getByText('85%')).toBeInTheDocument(); // Score
    expect(screen.getByText(/\+44\s*XP/i)).toBeInTheDocument(); // XP
    expect(screen.getByText(/5:23/)).toBeInTheDocument(); // Time
    expect(screen.getByText(/correct.*8/i)).toBeInTheDocument(); // Accuracy
    expect(screen.getByText(/personal best/i)).toBeInTheDocument(); // Badge
    expect(screen.getByRole('button', { name: /train again/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /back to modules/i })).toBeInTheDocument();
  });
});
