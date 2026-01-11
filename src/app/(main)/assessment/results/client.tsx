/**
 * @file client.tsx
 * @description Client component for Assessment Results page
 * Story 5.5: Assessment Results Display
 *
 * Handles:
 * - Loading assessment from Dexie via useLiveQuery
 * - Loading previous assessment for comparison
 * - Displaying results chart and focus areas
 * - Rendering comparison indicators
 */

'use client';

import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useSearchParams, useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { db } from '@/lib/db';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ResultsChart } from '@/components/assessment/results-chart';
import { FocusAreas } from '@/components/assessment/focus-areas';
import { compareAssessments } from '@/lib/utils/assessment-comparison';
import { CheckCircle, ArrowRight, TrendingUp, TrendingDown, Minus, AlertCircle } from 'lucide-react';
import { useUserStore } from '@/lib/stores/user-store';

export default function AssessmentResultsClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const user = useUserStore((s) => s.currentUser);

  const assessmentId = searchParams.get('id');

  // Load current assessment
  const assessment = useLiveQuery(
    async () => {
      if (!assessmentId) return null;
      return await db.assessments.get(assessmentId);
    },
    [assessmentId]
  );

  // Load previous assessment for comparison
  const previousAssessment = useLiveQuery(
    async () => {
      if (!user?.id || !assessment) return null;

      const assessments = await db.assessments
        .where('userId')
        .equals(user.id)
        .and((a) => a.id !== assessmentId && a.status === 'completed')
        .reverse()
        .sortBy('completedAt');

      return assessments[0] || null;
    },
    [user?.id, assessment, assessmentId]
  );

  // Calculate comparisons if previous assessment exists
  const comparisons = useMemo(() => {
    if (!assessment || !previousAssessment) return null;
    return compareAssessments(assessment, previousAssessment);
  }, [assessment, previousAssessment]);

  // Loading state
  if (!assessment) {
    return (
      <div className="container max-w-5xl mx-auto px-4 py-8">
        <Card>
          <CardContent className="p-8 text-center">
            <AlertCircle className="h-12 w-12 text-warning mx-auto mb-4" />
            <p className="text-lg text-muted-foreground">
              {assessmentId ? 'Loading assessment results...' : 'No assessment ID provided'}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Error state - assessment not completed
  if (assessment.status !== 'completed') {
    return (
      <div className="container max-w-5xl mx-auto px-4 py-8">
        <Card>
          <CardContent className="p-8 text-center space-y-4">
            <AlertCircle className="h-12 w-12 text-warning mx-auto" />
            <h2 className="text-xl font-semibold">Assessment Incomplete</h2>
            <p className="text-muted-foreground">
              This assessment hasn't been completed yet.
            </p>
            <Button onClick={() => router.push('/assessment')}>
              Back to Assessment Hub
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const completedDate = assessment.completedAt
    ? format(new Date(assessment.completedAt), 'MMMM d, yyyy')
    : 'Unknown date';

  // Render comparison indicator
  const renderComparisonIndicator = (skillId: string) => {
    if (!comparisons) return null;

    const comparison = comparisons.find((c) => c.skillId === skillId);
    if (!comparison) return null;

    const { trend, percentageChange } = comparison;

    let Icon = Minus;
    let colorClass = 'text-muted-foreground';

    if (trend === 'improved') {
      Icon = TrendingUp;
      colorClass = 'text-success';
    } else if (trend === 'declined') {
      Icon = TrendingDown;
      colorClass = 'text-error';
    }

    return (
      <div className={`flex items-center gap-1 text-xs ${colorClass}`}>
        <Icon className="h-3 w-3" />
        <span>{percentageChange}</span>
      </div>
    );
  };

  return (
    <div className="container max-w-5xl mx-auto px-4 py-8 space-y-8">
      {/* Congratulations Header */}
      <div className="text-center space-y-2">
        <div className="flex justify-center mb-4">
          <div className="p-3 rounded-full bg-primary/10">
            <CheckCircle className="h-12 w-12 text-primary" />
          </div>
        </div>
        <h1 className="text-3xl font-bold">Congratulations!</h1>
        <p className="text-lg text-muted-foreground">
          You completed your assessment on {completedDate}
        </p>

        {/* First assessment or comparison badge */}
        {previousAssessment ? (
          <Badge variant="outline" className="text-xs">
            Compared to your last assessment
          </Badge>
        ) : (
          <Badge variant="outline" className="text-xs">
            Your First Assessment
          </Badge>
        )}
      </div>

      {/* Skill Scores Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Your Skill Profile</span>
            {comparisons && (
              <span className="text-sm font-normal text-muted-foreground">
                vs. Previous Assessment
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResultsChart
            skillScores={assessment.skillScores}
            weakestSkills={assessment.weakestSkills}
          />

          {/* Skill score list with comparisons */}
          {comparisons && (
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {Object.entries(assessment.skillScores).map(([skillId, score]) => (
                <div
                  key={skillId}
                  className="flex items-center justify-between p-3 rounded-lg border border-border bg-muted/30"
                >
                  <div className="flex-1">
                    <p className="text-sm font-medium capitalize">
                      {skillId.replace(/-/g, ' ')}
                    </p>
                    <p className="text-lg font-bold">{Math.round(score)}/100</p>
                  </div>
                  {renderComparisonIndicator(skillId)}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Focus Areas */}
      <FocusAreas
        weakestSkills={assessment.weakestSkills}
        skillScores={assessment.skillScores}
      />

      {/* Recommended Training Section - Story 5.6 */}
      {assessment.recommendations && assessment.recommendations.length > 0 && (
        <div data-testid="recommended-training-section" className="space-y-4">
          <div className="space-y-2">
            <h2
              data-testid="recommended-training-header"
              className="text-2xl font-bold"
            >
              Recommended Training
            </h2>
            <p className="text-muted-foreground">
              Based on your assessment, we recommend these training modules to help you improve.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {assessment.recommendations.map((recommendation, index) => (
              <Card
                key={recommendation.moduleId}
                data-testid="recommendation-card"
                className="border-primary/20 hover:border-primary/40 transition-colors"
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle
                      data-testid="module-name"
                      className="text-lg leading-tight"
                    >
                      {recommendation.moduleName}
                    </CardTitle>
                    <Badge
                      variant="outline"
                      className="bg-primary/10 text-primary border-primary/30 shrink-0"
                    >
                      #{index + 1}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <p
                      data-testid="skill-targeted"
                      className="text-sm text-muted-foreground"
                    >
                      Targets: {recommendation.skillTargeted}
                    </p>
                    <p
                      data-testid="recommendation-reason"
                      className="text-sm font-medium"
                    >
                      {recommendation.reason}
                    </p>
                  </div>
                  <Button
                    data-testid="start-training-button"
                    className="w-full"
                    onClick={() => router.push(`/train/${recommendation.moduleId}`)}
                  >
                    Start Training
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* View All Training CTA (only if no recommendations or as fallback) */}
      <Card className="border-primary/30 bg-primary/5">
        <CardContent className="p-6 text-center space-y-4">
          <h3 className="text-xl font-semibold">
            {assessment.recommendations && assessment.recommendations.length > 0
              ? 'Explore More Training'
              : 'Ready to Improve?'}
          </h3>
          <p className="text-muted-foreground">
            {assessment.recommendations && assessment.recommendations.length > 0
              ? 'Check out all available training modules to enhance your skills further.'
              : 'Start training on your focus areas to see dramatic improvements in your next assessment.'}
          </p>
          <Button
            size="lg"
            onClick={() => router.push('/train')}
            className="min-w-[200px]"
          >
            View All Training Modules
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </CardContent>
      </Card>

      {/* View History Link (AC-5.7.6) */}
      <Card>
        <CardContent className="flex items-center justify-between py-6">
          <div>
            <h3 className="font-semibold">Track Your Progress</h3>
            <p className="text-sm text-muted-foreground">
              See how your skills have improved over time
            </p>
          </div>
          <Button variant="outline" onClick={() => router.push('/assessment/history')}>
            View History
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </CardContent>
      </Card>

      {/* Back to Hub Link */}
      <div className="text-center">
        <Button variant="ghost" onClick={() => router.push('/assessment')}>
          Back to Assessment Hub
        </Button>
      </div>
    </div>
  );
}
