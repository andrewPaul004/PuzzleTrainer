/**
 * Unit Tests: Skill Progress Utility Functions
 * Tests skill level calculation, progress calculation, and trend analysis
 *
 * ATDD Phase: RED (Write Failing Tests First)
 * These tests define the expected behavior before implementation
 */

import { describe, it, expect, beforeEach } from 'vitest';
import {
  calculateSkillLevel,
  calculateProgressToNextLevel,
  calculateTrend,
  getSkillProgressWithTrend,
  getAllSkillProgress,
} from '@/lib/utils/skill-progress';

// Mock Session type for testing
interface MockSession {
  id: string;
  userId: string;
  skillId: string;
  moduleId: string;
  score: number;
  completedAt: Date;
  durationMs: number;
}

describe('calculateSkillLevel', () => {
  it('[P1] should calculate level 7 for 10 sessions averaging 75%', () => {
    const sessions: MockSession[] = Array.from({ length: 10 }, (_, i) => ({
      id: `session-${i}`,
      userId: 'user-1',
      skillId: 'pattern-recognition',
      moduleId: 'pattern-recognition',
      score: 75,
      completedAt: new Date(),
      durationMs: 60000,
    }));

    const level = calculateSkillLevel(sessions);
    // 10 sessions × 75 points = 750 total points
    // 750 / 100 = 7.5 → floor = 7
    expect(level).toBe(7);
  });

  it('[P1] should calculate level 10 for 20 sessions averaging 50%', () => {
    const sessions: MockSession[] = Array.from({ length: 20 }, (_, i) => ({
      id: `session-${i}`,
      userId: 'user-1',
      skillId: 'color-discrimination',
      moduleId: 'color-discrimination',
      score: 50,
      completedAt: new Date(),
      durationMs: 60000,
    }));

    const level = calculateSkillLevel(sessions);
    // 20 sessions × 50 points = 1000 total points
    // 1000 / 100 = 10
    expect(level).toBe(10);
  });

  it('[P1] should cap level at 100 maximum', () => {
    const sessions: MockSession[] = Array.from({ length: 150 }, (_, i) => ({
      id: `session-${i}`,
      userId: 'user-1',
      skillId: 'mental-rotation',
      moduleId: 'mental-rotation',
      score: 100,
      completedAt: new Date(),
      durationMs: 60000,
    }));

    const level = calculateSkillLevel(sessions);
    // 150 sessions × 100 points = 15000 total points
    // 15000 / 100 = 150 → cap at 100
    expect(level).toBe(100);
  });

  it('[P2] should return level 0 for no sessions', () => {
    const sessions: MockSession[] = [];
    const level = calculateSkillLevel(sessions);
    expect(level).toBe(0);
  });

  it('[P2] should handle single session with low score', () => {
    const sessions: MockSession[] = [{
      id: 'session-1',
      userId: 'user-1',
      skillId: 'visual-search',
      moduleId: 'visual-search',
      score: 25,
      completedAt: new Date(),
      durationMs: 60000,
    }];

    const level = calculateSkillLevel(sessions);
    // 1 session × 25 points = 25 total points
    // 25 / 100 = 0.25 → floor = 0
    expect(level).toBe(0);
  });

  it('[P2] should handle mixed scores correctly', () => {
    const sessions: MockSession[] = [
      { id: 's1', userId: 'user-1', skillId: 'pattern-recognition', moduleId: 'pattern-recognition', score: 80, completedAt: new Date(), durationMs: 60000 },
      { id: 's2', userId: 'user-1', skillId: 'pattern-recognition', moduleId: 'pattern-recognition', score: 90, completedAt: new Date(), durationMs: 60000 },
      { id: 's3', userId: 'user-1', skillId: 'pattern-recognition', moduleId: 'pattern-recognition', score: 70, completedAt: new Date(), durationMs: 60000 },
      { id: 's4', userId: 'user-1', skillId: 'pattern-recognition', moduleId: 'pattern-recognition', score: 60, completedAt: new Date(), durationMs: 60000 },
    ];

    const level = calculateSkillLevel(sessions);
    // Sum: 80 + 90 + 70 + 60 = 300 total points
    // 300 / 100 = 3
    expect(level).toBe(3);
  });
});

