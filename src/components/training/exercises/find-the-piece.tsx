/**
 * Find the Piece Exercise Component
 * Story 3.6: Pattern Recognition - Find the Piece Exercise
 *
 * Displays a target piece and a field of pieces (distractors + target)
 * User clicks the matching piece in the field
 */

'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { motion } from 'framer-motion';
import type { FindThePieceExercise } from '@/lib/exercises/pattern-recognition/types';

export interface FindThePieceProps {
  exercise: FindThePieceExercise;
  onAnswer: (pieceId: string, responseTimeMs: number) => void;
  startTime: number;
}

/**
 * Find the Piece Component
 * AC1-AC4, AC8: Renders target piece and clickable field pieces with responsive layout
 */
export function FindThePiece({
  exercise,
  onAnswer,
  startTime,
}: FindThePieceProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const handleSelect = (pieceId: string) => {
    if (selectedId !== null) return; // Already answered (AC4: disable after answer)

    setSelectedId(pieceId);
    const responseTime = Date.now() - startTime;
    onAnswer(pieceId, responseTime); // AC4: Immediate feedback
  };

  return (
    <div className="flex flex-col items-center gap-6 p-4 md:p-6">
      {/* Target Piece - AC1 */}
      <Card className="p-4 border-2 border-primary bg-card">
        <p className="text-sm text-muted-foreground mb-2 text-center font-medium">
          Find this piece:
        </p>
        <div className="flex items-center justify-center">
          <img
            src={exercise.targetPiece}
            alt="Target piece to find"
            data-testid="target-piece"
            className="max-w-[120px] max-h-[120px] md:max-w-[150px] md:max-h-[150px] object-contain"
          />
        </div>
      </Card>

      {/* Field of Pieces - AC2, AC8: Responsive grid layout */}
      <div
        className="
          grid gap-2 md:gap-3 w-full max-w-6xl
          grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7
        "
        data-testid="pieces-field"
        role="group"
        aria-label="Piece options"
      >
        {exercise.field.pieces.map((piece) => (
          <motion.button
            key={piece.id}
            onClick={() => handleSelect(piece.id)}
            disabled={selectedId !== null}
            whileHover={selectedId === null ? { scale: 1.05 } : {}}
            whileTap={selectedId === null ? { scale: 0.95 } : {}}
            data-testid={`piece-option-${piece.id}`}
            data-is-correct={piece.id === exercise.correctPieceId}
            aria-selected={selectedId === piece.id}
            aria-label={`Piece option ${exercise.field.pieces.indexOf(piece) + 1}`}
            className={`
              relative aspect-square overflow-hidden rounded-md border-2 p-1.5 transition-all
              min-h-[60px] md:min-h-[80px]
              ${
                selectedId === piece.id
                  ? 'border-primary ring-2 ring-primary'
                  : 'border-border'
              }
              ${
                selectedId === null
                  ? 'hover:border-primary hover:shadow-md cursor-pointer'
                  : 'cursor-not-allowed opacity-60'
              }
            `}
          >
            <img
              src={piece.imageUrl}
              alt=""
              className="w-full h-full object-cover rounded-sm"
              draggable={false}
            />
          </motion.button>
        ))}
      </div>
    </div>
  );
}
