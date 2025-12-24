import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

describe('Font Configuration', () => {
  const layoutPath = path.join(process.cwd(), 'src', 'app', 'layout.tsx');
  const layoutContent = fs.readFileSync(layoutPath, 'utf-8');

  it('should import Inter from next/font/google', () => {
    expect(layoutContent).toContain('import { Inter');
    expect(layoutContent).toContain('from "next/font/google"');
  });

  it('should import JetBrains_Mono from next/font/google', () => {
    expect(layoutContent).toContain('JetBrains_Mono');
    expect(layoutContent).toContain('from "next/font/google"');
  });

  it('should configure Inter with Latin subset', () => {
    expect(layoutContent).toContain('subsets: ["latin"]');
  });

  it('should configure Inter with --font-inter CSS variable', () => {
    expect(layoutContent).toContain('variable: "--font-inter"');
  });

  it('should configure JetBrains Mono with Latin subset', () => {
    // JetBrains Mono configuration should also have latin subset
    const jetbrainsMonoConfig = layoutContent.match(/jetbrainsMono\s*=\s*JetBrains_Mono\({[^}]+}\)/);
    expect(jetbrainsMonoConfig).toBeTruthy();
    expect(jetbrainsMonoConfig![0]).toContain('subsets: ["latin"]');
  });

  it('should configure JetBrains Mono with --font-jetbrains-mono CSS variable', () => {
    expect(layoutContent).toContain('variable: "--font-jetbrains-mono"');
  });

  it('should apply font CSS variables to html element via className', () => {
    expect(layoutContent).toContain('${inter.variable}');
    expect(layoutContent).toContain('${jetbrainsMono.variable}');
  });
});
