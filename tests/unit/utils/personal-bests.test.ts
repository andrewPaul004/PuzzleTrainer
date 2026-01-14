import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { getPersonalBests, checkNewPersonalBest } from '@/lib/utils/personal-bests';
import { db } from '@/lib/db';
import { createTestSession, createTestRound } from '../../support/test-data-factory';
import 'fake-indexeddb/auto';

beforeEach(async () => {
  await db.sessions.clear();
});

afterEach(async () => {
  await db.sessions.clear();
});

describe('getPersonalBests', () => {
  const userId = 'test-user-123';

  it('should return empty array when user has no sessions', async () => {
    const result = await getPersonalBests(userId);
    expect(result).toEqual([]);
  });

  it('should return personal bests for multiple modules', async () => {
    await db.sessions.bulkAdd([
      createTestSession({
        id: 's1',
        userId,
        moduleId: 'pattern-recognition',
        skillId: 'skill-fragment-matching',
        startedAt: new Date('2024-01-01'),
        completedAt: new Date('2024-01-01'),
        score: 85,
        rounds: [createTestRound({ responseTimeMs: 2000 })],
      }),
      createTestSession({
        id: 's2',
        userId,
        moduleId: 'pattern-recognition',
        skillId: 'skill-fragment-matching',
        startedAt: new Date('2024-01-02'),
        completedAt: new Date('2024-01-02'),
        score: 95,
        rounds: [createTestRound({ responseTimeMs: 1800 })],
      }),
      createTestSession({
        id: 's3',
        userId,
        moduleId: 'pattern-recognition',
        skillId: 'skill-fragment-matching',
        startedAt: new Date('2024-01-03'),
        completedAt: new Date('2024-01-03'),
        score: 90,
        rounds: [createTestRound({ responseTimeMs: 1900 })],
      }),
      createTestSession({
        id: 's4',
        userId,
        moduleId: 'color-discrimination',
        skillId: 'skill-gradient-sorting',
        difficulty: 'easy',
        startedAt: new Date('2024-01-01'),
        completedAt: new Date('2024-01-01'),
        score: 70,
        rounds: [createTestRound({ responseTimeMs: 2000 })],
      }),
      createTestSession({
        id: 's5',
        userId,
        moduleId: 'color-discrimination',
        skillId: 'skill-gradient-sorting',
        difficulty: 'easy',
        startedAt: new Date('2024-01-02'),
        completedAt: new Date('2024-01-02'),
        score: 88,
        rounds: [createTestRound({ responseTimeMs: 1500 })],
      }),
      createTestSession({
        id: 's6',
        userId,
        moduleId: 'color-discrimination',
        skillId: 'skill-gradient-sorting',
        difficulty: 'easy',
        startedAt: new Date('2024-01-03'),
        completedAt: new Date('2024-01-03'),
        score: 80,
        rounds: [createTestRound({ responseTimeMs: 1700 })],
      }),
      createTestSession({
        id: 's7',
        userId,
        moduleId: 'color-discrimination',
        skillId: 'skill-gradient-sorting',
        difficulty: 'easy',
        startedAt: new Date('2024-01-04'),
        completedAt: new Date('2024-01-04'),
        score: 75,
        rounds: [createTestRound({ responseTimeMs: 1800 })],
      }),
      createTestSession({
        id: 's8',
        userId,
        moduleId: 'color-discrimination',
        skillId: 'skill-gradient-sorting',
        difficulty: 'easy',
        startedAt: new Date('2024-01-05'),
        completedAt: new Date('2024-01-05'),
        score: 82,
        rounds: [createTestRound({ responseTimeMs: 1600 })],
      }),
    ]);

    const result = await getPersonalBests(userId);

    expect(result).toHaveLength(2);

    const patternBest = result.find((b) => b.moduleId === 'pattern-recognition');
    expect(patternBest).toBeDefined();
    expect(patternBest!.bestScore).toBe(95);
    expect(patternBest!.moduleName).toBe('Pattern Recognition');
    expect(patternBest!.achievedAt).toEqual(new Date('2024-01-02'));
    expect(patternBest!.sessionId).toBe('s2');

    const colorBest = result.find((b) => b.moduleId === 'color-discrimination');
    expect(colorBest).toBeDefined();
    expect(colorBest!.bestScore).toBe(88);
    expect(colorBest!.moduleName).toBe('Color Discrimination');
    expect(colorBest!.achievedAt).toEqual(new Date('2024-01-02'));
    expect(colorBest!.sessionId).toBe('s5');
  });

  it('should sort results by score descending', async () => {
    await db.sessions.bulkAdd([
      createTestSession({
        id: 's1',
        userId,
        moduleId: 'module-a',
        skillId: 'skill-a',
        startedAt: new Date('2024-01-01'),
        completedAt: new Date('2024-01-01'),
        score: 70,
      }),
      createTestSession({
        id: 's2',
        userId,
        moduleId: 'module-b',
        skillId: 'skill-b',
        startedAt: new Date('2024-01-01'),
        completedAt: new Date('2024-01-01'),
        score: 95,
      }),
      createTestSession({
        id: 's3',
        userId,
        moduleId: 'module-c',
        skillId: 'skill-c',
        startedAt: new Date('2024-01-01'),
        completedAt: new Date('2024-01-01'),
        score: 85,
      }),
    ]);

    const result = await getPersonalBests(userId);

    expect(result).toHaveLength(3);
    expect(result[0].bestScore).toBe(95);
    expect(result[1].bestScore).toBe(85);
    expect(result[2].bestScore).toBe(70);
  });
});

