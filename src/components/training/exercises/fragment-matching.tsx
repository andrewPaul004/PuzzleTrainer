/**
 * Fragment Matching Exercise Component
 * Story 3.5: Pattern Recognition - Fragment Matching Exercise
 *
 * Displays a target fragment and multiple option sections
 * User selects which section contains the fragment
 */

'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { motion } from 'framer-motion';
import type { FragmentMatchingExercise } from '@/lib/exercises/pattern-recognition/types';

export interface FragmentMatchingProps {
  exercise: FragmentMatchingExercise;
  onAnswer: (selectedIndex: number, responseTimeMs: number) => void;
  startTime: number;
}

/**
 * Fragment Matching Component
 * Renders target fragment and clickable option sections
 */
export function FragmentMatching({
  exercise,
  onAnswer,
  startTime,
}: FragmentMatchingProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const handleSelect = (index: number) => {
    if (selectedIndex !== null) return; // Already answered

    setSelectedIndex(index);
    const responseTime = Date.now() - startTime;
    onAnswer(index, responseTime);
  };

  return (
    <div className="flex flex-col items-center gap-8 p-6">
      {/* Target Fragment */}
      <Card className="p-4 border-2 border-primary">
        <p className="text-sm text-muted-foreground mb-2 text-center">
          Find this fragment:
        </p>
        <img
          src={exercise.targetFragment}
          alt="Target fragment"
          data-testid="target-fragment"
          className="max-w-[200px] max-h-[200px] object-contain mx-auto"
        />
      </Card>

      {/* Options Grid */}
      <div
        className="grid grid-cols-2 md:grid-cols-3 gap-4 w-full max-w-4xl"
        data-testid="fragment-options-grid"
      >
        {exercise.options.map((option, index) => (
          <motion.button
            key={option.id}
            onClick={() => handleSelect(index)}
            disabled={selectedIndex !== null}
            whileHover={selectedIndex === null ? { scale: 1.05 } : {}}
            whileTap={selectedIndex === null ? { scale: 0.95 } : {}}
            data-testid={`fragment-option-${index}`}
            aria-selected={selectedIndex === index}
            className={`
              relative overflow-hidden rounded-lg border-2 p-2 transition-all
              ${
                selectedIndex === index
                  ? 'border-primary ring-2 ring-primary'
                  : 'border-border'
              }
              ${
                selectedIndex === null
                  ? 'hover:border-primary cursor-pointer'
                  : 'cursor-not-allowed opacity-75'
              }
            `}
            aria-label={`Option ${index + 1}`}
          >
            <img
              src={option.imageUrl}
              alt={`Option ${index + 1}`}
              className="w-full h-auto object-cover rounded"
            />
          </motion.button>
        ))}
      </div>
    </div>
  );
}
