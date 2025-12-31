/**
 * Next.js Middleware - Auth Route Protection
 * Story: 2-6-guest-to-account-conversion (created to fix E2E test failures)
 *
 * Handles authentication and route protection:
 * - Auth routes (/login, /signup) accessible to all
 * - Main app routes (/dashboard, etc.) accessible to both authenticated AND guest users
 * - No redirects for guest users - they have full app access
 *
 * IMPORTANT: Guest users are AUTHENTICATED in the app context (they have a user object with isGuest: true)
 * They should NOT be redirected away from protected routes.
 *
 * @see docs/sprint-artifacts/tech-spec-epic-2.md (lines 326-355)
 * @see docs/architecture.md (lines 149, 195)
 */

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow all requests through for now
  // Guest users should be able to access all routes
  // Auth state is managed client-side via userStore (Zustand)
  //
  // Future enhancement (Story 2.8 - Session Persistence):
  // - Check Supabase session cookie for authenticated users
  // - Redirect to /login if session expired
  // - But always allow guest users through
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - api routes
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico
     * - public files (*.svg, *.png, *.jpg, etc.)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
