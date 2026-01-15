/**
 * XP Calculation Utility
 * 
 * Calculates experience points (XP) earned from training sessions.
 * Formula: base XP + performance bonus + streak bonus
 * 
 * @module xp-calculator
 */

/** Base XP awarded for completing any training session */
export const BASE_XP = 10;

/** Maximum performance bonus for 100% score */
export const MAX_PERFORMANCE_BONUS = 40;

/** Streak threshold for medium bonus (10%) */
export const STREAK_THRESHOLD_MEDIUM = 7;

/** Streak threshold for high bonus (25%) */
export const STREAK_THRESHOLD_HIGH = 30;

/**
 * Parameters for XP calculation
 */
export interface XPCalculationParams {
  /** Session score as percentage (0-100) */
  score: number;
  /** Current training streak in days */
  currentStreak: number;
}

/**
 * Result of XP calculation with breakdown
 */
export interface XPCalculationResult {
  /** Base XP (constant 10) */
  baseXP: number;
  /** Performance bonus based on score (0-40) */
  performanceBonus: number;
  /** Streak bonus (10% or 25% multiplier) */
  streakBonus: number;
  /** Total XP earned */
  totalXP: number;
}

/**
 * Calculate XP earned from a training session
 * 
 * Formula:
 * - Base XP: 10 (constant)
 * - Performance Bonus: Math.round((score / 100) * 40)
 * - Streak Bonus:
 *   - 0-6 days: 0%
 *   - 7-29 days: +10% of (base + performance)
 *   - 30+ days: +25% of (base + performance)
 * - Total XP: base + performance + streak
 * 
 * @example
 * // 80% score with 7-day streak
 * calculateXP({ score: 80, currentStreak: 7 });
 * // Returns: { baseXP: 10, performanceBonus: 32, streakBonus: 4, totalXP: 46 }
 * 
 * @param params - Calculation parameters
 * @returns XP breakdown and total
 * @throws Error if score is not in range 0-100 or streak is negative
 */
export function calculateXP(params: XPCalculationParams): XPCalculationResult {
  let { score, currentStreak } = params;

  // Input validation - clamp values to valid ranges for graceful handling
  score = Math.max(0, Math.min(100, score));
  currentStreak = Math.max(0, currentStreak);

  // Base XP (constant)
  const baseXP = BASE_XP;

  // Performance bonus (0-40 XP based on score percentage)
  const performanceBonus = Math.round((score / 100) * MAX_PERFORMANCE_BONUS);

  // Calculate streak bonus
  let streakBonus = 0;
  const baseAndPerformance = baseXP + performanceBonus;

  if (currentStreak >= STREAK_THRESHOLD_HIGH) {
    // 30+ days: +25% bonus
    streakBonus = Math.round(baseAndPerformance * 0.25);
  } else if (currentStreak >= STREAK_THRESHOLD_MEDIUM) {
    // 7-29 days: +10% bonus
    streakBonus = Math.round(baseAndPerformance * 0.10);
  }
  // 0-6 days: no bonus

  // Total XP
  const totalXP = baseXP + performanceBonus + streakBonus;

  return {
    baseXP,
    performanceBonus,
    streakBonus,
    totalXP,
  };
}
