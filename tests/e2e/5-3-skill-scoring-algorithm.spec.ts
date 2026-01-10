/**
 * E2E Tests: Skill Scoring Algorithm Integration
 * Story 5.3: Skill Scoring Algorithm
 * Priority: @P1 (Critical path for assessment completion)
 *
 * Tests the end-to-end integration of skill scoring in the assessment flow:
 * - Complete assessment and verify scores saved
 * - Score determinism with identical responses
 * - Score variation based on performance
 *
 * RED Phase: These tests MUST fail before implementation exists
 */

import { test, expect } from '@playwright/test';

test.describe('Skill Scoring Algorithm E2E @P1', () => {
  // AC-5.3.5: Scores stored per skill in Assessment record
  // AC-5.3.6: Scoring is deterministic and testable

  test.beforeEach(async ({ page }) => {
    // Navigate to assessment start page
    await page.goto('/assessment');
  });

  test('[P1] should calculate and save skill scores after completing assessment', async ({
    page,
  }) => {
    // GIVEN: User starts a new assessment
    await page.click('[data-testid="start-assessment-button"]');

    // WHEN: User completes all 4 skills (8 exercises total)
    // Skill 1: Pattern Recognition (2 exercises)
    await page.click('[data-testid="start-exercise-button"]');
    await page.waitForSelector('[data-testid="exercise-content"]');

    // Complete Fragment Matching exercise with high accuracy
    for (let i = 0; i < 5; i++) {
      await page.click('[data-testid="answer-option-correct"]'); // Click correct answer
      await page.waitForTimeout(100); // Wait for next round
    }

    await page.click('[data-testid="continue-button"]');

    // Complete Find the Piece exercise
    await page.click('[data-testid="start-exercise-button"]');
    for (let i = 0; i < 5; i++) {
      await page.click('[data-testid="answer-option-correct"]');
      await page.waitForTimeout(100);
    }

    await page.click('[data-testid="continue-button"]');

    // Skill 2: Color Discrimination (2 exercises)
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

    // Skill 3: Mental Rotation (2 exercises)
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

    // Skill 4: Visual Search (2 exercises)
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

    // Complete assessment
    await page.click('[data-testid="finish-assessment-button"]');

    // THEN: Should navigate to results page with skill scores
    await expect(page).toHaveURL(/\/assessment\/results/);

    // Verify skillScores in IndexedDB
    const assessmentData = await page.evaluate(async () => {
      const dbName = 'PuzzleTrainerDB';
      const storeName = 'assessments';

      return new Promise((resolve) => {
        const request = indexedDB.open(dbName);
        request.onsuccess = () => {
          const db = request.result;
          const transaction = db.transaction([storeName], 'readonly');
          const store = transaction.objectStore(storeName);
          const getAllRequest = store.getAll();

          getAllRequest.onsuccess = () => {
            const assessments = getAllRequest.result;
            const latestAssessment = assessments[assessments.length - 1];
            resolve(latestAssessment);
          };
        };
      });
    });

    // Verify Assessment entity has skillScores populated
    expect(assessmentData).toBeDefined();
    // @ts-ignore
    expect(assessmentData.skillScores).toBeDefined();
    // @ts-ignore
    expect(Object.keys(assessmentData.skillScores)).toHaveLength(4);

    // Verify all 4 skills have scores in 0-100 range
    // @ts-ignore
    const scores = assessmentData.skillScores;
    expect(scores['pattern-recognition']).toBeGreaterThanOrEqual(0);
    expect(scores['pattern-recognition']).toBeLessThanOrEqual(100);
    expect(scores['color-discrimination']).toBeGreaterThanOrEqual(0);
    expect(scores['color-discrimination']).toBeLessThanOrEqual(100);
    expect(scores['mental-rotation']).toBeGreaterThanOrEqual(0);
    expect(scores['mental-rotation']).toBeLessThanOrEqual(100);
    expect(scores['visual-search']).toBeGreaterThanOrEqual(0);
    expect(scores['visual-search']).toBeLessThanOrEqual(100);
  });

  test('[P1] should produce deterministic scores for identical responses', async ({
    page,
    context,
  }) => {
    // GIVEN: User completes assessment with specific responses
    await page.click('[data-testid="start-assessment-button"]');

    // Complete first assessment with consistent timing and accuracy
    const completeAssessmentWithFixedPerformance = async () => {
      // Pattern Recognition - Fragment Matching
      await page.click('[data-testid="start-exercise-button"]');
      for (let i = 0; i < 5; i++) {
        await page.waitForTimeout(3000); // Fixed response time
        await page.click('[data-testid="answer-option-correct"]');
      }
      await page.click('[data-testid="continue-button"]');

      // Pattern Recognition - Find the Piece
      await page.click('[data-testid="start-exercise-button"]');
      for (let i = 0; i < 5; i++) {
        await page.waitForTimeout(3000);
        await page.click('[data-testid="answer-option-correct"]');
      }
      await page.click('[data-testid="continue-button"]');

      // Skip other skills for brevity (test pattern established)
      await page.click('[data-testid="skip-to-results-button"]');
    };

    await completeAssessmentWithFixedPerformance();

    // Get first assessment scores
    const firstAssessmentScores = await page.evaluate(async () => {
      const dbName = 'PuzzleTrainerDB';
      const storeName = 'assessments';

      return new Promise((resolve) => {
        const request = indexedDB.open(dbName);
        request.onsuccess = () => {
          const db = request.result;
          const transaction = db.transaction([storeName], 'readonly');
          const store = transaction.objectStore(storeName);
          const getAllRequest = store.getAll();

          getAllRequest.onsuccess = () => {
            const assessments = getAllRequest.result;
            const latestAssessment = assessments[assessments.length - 1];
            // @ts-ignore
            resolve(latestAssessment.skillScores);
          };
        };
      });
    });

    // WHEN: User completes second assessment with identical responses
    await page.goto('/assessment');
    await page.click('[data-testid="start-assessment-button"]');
    await completeAssessmentWithFixedPerformance();

    // Get second assessment scores
    const secondAssessmentScores = await page.evaluate(async () => {
      const dbName = 'PuzzleTrainerDB';
      const storeName = 'assessments';

      return new Promise((resolve) => {
        const request = indexedDB.open(dbName);
        request.onsuccess = () => {
          const db = request.result;
          const transaction = db.transaction([storeName], 'readonly');
          const store = transaction.objectStore(storeName);
          const getAllRequest = store.getAll();

          getAllRequest.onsuccess = () => {
            const assessments = getAllRequest.result;
            const latestAssessment = assessments[assessments.length - 1];
            // @ts-ignore
            resolve(latestAssessment.skillScores);
          };
        };
      });
    });

    // THEN: Scores should be identical
    expect(firstAssessmentScores).toEqual(secondAssessmentScores);
  });

  test('[P2] should reflect performance differences in scores', async ({
    page,
  }) => {
    // GIVEN: User completes assessment with high accuracy
    await page.click('[data-testid="start-assessment-button"]');

    // High accuracy performance
    await page.click('[data-testid="start-exercise-button"]');
    for (let i = 0; i < 5; i++) {
      await page.click('[data-testid="answer-option-correct"]');
      await page.waitForTimeout(50);
    }
    await page.click('[data-testid="skip-to-results-button"]');

    const highAccuracyScores = await page.evaluate(async () => {
      const dbName = 'PuzzleTrainerDB';
      const storeName = 'assessments';

      return new Promise((resolve) => {
        const request = indexedDB.open(dbName);
        request.onsuccess = () => {
          const db = request.result;
          const transaction = db.transaction([storeName], 'readonly');
          const store = transaction.objectStore(storeName);
          const getAllRequest = store.getAll();

          getAllRequest.onsuccess = () => {
            const assessments = getAllRequest.result;
            const latestAssessment = assessments[assessments.length - 1];
            // @ts-ignore - IndexedDB result type
            resolve(Number(latestAssessment.skillScores['pattern-recognition']));
          };
        };
      });
    });

    // WHEN: User completes second assessment with low accuracy
    await page.goto('/assessment');
    await page.click('[data-testid="start-assessment-button"]');

    await page.click('[data-testid="start-exercise-button"]');
    for (let i = 0; i < 5; i++) {
      if (i % 2 === 0) {
        await page.click('[data-testid="answer-option-correct"]');
      } else {
        await page.click('[data-testid="answer-option-incorrect"]');
      }
      await page.waitForTimeout(50);
    }
    await page.click('[data-testid="skip-to-results-button"]');

    const lowAccuracyScores = await page.evaluate(async () => {
      const dbName = 'PuzzleTrainerDB';
      const storeName = 'assessments';

      return new Promise((resolve) => {
        const request = indexedDB.open(dbName);
        request.onsuccess = () => {
          const db = request.result;
          const transaction = db.transaction([storeName], 'readonly');
          const store = transaction.objectStore(storeName);
          const getAllRequest = store.getAll();

          getAllRequest.onsuccess = () => {
            const assessments = getAllRequest.result;
            const latestAssessment = assessments[assessments.length - 1];
            // @ts-ignore - IndexedDB result type
            resolve(Number(latestAssessment.skillScores['pattern-recognition']));
          };
        };
      });
    });

    // THEN: High accuracy should have higher score
    expect(Number(highAccuracyScores)).toBeGreaterThan(Number(lowAccuracyScores));
  });
});
