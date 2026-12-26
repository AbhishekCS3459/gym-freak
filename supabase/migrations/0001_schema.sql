-- Flex Fitness App: Core Schema
create extension if not exists pgcrypto;

-- Enums
do $$ begin
  create type public.user_role as enum ('member', 'admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.trainer_gender as enum ('female', 'male');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.trainer_pref as enum ('female', 'male', 'any');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.fitness_goal as enum ('fat_loss', 'strength', 'endurance', 'mobility');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.fitness_level as enum ('beginner', 'intermediate', 'advanced');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.unit_system as enum ('metric', 'imperial');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.workout_category as enum ('Crossfit', 'Functional', 'Strength', 'HIIT', 'Mobility', 'Cardio');
exception when duplicate_object then null; end $$;

-- Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text not null default 'Athlete',
  avatar_url text,
  role public.user_role not null default 'member',
  trainer_preference public.trainer_pref not null default 'any',
  fitness_goal public.fitness_goal not null default 'strength',
  fitness_level public.fitness_level not null default 'beginner',
  unit_system public.unit_system not null default 'metric',
  weekly_goal_minutes int not null default 150 check (weekly_goal_minutes between 30 and 1200),
  onboarding_completed boolean not null default false,
  current_streak int not null default 0,
  longest_streak int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Trainers
create table if not exists public.trainers (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  gender public.trainer_gender not null,
  specialty text not null,
  bio text not null,
  experience_years int not null default 5 check (experience_years >= 0),
  avatar_url text not null,
  hero_image_url text not null,
  certifications text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Workouts
create table if not exists public.workouts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  subtitle text not null default 'Exercise',
  description text not null,
  category public.workout_category not null,
  level public.fitness_level not null default 'beginner',
  goal_tag public.fitness_goal not null default 'strength',
  duration_min int not null check (duration_min between 1 and 240),
  calories int not null check (calories between 10 and 3000),
  exercise_count int not null default 0,
  image_url text not null,
  video_url text,
  trainer_id uuid references public.trainers(id) on delete set null,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Exercises inside each workout
create table if not exists public.exercises (
  id uuid primary key default gen_random_uuid(),
  workout_id uuid not null references public.workouts(id) on delete cascade,
  sort_order int not null default 1,
  name text not null,
  instructions text not null,
  muscle_group text not null default 'Full Body',
  sets int not null default 3 check (sets between 1 and 20),
  reps text not null default '12 reps',
  duration_sec int not null default 45 check (duration_sec between 5 and 3600),
  rest_sec int not null default 20 check (rest_sec between 0 and 600),
  video_url text,
  created_at timestamptz not null default now()
);

-- Expert tips
create table if not exists public.expert_tips (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  summary text not null,
  content text not null,
  category text not null default 'Training',
  read_time_min int not null default 3 check (read_time_min between 1 and 60),
  image_url text not null,
  trainer_id uuid references public.trainers(id) on delete set null,
  created_at timestamptz not null default now()
);

-- Multi-week programs
create table if not exists public.programs (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null,
  weeks_count int not null default 4 check (weeks_count between 1 and 52),
  level public.fitness_level not null default 'beginner',
  goal_tag public.fitness_goal not null default 'strength',
  image_url text not null,
  trainer_id uuid references public.trainers(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Program weekly schedule days
create table if not exists public.program_days (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references public.programs(id) on delete cascade,
  week_number int not null check (week_number >= 1),
  day_number int not null check (day_number between 1 and 7),
  day_title text not null,
  workout_id uuid references public.workouts(id) on delete set null,
  unique (program_id, week_number, day_number)
);

-- User enrolments in programs
create table if not exists public.program_enrolments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  program_id uuid not null references public.programs(id) on delete cascade,
  completed_day_ids uuid[] not null default '{}',
  status text not null default 'active' check (status in ('active', 'completed', 'paused')),
  started_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, program_id)
);

-- Saved / bookmarked workouts
create table if not exists public.workout_bookmarks (
  user_id uuid not null references auth.users(id) on delete cascade,
  workout_id uuid not null references public.workouts(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, workout_id)
);

-- Completed workout logs for activity history & charts
create table if not exists public.workout_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  workout_id uuid references public.workouts(id) on delete set null,
  workout_title text not null,
  duration_sec int not null check (duration_sec >= 0),
  calories_burned int not null check (calories_burned >= 0),
  exercises_completed int not null default 0,
  total_exercises int not null default 0,
  completed_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_workouts_category_level on public.workouts(category, level, goal_tag);
create index if not exists idx_exercises_workout_sort on public.exercises(workout_id, sort_order);
create index if not exists idx_workout_logs_user_date on public.workout_logs(user_id, completed_at desc);
create index if not exists idx_program_enrolments_user on public.program_enrolments(user_id);

-- Triggers: updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists trg_trainers_updated_at on public.trainers;
create trigger trg_trainers_updated_at before update on public.trainers
for each row execute function public.set_updated_at();

drop trigger if exists trg_workouts_updated_at on public.workouts;
create trigger trg_workouts_updated_at before update on public.workouts
for each row execute function public.set_updated_at();

drop trigger if exists trg_programs_updated_at on public.programs;
create trigger trg_programs_updated_at before update on public.programs
for each row execute function public.set_updated_at();

drop trigger if exists trg_program_enrolments_updated_at on public.program_enrolments;
create trigger trg_program_enrolments_updated_at before update on public.program_enrolments
for each row execute function public.set_updated_at();

-- Trigger: keep workouts.exercise_count synced with exercises table
create or replace function public.sync_workout_exercise_count()
returns trigger
language plpgsql
as $$
declare
  target_workout_id uuid;
begin
  target_workout_id := coalesce(new.workout_id, old.workout_id);
  update public.workouts
  set exercise_count = (
    select count(*)::int from public.exercises where workout_id = target_workout_id
  )
  where id = target_workout_id;
  return null;
end;
$$;

drop trigger if exists trg_exercises_count on public.exercises;
create trigger trg_exercises_count
after insert or update or delete on public.exercises
for each row execute function public.sync_workout_exercise_count();
