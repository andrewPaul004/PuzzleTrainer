/**
 * Toast Wrapper Utility
 * Story 8.5: Notification Preferences
 *
 * Wraps sonner toast library to respect inAppToastsEnabled setting.
 * All toast notifications in the app should use this wrapper instead of calling toast() directly.
 *
 * @example
 * ```tsx
 * import { showToast } from '@/lib/utils/toast-wrapper';
 *
 * // Success toast (only shows if inAppToastsEnabled is true)
 * showToast.success('Session completed!');
 *
 * // Error toast with options
 * showToast.error('Failed to save', { duration: 5000 });
 *
 * // Custom toast with action button
 * showToast.info('Achievement unlocked', {
 *   action: {
 *     label: 'View',
 *     onClick: () => router.push('/achievements')
 *   }
 * });
 * ```
 */

'use client';

import { toast } from 'sonner';
import { useSettingsStore } from '@/lib/stores/settings-store';

/**
 * Type definitions matching sonner's toast API
 */
type ToastOptions = Parameters<typeof toast.success>[1];
type ToastMessage = string | React.ReactNode;
type CustomToastComponent = Parameters<typeof toast.custom>[0];

/**
 * showToast utility
 * Checks inAppToastsEnabled setting before showing toast notifications
 */
export const showToast = {
  /**
   * Success toast (green checkmark icon)
   * Only displays if inAppToastsEnabled is true
   */
  success: (message: ToastMessage, options?: ToastOptions): string | number | undefined => {
    const { inAppToastsEnabled } = useSettingsStore.getState();
    if (!inAppToastsEnabled) return undefined;
    return toast.success(message, options);
  },

  /**
   * Error toast (red X icon)
   * Only displays if inAppToastsEnabled is true
   */
  error: (message: ToastMessage, options?: ToastOptions): string | number | undefined => {
    const { inAppToastsEnabled } = useSettingsStore.getState();
    if (!inAppToastsEnabled) return undefined;
    return toast.error(message, options);
  },

  /**
   * Info toast (blue info icon)
   * Only displays if inAppToastsEnabled is true
   */
  info: (message: ToastMessage, options?: ToastOptions): string | number | undefined => {
    const { inAppToastsEnabled } = useSettingsStore.getState();
    if (!inAppToastsEnabled) return undefined;
    return toast.info(message, options);
  },

  /**
   * Warning toast (orange warning icon)
   * Only displays if inAppToastsEnabled is true
   */
  warning: (message: ToastMessage, options?: ToastOptions): string | number | undefined => {
    const { inAppToastsEnabled } = useSettingsStore.getState();
    if (!inAppToastsEnabled) return undefined;
    return toast.warning(message, options);
  },

  /**
   * Loading toast (spinner icon)
   * Only displays if inAppToastsEnabled is true
   */
  loading: (message: ToastMessage, options?: ToastOptions): string | number | undefined => {
    const { inAppToastsEnabled } = useSettingsStore.getState();
    if (!inAppToastsEnabled) return undefined;
    return toast.loading(message, options);
  },

  /**
   * Custom toast (custom component)
   * Only displays if inAppToastsEnabled is true
   */
  custom: (component: CustomToastComponent, options?: ToastOptions): string | number | undefined => {
    const { inAppToastsEnabled } = useSettingsStore.getState();
    if (!inAppToastsEnabled) return undefined;
    return toast.custom(component, options);
  },
};
