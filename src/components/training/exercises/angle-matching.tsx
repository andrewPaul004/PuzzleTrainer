'use client';

/**
 * Angle Matching Exercise Component (Story 4.5)
 * User must find the matching shape from multiple options at various angles
 * AC-MR-2: Target shape shown, 4-6 options below, user taps matching shape
 */

import { motion } from 'framer-motion';
import Image from 'next/image';
import type { RotationExercise } from '@/lib/exercises/mental-rotation/types';
import { cn } from '@/lib/utils';

export interface AngleMatchingProps {
  exercise: RotationExercise;
  onSubmit: (answerIndex: number) => void;
}

export function AngleMatching({ exercise, onSubmit }: AngleMatchingProps) {
  const { shapeA, options } = exercise;

  // Build CSS transform string for target shape
  const targetTransform = `rotate(${shapeA.rotation}deg)${shapeA.isMirrored ? ' scaleX(-1)' : ''}`;

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-6 p-4 sm:gap-8">
      {/* Instructions */}
      <div className="text-center">
        <h2 className="text-xl font-semibold text-foreground sm:text-2xl">
          Find the matching shape below
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Look for the same shape at any angle
        </p>
      </div>

      {/* Target shape - large display at top */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0, y: -20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col items-center gap-3"
      >
        <span className="text-sm font-medium text-muted-foreground">Target Shape</span>
        <div
          data-testid="target-shape"
          className="relative flex h-[180px] w-[180px] items-center justify-center rounded-lg border-2 border-primary/20 bg-card/50 p-4 sm:h-[250px] sm:w-[250px]"
          style={{
            transform: targetTransform,
            transition: 'transform 0.3s ease',
          }}
          aria-label={`Target shape rotated ${shapeA.rotation} degrees${shapeA.isMirrored ? ' and mirrored' : ''}`}
        >
          <Image
            src={shapeA.svgPath}
            alt="Target shape"
            width={250}
            height={250}
            className="h-full w-full object-contain"
            priority
          />
        </div>
      </motion.div>

      {/* Options grid - responsive: 2 columns mobile, 3 columns tablet+ */}
      <div
        data-testid="angle-match-container"
        className="grid w-full max-w-2xl grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3"
      >
        {options?.map((option, index) => {
          const optionTransform = `rotate(${option.rotation}deg)${option.isMirrored ? ' scaleX(-1)' : ''}`;

          return (
            <motion.button
              key={index}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3, delay: 0.1 + index * 0.05 }}
              onClick={() => onSubmit(index)}
              data-testid={`option-${index}`}
              className={cn(
                'relative flex min-h-[120px] w-full items-center justify-center rounded-lg border-2 bg-card p-3 transition-all sm:min-h-[150px]',
                'hover:border-primary hover:bg-card/80 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                'active:scale-95',
                // Ensure minimum touch target size (44x44px per WCAG)
                'min-h-[44px] min-w-[44px]'
              )}
              aria-label={`Option ${index + 1}: Shape rotated ${option.rotation} degrees${option.isMirrored ? ' and mirrored' : ''}`}
            >
              <div
                style={{
                  transform: optionTransform,
                  transition: 'transform 0.3s ease',
                }}
                className="flex h-full w-full items-center justify-center"
              >
                <Image
                  src={option.svgPath}
                  alt={`Option ${index + 1}`}
                  width={150}
                  height={150}
                  className="h-full w-full object-contain"
                />
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
