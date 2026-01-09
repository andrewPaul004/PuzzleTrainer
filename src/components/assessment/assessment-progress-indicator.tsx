/**
 * Assessment Progress Indicator Component
 * Story 5.1: Assessment Hub & Introduction
 *
 * Displays progress through a multi-skill assessment showing:
 * - Progress bar with X of Y skills completed
 * - List of completed skills with checkmarks
 * - Highlight of next skill to complete
 */

'use client';

import { Progress } from '@/components/ui/progress';
import { Check } from 'lucide-react';
import { getSkillById } from '@/lib/constants/skills';
import { ASSESSMENT_SKILL_ORDER } from '@/lib/utils/assessment-helpers';

/**
 * AssessmentProgressIndicator Props
 */
export interface AssessmentProgressIndicatorProps {
  /** Array of skill IDs that have been completed */
  completedSkills: string[];
  /** Total number of skills in the assessment */
  totalSkills: number;
}

/**
 * AssessmentProgressIndicator Component
 *
 * Shows visual progress through the assessment with completed/remaining skills.
 *
 * @example
 * <AssessmentProgressIndicator
 *   completedSkills={['pattern-recognition', 'color-discrimination']}
 *   totalSkills={4}
 * />
 */
export function AssessmentProgressIndicator({
  completedSkills,
  totalSkills,
}: AssessmentProgressIndicatorProps) {
  // Calculate progress percentage
  const progressPercentage = (completedSkills.length / totalSkills) * 100;

  // Find next skill to complete
  const nextSkillId = ASSESSMENT_SKILL_ORDER.find(
    (skillId) => !completedSkills.includes(skillId)
  );

  return (
    <div className="space-y-4" data-testid="assessment-progress">
      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium">Assessment Progress</span>
          <span className="text-muted-foreground">
            {completedSkills.length} of {totalSkills} skills completed
          </span>
        </div>
        <Progress value={progressPercentage} className="h-3" />
      </div>

      {/* Skill List */}
      <div className="space-y-2">
        {ASSESSMENT_SKILL_ORDER.map((skillId) => {
          const skill = getSkillById(skillId);
          const isCompleted = completedSkills.includes(skillId);
          const isNext = skillId === nextSkillId;

          if (!skill) return null;

          return (
            <div
              key={skillId}
              data-testid={`skill-item-${skillId}`}
              className={`flex items-center gap-3 rounded-lg border p-3 ${
                isCompleted
                  ? 'border-primary/50 bg-primary/5'
                  : isNext
                  ? 'border-primary bg-primary/10'
                  : 'border-border bg-card'
              }`}
            >
              {/* Checkmark or Number */}
              <div
                className={`flex h-6 w-6 items-center justify-center rounded-full ${
                  isCompleted
                    ? 'bg-primary text-primary-foreground'
                    : isNext
                    ? 'border-2 border-primary bg-primary/20 text-primary'
                    : 'border border-border bg-muted text-muted-foreground'
                }`}
              >
                {isCompleted ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <span className="text-xs font-medium">
                    {ASSESSMENT_SKILL_ORDER.indexOf(skillId) + 1}
                  </span>
                )}
              </div>

              {/* Skill Name */}
              <div className="flex-1">
                <p
                  className={`text-sm font-medium ${
                    isCompleted
                      ? 'text-primary'
                      : isNext
                      ? 'text-primary'
                      : 'text-muted-foreground'
                  }`}
                >
                  {skill.name}
                </p>
              </div>

              {/* Next Indicator */}
              {isNext && (
                <div className="rounded-full bg-primary px-2 py-1 text-xs font-medium text-primary-foreground">
                  Next
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
