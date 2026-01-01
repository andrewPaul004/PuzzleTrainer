/**
 * Unit Tests - Story 3.1: SkillCard Component
 *
 * Tests the SkillCard component including:
 * - Skill name and description display
 * - Progress bar with correct percentage
 * - Current level display
 * - "Recommended" badge when recommended
 * - Lock icon when locked
 * - Clickable when available
 * - Disabled when locked
 * - Hover state
 *
 * @see docs/sprint-artifacts/3-1-training-module-browser.md
 * @see src/components/assessment/skill-card.tsx
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SkillCard } from '@/components/assessment/skill-card';
import { SkillCategory, type Skill } from '@/lib/constants/skills';

// Mock skill data for testing
const mockAvailableSkill: Skill = {
  id: 'pattern-recognition',
  name: 'Pattern Recognition',
  description: 'Identify fragments and find matching pieces',
  category: SkillCategory.VisualProcessing,
  iconName: 'search',
  isAvailable: true,
  moduleId: 'pattern-recognition',
};

const mockLockedSkill: Skill = {
  id: 'edge-detection',
  name: 'Edge Detection',
  description: 'Identify piece edges and boundaries',
  category: SkillCategory.VisualProcessing,
  iconName: 'grid',
  isAvailable: false,
};

describe('SkillCard Component', () => {
  /**
   * AC2: Card shows skill name and description
   */
  describe('Skill information display', () => {
    it('should render skill name', () => {
      // GIVEN: Available skill

      // WHEN: Rendering SkillCard
      render(<SkillCard skill={mockAvailableSkill} />);

      // THEN: Skill name is visible
      expect(screen.getByText('Pattern Recognition')).toBeInTheDocument();
    });

    it('should render skill description', () => {
      // GIVEN: Available skill

      // WHEN: Rendering SkillCard
      render(<SkillCard skill={mockAvailableSkill} />);

      // THEN: Skill description is visible
      expect(screen.getByText('Identify fragments and find matching pieces')).toBeInTheDocument();
    });
  });

  /**
   * AC2: Card shows progress bar and current level
   */
  describe('Progress display', () => {
    it('should render progress bar with correct percentage', () => {
      // GIVEN: Skill with 72% progress
      const progress = {
        level: 5,
        progressPercentage: 72,
        sessionsCompleted: 15,
      };

      // WHEN: Rendering SkillCard
      render(<SkillCard skill={mockAvailableSkill} progress={progress} />);

      // THEN: Progress bar shows 72%
      const progressBar = screen.getByRole('progressbar');
      expect(progressBar).toBeInTheDocument();
      expect(progressBar).toHaveAttribute('aria-valuenow', '72');
    });

    it('should display current level', () => {
      // GIVEN: Skill at level 5
      const progress = {
        level: 5,
        progressPercentage: 72,
        sessionsCompleted: 15,
      };

      // WHEN: Rendering SkillCard
      render(<SkillCard skill={mockAvailableSkill} progress={progress} />);

      // THEN: Level 5 is displayed
      expect(screen.getByText(/Level 5/i)).toBeInTheDocument();
    });

    it('should default to level 1 with 0% when no progress data', () => {
      // GIVEN: Skill with no progress data

      // WHEN: Rendering SkillCard
      render(<SkillCard skill={mockAvailableSkill} />);

      // THEN: Level 1 and 0% progress are shown
      expect(screen.getByText(/Level 1/i)).toBeInTheDocument();

      const progressBar = screen.getByRole('progressbar');
      expect(progressBar).toHaveAttribute('aria-valuenow', '0');
    });

    it('should display sessions completed', () => {
      // GIVEN: Skill with 15 sessions completed
      const progress = {
        level: 5,
        progressPercentage: 72,
        sessionsCompleted: 15,
      };

      // WHEN: Rendering SkillCard
      render(<SkillCard skill={mockAvailableSkill} progress={progress} />);

      // THEN: Sessions count is displayed
      expect(screen.getByText(/15 sessions/i)).toBeInTheDocument();
    });

    it('should display 0 sessions when no progress data', () => {
      // GIVEN: Skill with no progress data

      // WHEN: Rendering SkillCard
      render(<SkillCard skill={mockAvailableSkill} />);

      // THEN: 0 sessions is displayed
      expect(screen.getByText(/0 sessions/i)).toBeInTheDocument();
    });
  });

  /**
   * AC5: "Recommended" badge when recommended
   */
  describe('Recommended badge', () => {
    it('should show "Recommended" badge when isRecommended is true', () => {
      // GIVEN: Skill marked as recommended

      // WHEN: Rendering SkillCard with isRecommended=true
      render(<SkillCard skill={mockAvailableSkill} isRecommended={true} />);

      // THEN: Badge is visible
      expect(screen.getByText('Recommended')).toBeInTheDocument();
    });

    it('should not show badge when isRecommended is false', () => {
      // GIVEN: Skill not recommended

      // WHEN: Rendering SkillCard with isRecommended=false
      render(<SkillCard skill={mockAvailableSkill} isRecommended={false} />);

      // THEN: Badge is not visible
      expect(screen.queryByText('Recommended')).not.toBeInTheDocument();
    });

    it('should not show badge when isRecommended is undefined', () => {
      // GIVEN: Skill with no recommendation status

      // WHEN: Rendering SkillCard without isRecommended prop
      render(<SkillCard skill={mockAvailableSkill} />);

      // THEN: Badge is not visible
      expect(screen.queryByText('Recommended')).not.toBeInTheDocument();
    });
  });

  /**
   * AC4: Lock icon for locked modules
   */
  describe('Locked skill state', () => {
    it('should show lock icon when skill is not available', () => {
      // GIVEN: Locked skill

      // WHEN: Rendering SkillCard for locked skill
      render(<SkillCard skill={mockLockedSkill} />);

      // THEN: Lock icon is visible (using SVG or icon component)
      const card = screen.getByRole('article');
      expect(card).toBeInTheDocument();

      // Check for lock icon via class or test ID
      const lockIcon = card.querySelector('[data-testid="lock-icon"]') ||
                       card.querySelector('svg');
      expect(lockIcon).toBeInTheDocument();
    });

    it('should not show lock icon when skill is available', () => {
      // GIVEN: Available skill

      // WHEN: Rendering SkillCard for available skill
      render(<SkillCard skill={mockAvailableSkill} />);

      // THEN: No lock icon is visible
      const card = screen.getByRole('article');
      const lockIcon = card.querySelector('[data-testid="lock-icon"]');
      expect(lockIcon).not.toBeInTheDocument();
    });

    it('should have opacity-50 class when locked', () => {
      // GIVEN: Locked skill

      // WHEN: Rendering SkillCard for locked skill
      render(<SkillCard skill={mockLockedSkill} />);

      // THEN: Card has reduced opacity
      const card = screen.getByRole('article');
      expect(card.className).toContain('opacity-50');
    });

    it('should have cursor-not-allowed class when locked', () => {
      // GIVEN: Locked skill

      // WHEN: Rendering SkillCard for locked skill
      render(<SkillCard skill={mockLockedSkill} />);

      // THEN: Card has not-allowed cursor
      const card = screen.getByRole('article');
      expect(card.className).toContain('cursor-not-allowed');
    });
  });

  /**
   * AC4, AC6: Clickable when available
   */
  describe('Navigation and interaction', () => {
    it('should wrap available skill in Link component', () => {
      // GIVEN: Available skill with moduleId

      // WHEN: Rendering SkillCard
      render(<SkillCard skill={mockAvailableSkill} />);

      // THEN: Card is wrapped in a link
      const link = screen.getByRole('link');
      expect(link).toBeInTheDocument();
      expect(link).toHaveAttribute('href', '/train/pattern-recognition');
    });

    it('should not wrap locked skill in Link component', () => {
      // GIVEN: Locked skill

      // WHEN: Rendering SkillCard
      render(<SkillCard skill={mockLockedSkill} />);

      // THEN: No link is present
      const link = screen.queryByRole('link');
      expect(link).not.toBeInTheDocument();
    });

    it('should have hover effect class when available', () => {
      // GIVEN: Available skill

      // WHEN: Rendering SkillCard
      render(<SkillCard skill={mockAvailableSkill} />);

      // THEN: Card has hover styles
      const card = screen.getByRole('article');
      expect(card.className).toContain('hover:shadow-lg');
    });

    it('should have cursor-pointer class when available', () => {
      // GIVEN: Available skill

      // WHEN: Rendering SkillCard
      render(<SkillCard skill={mockAvailableSkill} />);

      // THEN: Card has pointer cursor
      const card = screen.getByRole('article');
      expect(card.className).toContain('cursor-pointer');
    });
  });

  /**
   * Additional component behavior tests
   */
  describe('Component structure', () => {
    it('should use shadcn/ui Card component', () => {
      // GIVEN: Any skill

      // WHEN: Rendering SkillCard
      render(<SkillCard skill={mockAvailableSkill} />);

      // THEN: Card structure is present
      const card = screen.getByRole('article');
      expect(card).toBeInTheDocument();
    });

    it('should have transition-all class for smooth animations', () => {
      // GIVEN: Any skill

      // WHEN: Rendering SkillCard
      render(<SkillCard skill={mockAvailableSkill} />);

      // THEN: Card has transition class
      const card = screen.getByRole('article');
      expect(card.className).toContain('transition-all');
    });
  });
});
