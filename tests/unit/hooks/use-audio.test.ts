import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useAudio } from '@/hooks/use-audio';
import { useSettingsStore } from '@/lib/stores/settings-store';
import * as audioFeedback from '@/lib/audio/feedback';

// Mock audio feedback module
vi.mock('@/lib/audio/feedback', () => ({
  playCorrectSound: vi.fn(),
  playIncorrectSound: vi.fn(),
}));

describe('useAudio hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Reset settings store to default
    useSettingsStore.setState({ soundEnabled: true });
  });

  describe('AC2: Audio feedback respects soundEnabled setting', () => {
    it('playCorrect calls playCorrectSound when soundEnabled is true', () => {
      useSettingsStore.setState({ soundEnabled: true });

      const { result } = renderHook(() => useAudio());

      act(() => {
        result.current.playCorrect();
      });

      expect(audioFeedback.playCorrectSound).toHaveBeenCalledOnce();
    });

    it('playCorrect does not call playCorrectSound when soundEnabled is false', () => {
      useSettingsStore.setState({ soundEnabled: false });

      const { result } = renderHook(() => useAudio());

      act(() => {
        result.current.playCorrect();
      });

      expect(audioFeedback.playCorrectSound).not.toHaveBeenCalled();
    });

    it('playIncorrect calls playIncorrectSound when soundEnabled is true', () => {
      useSettingsStore.setState({ soundEnabled: true });

      const { result } = renderHook(() => useAudio());

      act(() => {
        result.current.playIncorrect();
      });

      expect(audioFeedback.playIncorrectSound).toHaveBeenCalledOnce();
    });

    it('playIncorrect does not call playIncorrectSound when soundEnabled is false', () => {
      useSettingsStore.setState({ soundEnabled: false });

      const { result } = renderHook(() => useAudio());

      act(() => {
        result.current.playIncorrect();
      });

      expect(audioFeedback.playIncorrectSound).not.toHaveBeenCalled();
    });
  });

  describe('Function memoization', () => {
    it('playCorrect function reference is stable when soundEnabled stays same', () => {
      const { result, rerender } = renderHook(() => useAudio());

      const firstPlayCorrect = result.current.playCorrect;

      rerender();

      expect(result.current.playCorrect).toBe(firstPlayCorrect);
    });

    it('playIncorrect function reference is stable when soundEnabled stays same', () => {
      const { result, rerender } = renderHook(() => useAudio());

      const firstPlayIncorrect = result.current.playIncorrect;

      rerender();

      expect(result.current.playIncorrect).toBe(firstPlayIncorrect);
    });

    it('playCorrect function updates when soundEnabled changes', () => {
      useSettingsStore.setState({ soundEnabled: true });
      const { result } = renderHook(() => useAudio());

      const firstPlayCorrect = result.current.playCorrect;

      act(() => {
        useSettingsStore.setState({ soundEnabled: false });
      });

      // Function reference should update when dependency changes
      expect(result.current.playCorrect).not.toBe(firstPlayCorrect);
    });
  });

  describe('Return type interface', () => {
    it('returns object with playCorrect and playIncorrect functions', () => {
      const { result } = renderHook(() => useAudio());

      expect(result.current).toHaveProperty('playCorrect');
      expect(result.current).toHaveProperty('playIncorrect');
      expect(typeof result.current.playCorrect).toBe('function');
      expect(typeof result.current.playIncorrect).toBe('function');
    });
  });
});