describe('checkNewPersonalBest', () => {
  const userId = 'test-user-123';
  const moduleId = 'pattern-recognition';

  it('should return true for first session (always a personal best)', async () => {
    const result = await checkNewPersonalBest(userId, moduleId, 75);
    expect(result).toBe(true);
  });

  it('should return true when score beats previous best', async () => {
    await db.sessions.add(
      createTestSession({
        id: 's1',
        userId,
        moduleId,
        skillId: 'skill-test',
        startedAt: new Date('2024-01-01'),
        completedAt: new Date('2024-01-01'),
        score: 85,
      })
    );

    const result = await checkNewPersonalBest(userId, moduleId, 92);
    expect(result).toBe(true);
  });

  it('should return false when score does not beat previous best', async () => {
    await db.sessions.add(
      createTestSession({
        id: 's1',
        userId,
        moduleId,
        skillId: 'skill-test',
        startedAt: new Date('2024-01-01'),
        completedAt: new Date('2024-01-01'),
        score: 90,
      })
    );

    const result = await checkNewPersonalBest(userId, moduleId, 85);
    expect(result).toBe(false);
  });

  it('should return false for tied score (not a new best)', async () => {
    await db.sessions.add(
      createTestSession({
        id: 's1',
        userId,
        moduleId,
        skillId: 'skill-test',
        startedAt: new Date('2024-01-01'),
        completedAt: new Date('2024-01-01'),
        score: 88,
      })
    );

    const result = await checkNewPersonalBest(userId, moduleId, 88);
    expect(result).toBe(false);
  });

  it('should handle multiple sessions and find highest previous score', async () => {
    await db.sessions.bulkAdd([
      createTestSession({
        id: 's1',
        userId,
        moduleId,
        skillId: 'skill-test',
        startedAt: new Date('2024-01-01'),
        completedAt: new Date('2024-01-01'),
        score: 70,
      }),
      createTestSession({
        id: 's2',
        userId,
        moduleId,
        skillId: 'skill-test',
        startedAt: new Date('2024-01-02'),
        completedAt: new Date('2024-01-02'),
        score: 92,
      }),
      createTestSession({
        id: 's3',
        userId,
        moduleId,
        skillId: 'skill-test',
        startedAt: new Date('2024-01-03'),
        completedAt: new Date('2024-01-03'),
        score: 80,
      }),
    ]);

    const result = await checkNewPersonalBest(userId, moduleId, 93);
    expect(result).toBe(true);
  });
});
