// Audio feedback utilities for training exercises
// Provides preloaded audio for instant playback with graceful degradation

let correctAudio: HTMLAudioElement | null = null;
let incorrectAudio: HTMLAudioElement | null = null;

// Preload audio files on module load (client-side only)
if (typeof window !== 'undefined') {
  try {
    correctAudio = new Audio('/audio/correct.wav');
    correctAudio.volume = 0.7; // AC2: Default volume
    correctAudio.preload = 'auto'; // AC2: Preload for instant playback

    incorrectAudio = new Audio('/audio/incorrect.wav');
    incorrectAudio.volume = 0.7;
    incorrectAudio.preload = 'auto';
  } catch (error) {
    // Graceful degradation if Audio is unavailable
    console.warn('Audio initialization failed:', error);
  }
}

/**
 * Play success chime sound (AC2)
 * Gracefully handles errors and unavailable audio
 */
export function playCorrectSound(): void {
  if (correctAudio) {
    try {
      correctAudio.currentTime = 0; // Reset to start for rapid playback
      correctAudio.play().catch((error) => {
        console.warn('Failed to play correct sound:', error);
      });
    } catch (error) {
      console.warn('Failed to play correct sound:', error);
    }
  }
}

/**
 * Play error buzz sound (AC2)
 * Gracefully handles errors and unavailable audio
 */
export function playIncorrectSound(): void {
  if (incorrectAudio) {
    try {
      incorrectAudio.currentTime = 0; // Reset to start for rapid playback
      incorrectAudio.play().catch((error) => {
        console.warn('Failed to play incorrect sound:', error);
      });
    } catch (error) {
      console.warn('Failed to play incorrect sound:', error);
    }
  }
}
