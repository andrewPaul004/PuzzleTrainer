/**
 * Settings Page Loading State
 * Story 8.6: Loading States & Skeletons (AC-8.6.1, AC-8.6.2, AC-8.6.4, AC-8.6.5)
 *
 * Loading state for settings page.
 * Shows tabs skeleton, form controls, and section headings.
 * Shows error fallback after 10 seconds if data doesn't load.
 */

'use client';

import { ErrorFallback } from '@/components/shared/error-fallback';
import { useLoadingTimeout } from '@/hooks/use-loading-timeout';

export default function SettingsLoading() {
  const { isTimeout } = useLoadingTimeout(10000);

  // Show error fallback after 10 seconds
  if (isTimeout) {
    return <ErrorFallback message="Settings are taking longer than expected..." />;
  }
  return (
    <div className="container mx-auto p-6">
      {/* Page title skeleton */}
      <div className="animate-pulse h-8 w-40 bg-muted rounded mb-6" />

      {/* Tabs Skeleton (Profile, Preferences, Accessibility) */}
      <div className="flex gap-2 mb-6 border-b pb-2">
        <div className="animate-pulse h-10 w-28 bg-muted rounded" />
        <div className="animate-pulse h-10 w-32 bg-muted rounded" />
        <div className="animate-pulse h-10 w-36 bg-muted rounded" />
      </div>

      {/* Settings Form Skeleton */}
      <div className="space-y-6 max-w-2xl">
        {/* Section 1 */}
        <div className="space-y-4">
          <div className="animate-pulse h-6 w-48 bg-muted rounded" />
          <div className="space-y-3">
            {/* Toggle controls */}
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-card rounded-lg border">
                <div className="flex-1 space-y-2">
                  <div className="animate-pulse h-4 w-32 bg-muted rounded" />
                  <div className="animate-pulse h-3 w-48 bg-muted rounded" />
                </div>
                <div className="animate-pulse h-6 w-11 bg-muted rounded-full" />
              </div>
            ))}
          </div>
        </div>

        {/* Section 2 */}
        <div className="space-y-4">
          <div className="animate-pulse h-6 w-56 bg-muted rounded" />
          <div className="space-y-3">
            {/* Selector controls */}
            {[1, 2].map((i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-card rounded-lg border">
                <div className="flex-1 space-y-2">
                  <div className="animate-pulse h-4 w-40 bg-muted rounded" />
                  <div className="animate-pulse h-3 w-56 bg-muted rounded" />
                </div>
                <div className="animate-pulse h-10 w-32 bg-muted rounded" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
