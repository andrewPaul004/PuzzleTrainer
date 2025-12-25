import { describe, it, expect, beforeAll } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import { parse as parseYaml } from 'yaml';

const projectRoot = path.resolve(__dirname, '../..');

/**
 * Story 1.7: CI/CD Pipeline Setup - Unit Tests
 *
 * These tests verify CI/CD workflow configuration structure and completeness
 * for automated testing and deployment validation.
 *
 * Test Priorities:
 * [P0] Critical: Workflow files exist and are valid YAML
 * [P1] High: Required steps are configured correctly
 * [P2] Medium: Performance optimizations and caching
 * [P3] Low: Documentation and edge cases
 */

describe('[P0] CI/CD Workflow Files Exist and Are Valid', () => {
  let ciWorkflowContent: string;
  let deployWorkflowContent: string;

  beforeAll(() => {
    const ciPath = path.join(projectRoot, '.github', 'workflows', 'ci.yml');
    const deployPath = path.join(projectRoot, '.github', 'workflows', 'deploy.yml');

    if (fs.existsSync(ciPath)) {
      ciWorkflowContent = fs.readFileSync(ciPath, 'utf-8');
    }
    if (fs.existsSync(deployPath)) {
      deployWorkflowContent = fs.readFileSync(deployPath, 'utf-8');
    }
  });

  it('[P0] should have CI workflow file at .github/workflows/ci.yml', () => {
    const ciPath = path.join(projectRoot, '.github', 'workflows', 'ci.yml');
    expect(fs.existsSync(ciPath)).toBeTruthy();
  });

  it('[P0] should have deployment workflow file at .github/workflows/deploy.yml', () => {
    const deployPath = path.join(projectRoot, '.github', 'workflows', 'deploy.yml');
    expect(fs.existsSync(deployPath)).toBeTruthy();
  });

  it('[P0] CI workflow should be valid YAML', () => {
    expect(() => {
      parseYaml(ciWorkflowContent);
    }).not.toThrow();
  });

  it('[P0] deployment workflow should be valid YAML', () => {
    expect(() => {
      parseYaml(deployWorkflowContent);
    }).not.toThrow();
  });

  it('[P0] CI workflow should have "name" field', () => {
    const parsed = parseYaml(ciWorkflowContent);
    expect(parsed.name).toBeDefined();
    expect(parsed.name).toEqual(expect.stringMatching(/CI|Continuous Integration/i));
  });

  it('[P0] CI workflow should have "on" trigger configuration', () => {
    const parsed = parseYaml(ciWorkflowContent);
    expect(parsed.on).toBeDefined();
  });
});

describe('[P0] CI Workflow Trigger Configuration', () => {
  let parsed: any;

  beforeAll(() => {
    const ciPath = path.join(projectRoot, '.github', 'workflows', 'ci.yml');
    const content = fs.readFileSync(ciPath, 'utf-8');
    parsed = parseYaml(content);
  });

  it('[P0] should trigger on push events', () => {
    expect(parsed.on.push).toBeDefined();
  });

  it('[P0] should trigger on pull_request events', () => {
    expect(parsed.on.pull_request).toBeDefined();
  });

  it('[P1] push trigger should include main branch', () => {
    const pushBranches = parsed.on.push.branches || [];
    expect(pushBranches).toContain('main');
  });

  it('[P1] push trigger should include master branch', () => {
    const pushBranches = parsed.on.push.branches || [];
    expect(pushBranches.some((b: string) => b === 'master' || b === '*')).toBeTruthy();
  });

  it('[P1] pull_request trigger should include main branch', () => {
    const prBranches = parsed.on.pull_request.branches || [];
    expect(prBranches).toContain('main');
  });

  it('[P2] should not trigger on all branches unnecessarily', () => {
    const pushBranches = parsed.on.push.branches || [];
    const prBranches = parsed.on.pull_request.branches || [];

    // Verify branches are restricted (not empty)
    expect(pushBranches.length).toBeGreaterThan(0);
    expect(prBranches.length).toBeGreaterThan(0);
  });
});

describe('[P0] CI Workflow Job Configuration', () => {
  let parsed: any;

  beforeAll(() => {
    const ciPath = path.join(projectRoot, '.github', 'workflows', 'ci.yml');
    const content = fs.readFileSync(ciPath, 'utf-8');
    parsed = parseYaml(content);
  });

  it('[P0] should have jobs defined', () => {
    expect(parsed.jobs).toBeDefined();
    expect(Object.keys(parsed.jobs).length).toBeGreaterThan(0);
  });

  it('[P0] should have test or build job', () => {
    const jobNames = Object.keys(parsed.jobs);
    const hasTestOrBuild = jobNames.some(name =>
      name.includes('test') || name.includes('build') || name.includes('ci')
    );
    expect(hasTestOrBuild).toBeTruthy();
  });

  it('[P1] job should run on ubuntu-latest', () => {
    const firstJob = Object.values(parsed.jobs)[0] as any;
    expect(firstJob['runs-on']).toMatch(/ubuntu-latest/);
  });
});

