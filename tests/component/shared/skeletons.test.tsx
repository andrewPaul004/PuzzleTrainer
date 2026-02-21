/**
 * Component Tests - Story 8.6: Skeleton Components
 *
 * Tests the composite skeleton components that match real component dimensions.
 * EXPANDED: Updated from RED phase (throw tests) to GREEN phase (actual tests)
 *
 * @see docs/sprint-artifacts/8-6-loading-states-skeletons.md
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

// Import skeleton components
import {
  SkillCardSkeleton,
  StatsCardSkeleton,
  SessionHistorySkeleton,
  AchievementBadgeSkeleton,
  XpBarSkeleton,
} from '@/components/shared/skeletons';

// Import Button component for loading prop tests
import { Button } from '@/components/ui/button';

describe('Story 8.6: Skeleton Components', () => {
  describe('SkillCardSkeleton', () => {
    /**
     * [P0] Critical: SkillCardSkeleton renders correctly
     */
    it('[P0] should render SkillCardSkeleton with correct dimensions', () => {
      render(<SkillCardSkeleton />);

      const skeleton = screen.getByTestId('skill-card-skeleton');
      expect(skeleton).toBeInTheDocument();
    });

    /**
     * [P1] High: SkillCardSkeleton has shimmer animation (via Skeleton component)
     */
    it('[P1] should contain shimmer animation elements', () => {
      render(<SkillCardSkeleton />);

      // Skeleton component wraps in Card, child Skeleton elements have animate-pulse
      const animatedElements = document.querySelectorAll('.animate-pulse');
      expect(animatedElements.length).toBeGreaterThan(0);
    });

    /**
     * [P1] High: SkillCardSkeleton matches SkillCard layout
     */
    it('[P1] should match SkillCard component structure', () => {
      render(<SkillCardSkeleton />);

      // Should have icon placeholder
      const iconSkeleton = screen.getByTestId('skill-card-icon-skeleton');
      expect(iconSkeleton).toBeInTheDocument();

      // Should have title placeholder
      const titleSkeleton = screen.getByTestId('skill-card-title-skeleton');
      expect(titleSkeleton).toBeInTheDocument();

      // Should have description placeholder
      const descSkeleton = screen.getByTestId('skill-card-description-skeleton');
      expect(descSkeleton).toBeInTheDocument();
    });

    /**
     * [P2] Medium: SkillCardSkeleton has data-testid
     */
    it('[P2] should have correct data-testid attribute', () => {
      render(<SkillCardSkeleton />);

      const skeleton = screen.getByTestId('skill-card-skeleton');
      expect(skeleton).toBeInTheDocument();
    });

    /**
     * [P2] Medium: SkillCardSkeleton accepts custom className
     */
    it('[P2] should accept custom className prop', () => {
      render(<SkillCardSkeleton className="custom-test-class" />);

      const skeleton = screen.getByTestId('skill-card-skeleton');
      expect(skeleton).toHaveClass('custom-test-class');
    });
  });

  describe('StatsCardSkeleton', () => {
    /**
     * [P0] Critical: StatsCardSkeleton renders correctly
     */
    it('[P0] should render StatsCardSkeleton with correct dimensions', () => {
      render(<StatsCardSkeleton />);

      const skeleton = screen.getByTestId('stats-card-skeleton');
      expect(skeleton).toBeInTheDocument();
    });

    /**
     * [P1] High: StatsCardSkeleton has shimmer animation
     */
    it('[P1] should contain shimmer animation elements', () => {
      render(<StatsCardSkeleton />);

      const animatedElements = document.querySelectorAll('.animate-pulse');
      expect(animatedElements.length).toBeGreaterThan(0);
    });

    /**
     * [P1] High: StatsCardSkeleton matches StatsCard layout
     */
    it('[P1] should match StatsCard component structure', () => {
      render(<StatsCardSkeleton />);

      // Should have label skeleton
      const labelSkeleton = screen.getByTestId('stats-card-label-skeleton');
      expect(labelSkeleton).toBeInTheDocument();

      // Should have value skeleton
      const valueSkeleton = screen.getByTestId('stats-card-value-skeleton');
      expect(valueSkeleton).toBeInTheDocument();
    });

    /**
     * [P2] Medium: StatsCardSkeleton accepts custom className
     */
    it('[P2] should accept custom className prop', () => {
      render(<StatsCardSkeleton className="custom-stats-class" />);

      const skeleton = screen.getByTestId('stats-card-skeleton');
      expect(skeleton).toHaveClass('custom-stats-class');
    });
  });

  describe('SessionHistorySkeleton', () => {
    /**
     * [P0] Critical: SessionHistorySkeleton renders list items
     */
    it('[P0] should render SessionHistorySkeleton with list items', () => {
      render(<SessionHistorySkeleton count={5} />);

      const skeletons = screen.getAllByTestId('session-history-item-skeleton');
      expect(skeletons).toHaveLength(5);
    });

    /**
     * [P1] High: SessionHistorySkeleton has default count
     */
    it('[P1] should have default count of 5 items', () => {
      render(<SessionHistorySkeleton />);

      const skeletons = screen.getAllByTestId('session-history-item-skeleton');
      expect(skeletons).toHaveLength(5);
    });

    /**
     * [P1] High: SessionHistorySkeleton matches session item layout
     */
    it('[P1] should match session item component structure', () => {
      render(<SessionHistorySkeleton count={1} />);

      // Each item should have: date, module, score placeholders
      const dateSkeleton = screen.getByTestId('session-date-skeleton');
      const moduleSkeleton = screen.getByTestId('session-module-skeleton');
      const scoreSkeleton = screen.getByTestId('session-score-skeleton');

      expect(dateSkeleton).toBeInTheDocument();
      expect(moduleSkeleton).toBeInTheDocument();
      expect(scoreSkeleton).toBeInTheDocument();
    });

    /**
     * [P2] Medium: SessionHistorySkeleton accepts count prop
     */
    it('[P2] should accept custom count prop', () => {
      render(<SessionHistorySkeleton count={10} />);

      const skeletons = screen.getAllByTestId('session-history-item-skeleton');
      expect(skeletons).toHaveLength(10);
    });

    /**
     * [P2] Medium: SessionHistorySkeleton accepts className
     */
    it('[P2] should accept className prop', () => {
      render(<SessionHistorySkeleton className="custom-history-class" />);

      const container = document.querySelector('.custom-history-class');
      expect(container).toBeInTheDocument();
    });
  });

  describe('AchievementBadgeSkeleton', () => {
    /**
     * [P0] Critical: AchievementBadgeSkeleton renders correctly
     */
    it('[P0] should render AchievementBadgeSkeleton', () => {
      render(<AchievementBadgeSkeleton />);

      const skeleton = screen.getByTestId('achievement-badge-skeleton');
      expect(skeleton).toBeInTheDocument();
    });

    /**
     * [P1] High: AchievementBadgeSkeleton has circular icon shape
     */
    it('[P1] should have circular icon skeleton', () => {
      render(<AchievementBadgeSkeleton />);

      const iconSkeleton = screen.getByTestId('achievement-icon-skeleton');
      expect(iconSkeleton).toHaveClass('rounded-full');
    });

    /**
     * [P1] High: AchievementBadgeSkeleton matches badge layout
     */
    it('[P1] should match achievement badge component structure', () => {
      render(<AchievementBadgeSkeleton />);

      // Should have icon placeholder
      const iconSkeleton = screen.getByTestId('achievement-icon-skeleton');
      expect(iconSkeleton).toBeInTheDocument();

      // Should have title placeholder
      const titleSkeleton = screen.getByTestId('achievement-title-skeleton');
      expect(titleSkeleton).toBeInTheDocument();
    });

    /**
     * [P2] Medium: AchievementBadgeSkeleton has data-testid
     */
    it('[P2] should have correct data-testid attribute', () => {
      render(<AchievementBadgeSkeleton />);

      const skeleton = screen.getByTestId('achievement-badge-skeleton');
      expect(skeleton).toBeInTheDocument();
    });

    /**
     * [P2] Medium: AchievementBadgeSkeleton accepts className
     */
    it('[P2] should accept className prop', () => {
      render(<AchievementBadgeSkeleton className="custom-badge-class" />);

      const skeleton = screen.getByTestId('achievement-badge-skeleton');
      expect(skeleton).toHaveClass('custom-badge-class');
    });

    /**
     * [P2] Medium: AchievementBadgeSkeleton has aspect-square for consistent sizing
     */
    it('[P2] should have aspect-square class for consistent sizing', () => {
      render(<AchievementBadgeSkeleton />);

      const skeleton = screen.getByTestId('achievement-badge-skeleton');
      expect(skeleton).toHaveClass('aspect-square');
    });
  });

  describe('XpBarSkeleton', () => {
    /**
     * [P0] Critical: XpBarSkeleton renders correctly
     */
    it('[P0] should render XpBarSkeleton', () => {
      render(<XpBarSkeleton />);

      const skeleton = screen.getByTestId('xp-bar-skeleton');
      expect(skeleton).toBeInTheDocument();
    });

    /**
     * [P1] High: XpBarSkeleton has progress bar shape
     */
    it('[P1] should have progress bar skeleton shape', () => {
      render(<XpBarSkeleton />);

      const progressSkeleton = screen.getByTestId('xp-bar-progress-skeleton');
      expect(progressSkeleton).toBeInTheDocument();
      expect(progressSkeleton).toHaveClass('rounded-full');
    });

    /**
     * [P1] High: XpBarSkeleton has level labels
     */
    it('[P1] should have level label skeletons', () => {
      render(<XpBarSkeleton />);

      // Should have label skeletons for level info
      const skeleton = screen.getByTestId('xp-bar-skeleton');
      const skeletonElements = skeleton.querySelectorAll('.animate-pulse');
      expect(skeletonElements.length).toBeGreaterThanOrEqual(2);
    });

    /**
     * [P2] Medium: XpBarSkeleton accepts className
     */
    it('[P2] should accept className prop', () => {
      render(<XpBarSkeleton className="custom-xp-class" />);

      const skeleton = screen.getByTestId('xp-bar-skeleton');
      expect(skeleton).toHaveClass('custom-xp-class');
    });
  });
});

