/**
 * CountdownTimer Component
 * Story 3.2: Training Session Container & Flow
 * Displays 3-2-1 countdown animation before exercise starts
 */

'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export interface CountdownTimerProps {
  /** Callback when countdown completes */
  onComplete: () => void;
}

export function CountdownTimer({ onComplete }: CountdownTimerProps) {
  const [count, setCount] = useState(3);

  useEffect(() => {
    if (count === 0) {
      onComplete();
      return;
    }

    const timer = setTimeout(() => setCount(count - 1), 1000);
    return () => clearTimeout(timer);
  }, [count, onComplete]);

  if (count === 0) return null;

  // Check for reduced motion preference
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return (
    <div
      className="fixed inset-0 flex items-center justify-center bg-black/90 z-50"
      data-testid="countdown-timer"
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={count}
          initial={prefersReducedMotion ? {} : { scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={prefersReducedMotion ? {} : { scale: 1.5, opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.5 }}
          className="text-9xl font-bold text-primary"
          data-count={count}
        >
          {count}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