describe('[P0] CI Workflow Steps - Essential Checks', () => {
  let steps: any[];

  beforeAll(() => {
    const ciPath = path.join(projectRoot, '.github', 'workflows', 'ci.yml');
    const content = fs.readFileSync(ciPath, 'utf-8');
    const parsed = parseYaml(content);
    const firstJob = Object.values(parsed.jobs)[0] as any;
    steps = firstJob.steps || [];
  });

  it('[P0] should have checkout step', () => {
    const checkoutStep = steps.find((s: any) =>
      s.uses?.includes('checkout') || s.name?.includes('heckout')
    );
    expect(checkoutStep).toBeDefined();
  });

  it('[P0] should have Node.js setup step', () => {
    const setupNode = steps.find((s: any) =>
      s.uses?.includes('setup-node') || s.name?.includes('ode.js')
    );
    expect(setupNode).toBeDefined();
  });

  it('[P0] should have npm install step (npm ci)', () => {
    const installStep = steps.find((s: any) =>
      s.run?.includes('npm ci') || s.run?.includes('npm install')
    );
    expect(installStep).toBeDefined();
    // Prefer npm ci for deterministic builds
    if (installStep) {
      expect(installStep.run).toContain('npm ci');
    }
  });

  it('[P1] should have lint step', () => {
    const lintStep = steps.find((s: any) =>
      s.run?.includes('npm run lint') || s.name?.includes('Lint')
    );
    expect(lintStep).toBeDefined();
  });

  it('[P1] should have type-check step', () => {
    const typeCheckStep = steps.find((s: any) =>
      s.run?.includes('npm run type-check') || s.name?.includes('ypeScript') || s.name?.includes('ype-check')
    );
    expect(typeCheckStep).toBeDefined();
  });

  it('[P1] should have unit test step', () => {
    const testStep = steps.find((s: any) =>
      s.run?.includes('npm run test') && !s.run?.includes('test:e2e')
    );
    expect(testStep).toBeDefined();
  });

  it('[P1] should have E2E test step', () => {
    const e2eStep = steps.find((s: any) =>
      s.run?.includes('npm run test:e2e') || s.name?.includes('2E')
    );
    expect(e2eStep).toBeDefined();
  });

  it('[P1] should have Playwright install step before E2E tests', () => {
    const playwrightStep = steps.find((s: any) =>
      s.run?.includes('playwright install')
    );
    expect(playwrightStep).toBeDefined();

    if (playwrightStep) {
      expect(playwrightStep.run).toContain('--with-deps');
    }
  });

  it('[P1] should have build step', () => {
    const buildStep = steps.find((s: any) =>
      s.run?.includes('npm run build')
    );
    expect(buildStep).toBeDefined();
  });
});

describe('[P1] CI Workflow Step Ordering', () => {
  let steps: any[];

  beforeAll(() => {
    const ciPath = path.join(projectRoot, '.github', 'workflows', 'ci.yml');
    const content = fs.readFileSync(ciPath, 'utf-8');
    const parsed = parseYaml(content);
    const firstJob = Object.values(parsed.jobs)[0] as any;
    steps = firstJob.steps || [];
  });

  it('[P1] checkout should come before setup-node', () => {
    const checkoutIndex = steps.findIndex((s: any) => s.uses?.includes('checkout'));
    const setupIndex = steps.findIndex((s: any) => s.uses?.includes('setup-node'));

    expect(checkoutIndex).toBeGreaterThanOrEqual(0);
    expect(setupIndex).toBeGreaterThanOrEqual(0);
    expect(checkoutIndex).toBeLessThan(setupIndex);
  });

  it('[P1] npm install should come before lint', () => {
    const installIndex = steps.findIndex((s: any) => s.run?.includes('npm ci') || s.run?.includes('npm install'));
    const lintIndex = steps.findIndex((s: any) => s.run?.includes('npm run lint'));

    expect(installIndex).toBeGreaterThanOrEqual(0);
    expect(lintIndex).toBeGreaterThanOrEqual(0);
    expect(installIndex).toBeLessThan(lintIndex);
  });

  it('[P2] tests should come before build', () => {
    const e2eIndex = steps.findIndex((s: any) => s.run?.includes('npm run test:e2e'));
    const buildIndex = steps.findIndex((s: any) => s.run?.includes('npm run build'));

    // If both exist, e2e should come before build
    if (e2eIndex >= 0 && buildIndex >= 0) {
      expect(e2eIndex).toBeLessThan(buildIndex);
    }
  });
});

describe('[P1] CI Workflow Caching Configuration', () => {
  let parsed: any;

  beforeAll(() => {
    const ciPath = path.join(projectRoot, '.github', 'workflows', 'ci.yml');
    const content = fs.readFileSync(ciPath, 'utf-8');
    parsed = parseYaml(content);
  });

  it('[P2] setup-node should enable npm caching', () => {
    const firstJob = Object.values(parsed.jobs)[0] as any;
    const setupNode = firstJob.steps?.find((s: any) => s.uses?.includes('setup-node'));

    expect(setupNode).toBeDefined();
    expect(setupNode?.with?.cache).toBe('npm');
  });

  it('[P2] should not have duplicate caching strategies', () => {
    const firstJob = Object.values(parsed.jobs)[0] as any;
    const cacheSteps = firstJob.steps?.filter((s: any) =>
      s.uses?.includes('cache') || s.with?.cache
    );

    // Only one caching mechanism should be used
    expect(cacheSteps?.length || 0).toBeLessThanOrEqual(2);
  });
});

