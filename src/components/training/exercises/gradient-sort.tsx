/**
 * Gradient Sort Exercise Component
 * Story 4.1: Color Discrimination - Gradient Sorting
 *
 * Displays color swatches that users arrange from light to dark
 * Supports drag-and-drop (desktop) and tap-to-swap (mobile)
 */

'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import type { ColorExercise } from '@/lib/exercises/color-discrimination/types';

export interface GradientSortProps {
  exercise: ColorExercise;
  onSubmit: (userAnswer: number[]) => void;
}

/**
 * Gradient Sort Component
 * Renders color swatches with drag-and-drop and tap-to-swap interaction
 */
export function GradientSort({ exercise, onSubmit }: GradientSortProps) {
  // Track current order of colors (indices into exercise.colors array)
  const [order, setOrder] = useState<number[]>(() =>
    exercise.colors.map((_, i) => i)
  );

  // Track selected swatch for tap-to-swap (mobile)
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  // Drag-and-drop state
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  // Track focused swatch for keyboard navigation
  const [focusedIndex, setFocusedIndex] = useState<number>(0);

  /**
   * Handle tap-to-swap interaction (mobile)
   * First tap selects, second tap swaps
   */
  const handleTap = (index: number) => {
    if (selectedIndex === null) {
      // First tap - select this swatch
      setSelectedIndex(index);
    } else if (selectedIndex === index) {
      // Tap same swatch - deselect
      setSelectedIndex(null);
    } else {
      // Second tap - swap the two swatches
      const newOrder = [...order];
      [newOrder[selectedIndex], newOrder[index]] = [
        newOrder[index],
        newOrder[selectedIndex],
      ];
      setOrder(newOrder);
      setSelectedIndex(null);
    }
  };

  /**
   * Handle drag start
   */
  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  /**
   * Handle drag over (required to allow drop)
   */
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  /**
   * Handle drop - swap dragged swatch with drop target
   */
  const handleDrop = (targetIndex: number) => {
    if (draggedIndex === null) return;

    const newOrder = [...order];
    [newOrder[draggedIndex], newOrder[targetIndex]] = [
      newOrder[targetIndex],
      newOrder[draggedIndex],
    ];
    setOrder(newOrder);
    setDraggedIndex(null);
  };

  /**
   * Handle submit button
   */
  const handleSubmit = () => {
    onSubmit(order);
  };

  /**
   * Handle keyboard navigation
   * Arrow keys: Navigate between swatches
   * Space/Enter: Select swatch (same as tap)
   * Tab: Move to submit button
   */
  const handleKeyboardNavigation = (e: React.KeyboardEvent, index: number) => {
    const swatchCount = order.length;

    switch (e.key) {
      case 'ArrowRight':
        e.preventDefault();
        setFocusedIndex((index + 1) % swatchCount);
        break;
      case 'ArrowLeft':
        e.preventDefault();
        setFocusedIndex((index - 1 + swatchCount) % swatchCount);
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        handleTap(index);
        break;
    }
  };

  return (
    <div className="flex flex-col items-center gap-8 p-6">
      {/* Instructions */}
      <p className="text-lg text-center text-muted-foreground">
        Arrange colors from light to dark
      </p>

      {/* Color Swatches Grid */}
      <div
        className="flex flex-wrap justify-center gap-4 max-w-4xl"
        role="group"
        aria-label="Color swatches to arrange"
      >
        {order.map((colorIndex, positionIndex) => (
          <motion.div
            key={`swatch-${positionIndex}`}
            data-testid={`color-swatch-${positionIndex}`}
            draggable
            onDragStart={() => handleDragStart(positionIndex)}
            onDragOver={handleDragOver}
            onDrop={() => handleDrop(positionIndex)}
            onClick={() => handleTap(positionIndex)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`
              w-24 h-24 md:w-32 md:h-32 rounded-lg cursor-pointer transition-all
              border-4
              ${
                selectedIndex === positionIndex
                  ? 'border-primary ring-4 ring-primary/50'
                  : 'border-border'
              }
              ${draggedIndex === positionIndex ? 'opacity-50' : 'opacity-100'}
              hover:border-primary
            `}
            style={{
              backgroundColor: exercise.colors[colorIndex],
            }}
            role="button"
            tabIndex={focusedIndex === positionIndex ? 0 : -1}
            aria-label={`Color swatch ${positionIndex + 1} of ${order.length}${
              selectedIndex === positionIndex ? ', selected for swapping' : ''
            }${focusedIndex === positionIndex ? ', focused' : ''}`}
            aria-pressed={selectedIndex === positionIndex}
            onKeyDown={(e) => handleKeyboardNavigation(e, positionIndex)}
            onFocus={() => setFocusedIndex(positionIndex)}
          />
        ))}
      </div>

      {/* Tap-to-swap hint (mobile) */}
      {selectedIndex !== null && (
        <p className="text-sm text-primary text-center">
          Tap another swatch to swap positions
        </p>
      )}

      {/* Submit Button */}
      <Button
        onClick={handleSubmit}
        size="lg"
        data-testid="submit-answer"
        className="min-w-[200px]"
      >
        Submit Answer
      </Button>
    </div>
  );
}
