/**
 * Component Tests: Profile Page XP Bar Integration
 * Story 7.2 Task 6: Integrate XPBar into Profile Section
 *
 * Tests XPBar component display and behavior in profile page context.
 * Validates mobile-specific layout, full-width styling, and label display.
 *
 * ATDD Phase: RED - These tests are expected to FAIL until Task 6 is complete.
 */

import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import ProfilePage from '@/app/(main)/profile/page';

// Mock gamificationStore
vi.mock('@/lib/stores/gamification-store', () => ({
  useGamificationStore: vi.fn((selector) => {
    const state = {
      totalXP: 450, // Mid-level XP (Level 4, 50% through)
      currentLevel: 4,
    };
    return selector ? selector(state) : state;
  }),
}));

// Mock Framer Motion to avoid animation issues in tests
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  },
}));

describe('Profile Page - XP Bar Integration (Task 6)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render XPBar component in profile page', () => {
    // GIVEN: User navigates to profile page
    // WHEN: ProfilePage renders
    render(<ProfilePage />);

    // THEN: XPBar is present in the page
    const xpBar = screen.getByTestId('xp-bar');
    expect(xpBar).toBeInTheDocument();
  });

  it('should display XPBar with profile variant', () => {
    // GIVEN: User is on profile page
    // WHEN: Page renders
    render(<ProfilePage />);

    // THEN: XPBar uses full-width styling (profile variant)
    const xpBar = screen.getByTestId('xp-bar');
    expect(xpBar).toHaveClass('w-full'); // Profile variant should have full width
  });

  it('should show XP label in profile variant', () => {
    // GIVEN: User is viewing profile
    // WHEN: XPBar renders in profile context
    render(<ProfilePage />);

    // THEN: "XP:" label is visible
    expect(screen.getByText(/XP:/i)).toBeInTheDocument();
  });

  it('should display level badge in profile context', () => {
    // GIVEN: User is on profile page with Level 4
    // WHEN: Page renders
    render(<ProfilePage />);

    // THEN: Level badge shows current level
    const levelBadge = screen.getByTestId('xp-bar-level-badge');
    expect(levelBadge).toBeInTheDocument();
    expect(levelBadge).toHaveTextContent('Level 4');
  });

  it('should render within a Card component for proper mobile layout', () => {
    // GIVEN: User is on mobile viewport
    // WHEN: Profile page renders
    const { container } = render(<ProfilePage />);

    // THEN: XPBar is contained within a Card structure
    const card = container.querySelector('[role="region"]') || container.querySelector('.card');
    expect(card).toBeInTheDocument();
  });

  it('should display progress bar in profile context', () => {
    // GIVEN: User has 450 XP (50% through Level 4)
    // WHEN: Profile page renders
    render(<ProfilePage />);

    // THEN: Progress bar is visible
    const progressBar = screen.getByTestId('xp-bar-progress');
    expect(progressBar).toBeInTheDocument();

    // AND: Progress shows 50% (450 XP = Level 4 + 50 XP in level)
    expect(progressBar).toHaveAttribute('aria-valuenow', '50');
  });

  it('should be visible on mobile viewports', () => {
    // GIVEN: Mobile viewport (375px)
    // WHEN: Profile page renders
    render(<ProfilePage />);

    // THEN: XPBar is present (visibility classes tested in E2E)
    const xpBar = screen.getByTestId('xp-bar');
    expect(xpBar).toBeInTheDocument();
  });

  it('should not have header variant width constraints', () => {
    // GIVEN: Profile variant should span full width
    // WHEN: Page renders
    render(<ProfilePage />);

    // THEN: XPBar does NOT have header width class (w-[200px] lg:w-[280px])
    const xpBar = screen.getByTestId('xp-bar');
    expect(xpBar).not.toHaveClass('w-[200px]');
    expect(xpBar).not.toHaveClass('lg:w-[280px]');
  });
});
