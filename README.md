# PuzzleTrainer

![CI Status](https://github.com/USERNAME/PuzzleTrainer/workflows/CI/badge.svg)

A cognitive training web application for speed puzzlers. Train the specific cognitive skills that directly impact jigsaw puzzle solving speed with targeted exercises and progress tracking.

## Features

- 🧩 **21-Skill Cognitive Model** - Train specific skills for speed puzzling
- 📊 **Progress Tracking** - Track your improvement over time
- 🎯 **Skill Assessment** - Identify strengths and weaknesses
- 🏆 **Gamification** - XP, levels, achievements, and streaks
- 📱 **PWA Support** - Install as an app, works offline
- 🌙 **Dark Mode** - Easy on the eyes during training sessions

## Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript 5 (strict mode)
- **Styling:** Tailwind CSS 4 + shadcn/ui
- **State:** Zustand with persist middleware
- **Local DB:** Dexie.js (IndexedDB)
- **Backend:** Supabase (auth + PostgreSQL)
- **PWA:** Serwist service worker
- **Testing:** Vitest (unit) + Playwright (E2E)

## Getting Started

### Prerequisites

- Node.js 20+ (LTS)
- npm 10+ or pnpm 9+
- Git

### Installation

```bash
# Clone the repository
git clone https://github.com/USERNAME/PuzzleTrainer.git
cd PuzzleTrainer

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your Supabase credentials

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

## Development

### Available Scripts

```bash
# Development
npm run dev              # Start Next.js dev server
npm run build            # Production build
npm run start            # Run production build
npm run type-check       # TypeScript validation
npm run lint             # ESLint check

# Testing
npm run test             # Run all unit tests once
npm run test:watch       # Watch mode for development
npm run test:e2e         # Run all E2E tests
```

### Run Checks Locally (Before Pushing)

To ensure your code passes CI checks:

```bash
npm run lint        # Must pass
npm run type-check  # Must pass
npm run test        # Must pass
npm run test:e2e    # Must pass (or at least P0+P1)
npm run build       # Must succeed
```

## CI/CD Pipeline

### What Runs When

**On Push to `main` or `master`:**
1. ✅ Lint (ESLint)
2. ✅ Type Check (TypeScript)
3. ✅ Unit Tests (Vitest)
4. ✅ E2E Tests (Playwright)
5. ✅ Production Build
6. 🚀 Deploy to Vercel Production

**On Pull Requests:**
1. ✅ All CI checks above
2. 🚀 Deploy to Vercel Preview environment
3. 💬 Bot comments preview URL on PR

### Deployment

- **Production:** Automatically deploys to Vercel when pushing to `main` branch
- **Preview:** Every PR gets a unique preview URL for testing
- **Environment Variables:** Configured in Vercel project settings

## Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Auth routes
│   ├── (main)/            # Main app routes with nav
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Landing page
├── components/
│   ├── ui/                # shadcn/ui components
│   └── layout/            # Layout components
├── lib/
│   ├── db/                # Dexie database
│   ├── stores/            # Zustand stores
│   └── utils/             # Utility functions
├── hooks/                 # Custom React hooks
└── types/                 # TypeScript types

tests/
├── unit/                  # Vitest unit tests
├── e2e/                   # Playwright E2E tests
├── component/             # Component tests
└── integration/           # Integration tests
```

## Environment Variables

Required environment variables (see `.env.example`):

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key  # Server-only, production

# GitHub Secrets (for CI/CD)
VERCEL_TOKEN=your-vercel-token
VERCEL_ORG_ID=your-org-id
VERCEL_PROJECT_ID=your-project-id
```

## Troubleshooting

### Common CI Failures

**Linting Errors**
```bash
# Fix auto-fixable issues
npm run lint -- --fix

# Check remaining issues
npm run lint
```

**Type Errors**
```bash
# Run type check to see errors
npm run type-check

# Common fixes:
# - Add missing type annotations
# - Import types from correct modules
# - Ensure strict mode compatibility
```

**Test Failures**
```bash
# Run tests in watch mode to debug
npm run test:watch

# Run specific test file
npm run test -- path/to/file.test.ts

# For E2E tests:
npx playwright test --ui          # Interactive mode
npx playwright test --debug       # Debug mode
```

**Build Failures**
```bash
# Ensure webpack mode is enabled
cross-env NEXT_FORCE_WEBPACK=1 npm run build

# Clear Next.js cache if needed
rm -rf .next
npm run build
```

**Playwright Browser Installation**
```bash
# Install browsers with dependencies
npx playwright install --with-deps
```

## Contributing

1. Create a feature branch from `main`
2. Make your changes
3. Run all checks locally (lint, type-check, test, e2e, build)
4. Create a pull request
5. Wait for CI to pass and review the preview deployment
6. Merge after approval

## License

MIT

## Acknowledgments

Built with ❤️ for the speed puzzling community.
