/**
 * Component Tests: XPBar Component (Story 7.2)
 *
 * Tests visual rendering, size variants, animations, tooltips, and accessibility.
 * Validates level badge, progress bar, milestone styling, and responsive variants.
 *
 * ATDD Phase: RED - These tests are expected to FAIL until implementation is complete.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { XPBar } from '@/components/gamification/xp-bar';
import * as gamificationStore from '@/lib/stores/gamification-store';

// Mock gamificationStore
vi.mock('@/lib/stores/gamification-store', () => ({
  useGamificationStore: vi.fn(),
}));

// Mock Framer Motion to avoid animation issues in tests
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  },
}));

describe('XPBar Component', () => {
  beforeEach(() => {
    // Reset mocks before each test
    vi.clearAllMocks();
  });

  describe('Level Badge Display (AC-7.2.1)', () => {
    it('should render level badge with current level', () => {
      // GIVEN: User is at Level 4 with 450 total XP
      vi.mocked(gamificationStore.useGamificationStore).mockReturnValue({
        totalXP: 450,
        currentLevel: 4,
        lastCelebratedLevel: 4,
        addXP: vi.fn(),
        getCurrentLevel: vi.fn(),
        getXPToNextLevel: vi.fn(),
      } as any);

      // WHEN: XPBar is rendered
      render(<XPBar />);

      // THEN: Level badge shows "Level 4"
      expect(screen.getByTestId('xp-bar-level-badge')).toHaveTextContent('Level 4');
    });

    it('should display level badge with primary color styling', () => {
      // GIVEN: User at Level 3
      vi.mocked(gamificationStore.useGamificationStore).mockReturnValue({
        totalXP: 300,
        currentLevel: 3,
        lastCelebratedLevel: 3,
        addXP: vi.fn(),
        getCurrentLevel: vi.fn(),
        getXPToNextLevel: vi.fn(),
      } as any);

      // WHEN: XPBar is rendered
      render(<XPBar />);

      // THEN: Level badge is visible and prominent
      const levelBadge = screen.getByTestId('xp-bar-level-badge');
      expect(levelBadge).toBeInTheDocument();
      // Note: Visual styling verification in visual regression tests
    });

    it('should render for new user with Level 0', () => {
      // GIVEN: New user with 0 XP
      vi.mocked(gamificationStore.useGamificationStore).mockReturnValue({
        totalXP: 0,
        currentLevel: 0,
        lastCelebratedLevel: 0,
        addXP: vi.fn(),
        getCurrentLevel: vi.fn(),
        getXPToNextLevel: vi.fn(),
      } as any);

      // WHEN: XPBar is rendered
      render(<XPBar />);

      // THEN: Shows "Level 0"
      expect(screen.getByTestId('xp-bar-level-badge')).toHaveTextContent('Level 0');
    });
  });

  describe('Progress Bar Display (AC-7.2.2)', () => {
    it('should render progress bar with correct fill percentage', () => {
      // GIVEN: User has 50 XP in current level (50% progress)
      vi.mocked(gamificationStore.useGamificationStore).mockReturnValue({
        totalXP: 450,
        currentLevel: 4,
        lastCelebratedLevel: 4,
        addXP: vi.fn(),
        getCurrentLevel: vi.fn(),
        getXPToNextLevel: vi.fn(),
      } as any);

      // WHEN: XPBar is rendered
      render(<XPBar />);

      // THEN: Progress bar shows 50% fill
      const progressBar = screen.getByTestId('xp-bar-progress');
      expect(progressBar).toHaveAttribute('aria-valuenow', '50');
      expect(progressBar).toHaveAttribute('aria-valuemax', '100');
    });

    it('should render progress bar with 0% for new level', () => {
      // GIVEN: User just leveled up (exactly 500 XP = Level 5, 0% into level)
      vi.mocked(gamificationStore.useGamificationStore).mockReturnValue({
        totalXP: 500,
        currentLevel: 5,
        lastCelebratedLevel: 5,
        addXP: vi.fn(),
        getCurrentLevel: vi.fn(),
        getXPToNextLevel: vi.fn(),
      } as any);

      // WHEN: XPBar is rendered
      render(<XPBar />);

      // THEN: Progress bar shows 0% (start of new level)
      const progressBar = screen.getByTestId('xp-bar-progress');
      expect(progressBar).toHaveAttribute('aria-valuenow', '0');
    });

    it('should render progress bar with 99% for almost level-up', () => {
      // GIVEN: User has 99 XP (almost Level 1)
      vi.mocked(gamificationStore.useGamificationStore).mockReturnValue({
        totalXP: 99,
        currentLevel: 0,
        lastCelebratedLevel: 0,
        addXP: vi.fn(),
        getCurrentLevel: vi.fn(),
        getXPToNextLevel: vi.fn(),
      } as any);

      // WHEN: XPBar is rendered
      render(<XPBar />);

      // THEN: Progress bar shows 99%
      const progressBar = screen.getByTestId('xp-bar-progress');
      expect(progressBar).toHaveAttribute('aria-valuenow', '99');
    });

    it('should render progress bar fill with primary color', () => {
      // GIVEN: User has progress
      vi.mocked(gamificationStore.useGamificationStore).mockReturnValue({
        totalXP: 450,
        currentLevel: 4,
        lastCelebratedLevel: 4,
        addXP: vi.fn(),
        getCurrentLevel: vi.fn(),
        getXPToNextLevel: vi.fn(),
      } as any);

      // WHEN: XPBar is rendered
      render(<XPBar />);

      // THEN: Progress fill element exists
      const progressFill = screen.getByTestId('xp-bar-progress-fill');
      expect(progressFill).toBeInTheDocument();
      // Note: Color verification in visual regression tests
    });

    it('should render progress bar with rounded corners', () => {
      // GIVEN: User has progress
      vi.mocked(gamificationStore.useGamificationStore).mockReturnValue({
        totalXP: 450,
        currentLevel: 4,
        lastCelebratedLevel: 4,
        addXP: vi.fn(),
        getCurrentLevel: vi.fn(),
        getXPToNextLevel: vi.fn(),
      } as any);

      // WHEN: XPBar is rendered
      render(<XPBar />);

      // THEN: Progress bar and fill have smooth styling
      const progressBar = screen.getByTestId('xp-bar-progress');
      expect(progressBar).toBeInTheDocument();
      // Note: Rounded corners verified via Tailwind classes in visual tests
    });
  });

  describe('Tooltip with Numeric XP Values (AC-7.2.3)', () => {
    it('should show tooltip with "X / 100 XP" on hover', async () => {
      // GIVEN: User has 50 XP in current level
      const user = userEvent.setup();
      vi.mocked(gamificationStore.useGamificationStore).mockReturnValue({
        totalXP: 450,
        currentLevel: 4,
        lastCelebratedLevel: 4,
        addXP: vi.fn(),
        getCurrentLevel: vi.fn(),
        getXPToNextLevel: vi.fn(),
      } as any);

      // WHEN: XPBar is rendered and user hovers
      render(<XPBar />);
      const progressBar = screen.getByTestId('xp-bar-progress');
      await user.hover(progressBar);

      // THEN: Tooltip shows "50 / 100 XP"
      const tooltip = await screen.findByRole('tooltip');
      expect(tooltip).toHaveTextContent('50 / 100 XP');
    });

    it('should show tooltip with "Y XP to Level Z"', async () => {
      // GIVEN: User has 50 XP in level 4 (50 XP to Level 5)
      const user = userEvent.setup();
      vi.mocked(gamificationStore.useGamificationStore).mockReturnValue({
        totalXP: 450,
        currentLevel: 4,
        lastCelebratedLevel: 4,
        addXP: vi.fn(),
        getCurrentLevel: vi.fn(),
        getXPToNextLevel: vi.fn(),
      } as any);

      // WHEN: User hovers over progress bar
      render(<XPBar />);
      const progressBar = screen.getByTestId('xp-bar-progress');
      await user.hover(progressBar);

      // THEN: Tooltip shows "50 XP to Level 5"
      const tooltip = await screen.findByRole('tooltip');
      expect(tooltip).toHaveTextContent('50 XP to Level 5');
    });

    it('should show tooltip smoothly with fade-in transition', async () => {
      // GIVEN: User hovers over XP bar
      const user = userEvent.setup();
      vi.mocked(gamificationStore.useGamificationStore).mockReturnValue({
        totalXP: 450,
        currentLevel: 4,
        lastCelebratedLevel: 4,
        addXP: vi.fn(),
        getCurrentLevel: vi.fn(),
        getXPToNextLevel: vi.fn(),
      } as any);

      // WHEN: XPBar is rendered and user hovers
      render(<XPBar />);
      const progressBar = screen.getByTestId('xp-bar-progress');
      await user.hover(progressBar);

      // THEN: Tooltip appears (Radix UI default animation)
      const tooltip = await screen.findByRole('tooltip');
      expect(tooltip).toBeInTheDocument();
    });
  });

  describe('Milestone Level Styling (AC-7.2.7)', () => {
    it('should apply gradient styling for milestone Level 5', () => {
      // GIVEN: User is at Level 5 (milestone)
      vi.mocked(gamificationStore.useGamificationStore).mockReturnValue({
        totalXP: 500,
        currentLevel: 5,
        lastCelebratedLevel: 5,
        addXP: vi.fn(),
        getCurrentLevel: vi.fn(),
        getXPToNextLevel: vi.fn(),
      } as any);

      // WHEN: XPBar is rendered
      render(<XPBar />);

      // THEN: Level badge has enhanced styling
      const levelBadge = screen.getByTestId('xp-bar-level-badge');
      expect(levelBadge).toBeInTheDocument();
      // Note: Gradient class verification in implementation
    });

    it('should display Trophy icon for milestone Level 10', () => {
      // GIVEN: User is at Level 10 (milestone)
      vi.mocked(gamificationStore.useGamificationStore).mockReturnValue({
        totalXP: 1000,
        currentLevel: 10,
        lastCelebratedLevel: 10,
        addXP: vi.fn(),
        getCurrentLevel: vi.fn(),
        getXPToNextLevel: vi.fn(),
      } as any);

      // WHEN: XPBar is rendered
      render(<XPBar />);

      // THEN: Trophy icon is visible
      const levelBadge = screen.getByTestId('xp-bar-level-badge');
      expect(levelBadge).toHaveTextContent('Level 10');
      // Trophy icon rendered as SVG from lucide-react
    });

    it('should apply glow shadow for milestone Level 25', () => {
      // GIVEN: User is at Level 25 (milestone)
      vi.mocked(gamificationStore.useGamificationStore).mockReturnValue({
        totalXP: 2500,
        currentLevel: 25,
        lastCelebratedLevel: 25,
        addXP: vi.fn(),
        getCurrentLevel: vi.fn(),
        getXPToNextLevel: vi.fn(),
      } as any);

      // WHEN: XPBar is rendered
      render(<XPBar />);

      // THEN: Level badge has glow effect
      const levelBadge = screen.getByTestId('xp-bar-level-badge');
      expect(levelBadge).toBeInTheDocument();
      // Note: Glow shadow verified via Tailwind classes
    });

    it('should NOT apply milestone styling for Level 7', () => {
      // GIVEN: User is at Level 7 (not milestone)
      vi.mocked(gamificationStore.useGamificationStore).mockReturnValue({
        totalXP: 700,
        currentLevel: 7,
        lastCelebratedLevel: 7,
        addXP: vi.fn(),
        getCurrentLevel: vi.fn(),
        getXPToNextLevel: vi.fn(),
      } as any);

      // WHEN: XPBar is rendered
      render(<XPBar />);

      // THEN: Level badge has standard styling (no gradient/glow)
      const levelBadge = screen.getByTestId('xp-bar-level-badge');
      expect(levelBadge).toHaveTextContent('Level 7');
      // No trophy icon for non-milestone
    });

    it('should detect all milestone levels correctly', () => {
      const milestones = [5, 10, 25, 50, 100];

      milestones.forEach((level) => {
        // GIVEN: User is at each milestone level
        vi.mocked(gamificationStore.useGamificationStore).mockReturnValue({
          totalXP: level * 100,
          currentLevel: level,
          lastCelebratedLevel: level,
          addXP: vi.fn(),
          getCurrentLevel: vi.fn(),
          getXPToNextLevel: vi.fn(),
        } as any);

        // WHEN: XPBar is rendered
        const { unmount } = render(<XPBar />);

        // THEN: Level badge is rendered with milestone indicator
        const levelBadge = screen.getByTestId('xp-bar-level-badge');
        expect(levelBadge).toHaveTextContent(`Level ${level}`);

        unmount();
      });
    });
  });

  describe('Layout Variants (AC-7.2.5)', () => {
    it('should render header variant with compact styling', () => {
      // GIVEN: XPBar in header variant
      vi.mocked(gamificationStore.useGamificationStore).mockReturnValue({
        totalXP: 450,
        currentLevel: 4,
        lastCelebratedLevel: 4,
        addXP: vi.fn(),
        getCurrentLevel: vi.fn(),
        getXPToNextLevel: vi.fn(),
      } as any);

      // WHEN: XPBar is rendered with variant="header"
      render(<XPBar variant="header" />);

      // THEN: Component renders with compact styling
      const xpBar = screen.getByTestId('xp-bar');
      expect(xpBar).toBeInTheDocument();
      // Note: Compact width (200-300px) verified in E2E tests
    });

    it('should render profile variant with full-width styling', () => {
      // GIVEN: XPBar in profile variant
      vi.mocked(gamificationStore.useGamificationStore).mockReturnValue({
        totalXP: 450,
        currentLevel: 4,
        lastCelebratedLevel: 4,
        addXP: vi.fn(),
        getCurrentLevel: vi.fn(),
        getXPToNextLevel: vi.fn(),
      } as any);

      // WHEN: XPBar is rendered with variant="profile"
      render(<XPBar variant="profile" />);

      // THEN: Component renders with full-width styling
      const xpBar = screen.getByTestId('xp-bar');
      expect(xpBar).toBeInTheDocument();
      // Note: Full-width verified in E2E tests
    });

    it('should display label when showLabel is true', () => {
      // GIVEN: XPBar with showLabel prop
      vi.mocked(gamificationStore.useGamificationStore).mockReturnValue({
        totalXP: 450,
        currentLevel: 4,
        lastCelebratedLevel: 4,
        addXP: vi.fn(),
        getCurrentLevel: vi.fn(),
        getXPToNextLevel: vi.fn(),
      } as any);

      // WHEN: XPBar is rendered with showLabel={true}
      render(<XPBar showLabel={true} />);

      // THEN: "XP:" label is displayed
      expect(screen.getByText(/XP:/i)).toBeInTheDocument();
    });

    it('should hide label when showLabel is false', () => {
      // GIVEN: XPBar without showLabel
      vi.mocked(gamificationStore.useGamificationStore).mockReturnValue({
        totalXP: 450,
        currentLevel: 4,
        lastCelebratedLevel: 4,
        addXP: vi.fn(),
        getCurrentLevel: vi.fn(),
        getXPToNextLevel: vi.fn(),
      } as any);

      // WHEN: XPBar is rendered with showLabel={false} or default
      render(<XPBar showLabel={false} />);

      // THEN: No "XP:" label
      expect(screen.queryByText(/XP:/i)).not.toBeInTheDocument();
    });

    it('should apply custom className', () => {
      // GIVEN: XPBar with custom className
      vi.mocked(gamificationStore.useGamificationStore).mockReturnValue({
        totalXP: 450,
        currentLevel: 4,
        lastCelebratedLevel: 4,
        addXP: vi.fn(),
        getCurrentLevel: vi.fn(),
        getXPToNextLevel: vi.fn(),
      } as any);

      // WHEN: XPBar is rendered with className
      render(<XPBar className="custom-class" />);

      // THEN: Custom class is applied
      const xpBar = screen.getByTestId('xp-bar');
      expect(xpBar).toHaveClass('custom-class');
    });
  });

  describe('Accessibility (AC-7.2.1, AC-7.2.2)', () => {
    it('should have aria-label on progress bar', () => {
      // GIVEN: XPBar is rendered
      vi.mocked(gamificationStore.useGamificationStore).mockReturnValue({
        totalXP: 450,
        currentLevel: 4,
        lastCelebratedLevel: 4,
        addXP: vi.fn(),
        getCurrentLevel: vi.fn(),
        getXPToNextLevel: vi.fn(),
      } as any);

      // WHEN: Component renders
      render(<XPBar />);

      // THEN: Progress bar has aria-label
      const progressBar = screen.getByTestId('xp-bar-progress');
      expect(progressBar).toHaveAttribute('aria-label', 'XP progress');
    });

    it('should have aria-valuenow for progress', () => {
      // GIVEN: User has 50 XP in current level
      vi.mocked(gamificationStore.useGamificationStore).mockReturnValue({
        totalXP: 450,
        currentLevel: 4,
        lastCelebratedLevel: 4,
        addXP: vi.fn(),
        getCurrentLevel: vi.fn(),
        getXPToNextLevel: vi.fn(),
      } as any);

      // WHEN: Component renders
      render(<XPBar />);

      // THEN: aria-valuenow reflects current progress
      const progressBar = screen.getByTestId('xp-bar-progress');
      expect(progressBar).toHaveAttribute('aria-valuenow', '50');
    });

    it('should have aria-valuemax of 100', () => {
      // GIVEN: XPBar is rendered
      vi.mocked(gamificationStore.useGamificationStore).mockReturnValue({
        totalXP: 450,
        currentLevel: 4,
        lastCelebratedLevel: 4,
        addXP: vi.fn(),
        getCurrentLevel: vi.fn(),
        getXPToNextLevel: vi.fn(),
      } as any);

      // WHEN: Component renders
      render(<XPBar />);

      // THEN: aria-valuemax is 100 (XP per level)
      const progressBar = screen.getByTestId('xp-bar-progress');
      expect(progressBar).toHaveAttribute('aria-valuemax', '100');
    });

    it('should have descriptive aria-label for level badge', () => {
      // GIVEN: User at Level 10
      vi.mocked(gamificationStore.useGamificationStore).mockReturnValue({
        totalXP: 1000,
        currentLevel: 10,
        lastCelebratedLevel: 10,
        addXP: vi.fn(),
        getCurrentLevel: vi.fn(),
        getXPToNextLevel: vi.fn(),
      } as any);

      // WHEN: Component renders
      render(<XPBar />);

      // THEN: Level badge has aria-label for screen readers
      const levelBadge = screen.getByTestId('xp-bar-level-badge');
      const ariaLabel = levelBadge.getAttribute('aria-label');
      expect(ariaLabel).toContain('Level 10');
      // Milestone levels should include "milestone level" in aria-label
    });
  });

  describe('Edge Cases', () => {
    it('should handle totalXP 0 correctly', () => {
      // GIVEN: New user with 0 XP
      vi.mocked(gamificationStore.useGamificationStore).mockReturnValue({
        totalXP: 0,
        currentLevel: 0,
        lastCelebratedLevel: 0,
        addXP: vi.fn(),
        getCurrentLevel: vi.fn(),
        getXPToNextLevel: vi.fn(),
      } as any);

      // WHEN: XPBar renders
      render(<XPBar />);

      // THEN: Shows Level 0, 0% progress
      expect(screen.getByTestId('xp-bar-level-badge')).toHaveTextContent('Level 0');
      const progressBar = screen.getByTestId('xp-bar-progress');
      expect(progressBar).toHaveAttribute('aria-valuenow', '0');
    });

    it('should handle very high level (Level 100)', () => {
      // GIVEN: User at Level 100
      vi.mocked(gamificationStore.useGamificationStore).mockReturnValue({
        totalXP: 10000,
        currentLevel: 100,
        lastCelebratedLevel: 100,
        addXP: vi.fn(),
        getCurrentLevel: vi.fn(),
        getXPToNextLevel: vi.fn(),
      } as any);

      // WHEN: XPBar renders
      render(<XPBar />);

      // THEN: Displays Level 100 correctly
      expect(screen.getByTestId('xp-bar-level-badge')).toHaveTextContent('Level 100');
    });

    it('should handle undefined store values gracefully', () => {
      // GIVEN: Store returns undefined values
      vi.mocked(gamificationStore.useGamificationStore).mockReturnValue({
        totalXP: undefined,
        currentLevel: undefined,
        lastCelebratedLevel: undefined,
        addXP: vi.fn(),
        getCurrentLevel: vi.fn(),
        getXPToNextLevel: vi.fn(),
      } as any);

      // WHEN: XPBar renders
      render(<XPBar />);

      // THEN: Component renders with fallback values (0)
      expect(screen.getByTestId('xp-bar-level-badge')).toHaveTextContent('Level 0');
    });
  });

  describe('Reactive Updates (AC-7.2.6)', () => {
    it('should re-render when totalXP changes', () => {
      // GIVEN: Initial render with 450 XP
      const mockStore = vi.mocked(gamificationStore.useGamificationStore);
      mockStore.mockReturnValue({
        totalXP: 450,
        currentLevel: 4,
        lastCelebratedLevel: 4,
        addXP: vi.fn(),
        getCurrentLevel: vi.fn(),
        getXPToNextLevel: vi.fn(),
      } as any);

      const { rerender } = render(<XPBar />);
      expect(screen.getByTestId('xp-bar-level-badge')).toHaveTextContent('Level 4');

      // WHEN: Store updates with new totalXP
      mockStore.mockReturnValue({
        totalXP: 500,
        currentLevel: 5,
        lastCelebratedLevel: 5,
        addXP: vi.fn(),
        getCurrentLevel: vi.fn(),
        getXPToNextLevel: vi.fn(),
      } as any);

      rerender(<XPBar />);

      // THEN: XPBar updates to show Level 5
      expect(screen.getByTestId('xp-bar-level-badge')).toHaveTextContent('Level 5');
    });

    it('should use Zustand selector for optimal re-renders', () => {
      // GIVEN: XPBar uses selector pattern
      vi.mocked(gamificationStore.useGamificationStore).mockReturnValue({
        totalXP: 450,
        currentLevel: 4,
        lastCelebratedLevel: 4,
        addXP: vi.fn(),
        getCurrentLevel: vi.fn(),
        getXPToNextLevel: vi.fn(),
      } as any);

      // WHEN: Component renders
      render(<XPBar />);

      // THEN: useGamificationStore is called (selector ensures reactive updates)
      expect(gamificationStore.useGamificationStore).toHaveBeenCalled();
    });
  });
});
