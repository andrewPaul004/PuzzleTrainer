/**
 * Unit Tests: File System Validation Helpers
 * Story 1.1: Project Initialization & Core Dependencies
 * Test Level: Unit (pure function validation)
 * Priority: P2 (helper utilities)
 */

import { describe, it, expect } from 'vitest';
import * as path from 'path';
import {
  fileExists,
  directoryExists,
  validateFilesExist,
  validateDirectoriesExist,
  validateProjectStructure,
  fileContains
} from '../support/helpers/file-system';

const projectRoot = path.resolve(__dirname, '../..');

describe('[P2] File System Validation Helpers', () => {
  describe('fileExists', () => {
    it('[P2] should return true for existing file', () => {
      // GIVEN: Known existing file
      const packageJsonPath = path.join(projectRoot, 'package.json');

      // WHEN: Checking file existence
      const exists = fileExists(packageJsonPath);

      // THEN: Should return true
      expect(exists).toBe(true);
    });

    it('[P2] should return false for non-existent file', () => {
      // GIVEN: Non-existent file
      const fakePath = path.join(projectRoot, 'nonexistent-file.txt');

      // WHEN: Checking file existence
      const exists = fileExists(fakePath);

      // THEN: Should return false
      expect(exists).toBe(false);
    });

    it('[P3] should return false for directory (not a file)', () => {
      // GIVEN: Directory path
      const dirPath = path.join(projectRoot, 'src');

      // WHEN: Checking as file
      const exists = fileExists(dirPath);

      // THEN: Should return false (it's a directory)
      expect(exists).toBe(false);
    });
  });

  describe('directoryExists', () => {
    it('[P2] should return true for existing directory', () => {
      // GIVEN: Known existing directory
      const srcPath = path.join(projectRoot, 'src');

      // WHEN: Checking directory existence
      const exists = directoryExists(srcPath);

      // THEN: Should return true
      expect(exists).toBe(true);
    });

    it('[P2] should return false for non-existent directory', () => {
      // GIVEN: Non-existent directory
      const fakePath = path.join(projectRoot, 'nonexistent-dir');

      // WHEN: Checking directory existence
      const exists = directoryExists(fakePath);

      // THEN: Should return false
      expect(exists).toBe(false);
    });
  });

  describe('validateFilesExist', () => {
    it('[P1] should validate all required project files exist (AC4)', () => {
      // GIVEN: Required project files from architecture spec
      const requiredFiles = [
        'package.json',
        'tsconfig.json',
        'next.config.ts',
        'tailwind.config.ts',
        'components.json',
        'src/app/layout.tsx',
        'src/app/page.tsx',
        'src/app/globals.css'
      ];

      // WHEN: Validating files
      const result = validateFilesExist(projectRoot, requiredFiles);

      // THEN: All files should exist
      expect(result.valid).toBe(true);
      expect(result.missing).toEqual([]);
    });

    it('[P2] should detect missing files', () => {
      // GIVEN: Mix of existing and non-existent files
      const files = ['package.json', 'nonexistent.txt'];

      // WHEN: Validating files
      const result = validateFilesExist(projectRoot, files);

      // THEN: Should identify missing file
      expect(result.valid).toBe(false);
      expect(result.missing).toContain('nonexistent.txt');
    });
  });

  describe('validateDirectoriesExist', () => {
    it('[P1] should validate all required directories exist (AC4)', () => {
      // GIVEN: Required directories from architecture spec
      const requiredDirs = [
        'src',
        'src/app',
        'src/components',
        'src/lib',
        'tests',
        'tests/e2e',
        'tests/unit',
        'public'
      ];

      // WHEN: Validating directories
      const result = validateDirectoriesExist(projectRoot, requiredDirs);

      // THEN: All directories should exist
      expect(result.valid).toBe(true);
      expect(result.missing).toEqual([]);
    });

    it('[P2] should detect missing directories', () => {
      // GIVEN: Mix of existing and non-existent directories
      const dirs = ['src', 'nonexistent-dir'];

      // WHEN: Validating directories
      const result = validateDirectoriesExist(projectRoot, dirs);

      // THEN: Should identify missing directory
      expect(result.valid).toBe(false);
      expect(result.missing).toContain('nonexistent-dir');
    });
  });

  describe('validateProjectStructure', () => {
    it('[P1] should validate complete project structure (AC4)', () => {
      // GIVEN: Complete project structure requirements
      const structure = {
        requiredFiles: [
          'package.json',
          'tsconfig.json',
          'src/app/layout.tsx'
        ],
        requiredDirectories: [
          'src',
          'src/app',
          'tests'
        ]
      };

      // WHEN: Validating structure
      const result = validateProjectStructure(projectRoot, structure);

      // THEN: Structure should be valid
      expect(result.valid).toBe(true);
      expect(result.missingFiles).toEqual([]);
      expect(result.missingDirectories).toEqual([]);
    });

    it('[P2] should report both missing files and directories', () => {
      // GIVEN: Structure with some missing elements
      const structure = {
        requiredFiles: ['package.json', 'missing-file.txt'],
        requiredDirectories: ['src', 'missing-dir']
      };

      // WHEN: Validating structure
      const result = validateProjectStructure(projectRoot, structure);

      // THEN: Should identify all missing elements
      expect(result.valid).toBe(false);
      expect(result.missingFiles).toContain('missing-file.txt');
      expect(result.missingDirectories).toContain('missing-dir');
    });
  });

  describe('fileContains', () => {
    it('[P2] should detect text in file', () => {
      // GIVEN: package.json with known content
      const packageJsonPath = path.join(projectRoot, 'package.json');

      // WHEN: Checking for known text
      const containsNext = fileContains(packageJsonPath, 'next');

      // THEN: Should return true
      expect(containsNext).toBe(true);
    });

    it('[P2] should return false for missing text', () => {
      // GIVEN: package.json
      const packageJsonPath = path.join(projectRoot, 'package.json');

      // WHEN: Checking for non-existent text
      const containsRandom = fileContains(packageJsonPath, 'this-text-definitely-does-not-exist-in-package-json');

      // THEN: Should return false
      expect(containsRandom).toBe(false);
    });

    it('[P3] should return false for non-existent file', () => {
      // GIVEN: Non-existent file
      const fakePath = path.join(projectRoot, 'nonexistent.txt');

      // WHEN: Checking for text
      const contains = fileContains(fakePath, 'anything');

      // THEN: Should return false
      expect(contains).toBe(false);
    });
  });
});