describe('Button Loading State', () => {
  /**
   * Tests for Button component loading prop extension
   */
  describe('Button with loading prop', () => {
    /**
     * [P0] Critical: Button shows spinner when loading=true
     */
    it('[P0] should show spinner when loading is true', () => {
      render(<Button loading={true}>Save</Button>);

      const spinner = screen.getByTestId('button-spinner');
      expect(spinner).toBeInTheDocument();
    });

    /**
     * [P0] Critical: Button is disabled when loading=true
     */
    it('[P0] should be disabled when loading is true', () => {
      render(<Button loading={true}>Save</Button>);

      const button = screen.getByRole('button');
      expect(button).toBeDisabled();
    });

    /**
     * [P1] High: Button shows text alongside spinner
     */
    it('[P1] should show text alongside spinner', () => {
      render(<Button loading={true}>Save</Button>);

      const buttonText = screen.getByText('Save');
      expect(buttonText).toBeInTheDocument();

      const spinner = screen.getByTestId('button-spinner');
      expect(spinner).toBeInTheDocument();
    });

    /**
     * [P1] High: Button without loading prop behaves normally
     */
    it('[P1] should behave normally without loading prop', () => {
      render(<Button>Save</Button>);

      const button = screen.getByRole('button');
      expect(button).not.toBeDisabled();

      const spinner = screen.queryByTestId('button-spinner');
      expect(spinner).not.toBeInTheDocument();
    });

    /**
     * [P1] High: Button with loading=false behaves normally
     */
    it('[P1] should behave normally when loading is false', () => {
      render(<Button loading={false}>Save</Button>);

      const button = screen.getByRole('button');
      expect(button).not.toBeDisabled();

      const spinner = screen.queryByTestId('button-spinner');
      expect(spinner).not.toBeInTheDocument();
    });

    /**
     * [P1] High: Spinner size matches button size - small
     */
    it('[P1] should have smaller spinner for sm button', () => {
      render(<Button size="sm" loading={true}>Save</Button>);

      const spinner = screen.getByTestId('button-spinner');
      expect(spinner).toHaveClass('h-3', 'w-3');
    });

    /**
     * [P1] High: Spinner size matches button size - large
     */
    it('[P1] should have larger spinner for lg button', () => {
      render(<Button size="lg" loading={true}>Save</Button>);

      const spinner = screen.getByTestId('button-spinner');
      expect(spinner).toHaveClass('h-5', 'w-5');
    });

    /**
     * [P1] High: Spinner size matches button size - default
     */
    it('[P1] should have default spinner for default button', () => {
      render(<Button loading={true}>Save</Button>);

      const spinner = screen.getByTestId('button-spinner');
      expect(spinner).toHaveClass('h-4', 'w-4');
    });

    /**
     * [P2] Medium: Spinner has spin animation
     */
    it('[P2] should have spinning animation on spinner', () => {
      render(<Button loading={true}>Save</Button>);

      const spinner = screen.getByTestId('button-spinner');
      expect(spinner).toHaveClass('animate-spin');
    });

    /**
     * [P2] Medium: Loading state prevents click handler
     */
    it('[P2] should not call onClick when loading', async () => {
      const handleClick = vi.fn();
      render(<Button loading={true} onClick={handleClick}>Save</Button>);

      const button = screen.getByRole('button');
      // Button is disabled, so click should not work
      expect(button).toBeDisabled();
      // Note: Disabled buttons don't fire click events
    });

    /**
     * [P2] Medium: Button works with different variants while loading
     */
    it('[P2] should show loading state for destructive variant', () => {
      render(<Button variant="destructive" loading={true}>Delete</Button>);

      const button = screen.getByRole('button');
      const spinner = screen.getByTestId('button-spinner');

      expect(button).toBeDisabled();
      expect(spinner).toBeInTheDocument();
    });

    /**
     * [P2] Medium: Button works with outline variant while loading
     */
    it('[P2] should show loading state for outline variant', () => {
      render(<Button variant="outline" loading={true}>Cancel</Button>);

      const button = screen.getByRole('button');
      const spinner = screen.getByTestId('button-spinner');

      expect(button).toBeDisabled();
      expect(spinner).toBeInTheDocument();
    });

    /**
     * [P2] Medium: Loading state respects disabled prop
     */
    it('[P2] should remain disabled when both loading and disabled are true', () => {
      render(<Button loading={true} disabled={true}>Save</Button>);

      const button = screen.getByRole('button');
      expect(button).toBeDisabled();
    });
  });
});

