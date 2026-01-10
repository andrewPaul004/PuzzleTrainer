/**
 * Component Tests: FocusAreas
 * Story 5.5: Assessment Results Display
 *
 * Tests for the FocusAreas component that displays weakest skills
 * with visual indicators, progress bars, and descriptions.
 *
 * Test Priority: @P1 (High) - Core results display component
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { FocusAreas } from '@/components/assessment/focus-areas';

// Mock shadcn UI components
vi.mock('@/components/ui/card', () => ({
  Card: ({ children, ...props }: any) => (
    <div data-testid="card" {...props}>
      {children}
    </div>
  ),
}));

vi.mock('@/components/ui/progress', () => ({
  Progress: ({ value, ...props }: any) => (
    <div data-testid="progress-bar" data-value={value} {...props} />
  ),
}));

vi.mock('lucide-react', () => ({
  AlertCircle: ({ ...props }: any) => <span data-testid="alert-icon" {...props} />,
}));

describe('FocusAreas Component', () => {
  const mockSkillScores = {
    'pattern-recognition': 85,
    'color-discrimination': 35,
    'mental-rotation': 60,
    'visual-search': 40,
  };

  const mockWeakestSkills = ['color-discrimination', 'visual-search', 'mental-rotation'];

  describe('Rendering with Focus Areas', () => {
    it('should render "Your Focus Areas" header when weak skills exist', () => {
      render(
        <FocusAreas
          weakestSkills={mockWeakestSkills}
          skillScores={mockSkillScores}
        />
      );

      expect(screen.getByRole('heading', { name: /your focus areas/i })).toBeInTheDocument();
    });

    it('should render info text about why focus areas matter', () => {
      render(
        <FocusAreas
          weakestSkills={mockWeakestSkills}
          skillScores={mockSkillScores}
        />
      );

      expect(screen.getByText(/these skills scored lower/i)).toBeInTheDocument();
      expect(screen.getByText(/why focus on these/i)).toBeInTheDocument();
    });

    it('should render cards for each weak skill', () => {
      render(
        <FocusAreas
          weakestSkills={mockWeakestSkills}
          skillScores={mockSkillScores}
        />
      );

      const cards = screen.getAllByTestId('card');
      // Should have 3 cards for weak skills + 1 for "why this matters" section
      expect(cards.length).toBeGreaterThanOrEqual(3);
    });

    it('should display skill names in cards', () => {
      render(
        <FocusAreas
          weakestSkills={mockWeakestSkills}
          skillScores={mockSkillScores}
        />
      );

      expect(screen.getByText('Color Discrimination')).toBeInTheDocument();
      expect(screen.getByText('Visual Search')).toBeInTheDocument();
      expect(screen.getByText('Mental Rotation')).toBeInTheDocument();
    });

    it('should display skill scores in cards', () => {
      render(
        <FocusAreas
          weakestSkills={mockWeakestSkills}
          skillScores={mockSkillScores}
        />
      );

      // Scores should be displayed as "35", "40", "60"
      expect(screen.getByText('35')).toBeInTheDocument();
      expect(screen.getByText('40')).toBeInTheDocument();
      expect(screen.getByText('60')).toBeInTheDocument();
    });

    it('should display /100 scale label for scores', () => {
      render(
        <FocusAreas
          weakestSkills={mockWeakestSkills}
          skillScores={mockSkillScores}
        />
      );

      const scoreLabels = screen.getAllByText('/100');
      expect(scoreLabels.length).toBeGreaterThanOrEqual(3);
    });

    it('should render alert icons for weak skills', () => {
      render(
        <FocusAreas
          weakestSkills={mockWeakestSkills}
          skillScores={mockSkillScores}
        />
      );

      const alertIcons = screen.getAllByTestId('alert-icon');
      // Should have icons for header + each weak skill
      expect(alertIcons.length).toBeGreaterThanOrEqual(3);
    });

    it('should render progress bars for each skill', () => {
      render(
        <FocusAreas
          weakestSkills={mockWeakestSkills}
          skillScores={mockSkillScores}
        />
      );

      const progressBars = screen.getAllByTestId('progress-bar');
      expect(progressBars.length).toBeGreaterThanOrEqual(3);
    });

    it('should set correct values on progress bars', () => {
      render(
        <FocusAreas
          weakestSkills={mockWeakestSkills}
          skillScores={mockSkillScores}
        />
      );

      const progressBars = screen.getAllByTestId('progress-bar');

      // Check that at least one progress bar has the correct value
      const values = progressBars.map((bar) => bar.getAttribute('data-value'));
      expect(values).toContain('35');
      expect(values).toContain('40');
      expect(values).toContain('60');
    });
  });

  describe('Ordering of Skills', () => {
    it('should display skills in the order provided (weakest to strongest)', () => {
      render(
        <FocusAreas
          weakestSkills={mockWeakestSkills}
          skillScores={mockSkillScores}
        />
      );

      // Get all skill names in rendered order
      const skillNames = screen.getAllByText(/Color Discrimination|Visual Search|Mental Rotation/);

      // First skill should be Color Discrimination (score 35)
      expect(skillNames[0].textContent).toContain('Color Discrimination');
    });

    it('should maintain order when skills are reordered', () => {
      const reorderedWeakest = ['mental-rotation', 'visual-search', 'color-discrimination'];

      render(
        <FocusAreas
          weakestSkills={reorderedWeakest}
          skillScores={mockSkillScores}
        />
      );

      const skillNames = screen.getAllByText(/Color Discrimination|Visual Search|Mental Rotation/);

      // First skill should now be Mental Rotation
      expect(skillNames[0].textContent).toContain('Mental Rotation');
    });
  });

  describe('No Focus Areas State', () => {
    it('should render congratulations message when no weak skills', () => {
      render(
        <FocusAreas
          weakestSkills={[]}
          skillScores={mockSkillScores}
        />
      );

      expect(screen.getByRole('heading', { name: /your focus areas/i })).toBeInTheDocument();
      expect(screen.getByText(/great work/i)).toBeInTheDocument();
    });

    it('should display success message for no weak skills', () => {
      render(
        <FocusAreas
          weakestSkills={[]}
          skillScores={mockSkillScores}
        />
      );

      expect(screen.getByText(/performing well across all skills/i)).toBeInTheDocument();
      expect(screen.getByText(/continue training/i)).toBeInTheDocument();
    });

    it('should show success-colored card when no weak skills', () => {
      const { container } = render(
        <FocusAreas
          weakestSkills={[]}
          skillScores={mockSkillScores}
        />
      );

      const successCard = container.querySelector('[class*="success"]');
      expect(successCard).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('should handle single weak skill', () => {
      render(
        <FocusAreas
          weakestSkills={['color-discrimination']}
          skillScores={mockSkillScores}
        />
      );

      expect(screen.getByText('Color Discrimination')).toBeInTheDocument();
      expect(screen.getByText('35')).toBeInTheDocument();
    });

    it('should handle maximum 5 weak skills', () => {
      const fiveWeakSkills = [
        'color-discrimination',
        'visual-search',
        'mental-rotation',
        'pattern-recognition',
      ];

      render(
        <FocusAreas
          weakestSkills={fiveWeakSkills}
          skillScores={mockSkillScores}
        />
      );

      const cards = screen.getAllByTestId('card');
      expect(cards.length).toBeGreaterThanOrEqual(4);
    });

    it('should handle missing skill score gracefully', () => {
      const incompleteScores = {
        'color-discrimination': 35,
        'visual-search': 40,
        // mental-rotation score missing
      };

      render(
        <FocusAreas
          weakestSkills={mockWeakestSkills}
          skillScores={incompleteScores}
        />
      );

      // Should render without errors
      expect(screen.getByText('Color Discrimination')).toBeInTheDocument();
      expect(screen.getByText('Visual Search')).toBeInTheDocument();
    });

    it('should handle skill with score of 0', () => {
      const zeroScore = {
        'color-discrimination': 0,
        'visual-search': 40,
        'mental-rotation': 60,
        'pattern-recognition': 85,
      };

      render(
        <FocusAreas
          weakestSkills={['color-discrimination', 'visual-search']}
          skillScores={zeroScore}
        />
      );

      expect(screen.getByText('0')).toBeInTheDocument();
    });

    it('should handle skill with score of 100', () => {
      const highScore = {
        'pattern-recognition': 100,
        'color-discrimination': 35,
        'visual-search': 40,
        'mental-rotation': 60,
      };

      render(
        <FocusAreas
          weakestSkills={['color-discrimination']}
          skillScores={highScore}
        />
      );

      // Non-weak skills shouldn't be displayed in focus areas
      expect(screen.queryByText('100')).not.toBeInTheDocument();
    });

    it('should handle non-existent skill ID in weakestSkills', () => {
      render(
        <FocusAreas
          weakestSkills={['color-discrimination', 'non-existent-skill']}
          skillScores={mockSkillScores}
        />
      );

      // Should only render existing skills
      expect(screen.getByText('Color Discrimination')).toBeInTheDocument();
      // Non-existent skill shouldn't appear
      expect(screen.queryByText('non-existent-skill')).not.toBeInTheDocument();
    });
  });

  describe('Props Handling', () => {
    it('should accept custom className prop', () => {
      const { container } = render(
        <FocusAreas
          weakestSkills={mockWeakestSkills}
          skillScores={mockSkillScores}
          className="custom-focus-areas"
        />
      );

      expect(container.firstChild).toHaveClass('custom-focus-areas');
    });

    it('should render without className prop', () => {
      render(
        <FocusAreas
          weakestSkills={mockWeakestSkills}
          skillScores={mockSkillScores}
        />
      );

      expect(screen.getByRole('heading', { name: /your focus areas/i })).toBeInTheDocument();
    });

    it('should update when weakestSkills prop changes', () => {
      const { rerender } = render(
        <FocusAreas
          weakestSkills={['color-discrimination']}
          skillScores={mockSkillScores}
        />
      );

      expect(screen.getByText('Color Discrimination')).toBeInTheDocument();
      expect(screen.queryByText('Visual Search')).not.toBeInTheDocument();

      rerender(
        <FocusAreas
          weakestSkills={['visual-search']}
          skillScores={mockSkillScores}
        />
      );

      expect(screen.queryByText('Color Discrimination')).not.toBeInTheDocument();
      expect(screen.getByText('Visual Search')).toBeInTheDocument();
    });

    it('should update when skillScores prop changes', () => {
      const { rerender } = render(
        <FocusAreas
          weakestSkills={['color-discrimination']}
          skillScores={mockSkillScores}
        />
      );

      expect(screen.getByText('35')).toBeInTheDocument();

      const newScores = {
        ...mockSkillScores,
        'color-discrimination': 75,
      };

      rerender(
        <FocusAreas
          weakestSkills={['color-discrimination']}
          skillScores={newScores}
        />
      );

      expect(screen.getByText('75')).toBeInTheDocument();
      expect(screen.queryByText('35')).not.toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('should have semantic heading structure', () => {
      render(
        <FocusAreas
          weakestSkills={mockWeakestSkills}
          skillScores={mockSkillScores}
        />
      );

      const heading = screen.getByRole('heading', { name: /your focus areas/i });
      expect(heading.tagName).toBe('H2');
    });

    it('should display skill information in cards', () => {
      render(
        <FocusAreas
          weakestSkills={['color-discrimination']}
          skillScores={mockSkillScores}
        />
      );

      // Skills should be displayed with their names and scores
      expect(screen.getByText('Color Discrimination')).toBeInTheDocument();
      expect(screen.getByText('35')).toBeInTheDocument();
    });
  });

  describe('Responsive Grid Layout', () => {
    it('should render cards in a responsive grid', () => {
      const { container } = render(
        <FocusAreas
          weakestSkills={mockWeakestSkills}
          skillScores={mockSkillScores}
        />
      );

      // Grid should have responsive classes (md:grid-cols-2, lg:grid-cols-3)
      const gridContainer = container.querySelector('[class*="grid"]');
      expect(gridContainer).toBeInTheDocument();
    });
  });
});
