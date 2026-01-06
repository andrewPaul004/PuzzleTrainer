/**
 * Component Tests: OddColorOut UI Component
 * Tests rendering, grid layout, tap interaction, and submission
 * Story 4.2 - AC-CD-2, AC-CD-4
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { OddColorOut } from '@/components/training/exercises/odd-color-out';
import type { ColorExercise } from '@/lib/exercises/color-discrimination/types';

describe('OddColorOut Component @P1 @story-4-2', () => {
  /**
   * @P1 AC-CD-2: Component renders grid with 9 tiles (Easy)
   * GIVEN OddColorOut component is mounted with easy exercise
   * WHEN it receives exercise prop with 9 colors
   * THEN it renders grid with 9 tiles
   */
  it('[P1] AC1: should render grid with 9 tiles for easy difficulty', () => {
    // GIVEN: Easy exercise with 9 tiles
    const mockExercise: ColorExercise = {
      id: 'test-odd-1',
      type: 'odd-one-out',
      difficulty: 'easy',
      colors: [
        '#ff0000', '#ff0000', '#ff0000',
        '#ff0000', '#ff0000', '#ff0000',
        '#ff0000', '#ff0000', '#ee1111', // Last one is odd
      ],
      correctAnswer: 8,
      timeLimit: 10000,
      deltaERange: { min: 10, max: 20 },
    };
    const onSubmit = vi.fn();

    // WHEN: Render component
    render(<OddColorOut exercise={mockExercise} onSubmit={onSubmit} />);

    // THEN: Grid is rendered
    expect(screen.getByTestId('odd-grid')).toBeInTheDocument();

    // AND: All 9 tiles are rendered
    const tiles = screen.getAllByTestId(/^odd-tile-/);
    expect(tiles).toHaveLength(9);
  });

  /**
   * @P1 AC-CD-4: Component renders grid with 12 tiles (Medium)
   * GIVEN OddColorOut component is mounted with medium exercise
   * WHEN it receives exercise prop with 12 colors
   * THEN it renders grid with 12 tiles
   */
  it('[P1] AC2: should render grid with 12 tiles for medium difficulty', () => {
    // GIVEN: Medium exercise with 12 tiles
    const mockExercise: ColorExercise = {
      id: 'test-odd-2',
      type: 'odd-one-out',
      difficulty: 'medium',
      colors: [
        '#ff0000', '#ff0000', '#ff0000', '#ff0000',
        '#ff0000', '#ff0000', '#ff0000', '#ff0000',
        '#ff0000', '#ff0000', '#ff0000', '#ee1111', // Last one is odd
      ],
      correctAnswer: 11,
      timeLimit: 7000,
      deltaERange: { min: 5, max: 10 },
    };
    const onSubmit = vi.fn();

    // WHEN: Render component
    render(<OddColorOut exercise={mockExercise} onSubmit={onSubmit} />);

    // THEN: All 12 tiles are rendered
    const tiles = screen.getAllByTestId(/^odd-tile-/);
    expect(tiles).toHaveLength(12);
  });

  /**
   * @P1 AC-CD-4: Component renders grid with 16 tiles (Hard)
   * GIVEN OddColorOut component is mounted with hard exercise
   * WHEN it receives exercise prop with 16 colors
   * THEN it renders grid with 16 tiles
   */
  it('[P1] AC2: should render grid with 16 tiles for hard difficulty', () => {
    // GIVEN: Hard exercise with 16 tiles
    const mockExercise: ColorExercise = {
      id: 'test-odd-3',
      type: 'odd-one-out',
      difficulty: 'hard',
      colors: [
        '#ff0000', '#ff0000', '#ff0000', '#ff0000',
        '#ff0000', '#ff0000', '#ff0000', '#ff0000',
        '#ff0000', '#ff0000', '#ff0000', '#ff0000',
        '#ff0000', '#ff0000', '#ff0000', '#ee1111', // Last one is odd
      ],
      correctAnswer: 15,
      timeLimit: 5000,
      deltaERange: { min: 2, max: 5 },
    };
    const onSubmit = vi.fn();

    // WHEN: Render component
    render(<OddColorOut exercise={mockExercise} onSubmit={onSubmit} />);

    // THEN: All 16 tiles are rendered
    const tiles = screen.getAllByTestId(/^odd-tile-/);
    expect(tiles).toHaveLength(16);
  });

  /**
   * @P1 AC-CD-2: Tiles have correct background colors
   * GIVEN component renders tiles
   * WHEN I inspect each tile
   * THEN each has the correct background color from exercise.colors
   */
  it('[P1] AC1: should display correct background colors for each tile', () => {
    // GIVEN: Exercise with distinct colors
    const mockExercise: ColorExercise = {
      id: 'test-odd-4',
      type: 'odd-one-out',
      difficulty: 'easy',
      colors: [
        '#ff0000', '#ff0000', '#ff0000',
        '#ff0000', '#ff0000', '#ff0000',
        '#ff0000', '#ff0000', '#ee1111',
      ],
      correctAnswer: 8,
      timeLimit: 10000,
      deltaERange: { min: 10, max: 20 },
    };
    const onSubmit = vi.fn();

    // WHEN: Render component
    render(<OddColorOut exercise={mockExercise} onSubmit={onSubmit} />);

    // THEN: Each tile has correct background color
    mockExercise.colors.forEach((color, index) => {
      const tile = screen.getByTestId(`odd-tile-${index}`);
      const bgColor = window.getComputedStyle(tile).backgroundColor;

      // Convert hex to rgb for comparison
      const r = parseInt(color.slice(1, 3), 16);
      const g = parseInt(color.slice(3, 5), 16);
      const b = parseInt(color.slice(5, 7), 16);
      const expectedRgb = `rgb(${r}, ${g}, ${b})`;

      expect(bgColor).toBe(expectedRgb);
    });
  });

  /**
   * @P1 AC-CD-2: Clicking tile calls onSubmit with tile index
   * GIVEN component is rendered
   * WHEN user clicks a tile
   * THEN onSubmit is called with that tile's index immediately
   */
  it('[P1] AC1: should call onSubmit with tile index when clicked', () => {
    // GIVEN: Exercise and mock onSubmit
    const mockExercise: ColorExercise = {
      id: 'test-odd-5',
      type: 'odd-one-out',
      difficulty: 'easy',
      colors: [
        '#ff0000', '#ff0000', '#ff0000',
        '#ff0000', '#ff0000', '#ff0000',
        '#ff0000', '#ff0000', '#ee1111',
      ],
      correctAnswer: 8,
      timeLimit: 10000,
      deltaERange: { min: 10, max: 20 },
    };
    const onSubmit = vi.fn();

    // WHEN: Render component
    render(<OddColorOut exercise={mockExercise} onSubmit={onSubmit} />);

    // AND: Click the 3rd tile (index 2)
    const tile2 = screen.getByTestId('odd-tile-2');
    fireEvent.click(tile2);

    // THEN: onSubmit is called with index 2
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith(2);
  });

  /**
   * @P1 AC-CD-2: Each tile has data-testid attribute
   * GIVEN component is rendered
   * WHEN I query by data-testid
   * THEN all required test IDs are present
   */
  it('[P1] AC1: should have required data-testid attributes', () => {
    // GIVEN: Exercise with 9 tiles
    const mockExercise: ColorExercise = {
      id: 'test-odd-6',
      type: 'odd-one-out',
      difficulty: 'easy',
      colors: [
        '#ff0000', '#ff0000', '#ff0000',
        '#ff0000', '#ff0000', '#ff0000',
        '#ff0000', '#ff0000', '#ee1111',
      ],
      correctAnswer: 8,
      timeLimit: 10000,
      deltaERange: { min: 10, max: 20 },
    };
    const onSubmit = vi.fn();

    // WHEN: Render component
    render(<OddColorOut exercise={mockExercise} onSubmit={onSubmit} />);

    // THEN: Grid has data-testid
    expect(screen.getByTestId('odd-grid')).toBeInTheDocument();

    // AND: All tiles have data-testid
    for (let i = 0; i < 9; i++) {
      expect(screen.getByTestId(`odd-tile-${i}`)).toBeInTheDocument();
    }
  });

  /**
   * @P1 AC-CD-2: Instructions are displayed
   * GIVEN component is rendered
   * WHEN I check for instructions
   * THEN "Find the odd color out" is shown
   */
  it('[P1] AC1: should display instructions', () => {
    // GIVEN: Exercise
    const mockExercise: ColorExercise = {
      id: 'test-odd-7',
      type: 'odd-one-out',
      difficulty: 'easy',
      colors: [
        '#ff0000', '#ff0000', '#ff0000',
        '#ff0000', '#ff0000', '#ff0000',
        '#ff0000', '#ff0000', '#ee1111',
      ],
      correctAnswer: 8,
      timeLimit: 10000,
      deltaERange: { min: 10, max: 20 },
    };
    const onSubmit = vi.fn();

    // WHEN: Render component
    render(<OddColorOut exercise={mockExercise} onSubmit={onSubmit} />);

    // THEN: Instructions are visible
    expect(screen.getByText(/find.*odd.*color/i)).toBeInTheDocument();
  });

  /**
   * @P1 AC-CD-2: Tiles meet 48px minimum touch target
   * GIVEN component renders tiles
   * WHEN I check tile dimensions
   * THEN each is at least 48px in both dimensions
   */
  it('[P1] AC2: should have minimum 48px touch target for tiles', () => {
    // GIVEN: Exercise
    const mockExercise: ColorExercise = {
      id: 'test-odd-8',
      type: 'odd-one-out',
      difficulty: 'easy',
      colors: [
        '#ff0000', '#ff0000', '#ff0000',
        '#ff0000', '#ff0000', '#ff0000',
        '#ff0000', '#ff0000', '#ee1111',
      ],
      correctAnswer: 8,
      timeLimit: 10000,
      deltaERange: { min: 10, max: 20 },
    };
    const onSubmit = vi.fn();

    // WHEN: Render component
    render(<OddColorOut exercise={mockExercise} onSubmit={onSubmit} />);

    // THEN: Each tile has inline minWidth and minHeight styles set to 48px
    mockExercise.colors.forEach((_, index) => {
      const tile = screen.getByTestId(`odd-tile-${index}`);

      // Check inline styles (works reliably in jsdom)
      expect(tile.style.minWidth).toBe('48px');
      expect(tile.style.minHeight).toBe('48px');
    });
  });

  /**
   * @P1 AC-CD-4: Grid layout is responsive (3x3 for 9 tiles)
   * GIVEN component renders with 9 tiles
   * WHEN I check grid layout
   * THEN grid uses CSS Grid with 3 columns
   */
  it('[P1] AC2: should use 3x3 grid layout for 9 tiles', () => {
    // GIVEN: Easy exercise with 9 tiles
    const mockExercise: ColorExercise = {
      id: 'test-odd-9',
      type: 'odd-one-out',
      difficulty: 'easy',
      colors: [
        '#ff0000', '#ff0000', '#ff0000',
        '#ff0000', '#ff0000', '#ff0000',
        '#ff0000', '#ff0000', '#ee1111',
      ],
      correctAnswer: 8,
      timeLimit: 10000,
      deltaERange: { min: 10, max: 20 },
    };
    const onSubmit = vi.fn();

    // WHEN: Render component
    render(<OddColorOut exercise={mockExercise} onSubmit={onSubmit} />);

    // THEN: Grid has 'grid' class and 3-column layout
    const grid = screen.getByTestId('odd-grid');
    expect(grid.className).toContain('grid');

    // AND: Grid has inline style for 3 columns (3x3 layout)
    expect(grid.style.gridTemplateColumns).toBe('repeat(3, minmax(0, 1fr))');
  });

  /**
   * @P1 AC-CD-4: Grid layout is responsive (4x3 or 3x4 for 12 tiles)
   * GIVEN component renders with 12 tiles
   * WHEN I check grid layout
   * THEN grid uses CSS Grid with 4 columns
   */
  it('[P1] AC2: should use 3x4 or 4x3 grid layout for 12 tiles', () => {
    // GIVEN: Medium exercise with 12 tiles
    const mockExercise: ColorExercise = {
      id: 'test-odd-10',
      type: 'odd-one-out',
      difficulty: 'medium',
      colors: [
        '#ff0000', '#ff0000', '#ff0000', '#ff0000',
        '#ff0000', '#ff0000', '#ff0000', '#ff0000',
        '#ff0000', '#ff0000', '#ff0000', '#ee1111',
      ],
      correctAnswer: 11,
      timeLimit: 7000,
      deltaERange: { min: 5, max: 10 },
    };
    const onSubmit = vi.fn();

    // WHEN: Render component
    render(<OddColorOut exercise={mockExercise} onSubmit={onSubmit} />);

    // THEN: Grid has 'grid' class and 4-column layout
    const grid = screen.getByTestId('odd-grid');
    expect(grid.className).toContain('grid');

    // AND: Grid has inline style for 4 columns (4x3 layout)
    expect(grid.style.gridTemplateColumns).toBe('repeat(4, minmax(0, 1fr))');
  });

  /**
   * @P1 AC-CD-4: Grid layout is responsive (4x4 for 16 tiles)
   * GIVEN component renders with 16 tiles
   * WHEN I check grid layout
   * THEN grid uses CSS Grid with 4 columns
   */
  it('[P1] AC2: should use 4x4 grid layout for 16 tiles', () => {
    // GIVEN: Hard exercise with 16 tiles
    const mockExercise: ColorExercise = {
      id: 'test-odd-11',
      type: 'odd-one-out',
      difficulty: 'hard',
      colors: [
        '#ff0000', '#ff0000', '#ff0000', '#ff0000',
        '#ff0000', '#ff0000', '#ff0000', '#ff0000',
        '#ff0000', '#ff0000', '#ff0000', '#ff0000',
        '#ff0000', '#ff0000', '#ff0000', '#ee1111',
      ],
      correctAnswer: 15,
      timeLimit: 5000,
      deltaERange: { min: 2, max: 5 },
    };
    const onSubmit = vi.fn();

    // WHEN: Render component
    render(<OddColorOut exercise={mockExercise} onSubmit={onSubmit} />);

    // THEN: Grid has 'grid' class and 4-column layout
    const grid = screen.getByTestId('odd-grid');
    expect(grid.className).toContain('grid');

    // AND: Grid has inline style for 4 columns (4x4 layout)
    expect(grid.style.gridTemplateColumns).toBe('repeat(4, minmax(0, 1fr))');
  });

  /**
   * @P2 Accessibility: Tiles have hover/focus states
   * GIVEN component renders tiles
   * WHEN I check for accessibility features
   * THEN tiles are keyboard-navigable with focus states
   */
  it('[P2] should support keyboard navigation with focus states', () => {
    // GIVEN: Exercise
    const mockExercise: ColorExercise = {
      id: 'test-odd-12',
      type: 'odd-one-out',
      difficulty: 'easy',
      colors: [
        '#ff0000', '#ff0000', '#ff0000',
        '#ff0000', '#ff0000', '#ff0000',
        '#ff0000', '#ff0000', '#ee1111',
      ],
      correctAnswer: 8,
      timeLimit: 10000,
      deltaERange: { min: 10, max: 20 },
    };
    const onSubmit = vi.fn();

    // WHEN: Render component
    render(<OddColorOut exercise={mockExercise} onSubmit={onSubmit} />);

    // THEN: Tiles are focusable (keyboard accessible)
    const firstTile = screen.getByTestId('odd-tile-0');
    expect(firstTile).toHaveAttribute('tabIndex');
  });
});
