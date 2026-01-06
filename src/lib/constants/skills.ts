/**
 * 21-Skill Model Definitions
 *
 * This file defines all cognitive skills used in PuzzleTrainer, including:
 * - Skill categories (7 categories)
 * - Complete skill definitions (21 skills total)
 * - MVP module availability (4 available)
 * - Locked module indicators (17 locked)
 * - Helper functions for skill lookup and filtering
 *
 * @see docs/prd.md - FR14: Browse Training Modules
 * @see docs/sprint-artifacts/tech-spec-epic-3.md - 21-skill model requirements
 * @see docs/sprint-artifacts/3-1-training-module-browser.md - Story implementation
 */

/**
 * Skill Category Enumeration
 *
 * Defines the 7 cognitive skill categories that organize all 21 skills.
 * Categories are used for grouping skills in the training module browser UI.
 */
export enum SkillCategory {
  VisualProcessing = 'Visual Processing',
  SpatialReasoning = 'Spatial Reasoning',
  MotorSkills = 'Motor Skills',
  ExecutiveFunction = 'Executive Function',
  Memory = 'Memory',
  EnduranceFocus = 'Endurance & Focus',
  PerformancePsychology = 'Performance Psychology',
}

/**
 * Skill Interface
 *
 * Represents a cognitive skill that users can train.
 */
export interface Skill {
  /** Unique identifier for the skill (kebab-case) */
  id: string;

  /** Display name for the skill */
  name: string;

  /** Brief description of what the skill develops */
  description: string;

  /** Category grouping for organizational purposes */
  category: SkillCategory;

  /** Icon identifier (used with icon library) */
  iconName: string;

  /** Whether the skill's training module is available in this MVP */
  isAvailable: boolean;

  /** Module ID for navigation (only for available skills) */
  moduleId?: string;
}

/**
 * Complete 21-Skill Model
 *
 * Defines all cognitive skills across 7 categories:
 * - Visual Processing (4 skills): pattern-recognition*, color-discrimination*, edge-detection, contrast-sensitivity
 * - Spatial Reasoning (4 skills): mental-rotation*, spatial-relations, depth-perception, perspective-taking
 * - Motor Skills (3 skills): fine-motor, hand-eye-coordination, bimanual-coordination
 * - Executive Function (3 skills): working-memory, planning, decision-making
 * - Memory (2 skills): visual-memory, procedural-memory
 * - Endurance & Focus (3 skills): visual-search*, sustained-attention, fatigue-resistance
 * - Performance Psychology (2 skills): stress-management, flow-state
 *
 * * = MVP modules (available in Epic 3)
 *
 * Total: 21 skills (4 available, 17 locked)
 */
