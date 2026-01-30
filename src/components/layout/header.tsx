'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { WifiOff, Trophy } from 'lucide-react';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { useOnlineStatus } from '@/hooks/use-online-status';
import { useUserStore } from '@/lib/stores/user-store';
import { toast } from 'sonner';
import { XPBar } from '@/components/gamification/xp-bar';

/**
 * Desktop header component with navigation, XP bar placeholder, and avatar
 * Story: 1-3-core-layout-components
 * AC1: Desktop (1024px+) displays top header with logo, navigation links, XP bar placeholder, and user avatar placeholder
 * AC4: Active navigation state clearly indicated with primary color highlight (#8b5cf6)
 * AC8: Navigation items match specification: Dashboard, Train, Progress, Profile
 *
 * Story 7.5: Added Achievements link (AC-7.5.1)
 */

const navigationItems = [
  { name: 'Dashboard', href: '/dashboard' },
  { name: 'Train', href: '/train' },
  { name: 'Assessment', href: '/assessment' },
  { name: 'Progress', href: '/progress' },
  { name: 'Profile', href: '/profile' },
];

export function Header() {
  const pathname = usePathname();
  const isOnline = useOnlineStatus();
  const currentUser = useUserStore((state) => state.currentUser);
  const [wasOffline, setWasOffline] = useState(false);

  // Show toast when connection is restored
  useEffect(() => {
    if (!isOnline) {
      setWasOffline(true);
    } else if (wasOffline && isOnline) {
      toast.success('Back online', {
        description: 'Your connection has been restored.',
        duration: 3000,
      });
      setWasOffline(false);
    }
  }, [isOnline, wasOffline]);

  return (
    <header className="hidden lg:flex h-16 border-b border-border bg-card px-6 items-center justify-between">
      {/* Logo */}
      <div className="flex items-center gap-8">
        <Link href="/" className="text-xl font-semibold text-primary">
          PuzzleTrainer
        </Link>

        {/* Navigation */}
        <nav role="navigation" className="flex items-center gap-6">
          {navigationItems.map((item) => {
            const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                data-testid={item.name.toLowerCase() === 'train' ? 'train-link' : undefined}
                className={cn(
                  'text-sm font-medium transition-colors hover:text-primary',
                  isActive ? 'text-primary' : 'text-muted-foreground'
                )}
              >
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Right side: Offline indicator, Achievements link, XP bar placeholder and avatar */}
      <div className="flex items-center gap-4">
        {/* Offline indicator */}
        {!isOnline && (
          <div
            className="flex items-center gap-2 px-3 py-1 rounded-full bg-warning/15 text-warning text-sm font-medium"
            role="status"
            aria-live="polite"
          >
            <WifiOff className="h-4 w-4" />
            <span>Offline</span>
          </div>
        )}

        {/* Achievements Link (AC-7.5.1) */}
        <Link
          href="/achievements"
          className={cn(
            'flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors hover:bg-primary/10',
            pathname === '/achievements' ? 'text-primary bg-primary/10' : 'text-muted-foreground'
          )}
          aria-label="Achievements"
          data-testid="achievements-link"
        >
          <Trophy className="h-5 w-5" />
        </Link>

        {/* XP Bar */}
        <XPBar variant="header" />

        {/* User avatar with guest indicator */}
        <div className="flex items-center gap-2">
          {currentUser?.isGuest && (
            <span
              className="text-xs font-medium text-amber-600 dark:text-amber-400"
              data-testid="guest-indicator-header"
            >
              Guest
            </span>
          )}
          <div
            className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center"
            role="img"
            aria-label={currentUser?.isGuest ? 'Guest user avatar' : 'User avatar'}
          >
            <span className="text-xs font-medium text-primary">
              {currentUser?.isGuest ? 'G' : 'U'}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
