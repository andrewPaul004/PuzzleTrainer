'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Dumbbell, TrendingUp, User, ClipboardCheck, Trophy } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUserStore } from '@/lib/stores/user-store';

/**
 * Mobile bottom navigation component with 4 tab items
 * Story: 1-3-core-layout-components
 * AC2: Mobile (<1024px) displays bottom tab navigation with 4 items (Dashboard, Train, Progress, Profile)
 * AC4: Active navigation state clearly indicated with primary color highlight (#8b5cf6)
 * AC7: Touch targets minimum 44x44px on mobile for accessibility
 * AC8: Navigation items match specification: Dashboard, Train, Progress, Profile
 *
 * Story 7.5: Added Achievements link (AC-7.5.1)
 */

const navigationItems = [
  { name: 'Dashboard', href: '/dashboard', icon: Home },
  { name: 'Train', href: '/train', icon: Dumbbell },
  { name: 'Assessment', href: '/assessment', icon: ClipboardCheck },
  { name: 'Progress', href: '/progress', icon: TrendingUp },
  { name: 'Achievements', href: '/achievements', icon: Trophy },
  { name: 'Profile', href: '/profile', icon: User },
];

export function MobileNav() {
  const pathname = usePathname();
  const currentUser = useUserStore((state) => state.currentUser);

  return (
    <nav
      role="navigation"
      aria-label="Mobile navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border"
    >
      <div className="flex items-center justify-around h-16">
        {navigationItems.map((item) => {
          const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              data-testid={item.name.toLowerCase() === 'train' ? 'train-link' : undefined}
              className={cn(
                'flex flex-col items-center justify-center gap-1 min-h-[44px] min-w-[44px] px-3 py-2 transition-colors',
                isActive ? 'text-primary' : 'text-muted-foreground hover:text-primary'
              )}
              aria-label={item.name}
            >
              <Icon className="h-5 w-5" />
              <span className="text-xs font-medium">
                {item.name}
                {item.name === 'Profile' && currentUser?.isGuest && (
                  <span className="ml-1 text-amber-600 dark:text-amber-400" data-testid="guest-indicator-mobile">
                    (Guest)
                  </span>
                )}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
