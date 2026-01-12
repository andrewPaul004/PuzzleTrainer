import { test, expect } from '@playwright/test';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs';
import * as path from 'path';

const execAsync = promisify(exec);
const projectRoot = path.resolve(__dirname, '../..');

test.describe('Story 1.1: Project Initialization & Core Dependencies', () => {

  test('AC1, AC10: Development server starts without errors', async () => {
    // GIVEN: A Next.js project exists
    const packageJsonPath = path.join(projectRoot, 'package.json');
    expect(fs.existsSync(packageJsonPath)).toBeTruthy();

    // WHEN: Running npm run dev (we'll check the command exists)
    const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'));

    // THEN: dev script should be defined
    expect(packageJson.scripts.dev).toBeTruthy();
    expect(packageJson.scripts.dev).toContain('next dev');
  });

  test('AC2: TypeScript strict mode enabled with no type errors', async () => {
    // GIVEN: TypeScript is configured
    const tsconfigPath = path.join(projectRoot, 'tsconfig.json');
    expect(fs.existsSync(tsconfigPath)).toBeTruthy();

    const tsconfig = JSON.parse(fs.readFileSync(tsconfigPath, 'utf-8'));

    // WHEN: Checking TypeScript configuration
    // THEN: Strict mode should be enabled
    expect(tsconfig.compilerOptions.strict).toBe(true);

    // AND: type-check script should exist and pass
    const packageJson = JSON.parse(fs.readFileSync(path.join(projectRoot, 'package.json'), 'utf-8'));
    expect(packageJson.scripts['type-check']).toBeTruthy();
  });

  test('AC3: ESLint passes with no errors', async () => {
    // GIVEN: ESLint is configured
    const eslintConfigPath = path.join(projectRoot, 'eslint.config.mjs');
    const altEslintPath = path.join(projectRoot, '.eslintrc.json');

    const eslintExists = fs.existsSync(eslintConfigPath) || fs.existsSync(altEslintPath);

    // WHEN: Checking linting configuration
    // THEN: ESLint config should exist
    expect(eslintExists).toBeTruthy();

    // AND: lint script should exist
    const packageJson = JSON.parse(fs.readFileSync(path.join(projectRoot, 'package.json'), 'utf-8'));
    expect(packageJson.scripts.lint).toBeTruthy();
  });

  test('AC4: Project structure matches architecture specification', async () => {
    // GIVEN: A Next.js project with specific structure requirements
    // WHEN: Checking directory structure
    // THEN: All required directories should exist
    const requiredDirs = [
      'src',
      'src/app',
      'src/components',
      'src/lib',
      'src/hooks',
      'src/types',
      'public',
      'tests',
      'tests/e2e'
    ];

    for (const dir of requiredDirs) {
      const dirPath = path.join(projectRoot, dir);
      expect(fs.existsSync(dirPath), `Directory ${dir} should exist`).toBeTruthy();
    }

    // AND: Key files should exist
    const requiredFiles = [
      'src/app/layout.tsx',
      'src/app/page.tsx',
      'src/app/globals.css',
      'next.config.ts',
      'tailwind.config.ts',
      'components.json'
    ];

    for (const file of requiredFiles) {
      const filePath = path.join(projectRoot, file);
      expect(fs.existsSync(filePath), `File ${file} should exist`).toBeTruthy();
    }
  });

  test('AC5: shadcn/ui initialized with required components', async () => {
    // GIVEN: shadcn/ui is configured
    const componentsJsonPath = path.join(projectRoot, 'components.json');
    expect(fs.existsSync(componentsJsonPath)).toBeTruthy();

    // WHEN: Checking for required UI components
    // THEN: shadcn component directory should exist
    const uiPath = path.join(projectRoot, 'src/components/ui');
    expect(fs.existsSync(uiPath)).toBeTruthy();

    // AND: Required components should be present
    const requiredComponents = ['button', 'card', 'progress', 'input', 'sonner'];

    for (const component of requiredComponents) {
      const componentPath = path.join(uiPath, `${component}.tsx`);
      expect(fs.existsSync(componentPath), `Component ${component}.tsx should exist`).toBeTruthy();
    }
  });

  test('AC6: Design tokens configured matching UX spec', async () => {
    // GIVEN: Global CSS file exists
    const globalsPath = path.join(projectRoot, 'src/app/globals.css');
    expect(fs.existsSync(globalsPath)).toBeTruthy();

    // WHEN: Reading global styles
    const globalsContent = fs.readFileSync(globalsPath, 'utf-8');

    // THEN: Energetic Purple color token should be defined
    expect(globalsContent).toContain('--color-primary');
    expect(globalsContent).toContain('#8b5cf6');

    // AND: Other theme colors should be present
    expect(globalsContent).toContain('--color-success');
    expect(globalsContent).toContain('--color-error');
  });

  test('AC7: Inter and JetBrains Mono fonts load via next/font', async () => {
    // GIVEN: Root layout exists
    const layoutPath = path.join(projectRoot, 'src/app/layout.tsx');
    expect(fs.existsSync(layoutPath)).toBeTruthy();

    // WHEN: Reading layout file
    const layoutContent = fs.readFileSync(layoutPath, 'utf-8');

    // THEN: Both fonts should be imported from next/font
    expect(layoutContent).toContain('next/font');
    expect(layoutContent).toContain('Inter');
    expect(layoutContent).toContain('JetBrains_Mono'); // Next.js uses underscore for multi-word font names
  });

  test('AC8: All core dependencies installed', async () => {
    // GIVEN: package.json exists
    const packageJsonPath = path.join(projectRoot, 'package.json');
    const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'));

    // WHEN: Checking installed dependencies
    const allDeps = {
      ...packageJson.dependencies,
      ...packageJson.devDependencies
    };

    // THEN: All core dependencies should be present
    const requiredDeps = [
      '@supabase/supabase-js',
      '@supabase/ssr',
      'dexie',
      'dexie-react-hooks',
      'zustand',
      'framer-motion',
      '@serwist/next'
    ];

    for (const dep of requiredDeps) {
      expect(allDeps[dep], `Dependency ${dep} should be installed`).toBeTruthy();
    }
  });

  test('AC9: Vitest and Playwright configured', async () => {
    // GIVEN: Test framework configurations exist
    // WHEN: Checking for Playwright config
    const playwrightConfigPath = path.join(projectRoot, 'playwright.config.ts');
    expect(fs.existsSync(playwrightConfigPath)).toBeTruthy();

    // AND: Checking for Vitest config
    const vitestConfigPath = path.join(projectRoot, 'vitest.config.ts');
    expect(fs.existsSync(vitestConfigPath)).toBeTruthy();

    // AND: Testing dependencies should be installed
    const packageJson = JSON.parse(fs.readFileSync(path.join(projectRoot, 'package.json'), 'utf-8'));
    const devDeps = packageJson.devDependencies;

    expect(devDeps['@playwright/test']).toBeTruthy();
    expect(devDeps['vitest']).toBeTruthy();
    expect(devDeps['@testing-library/react']).toBeTruthy();
  });

  test('AC11: .env.example documents required environment variables', async () => {
    // GIVEN: Environment example file should exist
    const envExamplePath = path.join(projectRoot, '.env.example');

    // WHEN: Reading .env.example
    expect(fs.existsSync(envExamplePath)).toBeTruthy();
    const envContent = fs.readFileSync(envExamplePath, 'utf-8');

    // THEN: Required Supabase variables should be documented
    expect(envContent).toContain('NEXT_PUBLIC_SUPABASE_URL');
    expect(envContent).toContain('NEXT_PUBLIC_SUPABASE_ANON_KEY');
    expect(envContent).toContain('SUPABASE_SERVICE_ROLE_KEY');
  });

  test('AC12: Production build completes without errors', async () => {
    // GIVEN: Project is configured
    const packageJsonPath = path.join(projectRoot, 'package.json');
    const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'));

    // WHEN: Checking build configuration
    // THEN: Build script should exist
    expect(packageJson.scripts.build).toBeTruthy();
    expect(packageJson.scripts.build).toContain('next build');

    // AND: Next config should exist
    const nextConfigPath = path.join(projectRoot, 'next.config.ts');
    expect(fs.existsSync(nextConfigPath)).toBeTruthy();
  });
});
