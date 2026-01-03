'use client';

import { useCallback } from 'react';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { playCorrectSound, playIncorrectSound } from '@/lib/audio/feedback';

/**
 * Audio feedback hook return type (AC2)
 */
export interface UseAudioReturn {
  playCorrect: () => void;
  playIncorrect: () => void;
}

/**
 * Hook for playing audio feedback during training exercises (AC2)
 * Respects user's soundEnabled setting from settings store
 * Returns memoized functions for optimal performance
 */
export function useAudio(): UseAudioReturn {
  const soundEnabled = useSettingsStore((state) => state.soundEnabled);

  const playCorrect = useCallback(() => {
    if (soundEnabled) {
      playCorrectSound();
    }
  }, [soundEnabled]);

  const playIncorrect = useCallback(() => {
    if (soundEnabled) {
      playIncorrectSound();
    }
  }, [soundEnabled]);

  return { playCorrect, playIncorrect };
}
