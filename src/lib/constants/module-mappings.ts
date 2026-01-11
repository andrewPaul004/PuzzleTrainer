/**
 * Skill-to-Module Mapping System
 * Story 5.6: Training Recommendations Engine
 *
 * Maps skill IDs to training modules for generating personalized recommendations.
 * Each skill corresponds to a training module that helps improve that specific skill.
 *
 * MVP: 1:1 mapping (4 skills → 4 modules)
 * Future: Support N:M mappings (multiple modules per skill)
 */

/**
 * Skill-to-Module Mapping Interface
 */
export interface SkillModuleMapping {
  /** Skill identifier (e.g., 'pattern-recognition') */
  skillId: string;
  /** Training module identifier (e.g., 'pattern-recognition') */
  moduleId: string;
  /** Display name for the training module */
  moduleName: string;
  /** Brief description of what the module trains */
  moduleDescription: string;
}

/**
 * Complete mapping of all MVP skills to their training modules
 *
 * AC-5.6.1: Each weakest skill maps to at least one training module
 *
 * Format:
 * - skillId: Matches the skill identifier from assessment system
 * - moduleId: Used for navigation (/train/[moduleId])
 * - moduleName: Display name shown to users
 * - moduleDescription: What the module helps improve
 */
export const SKILL_MODULE_MAPPINGS: SkillModuleMapping[] = [
  {
    skillId: 'pattern-recognition',
    moduleId: 'pattern-recognition',
    moduleName: 'Pattern Recognition',
    moduleDescription:
      'Train your ability to identify and match puzzle piece shapes and patterns quickly',
  },
  {
    skillId: 'color-discrimination',
    moduleId: 'color-discrimination',
    moduleName: 'Color Discrimination',
    moduleDescription:
      'Improve your ability to distinguish subtle color differences and sort colors accurately',
  },
  {
    skillId: 'mental-rotation',
    moduleId: 'mental-rotation',
    moduleName: 'Mental Rotation',
    moduleDescription:
      'Enhance your spatial reasoning by practicing piece rotation and orientation',
  },
  {
    skillId: 'visual-search',
    moduleId: 'visual-search',
    moduleName: 'Visual Search',
    moduleDescription:
      'Speed up your ability to locate specific pieces among many similar options',
  },
];

/**
 * Get the training module mapped to a specific skill
 *
 * @param skillId - The skill identifier to look up
 * @returns The module mapping if found, null otherwise
 *
 * @example
 * ```typescript
 * const module = getModuleForSkill('pattern-recognition');
 * // Returns: { skillId: 'pattern-recognition', moduleId: 'pattern-recognition', ... }
 *
 * const invalid = getModuleForSkill('unknown-skill');
 * // Returns: null
 * ```
 */
export function getModuleForSkill(
  skillId: string
): SkillModuleMapping | null {
  // Handle edge cases
  if (!skillId || typeof skillId !== 'string') {
    console.warn(
      `[module-mappings] Invalid skillId provided: ${String(skillId)}`
    );
    return null;
  }

  // Find mapping
  const mapping = SKILL_MODULE_MAPPINGS.find((m) => m.skillId === skillId);

  if (!mapping) {
    console.warn(
      `[module-mappings] No module mapping found for skill: ${skillId}`
    );
    return null;
  }

  return mapping;
}

/**
 * Get all available skill-to-module mappings
 *
 * @returns Array of all module mappings
 *
 * @example
 * ```typescript
 * const allMappings = getAllModuleMappings();
 * // Returns: [...all 4 mappings...]
 * ```
 */
export function getAllModuleMappings(): SkillModuleMapping[] {
  return [...SKILL_MODULE_MAPPINGS];
}

/**
 * Check if a skill has a module mapping
 *
 * @param skillId - The skill identifier to check
 * @returns True if mapping exists, false otherwise
 *
 * @example
 * ```typescript
 * hasModuleMapping('pattern-recognition'); // true
 * hasModuleMapping('unknown-skill'); // false
 * ```
 */
export function hasModuleMapping(skillId: string): boolean {
  return getModuleForSkill(skillId) !== null;
}
