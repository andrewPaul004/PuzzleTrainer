'use client';

import * as React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { TrendingUp } from 'lucide-react';
import type { GraphDataPoint } from '@/lib/utils/trend-data';
import type { Session } from '@/lib/db/schema';

export interface TrendGraphProps {
  /** Graph data points */
  data: GraphDataPoint[];
  /** Type of graph: XP (cumulative) or score (per-session) */
  type: 'xp' | 'score';
  /** Title displayed above the graph */
  title: string;
  /** Show trend line overlay (default: false for XP, recommended true for score) */
  showTrendLine?: boolean;
  /** Height of the graph in pixels */
  height?: number;
  /** Empty state message when no data */
  emptyStateMessage?: string;
  /** Callback when empty state CTA is clicked */
  onEmptyStateCTA?: () => void;
  /** All sessions for tooltip lookup */
  sessions?: Session[];
  /** Custom tooltip component */
  tooltipContent?: React.ReactElement;
}

/**
 * TrendGraph Component
 *
 * Displays interactive line charts for XP growth or skill progress over time.
 * Built with Recharts for smooth, responsive visualizations.
 *
 * @example
 * ```tsx
 * <TrendGraph
 *   data={graphData}
 *   type="xp"
 *   title="Overall XP Growth"
 *   height={300}
 * />
 * ```
 */
const TrendGraphComponent: React.FC<TrendGraphProps> = ({
  data,
  type,
  title,
  showTrendLine = false,
  height = 300,
  emptyStateMessage,
  onEmptyStateCTA,
  tooltipContent,
}) => {
  // Empty state
  if (data.length === 0) {
    return (
      <Card className="flex flex-col items-center justify-center p-8 text-center" data-testid="trend-graph-empty">
        <TrendingUp className="h-12 w-12 text-muted-foreground opacity-50 mb-4" />
        <p className="text-muted-foreground mb-4">
          {emptyStateMessage || 'No training data available'}
        </p>
        {onEmptyStateCTA && (
          <Button onClick={onEmptyStateCTA}>
            Start Training
          </Button>
        )}
      </Card>
    );
  }

  // Determine Y-axis configuration
  const yAxisLabel = type === 'xp' ? 'Cumulative XP' : 'Score (%)';
  const yAxisDomain = type === 'score' ? [0, 100] : undefined;
  const lineDataKey = 'value';
  const lineName = type === 'xp' ? 'Cumulative XP' : 'Session Score';

  return (
    <div className="w-full" data-testid="trend-graph">
      <h3 className="text-lg font-semibold mb-4">{title}</h3>
      <Card className="p-6 bg-card border rounded-lg">
        <ResponsiveContainer width="100%" height={height}>
          <LineChart
            data={data}
            margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
          >
            {/* Grid */}
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="hsl(var(--border))"
              opacity={0.3}
            />

            {/* X Axis */}
            <XAxis
              dataKey="dateLabel"
              tick={{
                fontSize: 12,
                fill: 'hsl(var(--muted-foreground))',
              }}
              stroke="hsl(var(--border))"
              tickMargin={8}
            />

            {/* Y Axis */}
            <YAxis
              label={{
                value: yAxisLabel,
                angle: -90,
                position: 'insideLeft',
                style: {
                  textAnchor: 'middle',
                  fill: 'hsl(var(--muted-foreground))',
                  fontSize: 12,
                },
              }}
              domain={yAxisDomain}
              tick={{
                fontSize: 12,
                fill: 'hsl(var(--muted-foreground))',
              }}
              stroke="hsl(var(--border))"
              tickMargin={8}
            />

            {/* Tooltip */}
            <Tooltip
              content={tooltipContent}
              cursor={{
                stroke: 'hsl(var(--primary))',
                strokeWidth: 1,
                strokeDasharray: '3 3',
              }}
            />

            {/* Legend (only if showing trend line) */}
            {showTrendLine && (
              <Legend
                verticalAlign="top"
                height={36}
                iconType="line"
                wrapperStyle={{
                  fontSize: 14,
                  color: 'hsl(var(--foreground))',
                }}
              />
            )}

            {/* Primary Data Line */}
            <Line
              type="monotone"
              dataKey={lineDataKey}
              stroke="hsl(var(--primary))"
              strokeWidth={2}
              dot={{
                r: 4,
                fill: 'hsl(var(--primary))',
                strokeWidth: 0,
              }}
              activeDot={{
                r: 6,
                fill: 'hsl(var(--primary))',
                stroke: 'hsl(var(--background))',
                strokeWidth: 2,
              }}
              name={lineName}
            />

            {/* Trend Line (conditional) */}
            {showTrendLine && (
              <Line
                type="monotone"
                dataKey="trendValue"
                stroke="hsl(var(--muted-foreground))"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={false}
                name="Trend Line"
                opacity={0.7}
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
};

// Memoize for performance
export const TrendGraph = React.memo(TrendGraphComponent);
