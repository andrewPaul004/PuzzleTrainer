/**
 * Database Seed Data Helpers
 * Story 1.4: Dexie Database Setup & Schema
 * Provides sample data generators for development and testing
 */

import { db } from './index';
import type { User, Session, SkillProgress, RoundResult } from './schema';
import { generateId } from '../utils/id';

/**
 * Seed Users
 * Creates sample user profiles for development
 * @param count - Number of users to create (default: 3)
 * @returns Array of created user IDs
 */
export async function seedUsers(count: number = 3): Promise<string[]> {
  const users: User[] = [];

  for (let i = 1; i <= count; i++) {
    const user: User = {
      id: generateId(),
      email: `demo.user${i}@puzzletrainer.dev`,
      displayName: `Demo User ${i}`,
      createdAt: new Date(),
      lastSyncedAt: new Date(),
    };
    users.push(user);
  }

  await db.users.bulkAdd(users);
  return users.map((u) => u.id);
}

/**
 * Seed Sessions
 * Creates sample training sessions for a user
 * @param userId - User ID to create sessions for
 * @param count - Number of sessions to create (default: 10)
 * @returns Array of created session IDs
 */
export async function seedSessions(userId: string, count: number = 10): Promise<string[]> {
  const modules = ['pattern-recognition', 'color-discrimination', 'mental-rotation', 'visual-search'];
  const skills = ['fragment-matching', 'find-the-piece', 'gradient-sorting', 'odd-color-out'];
  const difficulties: ('easy' | 'medium' | 'hard')[] = ['easy', 'medium', 'hard'];

  const sessions: Session[] = [];

  for (let i = 0; i < count; i++) {
    const moduleId = modules[Math.floor(Math.random() * modules.length)];
    const skillId = skills[Math.floor(Math.random() * skills.length)];
    const difficulty = difficulties[Math.floor(Math.random() * difficulties.length)];

    const startedAt = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000); // Random time in last 30 days
    const durationMs = 60000 + Math.random() * 120000; // 1-3 minutes
    const completedAt = new Date(startedAt.getTime() + durationMs);

    const score = Math.floor(50 + Math.random() * 50); // 50-100

    // Generate 10 rounds
    const rounds: RoundResult[] = [];
    for (let r = 1; r <= 10; r++) {
      rounds.push({
        roundNumber: r,
        correct: Math.random() > 0.3, // 70% success rate
        responseTimeMs: 2000 + Math.random() * 6000, // 2-8 seconds
        timestamp: new Date(startedAt.getTime() + (r * 6000)),
      });
    }

    const session: Session = {
      id: generateId(),
      userId,
      moduleId,
      skillId,
      difficulty,
      startedAt,
      completedAt,
      status: 'completed',
      durationMs,
      score,
      rounds,
      xpEarned: Math.floor(10 + (score / 100) * 40), // 10-50 XP
      synced: false,
    };

    sessions.push(session);
  }

  await db.sessions.bulkAdd(sessions);
  return sessions.map((s) => s.id);
}

/**
 * Seed Progress
 * Creates skill progress records for a user
 * @param userId - User ID to create progress for
 * @returns Array of created progress IDs
 */
export async function seedProgress(userId: string): Promise<string[]> {
  const skills = [
    'pattern-recognition',
    'color-discrimination',
    'mental-rotation',
    'visual-search',
    'spatial-memory',
    'speed-accuracy',
  ];

  const progressRecords: SkillProgress[] = [];

  for (const skillId of skills) {
    const progress: SkillProgress = {
      id: generateId(),
      userId,
      skillId,
      level: Math.floor(1 + Math.random() * 30), // Level 1-30
      sessionsCompleted: Math.floor(Math.random() * 20), // 0-19 sessions
      lastTrainedAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000), // Random time in last week
      recordedAt: new Date(),
      synced: false,
    };
    progressRecords.push(progress);
  }

  await db.progress.bulkAdd(progressRecords);
  return progressRecords.map((p) => p.id);
}

/**
 * Seed Database
 * Main function to seed the database with sample data
 * Useful for development and testing
 */
export async function seedDatabase(): Promise<void> {
  // Clear existing data
  await db.users.clear();
  await db.sessions.clear();
  await db.assessments.clear();
  await db.progress.clear();
  await db.achievements.clear();
  await db.syncQueue.clear();

  // Create users
  const userIds = await seedUsers(3);

  // Create sessions and progress for each user
  for (const userId of userIds) {
    await seedSessions(userId, 10);
    await seedProgress(userId);
  }

  console.log('Database seeded successfully!');
  console.log(`Created ${userIds.length} users with sessions and progress.`);
}

/**
 * Clear Database
 * Removes all data from all tables
 * Useful for testing and development
 */
export async function clearDatabase(): Promise<void> {
  await db.users.clear();
  await db.sessions.clear();
  await db.assessments.clear();
  await db.progress.clear();
  await db.achievements.clear();
  await db.syncQueue.clear();

  console.log('Database cleared successfully!');
}
