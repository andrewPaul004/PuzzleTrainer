/**
 * Next.js Middleware - Auth Route Protection
 * Story 2.8: Session Persistence & Auth State
 *
 * Handles authentication and route protection:
 * - Validates Supabase session from httpOnly cookies
 * - Checks session expiration timestamp
 * - Protects app routes (/dashboard, /train, etc.) - requires auth OR guest
 * - Redirects auth routes (/login, /signup) if already authenticated
 * - Allows guest users through via guestUserId in localStorage/cookies
 * - Preserves return URL for post-login redirect
 *
 * @see docs/sprint-artifacts/tech-spec-epic-2.md (lines 324-355)
 * @see docs/architecture.md (lines 149, 195)
 */

import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  // Create Supabase server client with cookie handlers
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          request.cookies.set({ name, value, ...options });
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          });
          response.cookies.set({ name, value, ...options });
        },
        remove(name: string, options: CookieOptions) {
          request.cookies.set({ name, value: '', ...options });
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          });
          response.cookies.set({ name, value: '', ...options });
        },
      },
    }
  );

  // Get session from Supabase
  const {
    data: { session },
  } = await supabase.auth.getSession();

  // Check if session is expired (even if exists)
  const isSessionExpired =
    session && session.expires_at && session.expires_at < Math.floor(Date.now() / 1000);

  // Treat expired session as no session
  const validSession = session && !isSessionExpired;

  // Check for guest user (allow guest access to protected routes)
  const guestUserId = request.cookies.get('guestUserId')?.value;
  const hasGuestAccess = !!guestUserId;

  // Define protected routes (require auth OR guest)
  const protectedRoutes = [
    '/dashboard',
    '/train',
    '/progress',
    '/assessment',
    '/achievements',
    '/settings',
  ];
  const isProtectedRoute = protectedRoutes.some((route) => pathname.startsWith(route));

  // Define auth routes (login, signup - redirect if already authenticated)
  const authRoutes = ['/login', '/signup'];
  const isAuthRoute = authRoutes.includes(pathname);

  // PROTECTED ROUTES: Require valid session OR guest access
  if (isProtectedRoute && !validSession && !hasGuestAccess) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('returnUrl', pathname);

    if (isSessionExpired) {
      loginUrl.searchParams.set('sessionExpired', 'true');
    }

    return NextResponse.redirect(loginUrl);
  }

  // AUTH ROUTES: Redirect to dashboard if already authenticated
  if (isAuthRoute && validSession) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return response;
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
