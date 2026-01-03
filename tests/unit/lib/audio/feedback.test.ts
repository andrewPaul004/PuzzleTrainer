import { describe, it, expect, vi, beforeAll } from 'vitest';

// Mock Audio globally before importing the module
const mockCorrectAudio = {
  play: vi.fn().mockResolvedValue(undefined),
  pause: vi.fn(),
  load: vi.fn(),
  currentTime: 0,
  volume: 0,
  preload: '',
  src: '',
};

const mockIncorrectAudio = {
  play: vi.fn().mockResolvedValue(undefined),
  pause: vi.fn(),
  load: vi.fn(),
  currentTime: 0,
  volume: 0,
  preload: '',
  src: '',
};

let audioCallCount = 0;
global.Audio = vi.fn().mockImplementation((src?: string) => {
  audioCallCount++;
  if (src === '/audio/correct.mp3') {
    mockCorrectAudio.src = src;
    return mockCorrectAudio;
  } else if (src === '/audio/incorrect.mp3') {
    mockIncorrectAudio.src = src;
    return mockIncorrectAudio;
  }
  return mockCorrectAudio; // fallback
}) as any;

// Mock console.warn to suppress expected warnings
vi.spyOn(console, 'warn').mockImplementation(() => {});

// Import after mocks are in place
import { playCorrectSound, playIncorrectSound } from '@/lib/audio/feedback';

describe('Audio Feedback Utilities', () => {
  beforeAll(() => {
    // Clear mock call counts from module initialization
    mockCorrectAudio.play.mockClear();
    mockIncorrectAudio.play.mockClear();
  });

  describe('AC2: playCorrectSound', () => {
    it('calls play method on audio element', () => {
      mockCorrectAudio.play.mockClear();
      playCorrectSound();

      expect(mockCorrectAudio.play).toHaveBeenCalledOnce();
    });

    it('resets audio to start before playing (currentTime = 0)', () => {
      mockCorrectAudio.currentTime = 5; // Simulate audio already played
      playCorrectSound();

      expect(mockCorrectAudio.currentTime).toBe(0);
      expect(mockCorrectAudio.play).toHaveBeenCalled();
    });

    it('handles audio playback errors gracefully', async () => {
      mockCorrectAudio.play.mockRejectedValueOnce(new Error('Audio playback failed'));

      // Should not throw
      expect(() => playCorrectSound()).not.toThrow();

      // Should log warning
      await vi.waitFor(() => {
        expect(console.warn).toHaveBeenCalledWith(
          'Failed to play correct sound:',
          expect.any(Error)
        );
      });
    });
  });

  describe('AC2: playIncorrectSound', () => {
    it('calls play method on audio element', () => {
      mockIncorrectAudio.play.mockClear();
      playIncorrectSound();

      expect(mockIncorrectAudio.play).toHaveBeenCalledOnce();
    });

    it('resets audio to start before playing (currentTime = 0)', () => {
      mockIncorrectAudio.currentTime = 3; // Simulate audio already played
      playIncorrectSound();

      expect(mockIncorrectAudio.currentTime).toBe(0);
      expect(mockIncorrectAudio.play).toHaveBeenCalled();
    });

    it('handles audio playback errors gracefully', async () => {
      mockIncorrectAudio.play.mockRejectedValueOnce(new Error('Audio playback failed'));

      // Should not throw
      expect(() => playIncorrectSound()).not.toThrow();

      // Should log warning
      await vi.waitFor(() => {
        expect(console.warn).toHaveBeenCalledWith(
          'Failed to play incorrect sound:',
          expect.any(Error)
        );
      });
    });
  });

  describe('Audio instance reuse (preloading)', () => {
    it('reuses same audio instance for performance', () => {
      // Clear any previous calls
      mockCorrectAudio.play.mockClear();

      // First call
      playCorrectSound();
      expect(mockCorrectAudio.play).toHaveBeenCalledTimes(1);

      // Second call should reuse same instance
      playCorrectSound();
      expect(mockCorrectAudio.play).toHaveBeenCalledTimes(2);
    });
  });
});
