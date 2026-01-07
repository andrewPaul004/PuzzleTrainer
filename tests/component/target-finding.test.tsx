/**
 * @vitest-environment jsdom
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TargetFinding } from '@/components/training/exercises/target-finding';
import type { VisualSearchExercise } from '@/lib/exercises/visual-search/types';

describe('TargetFinding Component', () => {
  const mockExercise: VisualSearchExercise = {
    id: 'test-1',
    type: 'target-finding',
    difficulty: 'easy',
    targets: [
      {
        id: 'target-0',
        x: 20,
        y: 30,
        color: '#ef4444',
        shape: 'circle',
        size: 40,
      },
    ],
    distractors: [
      {
        id: 'distractor-0',
        x: 50,
        y: 50,
        color: '#3b82f6',
        shape: 'square',
        size: 40,
      },
      {
        id: 'distractor-1',
        x: 70,
        y: 20,
        color: '#ef4444',
        shape: 'square',
        size: 40,
      },
    ],
    fieldSize: { width: 600, height: 400 },
    correctAnswers: [0],
    timeLimit: 20000,
    targetDescription: 'Find all #ef4444 circles',
  };

  describe('Rendering', () => {
    it('should render target description', () => {
      const mockOnSubmit = vi.fn();
      render(<TargetFinding exercise={mockExercise} onSubmit={mockOnSubmit} />);

      expect(screen.getByTestId('target-description')).toHaveTextContent('Find all #ef4444 circles');
    });

    it('should render search field with correct item count', () => {
      const mockOnSubmit = vi.fn();
      render(<TargetFinding exercise={mockExercise} onSubmit={mockOnSubmit} />);

      const field = screen.getByTestId('search-field');
      expect(field).toBeInTheDocument();

      // Should render 1 target + 2 distractors = 3 items
      expect(screen.getByTestId('item-0')).toBeInTheDocument();
      expect(screen.getByTestId('item-1')).toBeInTheDocument();
      expect(screen.getByTestId('item-2')).toBeInTheDocument();
    });

    it('should render submit button', () => {
      const mockOnSubmit = vi.fn();
      render(<TargetFinding exercise={mockExercise} onSubmit={mockOnSubmit} />);

      expect(screen.getByTestId('submit-button')).toBeInTheDocument();
    });

    it('should have data-testid attributes on all key elements', () => {
      const mockOnSubmit = vi.fn();
      render(<TargetFinding exercise={mockExercise} onSubmit={mockOnSubmit} />);

      expect(screen.getByTestId('target-finding-container')).toBeInTheDocument();
      expect(screen.getByTestId('target-description')).toBeInTheDocument();
      expect(screen.getByTestId('search-field')).toBeInTheDocument();
      expect(screen.getByTestId('submit-button')).toBeInTheDocument();
    });
  });

  describe('Item positioning', () => {
    it('should position items with x%, y% absolute positioning', () => {
      const mockOnSubmit = vi.fn();
      render(<TargetFinding exercise={mockExercise} onSubmit={mockOnSubmit} />);

      const item0 = screen.getByTestId('item-0');

      // Check that item has absolute class (Tailwind applies positioning)
      expect(item0.className).toContain('absolute');
    });
  });

  describe('Selection interaction', () => {
    it('should toggle selection state when item is clicked', async () => {
      const user = userEvent.setup();
      const mockOnSubmit = vi.fn();
      render(<TargetFinding exercise={mockExercise} onSubmit={mockOnSubmit} />);

      const item0 = screen.getByTestId('item-0');

      // Click to select
      await user.click(item0);

      // Item should show selected state (check for selected class or aria-pressed)
      expect(item0).toHaveAttribute('aria-pressed', 'true');

      // Click again to deselect
      await user.click(item0);

      expect(item0).toHaveAttribute('aria-pressed', 'false');
    });

    it('should allow multiple items to be selected', async () => {
      const user = userEvent.setup();
      const mockOnSubmit = vi.fn();
      render(<TargetFinding exercise={mockExercise} onSubmit={mockOnSubmit} />);

      const item0 = screen.getByTestId('item-0');
      const item1 = screen.getByTestId('item-1');

      await user.click(item0);
      await user.click(item1);

      expect(item0).toHaveAttribute('aria-pressed', 'true');
      expect(item1).toHaveAttribute('aria-pressed', 'true');
    });

    it('should show visual indication for selected items', async () => {
      const user = userEvent.setup();
      const mockOnSubmit = vi.fn();
      render(<TargetFinding exercise={mockExercise} onSubmit={mockOnSubmit} />);

      const item0 = screen.getByTestId('item-0');

      await user.click(item0);

      // Should have a checkmark or highlight class
      expect(item0.className).toMatch(/selected|ring|border/);
    });
  });

  describe('Submit behavior', () => {
    it('should call onSubmit with selected indices when submit button clicked', async () => {
      const user = userEvent.setup();
      const mockOnSubmit = vi.fn();
      render(<TargetFinding exercise={mockExercise} onSubmit={mockOnSubmit} />);

      const item0 = screen.getByTestId('item-0');
      const item2 = screen.getByTestId('item-2');
      const submitButton = screen.getByTestId('submit-button');

      // Select items 0 and 2
      await user.click(item0);
      await user.click(item2);

      // Submit
      await user.click(submitButton);

      expect(mockOnSubmit).toHaveBeenCalledWith([0, 2]);
    });

    it('should call onSubmit with empty array if no items selected', async () => {
      const user = userEvent.setup();
      const mockOnSubmit = vi.fn();
      render(<TargetFinding exercise={mockExercise} onSubmit={mockOnSubmit} />);

      const submitButton = screen.getByTestId('submit-button');

      await user.click(submitButton);

      expect(mockOnSubmit).toHaveBeenCalledWith([]);
    });
  });

  describe('Touch targets', () => {
    it('should have minimum 44x44px touch targets', () => {
      const mockOnSubmit = vi.fn();
      render(<TargetFinding exercise={mockExercise} onSubmit={mockOnSubmit} />);

      const item0 = screen.getByTestId('item-0');

      // Check inline style sets minimum size
      const style = item0.getAttribute('style');
      expect(style).toContain('width');
      expect(style).toContain('height');
      // Component enforces Math.max(44, item.size) so 40px items become 44px
      expect(style).toMatch(/width:\s*44px/);
      expect(style).toMatch(/height:\s*44px/);
    });
  });

  describe('Field scrolling', () => {
    it('should set field size based on exercise.fieldSize', () => {
      const mockOnSubmit = vi.fn();
      const largeExercise: VisualSearchExercise = {
        ...mockExercise,
        fieldSize: { width: 1000, height: 800 },
      };
      render(<TargetFinding exercise={largeExercise} onSubmit={mockOnSubmit} />);

      const field = screen.getByTestId('search-field');
      const style = window.getComputedStyle(field);

      // Field should have width and height set
      expect(style.width).toBeTruthy();
      expect(style.height).toBeTruthy();
    });
  });
});
