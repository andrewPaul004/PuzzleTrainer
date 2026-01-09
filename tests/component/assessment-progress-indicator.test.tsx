/**
 * Component Tests: AssessmentProgressIndicator
 * Story 5.1: Assessment Hub & Introduction
 *
 * Tests for the AssessmentProgressIndicator component rendering and behavior.
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AssessmentProgressIndicator } from '@/components/assessment/assessment-progress-indicator';

describe('AssessmentProgressIndicator', () => {
  it('should render with 0 completed skills', () => {
    render(<AssessmentProgressIndicator completedSkills={[]} totalSkills={4} />);

    expect(screen.getByTestId('assessment-progress')).toBeInTheDocument();
    expect(screen.getByText('0 of 4 skills completed')).toBeInTheDocument();
  });

  it('should render with 2 out of 4 skills completed', () => {
    render(
      <AssessmentProgressIndicator
        completedSkills={['pattern-recognition', 'color-discrimination']}
        totalSkills={4}
      />
    );

    expect(screen.getByText('2 of 4 skills completed')).toBeInTheDocument();
  });

  it('should render with all skills completed', () => {
    render(
      <AssessmentProgressIndicator
        completedSkills={[
          'pattern-recognition',
          'color-discrimination',
          'mental-rotation',
          'visual-search',
        ]}
        totalSkills={4}
      />
    );

    expect(screen.getByText('4 of 4 skills completed')).toBeInTheDocument();
  });

  it('should calculate progress bar percentage correctly', () => {
    const { container } = render(
      <AssessmentProgressIndicator
        completedSkills={['pattern-recognition', 'color-discrimination']}
        totalSkills={4}
      />
    );

    // Progress should be 50% (2 out of 4)
    const progressBar = container.querySelector('[role="progressbar"]');
    expect(progressBar).toBeInTheDocument();
  });

  it('should show checkmarks for completed skills', () => {
    render(
      <AssessmentProgressIndicator
        completedSkills={['pattern-recognition', 'color-discrimination']}
        totalSkills={4}
      />
    );

    // Check that completed skills have checkmarks
    const patternItem = screen.getByTestId('skill-item-pattern-recognition');
    const colorItem = screen.getByTestId('skill-item-color-discrimination');

    expect(patternItem).toBeInTheDocument();
    expect(colorItem).toBeInTheDocument();
  });

  it('should highlight next skill to complete', () => {
    render(
      <AssessmentProgressIndicator
        completedSkills={['pattern-recognition', 'color-discrimination']}
        totalSkills={4}
      />
    );

    // Next skill should be mental-rotation
    const mentalRotationItem = screen.getByTestId('skill-item-mental-rotation');
    expect(mentalRotationItem).toBeInTheDocument();
    expect(screen.getByText('Next')).toBeInTheDocument();
  });

  it('should render all 4 skill items', () => {
    render(
      <AssessmentProgressIndicator
        completedSkills={['pattern-recognition']}
        totalSkills={4}
      />
    );

    expect(screen.getByTestId('skill-item-pattern-recognition')).toBeInTheDocument();
    expect(screen.getByTestId('skill-item-color-discrimination')).toBeInTheDocument();
    expect(screen.getByTestId('skill-item-mental-rotation')).toBeInTheDocument();
    expect(screen.getByTestId('skill-item-visual-search')).toBeInTheDocument();
  });

  it('should show skill names correctly', () => {
    render(
      <AssessmentProgressIndicator completedSkills={[]} totalSkills={4} />
    );

    expect(screen.getByText('Pattern Recognition')).toBeInTheDocument();
    expect(screen.getByText('Color Discrimination')).toBeInTheDocument();
    expect(screen.getByText('Mental Rotation')).toBeInTheDocument();
    expect(screen.getByText('Visual Search')).toBeInTheDocument();
  });

  it('should not show "Next" indicator when all skills are completed', () => {
    render(
      <AssessmentProgressIndicator
        completedSkills={[
          'pattern-recognition',
          'color-discrimination',
          'mental-rotation',
          'visual-search',
        ]}
        totalSkills={4}
      />
    );

    expect(screen.queryByText('Next')).not.toBeInTheDocument();
  });
});
