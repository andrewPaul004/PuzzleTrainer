'use client';

/**
 * Target Finding Exercise Component
 *
 * Displays a cluttered field with target items hidden among distractors.
 * Users select all target items by clicking/tapping them.
 */

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import type { VisualSearchExercise, SearchItem } from '@/lib/exercises/visual-search/types';

interface TargetFindingProps {
  exercise: VisualSearchExercise;
  onSubmit: (selectedIndices: number[]) => void;
}

/**
 * Render an SVG shape based on the item's shape property
 */
function renderShape(shape: SearchItem['shape'], color: string, size: number) {
  const halfSize = size / 2;

  switch (shape) {
    case 'circle':
      return (
        <circle cx={halfSize} cy={halfSize} r={halfSize * 0.9} fill={color} />
      );

    case 'square':
      return (
        <rect
          x={halfSize * 0.1}
          y={halfSize * 0.1}
          width={size * 0.9}
          height={size * 0.9}
          fill={color}
        />
      );

    case 'triangle':
      return (
        <polygon
          points={`${halfSize},${size * 0.1} ${size * 0.9},${size * 0.9} ${size * 0.1},${size * 0.9}`}
          fill={color}
        />
      );

    case 'diamond':
      return (
        <polygon
          points={`${halfSize},${size * 0.1} ${size * 0.9},${halfSize} ${halfSize},${size * 0.9} ${size * 0.1},${halfSize}`}
          fill={color}
        />
      );

    default:
      return null;
  }
}

export function TargetFinding({ exercise, onSubmit }: TargetFindingProps) {
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);

  // Combine targets and distractors into single array
  const allItems = [...exercise.targets, ...exercise.distractors];

  const handleItemClick = (index: number) => {
    setSelectedIndices(prev => {
      if (prev.includes(index)) {
        // Deselect
        return prev.filter(i => i !== index);
      } else {
        // Select
        return [...prev, index];
      }
    });
  };

  const handleSubmit = () => {
    onSubmit(selectedIndices);
  };

  return (
    <div data-testid="target-finding-container" className="flex flex-col h-full">
      {/* Target Description */}
      <div
        data-testid="target-description"
        className="text-center text-lg font-semibold mb-4 px-4"
        aria-live="polite"
      >
        {exercise.targetDescription}
      </div>

      {/* Scrollable Search Field */}
      <div className="flex-1 overflow-auto p-4">
        <div
          data-testid="search-field"
          className="relative mx-auto"
          style={{
            width: `${exercise.fieldSize.width}px`,
            height: `${exercise.fieldSize.height}px`,
            minWidth: `${exercise.fieldSize.width}px`,
            minHeight: `${exercise.fieldSize.height}px`,
          }}
          role="region"
          aria-label="Visual search field"
        >
          {allItems.map((item, index) => {
            const isSelected = selectedIndices.includes(index);

            return (
              <button
                key={item.id}
                data-testid={`item-${index}`}
                onClick={() => handleItemClick(index)}
                aria-pressed={isSelected}
                aria-label={`Item ${index + 1}: ${item.color} ${item.shape}`}
                className={`absolute cursor-pointer transition-all duration-150 ${
                  isSelected
                    ? 'ring-4 ring-violet-500 ring-offset-2 scale-110'
                    : 'hover:scale-105'
                }`}
                style={{
                  left: `${item.x}%`,
                  top: `${item.y}%`,
                  width: `${Math.max(44, item.size)}px`,
                  height: `${Math.max(44, item.size)}px`,
                  transform: 'translate(-50%, -50%)',
                }}
              >
                {/* SVG Shape */}
                <svg
                  width={item.size}
                  height={item.size}
                  viewBox={`0 0 ${item.size} ${item.size}`}
                  className="pointer-events-none mx-auto"
                >
                  {renderShape(item.shape, item.color, item.size)}
                </svg>

                {/* Checkmark for selected items */}
                {isSelected && (
                  <div
                    className="absolute inset-0 flex items-center justify-center pointer-events-none"
                    aria-hidden="true"
                  >
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      className="text-white drop-shadow-lg"
                    >
                      <path
                        d="M5 13l4 4L19 7"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Submit Button */}
      <div className="p-4 border-t border-border">
        <Button
          data-testid="submit-button"
          onClick={handleSubmit}
          className="w-full"
          size="lg"
        >
          Submit Answer ({selectedIndices.length} selected)
        </Button>
      </div>
    </div>
  );
}
