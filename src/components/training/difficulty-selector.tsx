'use client';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type DifficultyLevel = 'easy' | 'medium' | 'hard';

export interface DifficultySelectorProps {
  selectedDifficulty: DifficultyLevel;
  onDifficultyChange: (difficulty: DifficultyLevel) => void;
  className?: string;
}

const DIFFICULTY_OPTIONS: Array<{
  value: DifficultyLevel;
  label: string;
  description: string;
}> = [
  {
    value: 'easy',
    label: 'Easy',
    description: 'Relaxed pace',
  },
  {
    value: 'medium',
    label: 'Medium',
    description: 'Balanced challenge',
  },
  {
    value: 'hard',
    label: 'Hard',
    description: 'Maximum difficulty',
  },
];

export function DifficultySelector({
  selectedDifficulty,
  onDifficultyChange,
  className,
}: DifficultySelectorProps) {
  const handleClick = (difficulty: DifficultyLevel) => {
    // Don't trigger change if already selected
    if (difficulty === selectedDifficulty) {
      return;
    }
    onDifficultyChange(difficulty);
  };

  return (
    <div
      data-testid="difficulty-selector"
      className={cn('flex flex-col gap-4', className)}
    >
      <div className="flex flex-wrap gap-3">
        {DIFFICULTY_OPTIONS.map((option) => {
          const isSelected = option.value === selectedDifficulty;

          return (
            <Button
              key={option.value}
              data-testid={`difficulty-${option.value}`}
              data-selected={isSelected}
              role="button"
              tabIndex={0}
              variant={isSelected ? 'default' : 'outline'}
              onClick={() => handleClick(option.value)}
              className={cn(
                'flex flex-col items-center gap-1 px-6 py-4 h-auto',
                isSelected && 'ring-2 ring-primary ring-offset-2'
              )}
            >
              <span className="text-base font-semibold">{option.label}</span>
              <span className="text-xs opacity-80">{option.description}</span>
            </Button>
          );
        })}
      </div>
    </div>
  );
}
