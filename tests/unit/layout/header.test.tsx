/**
 * Unit tests for Header component
 * Story: 1-3-core-layout-components
 * AC1: Desktop (1024px+) displays top header with logo, navigation links, XP bar placeholder, and user avatar placeholder
 * AC4: Active navigation state clearly indicated with primary color highlight (#8b5cf6)
 * AC8: Navigation items match specification: Dashboard, Train, Progress, Profile
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { Header } from '@/components/layout/header';

// Mock Next.js navigation
vi.mock('next/navigation', () => ({
  usePathname: () => '/dashboard',
}));

describe('Header Component', () => {
  describe('AC1: Desktop header structure', () => {
    it('[P1] should render logo', () => {
      render(<Header />);
      const logo = screen.getByText(/PuzzleTrainer/i);
      expect(logo).toBeInTheDocument();
    });

    it('[P1] should render all navigation links', () => {
      render(<Header />);
      expect(screen.getByRole('link', { name: 'Dashboard' })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Train' })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Progress' })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Profile' })).toBeInTheDocument();
    });

    it('[P1] should render XP bar placeholder', () => {
      render(<Header />);
      const xpPlaceholder = screen.getByText(/XP:/i);
      expect(xpPlaceholder).toBeInTheDocument();
    });

    it('[P1] should render user avatar placeholder', () => {
      render(<Header />);
      const avatar = screen.getByRole('img', { name: /User avatar/i });
      expect(avatar).toBeInTheDocument();
    });
  });

  describe('AC4: Active navigation state', () => {
    it('[P1] should highlight active navigation link with primary color', () => {
      render(<Header />);
      const dashboardLink = screen.getByRole('link', { name: /Dashboard/i });

      // Check for primary color class or style
      expect(dashboardLink.className).toMatch(/text-primary|text-\[#8b5cf6\]/);
    });
  });

  describe('AC8: Navigation items specification', () => {
    it('[P1] should have exactly 4 navigation items in correct order', () => {
      render(<Header />);
      const navLinks = screen.getAllByRole('link');
      const navItems = navLinks.filter(link =>
        ['Dashboard', 'Train', 'Progress', 'Profile'].includes(link.textContent || '')
      );

      expect(navItems).toHaveLength(4);
      expect(navItems[0]).toHaveTextContent('Dashboard');
      expect(navItems[1]).toHaveTextContent('Train');
      expect(navItems[2]).toHaveTextContent('Progress');
      expect(navItems[3]).toHaveTextContent('Profile');
    });
  });

  describe('Responsive behavior', () => {
    it('[P1] should only be visible on desktop breakpoint (≥1024px)', () => {
      const { container } = render(<Header />);
      const header = container.firstChild as HTMLElement;

      // Should have classes that hide on mobile and show on desktop
      expect(header.className).toMatch(/hidden.*lg:flex|lg:block/);
    });
  });

  describe('Accessibility', () => {
    it('[P1] should have semantic header element', () => {
      const { container } = render(<Header />);
      const header = container.querySelector('header');
      expect(header).toBeInTheDocument();
    });

    it('[P2] should have navigation landmark', () => {
      render(<Header />);
      const nav = screen.getByRole('navigation');
      expect(nav).toBeInTheDocument();
    });
  });
});
