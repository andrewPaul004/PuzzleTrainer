/**
 * Unit tests for MobileNav component
 * Story: 1-3-core-layout-components
 * AC2: Mobile (<1024px) displays bottom tab navigation with items (Dashboard, Train, Assessment, Progress, Profile)
 * AC4: Active navigation state clearly indicated with primary color highlight (#8b5cf6)
 * AC7: Touch targets minimum 44x44px on mobile for accessibility
 * AC8: Navigation items match specification: Dashboard, Train, Assessment, Progress, Achievements, Profile
 *
 * Story 7.5: Added Achievements tab
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { MobileNav } from '@/components/layout/mobile-nav';

// Mock Next.js navigation
vi.mock('next/navigation', () => ({
  usePathname: () => '/train',
}));

// Mock stores (Story 7.5: MobileNav uses stores)
vi.mock('@/lib/stores/user-store', () => ({
  useUserStore: () => ({
    currentUser: { id: 'test-user', name: 'Test User', isGuest: false },
  }),
}));

describe('MobileNav Component', () => {
  describe('AC2: Mobile bottom navigation structure', () => {
    it('[P1] should render all 6 navigation items', () => {
      render(<MobileNav />);
      expect(screen.getByRole('link', { name: /Dashboard/i })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /Train/i })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /Assessment/i })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /Progress/i })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /Achievements/i })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /Profile/i })).toBeInTheDocument();
    });

    it('[P1] should render icons for each navigation item', () => {
      render(<MobileNav />);
      const nav = screen.getByRole('navigation');
      // Should have 6 icons (one per tab) - Story 7.5: Added Achievements
      const icons = nav.querySelectorAll('svg');
      expect(icons).toHaveLength(6);
    });

    it('[P1] should be fixed at bottom of viewport', () => {
      const { container } = render(<MobileNav />);
      const nav = container.firstChild as HTMLElement;

      // Should have fixed positioning classes
      expect(nav.className).toMatch(/fixed.*bottom-0|sticky.*bottom-0/);
    });
  });

  describe('AC4: Active navigation state', () => {
    it('[P1] should highlight active tab with primary color', () => {
      render(<MobileNav />);
      const trainLink = screen.getByRole('link', { name: /Train/i });

      // Active link should have primary color
      expect(trainLink.className).toMatch(/text-primary|text-\[#8b5cf6\]/);
    });
  });

  describe('AC7: Touch target accessibility', () => {
    it('[P0] should have minimum 44x44px touch targets', () => {
      render(<MobileNav />);
      const navLinks = screen.getAllByRole('link');

      navLinks.forEach(link => {
        const styles = window.getComputedStyle(link);
        const height = parseInt(styles.height || '0');
        const width = parseInt(styles.width || '0');
        const minSize = parseInt(styles.minHeight || styles.minWidth || '0');

        // Touch target should be at least 44px (accounting for padding/classes)
        // We check className for h-11 (44px) or h-12 (48px) or larger
        expect(link.className).toMatch(/h-11|h-12|h-14|h-16|min-h-\[44px\]|min-h-\[48px\]/);
      });
    });
  });

  describe('AC8: Navigation items specification', () => {
    it('[P1] should have exactly 6 navigation items in correct order', () => {
      render(<MobileNav />);
      const navLinks = screen.getAllByRole('link');

      expect(navLinks).toHaveLength(6);
      expect(navLinks[0]).toHaveAccessibleName(/Dashboard/i);
      expect(navLinks[1]).toHaveAccessibleName(/Train/i);
      expect(navLinks[2]).toHaveAccessibleName(/Assessment/i);
      expect(navLinks[3]).toHaveAccessibleName(/Progress/i);
      expect(navLinks[4]).toHaveAccessibleName(/Achievements/i);
      expect(navLinks[5]).toHaveAccessibleName(/Profile/i);
    });
  });

  describe('Responsive behavior', () => {
    it('[P1] should only be visible on mobile breakpoint (<1024px)', () => {
      const { container } = render(<MobileNav />);
      const nav = container.firstChild as HTMLElement;

      // Should have lg:hidden class to hide on desktop
      expect(nav.className).toContain('lg:hidden');
    });
  });

  describe('Accessibility', () => {
    it('[P1] should have navigation landmark', () => {
      render(<MobileNav />);
      const nav = screen.getByRole('navigation');
      expect(nav).toBeInTheDocument();
    });

    it('[P2] should have aria-label for navigation', () => {
      render(<MobileNav />);
      const nav = screen.getByRole('navigation');
      expect(nav).toHaveAttribute('aria-label');
    });
  });
});