describe('calculateProgressToNextLevel', () => {
  it('[P1] should return 50% progress for 750 points (level 7, need 800 for level 8)', () => {
    const sessions: MockSession[] = Array.from({ length: 10 }, (_, i) => ({
      id: `session-${i}`,
      userId: 'user-1',
      skillId: 'pattern-recognition',
      moduleId: 'pattern-recognition',
      score: 75,
      completedAt: new Date(),
      durationMs: 60000,
    }));

    const currentLevel = 7;
    const progress = calculateProgressToNextLevel(sessions, currentLevel);
    // 750 total points % 100 = 50 points toward next level
    // 50 / 100 = 50%
    expect(progress).toBe(50);
  });

  it('[P1] should return 99% progress for 1099 points (level 10, need 1100 for level 11)', () => {
    const sessions: MockSession[] = [
      ...Array.from({ length: 10 }, (_, i) => ({
        id: `session-${i}`,
        userId: 'user-1',
        skillId: 'color-discrimination',
        moduleId: 'color-discrimination',
        score: 100,
        completedAt: new Date(),
        durationMs: 60000,
      })),
      {
        id: 'session-final',
        userId: 'user-1',
        skillId: 'color-discrimination',
        moduleId: 'color-discrimination',
        score: 99,
        completedAt: new Date(),
        durationMs: 60000,
      },
    ];

    const currentLevel = 10;
    const progress = calculateProgressToNextLevel(sessions, currentLevel);
    // 1099 total points % 100 = 99 points toward next level
    expect(progress).toBe(99);
  });

  it('[P2] should return 0% progress for level 100 (max level)', () => {
    const sessions: MockSession[] = Array.from({ length: 100 }, (_, i) => ({
      id: `session-${i}`,
      userId: 'user-1',
      skillId: 'mental-rotation',
      moduleId: 'mental-rotation',
      score: 100,
      completedAt: new Date(),
      durationMs: 60000,
    }));

    const currentLevel = 100;
    const progress = calculateProgressToNextLevel(sessions, currentLevel);
    // At max level, no progress to next level
    expect(progress).toBe(0);
  });

  it('[P2] should return 0% progress for exactly 1000 points (level 10)', () => {
    const sessions: MockSession[] = Array.from({ length: 10 }, (_, i) => ({
      id: `session-${i}`,
      userId: 'user-1',
      skillId: 'visual-search',
      moduleId: 'visual-search',
      score: 100,
      completedAt: new Date(),
      durationMs: 60000,
    }));

    const currentLevel = 10;
    const progress = calculateProgressToNextLevel(sessions, currentLevel);
    // 1000 total points % 100 = 0 (exact level boundary)
    expect(progress).toBe(0);
  });
});

