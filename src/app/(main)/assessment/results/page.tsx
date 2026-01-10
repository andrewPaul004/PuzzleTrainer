/**
 * Assessment Results Page (Placeholder)
 * Story 5.5: Assessment Results Display (FUTURE)
 *
 * TEMPORARY PLACEHOLDER for Story 5.2 - allows navigation to complete.
 * Full implementation will be done in Story 5.5 with:
 * - Radar/bar chart visualization
 * - Weakness identification
 * - Training recommendations
 * - Comparison to previous assessments
 *
 * Route: /assessment/results?id={assessmentId}
 *
 * Note: Converted to Server Component to resolve build blocker (Suspense boundary issue).
 * Uses Next.js server-side searchParams instead of useSearchParams() hook.
 */

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface AssessmentResultsPageProps {
  searchParams: Promise<{ id?: string }>;
}

export default async function AssessmentResultsPage({
  searchParams,
}: AssessmentResultsPageProps) {
  const params = await searchParams;
  const assessmentId = params.id;

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      {/* Page Header */}
      <div className="space-y-2 text-center">
        <div className="flex justify-center mb-4">
          <CheckCircle className="h-16 w-16 text-primary" />
        </div>
        <h1 className="text-3xl font-bold">Assessment Complete!</h1>
        <p className="text-lg text-muted-foreground">
          Your assessment has been saved successfully.
        </p>
      </div>

      {/* Placeholder Card */}
      <Card data-testid="assessment-results-placeholder">
        <CardHeader>
          <CardTitle>Results Coming Soon</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">
            Your assessment results have been recorded (ID: {assessmentId || 'unknown'}).
          </p>
          <p className="text-muted-foreground">
            Detailed results with skill scores, weakness analysis, and personalized
            recommendations will be available in Story 5.5.
          </p>
          <div className="pt-4">
            <Button asChild className="w-full">
              <Link href="/assessment">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Assessment Hub
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
