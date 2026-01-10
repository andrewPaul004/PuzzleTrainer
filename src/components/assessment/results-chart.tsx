/**
 * @file results-chart.tsx
 * @description Radar chart visualization for assessment skill scores
 * Story 5.5: Assessment Results Display - Chart Component (AC-5.5.2)
 *
 * Displays all skill scores on a 0-100 scale using a radar chart.
 * Uses color coding: primary for strong skills (>70), warning for weak skills (<50).
 */

'use client';

import { useMemo } from 'react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from 'recharts';
import { getSkillById } from '@/lib/constants/skills';

export interface ResultsChartProps {
  skillScores: Record<string, number>;
  weakestSkills?: string[];
  className?: string;
}

interface ChartDataPoint {
  skill: string;
  fullSkillName: string;
  score: number;
  isWeak: boolean;
}

/**
 * ResultsChart component displays assessment skill scores in a radar chart
 *
 * @param skillScores - Record of skill IDs to scores (0-100)
 * @param weakestSkills - Optional array of skill IDs that are considered weak
 * @param className - Optional CSS classes for container
 */
export function ResultsChart({ skillScores, weakestSkills = [], className }: ResultsChartProps) {
  // Transform skill scores into chart data format
  const chartData = useMemo<ChartDataPoint[]>(() => {
    return Object.entries(skillScores).map(([skillId, score]) => {
      const skill = getSkillById(skillId);
      return {
        skill: skill?.name || skillId, // Short name for chart
        fullSkillName: skill?.name || skillId, // Full name for tooltip
        score: Math.round(score),
        isWeak: weakestSkills.includes(skillId),
      };
    });
  }, [skillScores, weakestSkills]);

  // Determine fill color based on score
  const getFillColor = (score: number, isWeak: boolean): string => {
    if (isWeak || score < 50) {
      return 'hsl(var(--warning))'; // Warning color for weak skills
    } else if (score >= 70) {
      return 'hsl(var(--primary))'; // Primary color for strong skills
    } else {
      return 'hsl(var(--muted))'; // Muted color for medium skills
    }
  };

  // Custom tooltip
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload as ChartDataPoint;
      return (
        <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
          <p className="font-semibold text-sm">{data.fullSkillName}</p>
          <p className="text-lg font-bold text-primary">{data.score}/100</p>
          {data.isWeak && (
            <p className="text-xs text-warning mt-1">Focus Area</p>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className={className}>
      <ResponsiveContainer width="100%" height={400}>
        <RadarChart data={chartData}>
          <PolarGrid stroke="hsl(var(--border))" />
          <PolarAngleAxis
            dataKey="skill"
            tick={{ fill: 'hsl(var(--foreground))', fontSize: 12 }}
          />
          <PolarRadiusAxis
            angle={90}
            domain={[0, 100]}
            tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }}
          />
          <Radar
            name="Score"
            dataKey="score"
            stroke="hsl(var(--primary))"
            fill="hsl(var(--primary))"
            fillOpacity={0.6}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{
              paddingTop: '20px',
              fontSize: '14px',
              color: 'hsl(var(--foreground))',
            }}
          />
        </RadarChart>
      </ResponsiveContainer>

      {/* Accessibility: Table fallback for screen readers */}
      <div className="sr-only">
        <table>
          <caption>Assessment Skill Scores</caption>
          <thead>
            <tr>
              <th>Skill</th>
              <th>Score</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {chartData.map((data) => (
              <tr key={data.skill}>
                <td>{data.fullSkillName}</td>
                <td>{data.score}/100</td>
                <td>{data.isWeak ? 'Focus Area' : 'Good'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