describe('calculateTrend', () => {
  it('[P1] should return "improving" when last 5 avg > previous 5 avg by ≥5%', () => {
    const sessions: MockSession[] = [
      // Last 5 sessions (most recent): [80, 85, 90, 88, 92] → avg 87
      { id: 's10', userId: 'user-1', skillId: 'pattern-recognition', moduleId: 'pattern-recognition', score: 92, completedAt: new Date('2024-01-10'), durationMs: 60000 },
      { id: 's9', userId: 'user-1', skillId: 'pattern-recognition', moduleId: 'pattern-recognition', score: 88, completedAt: new Date('2024-01-09'), durationMs: 60000 },
      { id: 's8', userId: 'user-1', skillId: 'pattern-recognition', moduleId: 'pattern-recognition', score: 90, completedAt: new Date('2024-01-08'), durationMs: 60000 },
      { id: 's7', userId: 'user-1', skillId: 'pattern-recognition', moduleId: 'pattern-recognition', score: 85, completedAt: new Date('2024-01-07'), durationMs: 60000 },
      { id: 's6', userId: 'user-1', skillId: 'pattern-recognition', moduleId: 'pattern-recognition', score: 80, completedAt: new Date('2024-01-06'), durationMs: 60000 },
      // Previous 5 sessions: [70, 75, 72, 78, 80] → avg 75
      { id: 's5', userId: 'user-1', skillId: 'pattern-recognition', moduleId: 'pattern-recognition', score: 80, completedAt: new Date('2024-01-05'), durationMs: 60000 },
      { id: 's4', userId: 'user-1', skillId: 'pattern-recognition', moduleId: 'pattern-recognition', score: 78, completedAt: new Date('2024-01-04'), durationMs: 60000 },
      { id: 's3', userId: 'user-1', skillId: 'pattern-recognition', moduleId: 'pattern-recognition', score: 72, completedAt: new Date('2024-01-03'), durationMs: 60000 },
      { id: 's2', userId: 'user-1', skillId: 'pattern-recognition', moduleId: 'pattern-recognition', score: 75, completedAt: new Date('2024-01-02'), durationMs: 60000 },
      { id: 's1', userId: 'user-1', skillId: 'pattern-recognition', moduleId: 'pattern-recognition', score: 70, completedAt: new Date('2024-01-01'), durationMs: 60000 },
    ];

    const trend = calculateTrend(sessions);
    // Last 5 avg: 87, Previous 5 avg: 75
    // Difference: 87 - 75 = 12 → 16% gain → 'improving'
    expect(trend).toBe('improving');
  });

  it('[P1] should return "stable" when last 5 avg changed by <5%', () => {
    const sessions: MockSession[] = [
      // Last 5 sessions: [75, 76, 74, 77, 73] → avg 75
      { id: 's10', userId: 'user-1', skillId: 'color-discrimination', moduleId: 'color-discrimination', score: 73, completedAt: new Date('2024-01-10'), durationMs: 60000 },
      { id: 's9', userId: 'user-1', skillId: 'color-discrimination', moduleId: 'color-discrimination', score: 77, completedAt: new Date('2024-01-09'), durationMs: 60000 },
      { id: 's8', userId: 'user-1', skillId: 'color-discrimination', moduleId: 'color-discrimination', score: 74, completedAt: new Date('2024-01-08'), durationMs: 60000 },
      { id: 's7', userId: 'user-1', skillId: 'color-discrimination', moduleId: 'color-discrimination', score: 76, completedAt: new Date('2024-01-07'), durationMs: 60000 },
      { id: 's6', userId: 'user-1', skillId: 'color-discrimination', moduleId: 'color-discrimination', score: 75, completedAt: new Date('2024-01-06'), durationMs: 60000 },
      // Previous 5 sessions: [72, 73, 71, 74, 70] → avg 72
      { id: 's5', userId: 'user-1', skillId: 'color-discrimination', moduleId: 'color-discrimination', score: 70, completedAt: new Date('2024-01-05'), durationMs: 60000 },
      { id: 's4', userId: 'user-1', skillId: 'color-discrimination', moduleId: 'color-discrimination', score: 74, completedAt: new Date('2024-01-04'), durationMs: 60000 },
      { id: 's3', userId: 'user-1', skillId: 'color-discrimination', moduleId: 'color-discrimination', score: 71, completedAt: new Date('2024-01-03'), durationMs: 60000 },
      { id: 's2', userId: 'user-1', skillId: 'color-discrimination', moduleId: 'color-discrimination', score: 73, completedAt: new Date('2024-01-02'), durationMs: 60000 },
      { id: 's1', userId: 'user-1', skillId: 'color-discrimination', moduleId: 'color-discrimination', score: 72, completedAt: new Date('2024-01-01'), durationMs: 60000 },
    ];

    const trend = calculateTrend(sessions);
    // Last 5 avg: 75, Previous 5 avg: 72
    // Difference: 75 - 72 = 3 → 4.17% gain → 'stable' (< 5%)
    expect(trend).toBe('stable');
  });

  it('[P1] should return "declining" when last 5 avg decreased by ≥5%', () => {
    const sessions: MockSession[] = [
      // Last 5 sessions: [60, 62, 58, 61, 59] → avg 60
      { id: 's10', userId: 'user-1', skillId: 'mental-rotation', moduleId: 'mental-rotation', score: 59, completedAt: new Date('2024-01-10'), durationMs: 60000 },
      { id: 's9', userId: 'user-1', skillId: 'mental-rotation', moduleId: 'mental-rotation', score: 61, completedAt: new Date('2024-01-09'), durationMs: 60000 },
      { id: 's8', userId: 'user-1', skillId: 'mental-rotation', moduleId: 'mental-rotation', score: 58, completedAt: new Date('2024-01-08'), durationMs: 60000 },
      { id: 's7', userId: 'user-1', skillId: 'mental-rotation', moduleId: 'mental-rotation', score: 62, completedAt: new Date('2024-01-07'), durationMs: 60000 },
      { id: 's6', userId: 'user-1', skillId: 'mental-rotation', moduleId: 'mental-rotation', score: 60, completedAt: new Date('2024-01-06'), durationMs: 60000 },
      // Previous 5 sessions: [70, 72, 68, 71, 69] → avg 70
      { id: 's5', userId: 'user-1', skillId: 'mental-rotation', moduleId: 'mental-rotation', score: 69, completedAt: new Date('2024-01-05'), durationMs: 60000 },
      { id: 's4', userId: 'user-1', skillId: 'mental-rotation', moduleId: 'mental-rotation', score: 71, completedAt: new Date('2024-01-04'), durationMs: 60000 },
      { id: 's3', userId: 'user-1', skillId: 'mental-rotation', moduleId: 'mental-rotation', score: 68, completedAt: new Date('2024-01-03'), durationMs: 60000 },
      { id: 's2', userId: 'user-1', skillId: 'mental-rotation', moduleId: 'mental-rotation', score: 72, completedAt: new Date('2024-01-02'), durationMs: 60000 },
      { id: 's1', userId: 'user-1', skillId: 'mental-rotation', moduleId: 'mental-rotation', score: 70, completedAt: new Date('2024-01-01'), durationMs: 60000 },
    ];

    const trend = calculateTrend(sessions);
    // Last 5 avg: 60, Previous 5 avg: 70
    // Difference: 60 - 70 = -10 → 14.3% loss → 'declining'
    expect(trend).toBe('declining');
  });

  it('[P2] should return null for fewer than 10 sessions', () => {
    const sessions: MockSession[] = Array.from({ length: 8 }, (_, i) => ({
      id: `session-${i}`,
      userId: 'user-1',
      skillId: 'visual-search',
      moduleId: 'visual-search',
      score: 75,
      completedAt: new Date(),
      durationMs: 60000,
    }));

    const trend = calculateTrend(sessions);
    // Need at least 10 sessions to calculate trend
    expect(trend).toBeNull();
  });

  it('[P2] should return null for empty sessions array', () => {
    const sessions: MockSession[] = [];
    const trend = calculateTrend(sessions);
    expect(trend).toBeNull();
  });

  it('[P2] should handle exactly 10 sessions correctly', () => {
    const sessions: MockSession[] = [
      // Last 5: [80, 80, 80, 80, 80] → avg 80
      { id: 's10', userId: 'user-1', skillId: 'pattern-recognition', moduleId: 'pattern-recognition', score: 80, completedAt: new Date('2024-01-10'), durationMs: 60000 },
      { id: 's9', userId: 'user-1', skillId: 'pattern-recognition', moduleId: 'pattern-recognition', score: 80, completedAt: new Date('2024-01-09'), durationMs: 60000 },
      { id: 's8', userId: 'user-1', skillId: 'pattern-recognition', moduleId: 'pattern-recognition', score: 80, completedAt: new Date('2024-01-08'), durationMs: 60000 },
      { id: 's7', userId: 'user-1', skillId: 'pattern-recognition', moduleId: 'pattern-recognition', score: 80, completedAt: new Date('2024-01-07'), durationMs: 60000 },
      { id: 's6', userId: 'user-1', skillId: 'pattern-recognition', moduleId: 'pattern-recognition', score: 80, completedAt: new Date('2024-01-06'), durationMs: 60000 },
      // Previous 5: [75, 75, 75, 75, 75] → avg 75
      { id: 's5', userId: 'user-1', skillId: 'pattern-recognition', moduleId: 'pattern-recognition', score: 75, completedAt: new Date('2024-01-05'), durationMs: 60000 },
      { id: 's4', userId: 'user-1', skillId: 'pattern-recognition', moduleId: 'pattern-recognition', score: 75, completedAt: new Date('2024-01-04'), durationMs: 60000 },
      { id: 's3', userId: 'user-1', skillId: 'pattern-recognition', moduleId: 'pattern-recognition', score: 75, completedAt: new Date('2024-01-03'), durationMs: 60000 },
      { id: 's2', userId: 'user-1', skillId: 'pattern-recognition', moduleId: 'pattern-recognition', score: 75, completedAt: new Date('2024-01-02'), durationMs: 60000 },
      { id: 's1', userId: 'user-1', skillId: 'pattern-recognition', moduleId: 'pattern-recognition', score: 75, completedAt: new Date('2024-01-01'), durationMs: 60000 },
    ];

    const trend = calculateTrend(sessions);
    // Last 5 avg: 80, Previous 5 avg: 75
    // Difference: 80 - 75 = 5 → 6.67% gain → 'improving'
    expect(trend).toBe('improving');
  });
});

