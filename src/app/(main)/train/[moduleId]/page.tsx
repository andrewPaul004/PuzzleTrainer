/**
 * Training Module Page
 * Story 3.2: Training Session Container & Flow
 *
 * Implements full training session lifecycle:
 * - Intro screen with module info and difficulty selector
 * - 3-2-1 countdown animation
 * - Exercise container with timer, round counter, exit controls
 * - Placeholder exercise content (actual exercises in Stories 3.5/3.6)
 * - Session state machine: intro → countdown → exercise → complete
 *
 * Route: /train/[moduleId]
 *
 * @see docs/sprint-artifacts/3-2-training-session-container-flow.md
 */

'use client';

import { use, useState, useCallback, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { CountdownTimer } from '@/components/training/countdown-timer';
import { ExerciseContainer } from '@/components/training/exercise-container';
import { FeedbackFlash } from '@/components/training/feedback-flash';
import { SessionComplete } from '@/components/training/session-complete';
import { DifficultySelector } from '@/components/training/difficulty-selector';
import { FragmentMatching } from '@/components/training/exercises/fragment-matching';
import { FindThePiece } from '@/components/training/exercises/find-the-piece';
import { GradientSort } from '@/components/training/exercises/gradient-sort';
import { OddColorOut } from '@/components/training/exercises/odd-color-out';
import { HueMatching } from '@/components/training/exercises/hue-matching';
import { SameOrDifferent } from '@/components/training/exercises/same-or-different';
import { AngleMatching } from '@/components/training/exercises/angle-matching';
import { TargetFinding } from '@/components/training/exercises/target-finding';
import { ColorHunt } from '@/components/training/exercises/color-hunt';
import { getSkillById, type Skill } from '@/lib/constants/skills';
import { useTrainingStore, type SessionSummary } from '@/lib/stores/training-store';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { useGamificationStore } from '@/lib/stores/gamification-store';
import { useAudio } from '@/hooks/use-audio';
import { useDailyChallenge } from '@/hooks/use-daily-challenge';
import { generateFragmentMatching, generateFindThePiece } from '@/lib/exercises/pattern-recognition/generator';
import type { FragmentMatchingExercise, FindThePieceExercise } from '@/lib/exercises/pattern-recognition/types';
import { generateColorExercise } from '@/lib/exercises/color-discrimination/generator';
import { scoreColorResponse } from '@/lib/exercises/color-discrimination/scorer';
import type { ColorExercise } from '@/lib/exercises/color-discrimination/types';
import { generateRotationExercise } from '@/lib/exercises/mental-rotation/generator';
import { scoreRotationResponse } from '@/lib/exercises/mental-rotation/scorer';
import type { RotationExercise } from '@/lib/exercises/mental-rotation/types';
import { generateVisualSearchExercise } from '@/lib/exercises/visual-search/generator';
import { scoreVisualSearchResponse } from '@/lib/exercises/visual-search/scorer';
import type { VisualSearchExercise } from '@/lib/exercises/visual-search/types';
import { checkChallengeCompletion } from '@/lib/gamification/challenge-generator';
import { db } from '@/lib/db';
import { toast } from 'sonner';

type SessionState = 'intro' | 'countdown' | 'exercise' | 'feedback' | 'complete';
type Difficulty = 'easy' | 'medium' | 'hard';

export default function TrainingModulePage({ params }: { params: Promise<{ moduleId: string }> }) {
  const { moduleId } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();

  // Get module data from skills constants
  const skill: Skill | null = getSkillById(moduleId) ?? null;

  // State management
  const [sessionState, setSessionState] = useState<SessionState>('intro');
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty | null>(null);
  const [feedbackType, setFeedbackType] = useState<'correct' | 'incorrect' | null>(null);
  const [roundStartTime, setRoundStartTime] = useState<number>(0);
  const [sessionSummary, setSessionSummary] = useState<SessionSummary | null>(null);
  const [currentExercise, setCurrentExercise] = useState<FragmentMatchingExercise | FindThePieceExercise | ColorExercise | RotationExercise | VisualSearchExercise | null>(null);

  // Zustand stores
  const { activeSession, startSession, completeRound, endSession, abandonSession } = useTrainingStore();
  const { defaultDifficulty, setDefaultDifficulty } = useSettingsStore();
  const { addXP } = useGamificationStore();

  // Daily challenge hook (Story 7.6: Challenge completion detection)
  const userId = 'guest-temp'; // TODO: Get from userStore when auth is implemented
  const { challenge } = useDailyChallenge(userId);

  // Audio feedback
  const { playCorrect, playIncorrect } = useAudio();

  // Initialize difficulty from query param or settings after store hydration
  useEffect(() => {
    // First check if difficulty is in query params (for E2E tests)
    const difficultyParam = searchParams.get('difficulty');
    if (difficultyParam && ['easy', 'medium', 'hard'].includes(difficultyParam)) {
      setSelectedDifficulty(difficultyParam as Difficulty);
    } else if (defaultDifficulty && selectedDifficulty !== defaultDifficulty) {
      setSelectedDifficulty(defaultDifficulty);
    }
  }, [defaultDifficulty, selectedDifficulty, searchParams]);

  // Story 3.8: Check if we have a resumed session and skip to exercise state
  useEffect(() => {
    if (activeSession && activeSession.currentRound > 0) {
      // This is a resumed session, skip intro and countdown
      setSessionState('exercise');
      setSelectedDifficulty(activeSession.difficulty);
    }
  }, [activeSession]);

  // Handle difficulty change and persist to settings
  const handleDifficultyChange = useCallback((difficulty: Difficulty) => {
    setSelectedDifficulty(difficulty);
    setDefaultDifficulty(difficulty);
  }, [setDefaultDifficulty]);

  // Generate exercise and set round start time when entering exercise state
  // Story 3.6: Alternates between Fragment Matching (even rounds) and Find the Piece (odd rounds)
  // Story 4.1: Color Discrimination - Gradient Sorting (all rounds)
  useEffect(() => {
    if (sessionState === 'exercise' && activeSession) {
      if (moduleId === 'pattern-recognition') {
        // Determine exercise type based on round number
        // Even rounds (2, 4, 6, 8, 10): Fragment Matching
        // Odd rounds (1, 3, 5, 7, 9): Find the Piece
        const isFragmentMatching = activeSession.currentRound % 2 === 0;

        // Generate appropriate exercise for this round
        const generatePromise = isFragmentMatching
          ? generateFragmentMatching(activeSession.difficulty)
          : generateFindThePiece(activeSession.difficulty);

        generatePromise
          .then((exercise) => {
            setCurrentExercise(exercise);
            setRoundStartTime(Date.now());
          })
          .catch((error) => {
            console.error('Failed to generate exercise:', error);
          });
      } else if (moduleId === 'color-discrimination') {
        // Story 4.1, 4.2, 4.3: Alternate between gradient-sort, odd-one-out, and hue-match
        // Override with query param if present (for E2E testing)
        const exerciseTypeParam = searchParams.get('exerciseType');
        const isGradientSort = activeSession.currentRound % 2 === 0;
        const exerciseType = (exerciseTypeParam === 'gradient-sort' || exerciseTypeParam === 'odd-one-out' || exerciseTypeParam === 'hue-match')
          ? exerciseTypeParam
          : (isGradientSort ? 'gradient-sort' : 'odd-one-out');

        const colorBlindMode = useSettingsStore.getState().colorBlindMode;
        const exercise = generateColorExercise(
          activeSession.difficulty,
          exerciseType as 'gradient-sort' | 'odd-one-out' | 'hue-match',
          colorBlindMode !== 'none' ? colorBlindMode : undefined
        );
        setCurrentExercise(exercise);
        setRoundStartTime(Date.now());
      } else if (moduleId === 'mental-rotation') {
        // Story 4.4: Mental Rotation - Same or Different
        // Override with query param if present (for E2E testing)
        const exerciseTypeParam = searchParams.get('exerciseType');
        const exerciseType = (exerciseTypeParam === 'same-different' || exerciseTypeParam === 'angle-match')
          ? exerciseTypeParam
          : 'same-different';

        const exercise = generateRotationExercise(
          activeSession.difficulty,
          exerciseType as 'same-different' | 'angle-match'
        );
        setCurrentExercise(exercise);
        setRoundStartTime(Date.now());
      } else if (moduleId === 'visual-search') {
        // Story 4.6: Visual Search - Target Finding
        // Override with query param if present (for E2E testing)
        const exerciseTypeParam = searchParams.get('exerciseType');
        const exerciseType = (exerciseTypeParam === 'target-finding' || exerciseTypeParam === 'color-hunt')
          ? exerciseTypeParam
          : 'target-finding';

        const exercise = generateVisualSearchExercise(
          activeSession.difficulty,
          exerciseType as 'target-finding' | 'color-hunt'
        );
        setCurrentExercise(exercise);
        setRoundStartTime(Date.now());
      }
    }
  }, [sessionState, activeSession?.currentRound, activeSession?.difficulty, moduleId, searchParams]);

  // Handle invalid moduleId
  if (!skill) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Module Not Found</CardTitle>
            <CardDescription>
              The training module &quot;{moduleId}&quot; does not exist.
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <Button onClick={() => router.push('/train')}>
              Back to Training Modules
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  // Handle unavailable module
  if (!skill.isAvailable) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Module Locked</CardTitle>
            <CardDescription>
              The {skill.name} module is not yet available. Check back soon!
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <Button onClick={() => router.push('/train')}>
              Back to Training Modules
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  // Start training session
  const handleStartTraining = useCallback(async () => {
    if (!selectedDifficulty) return;

    // Start session in training store (creates Dexie record)
    await startSession(moduleId, selectedDifficulty);

    // Transition to countdown
    setSessionState('countdown');
  }, [moduleId, selectedDifficulty, startSession]);

  // After countdown completes
  const handleCountdownComplete = useCallback(() => {
    setSessionState('exercise');
  }, []);

  // Handle placeholder exercise response
  const handleExerciseResponse = useCallback((correct: boolean) => {
    if (!activeSession) return;

    // Calculate response time
    const responseTimeMs = Date.now() - roundStartTime;

    // Show feedback (AC1)
    setFeedbackType(correct ? 'correct' : 'incorrect');
    setSessionState('feedback');

    // Play audio feedback (AC2)
    if (correct) {
      playCorrect();
    } else {
      playIncorrect();
    }

    // Record round result (AC4, AC5)
    completeRound({ correct, responseTimeMs });
  }, [activeSession, roundStartTime, playCorrect, playIncorrect, completeRound]);

  // Handle Fragment Matching answer
  const handleFragmentMatchingAnswer = useCallback((selectedIndex: number, responseTimeMs: number) => {
    if (!currentExercise || currentExercise.type !== 'fragment-matching') return;

    const isCorrect = selectedIndex === currentExercise.correctIndex;

    // Show feedback
    setFeedbackType(isCorrect ? 'correct' : 'incorrect');
    setSessionState('feedback');

    // Play audio feedback
    if (isCorrect) {
      playCorrect();
    } else {
      playIncorrect();
    }

    // Record round result with exercise type
    completeRound({
      correct: isCorrect,
      responseTimeMs,
      exerciseType: 'fragment-matching'
    });
  }, [currentExercise, playCorrect, playIncorrect, completeRound]);

  // Handle Find the Piece answer
  // Story 3.6: AC10 - Save round result with exerciseType='find-the-piece'
  const handleFindThePieceAnswer = useCallback((selectedPieceId: string, responseTimeMs: number) => {
    if (!currentExercise || currentExercise.type !== 'find-the-piece') return;

    const isCorrect = selectedPieceId === currentExercise.correctPieceId;

    // Show feedback
    setFeedbackType(isCorrect ? 'correct' : 'incorrect');
    setSessionState('feedback');

    // Play audio feedback
    if (isCorrect) {
      playCorrect();
    } else {
      playIncorrect();
    }

    // Record round result with exercise type
    completeRound({
      correct: isCorrect,
      responseTimeMs,
      exerciseType: 'find-the-piece'
    });
  }, [currentExercise, playCorrect, playIncorrect, completeRound]);

  // Handle Gradient Sort answer
  // Story 4.1: AC-CD-1 - Score gradient sorting with partial credit
  const handleGradientSortAnswer = useCallback((userAnswer: number[]) => {
    if (!currentExercise || currentExercise.type !== 'gradient-sort') return;

    const responseTimeMs = Date.now() - roundStartTime;

    // Score the answer using the color discrimination scorer
    const result = scoreColorResponse(currentExercise, userAnswer, responseTimeMs);

    // Show feedback (correct if score >= 70, partial credit otherwise)
    const isCorrect = result.correct;
    setFeedbackType(isCorrect ? 'correct' : 'incorrect');
    setSessionState('feedback');

    // Play audio feedback
    if (isCorrect) {
      playCorrect();
    } else {
      playIncorrect();
    }

    // Record round result with exercise type
    completeRound({
      correct: isCorrect,
      responseTimeMs,
      exerciseType: 'gradient-sort',
    });
  }, [currentExercise, roundStartTime, playCorrect, playIncorrect, completeRound]);

  // Handle Odd Color Out answer
  // Story 4.2: AC-CD-2 - Score odd-one-out (binary correctness)
  const handleOddColorOutAnswer = useCallback((userAnswer: number) => {
    if (!currentExercise || currentExercise.type !== 'odd-one-out') return;

    const responseTimeMs = Date.now() - roundStartTime;

    // Score the answer using the color discrimination scorer
    const result = scoreColorResponse(currentExercise, userAnswer, responseTimeMs);

    // Show feedback (correct/incorrect)
    const isCorrect = result.correct;
    setFeedbackType(isCorrect ? 'correct' : 'incorrect');
    setSessionState('feedback');

    // Play audio feedback
    if (isCorrect) {
      playCorrect();
    } else {
      playIncorrect();
    }

    // Record round result with exercise type
    completeRound({
      correct: isCorrect,
      responseTimeMs,
      exerciseType: 'odd-one-out',
    });
  }, [currentExercise, roundStartTime, playCorrect, playIncorrect, completeRound]);

  // Handle hue matching answer (Story 4.3)
  const handleHueMatchingAnswer = useCallback((userAnswer: number) => {
    if (!currentExercise || currentExercise.type !== 'hue-match') return;

    const responseTimeMs = Date.now() - roundStartTime;

    // Score the answer using the color discrimination scorer
    const result = scoreColorResponse(currentExercise, userAnswer, responseTimeMs);

    // Show feedback (correct/incorrect)
    const isCorrect = result.correct;
    setFeedbackType(isCorrect ? 'correct' : 'incorrect');
    setSessionState('feedback');

    // Play audio feedback
    if (isCorrect) {
      playCorrect();
    } else {
      playIncorrect();
    }

    // Record round result with exercise type
    completeRound({
      correct: isCorrect,
      responseTimeMs,
      exerciseType: 'hue-match',
    });
  }, [currentExercise, roundStartTime, playCorrect, playIncorrect, completeRound]);

  // Handle same/different answer (Story 4.4)
  const handleSameOrDifferentAnswer = useCallback((userAnswer: 'same' | 'different') => {
    if (!currentExercise || currentExercise.type !== 'same-different') return;

    const responseTimeMs = Date.now() - roundStartTime;

    // Score the answer using the mental rotation scorer
    const result = scoreRotationResponse(currentExercise, userAnswer, responseTimeMs);

    // Show feedback (correct/incorrect)
    const isCorrect = result.correct;
    setFeedbackType(isCorrect ? 'correct' : 'incorrect');
    setSessionState('feedback');

    // Play audio feedback
    if (isCorrect) {
      playCorrect();
    } else {
      playIncorrect();
    }

    // Record round result with exercise type
    completeRound({
      correct: isCorrect,
      responseTimeMs,
      exerciseType: 'same-different',
    });
  }, [currentExercise, roundStartTime, playCorrect, playIncorrect, completeRound]);

  // Handle angle-match answer (Story 4.5)
  const handleAngleMatchAnswer = useCallback((answerIndex: number) => {
    if (!currentExercise || currentExercise.type !== 'angle-match') return;

    const responseTimeMs = Date.now() - roundStartTime;

    // Score the answer using the mental rotation scorer
    const result = scoreRotationResponse(currentExercise, answerIndex, responseTimeMs);

    // Show feedback (correct/incorrect)
    const isCorrect = result.correct;
    setFeedbackType(isCorrect ? 'correct' : 'incorrect');
    setSessionState('feedback');

    // Play audio feedback
    if (isCorrect) {
      playCorrect();
    } else {
      playIncorrect();
    }

    // Record round result with exercise type
    completeRound({
      correct: isCorrect,
      responseTimeMs,
      exerciseType: 'angle-match',
    });
  }, [currentExercise, roundStartTime, playCorrect, playIncorrect, completeRound]);

  // Handle target-finding answer (Story 4.6)
  const handleTargetFindingAnswer = useCallback((selectedIndices: number[]) => {
    if (!currentExercise || currentExercise.type !== 'target-finding') return;

    const responseTimeMs = Date.now() - roundStartTime;

    // Score the answer using the visual search scorer
    const result = scoreVisualSearchResponse(currentExercise, selectedIndices, responseTimeMs);

    // Show feedback (correct/incorrect based on partial credit)
    const isCorrect = result.correct;
    setFeedbackType(isCorrect ? 'correct' : 'incorrect');
    setSessionState('feedback');

    // Play audio feedback
    if (isCorrect) {
      playCorrect();
    } else {
      playIncorrect();
    }

    // Record round result with exercise type
    completeRound({
      correct: isCorrect,
      responseTimeMs,
      exerciseType: 'target-finding',
    });
  }, [currentExercise, roundStartTime, playCorrect, playIncorrect, completeRound]);

  // Handle color-hunt answer (Story 4.7)
  const handleColorHuntAnswer = useCallback((selectedIndices: number[]) => {
    if (!currentExercise || currentExercise.type !== 'color-hunt') return;

    const responseTimeMs = Date.now() - roundStartTime;

    // Score the answer using the visual search scorer
    const result = scoreVisualSearchResponse(currentExercise, selectedIndices, responseTimeMs);

    // Show feedback (correct/incorrect based on partial credit)
    const isCorrect = result.correct;
    setFeedbackType(isCorrect ? 'correct' : 'incorrect');
    setSessionState('feedback');

    // Play audio feedback
    if (isCorrect) {
      playCorrect();
    } else {
      playIncorrect();
    }

    // Record round result with exercise type
    completeRound({
      correct: isCorrect,
      responseTimeMs,
      exerciseType: 'color-hunt',
    });
  }, [currentExercise, roundStartTime, playCorrect, playIncorrect, completeRound]);

  // Handle timer completion
  const handleTimerComplete = useCallback(() => {
    // In a real implementation, this would auto-submit the current exercise
    // For now, we'll treat timeout as incorrect answer
    handleExerciseResponse(false);
  }, [handleExerciseResponse]);

  // Handle exit (Story 3.8 AC2)
  const handleExit = useCallback(async () => {
    // Save partial session with status='abandoned'
    if (activeSession) {
      await abandonSession();
      toast.success('Session saved. You can resume later.');
    }

    // Navigate back to training browser
    router.push('/train');
  }, [activeSession, abandonSession, router]);

  // Handle feedback flash complete (AC3)
  const handleFeedbackComplete = useCallback(() => {
    setFeedbackType(null);

    // 500ms pause before next round (AC3)
    setTimeout(async () => {
      if (!activeSession) return;

      // Check if session complete
      const isLastRound = activeSession.currentRound > activeSession.totalRounds;

      if (isLastRound) {
        // Complete session
        const summary = await endSession();
        if (summary) {
          setSessionSummary(summary);

          // Story 7.6: Check daily challenge completion after session ends
          if (challenge && !challenge.completed) {
            try {
              // Get the completed session from Dexie for challenge check
              const completedSession = await db.sessions
                .where('userId')
                .equals(userId)
                .reverse()
                .first();

              if (completedSession) {
                const isCompleted = await checkChallengeCompletion(
                  challenge,
                  {
                    id: completedSession.id,
                    userId: completedSession.userId,
                    moduleId: completedSession.moduleId,
                    score: completedSession.score,
                    completedAt: completedSession.completedAt!,
                  },
                  userId
                );

                if (isCompleted) {
                  // Update challenge in Dexie
                  await db.dailyChallenges.update(challenge.id, {
                    completed: true,
                    completedAt: new Date(),
                    progress: challenge.target.count || challenge.target.scorePercent || 1,
                  });

                  // Award bonus XP
                  addXP(challenge.bonusXP);

                  // Show toast notification
                  toast.success(`Daily Challenge Complete! +${challenge.bonusXP} Bonus XP`, {
                    duration: 5000,
                  });
                }
              }
            } catch (error) {
              console.error('Failed to check challenge completion:', error);
            }
          }
        }
        setSessionState('complete');
      } else {
        // Continue to next round
        setSessionState('exercise');
      }
    }, 500);
  }, [activeSession, endSession, challenge, userId, addXP]);

  // Render function
  // BLOCKER #1 FIX: Resume dialog moved to app-level IncompleteSessionProvider
  // Dialog now appears on ANY page reload, not just /train/[moduleId]
  return (
    <>
      {/* Feedback Flash Overlay (AC1, AC7, AC8) */}
      <FeedbackFlash type={feedbackType} onComplete={handleFeedbackComplete} />

      {/* Session Content */}
      {renderSessionContent()}
    </>
  );

  // Session content renderer
  function renderSessionContent() {
    // Safety check (should never happen due to earlier checks)
    if (!skill) return null;

    // Intro Screen
    if (sessionState === 'intro') {
      return (
        <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-2xl w-full">
          <CardHeader>
            <CardTitle className="text-3xl" data-testid="module-header">{skill.name}</CardTitle>
            <CardDescription className="text-lg">
              {skill.description}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Instructions */}
            <div className="space-y-2">
              <h3 className="font-semibold text-lg">Instructions</h3>
              <p className="text-muted-foreground">
                You will complete 10 rounds of exercises. Each round is timed based on your selected difficulty.
                Answer as quickly and accurately as possible to maximize your score and XP.
              </p>
            </div>

            {/* Difficulty Selector */}
            <div className="space-y-3">
              <h3 className="font-semibold text-lg">Choose your training difficulty level</h3>
              <DifficultySelector
                selectedDifficulty={selectedDifficulty || 'medium'}
                onDifficultyChange={handleDifficultyChange}
              />
              <p className="text-sm text-muted-foreground">
                Time per round: {selectedDifficulty === 'easy' ? '15-20' : selectedDifficulty === 'hard' ? '5' : '10-12'} seconds
              </p>
            </div>
          </CardContent>

          <CardFooter>
            <Button
              size="lg"
              className="w-full"
              onClick={handleStartTraining}
              disabled={!selectedDifficulty}
              data-testid="start-training-button"
            >
              Start Training
            </Button>
          </CardFooter>
          </Card>
        </div>
      );
    }

    // Countdown Screen
    if (sessionState === 'countdown') {
      return <CountdownTimer onComplete={handleCountdownComplete} />;
    }

    // Exercise Screen (AC6: feedback does not interrupt timer)
    if ((sessionState === 'exercise' || sessionState === 'feedback') && activeSession) {
      // Wait for exercise to be generated before rendering (prevents timer race condition)
      if (!currentExercise) {
        return null;
      }

      return (
      <ExerciseContainer
        moduleId={moduleId}
        difficulty={activeSession.difficulty}
        currentRound={activeSession.currentRound}
        totalRounds={activeSession.totalRounds}
        timerSeconds={currentExercise.timeLimit ? Math.ceil(currentExercise.timeLimit / 1000) : activeSession.timer}
        onTimerComplete={handleTimerComplete}
        onExit={handleExit}
        isPaused={activeSession.paused}
      >
        {/* Pattern Recognition: Alternate between Fragment Matching and Find the Piece */}
        {moduleId === 'pattern-recognition' && currentExercise ? (
          currentExercise.type === 'fragment-matching' ? (
            <FragmentMatching
              exercise={currentExercise}
              onAnswer={handleFragmentMatchingAnswer}
              startTime={roundStartTime}
            />
          ) : currentExercise.type === 'find-the-piece' ? (
            <FindThePiece
              exercise={currentExercise}
              onAnswer={handleFindThePieceAnswer}
              startTime={roundStartTime}
            />
          ) : null
        ) : moduleId === 'color-discrimination' && currentExercise ? (
          /* Color Discrimination: Gradient Sort, Odd Color Out, and Hue Matching */
          currentExercise.type === 'gradient-sort' ? (
            <GradientSort
              exercise={currentExercise}
              onSubmit={handleGradientSortAnswer}
            />
          ) : currentExercise.type === 'odd-one-out' ? (
            <OddColorOut
              exercise={currentExercise}
              onSubmit={handleOddColorOutAnswer}
            />
          ) : currentExercise.type === 'hue-match' ? (
            <HueMatching
              exercise={currentExercise}
              onSubmit={handleHueMatchingAnswer}
            />
          ) : null
        ) : moduleId === 'mental-rotation' && currentExercise ? (
          /* Mental Rotation: Same or Different and Angle Matching */
          currentExercise.type === 'same-different' ? (
            <SameOrDifferent
              exercise={currentExercise}
              onSubmit={handleSameOrDifferentAnswer}
            />
          ) : currentExercise.type === 'angle-match' ? (
            <AngleMatching
              exercise={currentExercise}
              onSubmit={handleAngleMatchAnswer}
            />
          ) : null
        ) : moduleId === 'visual-search' && currentExercise ? (
          /* Visual Search: Target Finding and Color Hunt */
          currentExercise.type === 'target-finding' ? (
            <TargetFinding
              exercise={currentExercise}
              onSubmit={handleTargetFindingAnswer}
            />
          ) : currentExercise.type === 'color-hunt' ? (
            <ColorHunt
              exercise={currentExercise}
              onSubmit={handleColorHuntAnswer}
            />
          ) : null
        ) : (
          /* Placeholder for other modules or loading state */
          <div className="flex flex-col items-center justify-center space-y-8">
            <div className="text-center space-y-4">
              <h2 className="text-2xl font-bold">Exercise Placeholder</h2>
              <p className="text-muted-foreground">
                Actual exercise content will be implemented in Stories 3.5 and 3.6.
              </p>
              <p className="text-sm text-muted-foreground">
                For now, click a button below to simulate a response:
              </p>
            </div>

            <div className="flex gap-4">
              <Button
                variant="outline"
                size="lg"
                onClick={() => handleExerciseResponse(true)}
                data-testid="placeholder-correct"
              >
                Correct Answer (Placeholder)
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={() => handleExerciseResponse(false)}
                data-testid="placeholder-incorrect"
              >
                Incorrect Answer (Placeholder)
              </Button>
            </div>

            <div className="text-xs text-muted-foreground">
              Round {activeSession.currentRound} / {activeSession.totalRounds} • Score: {activeSession.score}
            </div>
          </div>
        )}
        </ExerciseContainer>
      );
    }

    // Complete Screen
    if (sessionState === 'complete' && sessionSummary) {
      return (
        <SessionComplete
          score={sessionSummary.score}
          xpEarned={sessionSummary.xpEarned}
          durationMs={sessionSummary.durationMs}
          accuracy={sessionSummary.accuracy}
          personalBest={sessionSummary.personalBest}
          currentStreak={sessionSummary.currentStreak}
          xpBreakdown={sessionSummary.xpBreakdown}
          onTrainAgain={() => {
            setSessionState('intro');
            setSelectedDifficulty(defaultDifficulty);
            setSessionSummary(null);
          }}
          onBackToModules={() => router.push('/train')}
        />
      );
    }

    // Fallback (should never reach here)
    return null;
  }
}
