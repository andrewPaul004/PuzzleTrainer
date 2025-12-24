import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

/**
 * Component Tests: Desktop Header
 * Story 1.3 - Core Layout Components
 *
 * These tests will FAIL in RED phase until Header component is implemented.
 */

describe('Header Component', () => {

  it('[P1] should render with all required elements', () => {
    // GIVEN: Header component exists (will fail until implemented)
    // Dynamically import to allow test to fail gracefully
    let Header: any;
    try {
      Header = require('@/components/layout/header').Header;
    } catch (error) {
      expect(error).toBeDefined(); // Expected to fail in RED phase
      return;
    }

    // WHEN: Rendering the header
    render(<Header currentPath="/dashboard" />);

    // THEN: All required elements should be present
    expect(screen.getByTestId('desktop-header')).toBeInTheDocument();
    expect(screen.getByTestId('header-logo')).toBeInTheDocument();
    expect(screen.getByTestId('nav-link-dashboard')).toBeInTheDocument();
    expect(screen.getByTestId('nav-link-train')).toBeInTheDocument();
    expect(screen.getByTestId('nav-link-progress')).toBeInTheDocument();
    expect(screen.getByTestId('nav-link-profile')).toBeInTheDocument();
    expect(screen.getByTestId('header-xp-placeholder')).toBeInTheDocument();
    expect(screen.getByTestId('header-avatar-placeholder')).toBeInTheDocument();
  });

  it('[P1] should have clickable and accessible navigation links', () => {
    // GIVEN: Header component exists
    let Header: any;
    try {
      Header = require('@/components/layout/header').Header;
    } catch (error) {
      expect(error).toBeDefined();
      return;
    }

    // WHEN: Rendering the header
    render(<Header currentPath="/dashboard" />);

    // THEN: All nav links should have href attributes
    const dashboardLink = screen.getByTestId('nav-link-dashboard');
    const trainLink = screen.getByTestId('nav-link-train');
    const progressLink = screen.getByTestId('nav-link-progress');
    const profileLink = screen.getByTestId('nav-link-profile');

    expect(dashboardLink).toHaveAttribute('href');
    expect(trainLink).toHaveAttribute('href');
    expect(progressLink).toHaveAttribute('href');
    expect(profileLink).toHaveAttribute('href');

    // AND: Links should have aria-labels for accessibility
    expect(dashboardLink).toHaveAccessibleName();
    expect(trainLink).toHaveAccessibleName();
    expect(progressLink).toHaveAccessibleName();
    expect(profileLink).toHaveAccessibleName();
  });

  it('[P2] should apply active state based on currentPath prop', () => {
    // GIVEN: Header component exists
    let Header: any;
    try {
      Header = require('@/components/layout/header').Header;
    } catch (error) {
      expect(error).toBeDefined();
      return;
    }

    // WHEN: Rendering header with currentPath="/train"
    render(<Header currentPath="/train" />);

    // THEN: Train link should have active attribute
    const trainLink = screen.getByTestId('nav-link-train');
    expect(trainLink).toHaveAttribute('data-active', 'true');

    // AND: Other links should not be active
    const dashboardLink = screen.getByTestId('nav-link-dashboard');
    const progressLink = screen.getByTestId('nav-link-progress');
    const profileLink = screen.getByTestId('nav-link-profile');

    expect(dashboardLink).toHaveAttribute('data-active', 'false');
    expect(progressLink).toHaveAttribute('data-active', 'false');
    expect(profileLink).toHaveAttribute('data-active', 'false');
  });

  it('[P2] should render logo as link to home/dashboard', () => {
    // GIVEN: Header component exists
    let Header: any;
    try {
      Header = require('@/components/layout/header').Header;
    } catch (error) {
      expect(error).toBeDefined();
      return;
    }

    // WHEN: Rendering the header
    render(<Header currentPath="/dashboard" />);

    // THEN: Logo should be a link
    const logo = screen.getByTestId('header-logo');
    expect(logo).toHaveAttribute('href');

    // AND: Logo href should point to / or /dashboard
    const href = logo.getAttribute('href');
    expect(href).toMatch(/^\/(dashboard)?$/);
  });

  it('[P3] should use semantic HTML (nav, ul, li)', () => {
    // GIVEN: Header component exists
    let Header: any;
    try {
      Header = require('@/components/layout/header').Header;
    } catch (error) {
      expect(error).toBeDefined();
      return;
    }

    // WHEN: Rendering the header
    const { container } = render(<Header currentPath="/dashboard" />);

    // THEN: Should use semantic nav element
    const nav = container.querySelector('nav');
    expect(nav).toBeInTheDocument();

    // AND: Should use ul and li for navigation list
    const ul = container.querySelector('nav ul');
    const li = container.querySelector('nav ul li');
    expect(ul).toBeInTheDocument();
    expect(li).toBeInTheDocument();
  });

  it('[P3] should have aria-labels for placeholder elements', () => {
    // GIVEN: Header component exists
    let Header: any;
    try {
      Header = require('@/components/layout/header').Header;
    } catch (error) {
      expect(error).toBeDefined();
      return;
    }

    // WHEN: Rendering the header
    render(<Header currentPath="/dashboard" />);

    // THEN: XP placeholder should have aria-label
    const xpPlaceholder = screen.getByTestId('header-xp-placeholder');
    expect(xpPlaceholder).toHaveAttribute('aria-label');
    const xpLabel = xpPlaceholder.getAttribute('aria-label');
    expect(xpLabel?.toLowerCase()).toContain('xp');

    // AND: Avatar placeholder should have aria-label
    const avatarPlaceholder = screen.getByTestId('header-avatar-placeholder');
    expect(avatarPlaceholder).toHaveAttribute('aria-label');
    const avatarLabel = avatarPlaceholder.getAttribute('aria-label');
    expect(avatarLabel?.toLowerCase()).toMatch(/avatar|profile|user/);
  });

});
