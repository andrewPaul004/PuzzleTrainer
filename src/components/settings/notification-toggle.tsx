/**
 * Notification Toggle Components
 * Story 8.5: Notification Preferences
 *
 * Components for toggling in-app toast notifications and push notifications.
 * Push notifications toggle is disabled (coming soon) until PWA backend is implemented.
 */

'use client';

import React from 'react';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { Switch } from '@/components/ui/switch';
import { Bell, BellOff } from 'lucide-react';

/**
 * InAppToastsToggle Component
 * Toggle for in-app toast notifications (AC-8.5.1)
 *
 * @example
 * ```tsx
 * <InAppToastsToggle />
 * ```
 */
export function InAppToastsToggle() {
  const { inAppToastsEnabled, setInAppToastsEnabled } = useSettingsStore();

  return (
    <div className="flex items-center justify-between space-x-4">
      <div className="flex items-center space-x-3">
        {inAppToastsEnabled ? (
          <Bell className="h-5 w-5 text-violet-500" />
        ) : (
          <BellOff className="h-5 w-5 text-muted-foreground" />
        )}
        <div>
          <div className="font-medium">In-App Notifications</div>
          <div className="text-sm text-muted-foreground">
            Show toast notifications for achievements, level-ups, and session completions
          </div>
        </div>
      </div>
      <Switch
        checked={inAppToastsEnabled}
        onCheckedChange={setInAppToastsEnabled}
        aria-label="Toggle in-app notifications"
        data-testid="in-app-toasts-toggle"
      />
    </div>
  );
}

/**
 * PushNotificationsToggle Component
 * Toggle for push notifications (AC-8.5.3)
 * Currently disabled - for future use when PWA push backend is implemented
 *
 * @example
 * ```tsx
 * <PushNotificationsToggle />
 * ```
 */
export function PushNotificationsToggle() {
  const { pushNotificationsEnabled } = useSettingsStore();

  return (
    <div className="flex items-center justify-between space-x-4 opacity-60">
      <div className="flex items-center space-x-3">
        <BellOff className="h-5 w-5 text-muted-foreground" />
        <div>
          <div className="font-medium">
            Push Notifications{' '}
            <span className="text-xs text-muted-foreground">(Coming Soon)</span>
          </div>
          <div className="text-sm text-muted-foreground">
            Push notifications will be available when PWA backend is implemented. This feature is not yet available.
          </div>
        </div>
      </div>
      <Switch
        checked={pushNotificationsEnabled}
        disabled
        aria-label="Toggle push notifications (coming soon)"
        data-testid="push-notifications-toggle"
      />
    </div>
  );
}
