/**
 * Component Tests for Fragment Matching UI
 * Story 3.5: Pattern Recognition - Fragment Matching Exercise
 *
 * Tests the FragmentMatching React component:
 * - Renders target fragment and options
 * - Handles user interactions (click, hover)
 * - Calls onAnswer callback with correct data
 * - Disables further clicks after answer
 * - Responsive layout behavior
 *
 * @priority P1 (UI component behavior)
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

// Import will fail until implementation exists (RED phase)
import { FragmentMatching } from '@/components/training/exercises/fragment-matching';
import type { FragmentMatchingExercise } from '@/lib/exercises/pattern-recognition/types';

// Mock exercise data factory
const createMockExercise = (overrides = {}): FragmentMatchingExercise => ({
  type: 'fragment-matching',
  targetFragment: 'data:image/png;base64,mockFragmentData',
  options: [
    { id: '1', imageUrl: 'data:image/png;base64,mockOption1' },
    { id: '2', imageUrl: 'data:image/png;base64,mockOption2' },
    { id: '3', imageUrl: 'data:image/png;base64,mockOption3' },
    { id: '4', imageUrl: 'data:image/png;base64,mockOption4' },
  ],
  correctIndex: 0,
  timeLimit: 15,
  difficulty: 'easy',
  ...overrides,
});

describe('FragmentMatching Component', () => {
  let mockOnAnswer: ReturnType<typeof vi.fn>;
  let mockExercise: FragmentMatchingExercise;
  let startTime: number;

  beforeEach(() => {
    mockOnAnswer = vi.fn();
    mockExercise = createMockExercise();
    startTime = Date.now();
  });

  describe('Rendering', () => {
    it('should render target fragment image', () => {
      // GIVEN: FragmentMatching component with exercise
      render(
        <FragmentMatching
          exercise={mockExercise}
          onAnswer={mockOnAnswer}
          startTime={startTime}
        />
      );

      // WHEN: Component renders
      // THEN: Target fragment is visible
      const targetFragment = screen.getByTestId('target-fragment');
      expect(targetFragment).toBeInTheDocument();
      expect(targetFragment).toHaveAttribute('src', mockExercise.targetFragment);
      expect(targetFragment).toHaveAttribute('alt', 'Target fragment');
    });

    it('should display "Find this fragment" instruction text', () => {
      // GIVEN: FragmentMatching component
      render(
        <FragmentMatching
          exercise={mockExercise}
          onAnswer={mockOnAnswer}
          startTime={startTime}
        />
      );

      // WHEN: Component renders
      // THEN: Instruction text is visible
      expect(screen.getByText(/Find this fragment/i)).toBeInTheDocument();
    });

    it('should render all option sections', () => {
      // GIVEN: Exercise with 4 options
      render(
        <FragmentMatching
          exercise={mockExercise}
          onAnswer={mockOnAnswer}
          startTime={startTime}
        />
      );

      // WHEN: Component renders
      // THEN: All 4 options are rendered
      const options = screen.getAllByTestId(/^fragment-option-/);
      expect(options).toHaveLength(4);

      // Each option should have an image
      options.forEach((option, index) => {
        const img = option.querySelector('img');
        expect(img).toBeInTheDocument();
        expect(img).toHaveAttribute('src', mockExercise.options[index].imageUrl);
      });
    });

    it('should render 6 options for hard difficulty exercise', () => {
      // GIVEN: Hard difficulty exercise with 6 options
      const hardExercise = createMockExercise({
        difficulty: 'hard',
        options: [
          { id: '1', imageUrl: 'data:image/png;base64,opt1' },
          { id: '2', imageUrl: 'data:image/png;base64,opt2' },
          { id: '3', imageUrl: 'data:image/png;base64,opt3' },
          { id: '4', imageUrl: 'data:image/png;base64,opt4' },
          { id: '5', imageUrl: 'data:image/png;base64,opt5' },
          { id: '6', imageUrl: 'data:image/png;base64,opt6' },
        ],
      });

      render(
        <FragmentMatching
          exercise={hardExercise}
          onAnswer={mockOnAnswer}
          startTime={startTime}
        />
      );

      // WHEN: Component renders
      // THEN: All 6 options are visible
      const options = screen.getAllByTestId(/^fragment-option-/);
      expect(options).toHaveLength(6);
    });
  });

  describe('User Interactions', () => {
    it('should call onAnswer when user clicks an option', async () => {
      // GIVEN: Rendered component
      const user = userEvent.setup();
      render(
        <FragmentMatching
          exercise={mockExercise}
          onAnswer={mockOnAnswer}
          startTime={startTime}
        />
      );

      // WHEN: User clicks first option
      const firstOption = screen.getByTestId('fragment-option-0');
      await user.click(firstOption);

      // THEN: onAnswer callback is called with correct index and response time
      expect(mockOnAnswer).toHaveBeenCalledTimes(1);
      expect(mockOnAnswer).toHaveBeenCalledWith(
        0, // selectedIndex
        expect.any(Number) // responseTimeMs
      );

      // Response time should be reasonable (< 10 seconds for test)
      const responseTime = mockOnAnswer.mock.calls[0][1];
      expect(responseTime).toBeGreaterThanOrEqual(0);
      expect(responseTime).toBeLessThan(10000);
    });

    it('should call onAnswer with correct index for each option clicked', async () => {
      // GIVEN: Rendered component
      const user = userEvent.setup();
      const { rerender } = render(
        <FragmentMatching
          exercise={mockExercise}
          onAnswer={mockOnAnswer}
          startTime={startTime}
        />
      );

      // WHEN: User clicks third option (index 2)
      const thirdOption = screen.getByTestId('fragment-option-2');
      await user.click(thirdOption);

      // THEN: onAnswer is called with index 2
      expect(mockOnAnswer).toHaveBeenCalledWith(2, expect.any(Number));
    });

    it('should disable further clicks after answer is selected', async () => {
      // GIVEN: Rendered component
      const user = userEvent.setup();
      render(
        <FragmentMatching
          exercise={mockExercise}
          onAnswer={mockOnAnswer}
          startTime={startTime}
        />
      );

      // WHEN: User clicks first option
      const firstOption = screen.getByTestId('fragment-option-0');
      await user.click(firstOption);

      // Clear the mock to verify no new calls
      mockOnAnswer.mockClear();

      // AND: User tries to click second option
      const secondOption = screen.getByTestId('fragment-option-1');
      await user.click(secondOption);

      // THEN: onAnswer should NOT be called again
      expect(mockOnAnswer).not.toHaveBeenCalled();
    });

    it('should visually indicate selected option', async () => {
      // GIVEN: Rendered component
      const user = userEvent.setup();
      render(
        <FragmentMatching
          exercise={mockExercise}
          onAnswer={mockOnAnswer}
          startTime={startTime}
        />
      );

      // WHEN: User clicks an option
      const firstOption = screen.getByTestId('fragment-option-0');
      await user.click(firstOption);

      // THEN: Selected option should have visual indicator
      // This could be a border, class, or aria-selected attribute
      await waitFor(() => {
        expect(
          firstOption.classList.contains('border-primary') ||
          firstOption.classList.contains('ring-primary') ||
          firstOption.getAttribute('aria-selected') === 'true'
        ).toBe(true);
      });
    });

    it('should show hover state on options before selection', async () => {
      // GIVEN: Rendered component
      const user = userEvent.setup();
      render(
        <FragmentMatching
          exercise={mockExercise}
          onAnswer={mockOnAnswer}
          startTime={startTime}
        />
      );

      // WHEN: User hovers over an option
      const firstOption = screen.getByTestId('fragment-option-0');
      await user.hover(firstOption);

      // THEN: Option should have hover class or cursor-pointer
      expect(
        firstOption.classList.contains('hover:border-primary') ||
        firstOption.classList.contains('cursor-pointer')
      ).toBe(true);
    });
  });

  describe('Accessibility', () => {
    it('should have accessible labels for options', () => {
      // GIVEN: Rendered component
      render(
        <FragmentMatching
          exercise={mockExercise}
          onAnswer={mockOnAnswer}
          startTime={startTime}
        />
      );

      // WHEN: Checking option accessibility
      const options = screen.getAllByTestId(/^fragment-option-/);

      // THEN: Each option should have accessible alt text or aria-label
      options.forEach((option, index) => {
        const img = option.querySelector('img');
        expect(
          img?.getAttribute('alt') ||
          option.getAttribute('aria-label')
        ).toBeTruthy();
      });
    });

    it('should support keyboard navigation', async () => {
      // GIVEN: Rendered component
      const user = userEvent.setup();
      render(
        <FragmentMatching
          exercise={mockExercise}
          onAnswer={mockOnAnswer}
          startTime={startTime}
        />
      );

      // WHEN: User navigates with keyboard
      await user.tab(); // Focus first option

      // Get focused element
      const focusedElement = document.activeElement;

      // THEN: An option should be focused
      expect(focusedElement?.getAttribute('data-testid')).toMatch(/^fragment-option-/);
    });

    it('should support Enter key to select option', async () => {
      // GIVEN: Rendered component with keyboard user
      const user = userEvent.setup();
      render(
        <FragmentMatching
          exercise={mockExercise}
          onAnswer={mockOnAnswer}
          startTime={startTime}
        />
      );

      // WHEN: User tabs to option and presses Enter
      await user.tab();
      await user.keyboard('{Enter}');

      // THEN: onAnswer should be called
      expect(mockOnAnswer).toHaveBeenCalled();
    });
  });

  describe('Responsive Layout', () => {
    it('should render options grid container', () => {
      // GIVEN: Rendered component
      render(
        <FragmentMatching
          exercise={mockExercise}
          onAnswer={mockOnAnswer}
          startTime={startTime}
        />
      );

      // WHEN: Checking layout
      const optionsGrid = screen.getByTestId('fragment-options-grid');

      // THEN: Grid container exists with responsive classes
      expect(optionsGrid).toBeInTheDocument();
      expect(
        optionsGrid.classList.contains('grid') ||
        optionsGrid.className.includes('grid-cols')
      ).toBe(true);
    });

    it('should apply correct grid columns for mobile (2 cols)', () => {
      // GIVEN: Rendered component
      render(
        <FragmentMatching
          exercise={mockExercise}
          onAnswer={mockOnAnswer}
          startTime={startTime}
        />
      );

      // WHEN: Checking grid classes
      const optionsGrid = screen.getByTestId('fragment-options-grid');

      // THEN: Should have grid-cols-2 for mobile
      expect(optionsGrid.className).toMatch(/grid-cols-2/);
    });

    it('should apply correct grid columns for desktop (3-4 cols)', () => {
      // GIVEN: Rendered component
      render(
        <FragmentMatching
          exercise={mockExercise}
          onAnswer={mockOnAnswer}
          startTime={startTime}
        />
      );

      // WHEN: Checking responsive grid classes
      const optionsGrid = screen.getByTestId('fragment-options-grid');

      // THEN: Should have md:grid-cols-3 or md:grid-cols-4
      expect(
        optionsGrid.className.includes('md:grid-cols-3') ||
        optionsGrid.className.includes('md:grid-cols-4')
      ).toBe(true);
    });
  });

  describe('Edge Cases', () => {
    it('should handle exercise with minimum options (4)', () => {
      // GIVEN: Exercise with 4 options (minimum for easy)
      const minExercise = createMockExercise({
        options: [
          { id: '1', imageUrl: 'data:image/png;base64,opt1' },
          { id: '2', imageUrl: 'data:image/png;base64,opt2' },
          { id: '3', imageUrl: 'data:image/png;base64,opt3' },
          { id: '4', imageUrl: 'data:image/png;base64,opt4' },
        ],
      });

      // WHEN: Rendering component
      render(
        <FragmentMatching
          exercise={minExercise}
          onAnswer={mockOnAnswer}
          startTime={startTime}
        />
      );

      // THEN: All 4 options render correctly
      const options = screen.getAllByTestId(/^fragment-option-/);
      expect(options).toHaveLength(4);
    });

    it('should handle exercise with maximum options (6)', () => {
      // GIVEN: Exercise with 6 options (maximum for hard)
      const maxExercise = createMockExercise({
        options: Array.from({ length: 6 }, (_, i) => ({
          id: `${i + 1}`,
          imageUrl: `data:image/png;base64,opt${i + 1}`,
        })),
      });

      // WHEN: Rendering component
      render(
        <FragmentMatching
          exercise={maxExercise}
          onAnswer={mockOnAnswer}
          startTime={startTime}
        />
      );

      // THEN: All 6 options render correctly
      const options = screen.getAllByTestId(/^fragment-option-/);
      expect(options).toHaveLength(6);
    });

    it('should calculate response time accurately', async () => {
      // GIVEN: Rendered component with known start time
      const knownStartTime = Date.now();
      const user = userEvent.setup();

      render(
        <FragmentMatching
          exercise={mockExercise}
          onAnswer={mockOnAnswer}
          startTime={knownStartTime}
        />
      );

      // WHEN: Waiting 100ms then clicking
      await new Promise((resolve) => setTimeout(resolve, 100));

      const firstOption = screen.getByTestId('fragment-option-0');
      await user.click(firstOption);

      // THEN: Response time should be >= 100ms
      const responseTime = mockOnAnswer.mock.calls[0][1];
      expect(responseTime).toBeGreaterThanOrEqual(100);
      expect(responseTime).toBeLessThan(1000); // Reasonable upper bound
    });
  });

  describe('Performance', () => {
    it('should render efficiently with 6 options', () => {
      // GIVEN: Exercise with maximum options
      const largeExercise = createMockExercise({
        options: Array.from({ length: 6 }, (_, i) => ({
          id: `${i + 1}`,
          imageUrl: `data:image/png;base64,opt${i + 1}`,
        })),
      });

      // WHEN: Rendering component
      const { container } = render(
        <FragmentMatching
          exercise={largeExercise}
          onAnswer={mockOnAnswer}
          startTime={startTime}
        />
      );

      // THEN: Component renders without issues
      expect(container.querySelector('[data-testid="target-fragment"]')).toBeInTheDocument();
      expect(screen.getAllByTestId(/^fragment-option-/)).toHaveLength(6);
    });
  });
});
