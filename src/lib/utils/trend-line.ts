/**
 * Trend Line Calculation Utilities
 * Implements linear regression for displaying trend lines on skill progress graphs
 *
 * @module trend-line
 */

/**
 * Data point interface matching trend-data.ts
 * Re-exported here for convenience
 */
export interface GraphDataPoint {
  date: string;
  dateLabel: string;
  value: number;
  sessionId?: string;
  sessionCount?: number;
  trendValue?: number;
}

/**
 * Linear regression result containing slope and intercept
 * For the equation: y = mx + b
 */
export interface LinearRegressionResult {
  /** Slope (m) - rate of change */
  slope: number;
  /** Y-intercept (b) - starting value when x=0 */
  intercept: number;
}

/**
 * Calculate linear regression (best fit line) for a dataset
 * Uses least squares method to find the line that minimizes squared distances
 *
 * @param xValues - Array of X coordinates (typically indices 0, 1, 2...)
 * @param yValues - Array of Y coordinates (typically scores or values)
 * @returns Object containing slope and intercept { slope, intercept }
 *
 * @example
 * const result = linearRegression([0, 1, 2, 3], [50, 60, 70, 80]);
 * // Returns: { slope: 10, intercept: 50 }
 * // Equation: y = 10x + 50
 *
 * @remarks
 * Linear Regression Formula:
 * 1. Calculate means: x̄ = mean(X), ȳ = mean(Y)
 * 2. Calculate slope: m = Σ((xᵢ - x̄)(yᵢ - ȳ)) / Σ((xᵢ - x̄)²)
 * 3. Calculate intercept: b = ȳ - m * x̄
 */
export function linearRegression(
  xValues: number[],
  yValues: number[]
): LinearRegressionResult {
  const n = xValues.length;

  // Handle edge case: empty or mismatched arrays
  if (n === 0 || n !== yValues.length) {
    return { slope: 0, intercept: 0 };
  }

  // Handle edge case: single data point
  if (n === 1) {
    return { slope: 0, intercept: yValues[0] };
  }

  // Step 1: Calculate means
  const xMean = xValues.reduce((sum, x) => sum + x, 0) / n;
  const yMean = yValues.reduce((sum, y) => sum + y, 0) / n;

  // Step 2: Calculate slope numerator and denominator
  let numerator = 0;   // Σ((xᵢ - x̄)(yᵢ - ȳ))
  let denominator = 0; // Σ((xᵢ - x̄)²)

  for (let i = 0; i < n; i++) {
    const xDiff = xValues[i] - xMean;
    const yDiff = yValues[i] - yMean;

    numerator += xDiff * yDiff;
    denominator += xDiff * xDiff;
  }

  // Step 3: Calculate slope (handle division by zero for vertical line)
  const slope = denominator === 0 ? 0 : numerator / denominator;

  // Step 4: Calculate intercept
  const intercept = yMean - slope * xMean;

  return { slope, intercept };
}

/**
 * Calculate trend line data points for a graph
 * Applies linear regression to find best fit line and adds trendValue to each point
 *
 * @param dataPoints - Array of graph data points (sessions)
 * @returns New array with trendValue added to each point
 *
 * @example
 * const data = [
 *   { date: '2024-01-01', dateLabel: 'Jan 1', value: 70 },
 *   { date: '2024-01-02', dateLabel: 'Jan 2', value: 75 },
 *   { date: '2024-01-03', dateLabel: 'Jan 3', value: 80 },
 * ];
 * const withTrend = calculateTrendLine(data);
 * // Each point now has trendValue property with linear regression value
 *
 * @remarks
 * - Requires at least 2 data points to calculate a trend line
 * - Returns empty array for fewer than 2 points
 * - Uses array index as X values (0, 1, 2...) for consistent spacing
 * - Adds trendValue property to each data point (does not mutate original)
 */
export function calculateTrendLine(
  dataPoints: GraphDataPoint[]
): GraphDataPoint[] {
  // Edge case: need at least 2 points to draw a line
  if (dataPoints.length < 2) {
    return [];
  }

  // Extract Y values (scores/XP)
  const yValues = dataPoints.map(point => point.value);

  // Use array indices as X values (0, 1, 2, 3, ...)
  const xValues = dataPoints.map((_, index) => index);

  // Calculate linear regression
  const { slope, intercept } = linearRegression(xValues, yValues);

  // Generate trend line data points
  const trendLineData: GraphDataPoint[] = dataPoints.map((point, index) => {
    // Calculate trend value using y = mx + b
    const trendValue = slope * index + intercept;

    return {
      ...point,
      trendValue,
    };
  });

  return trendLineData;
}
