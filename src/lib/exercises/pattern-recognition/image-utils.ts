/**
 * Image Utilities for Pattern Recognition Exercises
 * Story 3.5: Fragment Matching Exercise
 *
 * Canvas-based image manipulation for fragment extraction
 * Uses HTML5 Canvas API to extract fragments and sections from source images
 */

import type { FragmentExtractionResult } from './types';

/**
 * Load an image from a URL
 * Returns a promise that resolves with the loaded Image element
 */
function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load image: ${url}`));
    img.crossOrigin = 'anonymous'; // Enable CORS for local images
    img.src = url;
  });
}

/**
 * Extract a fragment from a source image
 * Returns both the fragment and a larger section containing it
 *
 * @param imageUrl - URL of the source image
 * @param sizePercent - Fragment size as percentage of source image (5-30%)
 * @returns FragmentExtractionResult with fragment and section data URLs
 */
export async function extractFragment(
  imageUrl: string,
  sizePercent: number
): Promise<FragmentExtractionResult> {
  const img = await loadImage(imageUrl);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Could not get canvas context');
  }

  // Calculate fragment dimensions
  const fragmentWidth = Math.floor(img.width * (sizePercent / 100));
  const fragmentHeight = Math.floor(img.height * (sizePercent / 100));

  // Random position within image bounds
  const x = Math.floor(Math.random() * (img.width - fragmentWidth));
  const y = Math.floor(Math.random() * (img.height - fragmentHeight));

  // Extract fragment
  canvas.width = fragmentWidth;
  canvas.height = fragmentHeight;
  ctx.drawImage(
    img,
    x,
    y,
    fragmentWidth,
    fragmentHeight,
    0,
    0,
    fragmentWidth,
    fragmentHeight
  );
  const fragmentUrl = canvas.toDataURL('image/jpeg', 0.9);

  // Extract larger section containing fragment
  // Section is 2x the size of the fragment, centered on the fragment
  const sectionSize = Math.min(fragmentWidth * 2, img.width, img.height);
  const sectionX = Math.max(
    0,
    Math.min(x - fragmentWidth / 2, img.width - sectionSize)
  );
  const sectionY = Math.max(
    0,
    Math.min(y - fragmentHeight / 2, img.height - sectionSize)
  );

  canvas.width = sectionSize;
  canvas.height = sectionSize;
  ctx.drawImage(
    img,
    sectionX,
    sectionY,
    sectionSize,
    sectionSize,
    0,
    0,
    sectionSize,
    sectionSize
  );
  const sectionUrl = canvas.toDataURL('image/jpeg', 0.9);

  return {
    fragmentUrl,
    sectionUrl,
    x,
    y,
    fragmentWidth,
    fragmentHeight,
  };
}

/**
 * Extract a section (distractor) from a source image
 * Used to generate distractor options that don't contain the target fragment
 *
 * @param imageUrl - URL of the source image
 * @param size - Size of the section in pixels
 * @returns Data URL of the extracted section
 */
export async function extractSection(
  imageUrl: string,
  size: number
): Promise<string> {
  const img = await loadImage(imageUrl);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Could not get canvas context');
  }

  // Random position within image bounds
  const maxX = Math.max(0, img.width - size);
  const maxY = Math.max(0, img.height - size);
  const x = Math.floor(Math.random() * maxX);
  const y = Math.floor(Math.random() * maxY);

  // Extract section
  canvas.width = size;
  canvas.height = size;
  ctx.drawImage(img, x, y, size, size, 0, 0, size, size);

  return canvas.toDataURL('image/jpeg', 0.9);
}

/**
 * Ensure coordinates are within image bounds
 * Utility function to prevent out-of-bounds extraction
 */
export function ensureWithinBounds(
  x: number,
  y: number,
  width: number,
  height: number,
  imgWidth: number,
  imgHeight: number
): { x: number; y: number; width: number; height: number } {
  const clampedX = Math.max(0, Math.min(x, imgWidth - width));
  const clampedY = Math.max(0, Math.min(y, imgHeight - height));
  const clampedWidth = Math.min(width, imgWidth - clampedX);
  const clampedHeight = Math.min(height, imgHeight - clampedY);

  return {
    x: clampedX,
    y: clampedY,
    width: clampedWidth,
    height: clampedHeight,
  };
}
