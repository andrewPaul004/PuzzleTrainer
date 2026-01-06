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
import { COLOR_DIFFICULTY, COLOR_DIFFICULTY_ODD_OUT, COLOR_DIFFICULTY_HUE_MATCH } from './types';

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
      return generateOddOneOutExercise(difficulty, colorBlindMode);
    case 'hue-match':
      return generateHueMatchExercise(difficulty, colorBlindMode);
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
 * AC-CD-2, AC-CD-4: Generate N tiles (9/12/16 based on difficulty), one odd color with controlled delta-E
 */
function generateOddOneOutExercise(
  difficulty: ColorDifficulty,
  colorBlindMode?: Exclude<ColorBlindMode, 'none'>
): ColorExercise {
  const config = COLOR_DIFFICULTY_ODD_OUT[difficulty];
  const tileCount = config.count as number;

  // Generate base color (use primary theme color directly)
  const baseColor = '#8b5cf6';

  // Generate odd color with controlled delta-E from base (generate 2 colors, take the second one)
  const colorPair = generateColorsWithDeltaE(
    2,
    config.deltaE.min,
    config.deltaE.max,
    baseColor
  );
  const oddColor = colorPair[1]; // Second color is the variant

  // Create N-1 tiles of base color
  const tiles: string[] = Array(tileCount - 1).fill(baseColor);

  // Insert odd color at random position
  const oddPosition = Math.floor(Math.random() * tileCount);
  tiles.splice(oddPosition, 0, oddColor);

  // Validate color blindness accessibility if mode specified
  if (colorBlindMode) {
    const validation = validateColorBlindAccessibility(tiles, colorBlindMode);
    if (!validation.valid) {
      console.warn(`Color blindness validation failed (minDeltaE: ${validation.minDeltaE}). Generating with increased lightness variation...`);
      // Retry with grayscale for better accessibility
      const grayBase = '#808080';
      const grayPair = generateColorsWithDeltaE(2, config.deltaE.min, config.deltaE.max, grayBase);
      const grayOdd = grayPair[1];
      const grayTiles = Array(tileCount - 1).fill(grayBase);
      grayTiles.splice(oddPosition, 0, grayOdd);

      return {
        id: crypto.randomUUID(),
        type: 'odd-one-out',
        difficulty,
        colors: grayTiles,
        correctAnswer: oddPosition,
        timeLimit: config.timeLimit,
        deltaERange: config.deltaE,
      };
    }
  }

  return {
    id: crypto.randomUUID(),
    type: 'odd-one-out',
    difficulty,
    colors: tiles,
    correctAnswer: oddPosition,
    timeLimit: config.timeLimit,
    deltaERange: config.deltaE,
  };
}

/**
 * Generate hue matching exercise
 * User must select the color that matches the target
 * AC-CD-3, AC-CD-4: Generate target + N-1 distractors (4/5/6 based on difficulty)
 */
function generateHueMatchExercise(
  difficulty: ColorDifficulty,
  colorBlindMode?: Exclude<ColorBlindMode, 'none'>
): ColorExercise {
  const config = COLOR_DIFFICULTY_HUE_MATCH[difficulty];
  const optionCount = config.count as number;

  // Generate target color (use primary theme color as base)
  const baseColor = '#8b5cf6';

  // Generate target + distractor colors with controlled delta-E
  let colors = generateColorsWithDeltaE(
    optionCount,
    config.deltaE.min,
    config.deltaE.max,
    baseColor
  );

  // Validate color blindness accessibility if mode specified
  if (colorBlindMode) {
    const validation = validateColorBlindAccessibility(colors, colorBlindMode);
    if (!validation.valid) {
      console.warn(`Color blindness validation failed (minDeltaE: ${validation.minDeltaE}). Generating with increased lightness variation...`);
      // Retry with grayscale for better accessibility
      colors = generateColorsWithDeltaE(optionCount, config.deltaE.min, config.deltaE.max, '#808080');
    }
  }

  // Target is the first generated color
  const targetColor = colors[0];

  // Shuffle all colors (target + distractors)
  const shuffledColors = [...colors].sort(() => Math.random() - 0.5);

  // Find where target ended up after shuffle
  const correctAnswer = shuffledColors.indexOf(targetColor);

  return {
    id: crypto.randomUUID(),
    type: 'hue-match',
    difficulty,
    colors: shuffledColors,
    correctAnswer,
    targetColor, // Store target separately to avoid revealing answer position in UI
    timeLimit: config.timeLimit,
    deltaERange: config.deltaE,
  };
}
