import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

describe('Design Tokens in globals.css', () => {
  const globalsPath = path.join(process.cwd(), 'src', 'app', 'globals.css');
  const globalsContent = fs.readFileSync(globalsPath, 'utf-8');

  describe('Semantic Color Palette', () => {
    it('should define --color-primary: #8b5cf6 (Violet 500)', () => {
      expect(globalsContent).toMatch(/--color-primary:\s*#8b5cf6/);
    });

    it('should define --color-primary-light: #a78bfa (Violet 400)', () => {
      expect(globalsContent).toMatch(/--color-primary-light:\s*#a78bfa/);
    });

    it('should define --color-primary-muted with rgba', () => {
      expect(globalsContent).toMatch(/--color-primary-muted:\s*rgba\(139,\s*92,\s*246,\s*0\.15\)/);
    });

    it('should define --color-success: #059669 (Emerald 600)', () => {
      expect(globalsContent).toMatch(/--color-success:\s*#059669/);
    });

    it('should define --color-error: #f43f5e (Rose 500)', () => {
      expect(globalsContent).toMatch(/--color-error:\s*#f43f5e/);
    });

    it('should define --color-warning: #fbbf24 (Amber 400)', () => {
      expect(globalsContent).toMatch(/--color-warning:\s*#fbbf24/);
    });

    it('should define --color-info: #a78bfa (Violet 400)', () => {
      expect(globalsContent).toMatch(/--color-info:\s*#a78bfa/);
    });
  });

  describe('Neutral Palette for Dark Mode', () => {
    it('should define --color-bg: #0c0a1d (Deep Purple)', () => {
      expect(globalsContent).toMatch(/--color-bg:\s*#0c0a1d/);
    });

    it('should define --color-card: #1a1333 (Purple Gray)', () => {
      expect(globalsContent).toMatch(/--color-card:\s*#1a1333/);
    });

    it('should define --color-border: #2e2550 (Purple Border)', () => {
      expect(globalsContent).toMatch(/--color-border:\s*#2e2550/);
    });

    it('should define --color-muted: #4c4270 (Muted Purple)', () => {
      expect(globalsContent).toMatch(/--color-muted:\s*#4c4270/);
    });

    it('should define --color-text: #f5f3ff (Purple White)', () => {
      expect(globalsContent).toMatch(/--color-text:\s*#f5f3ff/);
    });

    it('should define --color-text-muted: #a5a0c0 (Purple Gray)', () => {
      expect(globalsContent).toMatch(/--color-text-muted:\s*#a5a0c0/);
    });
  });

  describe('Gradient Definitions', () => {
    it('should define --gradient-primary with linear-gradient', () => {
      expect(globalsContent).toMatch(/--gradient-primary:\s*linear-gradient\(135deg,\s*#8b5cf6,\s*#3b82f6\)/);
    });

    it('should define --gradient-xp-bar with linear-gradient', () => {
      expect(globalsContent).toMatch(/--gradient-xp-bar:\s*linear-gradient\(90deg,\s*#8b5cf6,\s*#3b82f6\)/);
    });

    it('should define --gradient-achievement with linear-gradient', () => {
      expect(globalsContent).toMatch(/--gradient-achievement:\s*linear-gradient\(135deg,\s*#8b5cf6,\s*#ec4899\)/);
    });
  });

  describe('Spacing Tokens', () => {
    it('should define --space-xs: 0.25rem (4px)', () => {
      expect(globalsContent).toMatch(/--space-xs:\s*0\.25rem/);
    });

    it('should define --space-sm: 0.5rem (8px)', () => {
      expect(globalsContent).toMatch(/--space-sm:\s*0\.5rem/);
    });

    it('should define --space-md: 1rem (16px)', () => {
      expect(globalsContent).toMatch(/--space-md:\s*1rem/);
    });

    it('should define --space-lg: 1.5rem (24px)', () => {
      expect(globalsContent).toMatch(/--space-lg:\s*1\.5rem/);
    });

    it('should define --space-xl: 2rem (32px)', () => {
      expect(globalsContent).toMatch(/--space-xl:\s*2rem/);
    });

    it('should define --space-2xl: 3rem (48px)', () => {
      expect(globalsContent).toMatch(/--space-2xl:\s*3rem/);
    });
  });

  describe('Border Radius Tokens', () => {
    it('should define --radius-sm: 4px', () => {
      expect(globalsContent).toMatch(/--radius-sm:\s*4px/);
    });

    it('should define --radius-md: 8px', () => {
      expect(globalsContent).toMatch(/--radius-md:\s*8px/);
    });

    it('should define --radius-lg: 12px', () => {
      expect(globalsContent).toMatch(/--radius-lg:\s*12px/);
    });

    it('should define --radius-full: 9999px', () => {
      expect(globalsContent).toMatch(/--radius-full:\s*9999px/);
    });
  });

  describe('Transition Tokens', () => {
    it('should define --transition-fast: 150ms ease', () => {
      expect(globalsContent).toMatch(/--transition-fast:\s*150ms\s+ease/);
    });

    it('should define --transition-normal: 200ms ease', () => {
      expect(globalsContent).toMatch(/--transition-normal:\s*200ms\s+ease/);
    });
  });
});
