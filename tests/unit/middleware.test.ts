/**
 * Unit Tests - Story 2.8: Middleware Auth Protection
 *
 * Tests middleware session validation, route protection, and redirect logic.
 *
 * @see docs/tests/atdd-checklist-2-8-session-persistence-auth-state.md
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock Next.js modules
vi.mock('next/server', () => ({
  NextResponse: {
    next: vi.fn((options?: any) => ({
      ...options,
      cookies: {
        set: vi.fn(),
        get: vi.fn(),
        delete: vi.fn(),
      },
    })),
    redirect: vi.fn((url: string) => ({
      url,
      status: 307,
      headers: new Headers({ Location: url }),
    })),
  },
}));

vi.mock('@supabase/ssr', () => ({
  createServerClient: vi.fn((url: string, key: string, options: any) => ({
    auth: {
      getSession: vi.fn(),
    },
  })),
}));

describe('Story 2.8: Middleware Auth Protection', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  /**
   * [P0] Unit Test: Middleware validates valid session
   *
   * Given: Valid session cookie exists
   * When: Middleware checks session
   * Then: User is allowed to continue (NextResponse.next())
   */
  it('[P0] should allow access with valid session', async () => {
    // This test will fail until middleware.ts is implemented
    // RED phase: Test defines expected behavior

    const mockRequest = {
      nextUrl: {
        pathname: '/dashboard',
        searchParams: new URLSearchParams(),
      },
      cookies: {
        get: vi.fn((name: string) => ({
          name,
          value: 'valid-session-token',
        })),
        set: vi.fn(),
      },
      headers: new Headers(),
      url: 'http://localhost:3000/dashboard',
    };

    // Mock valid session
    const { createServerClient } = await import('@supabase/ssr');
    const mockSupabase = {
      auth: {
        getSession: vi.fn().mockResolvedValue({
          data: {
            session: {
              user: { id: 'user-123', email: 'test@example.com' },
              expires_at: Math.floor(Date.now() / 1000) + 3600, // 1 hour from now
            },
          },
          error: null,
        }),
      },
    };

    (createServerClient as any).mockReturnValue(mockSupabase);

    // When: Middleware runs
    // Import middleware function (will fail until implemented)
    let middleware: any;
    try {
      middleware = await import('../../src/middleware');
    } catch (error) {
      // Expected in RED phase
      throw new Error('Middleware not implemented - missing src/middleware.ts');
    }

    const response = await middleware.middleware(mockRequest);

    // Then: Access is allowed (NextResponse.next() called)
    const { NextResponse } = await import('next/server');
    expect(NextResponse.next).toHaveBeenCalled();
  });

  /**
   * [P0] Unit Test: Middleware redirects unauthenticated users
   *
   * Given: No valid session
   * When: User accesses protected route
   * Then: Redirected to /login with returnUrl
   */
  it('[P0] should redirect to login when no session for protected route', async () => {
    // RED phase: Test defines expected behavior

    const mockRequest = {
      nextUrl: {
        pathname: '/dashboard',
        searchParams: new URLSearchParams(),
      },
      cookies: {
        get: vi.fn(() => undefined), // No session cookie
        set: vi.fn(),
      },
      headers: new Headers(),
      url: 'http://localhost:3000/dashboard',
    };

    // Mock no session
    const { createServerClient } = await import('@supabase/ssr');
    const mockSupabase = {
      auth: {
        getSession: vi.fn().mockResolvedValue({
          data: { session: null },
          error: null,
        }),
      },
    };

    (createServerClient as any).mockReturnValue(mockSupabase);

    // When: Middleware runs
    let middleware: any;
    try {
      middleware = await import('../../src/middleware');
    } catch (error) {
      throw new Error('Middleware not implemented - missing src/middleware.ts');
    }

    const response = await middleware.middleware(mockRequest);

    // Then: Redirected to login
    const { NextResponse } = await import('next/server');
    expect(NextResponse.redirect).toHaveBeenCalled();

    // Verify redirect URL includes returnUrl
    const redirectCalls = (NextResponse.redirect as any).mock.calls;
    const redirectUrl = redirectCalls[0]?.[0];
    expect(redirectUrl).toContain('/login');
    expect(redirectUrl).toContain('returnUrl=%2Fdashboard');
  });

  /**
   * [P1] Unit Test: Session expiration check logic
   *
   * Given: Session expires in 30 minutes
   * When: Middleware checks expiration
   * Then: Session refresh is triggered
   */
  it('[P1] should trigger session refresh when expires in < 60 min', async () => {
    // RED phase: Test defines expected behavior

    const mockRequest = {
      nextUrl: {
        pathname: '/dashboard',
        searchParams: new URLSearchParams(),
      },
      cookies: {
        get: vi.fn((name: string) => ({
          name,
          value: 'session-token',
        })),
        set: vi.fn(),
      },
      headers: new Headers(),
      url: 'http://localhost:3000/dashboard',
    };

    // Mock session expiring in 30 minutes
    const expiresAt = Math.floor(Date.now() / 1000) + 30 * 60; // 30 min from now

    const { createServerClient } = await import('@supabase/ssr');
    const mockRefreshSession = vi.fn().mockResolvedValue({
      data: {
        session: {
          user: { id: 'user-123', email: 'test@example.com' },
          expires_at: Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60, // 7 days
        },
      },
      error: null,
    });

    const mockSupabase = {
      auth: {
        getSession: vi.fn().mockResolvedValue({
          data: {
            session: {
              user: { id: 'user-123', email: 'test@example.com' },
              expires_at: expiresAt,
            },
          },
          error: null,
        }),
        refreshSession: mockRefreshSession,
      },
    };

    (createServerClient as any).mockReturnValue(mockSupabase);

    // When: Middleware runs
    let middleware: any;
    try {
      middleware = await import('../../src/middleware');
    } catch (error) {
      throw new Error('Middleware not implemented - missing src/middleware.ts');
    }

    await middleware.middleware(mockRequest);

    // Then: Session refresh should be triggered
    expect(mockRefreshSession).toHaveBeenCalled();
  });

  /**
   * [P0] Unit Test: Expired session redirects to login
   *
   * Given: Session is expired
   * When: Middleware checks session
   * Then: Redirected to login with expiration message
   */
  it('[P0] should redirect expired session to login', async () => {
    // RED phase: Test defines expected behavior

    const mockRequest = {
      nextUrl: {
        pathname: '/dashboard',
        searchParams: new URLSearchParams(),
      },
      cookies: {
        get: vi.fn((name: string) => ({
          name,
          value: 'expired-session-token',
        })),
        set: vi.fn(),
      },
      headers: new Headers(),
      url: 'http://localhost:3000/dashboard',
    };

    // Mock expired session
    const { createServerClient } = await import('@supabase/ssr');
    const mockSupabase = {
      auth: {
        getSession: vi.fn().mockResolvedValue({
          data: {
            session: {
              user: { id: 'user-123', email: 'test@example.com' },
              expires_at: Math.floor(Date.now() / 1000) - 3600, // Expired 1 hour ago
            },
          },
          error: null,
        }),
      },
    };

    (createServerClient as any).mockReturnValue(mockSupabase);

    // When: Middleware runs
    let middleware: any;
    try {
      middleware = await import('../../src/middleware');
    } catch (error) {
      throw new Error('Middleware not implemented - missing src/middleware.ts');
    }

    const response = await middleware.middleware(mockRequest);

    // Then: Redirected to login
    const { NextResponse } = await import('next/server');
    expect(NextResponse.redirect).toHaveBeenCalled();

    const redirectCalls = (NextResponse.redirect as any).mock.calls;
    const redirectUrl = redirectCalls[0]?.[0];
    expect(redirectUrl).toContain('/login');
  });

  /**
   * [P1] Unit Test: Guest user allowed access
   *
   * Given: No session but guestUserId exists
   * When: Middleware checks auth
   * Then: Access is allowed (guest mode)
   */
  it('[P1] should allow guest user access to protected routes', async () => {
    // RED phase: Test defines expected behavior

    const mockRequest = {
      nextUrl: {
        pathname: '/dashboard',
        searchParams: new URLSearchParams(),
      },
      cookies: {
        get: vi.fn((name: string) => {
          if (name === 'guestUserId') {
            return { name, value: 'guest-12345' };
          }
          return undefined;
        }),
        set: vi.fn(),
      },
      headers: new Headers(),
      url: 'http://localhost:3000/dashboard',
    };

    // Mock no session
    const { createServerClient } = await import('@supabase/ssr');
    const mockSupabase = {
      auth: {
        getSession: vi.fn().mockResolvedValue({
          data: { session: null },
          error: null,
        }),
      },
    };

    (createServerClient as any).mockReturnValue(mockSupabase);

    // When: Middleware runs
    let middleware: any;
    try {
      middleware = await import('../../src/middleware');
    } catch (error) {
      throw new Error('Middleware not implemented - missing src/middleware.ts');
    }

    const response = await middleware.middleware(mockRequest);

    // Then: Access is allowed (NextResponse.next() called)
    const { NextResponse } = await import('next/server');
    expect(NextResponse.next).toHaveBeenCalled();
  });

  /**
   * [P1] Unit Test: Auth routes redirect authenticated users
   *
   * Given: Valid session exists
   * When: User accesses /login or /signup
   * Then: Redirected to /dashboard
   */
  it('[P1] should redirect authenticated users away from auth routes', async () => {
    // RED phase: Test defines expected behavior

    const mockRequest = {
      nextUrl: {
        pathname: '/login',
        searchParams: new URLSearchParams(),
      },
      cookies: {
        get: vi.fn((name: string) => ({
          name,
          value: 'valid-session-token',
        })),
        set: vi.fn(),
      },
      headers: new Headers(),
      url: 'http://localhost:3000/login',
    };

    // Mock valid session
    const { createServerClient } = await import('@supabase/ssr');
    const mockSupabase = {
      auth: {
        getSession: vi.fn().mockResolvedValue({
          data: {
            session: {
              user: { id: 'user-123', email: 'test@example.com' },
              expires_at: Math.floor(Date.now() / 1000) + 3600,
            },
          },
          error: null,
        }),
      },
    };

    (createServerClient as any).mockReturnValue(mockSupabase);

    // When: Middleware runs
    let middleware: any;
    try {
      middleware = await import('../../src/middleware');
    } catch (error) {
      throw new Error('Middleware not implemented - missing src/middleware.ts');
    }

    const response = await middleware.middleware(mockRequest);

    // Then: Redirected to dashboard
    const { NextResponse } = await import('next/server');
    expect(NextResponse.redirect).toHaveBeenCalled();

    const redirectCalls = (NextResponse.redirect as any).mock.calls;
    const redirectUrl = redirectCalls[0]?.[0];
    expect(redirectUrl).toContain('/dashboard');
  });

  /**
   * [P0] Unit Test: Middleware matcher config validation
   *
   * Given: Middleware config exists
   * When: Config is loaded
   * Then: Matcher includes all protected and auth routes
   */
  it('[P0] should have correct matcher config', async () => {
    // RED phase: Test defines expected behavior

    // When: Middleware config is loaded
    let middleware: any;
    try {
      middleware = await import('../../src/middleware');
    } catch (error) {
      throw new Error('Middleware not implemented - missing src/middleware.ts');
    }

    // Then: Matcher should include protected routes
    expect(middleware.config).toBeDefined();
    expect(middleware.config.matcher).toContain('/(main)/:path*');

    // Or individual routes
    const expectedRoutes = ['/dashboard', '/train', '/progress', '/settings', '/login', '/signup'];

    for (const route of expectedRoutes) {
      const hasRoute = middleware.config.matcher.some((pattern: string) =>
        pattern.includes(route) || pattern.includes('/(main)')
      );
      expect(hasRoute).toBe(true);
    }
  });
});