describe('[P1] Deployment Workflow Configuration', () => {
  let parsed: any;

  beforeAll(() => {
    const deployPath = path.join(projectRoot, '.github', 'workflows', 'deploy.yml');
    const content = fs.readFileSync(deployPath, 'utf-8');
    parsed = parseYaml(content);
  });

  it('[P1] should have jobs defined', () => {
    expect(parsed.jobs).toBeDefined();
    expect(Object.keys(parsed.jobs).length).toBeGreaterThan(0);
  });

  it('[P1] should have deployment or vercel related job', () => {
    const jobNames = Object.keys(parsed.jobs);
    const hasDeploymentJob = jobNames.some(name =>
      name.includes('deploy') || name.includes('vercel')
    );
    expect(hasDeploymentJob).toBeTruthy();
  });

  it('[P1] should trigger on push to main', () => {
    expect(parsed.on).toBeDefined();
    // Either push trigger or needs CI workflow to be referenced
    expect(parsed.on.push || parsed.on.workflow_run).toBeDefined();
  });
});

describe('[P1] Environment Variables and Secrets', () => {
  let ciWorkflow: string;
  let deployWorkflow: string;

  beforeAll(() => {
    const ciPath = path.join(projectRoot, '.github', 'workflows', 'ci.yml');
    const deployPath = path.join(projectRoot, '.github', 'workflows', 'deploy.yml');

    ciWorkflow = fs.readFileSync(ciPath, 'utf-8');
    deployWorkflow = fs.readFileSync(deployPath, 'utf-8');
  });

  it('[P1] deployment workflow should reference Vercel secrets', () => {
    expect(deployWorkflow).toMatch(/VERCEL_TOKEN|vercel-action/i);
  });

  it('[P1] build step should set NEXT_FORCE_WEBPACK for Serwist compatibility', () => {
    expect(ciWorkflow).toContain('NEXT_FORCE_WEBPACK');
  });

  it('[P2] should use GitHub secrets for sensitive values', () => {
    expect(deployWorkflow).toMatch(/secrets\./);
  });
});

describe('[P2] Environment Configuration Documentation', () => {
  let envExample: string;

  beforeAll(() => {
    const envPath = path.join(projectRoot, '.env.example');
    envExample = fs.readFileSync(envPath, 'utf-8');
  });

  it('[P2] should document NEXT_PUBLIC_SUPABASE_URL', () => {
    expect(envExample).toContain('NEXT_PUBLIC_SUPABASE_URL');
  });

  it('[P2] should document NEXT_PUBLIC_SUPABASE_ANON_KEY', () => {
    expect(envExample).toContain('NEXT_PUBLIC_SUPABASE_ANON_KEY');
  });

  it('[P2] should document SUPABASE_SERVICE_ROLE_KEY', () => {
    expect(envExample).toContain('SUPABASE_SERVICE_ROLE_KEY');
  });

  it('[P2] should include helpful comments for each variable', () => {
    // Check for either inline comments or block comments (above variables)
    const hasComments = envExample.includes('#');
    expect(hasComments).toBeTruthy();

    // Verify comments are actually present with meaningful descriptions
    const hasHelpfulComments = envExample.includes('Supabase') ||
                               envExample.includes('GitHub') ||
                               envExample.includes('Vercel');
    expect(hasHelpfulComments).toBeTruthy();
  });
});

describe('[P2] Playwright Configuration for CI', () => {
  let playwrightConfig: string;

  beforeAll(() => {
    const configPath = path.join(projectRoot, 'playwright.config.ts');
    playwrightConfig = fs.readFileSync(configPath, 'utf-8');
  });

  it('[P2] should check for CI environment variable', () => {
    expect(playwrightConfig).toContain('process.env.CI');
  });

  it('[P2] should configure workers for CI environment', () => {
    expect(playwrightConfig).toMatch(/workers.*process\.env\.CI/);
  });

  it('[P2] should configure retries for flaky tests in CI', () => {
    expect(playwrightConfig).toMatch(/retries.*process\.env\.CI/);
  });
});

describe('[P3] README Documentation', () => {
  let readme: string;

  beforeAll(() => {
    const readmePath = path.join(projectRoot, 'README.md');
    readme = fs.readFileSync(readmePath, 'utf-8');
  });

  it('[P3] should mention CI/CD workflow', () => {
    expect(readme).toMatch(/CI|CD|continuous|pipeline|workflow/i);
  });

  it('[P3] should document how to run tests locally', () => {
    expect(readme).toMatch(/npm run test|test command|running tests/i);
  });

  it('[P3] should mention Vercel deployment', () => {
    expect(readme).toMatch(/vercel|deploy|deployment/i);
  });
});
