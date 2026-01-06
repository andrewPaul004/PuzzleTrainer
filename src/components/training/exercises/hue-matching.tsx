'use client';

/**
 * Hue Matching Exercise Component
 * User must select the color swatch that matches the target
 * AC-CD-3, AC-CD-4: Target swatch prominently displayed, 4-6 option swatches below in responsive grid
 */

import { motion } from 'framer-motion';
import type { ColorExercise } from '@/lib/exercises/color-discrimination/types';

export interface HueMatchingProps {
  exercise: ColorExercise;
  onSubmit: (userAnswer: number) => void;
}

export function HueMatching({ exercise, onSubmit }: HueMatchingProps) {
  const optionCount = exercise.colors.length;

  // Responsive grid layout based on option count
  // 4 options: 2x2, 5 options: 2x3 (with gap), 6 options: 3x2
  const gridClass =
    optionCount === 4
      ? 'grid-cols-2 grid-rows-2'
      : optionCount === 5
        ? 'grid-cols-2 sm:grid-cols-3'
        : 'grid-cols-2 sm:grid-cols-3';

  // Target color stored separately in exercise data to avoid revealing answer position
  // CRITICAL FIX: Do NOT use exercise.colors[correctAnswer] as that reveals the answer!
  const targetColor = exercise.targetColor || exercise.colors[0];

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-8 p-4">
      {/* Instructions */}
      <div className="text-center">
        <h2 className="text-xl font-semibold text-foreground sm:text-2xl">
          Select the matching color
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Tap the color that matches the target
        </p>
      </div>

      {/* Target swatch - prominently displayed at top */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col items-center gap-3"
      >
        <span className="text-sm font-medium text-muted-foreground">Target Color</span>
        <div
          data-testid="hue-target"
          className="h-24 w-24 cursor-default rounded-lg border-2 border-foreground/20 shadow-lg transition-all sm:h-28 sm:w-28"
          style={{ backgroundColor: targetColor }}
          aria-label="Target color to match"
        />
      </motion.div>

      {/* Option swatches - responsive grid below target */}
      <div
        data-testid="hue-options-grid"
        className={`grid ${gridClass} gap-4 sm:gap-6`}
      >
        {exercise.colors.map((color, index) => (
          <motion.button
            key={`${exercise.id}-option-${index}`}
            data-testid={`hue-option-${index}`}
            type="button"
            onClick={() => onSubmit(index)}
            className="h-16 w-16 rounded-lg border-2 border-transparent shadow-md transition-all hover:scale-105 hover:border-primary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 active:scale-95 sm:h-20 sm:w-20"
            style={{ backgroundColor: color }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.2, delay: 0.1 + index * 0.05 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            aria-label={`Color option ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
