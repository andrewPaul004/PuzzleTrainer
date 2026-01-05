# Delta-E Color Distance Research - Epic 4 Preparation

**Date:** 2026-01-04
**Purpose:** Technical preparation for Color Discrimination module (Stories 4.1-4.3)

## Executive Summary

**Recommended Library:** culori
**Recommended Algorithm:** CIEDE2000
**Bundle Impact:** ~24 KB
**Installation:** `npm install culori`

---

## Key Findings

### Delta-E Algorithm Choice

**Use CIEDE2000** (ΔE*00) because:
- Most accurate correlation with human perception
- Industry standard in 2026
- Handles saturated colors correctly
- Computational cost negligible for our use case

### Library Recommendation: culori

**Why culori over chroma.js/Color.js:**
- Native TypeScript support (matches our stack)
- Functional API (fits our architecture patterns)
- Robust CIEDE2000 implementation
- Excellent for generating controlled delta-E palettes
- Active maintenance in 2026

**Installation:**
```bash
npm install culori
npm install color-blind  # For accessibility validation
```

### Difficulty Scaling with Delta-E

```typescript
export const DIFFICULTY_DELTA_E = {
  EASY: { min: 10, max: 20 },    // Obvious differences
  MEDIUM: { min: 5, max: 10 },   // Moderate differences
  HARD: { min: 2, max: 5 },      // Subtle differences
  EXPERT: { min: 1, max: 2 }     // Barely perceptible
} as const;
```

**Rationale:**
- ΔE > 10: Anyone can distinguish
- ΔE 5-10: Clear but requires attention
- ΔE 2-5: Subtle, competitive readiness
- ΔE 1-2: Elite-level discrimination

### Color Blindness Compatibility

**Key Insights:**
- 8% of men have color vision deficiency
- LAB space helps but doesn't solve the problem
- **Lightness (L) is universal** - everyone perceives it
- Avoid red/green combinations (confusion lines)
- Use orange↔blue or vary lightness for accessibility

**Implementation Approach:**
1. Generate colors in LAB space with controlled delta-E
2. Simulate with color-blind library
3. Validate minimum ΔE ≥ 3.5 after simulation
4. If fails, increase lightness variation

---

## Implementation Code

### Color Generation with Controlled Delta-E

```typescript
import {
  differenceCiede2000,
  converter,
  lab65,
  formatHex
} from 'culori';

export function generateColorsWithDeltaE(
  count: number,
  minDeltaE: number,
  maxDeltaE: number,
  targetColor: string = '#8b5cf6'
): string[] {
  const toLab = converter('lab65');
  const targetLab = toLab(targetColor);

  if (!targetLab) throw new Error('Invalid target color');

  const colors: string[] = [targetColor];

  for (let i = 0; i < count - 1; i++) {
    let attempts = 0;
    while (attempts < 1000) {
      const variation = generateLabVariation(targetLab, minDeltaE, maxDeltaE);
      const deltaE = differenceCiede2000(targetLab, variation);

      if (deltaE >= minDeltaE && deltaE <= maxDeltaE) {
        const tooClose = colors.some(c => {
          const existingLab = toLab(c);
          return existingLab && differenceCiede2000(existingLab, variation) < minDeltaE * 0.8;
        });

        if (!tooClose) {
          colors.push(formatHex(variation));
          break;
        }
      }
      attempts++;
    }
  }

  return colors;
}

function generateLabVariation(
  baseLab: any,
  minDeltaE: number,
  maxDeltaE: number
): any {
  const { l, a, b } = baseLab;
  const angle = Math.random() * 2 * Math.PI;
  const distance = minDeltaE + Math.random() * (maxDeltaE - minDeltaE);

  return {
    mode: 'lab65',
    l: Math.max(0, Math.min(100, (l ?? 50) + (Math.random() - 0.5) * distance * 0.3)),
    a: (a ?? 0) + distance * Math.cos(angle),
    b: (b ?? 0) + distance * Math.sin(angle)
  };
}
```

### Color Blindness Validation

```typescript
import colorBlind from 'color-blind';

export function validateColorBlindAccessibility(
  colors: string[],
  mode: 'deuteranopia' | 'protanopia' | 'tritanopia'
): { valid: boolean; minDeltaE: number } {
  const toLab = converter('lab65');

  const simulatedColors = colors.map(color => {
    switch (mode) {
      case 'deuteranopia': return colorBlind.deuteranopia(color);
      case 'protanopia': return colorBlind.protanopia(color);
      case 'tritanopia': return colorBlind.tritanopia(color);
    }
  });

  let minDeltaE = Infinity;
  for (let i = 0; i < simulatedColors.length; i++) {
    for (let j = i + 1; j < simulatedColors.length; j++) {
      const lab1 = toLab(simulatedColors[i]);
      const lab2 = toLab(simulatedColors[j]);
      if (lab1 && lab2) {
        minDeltaE = Math.min(minDeltaE, differenceCiede2000(lab1, lab2));
      }
    }
  }

  return { valid: minDeltaE >= 3.5, minDeltaE };
}
```

---

## Usage Examples

```typescript
// Easy difficulty - Gradient Sorting (Story 4.1)
const easyColors = generateColorsWithDeltaE(5, 10, 20, '#8b5cf6');

// Medium difficulty - Odd Color Out (Story 4.2)
const mediumColors = generateColorsWithDeltaE(12, 5, 10, '#10b981');

// Hard difficulty - Hue Matching (Story 4.3)
const hardColors = generateColorsWithDeltaE(6, 2, 5, '#f43f5e');

// Validate for deuteranopia
const validation = validateColorBlindAccessibility(hardColors, 'deuteranopia');
if (!validation.valid) {
  console.warn('Colors may not be distinguishable for deuteranopia users');
}
```

---

## References

Full research report with 30+ sources available in task output.

**Key Sources:**
- [Delta E 101](http://zschuessler.github.io/DeltaE/learn/)
- [culori - npm](https://www.npmjs.com/package/culori)
- [Color Difference Formula and ΔE](https://skychemi.com/color-difference-formula-delta-e/)
- [Designing accessible color spectrums](https://joshdata.wordpress.com/2011/01/12/accessible-color/)

---

**Status:** ✅ COMPLETE - Ready for Epic 4 Story 4.1
**Next Step:** Create `src/lib/color-generation.ts` during Story 4.1 implementation
