/**
 * Component Tests: PersonalBestsCard Component (Story 6.6)
 *
 * Tests rendering of personal bests with module names, scores, and dates.
 * Validates loading states, empty states, trophy colors, and accessibility.
 *
 * @see docs/sprint-artifacts/6-6-improvement-metrics.md - AC-6.6.2
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PersonalBestsCard } from '@/components/progress/personal-bests-card';
import type { PersonalBest } from '@/lib/utils/personal-bests';

describe('PersonalBestsCard Component', () => {
  const mockPersonalBests: PersonalBest[] = [
    {
      userId: 'user-1',
      moduleId: 'pattern-recognition',
      moduleName: 'Pattern Recognition',
      bestScore: 95, // >=90: text-success (green)
      achievedAt: new Date('2026-01-10T12:00:00Z'),
    },
    {
      userId: 'user-1',
      moduleId: 'color-discrimination',
      moduleName: 'Color Discrimination',
      bestScore: 88, // 70-89: text-primary
      achievedAt: new Date('2026-01-09T15:30:00Z'),
    },
    {
      userId: 'user-1',
      moduleId: 'mental-rotation',
      moduleName: 'Mental Rotation',
      bestScore: 65, // 50-69: text-warning (changed from 72 to match test expectation)
      achievedAt: new Date('2026-01-08T10:00:00Z'),
    },
  ];

  describe('Loading State', () => {
    it('[P1] should display loading skeleton when isLoading=true (AC-6.6.2)', () => {
      // GIVEN: Loading state
      render(<PersonalBestsCard personalBests={[]} isLoading={true} />);

      // THEN: Loading card is visible
      const loadingCard = screen.getByTestId('personal-bests-card-loading');
      expect(loadingCard).toBeInTheDocument();

      // AND: Has animation
      const animatedElement = loadingCard.querySelector('.animate-pulse');
      expect(animatedElement).toBeInTheDocument();
    });

    it('[P2] should display multiple loading skeletons for better UX', () => {
      // GIVEN: Loading state
      render(<PersonalBestsCard personalBests={[]} isLoading={true} />);

      // THEN: Multiple skeleton items are rendered (shows expected structure)
      const loadingCard = screen.getByTestId('personal-bests-card-loading');
      const skeletonItems = loadingCard.querySelectorAll('.animate-pulse');
      expect(skeletonItems.length).toBeGreaterThan(0);
    });
  });

  describe('Empty State', () => {
    it('[P1] should show empty state message when no personal bests exist (AC-6.6.2)', () => {
      // GIVEN: Empty personal bests array
      render(<PersonalBestsCard personalBests={[]} isLoading={false} />);

      // THEN: Empty state message is displayed
      const emptyCard = screen.getByTestId('personal-bests-card-empty');
      expect(emptyCard).toBeInTheDocument();

      // AND: Shows encouraging message
      expect(
        screen.getByText(/Complete your first training session/i)
      ).toBeInTheDocument();
    });

    it('[P1] should have status role for empty state', () => {
      // GIVEN: Empty state
      render(<PersonalBestsCard personalBests={[]} isLoading={false} />);

      // THEN: Has status role for screen readers
      const emptyCard = screen.getByTestId('personal-bests-card-empty');
      expect(emptyCard).toHaveAttribute('role', 'status');
    });
  });

  describe('Personal Bests List Display', () => {
    it('[P0] should display all personal bests (AC-6.6.2)', () => {
      // GIVEN: 3 personal bests
      render(<PersonalBestsCard personalBests={mockPersonalBests} />);

      // THEN: All module names are displayed
      expect(screen.getByText('Pattern Recognition')).toBeInTheDocument();
      expect(screen.getByText('Color Discrimination')).toBeInTheDocument();
      expect(screen.getByText('Mental Rotation')).toBeInTheDocument();
    });

    it('[P0] should display best scores with % symbol (AC-6.6.2)', () => {
      // GIVEN: Personal bests with scores
      render(<PersonalBestsCard personalBests={mockPersonalBests} />);

      // THEN: Scores are displayed with % symbol
      expect(screen.getByTestId('best-score-pattern-recognition')).toHaveTextContent(
        '95%'
      );
      expect(screen.getByTestId('best-score-color-discrimination')).toHaveTextContent(
        '88%'
      );
      expect(screen.getByTestId('best-score-mental-rotation')).toHaveTextContent('65%');
    });

    it('[P0] should display achieved dates as relative time (AC-6.6.2)', () => {
      // GIVEN: Personal bests with dates
      render(<PersonalBestsCard personalBests={mockPersonalBests} />);

      // THEN: Dates are formatted as "X ago" (relative time)
      const dateElement = screen.getByTestId('best-date-pattern-recognition');
      expect(dateElement.textContent).toMatch(/ago/i);
    });

    it('[P1] should display module count badge', () => {
      // GIVEN: 3 personal bests
      render(<PersonalBestsCard personalBests={mockPersonalBests} />);

      // THEN: Module count badge shows correct count
      expect(screen.getByText('3 modules')).toBeInTheDocument();
    });

    it('[P2] should use singular "module" for 1 personal best', () => {
      // GIVEN: 1 personal best
      const singleBest = [mockPersonalBests[0]];
      render(<PersonalBestsCard personalBests={singleBest} />);

      // THEN: Badge uses singular form
      expect(screen.getByText('1 module')).toBeInTheDocument();
    });
  });

  describe('Trophy Icons and Colors', () => {
    it('[P1] should display trophy icon for each personal best', () => {
      // GIVEN: Personal bests
      render(<PersonalBestsCard personalBests={mockPersonalBests} />);

      // THEN: Trophy icons are rendered (one per best)
      const trophyIcons = [
        screen.getByTestId('trophy-pattern-recognition'),
        screen.getByTestId('trophy-color-discrimination'),
        screen.getByTestId('trophy-mental-rotation'),
      ];

      trophyIcons.forEach((trophy) => {
        expect(trophy).toBeInTheDocument();
      });
    });

    it('[P2] should display gold trophy for top-ranked best (rank 1)', () => {
      // GIVEN: Personal bests (sorted DESC by score)
      render(<PersonalBestsCard personalBests={mockPersonalBests} />);

      // THEN: First trophy has gold color
      const goldTrophy = screen.getByTestId('trophy-pattern-recognition');
      expect(goldTrophy).toHaveClass('text-yellow-500');
    });

    it('[P2] should display silver trophy for second-ranked best (rank 2)', () => {
      // GIVEN: Personal bests
      render(<PersonalBestsCard personalBests={mockPersonalBests} />);

      // THEN: Second trophy has silver color
      const silverTrophy = screen.getByTestId('trophy-color-discrimination');
      expect(silverTrophy).toHaveClass('text-gray-400');
    });

    it('[P2] should display bronze trophy for third-ranked best (rank 3)', () => {
      // GIVEN: Personal bests
      render(<PersonalBestsCard personalBests={mockPersonalBests} />);

      // THEN: Third trophy has bronze color
      const bronzeTrophy = screen.getByTestId('trophy-mental-rotation');
      expect(bronzeTrophy).toHaveClass('text-orange-600');
    });
  });

  describe('Score Color Coding', () => {
    it('[P1] should display score >=90 in success color (green) (AC-6.6.2)', () => {
      // GIVEN: Score >= 90
      render(<PersonalBestsCard personalBests={mockPersonalBests} />);

      // THEN: High score has success color
      const highScore = screen.getByTestId('best-score-pattern-recognition');
      expect(highScore).toHaveClass('text-success');
    });

    it('[P1] should display score 70-89 in primary color', () => {
      // GIVEN: Score in 70-89 range
      render(<PersonalBestsCard personalBests={mockPersonalBests} />);

      // THEN: Medium-high score has primary color
      const mediumScore = screen.getByTestId('best-score-color-discrimination');
      expect(mediumScore).toHaveClass('text-primary');
    });

    it('[P1] should display score 50-69 in warning color', () => {
      // GIVEN: Score in 50-69 range
      render(<PersonalBestsCard personalBests={mockPersonalBests} />);

      // THEN: Medium score has warning color
      const mediumScore = screen.getByTestId('best-score-mental-rotation');
      expect(mediumScore).toHaveClass('text-warning');
    });

    it('[P2] should display score <50 in muted color', () => {
      // GIVEN: Low score
      const lowScoreBests: PersonalBest[] = [
        {
          userId: 'user-1',
          moduleId: 'test-skill',
          moduleName: 'Test Skill',
          bestScore: 45,
          achievedAt: new Date(),
        },
      ];

      render(<PersonalBestsCard personalBests={lowScoreBests} />);

      // THEN: Low score has muted color
      const lowScore = screen.getByTestId('best-score-test-skill');
      expect(lowScore).toHaveClass('text-muted-foreground');
    });
  });

  describe('Max Display and Truncation', () => {
    it('[P1] should limit display to maxDisplay prop', () => {
      // GIVEN: 10 personal bests but maxDisplay=5
      const manyBests: PersonalBest[] = Array.from({ length: 10 }, (_, i) => ({
        userId: 'user-1',
        moduleId: `skill-${i}`,
        moduleName: `Skill ${i}`,
        bestScore: 80,
        achievedAt: new Date(),
      }));

      render(<PersonalBestsCard personalBests={manyBests} maxDisplay={5} />);

      // THEN: Only 5 bests are rendered
      const renderedBests = manyBests.slice(0, 5);
      renderedBests.forEach((best) => {
        expect(screen.getByText(best.moduleName)).toBeInTheDocument();
      });

      // AND: 6th best is not rendered
      expect(screen.queryByText('Skill 5')).not.toBeInTheDocument();
    });

    it('[P1] should show "Show More" indicator when truncated', () => {
      // GIVEN: 10 bests with maxDisplay=5
      const manyBests: PersonalBest[] = Array.from({ length: 10 }, (_, i) => ({
        userId: 'user-1',
        moduleId: `skill-${i}`,
        moduleName: `Skill ${i}`,
        bestScore: 80,
        achievedAt: new Date(),
      }));

      render(<PersonalBestsCard personalBests={manyBests} maxDisplay={5} />);

      // THEN: "Show More" indicator shows remaining count
      expect(screen.getByTestId('show-more-indicator')).toHaveTextContent('+5 more');
    });

    it('[P2] should not show "Show More" indicator when all bests displayed', () => {
      // GIVEN: 3 bests with maxDisplay=10
      render(<PersonalBestsCard personalBests={mockPersonalBests} maxDisplay={10} />);

      // THEN: No "Show More" indicator
      expect(screen.queryByTestId('show-more-indicator')).not.toBeInTheDocument();
    });
  });

  describe('Size Variants', () => {
    it('[P2] should apply small size styles when size="sm"', () => {
      // GIVEN: Small size variant
      render(<PersonalBestsCard personalBests={mockPersonalBests} size="sm" />);

      // THEN: Card is rendered (size tested via CSS classes)
      const card = screen.getByTestId('personal-bests-card');
      expect(card).toBeInTheDocument();
    });

    it('[P2] should apply medium size styles when size="md" (default)', () => {
      // GIVEN: Medium size variant (default)
      render(<PersonalBestsCard personalBests={mockPersonalBests} size="md" />);

      // THEN: Card is rendered
      const card = screen.getByTestId('personal-bests-card');
      expect(card).toBeInTheDocument();
    });

    it('[P2] should apply large size styles when size="lg"', () => {
      // GIVEN: Large size variant
      render(<PersonalBestsCard personalBests={mockPersonalBests} size="lg" />);

      // THEN: Card is rendered
      const card = screen.getByTestId('personal-bests-card');
      expect(card).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('[P1] should have region role with descriptive label (AC-6.6.2)', () => {
      // GIVEN: Personal bests card
      render(<PersonalBestsCard personalBests={mockPersonalBests} />);

      // THEN: Has region role
      const card = screen.getByTestId('personal-bests-card');
      expect(card).toHaveAttribute('role', 'region');
      expect(card).toHaveAttribute('aria-label', 'Personal best scores');
    });

    it('[P1] should have ARIA label for each score', () => {
      // GIVEN: Personal bests
      render(<PersonalBestsCard personalBests={mockPersonalBests} />);

      // THEN: Each score has descriptive ARIA label
      const score = screen.getByTestId('best-score-pattern-recognition');
      expect(score).toHaveAttribute('aria-label', 'Personal best score: 95%');
    });

    it('[P2] should have descriptive calendar icon labels', () => {
      // GIVEN: Personal bests
      render(<PersonalBestsCard personalBests={mockPersonalBests} />);

      // THEN: Calendar icons have aria-hidden (decorative)
      const card = screen.getByTestId('personal-bests-card');
      const calendarIcons = card.querySelectorAll('[aria-hidden="true"]');
      expect(calendarIcons.length).toBeGreaterThan(0);
    });
  });

  describe('Edge Cases', () => {
    it('[P2] should handle undefined achievedAt date gracefully', () => {
      // GIVEN: Personal best without date
      const noBests: PersonalBest[] = [
        {
          userId: 'user-1',
          moduleId: 'test-skill',
          moduleName: 'Test Skill',
          bestScore: 80,
          achievedAt: undefined,
        },
      ];

      render(<PersonalBestsCard personalBests={noBests} />);

      // THEN: Shows "Unknown date" fallback
      expect(screen.getByTestId('best-date-test-skill')).toHaveTextContent(
        'Unknown date'
      );
    });

    it('[P2] should handle very long module names with truncation', () => {
      // GIVEN: Module with very long name
      const longNameBest: PersonalBest[] = [
        {
          userId: 'user-1',
          moduleId: 'long-skill',
          moduleName: 'This Is A Very Long Module Name That Should Be Truncated',
          bestScore: 85,
          achievedAt: new Date(),
        },
      ];

      render(<PersonalBestsCard personalBests={longNameBest} />);

      // THEN: Module name is rendered (CSS truncates via .truncate class)
      const moduleName = screen.getByTestId('module-name-long-skill');
      expect(moduleName).toHaveTextContent(
        'This Is A Very Long Module Name That Should Be Truncated'
      );
      expect(moduleName).toHaveClass('truncate');
    });

    it('[P2] should handle perfect score (100%)', () => {
      // GIVEN: Perfect score
      const perfectBest: PersonalBest[] = [
        {
          userId: 'user-1',
          moduleId: 'perfect-skill',
          moduleName: 'Perfect Skill',
          bestScore: 100,
          achievedAt: new Date(),
        },
      ];

      render(<PersonalBestsCard personalBests={perfectBest} />);

      // THEN: Displays 100% with success color
      const score = screen.getByTestId('best-score-perfect-skill');
      expect(score).toHaveTextContent('100%');
      expect(score).toHaveClass('text-success');
    });
  });
});
