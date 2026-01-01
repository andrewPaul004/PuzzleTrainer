/**
 * Middleware Unit Tests
 * Story 2.8: Session Persistence & Auth State
 *
 * Tests session validation, route protection, and session expiration handling
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest, NextResponse } from 'next/server';
import { middleware } from '@/middleware';

// Mock Supabase SSR
vi.mock('@supabase/ssr', () => ({
  createServerClient: vi.fn(),
}));

describe('Middleware - Session Validation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Protected Routes', () => {
    it('should allow access to /dashboard with valid session', async () => {
      const mockGetSession = vi.fn().mockResolvedValue({
        data: {
          session: {
            user: { id: 'user-123', email: 'test@example.com' },
            expires_at: Math.floor(Date.now() / 1000) + 3600, // 1 hour from now
          },
        },
      });

      const { createServerClient } = await import('@supabase/ssr');
      vi.mocked(createServerClient).mockReturnValue({
        auth: { getSession: mockGetSession },
      } as any);

      const request = new NextRequest('http://localhost:3000/dashboard');
      const response = await middleware(request);

      expect(response.status).not.toBe(307); // Not redirected
    });

    it('should redirect to /login when accessing /dashboard without session', async () => {
      const mockGetSession = vi.fn().mockResolvedValue({
        data: { session: null },
      });

      const { createServerClient } = await import('@supabase/ssr');
      vi.mocked(createServerClient).mockReturnValue({
        auth: { getSession: mockGetSession },
      } as any);

      const request = new NextRequest('http://localhost:3000/dashboard');
      const response = await middleware(request);

      expect(response.status).toBe(307); // Redirect
      expect(response.headers.get('location')).toContain('/login');
    });

    it('should preserve return URL when redirecting unauthenticated user', async () => {
      const mockGetSession = vi.fn().mockResolvedValue({
        data: { session: null },
      });

      const { createServerClient } = await import('@supabase/ssr');
      vi.mocked(createServerClient).mockReturnValue({
        auth: { getSession: mockGetSession },
      } as any);

      const request = new NextRequest('http://localhost:3000/train/pattern-recognition');
      const response = await middleware(request);

      expect(response.status).toBe(307);
      const location = response.headers.get('location');
      expect(location).toContain('/login');
      expect(location).toContain('returnUrl=%2Ftrain%2Fpattern-recognition');
    });

    it('should allow guest users to access protected routes via guestUserId', async () => {
      const mockGetSession = vi.fn().mockResolvedValue({
        data: { session: null },
      });

      const { createServerClient } = await import('@supabase/ssr');
      vi.mocked(createServerClient).mockReturnValue({
        auth: { getSession: mockGetSession },
      } as any);

      const request = new NextRequest('http://localhost:3000/dashboard');
      // Simulate guestUserId in cookies
      request.cookies.set('guestUserId', 'guest-12345');

      const response = await middleware(request);

      expect(response.status).not.toBe(307); // Guest allowed through
    });
  });

  describe('Auth Routes', () => {
    it('should allow access to /login when not authenticated', async () => {
      const mockGetSession = vi.fn().mockResolvedValue({
        data: { session: null },
      });

      const { createServerClient } = await import('@supabase/ssr');
      vi.mocked(createServerClient).mockReturnValue({
        auth: { getSession: mockGetSession },
      } as any);

      const request = new NextRequest('http://localhost:3000/login');
      const response = await middleware(request);

      expect(response.status).not.toBe(307);
    });

    it('should redirect to /dashboard when authenticated user visits /login', async () => {
      const mockGetSession = vi.fn().mockResolvedValue({
        data: {
          session: {
            user: { id: 'user-123' },
            expires_at: Math.floor(Date.now() / 1000) + 3600,
          },
        },
      });

      const { createServerClient } = await import('@supabase/ssr');
      vi.mocked(createServerClient).mockReturnValue({
        auth: { getSession: mockGetSession },
      } as any);

      const request = new NextRequest('http://localhost:3000/login');
      const response = await middleware(request);

      expect(response.status).toBe(307);
      expect(response.headers.get('location')).toContain('/dashboard');
    });

    it('should redirect to /dashboard when authenticated user visits /signup', async () => {
      const mockGetSession = vi.fn().mockResolvedValue({
        data: {
          session: {
            user: { id: 'user-123' },
            expires_at: Math.floor(Date.now() / 1000) + 3600,
          },
        },
      });

      const { createServerClient } = await import('@supabase/ssr');
      vi.mocked(createServerClient).mockReturnValue({
        auth: { getSession: mockGetSession },
      } as any);

      const request = new NextRequest('http://localhost:3000/signup');
      const response = await middleware(request);

      expect(response.status).toBe(307);
      expect(response.headers.get('location')).toContain('/dashboard');
    });
  });

  describe('Session Expiration', () => {
    it('should redirect to /login when session is expired', async () => {
      const mockGetSession = vi.fn().mockResolvedValue({
        data: {
          session: {
            user: { id: 'user-123' },
            expires_at: Math.floor(Date.now() / 1000) - 3600, // Expired 1 hour ago
          },
        },
      });

      const { createServerClient } = await import('@supabase/ssr');
      vi.mocked(createServerClient).mockReturnValue({
        auth: { getSession: mockGetSession },
      } as any);

      const request = new NextRequest('http://localhost:3000/dashboard');
      const response = await middleware(request);

      expect(response.status).toBe(307);
      expect(response.headers.get('location')).toContain('/login');
    });

    it('should preserve return URL when session expired', async () => {
      const mockGetSession = vi.fn().mockResolvedValue({
        data: {
          session: {
            user: { id: 'user-123' },
            expires_at: Math.floor(Date.now() / 1000) - 100, // Expired
          },
        },
      });

      const { createServerClient } = await import('@supabase/ssr');
      vi.mocked(createServerClient).mockReturnValue({
        auth: { getSession: mockGetSession },
      } as any);

      const request = new NextRequest('http://localhost:3000/progress');
      const response = await middleware(request);

      expect(response.status).toBe(307);
      const location = response.headers.get('location');
      expect(location).toContain('/login');
      expect(location).toContain('returnUrl=%2Fprogress');
      expect(location).toContain('sessionExpired=true');
    });
  });

  describe('Public Routes', () => {
    it('should allow access to landing page without session', async () => {
      const mockGetSession = vi.fn().mockResolvedValue({
        data: { session: null },
      });

      const { createServerClient } = await import('@supabase/ssr');
      vi.mocked(createServerClient).mockReturnValue({
        auth: { getSession: mockGetSession },
      } as any);

      const request = new NextRequest('http://localhost:3000/');
      const response = await middleware(request);

      expect(response.status).not.toBe(307);
    });

    it('should allow access to API routes without session', async () => {
      const request = new NextRequest('http://localhost:3000/api/sync');
      const response = await middleware(request);

      // Middleware matcher should exclude /api routes
      expect(response.status).not.toBe(307);
    });
  });
});
