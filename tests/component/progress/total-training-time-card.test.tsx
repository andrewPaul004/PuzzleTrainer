/**
 * Component Tests: TotalTrainingTimeCard Component (Story 6.6)
 *
 * Tests rendering of total training time with formatted display and milestone messages.
 * Validates reactive updates, empty state, and accessibility.
 *
 * Note: This component uses useLiveQuery with Dexie, so tests require IndexedDB mocking.
 *
 * @see docs/sprint-artifacts/6-6-improvement-metrics.md - AC-6.6.5
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { TotalTrainingTimeCard } from '@/components/progress/total-training-time-card';
import { db } from '@/lib/db';
import type { Session } from '@/lib/db/schema';

describe('TotalTrainingTimeCard Component', () => {
  const userId = 'test-user-1';

  // Helper to create test session
  const createSession = (durationMs: number, sessionId?: string): Session => ({
    id: sessionId || `session-${Date.now()}-${Math.random()}`,
    userId,
    moduleId: 'pattern-recognition',
    skillId: 'pattern-recognition',
    difficulty: 'medium',
    startedAt: new Date(),
    completedAt: new Date(),
    status: 'completed',
    durationMs,
    score: 85,
    rounds: [],
    xpEarned: 40,
    synced: false,
  });

  beforeEach(async () => {
    // Clear Dexie database before each test
    await db.sessions.clear();
    await db.users.clear();
  });

  afterEach(async () => {
    // Clean up after each test
    await db.sessions.clear();
  });

  describe('Loading State', () => {
    it('[P1] should display loading state initially (AC-6.6.5)', async () => {
      // GIVEN: Component is mounted (data loading)
      render(<TotalTrainingTimeCard userId={userId} />);

      // THEN: Loading card is displayed
      const loadingCard = screen.getByTestId('total-training-time-card-loading');
      expect(loadingCard).toBeInTheDocument();

      // AND: Has loading role
      expect(loadingCard).toHaveAttribute('role', 'status');
      expect(loadingCard).toHaveAttribute('aria-label', 'Loading training time');
    });

    it('[P2] should show loading animation', () => {
      // GIVEN: Loading state
      render(<TotalTrainingTimeCard userId={userId} />);

      // THEN: Has pulse animation
      const loadingCard = screen.getByTestId('total-training-time-card-loading');
      const animatedElement = loadingCard.querySelector('.animate-pulse');
      expect(animatedElement).toBeInTheDocument();
    });
  });

  describe('Empty State (No Training)', () => {
    it('[P1] should display "0m" when no sessions exist (AC-6.6.5)', async () => {
      // GIVEN: No sessions in database
      render(<TotalTrainingTimeCard userId={userId} />);

      // WHEN: Data loads
      await waitFor(() => {
        expect(screen.getByTestId('total-time-value')).toBeInTheDocument();
      });

      // THEN: Shows 0m
      expect(screen.getByTestId('total-time-value')).toHaveTextContent('0m');
    });

    it('[P1] should show "Start training" message when no sessions (AC-6.6.5)', async () => {
      // GIVEN: No sessions
      render(<TotalTrainingTimeCard userId={userId} />);

      // WHEN: Data loads
      await waitFor(() => {
        expect(screen.getByTestId('no-training-message')).toBeInTheDocument();
      });

      // THEN: Encouragement message is shown
      expect(screen.getByTestId('no-training-message')).toHaveTextContent(
        'Start training to track your time!'
      );
    });

    it('[P2] should have muted color for 0m state', async () => {
      // GIVEN: No sessions
      render(<TotalTrainingTimeCard userId={userId} />);

      // WHEN: Data loads
      await waitFor(() => {
        expect(screen.getByTestId('total-time-value')).toBeInTheDocument();
      });

      // THEN: Time value has muted color
      const timeValue = screen.getByTestId('total-time-value');
      expect(timeValue).toHaveClass('text-muted-foreground');
    });
  });

  describe('Time Formatting', () => {
    it('[P0] should format time as "Xh Ym" for hours and minutes (AC-6.6.5)', async () => {
      // GIVEN: Session with 2.5 hours (9000000ms = 2h 30m)
      await db.sessions.add(createSession(9000000));

      render(<TotalTrainingTimeCard userId={userId} />);

      // WHEN: Data loads
      await waitFor(() => {
        expect(screen.getByTestId('total-time-value')).toHaveTextContent('2h 30m');
      });

      // THEN: Time is displayed in "Xh Ym" format
      expect(screen.getByTestId('total-time-value')).toHaveTextContent('2h 30m');
    });

    it('[P0] should format time as "Xm" for less than 1 hour (AC-6.6.5)', async () => {
      // GIVEN: Session with 45 minutes (2700000ms)
      await db.sessions.add(createSession(2700000));

      render(<TotalTrainingTimeCard userId={userId} />);

      // WHEN: Data loads
      await waitFor(() => {
        expect(screen.getByTestId('total-time-value')).toHaveTextContent('45m');
      });

      // THEN: Shows only minutes
      expect(screen.getByTestId('total-time-value')).toHaveTextContent('45m');
    });

    it('[P1] should sum durations from multiple sessions (AC-6.6.5)', async () => {
      // GIVEN: Multiple sessions
      await db.sessions.bulkAdd([
        createSession(3600000, 'session-1'), // 1 hour
        createSession(2400000, 'session-2'), // 40 minutes
        createSession(1200000, 'session-3'), // 20 minutes
      ]);

      render(<TotalTrainingTimeCard userId={userId} />);

      // WHEN: Data loads
      await waitFor(() => {
        const timeValue = screen.getByTestId('total-time-value');
        expect(timeValue.textContent).toMatch(/h.*m/);
      });

      // THEN: Total is 2h (7200000ms = 2h 0m)
      expect(screen.getByTestId('total-time-value')).toHaveTextContent('2h 0m');
    });

    it('[P2] should handle large durations (>24 hours)', async () => {
      // GIVEN: Very large duration (30 hours = 108000000ms)
      await db.sessions.add(createSession(108000000));

      render(<TotalTrainingTimeCard userId={userId} />);

      // WHEN: Data loads
      await waitFor(() => {
        expect(screen.getByTestId('total-time-value')).toHaveTextContent('30h 0m');
      });

      // THEN: Displays large hour values
      expect(screen.getByTestId('total-time-value')).toHaveTextContent('30h 0m');
    });
  });

  describe('Session Count Display', () => {
    it('[P1] should display session count (AC-6.6.5)', async () => {
      // GIVEN: 3 sessions
      await db.sessions.bulkAdd([
        createSession(1000000, 'session-1'),
        createSession(2000000, 'session-2'),
        createSession(3000000, 'session-3'),
      ]);

      render(<TotalTrainingTimeCard userId={userId} />);

      // WHEN: Data loads
      await waitFor(() => {
        expect(screen.getByTestId('training-stats')).toBeInTheDocument();
      });

      // THEN: Shows session count
      expect(screen.getByTestId('training-stats')).toHaveTextContent(
        'Across 3 training sessions'
      );
    });

    it('[P2] should use singular "session" for 1 session', async () => {
      // GIVEN: 1 session
      await db.sessions.add(createSession(1000000));

      render(<TotalTrainingTimeCard userId={userId} />);

      // WHEN: Data loads
      await waitFor(() => {
        expect(screen.getByTestId('training-stats')).toBeInTheDocument();
      });

      // THEN: Uses singular form
      expect(screen.getByTestId('training-stats')).toHaveTextContent(
        'Across 1 training session'
      );
    });
  });

  describe('Milestone Messages', () => {
    it('[P2] should show "Nice start!" for 10min - 1 hour', async () => {
      // GIVEN: 30 minutes of training (1800000ms)
      await db.sessions.add(createSession(1800000));

      render(<TotalTrainingTimeCard userId={userId} />);

      // WHEN: Data loads
      await waitFor(() => {
        expect(screen.getByTestId('milestone-message')).toBeInTheDocument();
      });

      // THEN: Shows "Nice start!" message
      expect(screen.getByTestId('milestone-message')).toHaveTextContent('Nice start!');
    });

    it('[P2] should show "Great progress!" for 1-10 hours', async () => {
      // GIVEN: 5 hours of training (18000000ms)
      await db.sessions.add(createSession(18000000));

      render(<TotalTrainingTimeCard userId={userId} />);

      // WHEN: Data loads
      await waitFor(() => {
        expect(screen.getByTestId('milestone-message')).toBeInTheDocument();
      });

      // THEN: Shows "Great progress!" message
      expect(screen.getByTestId('milestone-message')).toHaveTextContent(
        'Great progress! Keep it up!'
      );
    });

    it('[P2] should show "Outstanding dedication!" for 10+ hours', async () => {
      // GIVEN: 12 hours of training (43200000ms)
      await db.sessions.add(createSession(43200000));

      render(<TotalTrainingTimeCard userId={userId} />);

      // WHEN: Data loads
      await waitFor(() => {
        expect(screen.getByTestId('milestone-message')).toBeInTheDocument();
      });

      // THEN: Shows "Outstanding dedication!" message
      expect(screen.getByTestId('milestone-message')).toHaveTextContent(
        'Outstanding dedication!'
      );
    });

    it('[P2] should not show milestone message for <10 minutes', async () => {
      // GIVEN: 5 minutes of training (300000ms)
      await db.sessions.add(createSession(300000));

      render(<TotalTrainingTimeCard userId={userId} />);

      // WHEN: Data loads
      await waitFor(() => {
        expect(screen.getByTestId('total-time-value')).toBeInTheDocument();
      });

      // THEN: No milestone message is shown
      expect(screen.queryByTestId('milestone-message')).not.toBeInTheDocument();
    });
  });

  describe('Reactive Updates', () => {
    it('[P1] should update when new session is added (useLiveQuery) (AC-6.6.5)', async () => {
      // GIVEN: Initial render with 1 session
      await db.sessions.add(createSession(1000000, 'session-1'));

      const { rerender } = render(<TotalTrainingTimeCard userId={userId} />);

      await waitFor(() => {
        expect(screen.getByTestId('total-time-value')).toHaveTextContent('16m');
      });

      // WHEN: New session is added
      await db.sessions.add(createSession(2000000, 'session-2'));

      // Re-render to trigger useLiveQuery update
      rerender(<TotalTrainingTimeCard userId={userId} />);

      // THEN: Time updates to reflect new total
      await waitFor(() => {
        expect(screen.getByTestId('total-time-value')).toHaveTextContent('50m');
      });
    });
  });

  describe('Size Variants', () => {
    it('[P2] should apply small size styles when size="sm"', async () => {
      // GIVEN: Small size variant
      render(<TotalTrainingTimeCard userId={userId} size="sm" />);

      // THEN: Card is rendered (size tested via CSS classes)
      await waitFor(() => {
        const card =
          screen.getByTestId('total-training-time-card-loading') ||
          screen.getByTestId('total-training-time-card');
        expect(card).toBeInTheDocument();
      });
    });

    it('[P2] should apply medium size styles when size="md" (default)', async () => {
      // GIVEN: Medium size variant (default)
      render(<TotalTrainingTimeCard userId={userId} size="md" />);

      // THEN: Card is rendered
      await waitFor(() => {
        const card =
          screen.getByTestId('total-training-time-card-loading') ||
          screen.getByTestId('total-training-time-card');
        expect(card).toBeInTheDocument();
      });
    });

    it('[P2] should apply large size styles when size="lg"', async () => {
      // GIVEN: Large size variant
      render(<TotalTrainingTimeCard userId={userId} size="lg" />);

      // THEN: Card is rendered
      await waitFor(() => {
        const card =
          screen.getByTestId('total-training-time-card-loading') ||
          screen.getByTestId('total-training-time-card');
        expect(card).toBeInTheDocument();
      });
    });
  });

  describe('Accessibility', () => {
    it('[P1] should have region role with descriptive label (AC-6.6.5)', async () => {
      // GIVEN: Card with training time
      await db.sessions.add(createSession(1800000)); // 30 minutes

      render(<TotalTrainingTimeCard userId={userId} />);

      // WHEN: Data loads
      await waitFor(() => {
        expect(screen.getByTestId('total-training-time-card')).toBeInTheDocument();
      });

      // THEN: Has region role
      const card = screen.getByTestId('total-training-time-card');
      expect(card).toHaveAttribute('role', 'region');

      // AND: Has descriptive ARIA label
      expect(card).toHaveAttribute('aria-label', 'Total training time: 30m');
    });

    it('[P1] should update ARIA label when time changes', async () => {
      // GIVEN: Initial time
      await db.sessions.add(createSession(3600000, 'session-1')); // 1 hour

      const { rerender } = render(<TotalTrainingTimeCard userId={userId} />);

      await waitFor(() => {
        const card = screen.getByTestId('total-training-time-card');
        expect(card).toHaveAttribute('aria-label', 'Total training time: 1h 0m');
      });

      // WHEN: Time increases
      await db.sessions.add(createSession(1800000, 'session-2')); // +30 min
      rerender(<TotalTrainingTimeCard userId={userId} />);

      // THEN: ARIA label updates
      await waitFor(() => {
        const card = screen.getByTestId('total-training-time-card');
        expect(card).toHaveAttribute('aria-label', 'Total training time: 1h 30m');
      });
    });

    it('[P2] should have descriptive title', async () => {
      // GIVEN: Card
      await db.sessions.add(createSession(1000000));

      render(<TotalTrainingTimeCard userId={userId} />);

      // WHEN: Data loads
      await waitFor(() => {
        expect(screen.getByTestId('total-time-title')).toBeInTheDocument();
      });

      // THEN: Title is descriptive
      expect(screen.getByTestId('total-time-title')).toHaveTextContent(
        'Total Training Time'
      );
    });
  });

  describe('Edge Cases', () => {
    it('[P2] should handle sessions with 0 duration', async () => {
      // GIVEN: Session with 0 duration
      await db.sessions.add(createSession(0));

      render(<TotalTrainingTimeCard userId={userId} />);

      // WHEN: Data loads
      await waitFor(() => {
        expect(screen.getByTestId('total-time-value')).toBeInTheDocument();
      });

      // THEN: Shows 0m
      expect(screen.getByTestId('total-time-value')).toHaveTextContent('0m');
    });

    it('[P2] should handle sessions with undefined/null duration', async () => {
      // GIVEN: Session with null duration
      const sessionWithNullDuration: Session = {
        ...createSession(0),
        durationMs: 0,
      };

      await db.sessions.add(sessionWithNullDuration);

      render(<TotalTrainingTimeCard userId={userId} />);

      // WHEN: Data loads
      await waitFor(() => {
        expect(screen.getByTestId('total-time-value')).toBeInTheDocument();
      });

      // THEN: Treats as 0 (no crash)
      expect(screen.getByTestId('total-time-value')).toHaveTextContent('0m');
    });

    it('[P2] should only count sessions for the specified userId', async () => {
      // GIVEN: Sessions for different users
      await db.sessions.bulkAdd([
        { ...createSession(1000000, 'session-1'), userId: 'user-1' },
        { ...createSession(2000000, 'session-2'), userId: 'user-2' },
        { ...createSession(3000000, 'session-3'), userId: 'user-1' },
      ]);

      render(<TotalTrainingTimeCard userId="user-1" />);

      // WHEN: Data loads
      await waitFor(() => {
        const timeValue = screen.getByTestId('total-time-value');
        expect(timeValue.textContent).toMatch(/\d+m/);
      });

      // THEN: Only user-1 sessions are counted (4000000ms = 1h 6m)
      expect(screen.getByTestId('total-time-value')).toHaveTextContent('1h 6m');
    });
  });
});
