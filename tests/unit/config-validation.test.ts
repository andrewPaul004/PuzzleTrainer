/**
 * Unit Tests: Configuration Validation Helpers
 * Story 1.1: Project Initialization & Core Dependencies
 * Test Level: Unit (pure function validation)
 * Priority: P2 (helper utilities)
 */

import { describe, it, expect, beforeAll } from 'vitest';
import * as path from 'path';
import {
  readPackageJson,
  readTsConfig,
  validateScripts,
  validateDependencies,
  isStrictModeEnabled,
  type PackageJson,
  type TsConfig
} from '../support/helpers/config-validation';

const projectRoot = path.resolve(__dirname, '../..');

describe('[P2] Configuration Validation Helpers', () => {
  let packageJson: PackageJson;
  let tsConfig: TsConfig;

  beforeAll(() => {
    // GIVEN: Project configuration files exist
    packageJson = readPackageJson(projectRoot);
    tsConfig = readTsConfig(projectRoot);
  });

  describe('readPackageJson', () => {
    it('[P2] should read and parse package.json', () => {
      // WHEN: Reading package.json
      const pkg = readPackageJson(projectRoot);

      // THEN: Should return valid PackageJson object
      expect(pkg).toBeDefined();
      expect(pkg.name).toBeDefined();
      expect(pkg.version).toBeDefined();
    });

    it('[P3] should throw error for missing package.json', () => {
      // WHEN: Reading from invalid path
      const invalidPath = path.join(projectRoot, 'nonexistent');

      // THEN: Should throw error
      expect(() => readPackageJson(invalidPath)).toThrow('package.json not found');
    });
  });

  describe('readTsConfig', () => {
    it('[P2] should read and parse tsconfig.json', () => {
      // WHEN: Reading tsconfig.json
      const config = readTsConfig(projectRoot);

      // THEN: Should return valid TsConfig object
      expect(config).toBeDefined();
      expect(config.compilerOptions).toBeDefined();
    });

    it('[P3] should throw error for missing tsconfig.json', () => {
      // WHEN: Reading from invalid path
      const invalidPath = path.join(projectRoot, 'nonexistent');

      // THEN: Should throw error
      expect(() => readTsConfig(invalidPath)).toThrow('tsconfig.json not found');
    });
  });

  describe('validateScripts', () => {
    it('[P1] should validate all required scripts exist', () => {
      // GIVEN: Required npm scripts
      const requiredScripts = ['dev', 'build', 'start', 'lint', 'type-check', 'test', 'test:e2e'];

      // WHEN: Validating scripts
      const result = validateScripts(packageJson, requiredScripts);

      // THEN: All scripts should be present
      expect(result.valid).toBe(true);
      expect(result.missing).toEqual([]);
    });

    it('[P2] should detect missing scripts', () => {
      // GIVEN: Scripts including non-existent ones
      const scripts = ['dev', 'build', 'nonexistent-script'];

      // WHEN: Validating scripts
      const result = validateScripts(packageJson, scripts);

      // THEN: Should identify missing script
      expect(result.valid).toBe(false);
      expect(result.missing).toContain('nonexistent-script');
    });
  });

  describe('validateDependencies', () => {
    it('[P1] should validate all core dependencies are installed', () => {
      // GIVEN: Required core dependencies from AC8
      const requiredDeps = [
        '@supabase/supabase-js',
        '@supabase/ssr',
        'dexie',
        'dexie-react-hooks',
        'zustand',
        'framer-motion',
        '@serwist/next'
      ];

      // WHEN: Validating dependencies
      const result = validateDependencies(packageJson, requiredDeps);

      // THEN: All dependencies should be installed
      expect(result.valid).toBe(true);
      expect(result.missing).toEqual([]);
    });

    it('[P1] should validate testing dependencies are installed', () => {
      // GIVEN: Required testing dependencies from AC9
      const testingDeps = [
        '@playwright/test',
        'vitest',
        '@testing-library/react'
      ];

      // WHEN: Validating dependencies
      const result = validateDependencies(packageJson, testingDeps);

      // THEN: All testing dependencies should be installed
      expect(result.valid).toBe(true);
      expect(result.missing).toEqual([]);
    });

    it('[P2] should detect missing dependencies', () => {
      // GIVEN: Dependencies including non-existent one
      const deps = ['next', 'react', 'nonexistent-package'];

      // WHEN: Validating dependencies
      const result = validateDependencies(packageJson, deps);

      // THEN: Should identify missing dependency
      expect(result.valid).toBe(false);
      expect(result.missing).toContain('nonexistent-package');
    });
  });

  describe('isStrictModeEnabled', () => {
    it('[P1] should confirm TypeScript strict mode is enabled (AC2)', () => {
      // WHEN: Checking strict mode
      const isStrict = isStrictModeEnabled(tsConfig);

      // THEN: Strict mode should be enabled
      expect(isStrict).toBe(true);
    });

    it('[P2] should return false for non-strict config', () => {
      // GIVEN: Config without strict mode
      const nonStrictConfig: TsConfig = {
        compilerOptions: {
          strict: false
        }
      };

      // WHEN: Checking strict mode
      const isStrict = isStrictModeEnabled(nonStrictConfig);

      // THEN: Should return false
      expect(isStrict).toBe(false);
    });
  });
});
