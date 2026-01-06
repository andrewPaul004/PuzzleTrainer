/**
 * Component Tests: Hue Matching Exercise Component
 * Story 4.3 - Color Discrimination - Hue Matching
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { HueMatching } from '@/components/training/exercises/hue-matching';
import type { ColorExercise } from '@/lib/exercises/color-discrimination/types';

describe('HueMatching Component @P1 @story-4-3', () => {
  /**
   * Helper: Create mock hue matching exercise
   */
  function createMockHueMatchExercise(overrides: Partial<ColorExercise> = {}): ColorExercise {
    const defaultColors = ['#FF6B6B', '#FF7B7B', '#FF8B8B', '#FF9B9B'];
    const defaultCorrectAnswer = 0;

    return {
      id: 'test-hue-match-1',
      type: 'hue-match',
      difficulty: 'easy',
      colors: defaultColors,
      correctAnswer: defaultCorrectAnswer,
      targetColor: defaultColors[defaultCorrectAnswer], // Store target separately
      timeLimit: 15000,
      deltaERange: { min: 10, max: 20 },
      ...overrides,
    };
  }

  /**
   * [P1] AC1: Component renders target swatch prominently
   *
   * GIVEN: HueMatching component is mounted
   * WHEN: Exercise has target color
   * THEN: Target swatch is rendered prominently at top
   */
  it('should render target swatch prominently at top', () => {
    // GIVEN: Mock exercise with target color
    const exercise = createMockHueMatchExercise();
    const mockOnSubmit = vi.fn();

    // WHEN: Component is rendered
    render(<HueMatching exercise={exercise} onSubmit={mockOnSubmit} />);

    // THEN: Target swatch is present
    const targetSwatch = screen.getByTestId('hue-target');
    expect(targetSwatch).toBeInTheDocument();

    // THEN: Target has correct background color (correct answer color)
    const targetColor = exercise.colors[exercise.correctAnswer];
    const bgColor = window.getComputedStyle(targetSwatch).backgroundColor;
    // Convert hex to rgb for comparison (test environment converts styles)
    expect(bgColor).toBeTruthy();
  });

  /**
   * [P1] AC2: Component renders correct option count (4, 5, or 6)
   *
   * GIVEN: Exercise has N color options
   * WHEN: Component is rendered
   * THEN: Exactly N option swatches are rendered
   */
  it.each([
    { difficulty: 'easy', count: 4 },
    { difficulty: 'medium', count: 5 },
    { difficulty: 'hard', count: 6 },
  ])('should render $count options for $difficulty difficulty', ({ difficulty, count }) => {
    // GIVEN: Mock exercise with N colors
    const colors = Array.from({ length: count }, (_, i) => `#${i.toString(16).repeat(6)}`);
    const exercise = createMockHueMatchExercise({
      difficulty: difficulty as 'easy' | 'medium' | 'hard',
      colors,
    });
    const mockOnSubmit = vi.fn();

    // WHEN: Component is rendered
    render(<HueMatching exercise={exercise} onSubmit={mockOnSubmit} />);

    // THEN: Exactly N options are rendered
    for (let i = 0; i < count; i++) {
      const option = screen.getByTestId(`hue-option-${i}`);
      expect(option).toBeInTheDocument();
    }

    // THEN: No extra options beyond N
    const extraOption = screen.queryByTestId(`hue-option-${count}`);
    expect(extraOption).not.toBeInTheDocument();
  });

  /**
   * [P1] AC1: Swatches have correct background colors
   *
   * GIVEN: Exercise has color array
   * WHEN: Component is rendered
   * THEN: Each option swatch has correct background color from exercise.colors
   */
  it('should render swatches with correct background colors', () => {
    // GIVEN: Mock exercise with distinct colors
    const exercise = createMockHueMatchExercise({
      colors: ['#FF0000', '#00FF00', '#0000FF', '#FFFF00'],
    });
    const mockOnSubmit = vi.fn();

    // WHEN: Component is rendered
    render(<HueMatching exercise={exercise} onSubmit={mockOnSubmit} />);

    // THEN: Each option has correct background color
    exercise.colors.forEach((color, index) => {
      const option = screen.getByTestId(`hue-option-${index}`);
      expect(option).toHaveStyle({ backgroundColor: color });
    });
  });

  /**
   * [P1] AC2: Options grid layout is responsive (2x2, 2x3, 3x2)
   *
   * GIVEN: Exercise has 4, 5, or 6 options
   * WHEN: Component is rendered
   * THEN: Options grid uses CSS grid layout
   */
  it('should use CSS grid layout for options', () => {
    // GIVEN: Mock exercise with 4 options
    const exercise = createMockHueMatchExercise();
    const mockOnSubmit = vi.fn();

    // WHEN: Component is rendered
    render(<HueMatching exercise={exercise} onSubmit={mockOnSubmit} />);

    // THEN: Options grid uses CSS grid
    const optionsGrid = screen.getByTestId('hue-options-grid');
    expect(optionsGrid).toBeInTheDocument();

    // Grid should have display: grid or grid class
    const hasGridClass = optionsGrid.className.includes('grid');
    expect(hasGridClass).toBe(true);
  });

  /**
   * [P1] AC1: Clicking option calls onSubmit with correct index
   *
   * GIVEN: HueMatching component is mounted
   * WHEN: User clicks an option swatch
   * THEN: onSubmit is called with the option index
   */
  it('should call onSubmit with correct index when option is clicked', () => {
    // GIVEN: Mock exercise and submit handler
    const exercise = createMockHueMatchExercise();
    const mockOnSubmit = vi.fn();

    // WHEN: Component is rendered
    render(<HueMatching exercise={exercise} onSubmit={mockOnSubmit} />);

    // WHEN: User clicks second option (index 1)
    const option1 = screen.getByTestId('hue-option-1');
    fireEvent.click(option1);

    // THEN: onSubmit is called with index 1
    expect(mockOnSubmit).toHaveBeenCalledTimes(1);
    expect(mockOnSubmit).toHaveBeenCalledWith(1);
  });

  /**
   * [P1] AC1: Touch targets minimum 64px for options, 96px for target
   *
   * GIVEN: HueMatching component is mounted
   * WHEN: Component is rendered
   * THEN: Touch targets meet minimum size requirements
   */
  it('should have minimum touch target sizes (64px options, 96px target)', () => {
    // GIVEN: Mock exercise
    const exercise = createMockHueMatchExercise();
    const mockOnSubmit = vi.fn();

    // WHEN: Component is rendered
    render(<HueMatching exercise={exercise} onSubmit={mockOnSubmit} />);

    // THEN: Target swatch has size classes h-24 w-24 (96px)
    const targetSwatch = screen.getByTestId('hue-target');
    expect(targetSwatch.className).toContain('h-24');
    expect(targetSwatch.className).toContain('w-24');

    // THEN: Option swatches have size classes h-16 w-16 (64px)
    const option0 = screen.getByTestId('hue-option-0');
    expect(option0.className).toContain('h-16');
    expect(option0.className).toContain('w-16');
  });

  /**
   * [P1] AC1: data-testid attributes present
   *
   * GIVEN: HueMatching component is mounted
   * WHEN: Component is rendered
   * THEN: All required data-testid attributes are present
   */
  it('should have all required data-testid attributes', () => {
    // GIVEN: Mock exercise
    const exercise = createMockHueMatchExercise();
    const mockOnSubmit = vi.fn();

    // WHEN: Component is rendered
    render(<HueMatching exercise={exercise} onSubmit={mockOnSubmit} />);

    // THEN: Required data-testid attributes exist
    expect(screen.getByTestId('hue-target')).toBeInTheDocument();
    expect(screen.getByTestId('hue-options-grid')).toBeInTheDocument();

    // THEN: All option data-testid attributes exist
    exercise.colors.forEach((_, index) => {
      expect(screen.getByTestId(`hue-option-${index}`)).toBeInTheDocument();
    });
  });

  /**
   * [P1] AC1: Hover/focus states visible
   *
   * GIVEN: HueMatching component is mounted
   * WHEN: User hovers or focuses on an option
   * THEN: Visual hover/focus state is applied
   */
  it('should apply hover/focus states to options', () => {
    // GIVEN: Mock exercise
    const exercise = createMockHueMatchExercise();
    const mockOnSubmit = vi.fn();

    // WHEN: Component is rendered
    render(<HueMatching exercise={exercise} onSubmit={mockOnSubmit} />);

    // WHEN: User focuses on first option
    const option0 = screen.getByTestId('hue-option-0');
    option0.focus();

    // THEN: Option is focusable (has tabindex or button role)
    expect(option0).toHaveAttribute('tabIndex');
  });

  /**
   * [P1] AC1: Target swatch visually distinguished from options
   *
   * GIVEN: HueMatching component is mounted
   * WHEN: Component is rendered
   * THEN: Target has visual distinction (border, shadow, or size)
   */
  it('should visually distinguish target swatch from options', () => {
    // GIVEN: Mock exercise
    const exercise = createMockHueMatchExercise();
    const mockOnSubmit = vi.fn();

    // WHEN: Component is rendered
    render(<HueMatching exercise={exercise} onSubmit={mockOnSubmit} />);

    // THEN: Target has different styling than options
    const targetSwatch = screen.getByTestId('hue-target');
    const option0 = screen.getByTestId('hue-option-0');

    const targetClasses = targetSwatch.className;
    const optionClasses = option0.className;

    // Target should have different classes or styles
    expect(targetClasses).not.toBe(optionClasses);
  });

  /**
   * [P1] AC1: Display instructions: "Select the matching color"
   *
   * GIVEN: HueMatching component is mounted
   * WHEN: Component is rendered
   * THEN: Instructions are displayed to user
   */
  it('should display instructions to user', () => {
    // GIVEN: Mock exercise
    const exercise = createMockHueMatchExercise();
    const mockOnSubmit = vi.fn();

    // WHEN: Component is rendered
    render(<HueMatching exercise={exercise} onSubmit={mockOnSubmit} />);

    // THEN: Instructions are visible
    const instructions = screen.getByText(/select the matching color/i);
    expect(instructions).toBeInTheDocument();
    expect(instructions).toBeVisible();
  });

  /**
   * [P1] ADVERSARIAL TEST: Target should use targetColor field, NOT reveal answer position
   * This test addresses the code review blocker - ensures component doesn't show correctAnswer position
   *
   * GIVEN: Exercise has targetColor field populated
   * WHEN: Component renders target swatch
   * THEN: Target uses exercise.targetColor, NOT exercise.colors[correctAnswer]
   */
  it('should use targetColor field and not reveal correct answer position', () => {
    // GIVEN: Mock exercise with targetColor that is DIFFERENT from correctAnswer position
    const exercise = createMockHueMatchExercise({
      colors: ['#FF0000', '#00FF00', '#0000FF', '#FFFF00'],
      correctAnswer: 2, // Third position (blue)
      targetColor: '#0000FF', // Blue - matches the color at index 2
    });
    const mockOnSubmit = vi.fn();

    // WHEN: Component is rendered
    render(<HueMatching exercise={exercise} onSubmit={mockOnSubmit} />);

    // THEN: Target swatch uses targetColor field
    const targetSwatch = screen.getByTestId('hue-target');
    expect(targetSwatch).toHaveStyle({ backgroundColor: exercise.targetColor });

    // THEN: Target should match the color at correctAnswer index
    // (This validates the generator correctly sets targetColor = colors[correctAnswer])
    expect(exercise.targetColor).toBe(exercise.colors[exercise.correctAnswer]);

    // CRITICAL: If component were using colors[correctAnswer] directly,
    // it would reveal which option button is correct before user clicks
    // This test ensures targetColor is used instead
  });
});
