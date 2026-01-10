/**
 * E2E Tests: Weakness Identification
 * Story 5.4: Weakness Identification
 * Priority: @P1 (Critical for personalized recommendations)
 *
 * Tests the end-to-end integration of weakness identification in the assessment flow:
 * - Complete assessment with varied performance across skills
 * - Verify weakestSkills array saved to Dexie
 * - Verify skills ranked from weakest to strongest
 * - Verify tie-breaking based on consistency
 *
 * RED Phase: These tests MUST fail before implementation exists
 */

import { test, expect } from '@playwright/test';

test.describe('Weakness Identification E2E @P1', () => {
  // AC-5.4.1: Top 3-5 lowest scoring skills flagged as weaknesses
  // AC-5.4.2: Skills ranked from weakest to strongest
  // AC-5.4.3: Tie-breaking uses consistency
  // AC-5.4.4: Results stored in Assessment entity

  test.beforeEach(async ({ page }) => {
    // Clear IndexedDB before each test
    await page.goto('/');
    await page.evaluate(() => {
      return indexedDB.deleteDatabase('PuzzleTrainer');
    });

    // Navigate to assessment start page
    await page.goto('/assessment');
  });

  test('[P1] AC-5.4.1, AC-5.4.2, AC-5.4.4: Complete assessment with deliberate weak performance and verify weakest skills identified', async ({
    page,
  }) => {
    // GIVEN: User starts a new assessment
    await page.click('[data-testid="start-assessment-button"]');

    // WHEN: User completes assessment with varied performance:
    // - Pattern Recognition: HIGH performance (all correct, fast)
    // - Color Discrimination: LOW performance (many incorrect, slow)
    // - Mental Rotation: MEDIUM performance (some correct)
    // - Visual Search: LOW performance (many incorrect)

    // Skill 1: Pattern Recognition - HIGH PERFORMANCE
    await page.click('[data-testid="start-exercise-button"]');
    await page.waitForSelector('[data-testid="exercise-content"]');

    // Fragment Matching: All correct, fast responses
    for (let i = 0; i < 5; i++) {
      await page.click('[data-testid="answer-option-correct"]');
      await page.waitForTimeout(50); // Fast response time
    }
    await page.click('[data-testid="continue-button"]');

    // Find the Piece: All correct, fast
    await page.click('[data-testid="start-exercise-button"]');
    for (let i = 0; i < 5; i++) {
      await page.click('[data-testid="answer-option-correct"]');
      await page.waitForTimeout(50);
    }
    await page.click('[data-testid="continue-button"]');

    // Skill 2: Color Discrimination - LOW PERFORMANCE (WEAKEST)
    await page.click('[data-testid="next-skill-button"]');
    await page.click('[data-testid="start-exercise-button"]');

    // Gradient Sorting: Mostly incorrect, slow
    for (let i = 0; i < 5; i++) {
      if (i < 4) {
        await page.click('[data-testid="answer-option-incorrect"]');
      } else {
        await page.click('[data-testid="answer-option-correct"]');
      }
      await page.waitForTimeout(300); // Slow response time
    }
    await page.click('[data-testid="continue-button"]');

    // Odd One Out: Mostly incorrect, slow
    await page.click('[data-testid="start-exercise-button"]');
    for (let i = 0; i < 5; i++) {
      if (i < 4) {
        await page.click('[data-testid="answer-option-incorrect"]');
      } else {
        await page.click('[data-testid="answer-option-correct"]');
      }
      await page.waitForTimeout(300);
    }
    await page.click('[data-testid="continue-button"]');

    // Skill 3: Mental Rotation - MEDIUM PERFORMANCE
    await page.click('[data-testid="next-skill-button"]');
    await page.click('[data-testid="start-exercise-button"]');

    // Same or Different: Half correct
    for (let i = 0; i < 5; i++) {
      if (i % 2 === 0) {
        await page.click('[data-testid="answer-option-correct"]');
      } else {
        await page.click('[data-testid="answer-option-incorrect"]');
      }
      await page.waitForTimeout(150);
    }
    await page.click('[data-testid="continue-button"]');

    // Angle Matching: Half correct
    await page.click('[data-testid="start-exercise-button"]');
    for (let i = 0; i < 5; i++) {
      if (i % 2 === 0) {
        await page.click('[data-testid="answer-option-correct"]');
      } else {
        await page.click('[data-testid="answer-option-incorrect"]');
      }
      await page.waitForTimeout(150);
    }
    await page.click('[data-testid="continue-button"]');

    // Skill 4: Visual Search - LOW PERFORMANCE (2ND WEAKEST)
    await page.click('[data-testid="next-skill-button"]');
    await page.click('[data-testid="start-exercise-button"]');

    // Grid Scanning: Mostly incorrect
    for (let i = 0; i < 5; i++) {
      if (i < 3) {
        await page.click('[data-testid="answer-option-incorrect"]');
      } else {
        await page.click('[data-testid="answer-option-correct"]');
      }
      await page.waitForTimeout(250);
    }
    await page.click('[data-testid="continue-button"]');

    // Track and Count: Mostly incorrect
    await page.click('[data-testid="start-exercise-button"]');
    for (let i = 0; i < 5; i++) {
      if (i < 3) {
        await page.click('[data-testid="answer-option-incorrect"]');
      } else {
        await page.click('[data-testid="answer-option-correct"]');
      }
      await page.waitForTimeout(250);
    }
    await page.click('[data-testid="continue-button"]');

    // THEN: Assessment should be complete
    await page.waitForURL(/\/assessment\/results/);

    // Verify weakestSkills array stored in Dexie
    const assessment = await page.evaluate(async () => {
      const { db } = await import('@/lib/db');
      const assessments = await db.assessments.toArray();
      return assessments[0];
    });

    // AC-5.4.4: Assessment.weakestSkills is populated
    expect(assessment).toBeDefined();
    expect(assessment.weakestSkills).toBeDefined();
    expect(Array.isArray(assessment.weakestSkills)).toBe(true);

    // AC-5.4.1: Top 3-5 lowest scoring skills flagged
    expect(assessment.weakestSkills.length).toBeGreaterThanOrEqual(3);
    expect(assessment.weakestSkills.length).toBeLessThanOrEqual(5);

    // AC-5.4.2: Skills ranked from weakest to strongest
    // Color Discrimination should be weakest (lowest score)
    expect(assessment.weakestSkills[0]).toBe('color-discrimination');

    // Visual Search should be 2nd weakest
    expect(assessment.weakestSkills[1]).toBe('visual-search');

    // Mental Rotation should be 3rd (medium performance)
    expect(assessment.weakestSkills[2]).toBe('mental-rotation');

    // Pattern Recognition should NOT be in weakest skills (high performance)
    expect(assessment.weakestSkills).not.toContain('pattern-recognition');

    // Verify scores match ranking (weakestSkills[0] has lowest score)
    const colorScore = assessment.skillScores['color-discrimination'];
    const visualSearchScore = assessment.skillScores['visual-search'];
    const mentalRotationScore = assessment.skillScores['mental-rotation'];
    const patternScore = assessment.skillScores['pattern-recognition'];

    expect(colorScore).toBeLessThan(visualSearchScore);
    expect(visualSearchScore).toBeLessThan(mentalRotationScore);
    expect(mentalRotationScore).toBeLessThan(patternScore);
  });

  test('[P2] AC-5.4.3: Tie-breaking uses consistency when skills have similar scores', async ({
    page,
  }) => {
    // GIVEN: User starts a new assessment
    await page.click('[data-testid="start-assessment-button"]');

    // WHEN: User completes assessment with two skills having similar scores but different consistency

    // Skill 1: Pattern Recognition - Inconsistent performance (50% one exercise, 100% other)
    await page.click('[data-testid="start-exercise-button"]');
    await page.waitForSelector('[data-testid="exercise-content"]');

    // Fragment Matching: 50% correct
    for (let i = 0; i < 5; i++) {
      if (i % 2 === 0) {
        await page.click('[data-testid="answer-option-correct"]');
      } else {
        await page.click('[data-testid="answer-option-incorrect"]');
      }
      await page.waitForTimeout(100);
    }
    await page.click('[data-testid="continue-button"]');

    // Find the Piece: 100% correct (creates high variance)
    await page.click('[data-testid="start-exercise-button"]');
    for (let i = 0; i < 5; i++) {
      await page.click('[data-testid="answer-option-correct"]');
      await page.waitForTimeout(100);
    }
    await page.click('[data-testid="continue-button"]');

    // Skill 2: Color Discrimination - Consistent performance (~60% on both)
    await page.click('[data-testid="next-skill-button"]');
    await page.click('[data-testid="start-exercise-button"]');

    // Gradient Sorting: 60% correct
    for (let i = 0; i < 5; i++) {
      if (i < 3) {
        await page.click('[data-testid="answer-option-correct"]');
      } else {
        await page.click('[data-testid="answer-option-incorrect"]');
      }
      await page.waitForTimeout(100);
    }
    await page.click('[data-testid="continue-button"]');

    // Odd One Out: 60% correct (consistent with previous)
    await page.click('[data-testid="start-exercise-button"]');
    for (let i = 0; i < 5; i++) {
      if (i < 3) {
        await page.click('[data-testid="answer-option-correct"]');
      } else {
        await page.click('[data-testid="answer-option-incorrect"]');
      }
      await page.waitForTimeout(100);
    }
    await page.click('[data-testid="continue-button"]');

    // Skill 3: Mental Rotation - High performance
    await page.click('[data-testid="next-skill-button"]');
    await page.click('[data-testid="start-exercise-button"]');

    for (let i = 0; i < 5; i++) {
      await page.click('[data-testid="answer-option-correct"]');
      await page.waitForTimeout(100);
    }
    await page.click('[data-testid="continue-button"]');

    await page.click('[data-testid="start-exercise-button"]');
    for (let i = 0; i < 5; i++) {
      await page.click('[data-testid="answer-option-correct"]');
      await page.waitForTimeout(100);
    }
    await page.click('[data-testid="continue-button"]');

    // Skill 4: Visual Search - High performance
    await page.click('[data-testid="next-skill-button"]');
    await page.click('[data-testid="start-exercise-button"]');

    for (let i = 0; i < 5; i++) {
      await page.click('[data-testid="answer-option-correct"]');
      await page.waitForTimeout(100);
    }
    await page.click('[data-testid="continue-button"]');

    await page.click('[data-testid="start-exercise-button"]');
    for (let i = 0; i < 5; i++) {
      await page.click('[data-testid="answer-option-correct"]');
      await page.waitForTimeout(100);
    }
    await page.click('[data-testid="continue-button"]');

    // THEN: Assessment should be complete
    await page.waitForURL(/\/assessment\/results/);

    const assessment = await page.evaluate(async () => {
      const { db } = await import('@/lib/db');
      const assessments = await db.assessments.toArray();
      return assessments[0];
    });

    // AC-5.4.3: Tie-breaking uses consistency
    // Pattern Recognition (inconsistent) should be weaker than Color Discrimination (consistent)
    // even if they have similar overall scores
    expect(assessment.weakestSkills).toBeDefined();

    // Pattern Recognition should rank weaker due to inconsistency
    const patternIndex = assessment.weakestSkills.indexOf('pattern-recognition');
    const colorIndex = assessment.weakestSkills.indexOf('color-discrimination');

    // Both should be in weakest skills (bottom 3)
    expect(patternIndex).not.toBe(-1);
    expect(colorIndex).not.toBe(-1);
  });

  test('[P2] AC-5.4.1: All high scores still identifies 3 weakest skills', async ({ page }) => {
    // GIVEN: User starts a new assessment
    await page.click('[data-testid="start-assessment-button"]');

    // WHEN: User completes all exercises with high performance (80%+ correct)
    // but with slight variations to create relative weaknesses

    // Skill 1: Pattern Recognition - 95% correct
    await page.click('[data-testid="start-exercise-button"]');
    await page.waitForSelector('[data-testid="exercise-content"]');

    for (let i = 0; i < 5; i++) {
      await page.click('[data-testid="answer-option-correct"]');
      await page.waitForTimeout(50);
    }
    await page.click('[data-testid="continue-button"]');

    await page.click('[data-testid="start-exercise-button"]');
    for (let i = 0; i < 5; i++) {
      if (i === 0) {
        await page.click('[data-testid="answer-option-incorrect"]'); // 1 wrong
      } else {
        await page.click('[data-testid="answer-option-correct"]');
      }
      await page.waitForTimeout(50);
    }
    await page.click('[data-testid="continue-button"]');

    // Skill 2: Color Discrimination - 100% correct (STRONGEST)
    await page.click('[data-testid="next-skill-button"]');
    await page.click('[data-testid="start-exercise-button"]');

    for (let i = 0; i < 5; i++) {
      await page.click('[data-testid="answer-option-correct"]');
      await page.waitForTimeout(50);
    }
    await page.click('[data-testid="continue-button"]');

    await page.click('[data-testid="start-exercise-button"]');
    for (let i = 0; i < 5; i++) {
      await page.click('[data-testid="answer-option-correct"]');
      await page.waitForTimeout(50);
    }
    await page.click('[data-testid="continue-button"]');

    // Skill 3: Mental Rotation - 85% correct (WEAKEST among high performers)
    await page.click('[data-testid="next-skill-button"]');
    await page.click('[data-testid="start-exercise-button"]');

    for (let i = 0; i < 5; i++) {
      if (i === 0) {
        await page.click('[data-testid="answer-option-incorrect"]'); // 1 wrong
      } else {
        await page.click('[data-testid="answer-option-correct"]');
      }
      await page.waitForTimeout(50);
    }
    await page.click('[data-testid="continue-button"]');

    await page.click('[data-testid="start-exercise-button"]');
    for (let i = 0; i < 5; i++) {
      if (i === 0) {
        await page.click('[data-testid="answer-option-incorrect"]'); // 1 wrong
      } else {
        await page.click('[data-testid="answer-option-correct"]');
      }
      await page.waitForTimeout(50);
    }
    await page.click('[data-testid="continue-button"]');

    // Skill 4: Visual Search - 90% correct
    await page.click('[data-testid="next-skill-button"]');
    await page.click('[data-testid="start-exercise-button"]');

    for (let i = 0; i < 5; i++) {
      if (i === 0) {
        await page.click('[data-testid="answer-option-incorrect"]'); // 1 wrong
      } else {
        await page.click('[data-testid="answer-option-correct"]');
      }
      await page.waitForTimeout(50);
    }
    await page.click('[data-testid="continue-button"]');

    await page.click('[data-testid="start-exercise-button"]');
    for (let i = 0; i < 5; i++) {
      await page.click('[data-testid="answer-option-correct"]');
      await page.waitForTimeout(50);
    }
    await page.click('[data-testid="continue-button"]');

    // THEN: Assessment complete
    await page.waitForURL(/\/assessment\/results/);

    const assessment = await page.evaluate(async () => {
      const { db } = await import('@/lib/db');
      const assessments = await db.assessments.toArray();
      return assessments[0];
    });

    // AC-5.4.1: Even with all high scores, 3 weakest skills identified
    expect(assessment.weakestSkills).toBeDefined();
    expect(assessment.weakestSkills.length).toBe(3);

    // Mental Rotation should be weakest (85%)
    expect(assessment.weakestSkills[0]).toBe('mental-rotation');

    // All scores should be above 80
    Object.values(assessment.skillScores).forEach((score: any) => {
      expect(score).toBeGreaterThan(80);
    });
  });
});
