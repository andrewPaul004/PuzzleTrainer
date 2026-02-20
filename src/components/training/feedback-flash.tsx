'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';

interface FeedbackFlashProps {
  type: 'correct' | 'incorrect' | null;
  onComplete: () => void;
}

export function FeedbackFlash({ type, onComplete }: FeedbackFlashProps) {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    // Detect prefers-reduced-motion on client side
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    // Optional: Listen for changes (if user changes system settings)
    const handleChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };
    mediaQuery.addEventListener('change', handleChange);

    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, []);

  useEffect(() => {
    if (type) {
      const timer = setTimeout(onComplete, 300); // 300ms flash duration (AC1)
      return () => clearTimeout(timer);
    }
  }, [type, onComplete]);

  if (!type) return null;

  const color = type === 'correct' ? '#10b981' : '#f43f5e'; // Emerald-500 or Rose-500 (AC1)

  // Icon for accessibility (Story 8.4: AC-8.4.5)
  const Icon = type === 'correct' ? Check : X;

  if (prefersReducedMotion) {
    // Static color change for reduced motion (AC8)
    return (
      <div
        data-testid="feedback-flash"
        data-feedback-type={type}
        className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center"
        style={{ backgroundColor: color, opacity: 0.3 }}
      >
        <Icon
          className="w-32 h-32 text-white drop-shadow-lg"
          strokeWidth={3}
          data-testid="feedback-icon"
          aria-hidden="true"
        />
      </div>
    );
  }

  // Animated feedback with Framer Motion (AC7)
  return (
    <AnimatePresence>
      <motion.div
        key={type}
        data-testid="feedback-flash"
        data-feedback-type={type}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 0.4, scale: 1 }}
        exit={{ opacity: 0, scale: 1.05 }}
        transition={{ duration: 0.3 }}
        className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center"
        style={{ backgroundColor: color }}
      >
        {/* Icon indicator for accessibility (Story 8.4: AC-8.4.5) */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 1.2, opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Icon
            className="w-32 h-32 text-white drop-shadow-lg"
            strokeWidth={3}
            data-testid="feedback-icon"
            aria-hidden="true"
          />
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
