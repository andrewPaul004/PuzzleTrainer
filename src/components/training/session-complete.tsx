'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatDuration } from '@/lib/utils/scoring';

export interface SessionCompleteProps {
  score: number;
  xpEarned: number;
  durationMs: number;
  accuracy: {
    correct: number;
    incorrect: number;
    timedOut: number;
  };
  personalBest: boolean;
  /** Current streak in days (for streak bonus display) */
  currentStreak?: number;
  /** XP breakdown (optional, for detailed display) */
  xpBreakdown?: {
    baseXP: number;
    performanceBonus: number;
    streakBonus: number;
    totalXP: number;
  };
  onTrainAgain: () => void;
  onBackToModules: () => void;
}

/**
 * Confetti Component
 * Animated confetti particles for high score celebration
 */
function Confetti() {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);

    // Check for prefers-reduced-motion (with fallback for test environments)
    if (typeof window !== 'undefined' && window.matchMedia) {
      const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      setPrefersReducedMotion(mediaQuery.matches);

      // Listen for changes
      const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
      mediaQuery.addEventListener('change', handler);
      return () => mediaQuery.removeEventListener('change', handler);
    }
  }, []);

  // Don't render until mounted (client-side only) or if user prefers reduced motion
  if (!isMounted || prefersReducedMotion) {
    return null;
  }

  // Generate random confetti particles
  const particles = Array.from({ length: 50 }, (_, i) => ({
    id: i,
    x: Math.random() * 100, // Random horizontal position (%)
    delay: Math.random() * 0.5, // Random delay for stagger effect
    duration: 2 + Math.random() * 2, // Random duration (2-4s)
    rotation: Math.random() * 360, // Random initial rotation
    color: ['#8b5cf6', '#10b981', '#f43f5e', '#3b82f6', '#f59e0b'][Math.floor(Math.random() * 5)],
  }));

  return (
    <div
      data-testid="confetti"
      className="absolute inset-0 pointer-events-none overflow-hidden"
      aria-hidden="true"
    >
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className="absolute top-0 w-2 h-2 rounded-sm"
          style={{
            left: `${particle.x}%`,
            backgroundColor: particle.color,
          }}
          initial={{
            y: -20,
            opacity: 1,
            rotate: particle.rotation,
          }}
          animate={{
            y: typeof window !== 'undefined' ? window.innerHeight + 20 : 1000,
            opacity: 0,
            rotate: particle.rotation + 360,
          }}
          transition={{
            duration: particle.duration,
            delay: particle.delay,
            ease: 'linear',
          }}
        />
      ))}
    </div>
  );
}

export function SessionComplete({
  score,
  xpEarned,
  durationMs,
  accuracy,
  personalBest,
  currentStreak = 0,
  xpBreakdown,
  onTrainAgain,
  onBackToModules,
}: SessionCompleteProps) {
  const isHighScore = score > 80;
  const formattedTime = formatDuration(durationMs);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-background" data-testid="session-complete">
      {isHighScore && <Confetti />}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="max-w-md w-full space-y-6"
      >
        <h1 className="text-3xl font-bold text-center text-foreground">Session Complete!</h1>

        <div className="text-center space-y-2">
          <div className="text-6xl font-bold text-primary">{score}%</div>
          <div className="text-sm text-muted-foreground">Score</div>
          {personalBest && (
            <Badge variant="default" className="mt-2">
              Personal Best!
            </Badge>
          )}
        </div>

        <div className="text-center space-y-3">
          {xpBreakdown ? (
            <div className="space-y-1">
              <div className="text-sm text-muted-foreground">Base XP: +{xpBreakdown.baseXP}</div>
              <div className="text-sm text-muted-foreground">
                Performance Bonus: +{xpBreakdown.performanceBonus}
              </div>
              {xpBreakdown.streakBonus > 0 && (
                <div
                  className="text-sm text-warning font-semibold"
                  title={`You earn +10% XP for 7+ day streaks, +25% for 30+ day streaks`}
                >
                  Streak Bonus: +{xpBreakdown.streakBonus} XP (🔥 {currentStreak}-day streak)
                </div>
              )}
              <div className="border-t border-border my-2"></div>
              <div className="text-2xl font-bold text-foreground">
                Total: +{xpBreakdown.totalXP} XP
              </div>
            </div>
          ) : (
            <div className="text-2xl font-semibold text-foreground">
              +{xpEarned} XP Earned
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4 p-4 bg-card rounded-lg border border-border">
          <div>
            <div className="text-sm text-muted-foreground">Time</div>
            <div className="text-lg font-semibold text-foreground">{formattedTime}</div>
          </div>
          <div>
            <div className="text-sm text-muted-foreground">Accuracy</div>
            <div className="text-sm text-foreground">
              <div>Correct: {accuracy.correct}</div>
              <div>Incorrect: {accuracy.incorrect}</div>
              {accuracy.timedOut > 0 && <div>Timed Out: {accuracy.timedOut}</div>}
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          <Button onClick={onTrainAgain} variant="default" className="flex-1">
            Train Again
          </Button>
          <Button onClick={onBackToModules} variant="outline" className="flex-1">
            Back to Modules
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