describe('getSkillProgressWithTrend', () => {
  // These tests use fake-indexeddb for Dexie integration testing

  beforeEach(async () => {
    // Import Dexie database
    const { db } = await import('@/lib/db');

    // Clear all tables before each test
    await db.sessions.clear();
    await db.users.clear();
    await db.assessments.clear();
    await db.progress.clear();
  });

  it('[P1] should return complete skill progress data for a skill', async () => {
    const { db } = await import('@/lib/db');

    // Create mock sessions for pattern-recognition
    const sessions = Array.from({ length: 12 }, (_, i) => ({
      id: `session-${i}`,
      userId: 'user-1',
      skillId: 'pattern-recognition',
      moduleId: 'fragment-matching',
      difficulty: 'medium' as const,
      startedAt: new Date(Date.now() - (12 - i) * 24 * 60 * 60 * 1000), // Spread over 12 days
      completedAt: new Date(Date.now() - (12 - i) * 24 * 60 * 60 * 1000),
      status: 'completed' as const,
      durationMs: 60000,
      score: 75 + i * 2, // Improving scores: 75, 77, 79, ..., 97
      rounds: [],
      xpEarned: 50,
      synced: false,
    }));

    // Add sessions to Dexie
    await db.sessions.bulkAdd(sessions);

    // Test the function
    const result = await getSkillProgressWithTrend('user-1', 'pattern-recognition');

    // Verify structure
    expect(result).toMatchObject({
      skillId: 'pattern-recognition',
      skillName: 'Pattern Recognition',
      skillIcon: 'search', // Corrected icon name
      level: expect.any(Number),
      progressToNextLevel: expect.any(Number),
      sessionsCompleted: 12,
      lastTrainedAt: expect.any(Date),
      trend: expect.stringMatching(/improving|stable|declining/),
      averageScore: expect.any(Number),
      recentSessions: expect.any(Number),
    });

    // Verify calculations
    // Total points: 75+77+79+81+83+85+87+89+91+93+95+97 = 1032
    // Level: floor(1032 / 100) = 10
    expect(result.level).toBe(10);
    // Progress: 1032 % 100 = 32
    expect(result.progressToNextLevel).toBe(32);
    // Average score: 1032 / 12 = 86
    expect(result.averageScore).toBe(86);
    // Trend: improving (scores are increasing)
    expect(result.trend).toBe('improving');
  });

  it('[P2] should return level 0 data for untrained skill', async () => {
    // No sessions added for visual-search
    const result = await getSkillProgressWithTrend('user-1', 'visual-search');

    expect(result.level).toBe(0);
    expect(result.sessionsCompleted).toBe(0);
    expect(result.lastTrainedAt).toBeNull();
    expect(result.trend).toBeNull();
    expect(result.averageScore).toBe(0);
    expect(result.progressToNextLevel).toBe(0);
    expect(result.recentSessions).toBe(0);
  });
});

