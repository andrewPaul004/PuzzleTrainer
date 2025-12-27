/**
 * Supabase Browser Client
 * Story 2.1: Supabase Project Setup & Configuration
 *
 * Client-side Supabase client for use in Client Components
 * Uses createBrowserClient from @supabase/ssr for Next.js App Router compatibility
 */

'use client';

import { createBrowserClient } from '@supabase/ssr';
import type { Database } from './types';

/**
 * getSupabaseBrowserClient
 * Creates a Supabase client for browser-side use in Client Components
 *
 * @returns Supabase client instance with type-safe database schema
 *
 * @example
 * ```tsx
 * 'use client';
 * import { getSupabaseBrowserClient } from '@/lib/supabase/client';
 *
 * export function MyComponent() {
 *   const supabase = getSupabaseBrowserClient();
 *   // Use supabase client...
 * }
 * ```
 */
export function getSupabaseBrowserClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      'Missing Supabase environment variables. ' +
        'Ensure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set in .env.local'
    );
  }

  return createBrowserClient<Database>(supabaseUrl, supabaseAnonKey);
}
