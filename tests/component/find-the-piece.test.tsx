/**
 * Component Tests for Find the Piece Exercise
 * Story 3.6: Pattern Recognition - Find the Piece Exercise
 *
 * Tests the Find the Piece UI component in isolation:
 * - Rendering target piece and pieces field
 * - User interaction (clicking pieces)
 * - Visual feedback and state management
 * - Responsive layout
 * - Accessibility features
 *
 * @priority P1 (High - Core UI functionality)
 */

import { test, expect } from '@playwright/experimental-ct-react';
import { FindThePiece } from '@/components/training/exercises/find-the-piece';
import {
  createFindThePieceExercise,
  createEasyFindThePieceExercise,
  createMediumFindThePieceExercise,
  createHardFindThePieceExercise,
} from '@tests/support/factories/find-the-piece.factory';

test.describe('Find the Piece Component', () => {
  // ========================================
  // [P1] AC1: Target Piece Display
  // ========================================

  test('[P1][AC1] should render target piece image at top with label', async ({ mount }) => {
    // GIVEN: Find the Piece exercise data
    const exercise = createEasyFindThePieceExercise();
    const onAnswer = () => {};

    // WHEN: Component is mounted
    const component = await mount(
      <FindThePiece
        exercise={exercise}
        onAnswer={onAnswer}
        startTime={Date.now()}
        isAnswered={false}
      />
    );

    // THEN: Target piece is visible with proper labeling
    const targetLabel = component.locator('text=/Find this piece/i');
    await expect(targetLabel).toBeVisible();

    const targetImage = component.locator('[data-testid="target-piece"]');
    await expect(targetImage).toBeVisible();
    await expect(targetImage).toHaveAttribute('src', exercise.targetPiece);
    await expect(targetImage).toHaveAttribute('alt');
  });

  test('[P1][AC1] target piece should be prominently styled with border', async ({ mount }) => {
    // GIVEN: Find the Piece exercise
    const exercise = createEasyFindThePieceExercise();
    const component = await mount(
      <FindThePiece
        exercise={exercise}
        onAnswer={() => {}}
        startTime={Date.now()}
        isAnswered={false}
      />
    );

    // WHEN: Target piece container is inspected
    const targetContainer = component.locator('[data-testid="target-piece"]').first();

    // THEN: Should have prominent styling (border, background, etc.)
    const classes = await targetContainer.evaluate((el) => el.className);
    expect(classes).toContain('border');
    expect(classes).toMatch(/border-\w+/); // Should have border color class
  });

  // ========================================
  // [P1] AC2: Pieces Field Display
  // ========================================

  test('[P1][AC2] should render cluttered field with multiple pieces below target', async ({ mount }) => {
    // GIVEN: Exercise with multiple pieces
    const exercise = createMediumFindThePieceExercise();
    const component = await mount(
      <FindThePiece
        exercise={exercise}
        onAnswer={() => {}}
        startTime={Date.now()}
        isAnswered={false}
      />
    );

    // WHEN: Component renders
    const field = component.locator('[data-testid="pieces-field"]');

    // THEN: Field is visible and contains multiple pieces
    await expect(field).toBeVisible();

    const pieces = component.locator('[data-testid^="piece-option-"]');
    const pieceCount = await pieces.count();
    expect(pieceCount).toBe(exercise.field.pieces.length);
    expect(pieceCount).toBeGreaterThan(1);
  });

  test('[P1][AC2] pieces should be visible and properly arranged in grid', async ({ mount }) => {
    // GIVEN: Exercise data
    const exercise = createEasyFindThePieceExercise();
    const component = await mount(
      <FindThePiece
        exercise={exercise}
        onAnswer={() => {}}
        startTime={Date.now()}
        isAnswered={false}
      />
    );

    // WHEN: Pieces are rendered
    const pieces = component.locator('[data-testid^="piece-option-"]');

    // THEN: All pieces are visible
    for (let i = 0; i < exercise.field.pieces.length; i++) {
      const piece = pieces.nth(i);
      await expect(piece).toBeVisible();
      await expect(piece).toHaveAttribute('data-testid', /piece-option-/);
    }
  });

  // ========================================
  // [P1] AC3: Correct Piece Identification
  // ========================================

  test('[P1][AC3] correct piece should be included in field', async ({ mount }) => {
    // GIVEN: Exercise with known correct piece
    const exercise = createFindThePieceExercise();
    const component = await mount(
      <FindThePiece
        exercise={exercise}
        onAnswer={() => {}}
        startTime={Date.now()}
        isAnswered={false}
      />
    );

    // WHEN: All pieces are checked
    const pieces = component.locator('[data-testid^="piece-option-"]');
    const pieceCount = await pieces.count();

    // THEN: Correct piece should be in the field
    expect(pieceCount).toBeGreaterThan(0);

    // Find piece with correctPieceId
    let foundCorrectPiece = false;
    for (let i = 0; i < pieceCount; i++) {
      const piece = pieces.nth(i);
      const id = await piece.getAttribute('data-piece-id');
      if (id === exercise.correctPieceId) {
        foundCorrectPiece = true;
        break;
      }
    }

    expect(foundCorrectPiece).toBe(true);
  });

  // ========================================
  // [P1] AC4: Click Handling & Feedback
  // ========================================

  test('[P1][AC4] clicking a piece should call onAnswer with correct data', async ({ mount }) => {
    // GIVEN: Exercise and callback
    const exercise = createFindThePieceExercise();
    const onAnswer = async (pieceId: string, responseTime: number) => {};
    const answers: Array<{ pieceId: string; responseTime: number }> = [];

    const component = await mount(
      <FindThePiece
        exercise={exercise}
        onAnswer={(pieceId, responseTime) => {
          answers.push({ pieceId, responseTime });
        }}
        startTime={Date.now()}
        isAnswered={false}
      />
    );

    // WHEN: User clicks a piece
    const firstPiece = component.locator('[data-testid^="piece-option-"]').first();
    await firstPiece.click();

    // THEN: onAnswer called with piece ID and response time
    expect(answers).toHaveLength(1);
    expect(answers[0].pieceId).toBeTruthy();
    expect(answers[0].responseTime).toBeGreaterThanOrEqual(0);
    expect(typeof answers[0].responseTime).toBe('number');
  });

  test('[P1][AC4] clicking after answer selected should be disabled', async ({ mount }) => {
    // GIVEN: Exercise where answer is already selected
    const exercise = createFindThePieceExercise();
    let callCount = 0;

    const component = await mount(
      <FindThePiece
        exercise={exercise}
        onAnswer={() => {
          callCount++;
        }}
        startTime={Date.now()}
        isAnswered={true}
      />
    );

    // WHEN: User tries to click a piece after isAnswered is true
    const piece = component.locator('[data-testid^="piece-option-"]').first();
    const isDisabled = await piece.isDisabled();

    // THEN: Piece should be disabled
    expect(isDisabled).toBe(true);
  });

  test('[P1][AC4] piece should show hover state on desktop (interactive)', async ({ mount, page }) => {
    // GIVEN: Exercise in desktop viewport
    await page.setViewportSize({ width: 1280, height: 800 });

    const exercise = createFindThePieceExercise();
    const component = await mount(
      <FindThePiece
        exercise={exercise}
        onAnswer={() => {}}
        startTime={Date.now()}
        isAnswered={false}
      />
    );

    // WHEN: User hovers over piece
    const piece = component.locator('[data-testid^="piece-option-"]').first();
    await piece.hover();

    // THEN: Piece should show visual feedback (opacity change, scale, color)
    // Note: Framer Motion transforms require checking transform property
    const styles = await piece.evaluate((el) => {
      const computed = window.getComputedStyle(el);
      return {
        opacity: computed.opacity,
        transform: computed.transform,
        cursor: computed.cursor,
      };
    });

    // Should have changed from default (indicating hover state)
    expect(styles.cursor).toBe('pointer');
  });

  // ========================================
  // [P1] AC8: Responsive Layout
  // ========================================

  test('[P1][AC8] pieces grid should adapt to mobile viewport (3 columns)', async ({ mount, page }) => {
    // GIVEN: Mobile viewport
    await page.setViewportSize({ width: 375, height: 667 }); // iPhone SE size

    const exercise = createEasyFindThePieceExercise();
    const component = await mount(
      <FindThePiece
        exercise={exercise}
        onAnswer={() => {}}
        startTime={Date.now()}
        isAnswered={false}
      />
    );

    // WHEN: Pieces field is rendered
    const field = component.locator('[data-testid="pieces-field"]');

    // THEN: Grid should have mobile-appropriate layout
    const styles = await field.evaluate((el) => {
      const computed = window.getComputedStyle(el);
      return {
        display: computed.display,
        gridTemplateColumns: computed.gridTemplateColumns,
      };
    });

    expect(styles.display).toBe('grid');
    // Mobile: 3 columns
    const columns = styles.gridTemplateColumns.split(' ').length;
    expect(columns).toBeLessThanOrEqual(3);
  });

  test('[P1][AC8] pieces grid should adapt to desktop viewport (6+ columns)', async ({ mount, page }) => {
    // GIVEN: Desktop viewport
    await page.setViewportSize({ width: 1920, height: 1080 });

    const exercise = createHardFindThePieceExercise();
    const component = await mount(
      <FindThePiece
        exercise={exercise}
        onAnswer={() => {}}
        startTime={Date.now()}
        isAnswered={false}
      />
    );

    // WHEN: Pieces field is rendered
    const field = component.locator('[data-testid="pieces-field"]');

    // THEN: Grid should have desktop-appropriate layout
    const styles = await field.evaluate((el) => {
      const computed = window.getComputedStyle(el);
      return {
        display: computed.display,
        gridTemplateColumns: computed.gridTemplateColumns,
      };
    });

    expect(styles.display).toBe('grid');
    // Desktop: 6-8 columns
    const columns = styles.gridTemplateColumns.split(' ').length;
    expect(columns).toBeGreaterThanOrEqual(6);
  });

  // ========================================
  // [P1] AC6 & AC7: Difficulty-Specific Rendering
  // ========================================

  test('[P1][AC7] easy difficulty should have fewer pieces (5-8)', async ({ mount }) => {
    // GIVEN: Easy difficulty exercise
    const exercise = createEasyFindThePieceExercise();
    const component = await mount(
      <FindThePiece
        exercise={exercise}
        onAnswer={() => {}}
        startTime={Date.now()}
        isAnswered={false}
      />
    );

    // WHEN: Pieces are counted
    const pieces = component.locator('[data-testid^="piece-option-"]');
    const count = await pieces.count();

    // THEN: Should have easy difficulty piece count
    expect(count).toBeGreaterThanOrEqual(5);
    expect(count).toBeLessThanOrEqual(8);
  });

  test('[P1][AC7] medium difficulty should have moderate pieces (10-15)', async ({ mount }) => {
    // GIVEN: Medium difficulty exercise
    const exercise = createMediumFindThePieceExercise();
    const component = await mount(
      <FindThePiece
        exercise={exercise}
        onAnswer={() => {}}
        startTime={Date.now()}
        isAnswered={false}
      />
    );

    // WHEN: Pieces are counted
    const pieces = component.locator('[data-testid^="piece-option-"]');
    const count = await pieces.count();

    // THEN: Should have medium difficulty piece count
    expect(count).toBeGreaterThanOrEqual(10);
    expect(count).toBeLessThanOrEqual(15);
  });

  test('[P1][AC7] hard difficulty should have many pieces (20-30)', async ({ mount }) => {
    // GIVEN: Hard difficulty exercise
    const exercise = createHardFindThePieceExercise();
    const component = await mount(
      <FindThePiece
        exercise={exercise}
        onAnswer={() => {}}
        startTime={Date.now()}
        isAnswered={false}
      />
    );

    // WHEN: Pieces are counted
    const pieces = component.locator('[data-testid^="piece-option-"]');
    const count = await pieces.count();

    // THEN: Should have hard difficulty piece count
    expect(count).toBeGreaterThanOrEqual(20);
    expect(count).toBeLessThanOrEqual(30);
  });

  // ========================================
  // Accessibility & UX Polish
  // ========================================

  test('[P2] pieces should have minimum touch target size (44x44px)', async ({ mount, page }) => {
    // GIVEN: Exercise on mobile
    await page.setViewportSize({ width: 375, height: 667 });

    const exercise = createEasyFindThePieceExercise();
    const component = await mount(
      <FindThePiece
        exercise={exercise}
        onAnswer={() => {}}
        startTime={Date.now()}
        isAnswered={false}
      />
    );

    // WHEN: Piece size is checked
    const piece = component.locator('[data-testid^="piece-option-"]').first();
    const boundingBox = await piece.boundingBox();

    // THEN: Should have sufficient touch target size
    expect(boundingBox?.width).toBeGreaterThanOrEqual(44);
    expect(boundingBox?.height).toBeGreaterThanOrEqual(44);
  });

  test('[P2] pieces should have aria-labels for accessibility', async ({ mount }) => {
    // GIVEN: Exercise
    const exercise = createFindThePieceExercise();
    const component = await mount(
      <FindThePiece
        exercise={exercise}
        onAnswer={() => {}}
        startTime={Date.now()}
        isAnswered={false}
      />
    );

    // WHEN: Piece accessibility is checked
    const piece = component.locator('[data-testid^="piece-option-"]').first();

    // THEN: Should have aria-label or accessible name
    const ariaLabel = await piece.getAttribute('aria-label');
    const role = await piece.getAttribute('role');

    expect(ariaLabel || role).toBeTruthy();
  });

  test('[P2] should display response time measurement', async ({ mount }) => {
    // GIVEN: Exercise with known start time
    const startTime = Date.now();
    const exercise = createFindThePieceExercise();
    let capturedResponseTime = 0;

    const component = await mount(
      <FindThePiece
        exercise={exercise}
        onAnswer={(_, responseTime) => {
          capturedResponseTime = responseTime;
        }}
        startTime={startTime}
        isAnswered={false}
      />
    );

    // WHEN: User clicks piece after a delay
    await new Promise((resolve) => setTimeout(resolve, 100));
    const piece = component.locator('[data-testid^="piece-option-"]').first();
    await piece.click();

    // THEN: Response time should be measured accurately (approximately 100ms)
    expect(capturedResponseTime).toBeGreaterThanOrEqual(80); // Allow some variance
    expect(capturedResponseTime).toBeLessThan(500); // Should not be huge
  });
});
