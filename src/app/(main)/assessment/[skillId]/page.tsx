/**
 * Assessment Exercise Page
 * Story 5.2: Assessment Exercise Flow
 *
 * Displays assessment exercises for a specific skill category.
 * - Generates a NEW exercise for each of 10 rounds per skill
 * - Two skills assessed: pattern-recognition and color-discrimination
 * - Shows progress bar (X of 20 total rounds)
 * - No feedback during exercises (assessment mode)
 * - Exit saves progress and returns to /assessment
 * - Auto-navigates to next skill after 10 rounds complete
 *
 * Route: /assessment/[skillId]
 *
 * ARCHITECTURE:
 * - Each round generates a NEW exercise (not one exercise with multiple rounds)
 * - Uses training store's round counter architecture
 * - 10 rounds per skill (2 skills × 10 rounds = 20 total)
 */

'use client';

import { use, useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { CountdownTimer } from '@/components/training/countdown-timer';
import { ExerciseContainer } from '@/components/training/exercise-container';
import { AssessmentProgress } from '@/components/assessment/assessment-progress';
import { FragmentMatching } from '@/components/training/exercises/fragment-matching';
import { FindThePiece } from '@/components/training/exercises/find-the-piece';
import { GradientSort } from '@/components/training/exercises/gradient-sort';
import { OddColorOut } from '@/components/training/exercises/odd-color-out';
import { useUserStore } from '@/lib/stores/user-store';
import {
  saveAssessmentProgress,
  loadIncompleteAssessment,
  isAssessmentComplete,
  ASSESSMENT_SKILL_ORDER,
  type ExerciseResult,
} from '@/lib/utils/assessment-helpers';
import type {
  FragmentMatchingExercise,
  FindThePieceExercise,
} from '@/lib/exercises/pattern-recognition/types';
import type { ColorExercise } from '@/lib/exercises/color-discrimination/types';
import { scoreColorResponse } from '@/lib/exercises/color-discrimination/scorer';
import { generateFragmentMatching, generateFindThePiece } from '@/lib/exercises/pattern-recognition/generator';
import { generateColorExercise } from '@/lib/exercises/color-discrimination/generator';
import { toast } from 'sonner';

type SessionState = 'loading' | 'countdown' | 'exercise';
type ExerciseType = FragmentMatchingExercise | FindThePieceExercise | ColorExercise;

const ROUNDS_PER_SKILL = 10;
const TOTAL_ROUNDS = 20; // 2 skills × 10 rounds each

export default function AssessmentExercisePage({
  params,
}: {
  params: Promise<{ skillId: string }>;
}) {
  const { skillId } = use(params);
  const router = useRouter();
  const userId = useUserStore((s) => s.currentUser?.id || 'guest');

  // Validate skillId
  if (!ASSESSMENT_SKILL_ORDER.includes(skillId as any)) {
    router.push('/assessment');
    return null;
  }

  // Assessment state
  const [sessionState, setSessionState] = useState<SessionState>('loading');
  const [assessmentId, setAssessmentId] = useState<string | null>(null);
  const [currentRound, setCurrentRound] = useState(1); // 1-10 for current skill
  const [completedSkills, setCompletedSkills] = useState<string[]>([]);
  const [exerciseData, setExerciseData] = useState<ExerciseType | null>(null);
  const [roundStartTime, setRoundStartTime] = useState<number>(0);
  const [roundResults, setRoundResults] = useState<
    Array<{ correct: boolean; responseTime: number }>
  >([]);

  // Load incomplete assessment or start new one
  useEffect(() => {
    async function initializeAssessment() {
      const incomplete = await loadIncompleteAssessment(userId);

      if (incomplete) {
        // Resume existing assessment
        setAssessmentId(incomplete.id);

        // Determine current position from exerciseResults
        const resultsForSkill =
          incomplete.exerciseResults?.filter(
            (r: ExerciseResult) => r.skillId === skillId
          ) || [];

        if (resultsForSkill.length === 0) {
          // No rounds done for this skill yet
          setCurrentRound(1);
        } else if (resultsForSkill.length >= ROUNDS_PER_SKILL) {
          // All rounds done for this skill, shouldn't be on this page
          router.push('/assessment');
          return;
        } else {
          // Resume from next round
          setCurrentRound(resultsForSkill.length + 1);
          // Load round results for resuming
          setRoundResults(
            resultsForSkill.flatMap((r) => r.roundResults || [])
          );
        }

        // Get completed skills (skills with 10 rounds done)
        const skillsWithResults = new Map<string, number>();
        (incomplete.exerciseResults || []).forEach((r: ExerciseResult) => {
          const count = skillsWithResults.get(r.skillId) || 0;
          skillsWithResults.set(r.skillId, count + 1);
        });
        const completedSkillsList = Array.from(skillsWithResults.entries())
          .filter(([_, count]) => count >= ROUNDS_PER_SKILL)
          .map(([skill]) => skill);
        setCompletedSkills(completedSkillsList);
      } else {
        // Start new assessment
        const newId = crypto.randomUUID();
        setAssessmentId(newId);
        setCurrentRound(1);
        setCompletedSkills([]);

        // Save initial assessment state
        await saveAssessmentProgress({
          id: newId,
          userId,
          startedAt: new Date(),
          status: 'in-progress',
          exerciseResults: [],
          skillScores: {},
          weakestSkills: [],
          recommendations: [],
        });
      }

      // Start countdown
      setSessionState('countdown');
    }

    initializeAssessment();
  }, [userId, skillId, router]);

  // Generate NEW exercise when entering exercise state or advancing round
  useEffect(() => {
    if (sessionState === 'exercise' && !exerciseData) {
      generateExerciseForRound(currentRound)
        .then((exercise) => {
          setExerciseData(exercise);
          setRoundStartTime(Date.now());
        })
        .catch((error) => {
          console.error('Failed to generate assessment exercise:', error);
          toast.error('Failed to load exercise');
        });
    }
  }, [sessionState, exerciseData, skillId, currentRound]);

  // Generate exercise based on skill and round number
  async function generateExerciseForRound(round: number): Promise<ExerciseType> {
    const difficulty = 'medium'; // Fixed for assessment

    switch (skillId) {
      case 'pattern-recognition':
        // Alternate between fragment-matching and find-the-piece
        if (round % 2 === 1) {
          return await generateFragmentMatching(difficulty);
        } else {
          return await generateFindThePiece(difficulty);
        }

      case 'color-discrimination':
        // Alternate between gradient-sort and odd-one-out
        if (round % 2 === 1) {
          return await generateColorExercise(difficulty, 'gradient-sort');
        } else {
          return await generateColorExercise(difficulty, 'odd-one-out');
        }

      default:
        throw new Error(`Unknown skillId: ${skillId}`);
    }
  }

  // Handle countdown complete - start exercise
  const handleCountdownComplete = useCallback(() => {
    setSessionState('exercise');
  }, []);

  // Handle exercise answer (for Pattern Recognition exercises)
  const handlePatternAnswer = useCallback(
    (answer: number | string, responseTimeMs: number) => {
      if (!exerciseData) return;

      let isCorrect = false;

      if (exerciseData.type === 'fragment-matching') {
        const exercise = exerciseData as FragmentMatchingExercise;
        isCorrect = (answer as number) === exercise.correctIndex;
      } else if (exerciseData.type === 'find-the-piece') {
        const exercise = exerciseData as FindThePieceExercise;
        isCorrect = (answer as string) === exercise.correctPieceId;
      }

      // Record result
      const newRoundResults = [
        ...roundResults,
        { correct: isCorrect, responseTime: responseTimeMs },
      ];
      setRoundResults(newRoundResults);

      // Move to next round or complete skill
      if (currentRound < ROUNDS_PER_SKILL) {
        // Next round
        setCurrentRound(currentRound + 1);
        setExerciseData(null); // Clear to trigger new exercise generation
        setSessionState('countdown');
      } else {
        // Skill complete (all 10 rounds done)
        handleSkillComplete(newRoundResults);
      }
    },
    [exerciseData, currentRound, roundResults]
  );

  // Handle exercise answer (for Color exercises)
  const handleColorAnswer = useCallback(
    (answer: number | number[]) => {
      if (!exerciseData) return;

      const responseTime = Date.now() - roundStartTime;
      let isCorrect = false;

      if (
        exerciseData.type === 'gradient-sort' ||
        exerciseData.type === 'odd-one-out'
      ) {
        const exercise = exerciseData as ColorExercise;
        const result = scoreColorResponse(exercise, answer, responseTime);
        isCorrect = result.correct;
      }

      // Record result
      const newRoundResults = [
        ...roundResults,
        { correct: isCorrect, responseTime },
      ];
      setRoundResults(newRoundResults);

      // Move to next round or complete skill
      if (currentRound < ROUNDS_PER_SKILL) {
        // Next round
        setCurrentRound(currentRound + 1);
        setExerciseData(null); // Clear to trigger new exercise generation
        setSessionState('countdown');
      } else {
        // Skill complete (all 10 rounds done)
        handleSkillComplete(newRoundResults);
      }
    },
    [exerciseData, currentRound, roundStartTime, roundResults]
  );

  // Handle exercise timeout
  const handleTimeout = useCallback(() => {
    if (!exerciseData) return;

    // Record as incorrect with max response time
    const responseTime = exerciseData.timeLimit * 1000;
    const newRoundResults = [
      ...roundResults,
      { correct: false, responseTime },
    ];
    setRoundResults(newRoundResults);

    // Move to next round or complete
    if (currentRound < ROUNDS_PER_SKILL) {
      setCurrentRound(currentRound + 1);
      setExerciseData(null);
      setSessionState('countdown');
    } else {
      handleSkillComplete(newRoundResults);
    }
  }, [exerciseData, currentRound, roundResults]);

  // Handle skill completion (all 10 rounds done)
  const handleSkillComplete = useCallback(
    async (finalResults: Array<{ correct: boolean; responseTime: number }>) => {
      if (!assessmentId) return;

      // Calculate skill metrics (aggregate all 10 rounds)
      const correctCount = finalResults.filter((r) => r.correct).length;
      const accuracy = (correctCount / finalResults.length) * 100;
      const avgResponseTime =
        finalResults.reduce((sum, r) => sum + r.responseTime, 0) /
        finalResults.length;

      // Load current assessment
      const incomplete = await loadIncompleteAssessment(userId);
      if (!incomplete) return;

      // Create a SINGLE exercise result for this skill (aggregates all 10 rounds)
      const exerciseResult: ExerciseResult = {
        skillId,
        exerciseType: exerciseData?.type || 'unknown',
        accuracy,
        averageResponseTime: avgResponseTime,
        roundResults: finalResults,
      };

      // Update exercise results
      const updatedResults = [
        ...(incomplete.exerciseResults || []),
        exerciseResult,
      ];

      // Update completed skills
      let updatedCompletedSkills = [...completedSkills];
      if (!completedSkills.includes(skillId)) {
        updatedCompletedSkills.push(skillId);
      }

      // Check if assessment is complete
      const complete = isAssessmentComplete({
        completedSkills: updatedCompletedSkills,
      });

      // Save progress
      await saveAssessmentProgress({
        id: assessmentId,
        userId,
        startedAt: incomplete.startedAt,
        exerciseResults: updatedResults,
        status: complete ? 'completed' : 'in-progress',
        completedAt: complete ? new Date() : undefined,
        skillScores: incomplete.skillScores,
        weakestSkills: incomplete.weakestSkills,
        recommendations: incomplete.recommendations,
      });

      // Navigate to next skill or results
      if (complete) {
        router.push(`/assessment/results?id=${assessmentId}`);
      } else {
        // Get next skill
        const currentSkillIndex = ASSESSMENT_SKILL_ORDER.indexOf(skillId as any);
        const nextSkillIndex = currentSkillIndex + 1;

        if (nextSkillIndex < ASSESSMENT_SKILL_ORDER.length) {
          const nextSkill = ASSESSMENT_SKILL_ORDER[nextSkillIndex];
          router.push(`/assessment/${nextSkill}`);
        } else {
          router.push(`/assessment/results?id=${assessmentId}`);
        }
      }
    },
    [assessmentId, exerciseData, skillId, completedSkills, userId, router]
  );

  // Handle exit
  const handleExit = useCallback(async () => {
    // Progress is already saved, just navigate back
    router.push('/assessment');
  }, [router]);

  // Calculate progress for progress bar
  const completedRoundsCount =
    completedSkills.length * ROUNDS_PER_SKILL +
    (completedSkills.includes(skillId) ? 0 : currentRound - 1);

  // Render loading state
  if (sessionState === 'loading') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p>Loading assessment...</p>
      </div>
    );
  }

  // Render countdown
  if (sessionState === 'countdown') {
    return (
      <div data-testid="assessment-exercise-page">
        <AssessmentProgress
          currentSkill={skillId}
          currentExercise={currentRound}
          totalExercises={TOTAL_ROUNDS}
          completedExercises={completedRoundsCount}
        />
        <CountdownTimer onComplete={handleCountdownComplete} />
      </div>
    );
  }

  // Render exercise
  if (!exerciseData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p>Loading exercise...</p>
      </div>
    );
  }

  return (
    <div data-testid="assessment-exercise-page">
      <AssessmentProgress
        currentSkill={skillId}
        currentExercise={currentRound}
        totalExercises={TOTAL_ROUNDS}
        completedExercises={completedRoundsCount}
      />
      <ExerciseContainer
        moduleId={skillId}
        difficulty="medium"
        currentRound={currentRound}
        totalRounds={ROUNDS_PER_SKILL}
        timerSeconds={exerciseData.timeLimit}
        onTimerComplete={handleTimeout}
        onExit={handleExit}
        assessmentMode={true}
      >
        {exerciseData.type === 'fragment-matching' && (
          <FragmentMatching
            exercise={exerciseData as FragmentMatchingExercise}
            onAnswer={handlePatternAnswer}
            startTime={roundStartTime}
          />
        )}
        {exerciseData.type === 'find-the-piece' && (
          <FindThePiece
            exercise={exerciseData as FindThePieceExercise}
            onAnswer={handlePatternAnswer}
            startTime={roundStartTime}
          />
        )}
        {exerciseData.type === 'gradient-sort' && (
          <GradientSort
            exercise={exerciseData as ColorExercise}
            onSubmit={handleColorAnswer}
          />
        )}
        {exerciseData.type === 'odd-one-out' && (
          <OddColorOut
            exercise={exerciseData as ColorExercise}
            onSubmit={handleColorAnswer}
          />
        )}
      </ExerciseContainer>
    </div>
  );
}
