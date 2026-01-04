import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SessionTimer } from '@/components/training/session-timer';

describe('SessionTimer - Difficulty Badge', () => {
  it('[P1] should display difficulty badge when difficulty prop is provided', () => {
    const onComplete = vi.fn();

    render(
      <SessionTimer
        initialSeconds={30}
        onComplete={onComplete}
        difficulty="medium"
      />
    );

    const badge = screen.getByTestId('difficulty-badge');
    expect(badge).toBeInTheDocument();
    expect(badge).toHaveTextContent('medium');
  });

  it('[P1] should not display difficulty badge when difficulty prop is not provided', () => {
    const onComplete = vi.fn();

    render(<SessionTimer initialSeconds={30} onComplete={onComplete} />);

    const badge = screen.queryByTestId('difficulty-badge');
    expect(badge).not.toBeInTheDocument();
  });

  it('[P1] should display Easy difficulty badge with correct aria-label', () => {
    const onComplete = vi.fn();

    render(
      <SessionTimer
        initialSeconds={30}
        onComplete={onComplete}
        difficulty="easy"
      />
    );

    const badge = screen.getByTestId('difficulty-badge');
    expect(badge).toHaveTextContent('easy');
    expect(badge).toHaveAttribute(
      'aria-label',
      'Training difficulty: easy'
    );
  });

  it('[P1] should display Medium difficulty badge with correct aria-label', () => {
    const onComplete = vi.fn();

    render(
      <SessionTimer
        initialSeconds={30}
        onComplete={onComplete}
        difficulty="medium"
      />
    );

    const badge = screen.getByTestId('difficulty-badge');
    expect(badge).toHaveTextContent('medium');
    expect(badge).toHaveAttribute(
      'aria-label',
      'Training difficulty: medium'
    );
  });

  it('[P1] should display Hard difficulty badge with correct aria-label', () => {
    const onComplete = vi.fn();

    render(
      <SessionTimer
        initialSeconds={30}
        onComplete={onComplete}
        difficulty="hard"
      />
    );

    const badge = screen.getByTestId('difficulty-badge');
    expect(badge).toHaveTextContent('hard');
    expect(badge).toHaveAttribute(
      'aria-label',
      'Training difficulty: hard'
    );
  });

  it('[P1] should render timer and badge in flex container', () => {
    const onComplete = vi.fn();

    const { container } = render(
      <SessionTimer
        initialSeconds={30}
        onComplete={onComplete}
        difficulty="medium"
      />
    );

    const timerContainer = container.querySelector(
      '[data-testid="session-timer-container"]'
    );
    expect(timerContainer).toBeInTheDocument();
    expect(timerContainer).toHaveClass('flex', 'items-center', 'gap-3');
  });
});
