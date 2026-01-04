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
  FindThePieceExercise,
  FindThePieceDifficultyConfig,
  Piece,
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

/**
 * Find the Piece difficulty configurations
 * Story 3.6: Find the Piece Exercise
 * AC7: Difficulty affects piece count, time limit, and visual similarity
 */
const FIND_THE_PIECE_CONFIGS: Record<Difficulty, FindThePieceDifficultyConfig> = {
  easy: {
    pieceCount: { min: 5, max: 8 },
    timeLimit: 20,
    visualSimilarity: 'low',
  },
  medium: {
    pieceCount: { min: 10, max: 15 },
    timeLimit: 12,
    visualSimilarity: 'moderate',
  },
  hard: {
    pieceCount: { min: 20, max: 30 },
    timeLimit: 5,
    visualSimilarity: 'high',
  },
};

/**
 * Generate distractor pieces for Find the Piece exercise
 * AC6: Distractor pieces are visually similar but not identical to target
 * AC7: Visual similarity varies by difficulty
 */
async function generateDistractorPieces(
  targetImage: string,
  targetPieceUrl: string,
  count: number,
  visualSimilarity: 'low' | 'moderate' | 'high'
): Promise<Piece[]> {
  const distractors: Piece[] = [];
  const usedUrls = new Set<string>([targetPieceUrl]); // Track to avoid duplicates

  for (let i = 0; i < count; i++) {
    let distractorImage: string;
    let attempts = 0;
    let distractorUrl: string;

    // Strategy based on visual similarity:
    // Low: Extract from different images (high visual difference)
    // Moderate: Mix of same and different images
    // High: Prefer same image for subtle differences
    do {
      if (visualSimilarity === 'low') {
        // Easy: Different images for high visual difference
        distractorImage = selectSourceImage();
      } else if (visualSimilarity === 'moderate') {
        // Medium: 50/50 mix
        distractorImage =
          Math.random() < 0.5 ? targetImage : selectSourceImage();
      } else {
        // Hard: Same image for subtle differences
        distractorImage =
          Math.random() < 0.7 ? targetImage : selectSourceImage();
      }

      // Extract piece (10-15% size like target)
      const sizePercent = Math.random() * 5 + 10; // 10-15%
      distractorUrl = await extractFragment(distractorImage, sizePercent)
        .then((result) => result.fragmentUrl);

      attempts++;
    } while (usedUrls.has(distractorUrl) && attempts < 10);

    // Track URL to prevent duplicates
    usedUrls.add(distractorUrl);

    distractors.push({
      id: crypto.randomUUID(),
      imageUrl: distractorUrl,
    });
  }

  return distractors;
}

/**
 * Generate a Find the Piece exercise
 * Story 3.6: Find the Piece Exercise
 * AC1-AC10: Complete exercise generation with target, field, distractors, and difficulty config
 *
 * @param difficulty - Exercise difficulty (easy, medium, or hard)
 * @returns FindThePieceExercise with target piece and field
 */
export async function generateFindThePiece(
  difficulty: Difficulty
): Promise<FindThePieceExercise> {
  // Validate difficulty
  if (!['easy', 'medium', 'hard'].includes(difficulty)) {
    throw new Error(`Invalid difficulty: ${difficulty}`);
  }

  const config = FIND_THE_PIECE_CONFIGS[difficulty];

  // Select source image for target piece
  const sourceImage = selectSourceImage();

  // Extract target piece (10-15% of image area)
  const targetSizePercent = Math.random() * 5 + 10; // 10-15%
  const targetResult = await extractFragment(sourceImage, targetSizePercent);

  // Determine piece count within difficulty range
  const pieceCount =
    Math.floor(
      Math.random() * (config.pieceCount.max - config.pieceCount.min + 1)
    ) + config.pieceCount.min;

  // Calculate distractor count (total - 1 for target)
  const distractorCount = pieceCount - 1;

  // Generate distractor pieces
  const distractors = await generateDistractorPieces(
    sourceImage,
    targetResult.fragmentUrl,
    distractorCount,
    config.visualSimilarity
  );

  // Create target piece
  const targetPiece: Piece = {
    id: crypto.randomUUID(),
    imageUrl: targetResult.fragmentUrl,
  };

  // Combine and shuffle pieces
  const allPieces = [targetPiece, ...distractors];
  const shuffledPieces = shuffleArray(allPieces);

  return {
    type: 'find-the-piece',
    targetPiece: targetResult.fragmentUrl,
    field: { pieces: shuffledPieces },
    correctPieceId: targetPiece.id,
    timeLimit: config.timeLimit,
    difficulty,
  };
}