describe('getAllSkillProgress', () => {
  // These tests use fake-indexeddb for Dexie integration testing

  beforeEach(async () => {
    // Import Dexie database
    const { db } = await import('@/lib/db');

    // Clear all tables before each test
    await db.sessions.clear();
    await db.users.clear();
    await db.assessments.clear();
    await db.progress.clear();
  });

  it('[P1] should return progress for all skills (trained + untrained)', async () => {
    const { db } = await import('@/lib/db');
    const { SKILLS } = await import('@/lib/constants/skills');

    // Add sessions for pattern-recognition and color-discrimination
    // Need multiple sessions to get level > 0 (level = total_score / 100)
    const sessions = [
      // Pattern recognition sessions (3 sessions for level 2+)
      {
        id: 'session-1',
        userId: 'user-1',
        skillId: 'pattern-recognition',
        moduleId: 'fragment-matching',
        difficulty: 'medium' as const,
        startedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        completedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        status: 'completed' as const,
        durationMs: 60000,
        score: 80,
        rounds: [],
        xpEarned: 50,
        synced: false,
      },
      {
        id: 'session-1b',
        userId: 'user-1',
        skillId: 'pattern-recognition',
        moduleId: 'fragment-matching',
        difficulty: 'medium' as const,
        startedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        status: 'completed' as const,
        durationMs: 60000,
        score: 75,
        rounds: [],
        xpEarned: 50,
        synced: false,
      },
      {
        id: 'session-1c',
        userId: 'user-1',
        skillId: 'pattern-recognition',
        moduleId: 'fragment-matching',
        difficulty: 'medium' as const,
        startedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        completedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        status: 'completed' as const,
        durationMs: 60000,
        score: 85,
        rounds: [],
        xpEarned: 50,
        synced: false,
      },
      // Color discrimination sessions
      {
        id: 'session-2',
        userId: 'user-1',
        skillId: 'color-discrimination',
        moduleId: 'gradient-sorting',
        difficulty: 'easy' as const,
        startedAt: new Date(),
        completedAt: new Date(),
        status: 'completed' as const,
        durationMs: 45000,
        score: 60,
        rounds: [],
        xpEarned: 40,
        synced: false,
      },
    ];

    await db.sessions.bulkAdd(sessions);

    // Test the function
    const results = await getAllSkillProgress('user-1');

    // Should return all skills from SKILLS constant
    expect(results.length).toBe(SKILLS.length);

    // Verify specific skills exist
    expect(results.some((s) => s.skillId === 'pattern-recognition')).toBe(true);
    expect(results.some((s) => s.skillId === 'color-discrimination')).toBe(true);
    expect(results.some((s) => s.skillId === 'mental-rotation')).toBe(true);
    expect(results.some((s) => s.skillId === 'visual-search')).toBe(true);

    // Verify trained skills have correct data
    const patternRecognition = results.find(
      (s) => s.skillId === 'pattern-recognition'
    );
    expect(patternRecognition?.sessionsCompleted).toBe(3);
    // Total score: 80 + 75 + 85 = 240, level = floor(240/100) = 2
    expect(patternRecognition?.level).toBe(2);

    // Verify untrained skills have level 0
    const mentalRotation = results.find((s) => s.skillId === 'mental-rotation');
    expect(mentalRotation?.level).toBe(0);
    expect(mentalRotation?.sessionsCompleted).toBe(0);
  });

  it('[P2] should handle user with no training history', async () => {
    const { SKILLS } = await import('@/lib/constants/skills');

    // No sessions added for this user
    const results = await getAllSkillProgress('new-user');

    // Should still return all skills
    expect(results.length).toBe(SKILLS.length);

    // All skills should have level 0
    results.forEach((skill) => {
      expect(skill.level).toBe(0);
      expect(skill.sessionsCompleted).toBe(0);
      expect(skill.lastTrainedAt).toBeNull();
      expect(skill.trend).toBeNull();
    });
  });
});
