import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

describe('Dark Mode Configuration', () => {
  const tailwindConfigPath = path.join(process.cwd(), 'tailwind.config.ts');
  const tailwindConfig = fs.readFileSync(tailwindConfigPath, 'utf-8');

  it('should have darkMode set to "class" in tailwind.config.ts', () => {
    expect(tailwindConfig).toMatch(/darkMode:\s*["']class["']/);
  });

  it('should export a valid Tailwind config', () => {
    expect(tailwindConfig).toContain('export default');
    expect(tailwindConfig).toContain('satisfies Config');
  });
});

describe('Theme Script for System Preference Detection', () => {
  const layoutPath = path.join(process.cwd(), 'src', 'app', 'layout.tsx');
  const layoutContent = fs.readFileSync(layoutPath, 'utf-8');

  // The theme script should be added to layout.tsx to detect system preferences
  // and apply the dark class to html element
  it('should contain html element', () => {
    expect(layoutContent).toContain('<html');
  });
});
