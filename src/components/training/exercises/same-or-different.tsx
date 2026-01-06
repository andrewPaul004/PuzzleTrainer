'use client';

/**
 * Same or Different Exercise Component
 * User must determine if two rotated shapes are the same or different (mirrored)
 * AC-MR-1: Two puzzle piece shapes side-by-side, rotated, user selects "Same" or "Different"
 */

import { motion } from 'framer-motion';
import Image from 'next/image';
import type { RotationExercise } from '@/lib/exercises/mental-rotation/types';
import { Button } from '@/components/ui/button';

export interface SameOrDifferentProps {
  exercise: RotationExercise;
  onSubmit: (answer: 'same' | 'different') => void;
}

export function SameOrDifferent({ exercise, onSubmit }: SameOrDifferentProps) {
  const { shapeA, shapeB } = exercise;

  // Build CSS transform strings for rotation and mirroring
  const transformA = `rotate(${shapeA.rotation}deg)${shapeA.isMirrored ? ' scaleX(-1)' : ''}`;
  const transformB = `rotate(${shapeB.rotation}deg)${shapeB.isMirrored ? ' scaleX(-1)' : ''}`;

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-8 p-4">
      {/* Instructions */}
      <div className="text-center">
        <h2 className="text-xl font-semibold text-foreground sm:text-2xl">
          Are these shapes the same or different?
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The shapes may be rotated or mirrored
        </p>
      </div>

      {/* Shape comparison area - responsive: column on mobile, row on tablet+ */}
      <div
        data-testid="same-different-container"
        className="flex flex-col items-center justify-center gap-8 sm:flex-row sm:gap-12"
      >
        {/* Shape A */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0, x: -20 }}
          animate={{ scale: 1, opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col items-center gap-3"
        >
          <span className="text-sm font-medium text-muted-foreground">Shape A</span>
          <div
            data-testid="shape-a"
            className="relative flex h-[150px] w-[150px] items-center justify-center sm:h-[200px] sm:w-[200px]"
            style={{
              transform: transformA,
              transition: 'transform 0.3s ease',
            }}
            aria-label={`Shape A rotated ${shapeA.rotation} degrees${shapeA.isMirrored ? ' and mirrored' : ''}`}
          >
            <Image
              src={shapeA.svgPath}
              alt="Shape A"
              width={200}
              height={200}
              className="h-full w-full object-contain"
              priority
            />
          </div>
        </motion.div>

        {/* Shape B */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0, x: 20 }}
          animate={{ scale: 1, opacity: 1, x: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="flex flex-col items-center gap-3"
        >
          <span className="text-sm font-medium text-muted-foreground">Shape B</span>
          <div
            data-testid="shape-b"
            className="relative flex h-[150px] w-[150px] items-center justify-center sm:h-[200px] sm:w-[200px]"
            style={{
              transform: transformB,
              transition: 'transform 0.3s ease',
            }}
            aria-label={`Shape B rotated ${shapeB.rotation} degrees${shapeB.isMirrored ? ' and mirrored' : ''}`}
          >
            <Image
              src={shapeB.svgPath}
              alt="Shape B"
              width={200}
              height={200}
              className="h-full w-full object-contain"
              priority
            />
          </div>
        </motion.div>
      </div>

      {/* Answer buttons - responsive: full-width on mobile, side-by-side on desktop */}
      <div className="flex w-full max-w-md flex-col gap-4 sm:flex-row">
        <Button
          data-testid="answer-same"
          onClick={() => onSubmit('same')}
          variant="default"
          size="lg"
          className="min-h-[44px] flex-1 text-lg font-semibold"
          aria-label="Select Same - shapes are identical"
        >
          Same
        </Button>
        <Button
          data-testid="answer-different"
          onClick={() => onSubmit('different')}
          variant="secondary"
          size="lg"
          className="min-h-[44px] flex-1 text-lg font-semibold"
          aria-label="Select Different - shapes are different"
        >
          Different
        </Button>
      </div>
    </div>
  );
}
