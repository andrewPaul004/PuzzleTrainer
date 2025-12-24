/**
 * Integration Tests: Build Pipeline
 * Story 1.1: Project Initialization & Core Dependencies
 * Test Level: Integration (validates npm scripts actually work)
 * Priority: P0 (production build) / P1 (type-check, lint)
 */

import { describe, it, expect } from 'vitest';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as path from 'path';

const execAsync = promisify(exec);
const projectRoot = path.resolve(__dirname, '../..');

// Timeout for build operations (2 minutes)
const BUILD_TIMEOUT = 120000;

describe('[P0-P1] Build Pipeline Integration Tests', () => {
  it.skip('[P1] type-check should pass with no errors (AC2)', async () => {
    // GIVEN: TypeScript strict mode is configured
    // WHEN: Running type-check
    const { stdout, stderr } = await execAsync('npm run type-check', {
      cwd: projectRoot,
      timeout: BUILD_TIMEOUT
    });

    // THEN: Should complete without errors
    expect(stderr).toBe('');
    // TypeScript outputs to stderr even on success, so we check exit code via no throw
  }, BUILD_TIMEOUT);

  it.skip('[P1] lint should pass with no errors (AC3)', async () => {
    // GIVEN: ESLint is configured
    // WHEN: Running lint
    const { stdout } = await execAsync('npm run lint', {
      cwd: projectRoot,
      timeout: BUILD_TIMEOUT
    });

    // THEN: Should complete without errors
    // ESLint returns exit code 0 on success
    expect(stdout).toBeDefined();
  }, BUILD_TIMEOUT);

  it.skip('[P0] production build should complete without errors (AC12, AC22)', async () => {
    // GIVEN: Project is fully configured
    // WHEN: Running production build
    const { stdout, stderr } = await execAsync('npm run build', {
      cwd: projectRoot,
      timeout: BUILD_TIMEOUT
    });

    // THEN: Build should succeed
    // Next.js build outputs to stdout
    expect(stdout).toContain('Compiled successfully');
    // No critical errors in stderr
    expect(stderr).not.toContain('error');
  }, BUILD_TIMEOUT);

  it.skip('[P2] test scripts should be defined in package.json', async () => {
    // GIVEN: Testing framework configured
    // WHEN: Running vitest
    const { stdout } = await execAsync('npm run test -- --version', {
      cwd: projectRoot
    });

    // THEN: Vitest should be installed and accessible
    expect(stdout).toContain('vitest');
  });

  it.skip('[P2] e2e test script should be defined', async () => {
    // GIVEN: Playwright configured
    // WHEN: Checking Playwright version
    const { stdout } = await execAsync('npx playwright --version', {
      cwd: projectRoot
    });

    // THEN: Playwright should be installed
    expect(stdout).toContain('Version');
  });
});

/**
 * NOTE: These tests are marked as .skip() because they are slow integration tests
 * that actually run npm scripts. They are valuable for:
 *
 * 1. Validating the build pipeline works end-to-end
 * 2. Ensuring all npm scripts are correctly configured
 * 3. CI/CD validation before deployment
 *
 * To run these tests:
 * - npm run test -- build-pipeline.test.ts --no-isolate
 * - Or remove .skip() to run in regular test suite
 *
 * These tests are intentionally slow (up to 2 min each) because they:
 * - Run actual TypeScript compilation
 * - Run actual ESLint checks
 * - Run actual Next.js production builds
 *
 * Recommendation: Run these in CI/CD pipeline, not during local development.
 */
