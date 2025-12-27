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

## Supabase Setup

PuzzleTrainer uses Supabase for authentication and cloud database storage. Follow these steps to set up your Supabase backend:

### 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign up/login
2. Click "New Project"
3. Enter project details:
   - **Name:** PuzzleTrainer (or your preferred name)
   - **Database Password:** Generate a strong password (save it securely)
   - **Region:** Choose closest to your users
4. Wait for database provisioning to complete (~2 minutes)

### 2. Enable Authentication

1. Navigate to **Authentication** → **Providers** in Supabase Dashboard
2. Enable **Email** provider
3. Configure Email Auth settings:
   - ✅ Enable Email provider
   - ✅ Confirm email (recommended for production)
4. Go to **Authentication** → **URL Configuration**
5. Set **Site URL:** `http://localhost:3000` (for local development)
6. Add **Redirect URLs:**
   - `http://localhost:3000/api/auth/callback`
   - Add your production URL when deploying (e.g., `https://your-app.vercel.app`)

### 3. Create Database Schema

1. Navigate to **SQL Editor** in Supabase Dashboard
2. Create the following tables by running this SQL:

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles table (linked to auth.users)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Sessions table (training session records)
CREATE TABLE sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  module_id TEXT NOT NULL,
  skill_id TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  started_at TIMESTAMPTZ NOT NULL,
  completed_at TIMESTAMPTZ,
  status TEXT NOT NULL CHECK (status IN ('in_progress', 'completed', 'abandoned')),
  duration_ms INTEGER NOT NULL,
  score INTEGER NOT NULL CHECK (score >= 0 AND score <= 100),
  rounds JSONB NOT NULL,
  xp_earned INTEGER NOT NULL,
  synced BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Assessments table (skill assessment results)
CREATE TABLE assessments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  completed_at TIMESTAMPTZ NOT NULL,
  skill_scores JSONB NOT NULL,
  weakest_skills TEXT[] NOT NULL,
  recommendations TEXT[] NOT NULL,
  synced BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Skill Progress table (per-skill progression tracking)
CREATE TABLE skill_progress (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  skill_id TEXT NOT NULL,
  level INTEGER NOT NULL CHECK (level >= 1 AND level <= 100),
  sessions_completed INTEGER NOT NULL DEFAULT 0,
  last_trained_at TIMESTAMPTZ NOT NULL,
  recorded_at TIMESTAMPTZ DEFAULT NOW(),
  synced BOOLEAN DEFAULT FALSE,
  UNIQUE(user_id, skill_id)
);

-- Achievements table (earned achievements)
CREATE TABLE achievements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  achievement_id TEXT NOT NULL,
  earned_at TIMESTAMPTZ NOT NULL,
  synced BOOLEAN DEFAULT FALSE,
  UNIQUE(user_id, achievement_id)
);

-- Create indexes for query performance
CREATE INDEX idx_sessions_user_id ON sessions(user_id);
CREATE INDEX idx_sessions_started_at ON sessions(started_at);
CREATE INDEX idx_assessments_user_id ON assessments(user_id);
CREATE INDEX idx_skill_progress_user_id ON skill_progress(user_id);
CREATE INDEX idx_achievements_user_id ON achievements(user_id);

-- Auto-create profile on user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
```

### 4. Set Up Row Level Security (RLS)

Secure your data by enabling RLS policies so users can only access their own data:

```sql
-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE skill_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Sessions policies
CREATE POLICY "Users can view own sessions"
  ON sessions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own sessions"
  ON sessions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own sessions"
  ON sessions FOR UPDATE
  USING (auth.uid() = user_id);

-- Assessments policies
CREATE POLICY "Users can view own assessments"
  ON assessments FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own assessments"
  ON assessments FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own assessments"
  ON assessments FOR UPDATE
  USING (auth.uid() = user_id);

-- Skill Progress policies
CREATE POLICY "Users can view own skill progress"
  ON skill_progress FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own skill progress"
  ON skill_progress FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own skill progress"
  ON skill_progress FOR UPDATE
  USING (auth.uid() = user_id);

-- Achievements policies
CREATE POLICY "Users can view own achievements"
  ON achievements FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own achievements"
  ON achievements FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own achievements"
  ON achievements FOR UPDATE
  USING (auth.uid() = user_id);
```

### 5. Configure Environment Variables

1. Go to **Settings** → **API** in Supabase Dashboard
2. Copy your project credentials:
   - **Project URL** (e.g., `https://xxxxx.supabase.co`)
   - **Publishable key** (anon/public key - safe for browser)
   - **Secret key** (service role key - server-only, never expose!)

3. Update `.env.local` with your credentials:

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-publishable-key-here
SUPABASE_SERVICE_ROLE_KEY=your-secret-key-here
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

⚠️ **Security Notes:**
- `.env.local` is already in `.gitignore` - **NEVER commit this file**
- `NEXT_PUBLIC_*` variables are safe for browser (client-side)
- `SUPABASE_SERVICE_ROLE_KEY` bypasses RLS - **server-side only**

### 6. Local Development vs Production

**Local Development:**
- Use `.env.local` for local environment variables
- Site URL: `http://localhost:3000`
- Redirect URL: `http://localhost:3000/api/auth/callback`

**Production (Vercel):**
1. Go to your Vercel project → **Settings** → **Environment Variables**
2. Add the same variables from `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (mark as **Secret**)
   - `NEXT_PUBLIC_SITE_URL` (set to your production URL)
3. Update Supabase Auth settings:
   - Site URL: `https://your-app.vercel.app`
   - Add redirect URL: `https://your-app.vercel.app/api/auth/callback`
4. Redeploy your Vercel project

### 7. Troubleshooting Supabase Connection Issues

**"Missing Supabase environment variables" error:**
```bash
# Verify .env.local exists and has all required variables
cat .env.local

# Restart dev server after adding env vars
npm run dev
```

**Authentication not working:**
- Check Site URL matches your current environment (localhost vs production)
- Verify redirect URLs are added in Supabase Dashboard
- Check browser console for CORS errors
- Ensure Email provider is enabled in Supabase Auth settings

**Database queries failing:**
- Verify RLS policies are created (users can't query without RLS)
- Check that you're authenticated (RLS checks `auth.uid()`)
- Test queries in Supabase SQL Editor with RLS enabled
- Verify table names match (profiles, sessions, assessments, skill_progress, achievements)

**"Cross-origin request blocked" (CORS):**
- Add your domain to Supabase → **Settings** → **API** → **Allowed Origins**
- For local dev, `http://localhost:3000` should work by default
- For production, add your Vercel URL

**Session not persisting:**
- Check that cookies are enabled in browser
- Verify `NEXT_PUBLIC_SITE_URL` matches your current URL
- Clear browser cookies and try logging in again
- Check Network tab for auth cookie being set

**Need to reset database?**
```sql
-- ⚠️ WARNING: This deletes ALL data!
DROP TABLE IF EXISTS achievements CASCADE;
DROP TABLE IF EXISTS skill_progress CASCADE;
DROP TABLE IF EXISTS assessments CASCADE;
DROP TABLE IF EXISTS sessions CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;

-- Then re-run the database schema SQL from step 3
```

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
