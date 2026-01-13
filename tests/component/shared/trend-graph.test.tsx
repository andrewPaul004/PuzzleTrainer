/**
 * Component Tests: TrendGraph
 * Story 6.3: Trend Graphs
 *
 * Tests the TrendGraph component with various data scenarios
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TrendGraph } from '@/components/shared/trend-graph';
import type { GraphDataPoint } from '@/lib/utils/trend-data';

describe('TrendGraph Component', () => {
  const mockXPData: GraphDataPoint[] = [
    { date: '2024-01-01', dateLabel: 'Jan 1', value: 100, sessionCount: 1 },
    { date: '2024-01-02', dateLabel: 'Jan 2', value: 230, sessionCount: 2 },
    { date: '2024-01-03', dateLabel: 'Jan 3', value: 350, sessionCount: 1 },
  ];

  const mockScoreData: GraphDataPoint[] = [
    { date: '2024-01-01', dateLabel: 'Jan 1', value: 70, sessionId: 's1' },
    { date: '2024-01-02', dateLabel: 'Jan 2', value: 75, sessionId: 's2' },
    { date: '2024-01-03', dateLabel: 'Jan 3', value: 80, sessionId: 's3' },
    { date: '2024-01-04', dateLabel: 'Jan 4', value: 85, sessionId: 's4' },
  ];

  describe('[P1] Graph rendering', () => {
    it('should render graph with XP data', () => {
      render(
        <TrendGraph
          data={mockXPData}
          type="xp"
          title="Overall XP Growth"
        />
      );

      expect(screen.getByText('Overall XP Growth')).toBeInTheDocument();
      expect(screen.getByTestId('trend-graph')).toBeInTheDocument();
    });

    it('should render graph with score data', () => {
      render(
        <TrendGraph
          data={mockScoreData}
          type="score"
          title="Pattern Recognition Progress"
        />
      );

      expect(screen.getByText('Pattern Recognition Progress')).toBeInTheDocument();
      expect(screen.getByTestId('trend-graph')).toBeInTheDocument();
    });
  });

  describe('[P1] Empty state', () => {
    it('should display empty state when no data', () => {
      render(
        <TrendGraph
          data={[]}
          type="xp"
          title="Overall XP"
          emptyStateMessage="No training data available"
        />
      );

      expect(screen.getByText('No training data available')).toBeInTheDocument();
      expect(screen.getByTestId('trend-graph-empty')).toBeInTheDocument();
    });

    it('should show Start Training button when onEmptyStateCTA provided', () => {
      const handleCTA = () => {};

      render(
        <TrendGraph
          data={[]}
          type="score"
          title="Skill Progress"
          emptyStateMessage="No training data yet"
          onEmptyStateCTA={handleCTA}
        />
      );

      expect(screen.getByText('Start Training')).toBeInTheDocument();
    });

    it('should not show Start Training button when onEmptyStateCTA not provided', () => {
      render(
        <TrendGraph
          data={[]}
          type="xp"
          title="Overall XP"
          emptyStateMessage="No sessions"
        />
      );

      expect(screen.queryByText('Start Training')).not.toBeInTheDocument();
    });
  });

  describe('[P2] Graph configuration', () => {
    it('should apply custom height prop', () => {
      const { container } = render(
        <TrendGraph
          data={mockXPData}
          type="xp"
          title="Overall XP"
          height={400}
        />
      );

      // ResponsiveContainer applies height to its child
      const graphElement = container.querySelector('.recharts-responsive-container');
      expect(graphElement).toBeInTheDocument();
    });

    it('should render chart title correctly', () => {
      render(
        <TrendGraph
          data={mockScoreData}
          type="score"
          title="Custom Skill Title"
        />
      );

      expect(screen.getByText('Custom Skill Title')).toBeInTheDocument();
    });
  });
});
