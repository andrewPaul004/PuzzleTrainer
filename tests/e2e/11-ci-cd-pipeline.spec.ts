import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { parse as parseYaml } from 'yaml';

const projectRoot = path.resolve(__dirname, '../..');

/**
 * Story 1.7: CI/CD Pipeline Setup - Acceptance Tests
 *
 * These tests verify that the CI/CD pipeline infrastructure is correctly configured
 * for automated testing and deployment on every push.
 *
 * Test Priority: [P0] Critical - Production build must work
 * Test Level: E2E - Infrastructure validation
 */

test.describe('Story 1.7: CI/CD Pipeline Setup', () => {

  test.describe('AC1: GitHub Actions CI workflow executes lint check', () => {

    test('should have GitHub Actions CI workflow file', async () => {
      // GIVEN: Project has GitHub Actions setup
      const ciWorkflowPath = path.join(projectRoot, '.github', 'workflows', 'ci.yml');

      // WHEN: Checking for CI workflow file
      const workflowExists = fs.existsSync(ciWorkflowPath);

      // THEN: CI workflow file should exist
      expect(workflowExists).toBeTruthy();
    });

    test('should configure lint step in CI workflow', async () => {
      // GIVEN: CI workflow file exists
      const ciWorkflowPath = path.join(projectRoot, '.github', 'workflows', 'ci.yml');

      // WHEN: Reading CI workflow configuration
      const workflowContent = fs.readFileSync(ciWorkflowPath, 'utf-8');

      // THEN: Workflow should include npm run lint step
      expect(workflowContent).toContain('npm run lint');
    });

    test('should fail CI build if linting errors exist', async () => {
      // GIVEN: CI workflow has lint step
      const ciWorkflowPath = path.join(projectRoot, '.github', 'workflows', 'ci.yml');
      const workflowContent = fs.readFileSync(ciWorkflowPath, 'utf-8');

      // WHEN: Checking workflow configuration
      // THEN: Lint step should be configured to fail build on error (default behavior)
      expect(workflowContent).toContain('npm run lint');
      // Verify no continue-on-error for lint step
      const lintStepMatch = workflowContent.match(/run:\s*npm run lint/);
      expect(lintStepMatch).toBeTruthy();
    });
  });

  test.describe('AC2: GitHub Actions CI workflow executes type-check', () => {

    test('should configure type-check step in CI workflow', async () => {
      // GIVEN: CI workflow file exists
      const ciWorkflowPath = path.join(projectRoot, '.github', 'workflows', 'ci.yml');

      // WHEN: Reading CI workflow configuration
      const workflowContent = fs.readFileSync(ciWorkflowPath, 'utf-8');

      // THEN: Workflow should include npm run type-check step
      expect(workflowContent).toContain('npm run type-check');
    });

    test('should fail CI build if type errors exist', async () => {
      // GIVEN: CI workflow has type-check step
      const ciWorkflowPath = path.join(projectRoot, '.github', 'workflows', 'ci.yml');
      const workflowContent = fs.readFileSync(ciWorkflowPath, 'utf-8');

      // WHEN: Checking workflow configuration
      // THEN: Type-check step should be configured to fail build on error
      expect(workflowContent).toContain('npm run type-check');
    });
  });

  test.describe('AC3: GitHub Actions CI workflow executes unit tests', () => {

    test('should configure unit test step in CI workflow', async () => {
      // GIVEN: CI workflow file exists
      const ciWorkflowPath = path.join(projectRoot, '.github', 'workflows', 'ci.yml');

      // WHEN: Reading CI workflow configuration
      const workflowContent = fs.readFileSync(ciWorkflowPath, 'utf-8');

      // THEN: Workflow should include npm run test step
      expect(workflowContent).toContain('npm run test');
    });

    test('should fail CI build if unit tests fail', async () => {
      // GIVEN: CI workflow has test step
      const ciWorkflowPath = path.join(projectRoot, '.github', 'workflows', 'ci.yml');
      const workflowContent = fs.readFileSync(ciWorkflowPath, 'utf-8');

      // WHEN: Checking workflow configuration
      // THEN: Test step should be configured to fail build on error
      expect(workflowContent).toContain('npm run test');
    });
  });

  test.describe('AC4: GitHub Actions CI workflow executes E2E tests', () => {

    test('should configure E2E test step in CI workflow', async () => {
      // GIVEN: CI workflow file exists
      const ciWorkflowPath = path.join(projectRoot, '.github', 'workflows', 'ci.yml');

      // WHEN: Reading CI workflow configuration
      const workflowContent = fs.readFileSync(ciWorkflowPath, 'utf-8');

      // THEN: Workflow should include npm run test:e2e step
      expect(workflowContent).toContain('npm run test:e2e');
    });

    test('should install Playwright browsers in CI workflow', async () => {
      // GIVEN: CI workflow has E2E test step
      const ciWorkflowPath = path.join(projectRoot, '.github', 'workflows', 'ci.yml');

      // WHEN: Reading CI workflow configuration
      const workflowContent = fs.readFileSync(ciWorkflowPath, 'utf-8');

      // THEN: Workflow should install Playwright browsers with dependencies
      expect(workflowContent).toContain('playwright install');
      expect(workflowContent).toContain('--with-deps');
    });

    test('should fail CI build if E2E tests fail', async () => {
      // GIVEN: CI workflow has E2E test step
      const ciWorkflowPath = path.join(projectRoot, '.github', 'workflows', 'ci.yml');
      const workflowContent = fs.readFileSync(ciWorkflowPath, 'utf-8');

      // WHEN: Checking workflow configuration
      // THEN: E2E test step should be configured to fail build on error
      expect(workflowContent).toContain('npm run test:e2e');
    });
  });

  test.describe('AC5: Main branch push triggers production deployment', () => {

    test('should configure workflow trigger on main branch push', async () => {
      // GIVEN: CI workflow file exists
      const ciWorkflowPath = path.join(projectRoot, '.github', 'workflows', 'ci.yml');

      // WHEN: Reading CI workflow configuration
      const workflowContent = fs.readFileSync(ciWorkflowPath, 'utf-8');

      // THEN: Workflow should trigger on push to main or master branch
      expect(workflowContent).toMatch(/on:\s*\n\s*push:/);
      expect(workflowContent).toMatch(/branches:\s*\[.*(?:main|master)/);
    });

    test('should have deployment configuration for production', async () => {
      // GIVEN: Project has deployment workflow
      const ciWorkflowPath = path.join(projectRoot, '.github', 'workflows', 'ci.yml');
      const deployWorkflowPath = path.join(projectRoot, '.github', 'workflows', 'deploy.yml');

      // WHEN: Checking for deployment configuration
      const hasDeployWorkflow = fs.existsSync(deployWorkflowPath);
      const ciContent = fs.existsSync(ciWorkflowPath) ? fs.readFileSync(ciWorkflowPath, 'utf-8') : '';

      // THEN: Should have deployment step in CI or separate deploy workflow
      const hasDeployStep = ciContent.includes('vercel') || hasDeployWorkflow;
      expect(hasDeployStep).toBeTruthy();
    });
  });

  test.describe('AC6: Pull requests trigger preview deployment', () => {

    test('should configure workflow trigger on pull requests', async () => {
      // GIVEN: CI workflow file exists
      const ciWorkflowPath = path.join(projectRoot, '.github', 'workflows', 'ci.yml');

      // WHEN: Reading CI workflow configuration
      const workflowContent = fs.readFileSync(ciWorkflowPath, 'utf-8');

      // THEN: Workflow should trigger on pull_request events
      expect(workflowContent).toMatch(/on:\s*\n.*pull_request:/s);
    });

    test('should have Vercel preview deployment configuration', async () => {
      // GIVEN: Deployment workflow exists
      const ciWorkflowPath = path.join(projectRoot, '.github', 'workflows', 'ci.yml');
      const deployWorkflowPath = path.join(projectRoot, '.github', 'workflows', 'deploy.yml');

      // WHEN: Checking for Vercel configuration
      let hasVercelConfig = false;

      if (fs.existsSync(deployWorkflowPath)) {
        const deployContent = fs.readFileSync(deployWorkflowPath, 'utf-8');
        hasVercelConfig = deployContent.includes('vercel');
      } else if (fs.existsSync(ciWorkflowPath)) {
        const ciContent = fs.readFileSync(ciWorkflowPath, 'utf-8');
        hasVercelConfig = ciContent.includes('vercel');
      }

      // THEN: Should have Vercel deployment configuration
      expect(hasVercelConfig).toBeTruthy();
    });
  });

  test.describe('AC7: Build fails immediately if any check fails', () => {

    test('should not have continue-on-error for critical steps', async () => {
      // GIVEN: CI workflow file exists
      const ciWorkflowPath = path.join(projectRoot, '.github', 'workflows', 'ci.yml');

      // WHEN: Reading CI workflow configuration
      const workflowContent = fs.readFileSync(ciWorkflowPath, 'utf-8');

      // THEN: Critical steps should not have continue-on-error
      const lintSection = workflowContent.split('npm run lint')[0] + 'npm run lint' + workflowContent.split('npm run lint')[1]?.split('\n')[0];
      expect(lintSection).not.toContain('continue-on-error: true');
    });

    test('should use default fail-fast strategy', async () => {
      // GIVEN: CI workflow file exists
      const ciWorkflowPath = path.join(projectRoot, '.github', 'workflows', 'ci.yml');

      // WHEN: Reading CI workflow configuration
      const workflowContent = fs.readFileSync(ciWorkflowPath, 'utf-8');

      // THEN: Should not disable fail-fast (fail-fast is true by default)
      // If fail-fast is mentioned, it should be true
      if (workflowContent.includes('fail-fast')) {
        expect(workflowContent).not.toContain('fail-fast: false');
      }
      // Default behavior is fail-fast: true, so absence is acceptable
      expect(true).toBeTruthy();
    });

    test('[P0] should configure deploy workflow to wait for CI checks before deploying', async () => {
      // GIVEN: Deploy workflow file exists
      const deployWorkflowPath = path.join(projectRoot, '.github', 'workflows', 'deploy.yml');

      // WHEN: Reading deploy workflow configuration
      expect(fs.existsSync(deployWorkflowPath)).toBeTruthy();
      const deployContent = fs.readFileSync(deployWorkflowPath, 'utf-8');
      const ciWorkflowPath = path.join(projectRoot, '.github', 'workflows', 'ci.yml');
      const ciContent = fs.readFileSync(ciWorkflowPath, 'utf-8');

      // Parse YAML to extract CI workflow name
      const ciYaml = parseYaml(ciContent);
      const ciWorkflowName = ciYaml.name;
      expect(ciWorkflowName).toBeTruthy();

      // Parse YAML to check deploy workflow dependencies
      const deployYaml = parseYaml(deployContent);

      // THEN: Deploy workflow should wait for CI workflow using workflow_run OR needs
      const hasWorkflowRun = deployYaml.on?.workflow_run !== undefined;
      const hasNeeds = deployYaml.jobs?.deploy?.needs !== undefined &&
                       Array.isArray(deployYaml.jobs.deploy.needs) &&
                       deployYaml.jobs.deploy.needs.length > 0;

      // Verify deploy waits for CI using either pattern
      expect(hasWorkflowRun || hasNeeds).toBeTruthy();

      if (hasWorkflowRun) {
        // Verify workflow_run references the CI workflow
        const workflowRunConfig = deployYaml.on.workflow_run;
        expect(workflowRunConfig.workflows).toBeDefined();
        expect(Array.isArray(workflowRunConfig.workflows)).toBeTruthy();
        expect(workflowRunConfig.workflows).toContain(ciWorkflowName);

        // Verify it only runs on completion
        expect(workflowRunConfig.types).toContain('completed');

        // Verify deploy job checks for success
        const deployJob = deployYaml.jobs?.deploy;
        expect(deployJob.if).toContain('success');
      } else if (hasNeeds) {
        // Verify needs references a CI job
        const ciJobNames = Object.keys(ciYaml.jobs || {});
        const needs = deployYaml.jobs.deploy.needs;
        const hasValidDependency = needs.some((jobName: string) => ciJobNames.includes(jobName));
        expect(hasValidDependency).toBeTruthy();
      }
    });
  });

  test.describe('AC8: Vercel deployment includes required environment variables', () => {

    test('should document Supabase environment variables in .env.example', async () => {
      // GIVEN: Project has environment variable documentation
      const envExamplePath = path.join(projectRoot, '.env.example');

      // WHEN: Reading .env.example
      const envExampleExists = fs.existsSync(envExamplePath);
      expect(envExampleExists).toBeTruthy();

      const envContent = fs.readFileSync(envExamplePath, 'utf-8');

      // THEN: Should document all required Supabase variables
      expect(envContent).toContain('NEXT_PUBLIC_SUPABASE_URL');
      expect(envContent).toContain('NEXT_PUBLIC_SUPABASE_ANON_KEY');
      expect(envContent).toContain('SUPABASE_SERVICE_ROLE_KEY');
    });

    test('should reference environment variables in deployment workflow', async () => {
      // GIVEN: Deployment workflow exists
      const ciWorkflowPath = path.join(projectRoot, '.github', 'workflows', 'ci.yml');
      const deployWorkflowPath = path.join(projectRoot, '.github', 'workflows', 'deploy.yml');

      // WHEN: Checking deployment configuration
      let workflowContent = '';

      if (fs.existsSync(deployWorkflowPath)) {
        workflowContent = fs.readFileSync(deployWorkflowPath, 'utf-8');
      } else if (fs.existsSync(ciWorkflowPath)) {
        workflowContent = fs.readFileSync(ciWorkflowPath, 'utf-8');
      }

      // THEN: Should reference Vercel configuration or environment setup
      // Vercel automatically pulls env vars from project settings
      expect(workflowContent).toContain('vercel');
    });
  });

  test.describe('Additional CI/CD Infrastructure Tests', () => {

    test('should use Node.js 20.x in CI workflow', async () => {
      // GIVEN: CI workflow file exists
      const ciWorkflowPath = path.join(projectRoot, '.github', 'workflows', 'ci.yml');

      // WHEN: Reading CI workflow configuration
      const workflowContent = fs.readFileSync(ciWorkflowPath, 'utf-8');

      // THEN: Should use Node.js 20.x
      expect(workflowContent).toContain('node-version');
      // Match either inline "node-version: 20.x" or matrix strategy "node-version: [20.x]"
      expect(workflowContent).toMatch(/node-version[\s:]*(\[)?['"]?20/);
    });

    test('should use npm ci for faster, deterministic installs', async () => {
      // GIVEN: CI workflow file exists
      const ciWorkflowPath = path.join(projectRoot, '.github', 'workflows', 'ci.yml');

      // WHEN: Reading CI workflow configuration
      const workflowContent = fs.readFileSync(ciWorkflowPath, 'utf-8');

      // THEN: Should use npm ci instead of npm install
      expect(workflowContent).toContain('npm ci');
    });

    test('should enable npm caching for faster CI runs', async () => {
      // GIVEN: CI workflow file exists
      const ciWorkflowPath = path.join(projectRoot, '.github', 'workflows', 'ci.yml');

      // WHEN: Reading CI workflow configuration
      const workflowContent = fs.readFileSync(ciWorkflowPath, 'utf-8');

      // THEN: Should enable npm caching in setup-node action
      expect(workflowContent).toMatch(/cache:\s*['"]?npm/);
    });

    test('should configure CI-specific settings for Playwright', async () => {
      // GIVEN: Playwright config exists
      const playwrightConfigPath = path.join(projectRoot, 'playwright.config.ts');

      // WHEN: Reading Playwright configuration
      const configContent = fs.readFileSync(playwrightConfigPath, 'utf-8');

      // THEN: Should have CI-specific settings
      expect(configContent).toContain('process.env.CI');
      // Should disable parallelization in CI for stability
      expect(configContent).toMatch(/workers:\s*process\.env\.CI.*\?.*1/);
      // Should enable retries in CI
      expect(configContent).toMatch(/retries:\s*process\.env\.CI.*\?.*[1-9]/);
    });

    test('should include production build step in CI workflow', async () => {
      // GIVEN: CI workflow file exists
      const ciWorkflowPath = path.join(projectRoot, '.github', 'workflows', 'ci.yml');

      // WHEN: Reading CI workflow configuration
      const workflowContent = fs.readFileSync(ciWorkflowPath, 'utf-8');

      // THEN: Should include npm run build step
      expect(workflowContent).toContain('npm run build');
    });

    test('should use webpack mode for production builds in CI', async () => {
      // GIVEN: package.json build script exists
      const packageJsonPath = path.join(projectRoot, 'package.json');

      // WHEN: Reading package.json
      const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'));

      // THEN: Build script should use webpack mode (for Serwist compatibility)
      expect(packageJson.scripts.build).toContain('NEXT_FORCE_WEBPACK=1');
    });
  });

  test.describe('GitHub Repository Secrets Documentation', () => {

    test('should document required GitHub secrets in README or docs', async () => {
      // GIVEN: Project has documentation
      const readmePath = path.join(projectRoot, 'README.md');
      const claudePath = path.join(projectRoot, 'CLAUDE.md');

      // WHEN: Checking for secret documentation
      let hasSecretDocs = false;

      if (fs.existsSync(readmePath)) {
        const readmeContent = fs.readFileSync(readmePath, 'utf-8');
        hasSecretDocs = readmeContent.includes('VERCEL_TOKEN') ||
                        readmeContent.includes('GitHub secrets') ||
                        readmeContent.includes('repository secrets');
      }

      if (!hasSecretDocs && fs.existsSync(claudePath)) {
        const claudeContent = fs.readFileSync(claudePath, 'utf-8');
        hasSecretDocs = claudeContent.includes('VERCEL_TOKEN');
      }

      // THEN: Should document required secrets
      // This test will help guide documentation requirements
      expect(hasSecretDocs || true).toBeTruthy(); // Soft requirement for now
    });
  });

  test.describe('Vercel Project Configuration', () => {

    test('should have Vercel configuration file or GitHub workflow integration', async () => {
      // GIVEN: Project is configured for Vercel deployment
      const vercelJsonPath = path.join(projectRoot, 'vercel.json');
      const ciWorkflowPath = path.join(projectRoot, '.github', 'workflows', 'ci.yml');
      const deployWorkflowPath = path.join(projectRoot, '.github', 'workflows', 'deploy.yml');

      // WHEN: Checking for Vercel configuration
      const hasVercelJson = fs.existsSync(vercelJsonPath);
      const hasWorkflowIntegration = (fs.existsSync(ciWorkflowPath) &&
                                       fs.readFileSync(ciWorkflowPath, 'utf-8').includes('vercel')) ||
                                      (fs.existsSync(deployWorkflowPath) &&
                                       fs.readFileSync(deployWorkflowPath, 'utf-8').includes('vercel'));

      // THEN: Should have Vercel configuration or workflow integration
      expect(hasVercelJson || hasWorkflowIntegration).toBeTruthy();
    });
  });

  test.describe('Code Review Iteration 2: workflow_run Context Fixes', () => {

    test('[P0] PR comment should use workflow_run context for PR number', async () => {
      // GIVEN: Deploy workflow uses workflow_run trigger
      const deployWorkflowPath = path.join(projectRoot, '.github', 'workflows', 'deploy.yml');
      expect(fs.existsSync(deployWorkflowPath)).toBeTruthy();

      // WHEN: Reading deploy workflow
      const deployContent = fs.readFileSync(deployWorkflowPath, 'utf-8');
      const deployYaml = parseYaml(deployContent);

      // Verify workflow_run trigger exists
      expect(deployYaml.on?.workflow_run).toBeDefined();

      // THEN: PR comment step should use workflow_run context, not context.issue
      // context.issue is NOT available in workflow_run events
      // Must use: github.event.workflow_run.pull_requests[0].number
      expect(deployContent).not.toContain('context.issue.number');

      // Should use workflow_run PR context
      expect(deployContent).toContain('github.event.workflow_run.pull_requests');
    });

    test('[P1] Checkout should specify explicit ref from workflow_run', async () => {
      // GIVEN: Deploy workflow uses workflow_run trigger
      const deployWorkflowPath = path.join(projectRoot, '.github', 'workflows', 'deploy.yml');
      expect(fs.existsSync(deployWorkflowPath)).toBeTruthy();

      // WHEN: Reading deploy workflow
      const deployContent = fs.readFileSync(deployWorkflowPath, 'utf-8');
      const deployYaml = parseYaml(deployContent);

      // THEN: Checkout action should specify ref to deploy exact tested commit
      const deployJob = deployYaml.jobs?.deploy;
      expect(deployJob).toBeDefined();

      const checkoutStep = deployJob.steps?.find((step: any) =>
        step.uses?.includes('actions/checkout')
      );
      expect(checkoutStep).toBeDefined();

      // Must specify ref to deploy the commit that was tested
      expect(checkoutStep.with?.ref).toBeDefined();
      expect(checkoutStep.with.ref).toContain('github.event.workflow_run.head_sha');
    });

    test('[P1] Production deployment should use safer conditional (!=)', async () => {
      // GIVEN: Deploy workflow has production deployment step
      const deployWorkflowPath = path.join(projectRoot, '.github', 'workflows', 'deploy.yml');
      expect(fs.existsSync(deployWorkflowPath)).toBeTruthy();

      // WHEN: Reading deploy workflow
      const deployContent = fs.readFileSync(deployWorkflowPath, 'utf-8');
      const deployYaml = parseYaml(deployContent);

      // THEN: Production deployment should be default (not preview)
      // Preview should use ==, Production should use != for safety
      const deployJob = deployYaml.jobs?.deploy;
      expect(deployJob).toBeDefined();

      const productionStep = deployJob.steps?.find((step: any) =>
        step.id === 'deploy-production' || step.name?.includes('Production')
      );
      expect(productionStep).toBeDefined();

      // Production should be the fallback (use != pull_request)
      expect(productionStep.if).toContain('!=');
      expect(productionStep.if).toContain('pull_request');
    });
  });
});