export const SKILLS: Skill[] = [
  // ========================================
  // Visual Processing (4 skills)
  // ========================================
  {
    id: 'pattern-recognition',
    name: 'Pattern Recognition',
    description: 'Identify fragments and find matching pieces',
    category: SkillCategory.VisualProcessing,
    iconName: 'search',
    isAvailable: true,
    moduleId: 'pattern-recognition',
  },
  {
    id: 'color-discrimination',
    name: 'Color Discrimination',
    description: 'Distinguish subtle color differences',
    category: SkillCategory.VisualProcessing,
    iconName: 'palette',
    isAvailable: true,
    moduleId: 'color-discrimination',
  },
  {
    id: 'edge-detection',
    name: 'Edge Detection',
    description: 'Identify piece edges and boundaries',
    category: SkillCategory.VisualProcessing,
    iconName: 'grid',
    isAvailable: false,
  },
  {
    id: 'contrast-sensitivity',
    name: 'Contrast Sensitivity',
    description: 'Detect low-contrast details',
    category: SkillCategory.VisualProcessing,
    iconName: 'adjust',
    isAvailable: false,
  },

  // ========================================
  // Spatial Reasoning (4 skills)
  // ========================================
  {
    id: 'mental-rotation',
    name: 'Mental Rotation',
    description: 'Improve your ability to mentally rotate objects and recognize pieces at various angles',
    category: SkillCategory.SpatialReasoning,
    iconName: 'rotate',
    isAvailable: true,
    moduleId: 'mental-rotation',
  },
  {
    id: 'spatial-relations',
    name: 'Spatial Relations',
    description: 'Understand how pieces fit together',
    category: SkillCategory.SpatialReasoning,
    iconName: 'cube',
    isAvailable: false,
  },
  {
    id: 'depth-perception',
    name: 'Depth Perception',
    description: 'Judge piece layering and stacking',
    category: SkillCategory.SpatialReasoning,
    iconName: 'layers',
    isAvailable: false,
  },
  {
    id: 'perspective-taking',
    name: 'Perspective Taking',
    description: 'View puzzles from different angles',
    category: SkillCategory.SpatialReasoning,
    iconName: 'eye',
    isAvailable: false,
  },

  // ========================================
  // Motor Skills (3 skills)
  // ========================================
  {
    id: 'fine-motor',
    name: 'Fine Motor Control',
    description: 'Precise piece placement',
    category: SkillCategory.MotorSkills,
    iconName: 'hand',
    isAvailable: false,
  },
  {
    id: 'hand-eye-coordination',
    name: 'Hand-Eye Coordination',
    description: 'Coordinate vision and hand movements',
    category: SkillCategory.MotorSkills,
    iconName: 'target',
    isAvailable: false,
  },
  {
    id: 'bimanual-coordination',
    name: 'Bimanual Coordination',
    description: 'Use both hands effectively',
    category: SkillCategory.MotorSkills,
    iconName: 'hands',
    isAvailable: false,
  },

  // ========================================
  // Executive Function (3 skills)
  // ========================================
  {
    id: 'working-memory',
    name: 'Working Memory',
    description: 'Remember piece locations and patterns',
    category: SkillCategory.ExecutiveFunction,
    iconName: 'brain',
    isAvailable: false,
  },
  {
    id: 'planning',
    name: 'Planning & Strategy',
    description: 'Develop efficient solving strategies',
    category: SkillCategory.ExecutiveFunction,
    iconName: 'map',
    isAvailable: false,
  },
  {
    id: 'decision-making',
    name: 'Decision Making',
    description: 'Choose best next piece quickly',
    category: SkillCategory.ExecutiveFunction,
    iconName: 'decision',
    isAvailable: false,
  },

  // ========================================
  // Memory (2 skills)
  // ========================================
  {
    id: 'visual-memory',
    name: 'Visual Memory',
    description: 'Recall image details',
    category: SkillCategory.Memory,
    iconName: 'image',
    isAvailable: false,
  },
  {
    id: 'procedural-memory',
    name: 'Procedural Memory',
    description: 'Internalize solving techniques',
    category: SkillCategory.Memory,
    iconName: 'repeat',
    isAvailable: false,
  },

  // ========================================
  // Endurance & Focus (3 skills)
  // ========================================
  {
    id: 'visual-search',
    name: 'Visual Search',
    description: 'Quickly scan large piece fields',
    category: SkillCategory.EnduranceFocus,
    iconName: 'search-plus',
    isAvailable: true,
    moduleId: 'visual-search',
  },
  {
    id: 'sustained-attention',
    name: 'Sustained Attention',
    description: 'Maintain focus during long sessions',
    category: SkillCategory.EnduranceFocus,
    iconName: 'focus',
    isAvailable: false,
  },
  {
    id: 'fatigue-resistance',
    name: 'Fatigue Resistance',
    description: 'Maintain performance when tired',
    category: SkillCategory.EnduranceFocus,
    iconName: 'battery',
    isAvailable: false,
  },

  // ========================================
  // Performance Psychology (2 skills)
  // ========================================
  {
    id: 'stress-management',
    name: 'Stress Management',
    description: 'Perform under competitive pressure',
    category: SkillCategory.PerformancePsychology,
    iconName: 'heart',
    isAvailable: false,
  },
  {
    id: 'flow-state',
    name: 'Flow State',
    description: 'Enter peak performance state',
    category: SkillCategory.PerformancePsychology,
    iconName: 'wave',
    isAvailable: false,
  },
];

/**
 * Helper Functions
 */

/**
 * Get a skill by its ID
 *
 * @param id - The skill ID to look up
 * @returns The matching skill, or undefined if not found
 *
 * @example
 * const skill = getSkillById('pattern-recognition');
 * // => { id: 'pattern-recognition', name: 'Pattern Recognition', ... }
 */
export const getSkillById = (id: string): Skill | undefined => {
  return SKILLS.find((skill) => skill.id === id);
};

/**
 * Get all skills in a specific category
 *
 * @param category - The skill category to filter by
 * @returns Array of skills in the specified category
 *
 * @example
 * const visualSkills = getSkillsByCategory(SkillCategory.VisualProcessing);
 * // => [{ id: 'pattern-recognition', ... }, { id: 'color-discrimination', ... }, ...]
 */
export const getSkillsByCategory = (category: SkillCategory): Skill[] => {
  return SKILLS.filter((skill) => skill.category === category);
};

/**
 * Get all available (unlocked) skills
 *
 * Returns only the 4 MVP modules that are currently available for training.
 * Locked modules are excluded.
 *
 * @returns Array of available skills
 *
 * @example
 * const availableSkills = getAvailableSkills();
 * // => [{ id: 'pattern-recognition', ... }, { id: 'color-discrimination', ... }, ...]
 */
export const getAvailableSkills = (): Skill[] => {
  return SKILLS.filter((skill) => skill.isAvailable);
};
