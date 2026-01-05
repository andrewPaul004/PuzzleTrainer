# Mental Rotation Algorithm Research - Epic 4 Preparation

**Date:** 2026-01-04
**Purpose:** Technical preparation for Mental Rotation module (Stories 4.4-4.5)

## Executive Summary

**Recommended Approach:** SVG with CSS transforms
**Shape Assets:** FreeSVG.org public domain puzzle pieces
**Detection Method:** Pre-computed correct answers (not runtime shape matching)
**Bundle Impact:** Zero dependencies for basic implementation

---

## Key Findings

### SVG vs. Canvas for Rotation

**Use SVG** because:
- Only displaying 2-6 shapes per exercise (low object count)
- Resolution independence for mobile devices
- CSS transforms are clean and declarative
- Easier to apply hover states and click handlers
- Better accessibility

**Implementation:**
```typescript
<svg
  style={{ transform: `rotate(${angle}deg)` }}
  className="shape"
>
  <path d={shapePath} />
</svg>
```

### Shape Asset Sources

**Recommended:** FreeSVG.org (public domain)
- [FreeSVG.org - Puzzle Template](https://freesvg.org/puzzle-template)
- [FreeSVG.org - 20-piece Jigsaw](https://freesvg.org/1444007466)
- No attribution required
- Commercial use allowed
- Can modify freely

**Tools for Custom Shapes:**
- Inkscape (free, open-source) - Recommended
- Figma (free for basic use)
- Adobe Illustrator (paid)

### Same vs. Different Detection

**Pre-compute answers at generation time:**

```typescript
export function generateRotationExercise(
  difficulty: 'easy' | 'medium' | 'hard'
): RotationExercise {
  const baseShape = getRandomShape(difficulty);
  const isSame = Math.random() > 0.5; // 50/50 distribution
  const rotationAngle = getRotationAngle(difficulty);

  return {
    shapeA: { svgPath: baseShape.path, rotation: 0, isMirrored: false },
    shapeB: isSame
      ? { svgPath: baseShape.path, rotation: rotationAngle, isMirrored: false }
      : { svgPath: mirrorShape(baseShape.path), rotation: rotationAngle, isMirrored: true },
    correctAnswer: isSame ? 'same' : 'different',
    rotationAngle,
    difficulty
  };
}
```

**Why not runtime shape matching:**
- Simpler implementation
- Zero dependencies
- No complex algorithms needed
- Faster performance
- More predictable results

### Difficulty Scaling

```typescript
const DIFFICULTY_ROTATION = {
  EASY: {
    angles: [0, 30, 60, 90],      // Simple rotations
    shapes: 'low-complexity',      // 5-8 vertices
    timeLimit: 15000               // 15 seconds
  },
  MEDIUM: {
    angles: [90, 120, 150, 180],   // Moderate rotations
    shapes: 'medium-complexity',   // 8-12 vertices
    timeLimit: 10000               // 10 seconds
  },
  HARD: {
    angles: 'any-15deg-increment', // 0-360° in 15° steps
    shapes: 'high-complexity',     // 12-20 vertices
    timeLimit: 7000                // 7 seconds
  }
} as const;
```

---

## Implementation Code

### Exercise Generator

```typescript
// src/lib/exercises/mental-rotation/generator.ts
import { getRandomShape, mirrorShape } from './shapes';

export interface RotationExercise {
  id: string;
  shapeA: ShapeData;
  shapeB: ShapeData;
  correctAnswer: 'same' | 'different';
  rotationAngle: number;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface ShapeData {
  svgPath: string;
  rotation: number;
  isMirrored: boolean;
}

export function generateRotationExercise(
  difficulty: 'easy' | 'medium' | 'hard'
): RotationExercise {
  const baseShape = getRandomShape(difficulty);
  const isSame = Math.random() > 0.5;
  const rotationAngle = getRotationAngle(difficulty);

  const shapeA: ShapeData = {
    svgPath: baseShape.path,
    rotation: 0,
    isMirrored: false
  };

  const shapeB: ShapeData = isSame
    ? {
        svgPath: baseShape.path,
        rotation: rotationAngle,
        isMirrored: false
      }
    : {
        svgPath: mirrorShape(baseShape.path),
        rotation: rotationAngle,
        isMirrored: true
      };

  return {
    id: `rotation-${Date.now()}`,
    shapeA,
    shapeB,
    correctAnswer: isSame ? 'same' : 'different',
    rotationAngle,
    difficulty
  };
}

function getRotationAngle(difficulty: string): number {
  switch (difficulty) {
    case 'easy':
      return [0, 30, 60, 90][Math.floor(Math.random() * 4)];
    case 'medium':
      return [90, 120, 150, 180][Math.floor(Math.random() * 4)];
    case 'hard':
      return Math.floor(Math.random() * 24) * 15; // 0-360 in 15° steps
    default:
      return 0;
  }
}
```

### Shape Mirroring

```typescript
// src/lib/exercises/mental-rotation/shapes.ts
export function mirrorShape(svgPath: string): string {
  // Simple X-axis mirror using SVG transform
  // This is a placeholder - actual implementation depends on path format
  return svgPath; // Apply scaleX(-1) via CSS transform instead
}

export function getRandomShape(difficulty: string): { path: string; complexity: string } {
  // Load from shape library based on difficulty
  const shapes = {
    easy: EASY_SHAPES,
    medium: MEDIUM_SHAPES,
    hard: HARD_SHAPES
  };

  const shapeList = shapes[difficulty as keyof typeof shapes];
  return shapeList[Math.floor(Math.random() * shapeList.length)];
}
```

### React Component

```typescript
// src/components/exercises/MentalRotationExercise.tsx
'use client';

import { useState, useEffect } from 'react';
import { generateRotationExercise } from '@/lib/exercises/mental-rotation/generator';

export function MentalRotationExercise({ difficulty, onAnswer }: Props) {
  const [exercise, setExercise] = useState<RotationExercise | null>(null);
  const [answered, setAnswered] = useState(false);

  useEffect(() => {
    setExercise(generateRotationExercise(difficulty));
    setAnswered(false);
  }, [difficulty]);

  const handleAnswer = (answer: 'same' | 'different') => {
    if (!exercise || answered) return;
    const correct = answer === exercise.correctAnswer;
    setAnswered(true);
    setTimeout(() => onAnswer(correct), 300);
  };

  return (
    <div className="flex flex-col items-center gap-8 p-6">
      <h2 className="text-2xl font-bold">Are these shapes the same?</h2>

      <div className="flex gap-12 items-center">
        {/* Shape A */}
        <svg
          width="200"
          height="200"
          viewBox="0 0 100 100"
          data-testid="shape-a"
          style={{ transform: `rotate(${exercise.shapeA.rotation}deg)` }}
        >
          <path d={exercise.shapeA.svgPath} fill="currentColor" />
        </svg>

        {/* Shape B */}
        <svg
          width="200"
          height="200"
          viewBox="0 0 100 100"
          data-testid="shape-b"
          style={{
            transform: `rotate(${exercise.shapeB.rotation}deg)
                        ${exercise.shapeB.isMirrored ? 'scaleX(-1)' : ''}`
          }}
        >
          <path d={exercise.shapeB.svgPath} fill="currentColor" />
        </svg>
      </div>

      <div className="flex gap-4">
        <button
          onClick={() => handleAnswer('same')}
          disabled={answered}
          data-testid="answer-same-button"
        >
          Same
        </button>
        <button
          onClick={() => handleAnswer('different')}
          disabled={answered}
          data-testid="answer-different-button"
        >
          Different
        </button>
      </div>
    </div>
  );
}
```

---

## Performance Considerations

### SVG Optimization

```css
/* Add to component styles */
.shape {
  will-change: transform;  /* Hint browser to optimize */
  transform-origin: center center;
}
```

### Shape Preloading

```typescript
// Preload shapes at app start
const SHAPE_CACHE = new Map<string, string>();

export function preloadShapes() {
  ['easy-1', 'easy-2', 'medium-1', ...].forEach(shapeName => {
    SHAPE_CACHE.set(shapeName, loadShapeSVG(shapeName));
  });
}
```

---

## Shape Asset Plan

### Phase 1: Download Public Domain Shapes
1. Visit [FreeSVG.org puzzle templates](https://freesvg.org/puzzle-template)
2. Download 10-15 puzzle piece SVGs
3. Organize into folders: `public/shapes/easy/`, `public/shapes/medium/`, `public/shapes/hard/`

### Phase 2: Complexity Categorization
- **Easy:** 5-8 vertices, simple outline, obvious tabs/blanks
- **Medium:** 8-12 vertices, moderate complexity
- **Hard:** 12-20 vertices, intricate puzzle piece shapes

### Phase 3: Testing
- Test rendering at multiple screen sizes
- Verify rotation transforms work correctly
- Validate mirroring produces clear visual difference

---

## References

Full research report with 30+ sources available in task output.

**Key Sources:**
- [Mental rotation task - PsyToolkit](https://www.psytoolkit.org/experiment-library/mentalrotation.html)
- [FreeSVG.org - Puzzle Template](https://freesvg.org/puzzle-template)
- [SVG vs Canvas - CSS-Tricks](https://css-tricks.com/when-to-use-svg-vs-when-to-use-canvas/)
- [Shape Matching in Javascript - chanind.github.io](https://chanind.github.io/2019/03/15/shape-matching-in-javascript.html)

---

**Status:** ✅ COMPLETE - Ready for Epic 4 Story 4.4
**Next Steps:**
1. Download puzzle piece SVGs from FreeSVG.org
2. Create `src/lib/exercises/mental-rotation/` directory structure
3. Implement generator during Story 4.4
