/**
 * Level Calculation Utility
 * 
 * Calculates user level and progression from total XP.
 * Formula: Linear progression where level N requires N * 100 total XP
 * 
 * @module level-calculator
 */

/** XP required per level (linear progression) */
export const XP_PER_LEVEL = 100;

/**
 * Result of level calculation
 */
export interface LevelCalculationResult {
  /** Current level (0-based) */
  currentLevel: number;
  /** Total XP needed to reach current level */
  xpForCurrentLevel: number;
  /** Total XP needed to reach next level */
  xpForNextLevel: number;
  /** XP remaining to reach next level */
  xpToNextLevel: number;
  /** Progress percentage within current level (0-100) */
  progressPercent: number;
}

/**
 * Calculate level and progress from total XP
 * 
 * Formula:
 * - Current Level: Math.floor(totalXP / 100)
 * - XP for Current Level: currentLevel * 100
 * - XP for Next Level: (currentLevel + 1) * 100
 * - XP to Next Level: xpForNextLevel - totalXP
 * - Progress Percent: ((totalXP - xpForCurrentLevel) / 100) * 100
 * 
 * @example
 * // User with 450 XP
 * calculateLevel(450);
 * // Returns: { currentLevel: 4, xpForCurrentLevel: 400, xpForNextLevel: 500, xpToNextLevel: 50, progressPercent: 50 }
 * 
 * @example
 * // New user with 0 XP
 * calculateLevel(0);
 * // Returns: { currentLevel: 0, xpForCurrentLevel: 0, xpForNextLevel: 100, xpToNextLevel: 100, progressPercent: 0 }
 * 
 * @param totalXP - Total accumulated XP
 * @returns Level calculation result
 */
export function calculateLevel(totalXP: number): LevelCalculationResult {
  // Input validation - clamp to non-negative
  totalXP = Math.max(0, totalXP);

  // Calculate current level (floor division by 100)
  const currentLevel = Math.floor(totalXP / XP_PER_LEVEL);

  // Calculate XP thresholds
  const xpForCurrentLevel = currentLevel * XP_PER_LEVEL;
  const xpForNextLevel = (currentLevel + 1) * XP_PER_LEVEL;
  const xpToNextLevel = xpForNextLevel - totalXP;

  // Calculate progress within current level
  const xpInCurrentLevel = totalXP - xpForCurrentLevel;
  const progressPercent = (xpInCurrentLevel / XP_PER_LEVEL) * 100;

  return {
    currentLevel,
    xpForCurrentLevel,
    xpForNextLevel,
    xpToNextLevel,
    progressPercent,
  };
}
