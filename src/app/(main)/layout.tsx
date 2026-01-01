import { Header } from '@/components/layout/header';
import { MobileNav } from '@/components/layout/mobile-nav';
import { PageTransition } from '@/components/layout/page-transition';
import { GuestBanner } from '@/components/auth/guest-banner';
import { UserProvider } from '@/components/providers/user-provider';

/**
 * Main app layout with responsive navigation
 * Story: 1-3-core-layout-components
 * AC3: Smooth transitions between pages using Framer Motion
 * AC5: Layout adapts responsively between breakpoints
 * AC6: Content area has max-width container (1200px) centered on large screens
 */

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <UserProvider>
      {/* Desktop header - shows at ≥1024px */}
      <Header />

      {/* Guest mode banner - shows when user.isGuest === true */}
      <GuestBanner />

      {/* Main content area */}
      <main className="min-h-screen pb-16 lg:pb-0">
        {/* Max-width container centered on large screens */}
        <div className="container mx-auto px-4 md:px-6 lg:px-8 py-6 lg:py-8 max-w-[1200px]">
          <PageTransition>{children}</PageTransition>
        </div>
      </main>

      {/* Mobile bottom navigation - shows at <1024px */}
      <MobileNav />
    </UserProvider>
  );
}
