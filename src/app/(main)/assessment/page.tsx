/**
 * Assessment Hub Page
 * Story 5.1: Assessment Hub & Introduction
 *
 * Entry point for the Skill Assessment System. Displays:
 * - Introduction explaining assessment purpose
 * - List of 4 skill categories being tested
 * - Estimated time (5-10 minutes)
 * - Start/Retake/Continue Assessment buttons based on user status
 * - Skip option with explanatory note
 *
 * Route: /assessment
 *
 * @see docs/sprint-artifacts/5-1-assessment-hub-introduction.md
 * @see docs/sprint-artifacts/tech-spec-epic-5.md
 */

'use client';

import { useLiveQuery } from 'dexie-react-hooks';
import { useRouter } from 'next/navigation';
import { Search, Palette, RotateCw, Scan, Clock, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useUserStore } from '@/lib/stores/user-store';
import { checkAssessmentStatus, getNextAssessmentSkill } from '@/lib/utils/assessment-helpers';
import { AssessmentProgressIndicator } from '@/components/assessment/assessment-progress-indicator';
import { formatDistanceToNow } from 'date-fns';

/**
 * Skill Categories for Assessment
 * Displayed in the introduction section
 */
const SKILL_CATEGORIES = [
  {
    id: 'pattern-recognition',
    name: 'Pattern Recognition',
    icon: Search,
    description: 'Identify fragments and match pieces quickly',
  },
  {
    id: 'color-discrimination',
    name: 'Color Discrimination',
    icon: Palette,
    description: 'Distinguish subtle color differences in pieces',
  },
  {
    id: 'mental-rotation',
    name: 'Mental Rotation',
    icon: RotateCw,
    description: 'Mentally rotate pieces to find correct orientations',
  },
  {
    id: 'visual-search',
    name: 'Visual Search',
    icon: Scan,
    description: 'Quickly scan and locate target pieces',
  },
];

/**
 * Assessment Hub Page Component
 *
 * Displays introduction and navigation for the skill assessment.
 * Adapts UI based on assessment status (none, completed, incomplete).
 */
export default function AssessmentPage() {
  const router = useRouter();
  const currentUser = useUserStore((state) => state.currentUser);
  const userId = currentUser?.id;

  // Fetch assessment status reactively
  const assessmentStatus = useLiveQuery(
    async () => {
      if (!userId) return { status: 'none' as const };
      return await checkAssessmentStatus(userId);
    },
    [userId],
    { status: 'none' as const }
  );

  // Determine button text and handler based on status
  const getButtonConfig = () => {
    if (assessmentStatus.status === 'completed') {
      return {
        text: 'Retake Assessment',
        testId: 'retake-assessment-button',
        handler: handleStartAssessment,
      };
    } else if (assessmentStatus.status === 'incomplete') {
      return {
        text: 'Continue Assessment',
        testId: 'continue-assessment-button',
        handler: handleContinueAssessment,
      };
    } else {
      return {
        text: 'Start Assessment',
        testId: 'start-assessment-button',
        handler: handleStartAssessment,
      };
    }
  };

  // Handle starting a new assessment
  const handleStartAssessment = () => {
    // Navigate to first skill in assessment
    router.push('/assessment/pattern-recognition');
  };

  // Handle continuing an incomplete assessment
  const handleContinueAssessment = () => {
    if (assessmentStatus.status === 'incomplete' && assessmentStatus.skillsCompleted) {
      const nextSkill = getNextAssessmentSkill(assessmentStatus.skillsCompleted);

      if (nextSkill) {
        router.push(`/assessment/${nextSkill}`);
      } else {
        // All skills done, go to results
        router.push('/assessment/results');
      }
    }
  };

  // Handle skipping assessment
  const handleSkipAssessment = () => {
    router.push('/train');
  };

  const buttonConfig = getButtonConfig();

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      {/* Page Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Skill Assessment</h1>
        <p className="text-lg text-muted-foreground">
          Discover your cognitive strengths and weaknesses to get personalized training
          recommendations.
        </p>
      </div>

      {/* Introduction Card */}
      <Card data-testid="assessment-intro">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" />
            What to Expect
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Purpose */}
          <div className="space-y-2">
            <h3 className="font-semibold">Purpose</h3>
            <p className="text-sm text-muted-foreground">
              This assessment evaluates your performance across 4 key puzzle-solving skills. Based
              on your results, we'll identify areas for improvement and recommend targeted training
              modules.
            </p>
          </div>

          {/* Time Estimate */}
          <div className="space-y-2">
            <h3 className="font-semibold">Time Commitment</h3>
            <p className="text-sm text-muted-foreground">
              <strong className="text-primary">5-10 minutes</strong> to complete all exercises.
              You can exit anytime and resume later.
            </p>
          </div>

          {/* Skills Being Tested */}
          <div className="space-y-4">
            <h3 className="font-semibold">Skills You'll Be Tested On</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {SKILL_CATEGORIES.map((category) => {
                const Icon = category.icon;
                return (
                  <div
                    key={category.id}
                    className="flex items-start gap-3 rounded-lg border bg-card p-3"
                  >
                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">{category.name}</p>
                      <p className="text-xs text-muted-foreground">{category.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* What Happens Next */}
          <div className="space-y-2">
            <h3 className="font-semibold">What Happens Next</h3>
            <ul className="space-y-1 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="text-primary">•</span>
                <span>Complete 2-3 short exercises per skill category</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary">•</span>
                <span>No scores shown during assessment to reduce pressure</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary">•</span>
                <span>Receive detailed results and personalized recommendations at the end</span>
              </li>
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* Progress Indicator (for incomplete assessments) */}
      {assessmentStatus.status === 'incomplete' && assessmentStatus.skillsCompleted && (
        <Card>
          <CardHeader>
            <CardTitle>Resume Your Assessment</CardTitle>
          </CardHeader>
          <CardContent>
            <AssessmentProgressIndicator
              completedSkills={assessmentStatus.skillsCompleted}
              totalSkills={4}
            />
          </CardContent>
        </Card>
      )}

      {/* Last Assessment Info (for completed assessments) */}
      {assessmentStatus.status === 'completed' && assessmentStatus.lastDate && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10">
                <RotateCw className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1">
                <p className="font-semibold">Previous Assessment Completed</p>
                <p className="text-sm text-muted-foreground">
                  Last taken {formatDistanceToNow(assessmentStatus.lastDate, { addSuffix: true })}
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Retake the assessment to measure your improvement and update your training
                  recommendations.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col gap-4 sm:flex-row">
        <Button
          size="lg"
          className="flex-1"
          onClick={buttonConfig.handler}
          data-testid={buttonConfig.testId}
        >
          {buttonConfig.text}
          <ArrowRight className="ml-2 h-5 w-5" />
        </Button>

        <Button
          size="lg"
          variant="outline"
          className="flex-1"
          onClick={handleSkipAssessment}
          data-testid="skip-assessment-button"
        >
          Skip for Now
        </Button>
      </div>

      {/* Skip Explanation */}
      <p className="text-center text-sm text-muted-foreground">
        Skip the assessment? You'll get generic training recommendations instead of personalized
        ones.
      </p>
    </div>
  );
}
