/**
 * Assessment Exercise Page
 * Story 5.2: Assessment Exercise Flow
 * Story 5.4: Weakness Identification
 *
 * Displays assessment exercises for a specific skill category.
 * - Generates a NEW exercise for each of 10 rounds per skill
 * - Four skills assessed: pattern-recognition, color-discrimination, mental-rotation, visual-search
 * - Shows progress bar (X of 8 total exercises)
 * - No feedback during exercises (assessment mode)
 * - Exit saves progress and returns to /assessment
 * - Auto-navigates to next skill after 10 rounds complete
 * - Calculates skill scores and identifies weaknesses on completion
 *
 * Route: /assessment/[skillId]
 *
 * ARCHITECTURE:
 * - Each round generates a NEW exercise (not one exercise with multiple rounds)
 * - Uses training store's round counter architecture
 * - 10 rounds per skill (4 skills × 2 exercises × 10 rounds = 8 exercises total, 80 rounds)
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
import { SameOrDifferent } from '@/components/training/exercises/same-or-different';
import { AngleMatching } from '@/components/training/exercises/angle-matching';
import { TargetFinding } from '@/components/training/exercises/target-finding';
import { ColorHunt } from '@/components/training/exercises/color-hunt';
import { useUserStore } from '@/lib/stores/user-store';
import {
  saveAssessmentProgress,
  loadIncompleteAssessment,
  isAssessmentComplete,
  ASSESSMENT_SKILL_ORDER,
  type ExerciseResult,
} from '@/lib/utils/assessment-helpers';
import {
  calculateSkillScore,
  EXPECTED_PERFORMANCE_MEDIUM,
  identifyWeaknesses,
} from '@/lib/utils/assessment-scoring';
import { generateRecommendations } from '@/lib/utils/training-recommendations';
import type {
  FragmentMatchingExercise,
  FindThePieceExercise,
} from '@/lib/exercises/pattern-recognition/types';
import type { ColorExercise } from '@/lib/exercises/color-discrimination/types';
import type { RotationExercise } from '@/lib/exercises/mental-rotation/types';
import type { VisualSearchExercise } from '@/lib/exercises/visual-search/types';
import { scoreColorResponse } from '@/lib/exercises/color-discrimination/scorer';
import { generateFragmentMatching, generateFindThePiece } from '@/lib/exercises/pattern-recognition/generator';
import { generateColorExercise } from '@/lib/exercises/color-discrimination/generator';
import { toast } from 'sonner';

type SessionState = 'loading' | 'countdown' | 'exercise';
type ExerciseType = FragmentMatchingExercise | FindThePieceExercise | ColorExercise | RotationExercise | VisualSearchExercise;

const ROUNDS_PER_EXERCISE = 10;
const EXERCISES_PER_SKILL = 2;
const TOTAL_EXERCISES = 8; // 4 skills × 2 exercises each

export default function AssessmentExercisePage({
  params,
}: {
  params: Promise<{ skillId: string }>;
}) {
  const { skillId } = use(params);
  const router = useRouter();
  const userId = useUserStore((s) => s.currentUser?.id || 'guest');

  // Assessment state
  const [sessionState, setSessionState] = useState<SessionState>('loading');
  const [assessmentId, setAssessmentId] = useState<string | null>(null);
  const [currentExercise, setCurrentExercise] = useState(1); // 1-2 for current skill
  const [currentRound, setCurrentRound] = useState(1); // 1-10 for current exercise
  const [completedSkills, setCompletedSkills] = useState<string[]>([]);
  const [exerciseData, setExerciseData] = useState<ExerciseType | null>(null);
  const [roundStartTime, setRoundStartTime] = useState<number>(0);
  const [roundResults, setRoundResults] = useState<
    Array<{ correct: boolean; responseTime: number }>
  >([]);

  // Load incomplete assessment or start new one
  useEffect(() => {
    async function initializeAssessment() {
      // Validate skillId first
      if (!ASSESSMENT_SKILL_ORDER.includes(skillId as any)) {
        router.push('/assessment');
        return;
      }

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
          // No exercises done for this skill yet
          setCurrentExercise(1);
          setCurrentRound(1);
        } else if (resultsForSkill.length >= EXERCISES_PER_SKILL) {
          // All exercises done for this skill, shouldn't be on this page
          router.push('/assessment');
          return;
        } else {
          // Resume from next exercise (resultsForSkill.length + 1)
          setCurrentExercise(resultsForSkill.length + 1);
          setCurrentRound(1);
        }

        // Get completed skills (skills with 2 exercises done)
        const skillsWithResults = new Map<string, number>();
        (incomplete.exerciseResults || []).forEach((r: ExerciseResult) => {
          const count = skillsWithResults.get(r.skillId) || 0;
          skillsWithResults.set(r.skillId, count + 1);
        });
        const completedSkillsList = Array.from(skillsWithResults.entries())
          .filter(([_, count]) => count >= EXERCISES_PER_SKILL)
          .map(([skill]) => skill);
        setCompletedSkills(completedSkillsList);
      } else {
        // Start new assessment
        const newId = crypto.randomUUID();
        setAssessmentId(newId);
        setCurrentExercise(1);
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
      generateExerciseForExerciseNumber(currentExercise)
        .then((exercise) => {
          setExerciseData(exercise);
          setRoundStartTime(Date.now());
        })
        .catch((error) => {
          console.error('Failed to generate assessment exercise:', error);
          toast.error('Failed to load exercise');
        });
    }
  }, [sessionState, exerciseData, skillId, currentExercise]);

  // Generate exercise based on skill and exercise number (1 or 2)
  async function generateExerciseForExerciseNumber(exerciseNum: number): Promise<ExerciseType> {
    const difficulty = 'medium'; // Fixed for assessment

    switch (skillId) {
      case 'pattern-recognition':
        // Exercise 1: fragment-matching, Exercise 2: find-the-piece
        if (exerciseNum === 1) {
          return await generateFragmentMatching(difficulty);
        } else {
          return await generateFindThePiece(difficulty);
        }

      case 'color-discrimination':
        // Exercise 1: gradient-sort, Exercise 2: odd-one-out
        if (exerciseNum === 1) {
          return await generateColorExercise(difficulty, 'gradient-sort');
        } else {
          return await generateColorExercise(difficulty, 'odd-one-out');
        }

      case 'mental-rotation':
        // Exercise 1: same-different, Exercise 2: angle-match
        const { generateRotationExercise } = await import('@/lib/exercises/mental-rotation/generator');
        if (exerciseNum === 1) {
          return await generateRotationExercise(difficulty, 'same-different');
        } else {
          return await generateRotationExercise(difficulty, 'angle-match');
        }

      case 'visual-search':
        // Exercise 1: target-finding, Exercise 2: color-hunt
        const { generateVisualSearchExercise } = await import('@/lib/exercises/visual-search/generator');
        if (exerciseNum === 1) {
          return await generateVisualSearchExercise(difficulty, 'target-finding');
        } else {
          return await generateVisualSearchExercise(difficulty, 'color-hunt');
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

      // Move to next round or complete exercise
      if (currentRound < ROUNDS_PER_EXERCISE) {
        // Next round in same exercise
        setCurrentRound(currentRound + 1);
        setExerciseData(null); // Clear to trigger new exercise generation
        setSessionState('countdown');
      } else {
        // Exercise complete (all 10 rounds done)
        handleExerciseComplete(newRoundResults);
      }
    },
    [exerciseData, currentRound, currentExercise, roundResults]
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

      // Move to next round or complete exercise
      if (currentRound < ROUNDS_PER_EXERCISE) {
        // Next round in same exercise
        setCurrentRound(currentRound + 1);
        setExerciseData(null); // Clear to trigger new exercise generation
        setSessionState('countdown');
      } else {
        // Exercise complete (all 10 rounds done)
        handleExerciseComplete(newRoundResults);
      }
    },
    [exerciseData, currentRound, currentExercise, roundStartTime, roundResults]
  );

  // Wrapper functions for components that don't provide responseTimeMs
  const handleRotationAnswer = useCallback(
    (answer: 'same' | 'different' | number) => {
      const responseTime = Date.now() - roundStartTime;
      handlePatternAnswer(answer, responseTime);
    },
    [handlePatternAnswer, roundStartTime]
  );

  const handleVisualSearchAnswer = useCallback(
    (selectedIndices: number[]) => {
      const responseTime = Date.now() - roundStartTime;
      // Visual search exercises return arrays, but handlePatternAnswer expects single value
      // Use the first selected index or -1 if none selected
      handlePatternAnswer(selectedIndices[0] ?? -1, responseTime);
    },
    [handlePatternAnswer, roundStartTime]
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

    // Move to next round or complete exercise
    if (currentRound < ROUNDS_PER_EXERCISE) {
      setCurrentRound(currentRound + 1);
      setExerciseData(null);
      setSessionState('countdown');
    } else {
      handleExerciseComplete(newRoundResults);
    }
  }, [exerciseData, currentRound, currentExercise, roundResults]);

  // Handle exercise completion (all 10 rounds of current exercise done)
  const handleExerciseComplete = useCallback(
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

      // Create exercise result for this exercise (aggregates 10 rounds)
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

      // Save progress
      await saveAssessmentProgress({
        id: assessmentId,
        userId,
        startedAt: incomplete.startedAt,
        exerciseResults: updatedResults,
        status: 'in-progress',
        skillScores: incomplete.skillScores,
        weakestSkills: incomplete.weakestSkills,
        recommendations: incomplete.recommendations,
      });

      // Determine next step: next exercise within skill, or next skill
      if (currentExercise < EXERCISES_PER_SKILL) {
        // Move to exercise 2 of this skill
        setCurrentExercise(currentExercise + 1);
        setCurrentRound(1);
        setRoundResults([]);
        setExerciseData(null);
        setSessionState('countdown');
      } else {
        // Skill complete (both exercises done), move to next skill
        const updatedCompletedSkills = [...completedSkills, skillId];
        setCompletedSkills(updatedCompletedSkills);

        // Check if entire assessment is complete
        const complete = isAssessmentComplete({
          completedSkills: updatedCompletedSkills,
        });

        if (complete) {
          // Calculate skill scores from exercise results
          const skillScores: Record<string, number> = {};

          for (const skill of ASSESSMENT_SKILL_ORDER) {
            // Filter results for this skill
            const skillResults = updatedResults.filter(r => r.skillId === skill);

            if (skillResults.length > 0) {
              // Calculate score using assessment scoring algorithm
              const scoreOutput = calculateSkillScore(skillResults, EXPECTED_PERFORMANCE_MEDIUM);
              skillScores[skill] = Math.round(scoreOutput.score); // Round to whole number

              // Log score breakdown in development
              if (process.env.NODE_ENV === 'development') {
                console.log(`[Assessment] ${skill} score:`, {
                  score: scoreOutput.score,
                  accuracy: scoreOutput.accuracyComponent,
                  speed: scoreOutput.speedComponent,
                  consistency: scoreOutput.consistencyBonus,
                });
              }
            }
          }

          // Identify weaknesses from skill scores (Story 5.4)
          const weaknessOutput = identifyWeaknesses({
            skillScores,
            exerciseResults: updatedResults,
            threshold: 50, // Skills below 50 are weak
          });

          // Log weakness identification in development
          if (process.env.NODE_ENV === 'development') {
            console.log('[Assessment] Weakness Identification:', {
              weakestSkills: weaknessOutput.weakestSkills,
              rankings: weaknessOutput.rankings,
            });
          }

          // Generate training recommendations (Story 5.6)
          const recommendations = generateRecommendations({
            id: assessmentId,
            userId,
            startedAt: incomplete.startedAt,
            completedAt: new Date(),
            skillScores,
            weakestSkills: weaknessOutput.weakestSkills,
            exerciseResults: updatedResults,
            synced: false,
          });

          // Log recommendations in development
          if (process.env.NODE_ENV === 'development') {
            console.log('[Assessment] Training Recommendations:', {
              count: recommendations.length,
              recommendations: recommendations.map(r => ({
                priority: r.priority,
                module: r.moduleName,
                score: r.skillScore,
              })),
            });
          }

          // Mark assessment as completed
          await saveAssessmentProgress({
            id: assessmentId,
            userId,
            startedAt: incomplete.startedAt,
            exerciseResults: updatedResults,
            status: 'completed',
            completedAt: new Date(),
            skillScores, // Story 5.3: Populated with calculated scores
            weakestSkills: weaknessOutput.weakestSkills, // Story 5.4: Top 3-5 weakest skills
            recommendations, // Story 5.6: Personalized training recommendations
          });
          router.push(`/assessment/results?id=${assessmentId}`);
        } else {
          // Navigate to next skill
          const currentSkillIndex = ASSESSMENT_SKILL_ORDER.indexOf(skillId as any);
          const nextSkillIndex = currentSkillIndex + 1;

          if (nextSkillIndex < ASSESSMENT_SKILL_ORDER.length) {
            const nextSkill = ASSESSMENT_SKILL_ORDER[nextSkillIndex];
            router.push(`/assessment/${nextSkill}`);
          } else {
            router.push(`/assessment/results?id=${assessmentId}`);
          }
        }
      }
    },
    [assessmentId, exerciseData, skillId, currentExercise, completedSkills, userId, router]
  );

  // Handle exit
  const handleExit = useCallback(async () => {
    // Progress is already saved, just navigate back
    router.push('/assessment');
  }, [router]);

  // Calculate progress for progress bar
  // Total exercises completed = (completed skills × 2) + (current skill exercises completed)
  const completedExercisesCount =
    completedSkills.length * EXERCISES_PER_SKILL +
    (completedSkills.includes(skillId) ? 0 : currentExercise - 1);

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
          currentExercise={currentExercise}
          totalExercises={TOTAL_EXERCISES}
          completedExercises={completedExercisesCount}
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
        currentExercise={currentExercise}
        totalExercises={TOTAL_EXERCISES}
        completedExercises={completedExercisesCount}
      />
      <ExerciseContainer
        moduleId={skillId}
        difficulty="medium"
        currentRound={currentRound}
        totalRounds={ROUNDS_PER_EXERCISE}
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
        {exerciseData.type === 'same-different' && (
          <SameOrDifferent
            exercise={exerciseData as RotationExercise}
            onSubmit={handleRotationAnswer}
          />
        )}
        {exerciseData.type === 'angle-match' && (
          <AngleMatching
            exercise={exerciseData as RotationExercise}
            onSubmit={handleRotationAnswer}
          />
        )}
        {exerciseData.type === 'target-finding' && (
          <TargetFinding
            exercise={exerciseData as VisualSearchExercise}
            onSubmit={handleVisualSearchAnswer}
          />
        )}
        {exerciseData.type === 'color-hunt' && (
          <ColorHunt
            exercise={exerciseData as VisualSearchExercise}
            onSubmit={handleVisualSearchAnswer}
          />
        )}
      </ExerciseContainer>
    </div>
  );
}