describe('Story 2.8: Session Persistence Unit Tests', () => {
  /**
   * [P1] Unit Test: signOut() clears localStorage.lastUserId
   *
   * Given: User is logged in with lastUserId in localStorage
   * When: signOut() is called
   * Then: lastUserId is removed from localStorage
   */
  it('[P1] signOut() should clear lastUserId from localStorage', async () => {
    // This test validates the signOut() helper update
    // RED phase: Test defines expected behavior

    // Mock localStorage
    const mockLocalStorage: Record<string, string> = {
      lastUserId: 'user-123',
      guestUserId: 'guest-456',
    };

    global.localStorage = {
      getItem: vi.fn((key: string) => mockLocalStorage[key] || null),
      setItem: vi.fn((key: string, value: string) => {
        mockLocalStorage[key] = value;
      }),
      removeItem: vi.fn((key: string) => {
        delete mockLocalStorage[key];
      }),
      clear: vi.fn(() => {
        Object.keys(mockLocalStorage).forEach((key) => delete mockLocalStorage[key]);
      }),
      key: vi.fn(),
      length: 0,
    };

    // When: signOut() is called
    let signOut: any;
    try {
      const authHelpers = await import('../../src/lib/auth/helpers');
      signOut = authHelpers.signOut;
    } catch (error) {
      throw new Error('signOut() helper not found or not updated - Story 2.8 incomplete');
    }

    // Mock Supabase client
    vi.mock('../../src/lib/supabase/client', () => ({
      getSupabaseBrowserClient: () => ({
        auth: {
          signOut: vi.fn().mockResolvedValue({ error: null }),
        },
      }),
    }));

    await signOut();

    // Then: lastUserId is removed
    expect(global.localStorage.removeItem).toHaveBeenCalledWith('lastUserId');

    // And: guestUserId is NOT removed
    expect(global.localStorage.removeItem).not.toHaveBeenCalledWith('guestUserId');
  });
});
