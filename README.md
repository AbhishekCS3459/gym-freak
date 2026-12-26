# Flex — Your Ultimate Fitness Companion

Production-ready fitness web application and installable PWA built with Next.js (App Router), TypeScript, Tailwind CSS, Supabase (Auth, Postgres, Storage, RLS), TanStack Query, Zod, and Recharts.

## Features
- **Onboarding & Auth**: 4-slide swipeable studio onboarding, Email/Password & Google OAuth login, signup, and password reset.
- **3-Step Personalisation**: Trainer preference, fitness goal, and experience level saved directly to Postgres.
- **Workouts & Guided Player**: `For you`, `Browse`, `Expert Tips`, and `Trainers` tabs; live Supabase bookmarks; workout detail with instructions; interactive workout player with work/rest countdown rings, pause/skip controls, and session logging.
- **Activity & Programs**: Recharts analytics (minutes, calories, streaks), workout history, and multi-week training programs with enrolment and daily progress check-offs.
- **Protected Admin Studio (`/admin`)**: Role-gated CRUD portal + Zod-validated `/api/admin/catalog` routes for workouts, exercises, trainers, and programs.

## 1. Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and fill in your Supabase project credentials:
   ```bash
   cp .env.example .env.local
   ```
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (server-only, used for `/api/admin/catalog` and `/api/account/delete`)
   - `NEXT_PUBLIC_SITE_URL` (`http://localhost:3000` locally)

## 2. Database Schema & Seed Data

Run the SQL files in order inside the **Supabase SQL Editor** (or via Supabase CLI `supabase db push`):

1. `supabase/migrations/0001_schema.sql` — tables, enums, indexes, and `exercise_count` / `updated_at` triggers
2. `supabase/migrations/0002_rls_and_storage.sql` — Row-Level Security policies and `avatars` / `fitness-media` Storage buckets
3. `supabase/migrations/0003_auth_hooks.sql` — automatic `profiles` row creation on signup
4. `supabase/seed.sql` — seeds **6 trainers**, **20 workouts** with exercises, **3 multi-week programs**, and **4 expert tips**

### Optional: Enable Google OAuth
In **Supabase Dashboard → Authentication → Providers → Google**, add your OAuth Client ID & Secret and include:
`http://localhost:3000/auth/callback` (and `https://your-domain.vercel.app/auth/callback` in production) in the Redirect URLs.

### Promote an Admin User
Sign up normally in the app, then run in the Supabase SQL Editor:
```sql
update public.profiles
set role = 'admin'
where email = 'your-admin-email@example.com';
```

## 3. Scripts & Verification

```bash
npm run dev        # Start local dev server
npm run typecheck  # TypeScript check
npm test           # Run Vitest unit & component tests (auth, personalisation, workout player)
npm run build      # Production build
```

## 4. Deploy to Vercel

1. Push this repository to GitHub/GitLab/Bitbucket and import it into Vercel.
2. Add the environment variables from `.env.example` in **Vercel Project Settings → Environment Variables** (`NEXT_PUBLIC_SITE_URL` set to your Vercel URL).
3. Add your production callback URL (`https://your-app.vercel.app/auth/callback`) in **Supabase → Authentication → URL Configuration**.
4. Deploy — Vercel automatically builds and serves the Next.js App Router app and PWA manifest.
