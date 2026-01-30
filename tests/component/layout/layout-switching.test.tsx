/**
 * Component tests for layout switching behavior
 * Story: 1-3-core-layout-components
 * Tests Header and MobileNav conditional rendering
 * Priority: P1-P2
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { Header } from '@/components/layout/header';
import { MobileNav } from '@/components/layout/mobile-nav';

// Mock Next.js navigation
vi.mock('next/navigation', () => ({
  usePathname: () => '/dashboard',
}));

// Mock sonner toast
vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

// Mock useOnlineStatus hook
vi.mock('@/hooks/use-online-status', () => ({
  useOnlineStatus: () => true, // Default to online in tests
}));

// Mock stores (Story 7.5: Header and MobileNav now use stores)
vi.mock('@/lib/stores/user-store', () => ({
  useUserStore: () => ({
    currentUser: { id: 'test-user', name: 'Test User', isGuest: false },
  }),
}));

vi.mock('@/lib/stores/gamification-store', () => ({
  useGamificationStore: () => ({
    totalXP: 250,
    currentLevel: 2,
  }),
}));

describe('Layout Switching Component Tests', () => {
  beforeEach(() => {
    // Reset any previous renders
    cleanup();
  });

  afterEach(() => {
    cleanup();
  });

  describe('[P1] Desktop Header Rendering', () => {
    it('should have lg:flex class for desktop visibility', () => {
      const { container } = render(<Header />);
      const header = container.firstChild as HTMLElement;

      // Should be hidden on mobile, visible on desktop
      expect(header.className).toMatch(/hidden.*lg:flex|lg:block/);
    });

    it('should contain all required navigation elements', () => {
      render(<Header />);

      // Logo
      expect(screen.getByText(/PuzzleTrainer/i)).toBeInTheDocument();

      // All 5 nav text links (Story 7.5: Added Assessment)
      expect(screen.getByRole('link', { name: 'Dashboard' })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Train' })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Assessment' })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Progress' })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Profile' })).toBeInTheDocument();

      // Story 7.5: Achievements icon link
      expect(screen.getByRole('link', { name: 'Achievements' })).toBeInTheDocument();

      // XP placeholder
      expect(screen.getByText(/XP:/i)).toBeInTheDocument();

      // Avatar placeholder
      expect(screen.getByRole('img', { name: /User avatar/i })).toBeInTheDocument();
    });

    it('should use semantic header element', () => {
      const { container } = render(<Header />);
      const header = container.querySelector('header');
      expect(header).toBeInTheDocument();
    });
  });

  describe('[P1] Mobile Navigation Rendering', () => {
    it('should have lg:hidden class for mobile-only visibility', () => {
      const { container } = render(<MobileNav />);
      const nav = container.firstChild as HTMLElement;

      // Should be visible on mobile, hidden on desktop
      expect(nav.className).toContain('lg:hidden');
    });

    it('should be fixed at bottom', () => {
      const { container } = render(<MobileNav />);
      const nav = container.firstChild as HTMLElement;

      // Should have fixed positioning
      expect(nav.className).toMatch(/fixed.*bottom-0/);
    });

    it('should contain all 6 tab items', () => {
      render(<MobileNav />);

      expect(screen.getByRole('link', { name: /Dashboard/i })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /Train/i })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /Assessment/i })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /Progress/i })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /Achievements/i })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /Profile/i })).toBeInTheDocument();
    });

    it('should have navigation landmark with label', () => {
      render(<MobileNav />);
      const nav = screen.getByRole('navigation');
      expect(nav).toBeInTheDocument();
      expect(nav).toHaveAttribute('aria-label', 'Mobile navigation');
    });
  });

  describe('[P2] Complementary Layout Behavior', () => {
    it('should have opposite visibility classes (Header: lg:flex, MobileNav: lg:hidden)', () => {
      const { container: headerContainer } = render(<Header />);
      cleanup();
      const { container: navContainer } = render(<MobileNav />);

      const header = headerContainer.firstChild as HTMLElement;
      const nav = navContainer.firstChild as HTMLElement;

      // Header should show on desktop (lg:)
      expect(header.className).toMatch(/hidden.*lg:flex|lg:block/);

      // MobileNav should hide on desktop (lg:hidden)
      expect(nav.className).toContain('lg:hidden');
    });

    it('should both use same navigation items', () => {
      // Render Header
      render(<Header />);
      const headerLinks = screen.getAllByRole('link');
      const headerNavItems = headerLinks.filter(link =>
        ['Dashboard', 'Train', 'Assessment', 'Progress', 'Profile'].includes(link.textContent || '')
      );

      cleanup();

      // Render MobileNav
      render(<MobileNav />);
      const navLinks = screen.getAllByRole('link');

      // Header has 5 text nav items, MobileNav has 6 items (Story 7.5: Added Achievements to mobile)
      expect(headerNavItems).toHaveLength(5);
      expect(navLinks).toHaveLength(6);

      // Both should have same core item names (plus Achievements icon in header, Achievements tab in mobile)
      const headerNames = headerNavItems.map(link => link.textContent);
      const navNames = navLinks.map(link => link.getAttribute('aria-label'));

      expect(headerNames).toEqual(['Dashboard', 'Train', 'Assessment', 'Progress', 'Profile']);
      expect(navNames).toEqual(['Dashboard', 'Train', 'Assessment', 'Progress', 'Achievements', 'Profile']);
    });
  });

  describe('[P2] Active State Consistency', () => {
    it('should both highlight active item with primary color', () => {
      // Header
      render(<Header />);
      const headerDashboard = screen.getByRole('link', { name: 'Dashboard' });
      expect(headerDashboard.className).toMatch(/text-primary/);

      cleanup();

      // MobileNav
      render(<MobileNav />);
      const navDashboard = screen.getByRole('link', { name: /Dashboard/i });
      expect(navDashboard.className).toMatch(/text-primary/);
    });
  });

  describe('[P2] Accessibility Parity', () => {
    it('should both provide navigation landmarks', () => {
      // Header
      render(<Header />);
      expect(screen.getByRole('navigation')).toBeInTheDocument();

      cleanup();

      // MobileNav
      render(<MobileNav />);
      expect(screen.getByRole('navigation')).toBeInTheDocument();
    });

    it('should both have keyboard-accessible links', () => {
      // Header
      render(<Header />);
      const headerLinks = screen.getAllByRole('link');
      headerLinks.forEach(link => {
        expect(link).toHaveAttribute('href');
      });

      cleanup();

      // MobileNav
      render(<MobileNav />);
      const navLinks = screen.getAllByRole('link');
      navLinks.forEach(link => {
        expect(link).toHaveAttribute('href');
        expect(link).toHaveAttribute('aria-label');
      });
    });
  });
});
