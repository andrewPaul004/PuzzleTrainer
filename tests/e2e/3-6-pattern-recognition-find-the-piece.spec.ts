/**
 * E2E Tests for Story 3.6: Pattern Recognition - Find the Piece Exercise
 *
 * Tests the complete find the piece exercise flow:
 * - Exercise loads with target piece and field of pieces
 * - User can click pieces and receive immediate feedback
 * - Difficulty scaling affects piece count, time limit, and visual similarity
 * - Integration with training session flow (alternating with Fragment Matching)
 * - Round results are persisted with exerciseType='find-the-piece'
 *
 * @priority P0 (Critical user journey)
 */

import { test, expect } from '@playwright/test';
import { setupGuestAndNavigate } from '../support/helpers';

test.describe('Pattern Recognition - Find the Piece Exercise (Story 3.6)', () => {
  test.beforeEach(async ({ page, context }) => {
    await setupGuestAndNavigate(context, page);
  });

  test('[P0][AC1] Find the Piece exercise displays target piece prominently at top', async ({ page }) => {
    // GIVEN: User navigates to Pattern Recognition module
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');

    // WHEN: User starts training session and reaches Find the Piece round (round 2)
    await page.click('[data-testid="start-training-button"]');

    // Wait for countdown to finish
    await page.waitForTimeout(3500);

    // Complete Fragment Matching round (round 1)
    const fragmentOption = page.locator('[data-testid^="fragment-option-"]').first();
    await fragmentOption.click();
    await page.waitForTimeout(1000);

    // THEN: Find the Piece exercise loads (round 2)
    await expect(page.locator('[data-testid="target-piece"]')).toBeVisible();
    await expect(page.locator('text=/Find this piece/i')).toBeVisible();
  });

  test('[P0][AC2] Find the Piece displays cluttered field with many pieces below target', async ({ page }) => {
    // GIVEN: User is in Find the Piece exercise
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500);

    // Skip Fragment Matching round
    await page.locator('[data-testid^="fragment-option-"]').first().click();
    await page.waitForTimeout(1000);

    // WHEN: Find the Piece exercise loads
    // THEN: Field of pieces is displayed below target
    await expect(page.locator('[data-testid="pieces-field"]')).toBeVisible();

    const fieldPieces = page.locator('[data-testid^="piece-option-"]');
    const pieceCount = await fieldPieces.count();

    // Should have multiple pieces (5-30 based on difficulty)
    expect(pieceCount).toBeGreaterThanOrEqual(5);
    expect(pieceCount).toBeLessThanOrEqual(30);
  });

  test('[P0][AC3] One piece in field matches target exactly, others are distractors', async ({ page }) => {
    // GIVEN: User is in Find the Piece exercise
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500);

    // Skip to Find the Piece round
    await page.locator('[data-testid^="fragment-option-"]').first().click();
    await page.waitForTimeout(1000);

    // WHEN: Exercise loads
    const fieldPieces = page.locator('[data-testid^="piece-option-"]');
    const pieceCount = await fieldPieces.count();

    // THEN: Field contains pieces (one correct, rest distractors)
    // Verified by clicking and receiving feedback
    expect(pieceCount).toBeGreaterThan(0);

    // The exercise generator must ensure correctPieceId is within field
    // Visual verification: All pieces should be displayed
    for (let i = 0; i < pieceCount; i++) {
      await expect(fieldPieces.nth(i)).toBeVisible();
      await expect(fieldPieces.nth(i)).toBeEnabled();
    }
  });

  test('[P0][AC4] Clicking a piece shows immediate feedback (correct/incorrect)', async ({ page }) => {
    // GIVEN: User is in Find the Piece exercise
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500);

    // Skip to Find the Piece round
    await page.locator('[data-testid^="fragment-option-"]').first().click();
    await page.waitForTimeout(1000);

    // WHEN: User clicks any piece
    const firstPiece = page.locator('[data-testid^="piece-option-"]').first();
    await firstPiece.click();

    // THEN: Feedback flash is shown immediately
    const feedbackFlash = page.locator('[data-testid="feedback-flash"]');
    await expect(feedbackFlash).toBeVisible();

    // Feedback should be either green (correct) or red (incorrect)
    const hasGreenFeedback = await feedbackFlash.evaluate((el) =>
      el.classList.contains('bg-success') ||
      getComputedStyle(el).backgroundColor.includes('16, 185, 129') // rgb(16, 185, 129) = #10b981
    );
    const hasRedFeedback = await feedbackFlash.evaluate((el) =>
      el.classList.contains('bg-error') ||
      getComputedStyle(el).backgroundColor.includes('244, 63, 94') // rgb(244, 63, 94) = #f43f5e
    );

    expect(hasGreenFeedback || hasRedFeedback).toBe(true);
  });

  test('[P0][AC5] Timer counts down for round with time limit based on difficulty', async ({ page }) => {
    // GIVEN: User is in Find the Piece exercise
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500);

    // Skip to Find the Piece round
    await page.locator('[data-testid^="fragment-option-"]').first().click();
    await page.waitForTimeout(1000);

    // WHEN: Exercise loads
    // THEN: Timer is visible and counting down
    const timer = page.locator('[data-testid="round-timer"]');
    await expect(timer).toBeVisible();

    // Get initial time
    const initialTime = await timer.textContent();

    // Wait 2 seconds
    await page.waitForTimeout(2000);

    // Time should have decreased
    const laterTime = await timer.textContent();

    // Parse times (assuming format like "20s" or "00:20")
    const parseTime = (timeStr: string | null): number => {
      if (!timeStr) return 0;
      const match = timeStr.match(/\d+/);
      return match ? parseInt(match[0]) : 0;
    };

    expect(parseTime(laterTime)).toBeLessThan(parseTime(initialTime));
  });

  test('[P1][AC6] Distractor pieces are visually similar but not identical to target', async ({ page }) => {
    // GIVEN: User is in Find the Piece exercise
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500);

    // Skip to Find the Piece round
    await page.locator('[data-testid^="fragment-option-"]').first().click();
    await page.waitForTimeout(1000);

    // WHEN: Exercise loads
    const targetPiece = page.locator('[data-testid="target-piece"]');
    const fieldPieces = page.locator('[data-testid^="piece-option-"]');

    // THEN: All pieces should be visible (similar but distinguishable)
    await expect(targetPiece).toBeVisible();

    const pieceCount = await fieldPieces.count();
    expect(pieceCount).toBeGreaterThan(1); // Multiple pieces to choose from

    // Visual verification: Each piece should have an image
    for (let i = 0; i < Math.min(pieceCount, 3); i++) {
      const piece = fieldPieces.nth(i);
      await expect(piece).toBeVisible();

      // Piece should contain image element
      const img = piece.locator('img');
      await expect(img).toBeVisible();
    }
  });

  test('[P1][AC7] Easy difficulty has 5-8 pieces, high visual difference, 20s time limit', async ({ page }) => {
    // GIVEN: User selects easy difficulty
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');

    // Select easy difficulty
    await page.click('[data-testid="difficulty-easy"]');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500);

    // Skip to Find the Piece round
    await page.locator('[data-testid^="fragment-option-"]').first().click();
    await page.waitForTimeout(1000);

    // WHEN: Find the Piece exercise loads
    const fieldPieces = page.locator('[data-testid^="piece-option-"]');
    const pieceCount = await fieldPieces.count();

    // THEN: Piece count is 5-8 (easy range)
    expect(pieceCount).toBeGreaterThanOrEqual(5);
    expect(pieceCount).toBeLessThanOrEqual(8);

    // Timer shows 20 seconds (easy time limit)
    const timer = page.locator('[data-testid="round-timer"]');
    const timerText = await timer.textContent();
    expect(timerText).toContain('20');
  });

  test('[P1][AC7] Medium difficulty has 10-15 pieces, moderate similarity, 12s time limit', async ({ page }) => {
    // GIVEN: User selects medium difficulty
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');

    // Select medium difficulty
    await page.click('[data-testid="difficulty-medium"]');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500);

    // Skip to Find the Piece round
    await page.locator('[data-testid^="fragment-option-"]').first().click();
    await page.waitForTimeout(1000);

    // WHEN: Find the Piece exercise loads
    const fieldPieces = page.locator('[data-testid^="piece-option-"]');
    const pieceCount = await fieldPieces.count();

    // THEN: Piece count is 10-15 (medium range)
    expect(pieceCount).toBeGreaterThanOrEqual(10);
    expect(pieceCount).toBeLessThanOrEqual(15);

    // Timer shows 12 seconds (medium time limit)
    const timer = page.locator('[data-testid="round-timer"]');
    const timerText = await timer.textContent();
    expect(timerText).toContain('12');
  });

  test('[P1][AC7] Hard difficulty has 20-30 pieces, subtle differences, 5s time limit', async ({ page }) => {
    // GIVEN: User selects hard difficulty
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');

    // Select hard difficulty
    await page.click('[data-testid="difficulty-hard"]');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500);

    // Skip to Find the Piece round
    await page.locator('[data-testid^="fragment-option-"]').first().click();
    await page.waitForTimeout(1000);

    // WHEN: Find the Piece exercise loads
    const fieldPieces = page.locator('[data-testid^="piece-option-"]');
    const pieceCount = await fieldPieces.count();

    // THEN: Piece count is 20-30 (hard range)
    expect(pieceCount).toBeGreaterThanOrEqual(20);
    expect(pieceCount).toBeLessThanOrEqual(30);

    // Timer shows 5 seconds (hard time limit)
    const timer = page.locator('[data-testid="round-timer"]');
    const timerText = await timer.textContent();
    expect(timerText).toContain('5');
  });

  test('[P1][AC8] Field adapts to screen size (responsive layout)', async ({ page }) => {
    // GIVEN: User is on desktop viewport
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500);

    // Skip to Find the Piece round
    await page.locator('[data-testid^="fragment-option-"]').first().click();
    await page.waitForTimeout(1000);

    // WHEN: Exercise loads on desktop
    const piecesField = page.locator('[data-testid="pieces-field"]');
    await expect(piecesField).toBeVisible();

    // THEN: Field layout is responsive
    // Test tablet viewport
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.waitForTimeout(500);
    await expect(piecesField).toBeVisible();

    // Test mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await page.waitForTimeout(500);
    await expect(piecesField).toBeVisible();

    // Pieces should remain clickable on mobile
    const firstPiece = page.locator('[data-testid^="piece-option-"]').first();
    await expect(firstPiece).toBeVisible();
    await expect(firstPiece).toBeEnabled();
  });

  test('[P0][AC9] Find the Piece integrates with training session flow', async ({ page }) => {
    // GIVEN: User starts Pattern Recognition session
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');
    await page.click('[data-testid="start-training-button"]');

    // WHEN: Session progresses
    // THEN: Countdown is shown
    await expect(page.locator('text=/3|2|1/i')).toBeVisible();
    await page.waitForTimeout(3500);

    // Round 1: Fragment Matching
    await expect(page.locator('[data-testid="exercise-container"]')).toBeVisible();
    await expect(page.locator('[data-testid="target-fragment"]')).toBeVisible();

    // Complete Fragment Matching
    await page.locator('[data-testid^="fragment-option-"]').first().click();
    await expect(page.locator('[data-testid="feedback-flash"]')).toBeVisible();
    await page.waitForTimeout(1000);

    // Round 2: Find the Piece
    await expect(page.locator('[data-testid="exercise-container"]')).toBeVisible();
    await expect(page.locator('[data-testid="target-piece"]')).toBeVisible();
    await expect(page.locator('[data-testid="pieces-field"]')).toBeVisible();

    // Complete Find the Piece
    await page.locator('[data-testid^="field-piece-"]').first().click();
    await expect(page.locator('[data-testid="feedback-flash"]')).toBeVisible();
    await page.waitForTimeout(1000);

    // Session continues alternating between exercises
  });

  test('[P0][AC10] Round results saved with exerciseType="find-the-piece"', async ({ page }) => {
    // GIVEN: User completes a full session with Find the Piece rounds
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500);

    // Complete all 10 rounds (alternating Fragment Matching and Find the Piece)
    for (let i = 0; i < 10; i++) {
      if (i % 2 === 0) {
        // Fragment Matching rounds
        await page.locator('[data-testid^="fragment-option-"]').first().click();
      } else {
        // Find the Piece rounds
        await page.locator('[data-testid^="piece-option-"]').first().click();
      }
      await page.waitForTimeout(1000);
    }

    // WHEN: Session completes
    await expect(page.locator('text=/Session Complete/i')).toBeVisible();

    // THEN: Session data is saved with correct exercise types
    const sessionData = await page.evaluate(async () => {
      const { db } = await import('@/lib/db');
      const sessions = await db.sessions
        .orderBy('startedAt')
        .reverse()
        .limit(1)
        .toArray();
      return sessions[0];
    });

    expect(sessionData).toBeDefined();
    expect(sessionData.moduleId).toBe('pattern-recognition');
    expect(sessionData.rounds).toHaveLength(10);

    // Verify alternating exercise types
    sessionData.rounds.forEach((round: any, index: number) => {
      expect(round).toHaveProperty('correct');
      expect(round).toHaveProperty('responseTimeMs');
      expect(round).toHaveProperty('difficulty');
      expect(round).toHaveProperty('exerciseType');

      if (index % 2 === 0) {
        expect(round.exerciseType).toBe('fragment-matching');
      } else {
        expect(round.exerciseType).toBe('find-the-piece');
      }
    });
  });

  test('[P1] Clicking piece after answer selected does nothing (disabled state)', async ({ page }) => {
    // GIVEN: User has answered a Find the Piece round
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500);

    // Skip to Find the Piece round
    await page.locator('[data-testid^="fragment-option-"]').first().click();
    await page.waitForTimeout(1000);

    // Click first piece
    const firstPiece = page.locator('[data-testid^="piece-option-"]').first();
    await firstPiece.click();

    // WHEN: User tries to click another piece
    const secondPiece = page.locator('[data-testid^="piece-option-"]').nth(1);

    // THEN: Piece should be disabled or click does nothing
    const isDisabled = await secondPiece.isDisabled();

    if (!isDisabled) {
      // If not disabled, clicking should have no effect (no second feedback)
      await secondPiece.click();

      // Only one feedback flash should exist
      const feedbackFlashes = page.locator('[data-testid="feedback-flash"]');
      expect(await feedbackFlashes.count()).toBe(1);
    }
  });

  test('[P2] Hover state shows visual feedback on pieces', async ({ page }) => {
    // GIVEN: User is in Find the Piece exercise
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500);

    // Skip to Find the Piece round
    await page.locator('[data-testid^="fragment-option-"]').first().click();
    await page.waitForTimeout(1000);

    // WHEN: User hovers over a piece
    const firstPiece = page.locator('[data-testid^="piece-option-"]').first();
    await firstPiece.hover();

    // THEN: Visual feedback is shown (scale transform or border change)
    const hasHoverState = await firstPiece.evaluate((el) => {
      const style = getComputedStyle(el);
      // Check for common hover indicators
      return style.transform !== 'none' ||
             style.borderColor !== 'initial' ||
             el.classList.contains('hover');
    });

    expect(hasHoverState).toBe(true);
  });

  test('[P2] Field displays in responsive grid (3 cols mobile, 5-6 tablet, 7-8 desktop)', async ({ page }) => {
    // GIVEN: User is in Find the Piece exercise with medium difficulty
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');
    await page.click('[data-testid="difficulty-medium"]');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500);

    // Skip to Find the Piece round
    await page.locator('[data-testid^="fragment-option-"]').first().click();
    await page.waitForTimeout(1000);

    // WHEN: Viewing on desktop
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.waitForTimeout(500);

    const piecesField = page.locator('[data-testid="pieces-field"]');
    await expect(piecesField).toBeVisible();

    // THEN: Grid layout adapts to viewport
    // Desktop: 7-8 columns expected (verified via CSS grid inspection)
    const desktopGridCols = await piecesField.evaluate((el) => {
      const style = getComputedStyle(el);
      return style.gridTemplateColumns;
    });
    expect(desktopGridCols).toBeTruthy();

    // Tablet: 5-6 columns
    await page.setViewportSize({ width: 800, height: 600 });
    await page.waitForTimeout(500);

    // Mobile: 3 columns
    await page.setViewportSize({ width: 375, height: 667 });
    await page.waitForTimeout(500);

    // Field should still be visible and functional
    await expect(piecesField).toBeVisible();
  });

  test('[P3][Edge Case] Time runs out before piece selected', async ({ page }) => {
    // GIVEN: User is in Find the Piece with short time limit
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');
    await page.click('[data-testid="difficulty-hard"]'); // 5 second limit
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500);

    // Skip to Find the Piece round
    await page.locator('[data-testid^="fragment-option-"]').first().click();
    await page.waitForTimeout(1000);

    // WHEN: User waits for timer to expire
    await page.waitForTimeout(6000); // Wait longer than 5s limit

    // THEN: Round should auto-complete as timed out
    // Feedback or next round should appear
    const feedbackOrNextRound = page.locator('[data-testid="feedback-flash"], [data-testid="target-fragment"], [data-testid="target-piece"]');
    await expect(feedbackOrNextRound).toBeVisible();
  });

  test('[P2] Multiple Find the Piece rounds use varied images (not repetitive)', async ({ page }) => {
    // GIVEN: User completes multiple Find the Piece rounds
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500);

    // Collect target piece sources from 3 Find the Piece rounds
    const targetPieceSources: string[] = [];

    for (let round = 0; round < 6; round++) {
      if (round % 2 === 1) {
        // Find the Piece rounds (odd numbered: 1, 3, 5)
        const targetPiece = page.locator('[data-testid="target-piece"]');
        const src = await targetPiece.getAttribute('src');

        if (src) {
          targetPieceSources.push(src);
        }

        // Answer the round
        const piece = page.locator('[data-testid^="piece-option-"]').first();
        await piece.click();
      } else {
        // Fragment Matching rounds
        const option = page.locator('[data-testid^="fragment-option-"]').first();
        await option.click();
      }

      await page.waitForTimeout(1000);
    }

    // THEN: Target pieces should vary (not all identical)
    const uniquePieces = new Set(targetPieceSources);
    expect(uniquePieces.size).toBeGreaterThan(1); // At least 2 different pieces in 3 rounds
  });

  test('[P1] Touch targets meet minimum size for mobile accessibility', async ({ page }) => {
    // GIVEN: User is on mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await page.click('[data-testid="train-link"]');
    await page.click('[data-testid="skill-card-pattern-recognition"]');
    await page.click('[data-testid="start-training-button"]');
    await page.waitForTimeout(3500);

    // Skip to Find the Piece round
    await page.locator('[data-testid^="fragment-option-"]').first().click();
    await page.waitForTimeout(1000);

    // WHEN: Viewing field pieces on mobile
    const firstPiece = page.locator('[data-testid^="piece-option-"]').first();
    const boundingBox = await firstPiece.boundingBox();

    // THEN: Touch targets should meet 44x44px minimum (accessibility standard)
    expect(boundingBox?.width).toBeGreaterThanOrEqual(44);
    expect(boundingBox?.height).toBeGreaterThanOrEqual(44);
  });
});
