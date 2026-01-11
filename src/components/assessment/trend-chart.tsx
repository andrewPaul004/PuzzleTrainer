'use client';

/**
 * Trend Chart Component
 * Story 5.7: Assessment History & Progress (AC-5.7.3)
 *
 * Line chart visualization showing skill scores over time.
 * Uses Recharts library for responsive, interactive charts.
 */

import { useMemo, useState } from 'react';
import { format } from 'date-fns';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { Assessment } from '@/lib/db/schema';
import { getSkillById } from '@/lib/constants/skills';

/**
 * Props for TrendChart component
 */
export interface TrendChartProps {
  /**
   * Array of assessments to visualize (sorted newest first)
   */
  assessments: Assessment[];

  /**
   * Array of skill IDs to display in the chart
   */
  skills: string[];
}

/**
 * Color palette for skill lines (vibrant colors for dark mode)
 */
const SKILL_COLORS = [
  '#8b5cf6', // violet (primary)
  '#10b981', // emerald (success)
  '#f59e0b', // amber (warning)
  '#3b82f6', // blue
  '#ec4899', // pink
  '#14b8a6', // teal
  '#f97316', // orange
  '#a855f7', // purple
];

/**
 * Trend Chart Component
 *
 * Displays a line chart with one line per skill, showing score progression over time.
 * Features:
 * - Responsive container (mobile: 300px, desktop: 400px)
 * - Interactive tooltips showing exact values on hover
 * - Clickable legend to toggle skill visibility
 * - Distinct colors per skill
 * - Date formatting on x-axis
 * - 0-100 scale on y-axis
 */
export default function TrendChart({ assessments, skills }: TrendChartProps) {
  // Track which skills are visible (all visible by default)
  const [visibleSkills, setVisibleSkills] = useState<Set<string>>(new Set(skills));

  // Transform assessment data to chart format (AC-5.7.3)
  const chartData = useMemo(() => {
    // Reverse to show oldest first (left to right)
    const sortedAssessments = [...assessments].reverse();

    return sortedAssessments.map((assessment) => ({
      date: assessment.completedAt
        ? format(new Date(assessment.completedAt), 'MMM d')
        : 'Unknown',
      fullDate: assessment.completedAt
        ? format(new Date(assessment.completedAt), 'MMM d, yyyy')
        : 'Unknown',
      ...assessment.skillScores, // spread all skill scores as data points
    }));
  }, [assessments]);

  // Toggle skill visibility when legend item is clicked
  const handleLegendClick = (skillId: string) => {
    setVisibleSkills((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(skillId)) {
        newSet.delete(skillId);
      } else {
        newSet.add(skillId);
      }
      return newSet;
    });
  };

  // Handle empty state
  if (assessments.length === 0) {
    return (
      <div className="flex h-[400px] items-center justify-center text-muted-foreground">
        No assessment data available
      </div>
    );
  }

  // Handle single assessment (show message)
  if (assessments.length === 1) {
    return (
      <div className="flex h-[400px] flex-col items-center justify-center text-center">
        <p className="text-muted-foreground">
          Take another assessment to see your skill trends over time.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full">
      <ResponsiveContainer width="100%" height={400}>
        <LineChart
          data={chartData}
          margin={{ top: 5, right: 30, left: 0, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
          <XAxis
            dataKey="date"
            className="text-xs"
            stroke="hsl(var(--muted-foreground))"
          />
          <YAxis
            domain={[0, 100]}
            className="text-xs"
            stroke="hsl(var(--muted-foreground))"
            label={{ value: 'Score', angle: -90, position: 'insideLeft' }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            onClick={(e) => {
              // Cast to any to access dataKey (Recharts type issue)
              const skillId = (e as any).dataKey;
              if (skillId) {
                handleLegendClick(skillId);
              }
            }}
            wrapperStyle={{ cursor: 'pointer' }}
          />

          {/* Render a line for each skill */}
          {skills.map((skillId, index) => {
            const skillDef = getSkillById(skillId);
            const skillName = skillDef?.name || skillId;
            const color = SKILL_COLORS[index % SKILL_COLORS.length];
            const isVisible = visibleSkills.has(skillId);

            return (
              <Line
                key={skillId}
                type="monotone"
                dataKey={skillId}
                name={skillName}
                stroke={color}
                strokeWidth={2}
                dot={{ r: 4, fill: color }}
                activeDot={{ r: 6 }}
                hide={!isVisible}
              />
            );
          })}
        </LineChart>
      </ResponsiveContainer>

      {/* Instructions */}
      <div className="mt-4 text-center text-xs text-muted-foreground">
        Click legend items to toggle skill visibility • Hover over points for exact values
      </div>
    </div>
  );
}

/**
 * Custom tooltip component for displaying exact values
 */
function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload || !payload.length) {
    return null;
  }

  // Get full date from first payload item
  const fullDate = payload[0]?.payload?.fullDate;

  return (
    <div className="rounded-lg border bg-background p-3 shadow-lg">
      <p className="mb-2 font-semibold">{fullDate || label}</p>
      <div className="space-y-1">
        {payload.map((entry: any, index: number) => {
          const skillId = entry.dataKey as string;
          const skillDef = getSkillById(skillId);
          const skillName = skillDef?.name || skillId;

          return (
            <div key={index} className="flex items-center justify-between gap-4 text-sm">
              <span style={{ color: entry.color }}>{skillName}:</span>
              <span className="font-medium">{entry.value?.toFixed(0)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
