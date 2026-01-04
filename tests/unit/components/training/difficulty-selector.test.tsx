import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { DifficultySelector } from '@/components/training/difficulty-selector';
import type { DifficultyLevel } from '@/components/training/difficulty-selector';

describe('DifficultySelector Component', () => {
  const mockOnDifficultyChange = vi.fn();

  beforeEach(() => {
    mockOnDifficultyChange.mockClear();
  });

  describe('[P1] Rendering', () => {
    it('should render three difficulty buttons (Easy, Medium, Hard)', () => {
      render(
        <DifficultySelector
          selectedDifficulty="medium"
          onDifficultyChange={mockOnDifficultyChange}
        />
      );

      expect(screen.getByTestId('difficulty-easy')).toBeInTheDocument();
      expect(screen.getByTestId('difficulty-medium')).toBeInTheDocument();
      expect(screen.getByTestId('difficulty-hard')).toBeInTheDocument();

      expect(screen.getByText('Easy')).toBeInTheDocument();
      expect(screen.getByText('Medium')).toBeInTheDocument();
      expect(screen.getByText('Hard')).toBeInTheDocument();
    });

    it('should display descriptive text for each difficulty level', () => {
      render(
        <DifficultySelector
          selectedDifficulty="medium"
          onDifficultyChange={mockOnDifficultyChange}
        />
      );

      expect(screen.getByText(/Relaxed pace/i)).toBeInTheDocument();
      expect(screen.getByText(/Balanced challenge/i)).toBeInTheDocument();
      expect(screen.getByText(/Maximum difficulty/i)).toBeInTheDocument();
    });
  });

  describe('[P1] Selection State', () => {
    it('should highlight selectedDifficulty prop with primary styling', () => {
      const { rerender } = render(
        <DifficultySelector
          selectedDifficulty="easy"
          onDifficultyChange={mockOnDifficultyChange}
        />
      );

      const easyButton = screen.getByTestId('difficulty-easy');
      const mediumButton = screen.getByTestId('difficulty-medium');
      const hardButton = screen.getByTestId('difficulty-hard');

      // Easy should be selected (has data-selected="true")
      expect(easyButton).toHaveAttribute('data-selected', 'true');
      expect(mediumButton).toHaveAttribute('data-selected', 'false');
      expect(hardButton).toHaveAttribute('data-selected', 'false');

      // Rerender with medium selected
      rerender(
        <DifficultySelector
          selectedDifficulty="medium"
          onDifficultyChange={mockOnDifficultyChange}
        />
      );

      expect(easyButton).toHaveAttribute('data-selected', 'false');
      expect(mediumButton).toHaveAttribute('data-selected', 'true');
      expect(hardButton).toHaveAttribute('data-selected', 'false');

      // Rerender with hard selected
      rerender(
        <DifficultySelector
          selectedDifficulty="hard"
          onDifficultyChange={mockOnDifficultyChange}
        />
      );

      expect(easyButton).toHaveAttribute('data-selected', 'false');
      expect(mediumButton).toHaveAttribute('data-selected', 'false');
      expect(hardButton).toHaveAttribute('data-selected', 'true');
    });
  });

  describe('[P1] Interaction', () => {
    it('should call onDifficultyChange when button is clicked', async () => {
      const user = userEvent.setup();

      render(
        <DifficultySelector
          selectedDifficulty="medium"
          onDifficultyChange={mockOnDifficultyChange}
        />
      );

      const easyButton = screen.getByTestId('difficulty-easy');
      const hardButton = screen.getByTestId('difficulty-hard');

      await user.click(easyButton);
      expect(mockOnDifficultyChange).toHaveBeenCalledWith('easy');
      expect(mockOnDifficultyChange).toHaveBeenCalledTimes(1);

      mockOnDifficultyChange.mockClear();

      await user.click(hardButton);
      expect(mockOnDifficultyChange).toHaveBeenCalledWith('hard');
      expect(mockOnDifficultyChange).toHaveBeenCalledTimes(1);
    });

    it('should not call onDifficultyChange when clicking already selected difficulty', async () => {
      const user = userEvent.setup();

      render(
        <DifficultySelector
          selectedDifficulty="medium"
          onDifficultyChange={mockOnDifficultyChange}
        />
      );

      const mediumButton = screen.getByTestId('difficulty-medium');

      await user.click(mediumButton);
      expect(mockOnDifficultyChange).not.toHaveBeenCalled();
    });
  });

  describe('[P1] Keyboard Accessibility', () => {
    it('should support keyboard navigation (tab + enter)', async () => {
      const user = userEvent.setup();

      render(
        <DifficultySelector
          selectedDifficulty="medium"
          onDifficultyChange={mockOnDifficultyChange}
        />
      );

      const easyButton = screen.getByTestId('difficulty-easy');
      const mediumButton = screen.getByTestId('difficulty-medium');
      const hardButton = screen.getByTestId('difficulty-hard');

      // Tab to first button
      await user.tab();
      expect(easyButton).toHaveFocus();

      // Enter to select
      await user.keyboard('{Enter}');
      expect(mockOnDifficultyChange).toHaveBeenCalledWith('easy');

      mockOnDifficultyChange.mockClear();

      // Tab to next button
      await user.tab();
      expect(mediumButton).toHaveFocus();

      // Tab to next button
      await user.tab();
      expect(hardButton).toHaveFocus();

      // Enter to select
      await user.keyboard('{Enter}');
      expect(mockOnDifficultyChange).toHaveBeenCalledWith('hard');
    });

    it('should be keyboard accessible with proper role attributes', () => {
      render(
        <DifficultySelector
          selectedDifficulty="medium"
          onDifficultyChange={mockOnDifficultyChange}
        />
      );

      const easyButton = screen.getByTestId('difficulty-easy');
      const mediumButton = screen.getByTestId('difficulty-medium');
      const hardButton = screen.getByTestId('difficulty-hard');

      expect(easyButton).toHaveAttribute('role', 'button');
      expect(mediumButton).toHaveAttribute('role', 'button');
      expect(hardButton).toHaveAttribute('role', 'button');

      expect(easyButton).toHaveAttribute('tabIndex', '0');
      expect(mediumButton).toHaveAttribute('tabIndex', '0');
      expect(hardButton).toHaveAttribute('tabIndex', '0');
    });
  });

  describe('[P2] Custom Styling', () => {
    it('should accept and apply custom className prop', () => {
      const { container } = render(
        <DifficultySelector
          selectedDifficulty="medium"
          onDifficultyChange={mockOnDifficultyChange}
          className="custom-class"
        />
      );

      const wrapper = container.querySelector('[data-testid="difficulty-selector"]');
      expect(wrapper).toHaveClass('custom-class');
    });
  });
});
