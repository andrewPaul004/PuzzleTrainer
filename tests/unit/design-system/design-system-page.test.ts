import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

describe('Design System Test Page', () => {
  const pagePath = path.join(process.cwd(), 'src', 'app', 'dev', 'design-system', 'page.tsx');

  it('should exist at /dev/design-system route', () => {
    expect(fs.existsSync(pagePath)).toBe(true);
  });

  const pageContent = fs.readFileSync(pagePath, 'utf-8');

  it('should be a client component', () => {
    expect(pageContent).toContain('"use client"');
  });

  it('should display color swatches', () => {
    expect(pageContent).toContain('ColorSwatch');
  });

  it('should display gradient examples', () => {
    expect(pageContent).toContain('GradientSwatch');
  });

  it('should display typography samples', () => {
    expect(pageContent).toContain('Typography');
  });

  it('should display spacing examples', () => {
    expect(pageContent).toContain('SpacingExample');
  });

  it('should display border radius examples', () => {
    expect(pageContent).toContain('RadiusExample');
  });

  it('should display transition examples', () => {
    expect(pageContent).toContain('TransitionExample');
  });

  it('should import and use shadcn/ui Button component', () => {
    expect(pageContent).toContain('import { Button }');
    expect(pageContent).toContain('<Button');
  });

  it('should import and use shadcn/ui Card component', () => {
    expect(pageContent).toContain('import { Card');
    expect(pageContent).toContain('<Card');
  });

  it('should import and use shadcn/ui Progress component', () => {
    expect(pageContent).toContain('import { Progress }');
    expect(pageContent).toContain('<Progress');
  });

  it('should import and use shadcn/ui Input component', () => {
    expect(pageContent).toContain('import { Input }');
    expect(pageContent).toContain('<Input');
  });
});
