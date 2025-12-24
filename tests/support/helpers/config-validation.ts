/**
 * Configuration Validation Helpers
 * Story 1.1: Project Initialization & Core Dependencies
 *
 * Pure functions for validating project configuration files.
 * Following fixture-architecture pattern: Pure functions first, then wrap in fixtures if needed.
 */

import * as fs from 'fs';
import * as path from 'path';

export interface PackageJson {
  name: string;
  version: string;
  scripts?: Record<string, string>;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
}

export interface TsConfig {
  compilerOptions?: {
    strict?: boolean;
    target?: string;
    module?: string;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

/**
 * Read and parse package.json
 */
export function readPackageJson(projectRoot: string): PackageJson {
  const packageJsonPath = path.join(projectRoot, 'package.json');

  if (!fs.existsSync(packageJsonPath)) {
    throw new Error(`package.json not found at: ${packageJsonPath}`);
  }

  const content = fs.readFileSync(packageJsonPath, 'utf-8');
  return JSON.parse(content);
}

/**
 * Read and parse tsconfig.json
 */
export function readTsConfig(projectRoot: string): TsConfig {
  const tsconfigPath = path.join(projectRoot, 'tsconfig.json');

  if (!fs.existsSync(tsconfigPath)) {
    throw new Error(`tsconfig.json not found at: ${tsconfigPath}`);
  }

  const content = fs.readFileSync(tsconfigPath, 'utf-8');
  return JSON.parse(content);
}

/**
 * Validate required npm scripts exist
 */
export function validateScripts(
  packageJson: PackageJson,
  requiredScripts: string[]
): { valid: boolean; missing: string[] } {
  const scripts = packageJson.scripts || {};
  const missing = requiredScripts.filter(script => !scripts[script]);

  return {
    valid: missing.length === 0,
    missing
  };
}

/**
 * Validate required dependencies are installed
 */
export function validateDependencies(
  packageJson: PackageJson,
  requiredDeps: string[]
): { valid: boolean; missing: string[] } {
  const allDeps = {
    ...packageJson.dependencies,
    ...packageJson.devDependencies
  };

  const missing = requiredDeps.filter(dep => !allDeps[dep]);

  return {
    valid: missing.length === 0,
    missing
  };
}

/**
 * Validate TypeScript strict mode is enabled
 */
export function isStrictModeEnabled(tsConfig: TsConfig): boolean {
  return tsConfig.compilerOptions?.strict === true;
}

/**
 * Get all dependency versions (for snapshot testing or version verification)
 */
export function getDependencyVersions(packageJson: PackageJson): Record<string, string> {
  return {
    ...packageJson.dependencies,
    ...packageJson.devDependencies
  };
}
