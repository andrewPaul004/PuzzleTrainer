/**
 * DifficultySelector Component
 * Story 8.2: Difficulty Preferences
 * Allows users to select default training difficulty level
 */

'use client';

import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { Target, Turtle, Zap } from 'lucide-react';

const DIFFICULTY_OPTIONS = [
  {
    value: 'easy' as const,
    label: 'Easy',
    description: 'Relaxed training, more time per round',
    icon: Turtle,
  },
  {
    value: 'medium' as const,
    label: 'Medium',
    description: 'Balanced challenge, standard timing',
    icon: Target,
  },
  {
    value: 'hard' as const,
    label: 'Hard',
    description: 'Intense training, less time per round',
    icon: Zap,
  },
];

/**
 * DifficultySelector Component
 *
 * Renders a dropdown selector for default training difficulty.
 * Selection persists immediately to settingsStore via Zustand persist middleware.
 *
 * @example
 * ```tsx
 * <DifficultySelector />
 * ```
 */
export function DifficultySelector() {
  const { defaultDifficulty, setDefaultDifficulty } = useSettingsStore();

  return (
    <div className="space-y-2">
      <Label htmlFor="difficulty-select" data-testid="difficulty-selector-label">
        Default Difficulty
      </Label>
      <p className="text-sm text-muted-foreground">
        Sets the starting difficulty for new training sessions. You can override this per-session.
      </p>
      <Select
        value={defaultDifficulty}
        onValueChange={(value) => setDefaultDifficulty(value as 'easy' | 'medium' | 'hard')}
      >
        <SelectTrigger
          id="difficulty-select"
          className="w-full"
          data-testid="difficulty-selector"
          data-value={defaultDifficulty}
        >
          <SelectValue placeholder="Select difficulty">
            {DIFFICULTY_OPTIONS.find((opt) => opt.value === defaultDifficulty)?.label}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {DIFFICULTY_OPTIONS.map((option) => {
            const Icon = option.icon;
            return (
              <SelectItem key={option.value} value={option.value}>
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4" />
                  <div className="flex flex-col">
                    <span className="font-medium">{option.label}</span>
                    <span className="text-xs text-muted-foreground">
                      {option.description}
                    </span>
                  </div>
                </div>
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>
    </div>
  );
}
