import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { getTotalTrainingTime, formatTrainingTime } from '@/lib/utils/training-time';
import { db } from '@/lib/db';
import { createTestSession } from '../../support/test-data-factory';
import 'fake-indexeddb/auto';

beforeEach(async () => {
  await db.sessions.clear();
});

afterEach(async () => {
  await db.sessions.clear();
});

describe('getTotalTrainingTime', () => {
  const userId = 'test-user-123';

  it('should return 0 for user with no sessions', async () => {
    const result = await getTotalTrainingTime(userId);
    expect(result).toBe(0);
  });

  it('should sum durationMs from multiple sessions', async () => {
    await db.sessions.bulkAdd([
      createTestSession({
        id: 's1',
        userId,
        moduleId: 'pattern-recognition',
        skillId: 'skill-fragment-matching',
        startedAt: new Date('2024-01-01'),
        completedAt: new Date('2024-01-01'),
        durationMs: 600000,
        score: 85,
      }),
      createTestSession({
        id: 's2',
        userId,
        moduleId: 'pattern-recognition',
        skillId: 'skill-fragment-matching',
        startedAt: new Date('2024-01-02'),
        completedAt: new Date('2024-01-02'),
        durationMs: 1200000,
        score: 90,
      }),
    ]);

    const result = await getTotalTrainingTime(userId);
    expect(result).toBe(1800000);
  });

  it('should only include sessions for specified userId', async () => {
    await db.sessions.bulkAdd([
      createTestSession({
        id: 's1',
        userId: 'user-1',
        moduleId: 'pattern-recognition',
        skillId: 'skill-test',
        startedAt: new Date('2024-01-01'),
        completedAt: new Date('2024-01-01'),
        durationMs: 600000,
        score: 85,
      }),
      createTestSession({
        id: 's2',
        userId: 'user-2',
        moduleId: 'pattern-recognition',
        skillId: 'skill-test',
        startedAt: new Date('2024-01-02'),
        completedAt: new Date('2024-01-02'),
        durationMs: 1200000,
        score: 90,
      }),
    ]);

    const result = await getTotalTrainingTime('user-1');
    expect(result).toBe(600000);
  });
});

describe('formatTrainingTime', () => {
  it('should format 0ms as "0m"', () => {
    expect(formatTrainingTime(0)).toBe('0m');
  });

  it('should format less than 1 hour as minutes only', () => {
    expect(formatTrainingTime(60000)).toBe('1m');
    expect(formatTrainingTime(300000)).toBe('5m');
    expect(formatTrainingTime(3540000)).toBe('59m');
  });

  it('should format exactly 1 hour as "1h 0m"', () => {
    expect(formatTrainingTime(3600000)).toBe('1h 0m');
  });

  it('should format hours and minutes correctly', () => {
    expect(formatTrainingTime(5430000)).toBe('1h 30m');
    expect(formatTrainingTime(7200000)).toBe('2h 0m');
    expect(formatTrainingTime(9000000)).toBe('2h 30m');
    expect(formatTrainingTime(45000000)).toBe('12h 30m');
  });

  it('should handle negative ms as "0m"', () => {
    expect(formatTrainingTime(-1000)).toBe('0m');
    expect(formatTrainingTime(-60000)).toBe('0m');
  });

  it('should round down partial minutes', () => {
    expect(formatTrainingTime(90000)).toBe('1m');
    expect(formatTrainingTime(119000)).toBe('1m');
    expect(formatTrainingTime(3660000)).toBe('1h 1m');
  });

  it('should handle large durations', () => {
    expect(formatTrainingTime(360000000)).toBe('100h 0m');
    expect(formatTrainingTime(3600000000)).toBe('1000h 0m');
  });
});
