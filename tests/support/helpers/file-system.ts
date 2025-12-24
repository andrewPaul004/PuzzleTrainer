/**
 * File System Validation Helpers
 * Story 1.1: Project Initialization & Core Dependencies
 *
 * Pure functions for validating project file structure and file existence.
 */

import * as fs from 'fs';
import * as path from 'path';

/**
 * Check if a file exists
 */
export function fileExists(filePath: string): boolean {
  return fs.existsSync(filePath) && fs.statSync(filePath).isFile();
}

/**
 * Check if a directory exists
 */
export function directoryExists(dirPath: string): boolean {
  return fs.existsSync(dirPath) && fs.statSync(dirPath).isDirectory();
}

/**
 * Validate multiple files exist
 */
export function validateFilesExist(
  projectRoot: string,
  files: string[]
): { valid: boolean; missing: string[] } {
  const missing = files.filter(file => {
    const fullPath = path.join(projectRoot, file);
    return !fileExists(fullPath);
  });

  return {
    valid: missing.length === 0,
    missing
  };
}

/**
 * Validate multiple directories exist
 */
export function validateDirectoriesExist(
  projectRoot: string,
  directories: string[]
): { valid: boolean; missing: string[] } {
  const missing = directories.filter(dir => {
    const fullPath = path.join(projectRoot, dir);
    return !directoryExists(fullPath);
  });

  return {
    valid: missing.length === 0,
    missing
  };
}

/**
 * Validate project structure matches expected layout
 */
export interface ProjectStructure {
  requiredFiles: string[];
  requiredDirectories: string[];
}

export interface ValidationResult {
  valid: boolean;
  missingFiles: string[];
  missingDirectories: string[];
}

export function validateProjectStructure(
  projectRoot: string,
  structure: ProjectStructure
): ValidationResult {
  const filesResult = validateFilesExist(projectRoot, structure.requiredFiles);
  const dirsResult = validateDirectoriesExist(projectRoot, structure.requiredDirectories);

  return {
    valid: filesResult.valid && dirsResult.valid,
    missingFiles: filesResult.missing,
    missingDirectories: dirsResult.missing
  };
}

/**
 * Read file content safely
 */
export function readFile(filePath: string): string {
  if (!fileExists(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }

  return fs.readFileSync(filePath, 'utf-8');
}

/**
 * Check if file contains specific text
 */
export function fileContains(filePath: string, searchText: string): boolean {
  if (!fileExists(filePath)) {
    return false;
  }

  const content = readFile(filePath);
  return content.includes(searchText);
}
