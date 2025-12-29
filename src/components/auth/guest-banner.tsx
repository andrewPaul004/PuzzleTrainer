/**
 * Guest Mode Banner - Story 2.5: Guest Mode
 *
 * Persistent banner shown to guest users encouraging them to sign up.
 * Displays at the top of the main layout when user.isGuest === true.
 *
 * @see docs/sprint-artifacts/2-5-guest-mode.md
 */

'use client';

import { useRouter } from 'next/navigation';
import { useUserStore } from '@/lib/stores/user-store';
import { Button } from '@/components/ui/button';
import { Info } from 'lucide-react';

export function GuestBanner() {
  const router = useRouter();
  const currentUser = useUserStore((state) => state.currentUser);

  // Only show for guest users
  if (!currentUser?.isGuest) {
    return null;
  }

  const handleSignupClick = () => {
    // Store guest user ID in localStorage for conversion (Subtask 2.3)
    if (currentUser?.id) {
      localStorage.setItem('guestUserId', currentUser.id);
    }
    // Navigate to signup with conversion flag (Subtask 2.1, 2.2)
    router.push('/signup?conversion=true');
  };

  return (
    <div
      className="w-full bg-amber-500/10 border-b border-amber-500/20 dark:bg-amber-500/5 dark:border-amber-500/10"
      role="alert"
      aria-live="polite"
      data-testid="guest-banner"
    >
      <div className="container mx-auto px-4 py-3">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4">
          {/* Icon */}
          <div className="flex-shrink-0">
            <Info className="h-5 w-5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          </div>

          {/* Message */}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-amber-900 dark:text-amber-100">
              Guest mode - Sign up to save your progress
            </p>
            <p className="text-xs text-amber-800 dark:text-amber-200 mt-1 hidden sm:block">
              Your training data is stored locally and won't be saved permanently
            </p>
          </div>

          {/* CTA Button */}
          <div className="flex-shrink-0 w-full sm:w-auto">
            <Button
              variant="default"
              size="sm"
              onClick={handleSignupClick}
              className="w-full sm:w-auto bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600 text-white"
              data-testid="guest-banner-signup-button"
            >
              Sign Up
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
