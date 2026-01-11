/**
 * Training Module Browser Page
 *
 * Displays all cognitive skills organized by category, allowing users to:
 * - Browse available training modules by category
 * - See progress indicators for each skill
 * - Navigate to training modules (for available skills)
 * - View locked modules for future release
 * - See recommended skills based on assessment results
 *
 * Route: /train
 *
 * @see docs/sprint-artifacts/3-1-training-module-browser.md - Story 3.1 requirements
 * @see docs/architecture.md - Training module browser architecture
 * @see docs/ux-design-specification.md - UX design patterns
 */

'use client';

import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { useUserStore } from '@/lib/stores/user-store';
import { SKILLS, SkillCategory, getSkillsByCategory } from '@/lib/constants/skills';
import { SkillCard } from '@/components/assessment/skill-card';

/**
 * Training Module Browser Page Component
 *
 * Groups all 21 cognitive skills by category and displays them in a responsive grid.
 * - Fetches user progress from Dexie (offline-first)
 * - Fetches latest assessment for recommendations
 * - Renders skill cards with progress, recommendations, and availability
 */
export default function TrainPage() {
  // Get current user (authenticated or guest)
  const currentUser = useUserStore((state) => state.currentUser);
  const userId = currentUser?.id;

  // Fetch skill progress from Dexie (reactive with useLiveQuery)
  const skillProgress = useLiveQuery(
    () => (userId ? db.progress.where({ userId }).toArray() : []),
    [userId]
  );

  // Fetch latest assessment for recommendations (reactive)
  const latestAssessment = useLiveQuery(async () => {
    if (!userId) return undefined;
    const assessments = await db.assessments.where({ userId }).reverse().sortBy('completedAt');
    return assessments[0];
  }, [userId]);

  // Create progress lookup map for efficient access
  const progressMap = new Map(
    skillProgress?.map((progress) => [
      progress.skillId,
      {
        level: progress.level,
        progressPercentage: calculateProgressPercentage(progress),
        sessionsCompleted: progress.sessionsCompleted,
      },
    ]) || []
  );

  // Extract recommended skill IDs from assessment (Story 5.6)
  const recommendedSkillIds = new Set(
    latestAssessment?.recommendations?.map(rec => rec.moduleId) || []
  );

  // Get all categories in display order
  const categories = [
    SkillCategory.VisualProcessing,
    SkillCategory.SpatialReasoning,
    SkillCategory.MotorSkills,
    SkillCategory.ExecutiveFunction,
    SkillCategory.Memory,
    SkillCategory.EnduranceFocus,
    SkillCategory.PerformancePsychology,
  ];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Training Modules</h1>
        <p className="text-muted-foreground">
          Choose a cognitive skill to train. Complete training sessions to improve your puzzle-solving performance.
        </p>
      </div>

      {/* Category Sections */}
      <div className="space-y-10">
        {categories.map((category) => {
          const skillsInCategory = getSkillsByCategory(category);

          // Skip empty categories (should not happen with complete 21-skill model)
          if (skillsInCategory.length === 0) return null;

          return (
            <section
              key={category}
              data-testid={`category-section-${categoryToSlug(category)}`}
              className="space-y-6"
            >
              {/* Category Header */}
              <div className="space-y-1">
                <h2 className="text-2xl font-semibold" data-testid="category-header">
                  {category}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {getCategoryDescription(category)}
                </p>
              </div>

              {/* Skill Cards Grid */}
              <div
                data-testid="skill-cards-grid"
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
              >
                {skillsInCategory.map((skill) => (
                  <SkillCard
                    key={skill.id}
                    skill={skill}
                    progress={progressMap.get(skill.id)}
                    isRecommended={recommendedSkillIds.has(skill.id)}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Calculate progress percentage within current level
 *
 * For now, returns a simple calculation based on sessions completed.
 * This can be refined later to show actual progress toward next level.
 */
function calculateProgressPercentage(progress: { level: number; sessionsCompleted: number }): number {
  // Simple formula: sessions % 10 * 10 = percentage within level
  // e.g., 15 sessions = 5 sessions into current level = 50%
  const sessionsInCurrentLevel = progress.sessionsCompleted % 10;
  return Math.min(sessionsInCurrentLevel * 10, 100);
}

/**
 * Convert category name to URL-friendly slug
 */
function categoryToSlug(category: SkillCategory): string {
  return category.toLowerCase().replace(/\s+/g, '-').replace(/&/g, 'and');
}

/**
 * Get brief description for each category
 */
function getCategoryDescription(category: SkillCategory): string {
  const descriptions: Record<SkillCategory, string> = {
    [SkillCategory.VisualProcessing]: 'Identify patterns, colors, and visual details in puzzle pieces',
    [SkillCategory.SpatialReasoning]: 'Understand piece orientation and spatial relationships',
    [SkillCategory.MotorSkills]: 'Develop precise hand control and coordination',
    [SkillCategory.ExecutiveFunction]: 'Improve planning, strategy, and decision-making skills',
    [SkillCategory.Memory]: 'Enhance visual recall and technique internalization',
    [SkillCategory.EnduranceFocus]: 'Build sustained attention and focus for long sessions',
    [SkillCategory.PerformancePsychology]: 'Manage stress and achieve peak performance state',
  };

  return descriptions[category] || '';
}
