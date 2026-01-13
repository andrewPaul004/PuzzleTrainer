'use client';

import * as React from 'react';
import { Card } from '@/components/ui/card';
import { format } from 'date-fns';
import type { GraphDataPoint } from '@/lib/utils/trend-data';
import type { Session } from '@/lib/db/schema';
import { SKILL_MODULE_MAPPINGS } from '@/lib/constants/module-mappings';

export interface TrendGraphTooltipProps {
  /** Recharts active state */
  active?: boolean;
  /** Recharts payload array */
  payload?: any[];
  /** Recharts label */
  label?: string;
  /** Type of graph: XP or score */
  type: 'xp' | 'score';
  /** All sessions for detailed lookup */
  sessions?: Session[];
}

/**
 * Custom tooltip component for TrendGraph
 *
 * Displays rich information on hover:
 * - XP graph: Date, XP earned, cumulative XP, session count
 * - Score graph: Date, module name, score, duration
 *
 * WCAG AA compliant with high contrast colors.
 *
 * @example
 * ```tsx
 * <Tooltip
 *   content={<TrendGraphTooltip type="xp" sessions={sessions} />}
 * />
 * ```
 */
const TrendGraphTooltipComponent: React.FC<TrendGraphTooltipProps> = ({
  active,
  payload,
  label,
  type,
  sessions = [],
}) => {
  // Only show tooltip when active and has payload
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  // Extract data point from payload
  const dataPoint = payload[0].payload as GraphDataPoint;

  // Find the session for detailed information (for score graphs)
  let session: Session | undefined;
  if (type === 'score' && dataPoint.sessionId && sessions.length > 0) {
    session = sessions.find((s) => s.id === dataPoint.sessionId);
  }

  // Format date nicely
  const formattedDate = format(new Date(dataPoint.date), 'EEEE, MMM d');

  // Format duration for score graph
  const formatDuration = (ms: number): string => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds}s`;
  };

  return (
    <Card
      className="p-3 shadow-lg border bg-popover text-popover-foreground min-w-[200px]"
      role="tooltip"
      aria-label={`Graph tooltip for ${formattedDate}`}
    >
      {/* Date Header */}
      <p className="font-medium text-sm mb-2">{formattedDate}</p>

      {/* XP Graph Tooltip */}
      {type === 'xp' && (
        <div className="space-y-1 text-sm">
          <div className="flex justify-between gap-4">
            <span className="text-muted-foreground">Cumulative XP:</span>
            <span className="font-semibold">{Math.round(dataPoint.value)}</span>
          </div>
          {dataPoint.sessionCount && dataPoint.sessionCount > 1 && (
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Sessions:</span>
              <span className="font-medium">{dataPoint.sessionCount}</span>
            </div>
          )}
        </div>
      )}

      {/* Score Graph Tooltip */}
      {type === 'score' && (
        <div className="space-y-1 text-sm">
          <div className="flex justify-between gap-4">
            <span className="text-muted-foreground">Score:</span>
            <span className="font-semibold">{Math.round(dataPoint.value)}%</span>
          </div>
          {session && (
            <>
              {/* Module Name */}
              {session.moduleId && (
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground">Module:</span>
                  <span className="font-medium truncate max-w-[120px]">
                    {SKILL_MODULE_MAPPINGS.find((m) => m.moduleId === session.moduleId)?.moduleName || session.moduleId}
                  </span>
                </div>
              )}
              {/* Duration */}
              {session.durationMs && (
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground">Duration:</span>
                  <span className="font-medium">{formatDuration(session.durationMs)}</span>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </Card>
  );
};

// Memoize for performance
export const TrendGraphTooltip = React.memo(TrendGraphTooltipComponent);
