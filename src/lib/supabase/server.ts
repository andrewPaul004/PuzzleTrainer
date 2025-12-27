/**
 * Supabase Server Client
 * Story 2.1: Supabase Project Setup & Configuration
 *
 * Server-side Supabase client for Server Components, Route Handlers, and middleware
 * Uses createServerClient from @supabase/ssr with cookie management for session persistence
 */

import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import type { Database } from './types';

/**
 * getSupabaseServerClient
 * Creates a Supabase client for server-side use in Server Components and Route Handlers
 *
 * Handles cookie-based session management for authentication persistence
 * Uses Next.js 15 cookies() API for reading/writing httpOnly cookies
 *
 * @returns Supabase client instance with type-safe database schema
 *
 * @example
 * ```tsx
 * import { getSupabaseServerClient } from '@/lib/supabase/server';
 *
 * export default async function ServerPage() {
 *   const supabase = await getSupabaseServerClient();
 *   const { data: { user } } = await supabase.auth.getUser();
 *   // Use supabase client...
 * }
 * ```
 */
export async function getSupabaseServerClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      'Missing Supabase environment variables. ' +
        'Ensure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set in .env.local'
    );
  }

  const cookieStore = await cookies();

  return createServerClient<Database>(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch (error) {
          // Cookie setting can fail in Server Components during rendering
          // This is expected - cookies can only be set in Server Actions or Route Handlers
          // Silently catch to prevent crashes during SSR
        }
      },
    },
  });
}

/**
 * getSupabaseServiceClient
 * Creates a Supabase client with Service Role Key for admin operations
 *
 * ⚠️ WARNING: This bypasses Row Level Security (RLS)
 * Only use in trusted server-side contexts (Route Handlers, Server Actions)
 * NEVER expose this client to the browser or untrusted code
 *
 * @returns Supabase client with elevated privileges
 *
 * @example
 * ```tsx
 * import { getSupabaseServiceClient } from '@/lib/supabase/server';
 *
 * export async function POST(request: Request) {
 *   const supabase = getSupabaseServiceClient();
 *   // Perform admin operations...
 * }
 * ```
 */
export function getSupabaseServiceClient(): ReturnType<typeof createServerClient<Database>> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseServiceRoleKey) {
    throw new Error(
      'Missing Supabase environment variables. ' +
        'Ensure NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set in .env.local'
    );
  }

  return createServerClient<Database>(supabaseUrl, supabaseServiceRoleKey, {
    cookies: {
      getAll() {
        return [];
      },
      setAll() {
        // Service role client doesn't need cookie management
      },
    },
  });
}
