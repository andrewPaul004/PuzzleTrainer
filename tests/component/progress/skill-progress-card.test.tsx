/**
 * Component Tests: SkillProgressCard
 * Tests skill progress card rendering, trends, and interactions
 *
 * ATDD Phase: RED (Write Failing Tests First)
 * These tests define the expected component behavior before implementation
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SkillProgressCard } from '@/components/progress/skill-progress-card';
import type { SkillProgressWithTrend } from '@/lib/utils/skill-progress';

// Mock date for consistent relative time testing
const MOCK_NOW = new Date('2024-01-15T12:00:00Z');

describe('SkillProgressCard', () => {
  describe('[P1] Core Rendering', () => {
    it('[P1] should render skill name and icon', () => {
      const skill: SkillProgressWithTrend = {
        skillId: 'pattern-recognition',
        skillName: 'Pattern Recognition',
        skillIcon: 'Puzzle',
        level: 25,
        progressToNextLevel: 50,
        sessionsCompleted: 12,
        lastTrainedAt: new Date('2024-01-13T12:00:00Z'),
        trend: 'improving',
        averageScore: 75,
        recentSessions: 3,
      };

      render(<SkillProgressCard skill={skill} />);

      // Skill name visible
      expect(screen.getByText('Pattern Recognition')).toBeInTheDocument();

      // Icon present (SVG element)
      const card = screen.getByTestId('skill-card-pattern-recognition');
      const svg = card.querySelector('svg');
      expect(svg).toBeInTheDocument();
    });

    it('[P1] should display level badge with correct level', () => {
      const skill: SkillProgressWithTrend = {
        skillId: 'color-discrimination',
        skillName: 'Color Discrimination',
        skillIcon: 'Palette',
        level: 42,
        progressToNextLevel: 75,
        sessionsCompleted: 50,
        lastTrainedAt: new Date('2024-01-14T10:00:00Z'),
        trend: 'stable',
        averageScore: 82,
        recentSessions: 5,
      };

      render(<SkillProgressCard skill={skill} />);

      // Level badge shows "Level 42"
      expect(screen.getByText(/level 42/i)).toBeInTheDocument();
    });

    it('[P1] should display progress bar with correct percentage', () => {
      const skill: SkillProgressWithTrend = {
        skillId: 'mental-rotation',
        skillName: 'Mental Rotation',
        skillIcon: 'RotateCw',
        level: 10,
        progressToNextLevel: 65,
        sessionsCompleted: 15,
        lastTrainedAt: new Date('2024-01-12T08:00:00Z'),
        trend: 'improving',
        averageScore: 78,
        recentSessions: 2,
      };

      render(<SkillProgressCard skill={skill} />);

      // Progress percentage text visible
      expect(screen.getByText(/65%/)).toBeInTheDocument();
      expect(screen.getByText(/level 11/i)).toBeInTheDocument();

      // Progress bar element present
      const progressBar = screen.getByRole('progressbar');
      expect(progressBar).toBeInTheDocument();
    });

    it('[P1] should display sessions completed count', () => {
      const skill: SkillProgressWithTrend = {
        skillId: 'visual-search',
        skillName: 'Visual Search',
        skillIcon: 'Search',
        level: 8,
        progressToNextLevel: 30,
        sessionsCompleted: 18,
        lastTrainedAt: new Date('2024-01-10T14:00:00Z'),
        trend: null,
        averageScore: 65,
        recentSessions: 1,
      };

      render(<SkillProgressCard skill={skill} />);

      // Sessions count visible
      expect(screen.getByText(/18 sessions?/i)).toBeInTheDocument();
    });

    it('[P1] should display last trained date with relative time', () => {
      const skill: SkillProgressWithTrend = {
        skillId: 'pattern-recognition',
        skillName: 'Pattern Recognition',
        skillIcon: 'Puzzle',
        level: 5,
        progressToNextLevel: 20,
        sessionsCompleted: 8,
        lastTrainedAt: new Date('2024-01-13T12:00:00Z'), // 2 days ago from MOCK_NOW
        trend: null,
        averageScore: 70,
        recentSessions: 0,
      };

      // Mock date-fns formatDistanceToNow
      vi.mock('date-fns', () => ({
        formatDistanceToNow: () => '2 days ago',
      }));

      render(<SkillProgressCard skill={skill} />);

      // Last trained text visible
      expect(screen.getByText(/last trained/i)).toBeInTheDocument();
      expect(screen.getByText(/2 days ago/i)).toBeInTheDocument();
    });
  });

  describe('[P1] Trend Indicators', () => {
    it('[P1] should display "↑ Improving" trend in green', () => {
      const skill: SkillProgressWithTrend = {
        skillId: 'pattern-recognition',
        skillName: 'Pattern Recognition',
        skillIcon: 'Puzzle',
        level: 15,
        progressToNextLevel: 40,
        sessionsCompleted: 20,
        lastTrainedAt: new Date('2024-01-14T12:00:00Z'),
        trend: 'improving',
        averageScore: 85,
        recentSessions: 5,
      };

      render(<SkillProgressCard skill={skill} />);

      // Trend indicator visible
      const trendText = screen.getByText(/improving/i);
      expect(trendText).toBeInTheDocument();
      expect(trendText).toHaveClass('text-success'); // Green color
      expect(trendText.textContent).toMatch(/↑/);
    });

    it('[P1] should display "→ Stable" trend in neutral color', () => {
      const skill: SkillProgressWithTrend = {
        skillId: 'color-discrimination',
        skillName: 'Color Discrimination',
        skillIcon: 'Palette',
        level: 12,
        progressToNextLevel: 55,
        sessionsCompleted: 18,
        lastTrainedAt: new Date('2024-01-13T10:00:00Z'),
        trend: 'stable',
        averageScore: 77,
        recentSessions: 3,
      };

      render(<SkillProgressCard skill={skill} />);

      // Trend indicator visible
      const trendText = screen.getByText(/stable/i);
      expect(trendText).toBeInTheDocument();
      expect(trendText).toHaveClass('text-muted-foreground'); // Neutral color
      expect(trendText.textContent).toMatch(/→/);
    });

    it('[P1] should display "↓ Declining" trend in amber/warning color', () => {
      const skill: SkillProgressWithTrend = {
        skillId: 'mental-rotation',
        skillName: 'Mental Rotation',
        skillIcon: 'RotateCw',
        level: 9,
        progressToNextLevel: 25,
        sessionsCompleted: 14,
        lastTrainedAt: new Date('2024-01-12T08:00:00Z'),
        trend: 'declining',
        averageScore: 62,
        recentSessions: 2,
      };

      render(<SkillProgressCard skill={skill} />);

      // Trend indicator visible
      const trendText = screen.getByText(/declining/i);
      expect(trendText).toBeInTheDocument();
      expect(trendText).toHaveClass('text-warning'); // Amber color
      expect(trendText.textContent).toMatch(/↓/);
    });

    it('[P1] should not display trend indicator when trend is null', () => {
      const skill: SkillProgressWithTrend = {
        skillId: 'visual-search',
        skillName: 'Visual Search',
        skillIcon: 'Search',
        level: 3,
        progressToNextLevel: 10,
        sessionsCompleted: 5,
        lastTrainedAt: new Date('2024-01-10T14:00:00Z'),
        trend: null, // < 10 sessions, no trend
        averageScore: 68,
        recentSessions: 1,
      };

      render(<SkillProgressCard skill={skill} />);

      // Trend indicators should not be present
      expect(screen.queryByText(/improving/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/stable/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/declining/i)).not.toBeInTheDocument();
    });
  });

  describe('[P1] Recommended Badge', () => {
    it('[P1] should display "Recommended" badge when isRecommended is true', () => {
      const skill: SkillProgressWithTrend = {
        skillId: 'mental-rotation',
        skillName: 'Mental Rotation',
        skillIcon: 'RotateCw',
        level: 5,
        progressToNextLevel: 30,
        sessionsCompleted: 8,
        lastTrainedAt: new Date('2024-01-11T12:00:00Z'),
        trend: null,
        averageScore: 65,
        recentSessions: 1,
      };

      render(<SkillProgressCard skill={skill} isRecommended={true} />);

      // Recommended badge visible
      expect(screen.getByText(/recommended/i)).toBeInTheDocument();
    });

    it('[P1] should not display "Recommended" badge when isRecommended is false', () => {
      const skill: SkillProgressWithTrend = {
        skillId: 'pattern-recognition',
        skillName: 'Pattern Recognition',
        skillIcon: 'Puzzle',
        level: 20,
        progressToNextLevel: 60,
        sessionsCompleted: 25,
        lastTrainedAt: new Date('2024-01-14T12:00:00Z'),
        trend: 'improving',
        averageScore: 88,
        recentSessions: 4,
      };

      render(<SkillProgressCard skill={skill} isRecommended={false} />);

      // Recommended badge not present
      expect(screen.queryByText(/recommended/i)).not.toBeInTheDocument();
    });
  });

  describe('[P1] Not Started State', () => {
    it('[P1] should display "Not started" text when level is 0', () => {
      const skill: SkillProgressWithTrend = {
        skillId: 'visual-search',
        skillName: 'Visual Search',
        skillIcon: 'Search',
        level: 0,
        progressToNextLevel: 0,
        sessionsCompleted: 0,
        lastTrainedAt: null,
        trend: null,
        averageScore: 0,
        recentSessions: 0,
      };

      render(<SkillProgressCard skill={skill} />);

      // "Not started" text visible
      expect(screen.getByText(/not started/i)).toBeInTheDocument();

      // No progress bar for untrained skill
      expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();

      // No trend indicator
      expect(screen.queryByText(/improving|stable|declining/i)).not.toBeInTheDocument();
    });

    it('[P1] should display "Start Training" button for untrained skill', () => {
      const skill: SkillProgressWithTrend = {
        skillId: 'color-discrimination',
        skillName: 'Color Discrimination',
        skillIcon: 'Palette',
        level: 0,
        progressToNextLevel: 0,
        sessionsCompleted: 0,
        lastTrainedAt: null,
        trend: null,
        averageScore: 0,
        recentSessions: 0,
      };

      render(<SkillProgressCard skill={skill} />);

      // "Start Training" button visible
      const startButton = screen.getByRole('button', { name: /start training/i });
      expect(startButton).toBeInTheDocument();
    });

    it('[P1] should not display sessions or last trained for level 0', () => {
      const skill: SkillProgressWithTrend = {
        skillId: 'mental-rotation',
        skillName: 'Mental Rotation',
        skillIcon: 'RotateCw',
        level: 0,
        progressToNextLevel: 0,
        sessionsCompleted: 0,
        lastTrainedAt: null,
        trend: null,
        averageScore: 0,
        recentSessions: 0,
      };

      render(<SkillProgressCard skill={skill} />);

      // No sessions count
      expect(screen.queryByText(/sessions/i)).not.toBeInTheDocument();

      // No last trained date
      expect(screen.queryByText(/last trained/i)).not.toBeInTheDocument();
    });
  });

  describe('[P2] Interactions', () => {
    it('[P2] should call onClick handler when card is clicked', async () => {
      const user = userEvent.setup();
      const onClickMock = vi.fn();

      const skill: SkillProgressWithTrend = {
        skillId: 'pattern-recognition',
        skillName: 'Pattern Recognition',
        skillIcon: 'Puzzle',
        level: 10,
        progressToNextLevel: 40,
        sessionsCompleted: 15,
        lastTrainedAt: new Date('2024-01-14T12:00:00Z'),
        trend: 'improving',
        averageScore: 78,
        recentSessions: 3,
      };

      render(<SkillProgressCard skill={skill} onClick={onClickMock} />);

      // Click card
      const card = screen.getByTestId('skill-card-pattern-recognition');
      await user.click(card);

      // onClick called
      expect(onClickMock).toHaveBeenCalledTimes(1);
    });

    it('[P2] should have hover state when onClick is provided', () => {
      const skill: SkillProgressWithTrend = {
        skillId: 'color-discrimination',
        skillName: 'Color Discrimination',
        skillIcon: 'Palette',
        level: 8,
        progressToNextLevel: 55,
        sessionsCompleted: 12,
        lastTrainedAt: new Date('2024-01-13T10:00:00Z'),
        trend: 'stable',
        averageScore: 74,
        recentSessions: 2,
      };

      render(<SkillProgressCard skill={skill} onClick={() => {}} />);

      const card = screen.getByTestId('skill-card-color-discrimination');

      // Card should have cursor-pointer class for hover
      expect(card).toHaveClass('cursor-pointer');
    });

    it('[P2] should not have hover state when onClick is not provided', () => {
      const skill: SkillProgressWithTrend = {
        skillId: 'mental-rotation',
        skillName: 'Mental Rotation',
        skillIcon: 'RotateCw',
        level: 12,
        progressToNextLevel: 70,
        sessionsCompleted: 18,
        lastTrainedAt: new Date('2024-01-12T08:00:00Z'),
        trend: 'improving',
        averageScore: 82,
        recentSessions: 4,
      };

      render(<SkillProgressCard skill={skill} />);

      const card = screen.getByTestId('skill-card-mental-rotation');

      // Card should not have cursor-pointer class
      expect(card).not.toHaveClass('cursor-pointer');
    });
  });

  describe('[P2] Accessibility', () => {
    it('[P2] should have aria-label on progress bar', () => {
      const skill: SkillProgressWithTrend = {
        skillId: 'pattern-recognition',
        skillName: 'Pattern Recognition',
        skillIcon: 'Puzzle',
        level: 15,
        progressToNextLevel: 65,
        sessionsCompleted: 20,
        lastTrainedAt: new Date('2024-01-14T12:00:00Z'),
        trend: 'improving',
        averageScore: 80,
        recentSessions: 5,
      };

      render(<SkillProgressCard skill={skill} />);

      const progressBar = screen.getByRole('progressbar');
      const ariaLabel = progressBar.getAttribute('aria-label');

      // Progress bar should have descriptive aria-label
      expect(ariaLabel).toMatch(/progress|level|65%/i);
    });

    it('[P2] should have aria-label on skill icon', () => {
      const skill: SkillProgressWithTrend = {
        skillId: 'color-discrimination',
        skillName: 'Color Discrimination',
        skillIcon: 'Palette',
        level: 10,
        progressToNextLevel: 50,
        sessionsCompleted: 15,
        lastTrainedAt: new Date('2024-01-13T10:00:00Z'),
        trend: 'stable',
        averageScore: 75,
        recentSessions: 3,
      };

      render(<SkillProgressCard skill={skill} />);

      // Icon should have aria-label (may be on icon or container)
      const card = screen.getByTestId('skill-card-color-discrimination');
      const iconWithLabel = card.querySelector('[aria-label*="skill"]');

      // Icon or container should have accessibility label
      expect(iconWithLabel).toBeInTheDocument();
    });

    it('[P2] should have aria-label on trend indicator', () => {
      const skill: SkillProgressWithTrend = {
        skillId: 'mental-rotation',
        skillName: 'Mental Rotation',
        skillIcon: 'RotateCw',
        level: 12,
        progressToNextLevel: 40,
        sessionsCompleted: 18,
        lastTrainedAt: new Date('2024-01-12T08:00:00Z'),
        trend: 'declining',
        averageScore: 68,
        recentSessions: 2,
      };

      render(<SkillProgressCard skill={skill} />);

      // Trend indicator should have aria-label
      const trendElement = screen.getByText(/declining/i);
      const ariaLabel = trendElement.getAttribute('aria-label');

      expect(ariaLabel).toMatch(/trend|declining/i);
    });
  });
});
