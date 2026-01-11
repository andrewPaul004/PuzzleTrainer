/**
 * Training Recommendations Generation Logic
 * Story 5.6: Training Recommendations Engine
 *
 * Generates personalized training recommendations based on assessment results.
 * Uses skill scores and weakness identification to suggest appropriate modules.
 *
 * Key Features:
 * - AC-5.6.1: Recommendations match weakest skills
 * - AC-5.6.2: Priority order by weakness (weakest = priority 1)
 * - AC-5.6.3: Personalized reasons with encouraging tone
 * - Deterministic output (same input = same output)
 */

import type { Assessment } from '@/lib/db/schema';
import { getModuleForSkill } from '@/lib/constants/module-mappings';

/**
 * Training Recommendation Interface
 *
 * Represents a single personalized training module recommendation.
 */
export interface TrainingRecommendation {
  /** Module identifier for navigation (e.g., 'pattern-recognition') */
  moduleId: string;

  /** Display name of the training module */
  moduleName: string;

  /** Skill that this module targets */
  skillTargeted: string;

  /** Personalized reason explaining why this module is recommended */
  reason: string;

  /** Priority rank (1 = highest priority, weakest skill) */
  priority: number;

  /** Original skill score from assessment (0-100) */
  skillScore: number;
}

/**
 * Generate personalized training recommendations from assessment results
 *
 * Takes an assessment with skillScores and weakestSkills, then generates
 * a prioritized list of training module recommendations.
 *
 * @param assessment - Assessment entity with skillScores and weakestSkills
 * @returns Array of training recommendations, ordered by priority
 *
 * @example
 * ```typescript
 * const assessment: Assessment = {
 *   skillScores: {
 *     'pattern-recognition': 38,
 *     'color-discrimination': 45,
 *     'mental-rotation': 72,
 *     'visual-search': 52,
 *   },
 *   weakestSkills: ['pattern-recognition', 'color-discrimination', 'visual-search'],
 *   // ...other fields
 * };
 *
 * const recommendations = generateRecommendations(assessment);
 * // Returns:
 * // [
 * //   { moduleId: 'pattern-recognition', priority: 1, skillScore: 38, ... },
 * //   { moduleId: 'color-discrimination', priority: 2, skillScore: 45, ... },
 * //   { moduleId: 'visual-search', priority: 3, skillScore: 52, ... },
 * // ]
 * ```
 *
 * Algorithm:
 * 1. Extract weakestSkills array (already ordered by Story 5.4)
 * 2. For each weak skill:
 *    - Map skill to module using getModuleForSkill()
 *    - Get skill score from assessment.skillScores
 *    - Generate personalized reason with score
 *    - Assign priority (1st weakest = priority 1)
 * 3. Filter out skills with no module mapping
 * 4. Return array of recommendations
 *
 * AC Coverage:
 * - AC-5.6.1: Recommendations generated from weakestSkills
 * - AC-5.6.2: Priority order matches weakness order
 * - AC-5.6.3: Personalized reason with encouraging tone
 */
export function generateRecommendations(
  assessment: Assessment
): TrainingRecommendation[] {
  // Handle edge case: undefined or missing weakestSkills
  if (!assessment?.weakestSkills || !Array.isArray(assessment.weakestSkills)) {
    console.warn(
      '[training-recommendations] Assessment missing weakestSkills array'
    );
    return [];
  }

  // Handle edge case: empty weakestSkills (no weak skills identified)
  if (assessment.weakestSkills.length === 0) {
    return [];
  }

  // Handle edge case: undefined or missing skillScores
  if (!assessment?.skillScores || typeof assessment.skillScores !== 'object') {
    console.warn('[training-recommendations] Assessment missing skillScores');
    return [];
  }

  const recommendations: TrainingRecommendation[] = [];

  // Map each weak skill to a training module
  // weakestSkills is already ordered from weakest to strongest (Story 5.4)
  assessment.weakestSkills.forEach((skillId, index) => {
    // Get module mapping for this skill
    const module = getModuleForSkill(skillId);

    // Skip if no module mapping exists
    if (!module) {
      console.warn(
        `[training-recommendations] No module mapping for skill: ${skillId}`
      );
      return; // Continue to next skill
    }

    // Get skill score
    const skillScore = assessment.skillScores[skillId];

    // Skip if skill score is missing
    if (typeof skillScore !== 'number') {
      console.warn(
        `[training-recommendations] Missing score for skill: ${skillId}`
      );
      return; // Continue to next skill
    }

    // Generate personalized reason
    // AC-5.6.3: Format: "Your [skill name] scored [score]%"
    const roundedScore = Math.round(skillScore);
    const reason = `Your ${module.moduleName.toLowerCase()} scored ${roundedScore}%`;

    // Create recommendation
    const recommendation: TrainingRecommendation = {
      moduleId: module.moduleId,
      moduleName: module.moduleName,
      skillTargeted: module.moduleName, // For MVP, same as moduleName
      reason,
      priority: index + 1, // 1st weakest = priority 1
      skillScore,
    };

    recommendations.push(recommendation);
  });

  return recommendations;
}

/**
 * Generate recommendations with encouraging messages
 *
 * Alternative version that adds encouraging phrases to reasons.
 * Can be used in future iterations for more positive messaging.
 *
 * @param assessment - Assessment entity
 * @returns Array of recommendations with encouraging reasons
 *
 * @example
 * ```typescript
 * const recommendations = generateRecommendationsWithEncouragement(assessment);
 * // reason: "Your pattern recognition scored 38% - let's improve that!"
 * ```
 */
export function generateRecommendationsWithEncouragement(
  assessment: Assessment
): TrainingRecommendation[] {
  const baseRecommendations = generateRecommendations(assessment);

  // Add encouraging suffix to each reason
  return baseRecommendations.map((rec) => ({
    ...rec,
    reason: `${rec.reason} - let's improve that!`,
  }));
}

/**
 * Get recommended difficulty level based on skill score
 *
 * Helper function to determine appropriate difficulty when starting training.
 * Used in AC-5.6.4 for module navigation.
 *
 * @param skillScore - Skill score from assessment (0-100)
 * @returns Difficulty level: 'easy' | 'medium' | 'hard'
 *
 * @example
 * ```typescript
 * getRecommendedDifficulty(35); // 'easy'
 * getRecommendedDifficulty(55); // 'medium'
 * getRecommendedDifficulty(75); // 'hard'
 * ```
 *
 * Logic:
 * - Score < 40: Easy (needs foundational work)
 * - Score 40-65: Medium (ready for standard difficulty)
 * - Score > 65: Hard (can handle challenge)
 */
export function getRecommendedDifficulty(
  skillScore: number
): 'easy' | 'medium' | 'hard' {
  if (skillScore < 40) {
    return 'easy';
  } else if (skillScore <= 65) {
    return 'medium';
  } else {
    return 'hard';
  }
}

/**
 * Get top N recommendations
 *
 * Returns only the highest priority recommendations.
 * Useful for dashboard display (AC-5.6.6: top 3 recommendations).
 *
 * @param recommendations - Array of recommendations
 * @param count - Number of top recommendations to return
 * @returns Top N recommendations by priority
 *
 * @example
 * ```typescript
 * const allRecommendations = generateRecommendations(assessment);
 * const topThree = getTopRecommendations(allRecommendations, 3);
 * ```
 */
export function getTopRecommendations(
  recommendations: TrainingRecommendation[],
  count: number
): TrainingRecommendation[] {
  return recommendations.slice(0, count);
}
