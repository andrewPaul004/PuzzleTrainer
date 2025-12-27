/**
 * Dashboard page
 * Story: 1-3-core-layout-components (layout created)
 * Story: 2-2-sign-up-flow (added user display for post-signup redirect)
 * Full dashboard implementation in Epic 6: Progress Tracking & Dashboard
 */

'use client';

import { useUserStore } from '@/lib/stores/user-store';

export default function DashboardPage() {
  const { currentUser, isAuthenticated } = useUserStore();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      {isAuthenticated && currentUser ? (
        <div className="space-y-2">
          <p className="text-lg">Welcome, {currentUser.displayName}!</p>
          <p className="text-sm text-muted-foreground">{currentUser.email}</p>
          <p className="text-muted-foreground mt-4">
            Your training overview and progress will appear here.
          </p>
        </div>
      ) : (
        <p className="text-muted-foreground">
          Your training overview and progress will appear here.
        </p>
      )}
    </div>
  );
}
