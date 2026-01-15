/**
 * Profile page
 * Story: 1-3-core-layout-components
 * Story 7.2: XPBar integration (Task 6)
 */

'use client';

import { XPBar } from '@/components/gamification/xp-bar';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function ProfilePage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Profile</h1>

      {/* XP Progress Card - Mobile Only (AC-7.2.5) */}
      <Card role="region" aria-label="XP Progress" className="flex lg:hidden">
        <CardHeader>
          <CardTitle>XP Progress</CardTitle>
          <CardDescription>
            Track your experience points and level progression
          </CardDescription>
        </CardHeader>
        <CardContent>
          <XPBar variant="profile" showLabel={true} />
        </CardContent>
      </Card>

      {/* Placeholder for future profile content */}
      <p className="text-muted-foreground">
        Your profile and settings will appear here.
      </p>
    </div>
  );
}
