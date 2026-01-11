'use client';

/**
 * Assessment History Client Component
 * Story 5.7: Assessment History & Progress
 *
 * Displays assessment history with real-time data from Dexie.
 * Uses useLiveQuery for reactive updates when new assessments are added.
 */

import { useLiveQuery } from 'dexie-react-hooks';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { Calendar, TrendingUp, ArrowUp, ArrowDown, Minus } from 'lucide-react';

import { db } from '@/lib/db';
import { getAssessmentHistory } from '@/lib/db/assessment-queries';
import {
  compareAssessmentList,
  identifyMostImprovedSkills,
  type AssessmentComparisonList,
} from '@/lib/utils/assessment-comparison';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getSkillById } from '@/lib/constants/skills';
import TrendChart from '@/components/assessment/trend-chart';

/**
 * Main assessment history client component
 * AC-5.7.1, AC-5.7.2, AC-5.7.4, AC-5.7.5
 */
export default function AssessmentHistoryClient() {
  const router = useRouter();

  // Real-time query for assessment history (AC-5.7.1)
  const assessments = useLiveQuery(async () => {
    // Get current user ID (using guest ID for now)
    const guestUserId = typeof window !== 'undefined' ? localStorage.getItem('guestUserId') || 'guest-user' : 'guest-user';
    return await getAssessmentHistory(guestUserId, 10);
  }, []);

  // Handle "Retake Assessment" button (AC-5.7.5)
  const handleRetakeAssessment = () => {
    router.push('/assessment');
  };

  // Show loading state while data is being fetched
  if (assessments === undefined) {
    return <div>Loading assessment history...</div>;
  }

  // Empty state (AC-5.7.1)
  if (assessments.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <Calendar className="mb-4 h-16 w-16 text-muted-foreground" />
        <h2 className="mb-2 text-2xl font-semibold">No Assessments Yet</h2>
        <p className="mb-6 text-muted-foreground">
          Take your first assessment to see your skill profile and track progress over time.
        </p>
        <Button onClick={handleRetakeAssessment} size="lg">
          Take Your First Assessment
        </Button>
      </div>
    );
  }

  // Generate comparisons for history display (AC-5.7.2)
  const comparisons = compareAssessmentList(assessments);

  // Identify most improved skills (AC-5.7.4)
  const mostImproved = identifyMostImprovedSkills(comparisons);

  return (
    <div className="space-y-6">
      {/* Header with Retake Assessment button (AC-5.7.5) */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold">Assessment History</h1>
          <p className="mt-1 text-muted-foreground">
            Track your cognitive skill improvement over time
          </p>
        </div>
        <Button onClick={handleRetakeAssessment} size="lg">
          Retake Assessment
        </Button>
      </div>

      {/* Trend Chart (AC-5.7.3) */}
      {assessments.length >= 2 && (
        <Card>
          <CardHeader>
            <CardTitle>Skill Score Trends</CardTitle>
            <CardDescription>
              Visualize your performance across assessments
            </CardDescription>
          </CardHeader>
          <CardContent>
            <TrendChart
              assessments={assessments}
              skills={Object.keys(assessments[0].skillScores)}
            />
          </CardContent>
        </Card>
      )}

      {/* Most Improved Skills (AC-5.7.4) */}
      {mostImproved.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-emerald-500" />
              Most Improved Skills
            </CardTitle>
            <CardDescription>
              Your top {mostImproved.length} skill{mostImproved.length !== 1 ? 's' : ''} with the biggest gains
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              {mostImproved.map((skill) => (
                <Card key={skill.skillId} className="border-emerald-500/20 bg-emerald-500/5">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg">{skill.skillName}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-1">
                    <div className="text-2xl font-bold text-emerald-500">
                      +{skill.totalImprovement.toFixed(0)}%
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Improved in {skill.assessmentsImproved} assessment{skill.assessmentsImproved !== 1 ? 's' : ''}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Assessment List (AC-5.7.1, AC-5.7.2) */}
      <Card>
        <CardHeader>
          <CardTitle>Past Assessments</CardTitle>
          <CardDescription>
            {assessments.length} assessment{assessments.length !== 1 ? 's' : ''} completed
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {assessments.map((assessment, index) => {
              const comparison = comparisons[index]; // May be undefined for oldest assessment

              return (
                <Card key={assessment.id} className="overflow-hidden">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                    {/* Left side: Date and overall score */}
                    <div className="p-4 md:w-1/3">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        {assessment.completedAt
                          ? formatDistanceToNow(new Date(assessment.completedAt), {
                              addSuffix: true,
                            })
                          : 'Unknown date'}
                      </div>
                      <div className="mt-2">
                        <div className="text-2xl font-bold">
                          {calculateAverageScore(assessment.skillScores).toFixed(0)}
                        </div>
                        <div className="text-sm text-muted-foreground">Average Score</div>
                      </div>
                    </div>

                    {/* Middle: Skill scores */}
                    <div className="border-t p-4 md:w-1/3 md:border-l md:border-t-0">
                      <div className="space-y-2">
                        {Object.entries(assessment.skillScores).map(([skillId, score]) => {
                          const skillDef = getSkillById(skillId);
                          const skillName = skillDef?.name || skillId;

                          return (
                            <div key={skillId} className="flex items-center justify-between text-sm">
                              <span className="text-muted-foreground">{skillName}</span>
                              <span className="font-medium">{score.toFixed(0)}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Right side: Comparison indicators (AC-5.7.2) */}
                    <div className="border-t p-4 md:w-1/3 md:border-l md:border-t-0">
                      {comparison ? (
                        <ComparisonIndicators comparison={comparison} />
                      ) : (
                        <div className="text-center text-sm text-muted-foreground">
                          First assessment
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Navigation back to results */}
      <div className="text-center">
        <Link href="/assessment/results" className="text-sm text-muted-foreground hover:underline">
          ← Back to Latest Results
        </Link>
      </div>
    </div>
  );
}

/**
 * Display comparison indicators between consecutive assessments (AC-5.7.2)
 */
function ComparisonIndicators({ comparison }: { comparison: AssessmentComparisonList }) {
  const overallTrend =
    comparison.overallChange > 0 ? 'improved' : comparison.overallChange < 0 ? 'declined' : 'stable';

  const trendIcon =
    overallTrend === 'improved' ? (
      <ArrowUp className="h-4 w-4 text-emerald-500" />
    ) : overallTrend === 'declined' ? (
      <ArrowDown className="h-4 w-4 text-rose-500" />
    ) : (
      <Minus className="h-4 w-4 text-muted-foreground" />
    );

  const trendColor =
    overallTrend === 'improved'
      ? 'text-emerald-500'
      : overallTrend === 'declined'
      ? 'text-rose-500'
      : 'text-muted-foreground';

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-center gap-2">
        {trendIcon}
        <span className={`text-lg font-semibold ${trendColor}`}>
          {comparison.overallChange >= 0 ? '+' : ''}
          {comparison.overallChange.toFixed(0)}%
        </span>
      </div>
      <div className="text-center text-xs text-muted-foreground">vs. previous</div>

      {/* Individual skill changes */}
      <div className="mt-3 space-y-1">
        {Object.entries(comparison.skillChanges).map(([skillId, change]) => {
          const icon =
            change.trend === 'up' ? (
              <ArrowUp className="h-3 w-3 text-emerald-500" />
            ) : change.trend === 'down' ? (
              <ArrowDown className="h-3 w-3 text-rose-500" />
            ) : (
              <Minus className="h-3 w-3 text-muted-foreground" />
            );

          const color =
            change.trend === 'up'
              ? 'text-emerald-500'
              : change.trend === 'down'
              ? 'text-rose-500'
              : 'text-muted-foreground';

          const skillDef = getSkillById(skillId);
          const skillName = skillDef?.name || skillId;

          return (
            <div key={skillId} className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">{skillName}</span>
              <span className={`flex items-center gap-1 ${color}`}>
                {icon}
                {change.percentChange >= 0 ? '+' : ''}
                {change.percentChange.toFixed(0)}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Calculate average score from skill scores object
 */
function calculateAverageScore(skillScores: Record<string, number>): number {
  const scores = Object.values(skillScores);
  if (scores.length === 0) return 0;
  const sum = scores.reduce((acc, score) => acc + score, 0);
  return sum / scores.length;
}
