/**
 * Odd Color Out Exercise Component
 * Story 4.2: Color Discrimination - Odd Color Out
 *
 * Displays a grid of color tiles where one is slightly different
 * Users tap the odd tile to submit their answer
 */

'use client';

import { motion } from 'framer-motion';
import type { ColorExercise } from '@/lib/exercises/color-discrimination/types';

export interface OddColorOutProps {
  exercise: ColorExercise;
  onSubmit: (userAnswer: number) => void;
}

/**
 * Calculate responsive grid layout based on tile count
 * @param tileCount Number of tiles (9, 12, or 16)
 * @returns Grid template columns string
 */
function getGridLayout(tileCount: number): { cols: number; rows: number } {
  switch (tileCount) {
    case 9:
      return { cols: 3, rows: 3 }; // 3x3
    case 12:
      return { cols: 4, rows: 3 }; // 4x3 (or 3x4 in portrait)
    case 16:
      return { cols: 4, rows: 4 }; // 4x4
    default:
      return { cols: 3, rows: 3 };
  }
}

/**
 * Odd Color Out Component
 * Renders a grid of color tiles with tap-to-select interaction
 */
export function OddColorOut({ exercise, onSubmit }: OddColorOutProps) {
  const { cols } = getGridLayout(exercise.colors.length);

  /**
   * Handle tile selection - submit immediately on click
   */
  const handleTileClick = (index: number) => {
    onSubmit(index);
  };

  /**
   * Handle keyboard interaction
   */
  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleTileClick(index);
    }
  };

  return (
    <div className="flex flex-col items-center gap-8 p-6">
      {/* Instructions */}
      <p className="text-lg text-center text-muted-foreground">
        Find the odd color out
      </p>

      {/* Color Tiles Grid */}
      <div
        data-testid="odd-grid"
        className="grid gap-3 max-w-4xl"
        style={{
          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
        }}
        role="group"
        aria-label="Color tiles - find the odd one"
      >
        {exercise.colors.map((color, index) => (
          <motion.button
            key={`odd-tile-${index}`}
            data-testid={`odd-tile-${index}`}
            onClick={() => handleTileClick(index)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="
              w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 lg:w-32 lg:h-32
              rounded-lg cursor-pointer
              border-2 border-border
              hover:border-primary hover:ring-2 hover:ring-primary/50
              focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary
              transition-all
            "
            style={{
              backgroundColor: color,
              minWidth: '48px',
              minHeight: '48px',
            }}
            aria-label={`Color tile ${index + 1} of ${exercise.colors.length}`}
          />
        ))}
      </div>

      {/* Accessibility hint */}
      <p className="text-xs text-muted-foreground text-center max-w-md">
        Tap the tile that looks different from the others
      </p>
    </div>
  );
}