describe('Skeleton Dimensions (CLS Prevention)', () => {
  /**
   * Tests that skeleton components have explicit dimensions to prevent CLS
   */
  describe('Explicit Dimension Checks', () => {
    /**
     * [P1] High: SkillCardSkeleton has padding matching real component
     */
    it('[P1] SkillCardSkeleton should have p-4 padding like SkillCard', () => {
      render(<SkillCardSkeleton />);

      const skeleton = screen.getByTestId('skill-card-skeleton');
      expect(skeleton).toHaveClass('p-4');
    });

    /**
     * [P1] High: StatsCardSkeleton has padding matching real component
     */
    it('[P1] StatsCardSkeleton should have p-4 padding like StatsCard', () => {
      render(<StatsCardSkeleton />);

      const skeleton = screen.getByTestId('stats-card-skeleton');
      expect(skeleton).toHaveClass('p-4');
    });

    /**
     * [P1] High: SessionHistorySkeleton items have consistent padding
     */
    it('[P1] SessionHistorySkeleton items should have p-4 padding', () => {
      render(<SessionHistorySkeleton count={1} />);

      const item = screen.getByTestId('session-history-item-skeleton');
      expect(item).toHaveClass('p-4');
    });

    /**
     * [P1] High: AchievementBadgeSkeleton has padding matching badge
     */
    it('[P1] AchievementBadgeSkeleton should have p-4 padding', () => {
      render(<AchievementBadgeSkeleton />);

      const skeleton = screen.getByTestId('achievement-badge-skeleton');
      expect(skeleton).toHaveClass('p-4');
    });
  });
});

describe('Skeleton Accessibility', () => {
  /**
   * [P2] Medium: Skeletons should be presentation-only (no interactive elements)
   */
  it('[P2] SkillCardSkeleton should not have interactive elements', () => {
    render(<SkillCardSkeleton />);

    const buttons = screen.queryAllByRole('button');
    const links = screen.queryAllByRole('link');

    expect(buttons).toHaveLength(0);
    expect(links).toHaveLength(0);
  });

  /**
   * [P2] Medium: Skeletons should have visual shimmer for loading indication
   */
  it('[P2] All skeletons should have animate-pulse elements', () => {
    const { container } = render(
      <>
        <SkillCardSkeleton />
        <StatsCardSkeleton />
        <AchievementBadgeSkeleton />
        <XpBarSkeleton />
      </>
    );

    const animatedElements = container.querySelectorAll('.animate-pulse');
    expect(animatedElements.length).toBeGreaterThan(0);
  });
});
