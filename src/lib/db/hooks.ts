/**
 * Dexie React Hooks
 * Story 1.4: Dexie Database Setup & Schema
 * Custom hooks wrapping useLiveQuery for reactive database queries
 */

import { useLiveQuery } from 'dexie-react-hooks';
import { db } from './index';
import type { User, Session, SkillProgress } from './schema';

/**
 * Re-export useLiveQuery for direct use
 * Allows consumers to write custom reactive queries
 */
export { useLiveQuery } from 'dexie-react-hooks';

/**
 * useUser
 * Reactive hook to get a user by ID
 * @param userId - User ID to fetch
 * @returns User or undefined if not found
 */
export function useUser(userId: string): User | undefined {
  return useLiveQuery(async () => {
    return await db.users.get(userId);
  }, [userId]);
}

/**
 * useSessions
 * Reactive hook to get all sessions for a user
 * @param userId - User ID to filter sessions
 * @returns Array of sessions for the user
 */
export function useSessions(userId: string): Session[] | undefined {
  return useLiveQuery(async () => {
    return await db.sessions.where('userId').equals(userId).toArray();
  }, [userId]);
}

/**
 * useProgress
 * Reactive hook to get all skill progress records for a user
 * @param userId - User ID to filter progress
 * @returns Array of skill progress records for the user
 */
export function useProgress(userId: string): SkillProgress[] | undefined {
  return useLiveQuery(async () => {
    return await db.progress.where('userId').equals(userId).toArray();
  }, [userId]);
}
