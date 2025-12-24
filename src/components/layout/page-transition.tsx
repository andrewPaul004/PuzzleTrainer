'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { usePathname } from 'next/navigation';

/**
 * Page transition wrapper using Framer Motion
 * Story: 1-3-core-layout-components
 * AC3: Smooth transitions between pages using Framer Motion
 * Subtask 5.2: Configure transitions using --transition-normal (200ms ease)
 * Subtask 5.4: Respect prefers-reduced-motion for accessibility
 */

interface PageTransitionProps {
  children: React.ReactNode;
}

export function PageTransition({ children }: PageTransitionProps) {
  const pathname = usePathname();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={pathname}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{
          duration: 0.2, // 200ms to match --transition-normal
          ease: 'easeInOut',
        }}
        className="motion-reduce:transition-none"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
