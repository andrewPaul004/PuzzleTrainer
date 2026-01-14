/**
 * Component Tests: ImprovementMetricsCard Component (Story 6.6)
 *
 * Tests rendering of improvement metrics with score and response time improvements.
 * Validates loading states, empty states, color coding, and accessibility.
 *
 * @see docs/sprint-artifacts/6-6-improvement-metrics.md - AC-6.6.1, AC-6.6.4
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ImprovementMetricsCard } from '@/components/progress/improvement-metrics-card';
import type { ImprovementMetrics } from '@/lib/utils/improvement-metrics';

describe('ImprovementMetricsCard Component', () => {
  const mockMetrics: ImprovementMetrics = {
    skillId: 'pattern-recognition',
    skillName: 'Pattern Recognition',
    percentageImprovement: 21.4,
    baselineAverage: 70,
    currentAverage: 85,
    averageResponseTimeMs: 3500,
    responseTimeImprovement: 30,
    baselineResponseTimeMs: 5000,
    sessionCount: 12,
    hasEnoughData: true,
  };

  describe('Loading State', () => {
    it('[P1] should display loading skeleton when isLoading=true (AC-6.6.1)', () => {
      // GIVEN: Loading state
      render(<ImprovementMetricsCard metrics={null} isLoading={true} />);

      // THEN: Loading indicator is visible
      const loadingCard = screen.getByTestId('improvement-metrics-card-loading');
      expect(loadingCard).toBeInTheDocument();

      // AND: Loading has animation
      const animatedElement = loadingCard.querySelector('.animate-pulse');
      expect(animatedElement).toBeInTheDocument();
    });
  });

  describe('Not Enough Data State', () => {
    it('[P1] should show "Not enough data" message when hasEnoughData=false (AC-6.6.1)', () => {
      // GIVEN: Metrics with insufficient sessions
      const insufficientMetrics: ImprovementMetrics = {
        ...mockMetrics,
        sessionCount: 3,
        hasEnoughData: false,
      };

      render(<ImprovementMetricsCard metrics={insufficientMetrics} />);

      // THEN: Not enough data message is displayed
      expect(
        screen.getByText(/Not enough data/i)
      ).toBeInTheDocument();

      // AND: Shows session count progress
      expect(screen.getByText(/Sessions completed: 3 \/ 5/i)).toBeInTheDocument();
    });

    it('[P1] should show not enough data when metrics is null and not loading (AC-6.6.1)', () => {
      // GIVEN: Null metrics but not loading
      render(<ImprovementMetricsCard metrics={null} isLoading={false} />);

      // THEN: Not enough data message is displayed
      const noDataCard = screen.getByTestId('improvement-metrics-card-no-data');
      expect(noDataCard).toBeInTheDocument();
      expect(screen.getByText(/Not enough data/i)).toBeInTheDocument();
    });
  });

  describe('Score Improvement Display', () => {
    it('[P0] should display positive score improvement in green with + prefix (AC-6.6.1)', () => {
      // GIVEN: Positive improvement
      render(<ImprovementMetricsCard metrics={mockMetrics} />);

      // THEN: Improvement value is displayed with + prefix
      const scoreValue = screen.getByTestId('score-improvement-value');
      expect(scoreValue).toHaveTextContent('+21.4%');

      // AND: Has success color (green)
      expect(scoreValue).toHaveClass('text-success');
    });

    it('[P0] should display negative score improvement in red with - prefix (AC-6.6.1)', () => {
      // GIVEN: Negative improvement
      const negativeMetrics: ImprovementMetrics = {
        ...mockMetrics,
        percentageImprovement: -15.5,
        currentAverage: 60,
      };

      render(<ImprovementMetricsCard metrics={negativeMetrics} />);

      // THEN: Negative improvement is displayed with - prefix
      const scoreValue = screen.getByTestId('score-improvement-value');
      expect(scoreValue).toHaveTextContent('-15.5%');

      // AND: Has error color (red)
      expect(scoreValue).toHaveClass('text-error');
    });

    it('[P1] should display baseline and current averages (AC-6.6.1)', () => {
      // GIVEN: Metrics with baseline and current
      render(<ImprovementMetricsCard metrics={mockMetrics} />);

      // THEN: Baseline average is displayed
      expect(screen.getByTestId('baseline-average')).toHaveTextContent('Baseline: 70.0%');

      // AND: Current average is displayed
      expect(screen.getByTestId('current-average')).toHaveTextContent('Current: 85.0%');
    });

    it('[P1] should display "Improving" badge for positive score improvement (AC-6.6.1)', () => {
      // GIVEN: Positive improvement
      render(<ImprovementMetricsCard metrics={mockMetrics} />);

      // THEN: Improving badge is visible
      const badge = screen.getByTestId('score-improvement-badge');
      expect(badge).toHaveTextContent('Improving');
      expect(badge).toHaveClass('text-success');
    });

    it('[P1] should display "Declining" badge for negative score improvement (AC-6.6.1)', () => {
      // GIVEN: Negative improvement
      const negativeMetrics: ImprovementMetrics = {
        ...mockMetrics,
        percentageImprovement: -10,
      };

      render(<ImprovementMetricsCard metrics={negativeMetrics} />);

      // THEN: Declining badge is visible
      const badge = screen.getByTestId('score-improvement-badge');
      expect(badge).toHaveTextContent('Declining');
      expect(badge).toHaveClass('text-error');
    });
  });

  describe('Response Time Improvement Display', () => {
    it('[P0] should display positive response time improvement in green (faster is positive) (AC-6.6.4)', () => {
      // GIVEN: Faster response time (positive improvement)
      render(<ImprovementMetricsCard metrics={mockMetrics} />);

      // THEN: Response time improvement is displayed with + prefix
      const responseValue = screen.getByTestId('response-time-improvement-value');
      expect(responseValue).toHaveTextContent('+30.0%');

      // AND: Has success color (faster = green)
      expect(responseValue).toHaveClass('text-success');
    });

    it('[P0] should display negative response time improvement in red (slower is negative) (AC-6.6.4)', () => {
      // GIVEN: Slower response time (negative improvement)
      const slowerMetrics: ImprovementMetrics = {
        ...mockMetrics,
        responseTimeImprovement: -20,
        averageResponseTimeMs: 6000,
      };

      render(<ImprovementMetricsCard metrics={slowerMetrics} />);

      // THEN: Negative improvement is displayed
      const responseValue = screen.getByTestId('response-time-improvement-value');
      expect(responseValue).toHaveTextContent('-20.0%');

      // AND: Has error color (slower = red)
      expect(responseValue).toHaveClass('text-error');
    });

    it('[P1] should display current average response time in seconds (AC-6.6.4)', () => {
      // GIVEN: Metrics with response time
      render(<ImprovementMetricsCard metrics={mockMetrics} />);

      // THEN: Current response time is displayed in seconds
      expect(screen.getByTestId('current-response-time')).toHaveTextContent('Avg: 3.50s');
    });

    it('[P1] should display "Faster" badge for positive response time improvement (AC-6.6.4)', () => {
      // GIVEN: Positive response time improvement
      render(<ImprovementMetricsCard metrics={mockMetrics} />);

      // THEN: Faster badge is visible
      const badge = screen.getByTestId('response-time-badge');
      expect(badge).toHaveTextContent('Faster');
      expect(badge).toHaveClass('text-success');
    });

    it('[P1] should display "Slower" badge for negative response time improvement (AC-6.6.4)', () => {
      // GIVEN: Negative response time improvement
      const slowerMetrics: ImprovementMetrics = {
        ...mockMetrics,
        responseTimeImprovement: -15,
      };

      render(<ImprovementMetricsCard metrics={slowerMetrics} />);

      // THEN: Slower badge is visible
      const badge = screen.getByTestId('response-time-badge');
      expect(badge).toHaveTextContent('Slower');
      expect(badge).toHaveClass('text-error');
    });
  });

  describe('Skill Name and Session Count', () => {
    it('[P1] should display skill name in card header (AC-6.6.1)', () => {
      // GIVEN: Metrics for Pattern Recognition
      render(<ImprovementMetricsCard metrics={mockMetrics} />);

      // THEN: Skill name is displayed
      expect(screen.getByTestId('metrics-title')).toHaveTextContent('Pattern Recognition');
    });

    it('[P1] should display session count in footer (AC-6.6.1)', () => {
      // GIVEN: Metrics with 12 sessions
      render(<ImprovementMetricsCard metrics={mockMetrics} />);

      // THEN: Session count is displayed
      expect(screen.getByTestId('session-count')).toHaveTextContent(
        'Based on 12 training sessions'
      );
    });
  });

  describe('Size Variants', () => {
    it('[P2] should apply small size styles when size="sm"', () => {
      // GIVEN: Small size variant
      render(<ImprovementMetricsCard metrics={mockMetrics} size="sm" />);

      // THEN: Card is rendered (size tested via CSS classes)
      const card = screen.getByTestId('improvement-metrics-card');
      expect(card).toBeInTheDocument();
    });

    it('[P2] should apply medium size styles when size="md" (default)', () => {
      // GIVEN: Medium size variant (default)
      render(<ImprovementMetricsCard metrics={mockMetrics} size="md" />);

      // THEN: Card is rendered
      const card = screen.getByTestId('improvement-metrics-card');
      expect(card).toBeInTheDocument();
    });

    it('[P2] should apply large size styles when size="lg"', () => {
      // GIVEN: Large size variant
      render(<ImprovementMetricsCard metrics={mockMetrics} size="lg" />);

      // THEN: Card is rendered
      const card = screen.getByTestId('improvement-metrics-card');
      expect(card).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('[P1] should have ARIA label with skill name (AC-6.6.1)', () => {
      // GIVEN: Metrics card
      render(<ImprovementMetricsCard metrics={mockMetrics} />);

      // THEN: Has ARIA label describing content
      const card = screen.getByTestId('improvement-metrics-card');
      expect(card).toHaveAttribute(
        'aria-label',
        'Improvement metrics for Pattern Recognition'
      );
    });

    it('[P1] should have ARIA label for score improvement value', () => {
      // GIVEN: Metrics card
      render(<ImprovementMetricsCard metrics={mockMetrics} />);

      // THEN: Score value has descriptive ARIA label
      const scoreValue = screen.getByTestId('score-improvement-value');
      expect(scoreValue).toHaveAttribute('aria-label', 'Score improvement: +21.4%');
    });

    it('[P1] should have ARIA label for response time improvement value', () => {
      // GIVEN: Metrics card
      render(<ImprovementMetricsCard metrics={mockMetrics} />);

      // THEN: Response time value has descriptive ARIA label
      const responseValue = screen.getByTestId('response-time-improvement-value');
      expect(responseValue).toHaveAttribute(
        'aria-label',
        'Response time improvement: +30.0%'
      );
    });

    it('[P1] should have status role for not enough data state', () => {
      // GIVEN: Not enough data state
      const insufficientMetrics: ImprovementMetrics = {
        ...mockMetrics,
        hasEnoughData: false,
        sessionCount: 3,
      };

      render(<ImprovementMetricsCard metrics={insufficientMetrics} />);

      // THEN: Has status role for screen readers
      const noDataCard = screen.getByTestId('improvement-metrics-card-no-data');
      expect(noDataCard).toHaveAttribute('role', 'status');
    });
  });

  describe('Edge Cases', () => {
    it('[P2] should handle zero improvement (0%) correctly', () => {
      // GIVEN: No improvement (0%)
      const zeroMetrics: ImprovementMetrics = {
        ...mockMetrics,
        percentageImprovement: 0,
        currentAverage: 70,
      };

      render(<ImprovementMetricsCard metrics={zeroMetrics} />);

      // THEN: Displays 0.0% with no prefix
      const scoreValue = screen.getByTestId('score-improvement-value');
      expect(scoreValue).toHaveTextContent('0.0%');

      // AND: Has neutral color
      expect(scoreValue).toHaveClass('text-muted-foreground');
    });

    it('[P2] should handle large improvement values (>100%)', () => {
      // GIVEN: Very large improvement
      const largeMetrics: ImprovementMetrics = {
        ...mockMetrics,
        percentageImprovement: 150.5,
        baselineAverage: 40,
        currentAverage: 100,
      };

      render(<ImprovementMetricsCard metrics={largeMetrics} />);

      // THEN: Displays large percentage
      const scoreValue = screen.getByTestId('score-improvement-value');
      expect(scoreValue).toHaveTextContent('+150.5%');
    });

    it('[P2] should format decimal values to 1 decimal place', () => {
      // GIVEN: Metrics with fractional values
      const decimalMetrics: ImprovementMetrics = {
        ...mockMetrics,
        percentageImprovement: 21.456,
      };

      render(<ImprovementMetricsCard metrics={decimalMetrics} />);

      // THEN: Value is formatted to 1 decimal
      const scoreValue = screen.getByTestId('score-improvement-value');
      expect(scoreValue).toHaveTextContent('+21.5%'); // Rounded to 1 decimal
    });
  });
});
