'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

/**
 * Desktop header component with navigation, XP bar placeholder, and avatar
 * Story: 1-3-core-layout-components
 * AC1: Desktop (1024px+) displays top header with logo, navigation links, XP bar placeholder, and user avatar placeholder
 * AC4: Active navigation state clearly indicated with primary color highlight (#8b5cf6)
 * AC8: Navigation items match specification: Dashboard, Train, Progress, Profile
 */

const navigationItems = [
  { name: 'Dashboard', href: '/dashboard' },
  { name: 'Train', href: '/train' },
  { name: 'Progress', href: '/progress' },
  { name: 'Profile', href: '/profile' },
];

export function Header() {
  const pathname = usePathname();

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

      {/* Right side: XP bar placeholder and avatar */}
      <div className="flex items-center gap-4">
        {/* XP bar placeholder */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>XP: 0 / 100</span>
        </div>

        {/* User avatar placeholder */}
        <div
          className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center"
          role="img"
          aria-label="User avatar"
        >
          <span className="text-xs font-medium text-primary">U</span>
        </div>
      </div>
    </header>
  );
}
