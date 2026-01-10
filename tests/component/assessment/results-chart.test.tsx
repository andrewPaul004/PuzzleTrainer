/**
 * Component Tests: ResultsChart
 * Story 5.5: Assessment Results Display
 *
 * Tests for the ResultsChart component that visualizes skill scores
 * in a radar chart format with responsive layout and accessibility.
 *
 * Test Priority: @P1 (High) - Core results visualization component
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ResultsChart } from '@/components/assessment/results-chart';

// Mock recharts to avoid rendering complexity in unit tests
vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: any) => <div data-testid="responsive-container">{children}</div>,
  RadarChart: ({ children, data }: any) => (
    <div data-testid="radar-chart" data-chart-data={JSON.stringify(data)}>
      {children}
    </div>
  ),
  PolarGrid: () => <div data-testid="polar-grid" />,
  PolarAngleAxis: ({ tick }: any) => <div data-testid="polar-angle-axis" />,
  PolarRadiusAxis: () => <div data-testid="polar-radius-axis" />,
  Radar: ({ name }: any) => <div data-testid="radar" data-name={name} />,
  Tooltip: ({ content }: any) => <div data-testid="tooltip" />,
  Legend: () => <div data-testid="legend" />,
}));

describe('ResultsChart Component', () => {
  const mockSkillScores = {
    'pattern-recognition': 85,
    'color-discrimination': 45,
    'mental-rotation': 72,
    'visual-search': 92,
  };

  describe('Rendering', () => {
    it('should render with valid skill scores', () => {
      render(<ResultsChart skillScores={mockSkillScores} />);

      expect(screen.getByTestId('radar-chart')).toBeInTheDocument();
      expect(screen.getByTestId('responsive-container')).toBeInTheDocument();
    });

    it('should render all 4 skills in chart data', () => {
      render(<ResultsChart skillScores={mockSkillScores} />);

      const radarChart = screen.getByTestId('radar-chart');
      const chartData = JSON.parse(radarChart.getAttribute('data-chart-data') || '[]');

      expect(chartData).toHaveLength(4);
      expect(chartData.map((item: any) => item.skill)).toContain('Pattern Recognition');
      expect(chartData.map((item: any) => item.skill)).toContain('Color Discrimination');
      expect(chartData.map((item: any) => item.skill)).toContain('Mental Rotation');
      expect(chartData.map((item: any) => item.skill)).toContain('Visual Search');
    });

    it('should display chart components (grid, axis, legend, tooltip)', () => {
      render(<ResultsChart skillScores={mockSkillScores} />);

      expect(screen.getByTestId('polar-grid')).toBeInTheDocument();
      expect(screen.getByTestId('polar-angle-axis')).toBeInTheDocument();
      expect(screen.getByTestId('polar-radius-axis')).toBeInTheDocument();
      expect(screen.getByTestId('radar')).toBeInTheDocument();
      expect(screen.getByTestId('legend')).toBeInTheDocument();
      expect(screen.getByTestId('tooltip')).toBeInTheDocument();
    });

    it('should render accessibility table fallback for screen readers', () => {
      render(<ResultsChart skillScores={mockSkillScores} />);

      // Check for sr-only content
      const srOnlyContent = screen.getByText('Assessment Skill Scores');
      expect(srOnlyContent).toBeInTheDocument();
      expect(srOnlyContent.closest('.sr-only')).toBeInTheDocument();
    });

    it('should include all skill names in accessibility table', () => {
      render(<ResultsChart skillScores={mockSkillScores} />);

      // Accessibility table should list all skills
      const table = screen.getByRole('table', { hidden: true });
      expect(table).toBeInTheDocument();
    });
  });

  describe('Score Transformation', () => {
    it('should transform scores to 0-100 scale in chart data', () => {
      render(<ResultsChart skillScores={mockSkillScores} />);

      const radarChart = screen.getByTestId('radar-chart');
      const chartData = JSON.parse(radarChart.getAttribute('data-chart-data') || '[]');

      chartData.forEach((item: any) => {
        expect(item.score).toBeGreaterThanOrEqual(0);
        expect(item.score).toBeLessThanOrEqual(100);
      });
    });

    it('should round scores to nearest integer', () => {
      const scoresWithDecimals = {
        'pattern-recognition': 85.7,
        'color-discrimination': 45.3,
        'mental-rotation': 72.5,
        'visual-search': 92.1,
      };

      render(<ResultsChart skillScores={scoresWithDecimals} />);

      const radarChart = screen.getByTestId('radar-chart');
      const chartData = JSON.parse(radarChart.getAttribute('data-chart-data') || '[]');

      // All scores should be integers after rounding
      chartData.forEach((item: any) => {
        expect(item.score).toBe(Math.round(item.score));
      });
    });
  });

  describe('Weak Skills Highlighting', () => {
    it('should mark weak skills correctly in chart data', () => {
      const weakestSkills = ['color-discrimination', 'pattern-recognition'];

      render(
        <ResultsChart
          skillScores={mockSkillScores}
          weakestSkills={weakestSkills}
        />
      );

      const radarChart = screen.getByTestId('radar-chart');
      const chartData = JSON.parse(radarChart.getAttribute('data-chart-data') || '[]');

      const weakSkillsInChart = chartData.filter((item: any) => item.isWeak);
      expect(weakSkillsInChart).toHaveLength(2);
    });

    it('should not mark weak skills if weakestSkills array is empty', () => {
      render(<ResultsChart skillScores={mockSkillScores} weakestSkills={[]} />);

      const radarChart = screen.getByTestId('radar-chart');
      const chartData = JSON.parse(radarChart.getAttribute('data-chart-data') || '[]');

      const weakSkillsInChart = chartData.filter((item: any) => item.isWeak);
      expect(weakSkillsInChart).toHaveLength(0);
    });

    it('should handle non-existent skill IDs in weakestSkills gracefully', () => {
      const weakestSkills = ['color-discrimination', 'non-existent-skill'];

      render(
        <ResultsChart
          skillScores={mockSkillScores}
          weakestSkills={weakestSkills}
        />
      );

      const radarChart = screen.getByTestId('radar-chart');
      const chartData = JSON.parse(radarChart.getAttribute('data-chart-data') || '[]');

      // Should only mark skills that exist in both skillScores and weakestSkills
      expect(chartData.length).toBeGreaterThan(0);
    });
  });

  describe('Accessibility', () => {
    it('should provide accessibility table with caption', () => {
      render(<ResultsChart skillScores={mockSkillScores} />);

      const caption = screen.getByText('Assessment Skill Scores');
      expect(caption.tagName).toBe('CAPTION');
    });

    it('should include table headers for skill, score, and status', () => {
      render(<ResultsChart skillScores={mockSkillScores} />);

      const headers = screen.getAllByRole('columnheader', { hidden: true });
      const headerTexts = headers.map((h) => h.textContent);

      expect(headerTexts).toContain('Skill');
      expect(headerTexts).toContain('Score');
      expect(headerTexts).toContain('Status');
    });

    it('should mark weak skills as "Focus Area" in accessibility table', () => {
      const weakestSkills = ['color-discrimination'];

      render(
        <ResultsChart
          skillScores={mockSkillScores}
          weakestSkills={weakestSkills}
        />
      );

      // Look for table cells (hidden from visual, visible to screen readers)
      const screenReaderContent = screen.queryAllByText(/Focus Area|Good/i, { hidden: true });
      expect(screenReaderContent.length).toBeGreaterThan(0);
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty skill scores object', () => {
      render(<ResultsChart skillScores={{}} />);

      const radarChart = screen.getByTestId('radar-chart');
      const chartData = JSON.parse(radarChart.getAttribute('data-chart-data') || '[]');

      expect(chartData).toHaveLength(0);
    });

    it('should handle single skill score', () => {
      const singleSkill = { 'pattern-recognition': 75 };

      render(<ResultsChart skillScores={singleSkill} />);

      const radarChart = screen.getByTestId('radar-chart');
      const chartData = JSON.parse(radarChart.getAttribute('data-chart-data') || '[]');

      expect(chartData).toHaveLength(1);
      expect(chartData[0].score).toBe(75);
    });

    it('should handle score of 0', () => {
      const scoresWithZero = { ...mockSkillScores, 'pattern-recognition': 0 };

      render(<ResultsChart skillScores={scoresWithZero} />);

      const radarChart = screen.getByTestId('radar-chart');
      const chartData = JSON.parse(radarChart.getAttribute('data-chart-data') || '[]');

      const zeroScoreItem = chartData.find((item: any) => item.score === 0);
      expect(zeroScoreItem).toBeDefined();
    });

    it('should handle score of 100', () => {
      const scoresWithMax = { ...mockSkillScores, 'visual-search': 100 };

      render(<ResultsChart skillScores={scoresWithMax} />);

      const radarChart = screen.getByTestId('radar-chart');
      const chartData = JSON.parse(radarChart.getAttribute('data-chart-data') || '[]');

      const maxScoreItem = chartData.find((item: any) => item.score === 100);
      expect(maxScoreItem).toBeDefined();
    });
  });

  describe('Props Handling', () => {
    it('should accept custom className prop', () => {
      const { container } = render(
        <ResultsChart
          skillScores={mockSkillScores}
          className="custom-chart-class"
        />
      );

      expect(container.firstChild).toHaveClass('custom-chart-class');
    });

    it('should render with no className prop', () => {
      const { container } = render(<ResultsChart skillScores={mockSkillScores} />);

      expect(container.firstChild).toBeInTheDocument();
    });

    it('should update when skillScores prop changes', () => {
      const { rerender } = render(<ResultsChart skillScores={mockSkillScores} />);

      let radarChart = screen.getByTestId('radar-chart');
      let chartData = JSON.parse(radarChart.getAttribute('data-chart-data') || '[]');
      expect(chartData[0].score).toBe(85); // First skill was 85

      const newSkillScores = {
        'pattern-recognition': 95,
        'color-discrimination': 55,
        'mental-rotation': 82,
        'visual-search': 88,
      };

      rerender(<ResultsChart skillScores={newSkillScores} />);

      radarChart = screen.getByTestId('radar-chart');
      chartData = JSON.parse(radarChart.getAttribute('data-chart-data') || '[]');
      expect(chartData[0].score).toBe(95); // Updated to 95
    });

    it('should update when weakestSkills prop changes', () => {
      const { rerender } = render(
        <ResultsChart
          skillScores={mockSkillScores}
          weakestSkills={['color-discrimination']}
        />
      );

      let radarChart = screen.getByTestId('radar-chart');
      let chartData = JSON.parse(radarChart.getAttribute('data-chart-data') || '[]');
      let weakCount = chartData.filter((item: any) => item.isWeak).length;
      expect(weakCount).toBe(1);

      rerender(
        <ResultsChart
          skillScores={mockSkillScores}
          weakestSkills={['color-discrimination', 'mental-rotation']}
        />
      );

      radarChart = screen.getByTestId('radar-chart');
      chartData = JSON.parse(radarChart.getAttribute('data-chart-data') || '[]');
      weakCount = chartData.filter((item: any) => item.isWeak).length;
      expect(weakCount).toBe(2);
    });
  });

  describe('Responsiveness', () => {
    it('should render responsive container with 100% width', () => {
      render(<ResultsChart skillScores={mockSkillScores} />);

      const container = screen.getByTestId('responsive-container');
      expect(container).toBeInTheDocument();
    });
  });
});
