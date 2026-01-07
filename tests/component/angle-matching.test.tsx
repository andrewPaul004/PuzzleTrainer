/**
 * Angle Matching Component Tests
 * Story 4.5: Mental Rotation - Angle Matching
 * Priority: @P1
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AngleMatching } from '@/components/training/exercises/angle-matching';
import type { RotationExercise } from '@/lib/exercises/mental-rotation/types';

describe('AngleMatching Component (@P1)', () => {
  const mockExerciseEasy: RotationExercise = {
    id: crypto.randomUUID(),
    type: 'angle-match',
    difficulty: 'easy',
    shapeA: {
      svgPath: '/shapes/easy/easy-1.svg',
      rotation: 90,
      isMirrored: false,
    },
    shapeB: {
      svgPath: '',
      rotation: 0,
      isMirrored: false,
    },
    options: [
      { svgPath: '/shapes/easy/easy-2.svg', rotation: 45, isMirrored: false },
      { svgPath: '/shapes/easy/easy-1.svg', rotation: 90, isMirrored: false }, // Correct
      { svgPath: '/shapes/easy/easy-3.svg', rotation: 60, isMirrored: false },
      { svgPath: '/shapes/easy/easy-4.svg', rotation: 30, isMirrored: false },
    ],
    correctAnswer: 1,
    rotationAngle: 90,
    timeLimit: 15000,
  };

  const mockExerciseMedium: RotationExercise = {
    ...mockExerciseEasy,
    difficulty: 'medium',
    options: [
      { svgPath: '/shapes/medium/medium-1.svg', rotation: 45, isMirrored: false },
      { svgPath: '/shapes/medium/medium-2.svg', rotation: 90, isMirrored: false },
      { svgPath: '/shapes/medium/medium-3.svg', rotation: 60, isMirrored: false },
      { svgPath: '/shapes/medium/medium-4.svg', rotation: 30, isMirrored: false },
      { svgPath: '/shapes/medium/medium-1.svg', rotation: 120, isMirrored: false }, // Correct (index 4)
    ],
    correctAnswer: 4,
    timeLimit: 12000,
  };

  it('should render with data-testid attributes for E2E tests (AC-MR-2)', () => {
    const mockOnSubmit = vi.fn();
    render(<AngleMatching exercise={mockExerciseEasy} onSubmit={mockOnSubmit} />);

    expect(screen.getByTestId('angle-match-container')).toBeInTheDocument();
    expect(screen.getByTestId('target-shape')).toBeInTheDocument();
    expect(screen.getByTestId('option-0')).toBeInTheDocument();
    expect(screen.getByTestId('option-1')).toBeInTheDocument();
    expect(screen.getByTestId('option-2')).toBeInTheDocument();
    expect(screen.getByTestId('option-3')).toBeInTheDocument();
  });

  it('should render instructions (AC-MR-2)', () => {
    const mockOnSubmit = vi.fn();
    render(<AngleMatching exercise={mockExerciseEasy} onSubmit={mockOnSubmit} />);

    expect(screen.getByText(/Find the matching shape below/i)).toBeInTheDocument();
    expect(screen.getByText(/Look for the same shape at any angle/i)).toBeInTheDocument();
  });

  it('should render target shape at top (AC-MR-2)', () => {
    const mockOnSubmit = vi.fn();
    render(<AngleMatching exercise={mockExerciseEasy} onSubmit={mockOnSubmit} />);

    const targetShape = screen.getByTestId('target-shape');
    expect(targetShape).toBeInTheDocument();

    // Verify it contains an image
    const targetImage = screen.getByAltText('Target shape');
    expect(targetImage).toHaveAttribute('src', expect.stringContaining('easy-1.svg'));
  });

  it('should render correct number of options for easy difficulty (4 options) (AC-MR-2)', () => {
    const mockOnSubmit = vi.fn();
    render(<AngleMatching exercise={mockExerciseEasy} onSubmit={mockOnSubmit} />);

    expect(screen.getByTestId('option-0')).toBeInTheDocument();
    expect(screen.getByTestId('option-1')).toBeInTheDocument();
    expect(screen.getByTestId('option-2')).toBeInTheDocument();
    expect(screen.getByTestId('option-3')).toBeInTheDocument();
    expect(screen.queryByTestId('option-4')).not.toBeInTheDocument();
  });

  it('should render correct number of options for medium difficulty (5 options) (AC-MR-2)', () => {
    const mockOnSubmit = vi.fn();
    render(<AngleMatching exercise={mockExerciseMedium} onSubmit={mockOnSubmit} />);

    expect(screen.getByTestId('option-0')).toBeInTheDocument();
    expect(screen.getByTestId('option-1')).toBeInTheDocument();
    expect(screen.getByTestId('option-2')).toBeInTheDocument();
    expect(screen.getByTestId('option-3')).toBeInTheDocument();
    expect(screen.getByTestId('option-4')).toBeInTheDocument();
    expect(screen.queryByTestId('option-5')).not.toBeInTheDocument();
  });

  it('should call onSubmit with correct index when option clicked (AC-MR-2)', async () => {
    const user = userEvent.setup();
    const mockOnSubmit = vi.fn();
    render(<AngleMatching exercise={mockExerciseEasy} onSubmit={mockOnSubmit} />);

    const option1 = screen.getByTestId('option-1');
    await user.click(option1);

    expect(mockOnSubmit).toHaveBeenCalledWith(1);
    expect(mockOnSubmit).toHaveBeenCalledTimes(1);
  });

  it('should call onSubmit with different indexes for different options (AC-MR-2)', async () => {
    const user = userEvent.setup();
    const mockOnSubmit = vi.fn();
    const { unmount } = render(<AngleMatching exercise={mockExerciseEasy} onSubmit={mockOnSubmit} />);

    const option0 = screen.getByTestId('option-0');
    await user.click(option0);

    expect(mockOnSubmit).toHaveBeenCalledWith(0);

    // Unmount and re-render for second click
    unmount();

    const mockOnSubmit2 = vi.fn();
    render(<AngleMatching exercise={mockExerciseEasy} onSubmit={mockOnSubmit2} />);

    const option3 = screen.getByTestId('option-3');
    await user.click(option3);

    expect(mockOnSubmit2).toHaveBeenCalledWith(3);
  });

  it('should have accessible aria-labels for screen readers (AC-MR-2)', () => {
    const mockOnSubmit = vi.fn();
    render(<AngleMatching exercise={mockExerciseEasy} onSubmit={mockOnSubmit} />);

    const targetShape = screen.getByTestId('target-shape');
    expect(targetShape).toHaveAttribute('aria-label');
    expect(targetShape.getAttribute('aria-label')).toContain('90 degrees');

    const option0 = screen.getByTestId('option-0');
    expect(option0).toHaveAccessibleName(/Option 1/);
    expect(option0.getAttribute('aria-label')).toContain('45 degrees');

    const option1 = screen.getByTestId('option-1');
    expect(option1).toHaveAccessibleName(/Option 2/);
    expect(option1.getAttribute('aria-label')).toContain('90 degrees');
  });

  it('should render all option images with correct SVG paths (AC-MR-2)', () => {
    const mockOnSubmit = vi.fn();
    render(<AngleMatching exercise={mockExerciseEasy} onSubmit={mockOnSubmit} />);

    const images = screen.getAllByRole('img');
    // 1 target + 4 options = 5 images
    expect(images).toHaveLength(5);

    // Verify option images have correct paths
    expect(images[1]).toHaveAttribute('src', expect.stringContaining('easy-2.svg'));
    expect(images[2]).toHaveAttribute('src', expect.stringContaining('easy-1.svg'));
    expect(images[3]).toHaveAttribute('src', expect.stringContaining('easy-3.svg'));
    expect(images[4]).toHaveAttribute('src', expect.stringContaining('easy-4.svg'));
  });

  it('should have minimum touch target size for mobile (44x44px) (AC-MR-2)', () => {
    const mockOnSubmit = vi.fn();
    render(<AngleMatching exercise={mockExerciseEasy} onSubmit={mockOnSubmit} />);

    const option0 = screen.getByTestId('option-0');

    // Verify button has min-h-[44px] and min-w-[44px] classes
    expect(option0.className).toContain('min-h-[44px]');
    expect(option0.className).toContain('min-w-[44px]');
  });

  it('should have hover and focus states for interactivity (AC-MR-2)', () => {
    const mockOnSubmit = vi.fn();
    render(<AngleMatching exercise={mockExerciseEasy} onSubmit={mockOnSubmit} />);

    const option0 = screen.getByTestId('option-0');

    // Verify button has hover classes
    expect(option0.className).toContain('hover:border-primary');
    expect(option0.className).toContain('focus-visible:border-primary');
  });

  it('should render options in a grid layout (AC-MR-2)', () => {
    const mockOnSubmit = vi.fn();
    render(<AngleMatching exercise={mockExerciseEasy} onSubmit={mockOnSubmit} />);

    const container = screen.getByTestId('angle-match-container');

    // Verify grid classes
    expect(container.className).toContain('grid');
    expect(container.className).toContain('grid-cols-2');
  });

  it('should apply CSS transforms to target shape (AC-MR-3)', () => {
    const mockOnSubmit = vi.fn();
    render(<AngleMatching exercise={mockExerciseEasy} onSubmit={mockOnSubmit} />);

    const targetShape = screen.getByTestId('target-shape');

    // Verify style attribute contains transform
    const style = targetShape.getAttribute('style');
    expect(style).toContain('transform');
    expect(style).toContain('rotate(90deg)');
  });

  it('should apply CSS transforms to option shapes (AC-MR-3)', () => {
    const mockOnSubmit = vi.fn();
    render(<AngleMatching exercise={mockExerciseEasy} onSubmit={mockOnSubmit} />);

    const option0 = screen.getByTestId('option-0');

    // Find the transform div inside the button
    const transformDiv = option0.querySelector('[style*="transform"]');
    expect(transformDiv).toBeTruthy();

    const style = transformDiv?.getAttribute('style');
    expect(style).toContain('rotate(45deg)');
  });

  it('should apply scaleX(-1) for mirrored shapes (AC-MR-3)', () => {
    const mirroredExercise: RotationExercise = {
      ...mockExerciseEasy,
      options: [
        { svgPath: '/shapes/easy/easy-1.svg', rotation: 45, isMirrored: true }, // Mirrored
        { svgPath: '/shapes/easy/easy-1.svg', rotation: 90, isMirrored: false },
        { svgPath: '/shapes/easy/easy-3.svg', rotation: 60, isMirrored: false },
        { svgPath: '/shapes/easy/easy-4.svg', rotation: 30, isMirrored: false },
      ],
    };

    const mockOnSubmit = vi.fn();
    render(<AngleMatching exercise={mirroredExercise} onSubmit={mockOnSubmit} />);

    const option0 = screen.getByTestId('option-0');
    const transformDiv = option0.querySelector('[style*="transform"]');

    const style = transformDiv?.getAttribute('style');
    expect(style).toContain('scaleX(-1)');
  });
});
