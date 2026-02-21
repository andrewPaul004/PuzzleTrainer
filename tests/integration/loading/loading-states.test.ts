/**
 * Integration Tests - Story 8.6: Loading States Integration
 *
 * Tests the integration of loading states with the application.
 * Note: File existence tests use expect().toThrow() pattern to indicate RED phase.
 *
 * @see docs/sprint-artifacts/8-6-loading-states-skeletons.md
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';

const projectRoot = path.resolve(__dirname, '../../../');

describe('Story 8.6: Loading States Integration', () => {
  describe('Loading.tsx Route Integration', () => {
    /**
     * [P0] Critical: Dashboard loading.tsx file exists
     */
    it('[P0] should have loading.tsx for dashboard route', () => {
      const loadingPath = path.join(projectRoot, 'src/app/(main)/dashboard/loading.tsx');
      const exists = fs.existsSync(loadingPath);

      // This test will PASS when the file is created
      // Currently fails (RED phase) because file doesn't exist
      expect(exists).toBe(true);
    });

    /**
     * [P0] Critical: Training loading.tsx file exists
     */
    it('[P0] should have loading.tsx for training route', () => {
      const loadingPath = path.join(projectRoot, 'src/app/(main)/train/loading.tsx');
      const exists = fs.existsSync(loadingPath);
      expect(exists).toBe(true);
    });

    /**
     * [P1] High: Progress loading.tsx file exists
     */
    it('[P1] should have loading.tsx for progress route', () => {
      const loadingPath = path.join(projectRoot, 'src/app/(main)/progress/loading.tsx');
      const exists = fs.existsSync(loadingPath);
      expect(exists).toBe(true);
    });

    /**
     * [P1] High: Achievements loading.tsx file exists
     */
    it('[P1] should have loading.tsx for achievements route', () => {
      const loadingPath = path.join(projectRoot, 'src/app/(main)/achievements/loading.tsx');
      const exists = fs.existsSync(loadingPath);
      expect(exists).toBe(true);
    });

    /**
     * [P1] High: Settings loading.tsx file exists
     */
    it('[P1] should have loading.tsx for settings route', () => {
      const loadingPath = path.join(projectRoot, 'src/app/(main)/settings/loading.tsx');
      const exists = fs.existsSync(loadingPath);
      expect(exists).toBe(true);
    });
  });

  describe('Skeleton Component Integration', () => {
    /**
     * [P0] Critical: Skeleton components file exists
     */
    it('[P0] should have skeletons.tsx in shared components', () => {
      const skeletonsPath = path.join(projectRoot, 'src/components/shared/skeletons.tsx');
      const exists = fs.existsSync(skeletonsPath);
      expect(exists).toBe(true);
    });

    /**
     * [P1] High: TrendGraphSkeleton already exists
     */
    it('[P1] should have TrendGraphSkeleton available', () => {
      const trendGraphSkeletonPath = path.join(projectRoot, 'src/components/shared/trend-graph-skeleton.tsx');
      const exists = fs.existsSync(trendGraphSkeletonPath);
      // This should PASS as the file already exists
      expect(exists).toBe(true);
    });
  });

  describe('Button Loading Prop Integration', () => {
    /**
     * [P0] Critical: Button component has loading prop in interface
     */
    it('[P0] should have loading prop in Button component', () => {
      const buttonPath = path.join(projectRoot, 'src/components/ui/button.tsx');
      const content = fs.readFileSync(buttonPath, 'utf-8');

      // Check if loading prop is defined in the interface
      const hasLoadingProp = content.includes('loading?:') || content.includes('loading :');
      expect(hasLoadingProp).toBe(true);
    });
  });

  describe('useLoadingTimeout Hook Integration', () => {
    /**
     * [P0] Critical: useLoadingTimeout hook file exists
     */
    it('[P0] should have use-loading-timeout.ts hook file', () => {
      const hookPath = path.join(projectRoot, 'src/hooks/use-loading-timeout.ts');
      const exists = fs.existsSync(hookPath);
      expect(exists).toBe(true);
    });
  });

  describe('CLS Optimization', () => {
    /**
     * [P1] High: Skeleton dimensions defined in skeletons file
     */
    it('[P1] should have skeleton dimensions in skeletons.tsx', () => {
      const skeletonsPath = path.join(projectRoot, 'src/components/shared/skeletons.tsx');

      if (!fs.existsSync(skeletonsPath)) {
        // File doesn't exist yet - test should fail
        expect(false).toBe(true);
        return;
      }

      const content = fs.readFileSync(skeletonsPath, 'utf-8');

      // Check for height/width definitions
      const hasExplicitDimensions = content.includes('height') || content.includes('width') || content.includes('h-') || content.includes('w-');
      expect(hasExplicitDimensions).toBe(true);
    });

    /**
     * [P2] Medium: TrendGraphSkeleton has height prop
     */
    it('[P2] should have explicit height on TrendGraphSkeleton', () => {
      const trendGraphSkeletonPath = path.join(projectRoot, 'src/components/shared/trend-graph-skeleton.tsx');
      const content = fs.readFileSync(trendGraphSkeletonPath, 'utf-8');

      // TrendGraphSkeleton should have height prop
      const hasHeightProp = content.includes('height');
      expect(hasHeightProp).toBe(true);
    });
  });

  describe('Optimistic Update Integration', () => {
    /**
     * [P1] High: Settings store has immediate update pattern
     */
    it('[P1] should have immediate update in settings store', () => {
      const settingsStorePath = path.join(projectRoot, 'src/stores/settings-store.ts');

      if (!fs.existsSync(settingsStorePath)) {
        // Store doesn't exist - check alternate location
        const altPath = path.join(projectRoot, 'src/lib/stores/settings-store.ts');
        if (fs.existsSync(altPath)) {
          const content = fs.readFileSync(altPath, 'utf-8');
          // Look for setter pattern
          const hasSetters = content.includes('set') && content.includes('state');
          expect(hasSetters).toBe(true);
          return;
        }
        // No store found - test fails
        expect(false).toBe(true);
        return;
      }

      const content = fs.readFileSync(settingsStorePath, 'utf-8');
      const hasSetters = content.includes('set') && content.includes('state');
      expect(hasSetters).toBe(true);
    });

    /**
     * [P1] High: Settings store uses Zustand persist
     */
    it('[P1] should use Zustand persist for settings', () => {
      // Look for persist middleware usage
      const storePatterns = [
        'src/stores/settings-store.ts',
        'src/lib/stores/settings-store.ts',
        'src/store/settings-store.ts',
      ];

      let found = false;
      for (const storePath of storePatterns) {
        const fullPath = path.join(projectRoot, storePath);
        if (fs.existsSync(fullPath)) {
          const content = fs.readFileSync(fullPath, 'utf-8');
          if (content.includes('persist')) {
            found = true;
            break;
          }
        }
      }

      expect(found).toBe(true);
    });

    /**
     * [P2] Medium: Toast wrapper exists for error feedback
     */
    it('[P2] should have toast wrapper for error feedback', () => {
      const wrapperPatterns = [
        'src/lib/toast-wrapper.ts',
        'src/utils/toast-wrapper.ts',
        'src/lib/utils/toast.ts',
      ];

      let found = false;
      for (const wrapperPath of wrapperPatterns) {
        const fullPath = path.join(projectRoot, wrapperPath);
        if (fs.existsSync(fullPath)) {
          found = true;
          break;
        }
      }

      // May not exist yet - this is a soft check
      // Will pass once toast wrapper is created
      expect(found).toBe(true);
    });
  });

  describe('Timeout Fallback Integration', () => {
    /**
     * [P1] High: Loading.tsx files import useLoadingTimeout
     */
    it('[P1] should integrate timeout hook with loading states', () => {
      const dashboardLoadingPath = path.join(projectRoot, 'src/app/(main)/dashboard/loading.tsx');

      if (!fs.existsSync(dashboardLoadingPath)) {
        // File doesn't exist - test fails
        expect(false).toBe(true);
        return;
      }

      const content = fs.readFileSync(dashboardLoadingPath, 'utf-8');
      const usesTimeoutHook = content.includes('useLoadingTimeout');
      expect(usesTimeoutHook).toBe(true);
    });

    /**
     * [P1] High: Loading.tsx has timeout error UI
     */
    it('[P1] should have error UI in loading components', () => {
      const dashboardLoadingPath = path.join(projectRoot, 'src/app/(main)/dashboard/loading.tsx');

      if (!fs.existsSync(dashboardLoadingPath)) {
        expect(false).toBe(true);
        return;
      }

      const content = fs.readFileSync(dashboardLoadingPath, 'utf-8');
      const hasErrorUI = content.includes('timeout') || content.includes('error') || content.includes('retry');
      expect(hasErrorUI).toBe(true);
    });

    /**
     * [P1] High: Loading.tsx has retry button
     */
    it('[P1] should have retry button in loading error state', () => {
      const dashboardLoadingPath = path.join(projectRoot, 'src/app/(main)/dashboard/loading.tsx');

      if (!fs.existsSync(dashboardLoadingPath)) {
        expect(false).toBe(true);
        return;
      }

      const content = fs.readFileSync(dashboardLoadingPath, 'utf-8');
      const hasRetryButton = content.includes('retry') || content.includes('Retry') || content.includes('try again');
      expect(hasRetryButton).toBe(true);
    });
  });
});
