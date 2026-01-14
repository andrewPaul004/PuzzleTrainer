/**
 * Personal Best Celebration Utility
 * Story 6.6: Improvement Metrics
 *
 * Handles personal best celebrations with toast notifications and confetti.
 * Respects user's prefers-reduced-motion setting.
 *
 * @see docs/sprint-artifacts/6-6-improvement-metrics.md - AC-6.6.6
 */

import { toast } from 'sonner';

/**
 * Personal Best Celebration Options
 */
export interface CelebratePersonalBestOptions {
  /** Module or skill name */
  moduleName: string;

  /** New best score (0-100) */
  score: number;

  /** Previous best score (optional, for context) */
  previousBest?: number;

  /** Whether to show confetti (default: true, respects prefers-reduced-motion) */
  showConfetti?: boolean;

  /** Toast duration in milliseconds (default: 5000) */
  toastDuration?: number;
}

/**
 * Celebrate Personal Best Achievement
 *
 * Shows a toast notification for new personal best with optional confetti animation.
 * Automatically respects prefers-reduced-motion for accessibility.
 *
 * @param options - Celebration options
 *
 * @example
 * ```typescript
 * celebratePersonalBest({
 *   moduleName: 'Pattern Recognition',
 *   score: 95,
 *   previousBest: 87,
 * });
 * ```
 */
export function celebratePersonalBest(options: CelebratePersonalBestOptions): void {
  const {
    moduleName,
    score,
    previousBest,
    showConfetti = true,
    toastDuration = 5000,
  } = options;

  // Check prefers-reduced-motion
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Calculate improvement if previous best is provided
  const improvement = previousBest ? score - previousBest : null;

  // Build toast message
  let message = `${moduleName}: ${score}%`;
  if (improvement !== null) {
    message += ` (+${improvement.toFixed(0)}%)`;
  }

  // Show toast with celebration styling
  toast.success(`New Personal Best! 🎯`, {
    description: message,
    duration: toastDuration,
    className: 'personal-best-toast',
    style: {
      border: '2px solid hsl(var(--success))',
      backgroundColor: 'hsl(var(--card))',
    },
  });

  // Trigger confetti if enabled and motion is allowed
  if (showConfetti && !prefersReducedMotion) {
    triggerConfetti();
  }
}

/**
 * Trigger Confetti Animation
 *
 * Creates a confetti effect using DOM manipulation.
 * Safe to call multiple times (cleans up previous confetti).
 *
 * @internal
 */
function triggerConfetti(): void {
  // Check if already running
  const existingConfetti = document.getElementById('personal-best-confetti');
  if (existingConfetti) {
    existingConfetti.remove();
  }

  // Create confetti container
  const container = document.createElement('div');
  container.id = 'personal-best-confetti';
  container.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 9999;
    overflow: hidden;
  `;
  container.setAttribute('aria-hidden', 'true');

  // Generate confetti particles
  const particleCount = 50;
  const colors = ['#8b5cf6', '#10b981', '#f43f5e', '#3b82f6', '#f59e0b'];

  for (let i = 0; i < particleCount; i++) {
    const particle = document.createElement('div');
    const color = colors[Math.floor(Math.random() * colors.length)];
    const startX = Math.random() * 100; // Random horizontal start position (%)
    const duration = 2 + Math.random() * 2; // 2-4 seconds
    const delay = Math.random() * 0.5; // 0-0.5 second delay

    particle.style.cssText = `
      position: absolute;
      top: -20px;
      left: ${startX}%;
      width: 8px;
      height: 8px;
      background-color: ${color};
      border-radius: 2px;
      animation: confetti-fall ${duration}s linear ${delay}s forwards;
      opacity: 1;
    `;

    container.appendChild(particle);
  }

  // Inject CSS animation if not already present
  if (!document.getElementById('confetti-animation-style')) {
    const style = document.createElement('style');
    style.id = 'confetti-animation-style';
    style.textContent = `
      @keyframes confetti-fall {
        0% {
          transform: translateY(0) rotate(0deg);
          opacity: 1;
        }
        100% {
          transform: translateY(100vh) rotate(360deg);
          opacity: 0;
        }
      }
    `;
    document.head.appendChild(style);
  }

  // Add to DOM
  document.body.appendChild(container);

  // Remove after animation completes (max 4.5s duration + 0.5s delay)
  setTimeout(() => {
    container.remove();
  }, 5000);
}

/**
 * Check if Personal Best Celebration is Available
 *
 * Verifies that toast notifications and DOM manipulation are available.
 * Useful for server-side rendering checks.
 *
 * @returns True if celebration features are available
 */
export function canCelebratePersonalBest(): boolean {
  return typeof window !== 'undefined' && typeof document !== 'undefined';
}
