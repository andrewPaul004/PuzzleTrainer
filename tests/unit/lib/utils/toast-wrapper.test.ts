/**
 * Unit Tests: Toast Wrapper
 * Story 8.5: Notification Preferences
 * Tests showToast utility that respects inAppToastsEnabled setting
 */

import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { toast } from 'sonner';
import { showToast } from '@/lib/utils/toast-wrapper';
import { useSettingsStore } from '@/lib/stores/settings-store';

// Mock sonner toast
vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
    warning: vi.fn(),
    loading: vi.fn(),
    custom: vi.fn(),
  },
}));

describe('Toast Wrapper', () => {
  beforeEach(() => {
    // Reset store to defaults
    useSettingsStore.setState({
      soundEnabled: true,
      defaultDifficulty: 'medium',
      theme: 'dark',
      colorBlindMode: 'none',
      inAppToastsEnabled: true,
      pushNotificationsEnabled: false,
    });

    // Clear all mocks
    vi.clearAllMocks();
  });

  describe('AC-8.5.2: showToast respects inAppToastsEnabled', () => {
    it('[P0] should call toast.success when inAppToastsEnabled is true', () => {
      useSettingsStore.getState().setInAppToastsEnabled(true);

      showToast.success('Test message');

      expect(toast.success).toHaveBeenCalledWith('Test message', undefined);
      expect(toast.success).toHaveBeenCalledTimes(1);
    });

    it('[P0] should NOT call toast.success when inAppToastsEnabled is false', () => {
      useSettingsStore.getState().setInAppToastsEnabled(false);

      showToast.success('Test message');

      expect(toast.success).not.toHaveBeenCalled();
    });

    it('[P0] should call toast.error when inAppToastsEnabled is true', () => {
      useSettingsStore.getState().setInAppToastsEnabled(true);

      showToast.error('Error message');

      expect(toast.error).toHaveBeenCalledWith('Error message', undefined);
      expect(toast.error).toHaveBeenCalledTimes(1);
    });

    it('[P0] should NOT call toast.error when inAppToastsEnabled is false', () => {
      useSettingsStore.getState().setInAppToastsEnabled(false);

      showToast.error('Error message');

      expect(toast.error).not.toHaveBeenCalled();
    });

    it('[P1] should call toast.info when inAppToastsEnabled is true', () => {
      useSettingsStore.getState().setInAppToastsEnabled(true);

      showToast.info('Info message');

      expect(toast.info).toHaveBeenCalledWith('Info message', undefined);
      expect(toast.info).toHaveBeenCalledTimes(1);
    });

    it('[P1] should NOT call toast.info when inAppToastsEnabled is false', () => {
      useSettingsStore.getState().setInAppToastsEnabled(false);

      showToast.info('Info message');

      expect(toast.info).not.toHaveBeenCalled();
    });

    it('[P1] should call toast.warning when inAppToastsEnabled is true', () => {
      useSettingsStore.getState().setInAppToastsEnabled(true);

      showToast.warning('Warning message');

      expect(toast.warning).toHaveBeenCalledWith('Warning message', undefined);
      expect(toast.warning).toHaveBeenCalledTimes(1);
    });

    it('[P1] should NOT call toast.warning when inAppToastsEnabled is false', () => {
      useSettingsStore.getState().setInAppToastsEnabled(false);

      showToast.warning('Warning message');

      expect(toast.warning).not.toHaveBeenCalled();
    });

    it('[P2] should call toast.loading when inAppToastsEnabled is true', () => {
      useSettingsStore.getState().setInAppToastsEnabled(true);

      showToast.loading('Loading message');

      expect(toast.loading).toHaveBeenCalledWith('Loading message', undefined);
      expect(toast.loading).toHaveBeenCalledTimes(1);
    });

    it('[P2] should NOT call toast.loading when inAppToastsEnabled is false', () => {
      useSettingsStore.getState().setInAppToastsEnabled(false);

      showToast.loading('Loading message');

      expect(toast.loading).not.toHaveBeenCalled();
    });

    it('[P2] should call toast.custom when inAppToastsEnabled is true', () => {
      useSettingsStore.getState().setInAppToastsEnabled(true);

      const customComponent = () => React.createElement('div', null, 'Custom') as any;
      showToast.custom(customComponent);

      expect(toast.custom).toHaveBeenCalledWith(customComponent, undefined);
      expect(toast.custom).toHaveBeenCalledTimes(1);
    });

    it('[P2] should NOT call toast.custom when inAppToastsEnabled is false', () => {
      useSettingsStore.getState().setInAppToastsEnabled(false);

      const customComponent = () => React.createElement('div', null, 'Custom') as any;
      showToast.custom(customComponent);

      expect(toast.custom).not.toHaveBeenCalled();
    });
  });

  describe('Function signature matches sonner toast API', () => {
    it('[P0] should accept options parameter and pass to sonner', () => {
      useSettingsStore.getState().setInAppToastsEnabled(true);

      const options = { duration: 5000, action: { label: 'Undo', onClick: vi.fn() } };
      showToast.success('Test message', options);

      expect(toast.success).toHaveBeenCalledWith('Test message', options);
    });

    it('[P1] should return toast ID when enabled (matching sonner behavior)', () => {
      useSettingsStore.getState().setInAppToastsEnabled(true);

      // Mock toast.success to return a toast ID
      vi.mocked(toast.success).mockReturnValue('toast-id-123');

      const result = showToast.success('Test message');

      expect(result).toBe('toast-id-123');
    });

    it('[P1] should return undefined when disabled', () => {
      useSettingsStore.getState().setInAppToastsEnabled(false);

      const result = showToast.success('Test message');

      expect(result).toBeUndefined();
    });

    it('[P2] should handle all option types from sonner API', () => {
      useSettingsStore.getState().setInAppToastsEnabled(true);

      const complexOptions = {
        duration: 10000,
        description: 'Additional description',
        action: {
          label: 'Action',
          onClick: vi.fn(),
        },
        cancel: {
          label: 'Cancel',
          onClick: vi.fn(),
        },
        id: 'custom-id',
        important: true,
      };

      showToast.error('Error with options', complexOptions);

      expect(toast.error).toHaveBeenCalledWith('Error with options', complexOptions);
    });
  });

  describe('Edge cases', () => {
    it('[P2] should handle rapid setting changes correctly', () => {
      // Start enabled
      useSettingsStore.getState().setInAppToastsEnabled(true);
      showToast.success('First');
      expect(toast.success).toHaveBeenCalledTimes(1);

      // Disable
      useSettingsStore.getState().setInAppToastsEnabled(false);
      showToast.success('Second');
      expect(toast.success).toHaveBeenCalledTimes(1); // Still 1, second call blocked

      // Enable again
      useSettingsStore.getState().setInAppToastsEnabled(true);
      showToast.success('Third');
      expect(toast.success).toHaveBeenCalledTimes(2); // Now 2, third call went through
    });

    it('[P2] should handle empty message string', () => {
      useSettingsStore.getState().setInAppToastsEnabled(true);

      showToast.info('');

      expect(toast.info).toHaveBeenCalledWith('', undefined);
    });
  });
});
