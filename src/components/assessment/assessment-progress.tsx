/**
 * Assessment Progress Component
 * Story 5.2: Assessment Exercise Flow
 *
 * Displays exercise-level progress during assessment (X of 8 exercises).
 * Shows current skill being assessed and overall completion percentage.
 */

'use client';

import { Progress } from '@/components/ui/progress';

export interface AssessmentProgressProps {
  currentSkill: string;
  currentExercise: number; // 1-2
  totalExercises: number; // 8
  completedExercises: number;
}

/**
 * Format skill ID to display name
 */
function formatSkillName(skillId: string): string {
  const skillMap: Record<string, string> = {
    'pattern-recognition': 'Pattern Recognition',
    'color-discrimination': 'Color Discrimination',
    'mental-rotation': 'Mental Rotation',
    'visual-search': 'Visual Search',
  };
  return skillMap[skillId] || skillId;
}

export function AssessmentProgress({
  currentSkill,
  currentExercise,
  totalExercises,
  completedExercises,
}: AssessmentProgressProps) {
  const percentage = (completedExercises / totalExercises) * 100;
  const skillName = formatSkillName(currentSkill);

  return (
    <div
      className="w-full space-y-2 p-4 bg-card border-b border-border"
      data-testid="assessment-progress-bar"
    >
      {/* Progress text */}
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">
          Exercise {completedExercises + 1} of {totalExercises}
        </span>
        <span className="text-foreground font-medium">
          Assessing: {skillName}
        </span>
      </div>

      {/* Progress bar */}
      <Progress value={percentage} className="h-2" />
    </div>
  );
}
