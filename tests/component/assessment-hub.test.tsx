/**
 * Component Tests: Assessment Hub Page
 * Story 5.1: Assessment Hub & Introduction
 *
 * Tests for the Assessment Hub page component rendering and behavior.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRouter } from 'next/navigation';
import AssessmentPage from '@/app/(main)/assessment/page';
import { useUserStore } from '@/lib/stores/user-store';
import * as assessmentHelpers from '@/lib/utils/assessment-helpers';
import type { User } from '@/lib/db';

// Mock Next.js router
vi.mock('next/navigation', () => ({
  useRouter: vi.fn(),
}));

// Mock useLiveQuery
vi.mock('dexie-react-hooks', () => ({
  useLiveQuery: vi.fn((queryFn, deps, defaultValue) => {
    // Return default value for initial render
    return defaultValue;
  }),
}));

describe('AssessmentPage', () => {
  const mockRouter = {
    push: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
  };

  const mockUser: User = {
    id: 'test-user-123',
    email: 'test@example.com',
    displayName: 'Test User',
    createdAt: new Date(),
    lastSyncedAt: new Date(),
    isGuest: false,
    synced: true,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useRouter).mockReturnValue(mockRouter as any);

    // Set up user store with mock user
    useUserStore.setState({
      currentUser: mockUser,
      isAuthenticated: true,
      isGuest: false,
      session: null,
      setUser: vi.fn(),
      setSession: vi.fn(),
      clearUser: vi.fn(),
    });
  });

  it('should render introduction content', () => {
    render(<AssessmentPage />);

    expect(screen.getByText('Skill Assessment')).toBeInTheDocument();
    expect(screen.getByTestId('assessment-intro')).toBeInTheDocument();
    expect(screen.getByText(/Discover your cognitive strengths/i)).toBeInTheDocument();
  });

  it('should display all 4 skill categories', () => {
    render(<AssessmentPage />);

    expect(screen.getByText('Pattern Recognition')).toBeInTheDocument();
    expect(screen.getByText('Color Discrimination')).toBeInTheDocument();
    expect(screen.getByText('Mental Rotation')).toBeInTheDocument();
    expect(screen.getByText('Visual Search')).toBeInTheDocument();
  });

  it('should display estimated time (5-10 minutes)', () => {
    render(<AssessmentPage />);

    expect(screen.getByText(/5-10 minutes/i)).toBeInTheDocument();
  });

  it('should show "Start Assessment" button for new users', async () => {
    // Mock assessment status to return 'none'
    const { useLiveQuery } = await import('dexie-react-hooks');
    vi.mocked(useLiveQuery).mockReturnValue({ status: 'none' as const });

    render(<AssessmentPage />);

    expect(screen.getByTestId('start-assessment-button')).toBeInTheDocument();
    expect(screen.getByText('Start Assessment')).toBeInTheDocument();
  });

  it('should show "Retake Assessment" button with last date for returning users', async () => {
    const lastDate = new Date('2026-01-07T10:00:00Z');

    // Mock assessment status to return 'completed'
    const { useLiveQuery } = await import('dexie-react-hooks');
    vi.mocked(useLiveQuery).mockReturnValue({
      status: 'completed' as const,
      lastDate,
    });

    render(<AssessmentPage />);

    await waitFor(() => {
      expect(screen.getByTestId('retake-assessment-button')).toBeInTheDocument();
      expect(screen.getByText('Retake Assessment')).toBeInTheDocument();
    });
  });

  it('should show "Continue Assessment" button with progress for incomplete', async () => {
    // Mock assessment status to return 'incomplete'
    const { useLiveQuery } = await import('dexie-react-hooks');
    vi.mocked(useLiveQuery).mockReturnValue({
      status: 'incomplete' as const,
      skillsCompleted: ['pattern-recognition', 'color-discrimination'],
    });

    render(<AssessmentPage />);

    await waitFor(() => {
      expect(screen.getByTestId('continue-assessment-button')).toBeInTheDocument();
      expect(screen.getByText('Continue Assessment')).toBeInTheDocument();
    });
  });

  it('should show "Skip for Now" button always', () => {
    render(<AssessmentPage />);

    expect(screen.getByTestId('skip-assessment-button')).toBeInTheDocument();
    expect(screen.getByText('Skip for Now')).toBeInTheDocument();
  });

  it('should navigate to first skill when "Start Assessment" is clicked', async () => {
    const { useLiveQuery } = await import('dexie-react-hooks');
    vi.mocked(useLiveQuery).mockReturnValue({ status: 'none' as const });

    render(<AssessmentPage />);

    const startButton = screen.getByTestId('start-assessment-button');
    await userEvent.click(startButton);

    expect(mockRouter.push).toHaveBeenCalledWith('/assessment/pattern-recognition');
  });

  it('should navigate to /train when "Skip for Now" is clicked', async () => {
    render(<AssessmentPage />);

    const skipButton = screen.getByTestId('skip-assessment-button');
    await userEvent.click(skipButton);

    expect(mockRouter.push).toHaveBeenCalledWith('/train');
  });

  it('should show progress indicator for incomplete assessment', async () => {
    const { useLiveQuery } = await import('dexie-react-hooks');
    vi.mocked(useLiveQuery).mockReturnValue({
      status: 'incomplete' as const,
      skillsCompleted: ['pattern-recognition'],
    });

    render(<AssessmentPage />);

    await waitFor(() => {
      expect(screen.getByTestId('assessment-progress')).toBeInTheDocument();
    });
  });

  it('should display explanatory note about generic recommendations when skipping', () => {
    render(<AssessmentPage />);

    expect(
      screen.getByText(/Skip the assessment\? You'll get generic training recommendations/i)
    ).toBeInTheDocument();
  });
});
