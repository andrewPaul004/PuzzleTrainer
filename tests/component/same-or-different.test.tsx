/**
 * Same or Different Component Tests
 * Story 4.4: Mental Rotation - Same or Different
 * Priority: @P1
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SameOrDifferent } from '@/components/training/exercises/same-or-different';
import type { RotationExercise } from '@/lib/exercises/mental-rotation/types';

describe('SameOrDifferent Component (@P1)', () => {
  const mockExercise: RotationExercise = {
    id: crypto.randomUUID(),
    type: 'same-different',
    difficulty: 'easy',
    shapeA: {
      svgPath: '/shapes/easy/easy-1.svg',
      rotation: 0,
      isMirrored: false,
    },
    shapeB: {
      svgPath: '/shapes/easy/easy-1.svg',
      rotation: 45,
      isMirrored: false,
    },
    correctAnswer: 'same',
    rotationAngle: 45,
    timeLimit: 15000,
  };

  it('should render with data-testid attributes for E2E tests', () => {
    const mockOnSubmit = vi.fn();
    render(<SameOrDifferent exercise={mockExercise} onSubmit={mockOnSubmit} />);

    expect(screen.getByTestId('same-different-container')).toBeInTheDocument();
    expect(screen.getByTestId('shape-a')).toBeInTheDocument();
    expect(screen.getByTestId('shape-b')).toBeInTheDocument();
    expect(screen.getByTestId('answer-same')).toBeInTheDocument();
    expect(screen.getByTestId('answer-different')).toBeInTheDocument();
  });

  it('should render instructions', () => {
    const mockOnSubmit = vi.fn();
    render(<SameOrDifferent exercise={mockExercise} onSubmit={mockOnSubmit} />);

    expect(screen.getByText(/Are these shapes the same or different?/i)).toBeInTheDocument();
    expect(screen.getByText(/The shapes may be rotated or mirrored/i)).toBeInTheDocument();
  });

  it('should call onSubmit with "same" when Same button clicked', async () => {
    const user = userEvent.setup();
    const mockOnSubmit = vi.fn();
    render(<SameOrDifferent exercise={mockExercise} onSubmit={mockOnSubmit} />);

    const sameButton = screen.getByTestId('answer-same');
    await user.click(sameButton);

    expect(mockOnSubmit).toHaveBeenCalledWith('same');
    expect(mockOnSubmit).toHaveBeenCalledTimes(1);
  });

  it('should call onSubmit with "different" when Different button clicked', async () => {
    const user = userEvent.setup();
    const mockOnSubmit = vi.fn();
    render(<SameOrDifferent exercise={mockExercise} onSubmit={mockOnSubmit} />);

    const differentButton = screen.getByTestId('answer-different');
    await user.click(differentButton);

    expect(mockOnSubmit).toHaveBeenCalledWith('different');
    expect(mockOnSubmit).toHaveBeenCalledTimes(1);
  });

  it('should have accessible aria-labels for screen readers', () => {
    const mockOnSubmit = vi.fn();
    render(<SameOrDifferent exercise={mockExercise} onSubmit={mockOnSubmit} />);

    const shapeA = screen.getByTestId('shape-a');
    const shapeB = screen.getByTestId('shape-b');

    expect(shapeA).toHaveAttribute('aria-label');
    expect(shapeB).toHaveAttribute('aria-label');

    const sameButton = screen.getByTestId('answer-same');
    const differentButton = screen.getByTestId('answer-different');

    expect(sameButton).toHaveAccessibleName(/Same/);
    expect(differentButton).toHaveAccessibleName(/Different/);
  });

  it('should render both shapes with correct SVG paths', () => {
    const mockOnSubmit = vi.fn();
    render(<SameOrDifferent exercise={mockExercise} onSubmit={mockOnSubmit} />);

    const images = screen.getAllByRole('img');
    expect(images).toHaveLength(2);

    expect(images[0]).toHaveAttribute('src', expect.stringContaining('easy-1.svg'));
    expect(images[1]).toHaveAttribute('src', expect.stringContaining('easy-1.svg'));
  });

  it('should display "Shape A" and "Shape B" labels', () => {
    const mockOnSubmit = vi.fn();
    render(<SameOrDifferent exercise={mockExercise} onSubmit={mockOnSubmit} />);

    expect(screen.getByText('Shape A')).toBeInTheDocument();
    expect(screen.getByText('Shape B')).toBeInTheDocument();
  });
});
