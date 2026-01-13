'use client';

/**
 * Skills Grid Container Component
 *
 * Displays a responsive grid of skill progress cards, sorted by recommended first,
 * then by most recently trained, then by level, then alphabetically.
 *
 * @see docs/sprint-artifacts/6-2-skill-progress-cards.md - Story requirements
 * @see docs/ux-design-specification.md - Responsive grid patterns
 */

import { useMemo } from 'react';
import { SkillProgressCard } from './skill-progress-card';
import type { SkillProgressWithTrend } from '@/lib/utils/skill-progress';

/**
 * Skills Grid Props
 */
export interface SkillsGridProps {
  /** Array of skill progress data to display */
  skills: SkillProgressWithTrend[];

  /** Array of skill IDs that are recommended (from assessment) */
  recommendedSkillIds?: string[];

  /** Click handler for individual skill cards */
  onSkillClick?: (skillId: string) => void;
}

/**
 * Sort Skills by Priority
 *
 * Sort order:
 * 1. Recommended skills first (if in recommendedSkillIds)
 * 2. Most recently trained (by lastTrainedAt DESC)
 * 3. Highest level (by level DESC)
 * 4. Alphabetically by name
 *
 * @param skills - Array of skill progress data
 * @param recommendedSkillIds - Array of recommended skill IDs
 * @returns Sorted array of skills
 */
function sortSkills(
  skills: SkillProgressWithTrend[],
  recommendedSkillIds: string[]
): SkillProgressWithTrend[] {
  return [...skills].sort((a, b) => {
    // 1. Recommended first
    const aRecommended = recommendedSkillIds.includes(a.skillId);
    const bRecommended = recommendedSkillIds.includes(b.skillId);
    if (aRecommended && !bRecommended) return -1;
    if (!aRecommended && bRecommended) return 1;

    // 2. Most recently trained (untrained skills have null lastTrainedAt, should be last)
    const aDate = a.lastTrainedAt ? new Date(a.lastTrainedAt).getTime() : 0;
    const bDate = b.lastTrainedAt ? new Date(b.lastTrainedAt).getTime() : 0;
    if (aDate !== bDate) return bDate - aDate; // DESC (most recent first)

    // 3. Highest level
    if (a.level !== b.level) return b.level - a.level; // DESC

    // 4. Alphabetical by name
    return a.skillName.localeCompare(b.skillName);
  });
}

/**
 * SkillsGrid Component
 *
 * Renders a responsive grid of skill progress cards with proper sorting.
 *
 * Grid Layout:
 * - Mobile (<768px): 1 column
 * - Tablet (768-1023px): 2 columns
 * - Desktop (1024-1279px): 3 columns
 * - Large (1280px+): 4 columns
 *
 * @example
 * <SkillsGrid
 *   skills={allSkillProgress}
 *   recommendedSkillIds={['pattern-recognition', 'mental-rotation']}
 *   onSkillClick={(skillId) => navigate(`/train/${skillId}`)}
 * />
 */
export function SkillsGrid({
  skills,
  recommendedSkillIds = [],
  onSkillClick,
}: SkillsGridProps) {
  // Sort skills using memoization for performance
  const sortedSkills = useMemo(
    () => sortSkills(skills, recommendedSkillIds),
    [skills, recommendedSkillIds]
  );

  // Empty state
  if (sortedSkills.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p className="text-lg">No skills available</p>
        <p className="text-sm mt-2">
          Complete an assessment to get started
        </p>
      </div>
    );
  }

  return (
    <div
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
      data-testid="skills-grid"
    >
      {sortedSkills.map((skill) => (
        <SkillProgressCard
          key={skill.skillId}
          skill={skill}
          isRecommended={recommendedSkillIds.includes(skill.skillId)}
          onClick={onSkillClick ? () => onSkillClick(skill.skillId) : undefined}
        />
      ))}
    </div>
  );
}
