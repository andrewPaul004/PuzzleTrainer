/**
 * Unit Tests: TypeScript Schema Interfaces
 * Story 1.4: Dexie Database Setup & Schema
 * Test Level: Unit (type checking and schema validation)
 * Priority: P1 (type safety)
 */

import { describe, it, expect } from 'vitest';

describe('[P1] TypeScript Schema Interfaces', () => {
  // NOTE: TypeScript interfaces are compile-time only and don't exist at runtime
  // Type safety is enforced by TypeScript compiler during build (npm run type-check)
  // These tests validate that factory outputs match the expected schema structure

  it('[P1] AC5: User interface should have required fields', async () => {
    // GIVEN: User type from schema
    const { createUser } = await import('../../support/factories/db-entities.factory');
    const user = createUser();

    // WHEN: Checking User structure
    // THEN: Should have all required fields
    expect(user).toHaveProperty('id');
    expect(user).toHaveProperty('email');
    expect(user).toHaveProperty('displayName');
    expect(user).toHaveProperty('createdAt');
    expect(user).toHaveProperty('lastSyncedAt');

    // Check types
    expect(typeof user.id).toBe('string');
    expect(typeof user.email).toBe('string');
    expect(typeof user.displayName).toBe('string');
    expect(user.createdAt).toBeInstanceOf(Date);
  });

  it('[P1] AC5: Session interface should have required fields', async () => {
    // GIVEN: Session type from schema
    const { createSession } = await import('../../support/factories/db-entities.factory');
    const session = createSession();

    // WHEN: Checking Session structure
    // THEN: Should have all required fields
    expect(session).toHaveProperty('id');
    expect(session).toHaveProperty('userId');
    expect(session).toHaveProperty('moduleId');
    expect(session).toHaveProperty('skillId');
    expect(session).toHaveProperty('difficulty');
    expect(session).toHaveProperty('startedAt');
    expect(session).toHaveProperty('completedAt');
    expect(session).toHaveProperty('status');
    expect(session).toHaveProperty('durationMs');
    expect(session).toHaveProperty('score');
    expect(session).toHaveProperty('rounds');
    expect(session).toHaveProperty('xpEarned');
    expect(session).toHaveProperty('synced');

    // Check types
    expect(typeof session.id).toBe('string');
    expect(typeof session.userId).toBe('string');
    expect(typeof session.moduleId).toBe('string');
    expect(session.startedAt).toBeInstanceOf(Date);
    expect(Array.isArray(session.rounds)).toBe(true);
    expect(typeof session.synced).toBe('boolean');
  });

  it('[P1] AC5: Assessment interface should have required fields', async () => {
    // GIVEN: Assessment type from schema
    const { createAssessment } = await import(
      '../../support/factories/db-entities.factory'
    );
    const assessment = createAssessment();

    // WHEN: Checking Assessment structure
    // THEN: Should have all required fields
    expect(assessment).toHaveProperty('id');
    expect(assessment).toHaveProperty('userId');
    expect(assessment).toHaveProperty('completedAt');
    expect(assessment).toHaveProperty('skillScores');
    expect(assessment).toHaveProperty('weakestSkills');
    expect(assessment).toHaveProperty('recommendations');
    expect(assessment).toHaveProperty('synced');

    // Check types
    expect(typeof assessment.id).toBe('string');
    expect(typeof assessment.userId).toBe('string');
    expect(assessment.completedAt).toBeInstanceOf(Date);
    expect(typeof assessment.skillScores).toBe('object');
    expect(Array.isArray(assessment.weakestSkills)).toBe(true);
    expect(Array.isArray(assessment.recommendations)).toBe(true);
    expect(typeof assessment.synced).toBe('boolean');
  });

  it('[P1] AC7: Session interface should include synced field', async () => {
    // GIVEN: Session type from schema
    const { createSession } = await import('../../support/factories/db-entities.factory');
    const session = createSession({ synced: false });

    // WHEN: Checking synced field
    // THEN: synced field should exist and be boolean
    expect(session).toHaveProperty('synced');
    expect(typeof session.synced).toBe('boolean');
  });

  it('[P1] AC7: Assessment interface should include synced field', async () => {
    // GIVEN: Assessment type from schema
    const { createAssessment } = await import(
      '../../support/factories/db-entities.factory'
    );
    const assessment = createAssessment({ synced: false });

    // WHEN: Checking synced field
    // THEN: synced field should exist and be boolean
    expect(assessment).toHaveProperty('synced');
    expect(typeof assessment.synced).toBe('boolean');
  });

  it('[P1] AC7: Achievement interface should include synced field', async () => {
    // GIVEN: Achievement type from schema
    const { createAchievement } = await import(
      '../../support/factories/db-entities.factory'
    );
    const achievement = createAchievement({ synced: false });

    // WHEN: Checking synced field
    // THEN: synced field should exist and be boolean
    expect(achievement).toHaveProperty('synced');
    expect(typeof achievement.synced).toBe('boolean');
  });
});
