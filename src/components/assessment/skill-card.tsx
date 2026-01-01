/**
 * SkillCard Component
 *
 * Displays a cognitive skill training module with:
 * - Skill name and description
 * - Progress bar showing training completion
 * - Current level indicator
 * - "Recommended" badge (if skill matches assessment weaknesses)
 * - Lock icon for unavailable modules
 * - Navigation to training module (if available)
 *
 * @see docs/sprint-artifacts/3-1-training-module-browser.md
 * @see docs/ux-design-specification.md - SkillCard component design
 */

'use client';

import Link from 'next/link';
import { Lock } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { Skill } from '@/lib/constants/skills';

/**
 * SkillCard Props
 */
export interface SkillCardProps {
  /** The skill to display */
  skill: Skill;

  /** Optional progress data for this skill */
  progress?: {
    /** Current level (1-100) */
    level: number;

    /** Progress percentage within current level (0-100) */
    progressPercentage: number;

    /** Number of sessions completed for this skill */
    sessionsCompleted: number;
  };

  /** Whether this skill is recommended based on assessment */
  isRecommended?: boolean;
}

/**
 * SkillCard Component
 *
 * Renders a card for a single cognitive skill with progress indicators.
 * Available skills are clickable and navigate to the training module.
 * Locked skills display a lock icon and are not interactive.
 */
export function SkillCard({ skill, progress, isRecommended }: SkillCardProps) {
  // Extract progress data with defaults
  const level = progress?.level || 1;
  const progressPercentage = progress?.progressPercentage || 0;
  const sessionsCompleted = progress?.sessionsCompleted || 0;

  // Card styling based on availability
  const cardClassName = cn(
    'relative overflow-hidden transition-all',
    skill.isAvailable
      ? 'hover:shadow-lg cursor-pointer'
      : 'opacity-50 cursor-not-allowed'
  );

  // Card content (rendered the same whether in link or not)
  const cardContent = (
    <Card className={cardClassName} role="article" data-testid={`skill-card-${skill.id}`}>
      {/* Lock icon for unavailable skills */}
      {!skill.isAvailable && (
        <div className="absolute top-4 right-4 z-10">
          <Lock
            className="w-6 h-6 text-muted-foreground"
            data-testid="lock-icon"
            aria-label="Locked module"
          />
        </div>
      )}

      {/* Recommended badge */}
      {isRecommended && (
        <div className="absolute top-4 left-4 z-10">
          <Badge variant="default" data-testid="recommended-badge">
            Recommended
          </Badge>
        </div>
      )}

      <CardContent className="p-6">
        {/* Skill name and description */}
        <div className="flex items-start gap-4 mb-4">
          {/* Skill icon placeholder */}
          <div
            className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0"
            data-testid="skill-icon"
            aria-label={`${skill.name} icon`}
          >
            <span className="text-xl">🧩</span>
          </div>

          <div className="flex-1">
            <h3 className="font-semibold text-lg mb-1" data-testid="skill-name">
              {skill.name}
            </h3>
            <p className="text-sm text-muted-foreground" data-testid="skill-description">
              {skill.description}
            </p>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mb-4">
          <Progress
            value={progressPercentage}
            aria-label={`${progressPercentage}% progress`}
            data-testid="skill-progress"
          />
        </div>

        {/* Stats: Level and sessions */}
        <div className="flex justify-between text-sm">
          <span className="font-medium" data-testid="skill-level">
            Level {level}
          </span>
          <span className="text-muted-foreground" data-testid="skill-sessions">
            {sessionsCompleted} {sessionsCompleted === 1 ? 'session' : 'sessions'}
          </span>
        </div>
      </CardContent>
    </Card>
  );

  // Wrap in Link if available
  if (skill.isAvailable && skill.moduleId) {
    return (
      <Link href={`/train/${skill.moduleId}`} className="block">
        {cardContent}
      </Link>
    );
  }

  // Return card without link for locked skills
  return cardContent;
}
