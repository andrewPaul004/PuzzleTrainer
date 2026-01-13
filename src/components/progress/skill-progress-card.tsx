'use client';

/**
 * Skill Progress Card Component
 *
 * Displays individual skill progress with level, progress bar, trend indicator,
 * and training statistics. Used on dashboard and progress page.
 *
 * Performance optimized with React.memo to prevent unnecessary re-renders
 * when rendering multiple skill cards (20+).
 *
 * @see docs/sprint-artifacts/6-2-skill-progress-cards.md - Story requirements
 * @see docs/ux-design-specification.md - SkillCard design patterns
 */

import React from 'react';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import * as Icons from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';
import type { SkillProgressWithTrend } from '@/lib/utils/skill-progress';

/**
 * Skill Progress Card Props
 */
export interface SkillProgressCardProps {
  /** Skill progress data with trend information */
  skill: SkillProgressWithTrend;

  /** Whether this skill is recommended (from assessment) */
  isRecommended?: boolean;

  /** Click handler for card interaction */
  onClick?: () => void;
}

/**
 * SkillProgressCard Component
 *
 * Renders a card showing skill name, icon, level, progress bar, sessions,
 * last trained date, and trend indicator.
 *
 * Wrapped with React.memo for performance optimization when rendering
 * multiple cards in a grid (prevents unnecessary re-renders).
 *
 * @example
 * <SkillProgressCard
 *   skill={skillProgress}
 *   isRecommended={true}
 *   onClick={() => navigateToSkill(skillId)}
 * />
 */
const SkillProgressCardComponent = ({
  skill,
  isRecommended = false,
  onClick,
}: SkillProgressCardProps) => {
  // Get icon component (fallback to CircleHelp if not found)
  const IconComponent =
    (Icons[skill.skillIcon as keyof typeof Icons] as React.ComponentType<
      React.SVGProps<SVGSVGElement>
    >) || Icons.CircleHelp;

  const isNotStarted = skill.level === 0;

  // Trend styling
  const trendConfig = {
    improving: {
      icon: '↑',
      label: 'Improving',
      className: 'text-success',
    },
    stable: {
      icon: '→',
      label: 'Stable',
      className: 'text-muted-foreground',
    },
    declining: {
      icon: '↓',
      label: 'Declining',
      className: 'text-warning',
    },
  };

  return (
    <Card
      className={cn(
        'p-4 relative',
        onClick && 'cursor-pointer hover:bg-accent transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2'
      )}
      onClick={onClick}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick();
        }
      }}
      data-testid={`skill-card-${skill.skillId}`}
      role={onClick ? 'button' : undefined}
    >
      {/* Recommended Badge */}
      {isRecommended && (
        <Badge
          className="absolute top-2 right-2"
          variant="secondary"
          data-testid="recommended-badge"
        >
          Recommended
        </Badge>
      )}

      {/* Skill Header: Icon + Name + Level */}
      <div className="flex items-center gap-3 mb-3">
        <IconComponent
          className="w-10 h-10 text-primary"
          aria-label={`${skill.skillName} skill`}
          data-testid={`skill-icon-${skill.skillId}`}
        />
        <div className="flex-1">
          <h3
            className="font-semibold text-lg"
            data-testid={`skill-name-${skill.skillId}`}
          >
            {skill.skillName}
          </h3>
          {isNotStarted ? (
            <p
              className="text-sm text-muted-foreground"
              data-testid="not-started-text"
            >
              Not started
            </p>
          ) : (
            <Badge variant="outline" data-testid={`skill-level-${skill.skillId}`}>
              Level {skill.level}
            </Badge>
          )}
        </div>
      </div>

      {/* Progress Section (only if trained) */}
      {!isNotStarted && (
        <>
          {/* Progress Bar */}
          <div className="space-y-2 mb-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">
                Progress to Level {skill.level + 1}
              </span>
              <span className="font-medium">{skill.progressToNextLevel}%</span>
            </div>
            <Progress
              value={skill.progressToNextLevel}
              className="h-2"
              aria-label={`Progress to level ${skill.level + 1}: ${skill.progressToNextLevel}%`}
              data-testid={`skill-progress-bar-${skill.skillId}`}
            />
          </div>

          {/* Sessions and Last Trained */}
          <div className="flex justify-between text-sm text-muted-foreground mb-2">
            <span data-testid={`sessions-count-${skill.skillId}`}>
              {skill.sessionsCompleted} session{skill.sessionsCompleted !== 1 ? 's' : ''}
            </span>
            {skill.lastTrainedAt && (
              <span data-testid={`last-trained-${skill.skillId}`}>
                Last trained{' '}
                {formatDistanceToNow(new Date(skill.lastTrainedAt), {
                  addSuffix: true,
                })}
              </span>
            )}
          </div>

          {/* Trend Indicator */}
          {skill.trend && (
            <div
              className={cn(
                'flex items-center gap-1 text-sm font-medium',
                trendConfig[skill.trend].className
              )}
              aria-label={`Trend: ${skill.trend}`}
              data-testid={`trend-indicator-${skill.skillId}`}
            >
              <span>{trendConfig[skill.trend].icon}</span>
              <span>{trendConfig[skill.trend].label}</span>
            </div>
          )}
        </>
      )}

      {/* "Not Started" State */}
      {isNotStarted && (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            0 sessions
          </p>
          <Button
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              // Navigate to training module
              if (onClick) onClick();
            }}
            data-testid={`start-training-${skill.skillId}`}
          >
            Start Training
          </Button>
        </div>
      )}
    </Card>
  );
};

// Export memoized component for performance optimization
export const SkillProgressCard = React.memo(SkillProgressCardComponent);
