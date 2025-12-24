import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

describe('shadcn/ui Theme Customization', () => {
  const componentsJsonPath = path.join(process.cwd(), 'components.json');
  const componentsJson = JSON.parse(fs.readFileSync(componentsJsonPath, 'utf-8'));

  it('should use violet as baseColor (matching Energetic Purple theme)', () => {
    expect(componentsJson.tailwind.baseColor).toBe('violet');
  });

  it('should have cssVariables enabled', () => {
    expect(componentsJson.tailwind.cssVariables).toBe(true);
  });

  const tailwindConfigPath = path.join(process.cwd(), 'tailwind.config.ts');
  const tailwindConfig = fs.readFileSync(tailwindConfigPath, 'utf-8');

  it('should define primary color as #8b5cf6 in Tailwind config', () => {
    expect(tailwindConfig).toContain('#8b5cf6');
  });
});
