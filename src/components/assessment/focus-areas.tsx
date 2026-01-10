/**
 * @file focus-areas.tsx
 * @description Display weakest skills as "Focus Areas" with detailed cards
 * Story 5.5: Assessment Results Display - Focus Areas Component (AC-5.5.3)
 *
 * Shows top 3-5 weakest skills with:
 * - Skill name and icon
 * - Score with visual progress bar
 * - Brief description
 * - Warning color styling
 */

'use client';

import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { getSkillById } from '@/lib/constants/skills';
import { AlertCircle } from 'lucide-react';

export interface FocusAreasProps {
  weakestSkills: string[];
  skillScores: Record<string, number>;
  className?: string;
}

/**
 * FocusAreas component displays the weakest skills that need improvement
 *
 * @param weakestSkills - Array of skill IDs ordered from weakest to strongest
 * @param skillScores - Record of all skill scores for looking up scores
 * @param className - Optional CSS classes for container
 */
export function FocusAreas({ weakestSkills, skillScores, className }: FocusAreasProps) {
  if (weakestSkills.length === 0) {
    return (
      <div className={className}>
        <h2 className="text-xl font-semibold mb-4">Your Focus Areas</h2>
        <Card className="p-6 bg-success/10 border-success/20">
          <p className="text-center text-muted-foreground">
            Great work! You're performing well across all skills. Continue training any module to improve further.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className={className}>
      <div className="flex items-center gap-2 mb-4">
        <AlertCircle className="h-5 w-5 text-warning" />
        <h2 className="text-xl font-semibold">Your Focus Areas</h2>
      </div>
      <p className="text-sm text-muted-foreground mb-4">
        These skills scored lower and would benefit from targeted training.
      </p>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {weakestSkills.map((skillId) => {
          const skill = getSkillById(skillId);
          const score = skillScores[skillId] || 0;

          if (!skill) return null;

          return (
            <Card
              key={skillId}
              className="p-4 border-warning/30 bg-warning/5 hover:border-warning/50 transition-colors"
            >
              <div className="flex items-start gap-3">
                {/* Skill Icon */}
                <div className="p-2 rounded-lg bg-warning/20 text-warning shrink-0">
                  <AlertCircle className="h-5 w-5" />
                </div>

                {/* Skill Info */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm mb-1 truncate">{skill.name}</h3>

                  {/* Score with Progress Bar */}
                  <div className="mb-2">
                    <div className="flex items-baseline gap-2 mb-1">
                      <span className="text-2xl font-bold text-warning">
                        {Math.round(score)}
                      </span>
                      <span className="text-sm text-muted-foreground">/100</span>
                    </div>
                    <Progress
                      value={score}
                      className="h-2 [&>div]:bg-warning"
                    />
                  </div>

                  {/* Description */}
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {skill.description}
                  </p>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Why this matters - informational section */}
      <div className="mt-4 p-4 bg-muted/30 rounded-lg border border-border">
        <p className="text-xs text-muted-foreground">
          <strong>Why focus on these?</strong> Training your weaker skills will have the biggest impact
          on your overall performance. We recommend starting with your lowest-scoring skill first.
        </p>
      </div>
    </div>
  );
}
