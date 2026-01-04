/**
 * Pattern Recognition Exercise Generator
 * Story 3.5: Fragment Matching Exercise
 *
 * Generates fragment matching exercises with difficulty-based parameters
 * Implements procedural variety to avoid repetitive exercises
 */

import type {
  Difficulty,
  DifficultyConfig,
  FragmentMatchingExercise,
  FragmentOption,
} from './types';
import { extractFragment, extractSection } from './image-utils';

/**
 * Source images for fragment generation
 * Stored in public/images/exercises/pattern-recognition/
 */
const SOURCE_IMAGES = [
  '/images/exercises/pattern-recognition/landscape-01.svg',
  '/images/exercises/pattern-recognition/landscape-02.svg',
  '/images/exercises/pattern-recognition/landscape-03.svg',
  '/images/exercises/pattern-recognition/texture-04.svg',
  '/images/exercises/pattern-recognition/texture-05.svg',
  '/images/exercises/pattern-recognition/texture-06.svg',
  '/images/exercises/pattern-recognition/abstract-07.svg',
  '/images/exercises/pattern-recognition/abstract-08.svg',
  '/images/exercises/pattern-recognition/abstract-09.svg',
  '/images/exercises/pattern-recognition/geometric-10.svg',
  '/images/exercises/pattern-recognition/geometric-11.svg',
  '/images/exercises/pattern-recognition/nature-12.svg',
  '/images/exercises/pattern-recognition/nature-13.svg',
  '/images/exercises/pattern-recognition/nature-14.svg',
  '/images/exercises/pattern-recognition/nature-15.svg',
];

/**
 * Recently used images to avoid immediate repetition
 * Tracks last 5 images used
 */
let recentlyUsedImages: string[] = [];

/**
 * Difficulty configurations
 * Controls fragment size, time limits, and distractor counts
 */
const DIFFICULTY_CONFIGS: Record<Difficulty, DifficultyConfig> = {
  easy: {
    fragmentSizePercent: { min: 20, max: 30 },
    timeLimit: 15,
    distractorCount: 3,
    contrastLevel: 'high',
  },
  medium: {
    fragmentSizePercent: { min: 10, max: 20 },
    timeLimit: 10,
    distractorCount: 4,
    contrastLevel: 'moderate',
  },
  hard: {
    fragmentSizePercent: { min: 5, max: 10 },
    timeLimit: 5,
    distractorCount: 5,
    contrastLevel: 'low',
  },
};

/**
 * Shuffle an array using Fisher-Yates algorithm
 */
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * Select a source image avoiding recent repetition
 */
function selectSourceImage(): string {
  const availableImages = SOURCE_IMAGES.filter(
    (img) => !recentlyUsedImages.includes(img)
  );

  // If all images have been used recently, reset the tracking
  if (availableImages.length === 0) {
    recentlyUsedImages = [];
    return SOURCE_IMAGES[Math.floor(Math.random() * SOURCE_IMAGES.length)];
  }

  const selectedImage =
    availableImages[Math.floor(Math.random() * availableImages.length)];

  // Track usage
  recentlyUsedImages.push(selectedImage);
  if (recentlyUsedImages.length > 5) {
    recentlyUsedImages.shift();
  }

  return selectedImage;
}

/**
 * Generate distractor options
 * Creates plausible but incorrect section images
 */
async function generateDistractors(
  sourceImage: string,
  fragmentSize: number,
  count: number,
  contrastLevel: DifficultyConfig['contrastLevel']
): Promise<FragmentOption[]> {
  const distractors: FragmentOption[] = [];

  for (let i = 0; i < count; i++) {
    let distractorImage: string;

    // Strategy based on difficulty:
    // Easy: Use sections from different parts of the same image
    // Medium: Mix same-image and different-image sections
    // Hard: Use visually similar sections
    if (contrastLevel === 'high') {
      // Easy: Always use same image for high contrast
      distractorImage = sourceImage;
    } else if (contrastLevel === 'moderate') {
      // Medium: 50/50 mix
      distractorImage =
        Math.random() < 0.5 ? sourceImage : selectSourceImage();
    } else {
      // Hard: Prefer different images for similarity
      distractorImage = selectSourceImage();
    }

    const sectionUrl = await extractSection(distractorImage, fragmentSize * 2);

    distractors.push({
      id: crypto.randomUUID(),
      imageUrl: sectionUrl,
    });
  }

  return distractors;
}

/**
 * Generate a Fragment Matching exercise
 *
 * @param difficulty - Exercise difficulty (easy, medium, or hard)
 * @returns FragmentMatchingExercise with target fragment and options
 */
export async function generateFragmentMatching(
  difficulty: Difficulty
): Promise<FragmentMatchingExercise> {
  // Validate difficulty
  if (!['easy', 'medium', 'hard'].includes(difficulty)) {
    throw new Error(`Invalid difficulty: ${difficulty}`);
  }

  const config = DIFFICULTY_CONFIGS[difficulty];

  // Select source image
  const sourceImage = selectSourceImage();

  // Calculate fragment size
  const fragmentSizePercent =
    Math.random() *
      (config.fragmentSizePercent.max - config.fragmentSizePercent.min) +
    config.fragmentSizePercent.min;

  // Extract fragment and containing section
  const fragmentResult = await extractFragment(sourceImage, fragmentSizePercent);

  // Generate distractors
  const distractors = await generateDistractors(
    sourceImage,
    fragmentResult.fragmentWidth,
    config.distractorCount,
    config.contrastLevel
  );

  // Create correct option
  const correctOption: FragmentOption = {
    id: crypto.randomUUID(),
    imageUrl: fragmentResult.sectionUrl,
  };

  // Combine and shuffle options
  const allOptions = [correctOption, ...distractors];
  const shuffledOptions = shuffleArray(allOptions);
  const correctIndex = shuffledOptions.findIndex(
    (opt) => opt.id === correctOption.id
  );

  return {
    type: 'fragment-matching',
    targetFragment: fragmentResult.fragmentUrl,
    options: shuffledOptions,
    correctIndex,
    timeLimit: config.timeLimit,
    difficulty,
  };
}

/**
 * Reset the recently used images tracker
 * Useful for testing and edge cases
 */
export function resetImageTracking(): void {
  recentlyUsedImages = [];
}
