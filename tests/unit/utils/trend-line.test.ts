/**
 * Unit Tests: Trend Line Calculation (Linear Regression)
 * Tests linear regression algorithm for trend line overlay on skill graphs
 *
 * ATDD Phase: RED (Write Failing Tests First)
 * These tests define the expected behavior before implementation
 */

import { describe, it, expect } from 'vitest';
import {
  linearRegression,
  calculateTrendLine,
  type GraphDataPoint,
} from '@/lib/utils/trend-line';

describe('trend-line utilities', () => {
  describe('linearRegression', () => {
    it('[P1] should calculate positive slope for improving scores', () => {
      // GIVEN: Improving scores over time (positive trend)
      const xValues = [0, 1, 2, 3, 4]; // Index (time)
      const yValues = [50, 60, 70, 80, 90]; // Scores increasing

      // WHEN: Calculating linear regression
      const result = linearRegression(xValues, yValues);

      // THEN: Slope should be positive (upward trend)
      expect(result.slope).toBeGreaterThan(0);

      // AND: Slope should be approximately 10 (increase of 10 per session)
      expect(result.slope).toBeCloseTo(10, 1);

      // AND: Intercept should be approximately 50 (starting score)
      expect(result.intercept).toBeCloseTo(50, 1);
    });

    it('[P1] should calculate negative slope for declining scores', () => {
      // GIVEN: Declining scores over time (negative trend)
      const xValues = [0, 1, 2, 3, 4];
      const yValues = [90, 80, 70, 60, 50]; // Scores decreasing

      // WHEN: Calculating linear regression
      const result = linearRegression(xValues, yValues);

      // THEN: Slope should be negative (downward trend)
      expect(result.slope).toBeLessThan(0);

      // AND: Slope should be approximately -10
      expect(result.slope).toBeCloseTo(-10, 1);

      // AND: Intercept should be approximately 90 (starting score)
      expect(result.intercept).toBeCloseTo(90, 1);
    });

    it('[P1] should calculate zero slope for flat line (same Y values)', () => {
      // GIVEN: Consistent scores (no improvement or decline)
      const xValues = [0, 1, 2, 3, 4];
      const yValues = [75, 75, 75, 75, 75]; // Flat line

      // WHEN: Calculating linear regression
      const result = linearRegression(xValues, yValues);

      // THEN: Slope should be 0 (no trend)
      expect(result.slope).toBe(0);

      // AND: Intercept should be 75 (the constant value)
      expect(result.intercept).toBe(75);
    });

    it('[P1] should calculate correct slope and intercept for standard data', () => {
      // GIVEN: Standard dataset with known linear relationship
      // y = 2x + 10 (slope=2, intercept=10)
      const xValues = [1, 2, 3, 4, 5];
      const yValues = [12, 14, 16, 18, 20]; // y = 2x + 10

      // WHEN: Calculating linear regression
      const result = linearRegression(xValues, yValues);

      // THEN: Slope should be exactly 2
      expect(result.slope).toBeCloseTo(2, 5); // High precision

      // AND: Intercept should be exactly 10
      expect(result.intercept).toBeCloseTo(10, 5);
    });

    it('[P2] should handle 2 data points (minimum for line)', () => {
      // GIVEN: Only 2 data points
      const xValues = [0, 1];
      const yValues = [50, 70]; // Slope = 20

      // WHEN: Calculating linear regression
      const result = linearRegression(xValues, yValues);

      // THEN: Should calculate valid slope
      expect(result.slope).toBe(20);

      // AND: Should calculate valid intercept
      expect(result.intercept).toBe(50);
    });

    it('[P2] should handle non-sequential X values', () => {
      // GIVEN: X values with gaps
      const xValues = [1, 3, 5, 7, 9];
      const yValues = [10, 20, 30, 40, 50]; // Linear relationship

      // WHEN: Calculating linear regression
      const result = linearRegression(xValues, yValues);

      // THEN: Should calculate correct slope (rise/run = 10/2 = 5)
      expect(result.slope).toBeCloseTo(5, 5);

      // AND: Should calculate correct intercept
      expect(result.intercept).toBeCloseTo(5, 5); // y = 5x + 5
    });

    it('[P2] should handle noisy data (not perfect line)', () => {
      // GIVEN: Noisy data with general upward trend
      const xValues = [0, 1, 2, 3, 4];
      const yValues = [52, 58, 73, 79, 91]; // Noisy but generally increasing

      // WHEN: Calculating linear regression
      const result = linearRegression(xValues, yValues);

      // THEN: Slope should be positive (upward trend despite noise)
      expect(result.slope).toBeGreaterThan(0);

      // AND: Slope should be approximately 10 (average increase)
      expect(result.slope).toBeCloseTo(10, 0); // Lower precision due to noise
    });

    it('[P3] should handle vertical line edge case (all same X)', () => {
      // GIVEN: All X values are the same (vertical line - undefined slope)
      const xValues = [5, 5, 5, 5, 5];
      const yValues = [10, 20, 30, 40, 50];

      // WHEN: Calculating linear regression
      const result = linearRegression(xValues, yValues);

      // THEN: Slope should be 0 (denominator is 0, handle gracefully)
      expect(result.slope).toBe(0);

      // AND: Intercept should be mean of Y values
      expect(result.intercept).toBe(30); // Mean of 10, 20, 30, 40, 50
    });
  });

  describe('calculateTrendLine', () => {
    it('[P1] should generate trend line for improving skill scores (5 sessions)', () => {
      // GIVEN: 5 data points showing improvement
      const dataPoints: GraphDataPoint[] = [
        { date: '2025-01-11', dateLabel: 'Jan 11', value: 50, sessionId: 's1' },
        { date: '2025-01-12', dateLabel: 'Jan 12', value: 60, sessionId: 's2' },
        { date: '2025-01-13', dateLabel: 'Jan 13', value: 70, sessionId: 's3' },
        { date: '2025-01-14', dateLabel: 'Jan 14', value: 80, sessionId: 's4' },
        { date: '2025-01-15', dateLabel: 'Jan 15', value: 90, sessionId: 's5' },
      ];

      // WHEN: Calculating trend line
      const trendLine = calculateTrendLine(dataPoints);

      // THEN: Should return 5 data points matching original X values
      expect(trendLine).toHaveLength(5);

      // AND: Each trend point should have trendValue property
      expect(trendLine[0]).toHaveProperty('trendValue');
      expect(trendLine[4]).toHaveProperty('trendValue');

      // AND: Trend values should form upward line (positive slope)
      expect(trendLine[4].trendValue).toBeGreaterThan(trendLine[0].trendValue!);

      // AND: Trend values should be approximately linear (close to y = 10x + 50)
      expect(trendLine[0].trendValue).toBeCloseTo(50, 1);
      expect(trendLine[2].trendValue).toBeCloseTo(70, 1); // Midpoint
      expect(trendLine[4].trendValue).toBeCloseTo(90, 1);
    });

    it('[P1] should generate trend line for declining skill scores (5 sessions)', () => {
      // GIVEN: 5 data points showing decline
      const dataPoints: GraphDataPoint[] = [
        { date: '2025-01-11', dateLabel: 'Jan 11', value: 90, sessionId: 's1' },
        { date: '2025-01-12', dateLabel: 'Jan 12', value: 80, sessionId: 's2' },
        { date: '2025-01-13', dateLabel: 'Jan 13', value: 70, sessionId: 's3' },
        { date: '2025-01-14', dateLabel: 'Jan 14', value: 60, sessionId: 's4' },
        { date: '2025-01-15', dateLabel: 'Jan 15', value: 50, sessionId: 's5' },
      ];

      // WHEN: Calculating trend line
      const trendLine = calculateTrendLine(dataPoints);

      // THEN: Should return 5 data points
      expect(trendLine).toHaveLength(5);

      // AND: Trend values should form downward line (negative slope)
      expect(trendLine[4].trendValue).toBeLessThan(trendLine[0].trendValue!);

      // AND: Trend values should be approximately linear (close to y = -10x + 90)
      expect(trendLine[0].trendValue).toBeCloseTo(90, 1);
      expect(trendLine[4].trendValue).toBeCloseTo(50, 1);
    });

    it('[P1] should handle minimum valid case (2 data points)', () => {
      // GIVEN: 2 data points (minimum for line)
      const dataPoints: GraphDataPoint[] = [
        { date: '2025-01-14', dateLabel: 'Jan 14', value: 50, sessionId: 's1' },
        { date: '2025-01-15', dateLabel: 'Jan 15', value: 70, sessionId: 's2' },
      ];

      // WHEN: Calculating trend line
      const trendLine = calculateTrendLine(dataPoints);

      // THEN: Should return 2 trend points
      expect(trendLine).toHaveLength(2);

      // AND: Trend line should match actual values (perfect fit)
      expect(trendLine[0].trendValue).toBeCloseTo(50, 1);
      expect(trendLine[1].trendValue).toBeCloseTo(70, 1);
    });

    it('[P2] should return empty array for single data point', () => {
      // GIVEN: Only 1 data point (can't draw line)
      const dataPoints: GraphDataPoint[] = [
        { date: '2025-01-15', dateLabel: 'Jan 15', value: 75, sessionId: 's1' },
      ];

      // WHEN: Calculating trend line
      const trendLine = calculateTrendLine(dataPoints);

      // THEN: Should return empty array (not enough points)
      expect(trendLine).toEqual([]);
    });

    it('[P2] should return empty array for zero data points', () => {
      // GIVEN: No data points
      const dataPoints: GraphDataPoint[] = [];

      // WHEN: Calculating trend line
      const trendLine = calculateTrendLine(dataPoints);

      // THEN: Should return empty array
      expect(trendLine).toEqual([]);
    });

    it('[P2] should handle noisy data and smooth to best fit line', () => {
      // GIVEN: Noisy data with general upward trend
      const dataPoints: GraphDataPoint[] = [
        { date: '2025-01-11', dateLabel: 'Jan 11', value: 52, sessionId: 's1' },
        { date: '2025-01-12', dateLabel: 'Jan 12', value: 58, sessionId: 's2' },
        { date: '2025-01-13', dateLabel: 'Jan 13', value: 73, sessionId: 's3' },
        { date: '2025-01-14', dateLabel: 'Jan 14', value: 79, sessionId: 's4' },
        { date: '2025-01-15', dateLabel: 'Jan 15', value: 91, sessionId: 's5' },
      ];

      // WHEN: Calculating trend line
      const trendLine = calculateTrendLine(dataPoints);

      // THEN: Trend line should smooth out noise
      expect(trendLine).toHaveLength(5);

      // AND: First trend value should be close to 52 but may differ due to regression
      expect(trendLine[0].trendValue).toBeCloseTo(52, 5);

      // AND: Last trend value should be close to 91 but may differ
      expect(trendLine[4].trendValue).toBeCloseTo(91, 5);

      // AND: Trend line should be monotonically increasing (positive slope)
      for (let i = 1; i < trendLine.length; i++) {
        expect(trendLine[i].trendValue).toBeGreaterThan(trendLine[i - 1].trendValue!);
      }
    });

    it('[P2] should preserve original data point properties', () => {
      // GIVEN: Data points with additional properties
      const dataPoints: GraphDataPoint[] = [
        { date: '2025-01-14', dateLabel: 'Thu', value: 60, sessionId: 's1', sessionCount: 1 },
        { date: '2025-01-15', dateLabel: 'Fri', value: 80, sessionId: 's2', sessionCount: 1 },
      ];

      // WHEN: Calculating trend line
      const trendLine = calculateTrendLine(dataPoints);

      // THEN: Original properties should be preserved
      expect(trendLine[0].date).toBe('2025-01-14');
      expect(trendLine[0].dateLabel).toBe('Thu');
      expect(trendLine[0].value).toBe(60);
      expect(trendLine[0].sessionId).toBe('s1');

      // AND: trendValue should be added
      expect(trendLine[0]).toHaveProperty('trendValue');
      expect(trendLine[1]).toHaveProperty('trendValue');
    });

    it('[P3] should handle flat trend (all same Y values)', () => {
      // GIVEN: Consistent scores (flat line)
      const dataPoints: GraphDataPoint[] = [
        { date: '2025-01-11', dateLabel: 'Jan 11', value: 75, sessionId: 's1' },
        { date: '2025-01-12', dateLabel: 'Jan 12', value: 75, sessionId: 's2' },
        { date: '2025-01-13', dateLabel: 'Jan 13', value: 75, sessionId: 's3' },
      ];

      // WHEN: Calculating trend line
      const trendLine = calculateTrendLine(dataPoints);

      // THEN: All trend values should be 75 (horizontal line)
      expect(trendLine[0].trendValue).toBe(75);
      expect(trendLine[1].trendValue).toBe(75);
      expect(trendLine[2].trendValue).toBe(75);
    });
  });
});
