/**
 * Color Discrimination Exercise Generator
 * Generates gradient-sort, odd-one-out, and hue-match exercises
 */

import { generateColorsWithDeltaE, validateColorBlindAccessibility } from '@/lib/utils/color-generation';
import { converter } from 'culori';
import type {
  ColorExercise,
  ColorDifficulty,
  ColorExerciseType,
  ColorBlindMode,
} from './types';
import { COLOR_DIFFICULTY } from './types';

/**
 * Generate a color discrimination exercise
 * @param difficulty Exercise difficulty level
 * @param type Exercise type
 * @param colorBlindMode Optional color blindness mode for accessibility validation
 * @returns ColorExercise object
 */
export function generateColorExercise(
  difficulty: ColorDifficulty,
  type: ColorExerciseType = 'gradient-sort',
  colorBlindMode?: Exclude<ColorBlindMode, 'none'>
): ColorExercise {
  const config = COLOR_DIFFICULTY[difficulty];
  const count = typeof config.count === 'number'
    ? config.count
    : config.count.min + Math.floor(Math.random() * (config.count.max - config.count.min + 1));

  // Generate colors with controlled delta-E
  let colors = generateColorsWithDeltaE(
    count,
    config.deltaE.min,
    config.deltaE.max,
    '#8b5cf6' // Primary theme color
  );

  // Validate color blindness accessibility if mode specified
  if (colorBlindMode) {
    const validation = validateColorBlindAccessibility(colors, colorBlindMode);
    if (!validation.valid) {
      console.warn(`Color blindness validation failed (minDeltaE: ${validation.minDeltaE}). Generating with increased lightness variation...`);
      // Retry with different base color (using grayscale for better lightness variation)
      colors = generateColorsWithDeltaE(count, config.deltaE.min, config.deltaE.max, '#808080');
    }
  }

  // Generate exercise based on type
  switch (type) {
    case 'gradient-sort':
      return generateGradientSortExercise(colors, difficulty, config);
    case 'odd-one-out':
      return generateOddOneOutExercise(colors, difficulty, config);
    case 'hue-match':
      return generateHueMatchExercise(colors, difficulty, config);
    default:
      throw new Error(`Unknown exercise type: ${type}`);
  }
}

/**
 * Generate gradient sorting exercise
 * User must arrange colors from light to dark
 */
function generateGradientSortExercise(
  colors: string[],
  difficulty: ColorDifficulty,
  config: typeof COLOR_DIFFICULTY[ColorDifficulty]
): ColorExercise {
  const toLab = converter('lab65');

  // Sort colors by lightness (L channel in LAB space)
  const sortedColors = [...colors].sort((a, b) => {
    const labA = toLab(a);
    const labB = toLab(b);
    if (!labA || !labB) return 0;
    return (labA.l ?? 50) - (labB.l ?? 50);
  });

  // Shuffle for display
  const shuffledColors = [...sortedColors].sort(() => Math.random() - 0.5);

  // Correct answer is the indices mapping shuffled → sorted order
  const correctAnswer = shuffledColors.map(color => sortedColors.indexOf(color));

  return {
    id: crypto.randomUUID(),
    type: 'gradient-sort',
    difficulty,
    colors: shuffledColors,
    correctAnswer,
    timeLimit: config.timeLimit,
    deltaERange: config.deltaE,
  };
}

/**
 * Generate odd-one-out exercise
 * User must find the color that's different from the rest
 */
function generateOddOneOutExercise(
  colors: string[],
  difficulty: ColorDifficulty,
  config: typeof COLOR_DIFFICULTY[ColorDifficulty]
): ColorExercise {
  // Use first color as the "odd one", rest are similar
  const oddColor = colors[0];
  const baseColor = colors[1];

  // Generate more instances of the base color with very small delta-E
  const similarColors = [baseColor];
  for (let i = 0; i < 8; i++) {
    similarColors.push(...generateColorsWithDeltaE(1, 0.5, 1.5, baseColor));
  }

  // Combine and shuffle
  const allColors = [oddColor, ...similarColors].slice(0, 12);
  const shuffled = allColors.sort(() => Math.random() - 0.5);

  const correctAnswer = shuffled.indexOf(oddColor);

  return {
    id: crypto.randomUUID(),
    type: 'odd-one-out',
    difficulty,
    colors: shuffled,
    correctAnswer,
    timeLimit: config.timeLimit,
    deltaERange: config.deltaE,
  };
}

/**
 * Generate hue matching exercise
 * User must select the color that matches the target
 */
function generateHueMatchExercise(
  colors: string[],
  difficulty: ColorDifficulty,
  config: typeof COLOR_DIFFICULTY[ColorDifficulty]
): ColorExercise {
  // Target is first color, options include target + distractors
  const targetColor = colors[0];
  const options = [targetColor, ...colors.slice(1, 6)];
  const shuffled = options.sort(() => Math.random() - 0.5);

  const correctAnswer = shuffled.indexOf(targetColor);

  return {
    id: crypto.randomUUID(),
    type: 'hue-match',
    difficulty,
    colors: shuffled,
    correctAnswer,
    timeLimit: config.timeLimit,
    deltaERange: config.deltaE,
  };
}
