import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { calculateImprovementMetrics } from '@/lib/utils/improvement-metrics';
import { db } from '@/lib/db';
import { createTestSession, createTestRound } from '../../support/test-data-factory';
import 'fake-indexeddb/auto';

beforeEach(async () => {
  await db.sessions.clear();
});

afterEach(async () => {
  await db.sessions.clear();
});

describe('calculateImprovementMetrics', () => {
  const userId = 'test-user-123';
  const skillId = 'skill-pattern-recognition';

  it('should return null if less than 5 sessions', async () => {
    await db.sessions.bulkAdd([
      createTestSession({
        id: 's1',
        userId,
        skillId,
        moduleId: 'pattern-recognition',
        startedAt: new Date('2024-01-01'),
        completedAt: new Date('2024-01-01'),
        score: 70,
        rounds: [createTestRound({ responseTimeMs: 2000 })],
      }),
      createTestSession({
        id: 's2',
        userId,
        skillId,
        moduleId: 'pattern-recognition',
        startedAt: new Date('2024-01-02'),
        completedAt: new Date('2024-01-02'),
        score: 75,
        rounds: [createTestRound({ responseTimeMs: 1800 })],
      }),
      createTestSession({
        id: 's3',
        userId,
        skillId,
        moduleId: 'pattern-recognition',
        startedAt: new Date('2024-01-03'),
        completedAt: new Date('2024-01-03'),
        score: 80,
        rounds: [createTestRound({ responseTimeMs: 1600 })],
      }),
    ]);

    const result = await calculateImprovementMetrics(userId, skillId);
    expect(result).toBeNull();
  });

  it('should calculate improvement with exactly 5 sessions (baseline = current, 0% improvement)', async () => {
    const sessions = Array.from({ length: 5 }, (_, i) =>
      createTestSession({
        id: `s${i + 1}`,
        userId,
        skillId,
        moduleId: 'pattern-recognition',
        startedAt: new Date(`2024-01-${String(i + 1).padStart(2, '0')}`),
        completedAt: new Date(`2024-01-${String(i + 1).padStart(2, '0')}`),
        score: 75,
        rounds: [createTestRound({ responseTimeMs: 2000 })],
      })
    );

    await db.sessions.bulkAdd(sessions);

    const result = await calculateImprovementMetrics(userId, skillId);

    expect(result).not.toBeNull();
    expect(result!.skillId).toBe(skillId);
    expect(result!.baselineAverage).toBe(75);
    expect(result!.currentAverage).toBe(75);
    expect(result!.percentageImprovement).toBe(0);
    expect(result!.hasEnoughData).toBe(true);
    expect(result!.sessionCount).toBe(5);
  });

  it('should calculate positive improvement with 10 sessions (first 5 avg: 70%, last 5 avg: 85% = +21.4%)', async () => {
    const firstFive = Array.from({ length: 5 }, (_, i) =>
      createTestSession({
        id: `s${i + 1}`,
        userId,
        skillId,
        moduleId: 'pattern-recognition',
        startedAt: new Date(`2024-01-${String(i + 1).padStart(2, '0')}`),
        completedAt: new Date(`2024-01-${String(i + 1).padStart(2, '0')}`),
        score: 70,
        rounds: [createTestRound({ responseTimeMs: 3000 })],
      })
    );

    const lastFive = Array.from({ length: 5 }, (_, i) =>
      createTestSession({
        id: `s${i + 6}`,
        userId,
        skillId,
        moduleId: 'pattern-recognition',
        startedAt: new Date(`2024-01-${String(i + 6).padStart(2, '0')}`),
        completedAt: new Date(`2024-01-${String(i + 6).padStart(2, '0')}`),
        score: 85,
        rounds: [createTestRound({ responseTimeMs: 2000 })],
      })
    );

    await db.sessions.bulkAdd([...firstFive, ...lastFive]);

    const result = await calculateImprovementMetrics(userId, skillId);

    expect(result).not.toBeNull();
    expect(result!.baselineAverage).toBe(70);
    expect(result!.currentAverage).toBe(85);
    expect(result!.percentageImprovement).toBeCloseTo(21.43, 1);
    expect(result!.hasEnoughData).toBe(true);
    expect(result!.sessionCount).toBe(10);
  });

  it('should calculate negative improvement (declining performance)', async () => {
    const firstFive = Array.from({ length: 5 }, (_, i) =>
      createTestSession({
        id: `s${i + 1}`,
        userId,
        skillId,
        moduleId: 'pattern-recognition',
        startedAt: new Date(`2024-01-${String(i + 1).padStart(2, '0')}`),
        completedAt: new Date(`2024-01-${String(i + 1).padStart(2, '0')}`),
        score: 80,
        rounds: [createTestRound({ responseTimeMs: 2000 })],
      })
    );

    const lastFive = Array.from({ length: 5 }, (_, i) =>
      createTestSession({
        id: `s${i + 6}`,
        userId,
        skillId,
        moduleId: 'pattern-recognition',
        startedAt: new Date(`2024-01-${String(i + 6).padStart(2, '0')}`),
        completedAt: new Date(`2024-01-${String(i + 6).padStart(2, '0')}`),
        score: 70,
        rounds: [createTestRound({ responseTimeMs: 2500 })],
      })
    );

    await db.sessions.bulkAdd([...firstFive, ...lastFive]);

    const result = await calculateImprovementMetrics(userId, skillId);

    expect(result).not.toBeNull();
    expect(result!.baselineAverage).toBe(80);
    expect(result!.currentAverage).toBe(70);
    expect(result!.percentageImprovement).toBe(-12.5);
    expect(result!.hasEnoughData).toBe(true);
  });

  it('should calculate response time improvement (faster is positive)', async () => {
    const firstFive = Array.from({ length: 5 }, (_, i) =>
      createTestSession({
        id: `s${i + 1}`,
        userId,
        skillId,
        moduleId: 'pattern-recognition',
        startedAt: new Date(`2024-01-${String(i + 1).padStart(2, '0')}`),
        completedAt: new Date(`2024-01-${String(i + 1).padStart(2, '0')}`),
        score: 70,
        rounds: [createTestRound({ responseTimeMs: 5000 }), createTestRound({ responseTimeMs: 5000, roundNumber: 2 })],
      })
    );

    const lastFive = Array.from({ length: 5 }, (_, i) =>
      createTestSession({
        id: `s${i + 6}`,
        userId,
        skillId,
        moduleId: 'pattern-recognition',
        startedAt: new Date(`2024-01-${String(i + 6).padStart(2, '0')}`),
        completedAt: new Date(`2024-01-${String(i + 6).padStart(2, '0')}`),
        score: 85,
        rounds: [
          createTestRound({ responseTimeMs: 3500 }),
          createTestRound({ responseTimeMs: 3500, roundNumber: 2 }),
        ],
      })
    );

    await db.sessions.bulkAdd([...firstFive, ...lastFive]);

    const result = await calculateImprovementMetrics(userId, skillId);

    expect(result).not.toBeNull();
    expect(result!.baselineResponseTimeMs).toBe(5000);
    expect(result!.averageResponseTimeMs).toBe(3500);
    expect(result!.responseTimeImprovement).toBe(30);
  });

  it('should calculate negative response time improvement (slower)', async () => {
    const firstFive = Array.from({ length: 5 }, (_, i) =>
      createTestSession({
        id: `s${i + 1}`,
        userId,
        skillId,
        moduleId: 'pattern-recognition',
        startedAt: new Date(`2024-01-${String(i + 1).padStart(2, '0')}`),
        completedAt: new Date(`2024-01-${String(i + 1).padStart(2, '0')}`),
        score: 80,
        rounds: [createTestRound({ responseTimeMs: 2000 })],
      })
    );

    const lastFive = Array.from({ length: 5 }, (_, i) =>
      createTestSession({
        id: `s${i + 6}`,
        userId,
        skillId,
        moduleId: 'pattern-recognition',
        startedAt: new Date(`2024-01-${String(i + 6).padStart(2, '0')}`),
        completedAt: new Date(`2024-01-${String(i + 6).padStart(2, '0')}`),
        score: 75,
        rounds: [createTestRound({ responseTimeMs: 2500 })],
      })
    );

    await db.sessions.bulkAdd([...firstFive, ...lastFive]);

    const result = await calculateImprovementMetrics(userId, skillId);

    expect(result).not.toBeNull();
    expect(result!.responseTimeImprovement).toBe(-25);
  });

  it('should include skill name in result', async () => {
    const sessions = Array.from({ length: 10 }, (_, i) =>
      createTestSession({
        id: `s${i + 1}`,
        userId,
        skillId,
        moduleId: 'pattern-recognition',
        startedAt: new Date(`2024-01-${String(i + 1).padStart(2, '0')}`),
        completedAt: new Date(`2024-01-${String(i + 1).padStart(2, '0')}`),
        score: 75,
        rounds: [createTestRound({ responseTimeMs: 2000 })],
      })
    );

    await db.sessions.bulkAdd(sessions);

    const result = await calculateImprovementMetrics(userId, skillId);

    expect(result).not.toBeNull();
    expect(result!.skillId).toBe(skillId);
    expect(result!.skillName).toBeDefined();
    expect(typeof result!.skillName).toBe('string');
  });
});
