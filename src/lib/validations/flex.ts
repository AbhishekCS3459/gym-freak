import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const signupSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name').max(80),
  email: z.string().trim().email('Enter a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Include at least one uppercase letter')
    .regex(/[0-9]/, 'Include at least one number'),
});

export const resetPasswordSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
});

export const personalisationSchema = z.object({
  trainer_preference: z.enum(['female', 'male', 'any']),
  fitness_goal: z.enum(['fat_loss', 'strength', 'endurance', 'mobility']),
  fitness_level: z.enum(['beginner', 'intermediate', 'advanced']),
});

export const profileUpdateSchema = z.object({
  full_name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  unit_system: z.enum(['metric', 'imperial']),
  weekly_goal_minutes: z.coerce.number().int().min(30).max(1200),
  trainer_preference: z.enum(['female', 'male', 'any']),
  fitness_goal: z.enum(['fat_loss', 'strength', 'endurance', 'mobility']),
  fitness_level: z.enum(['beginner', 'intermediate', 'advanced']),
});

export const workoutLogSchema = z.object({
  workout_id: z.string().uuid().nullable(),
  workout_title: z.string().trim().min(1).max(120),
  duration_sec: z.coerce.number().int().min(1).max(28800),
  calories_burned: z.coerce.number().int().min(0).max(5000),
  exercises_completed: z.coerce.number().int().min(0).max(100),
  total_exercises: z.coerce.number().int().min(0).max(100),
});

export const adminTrainerSchema = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().trim().min(2).max(80),
  name: z.string().trim().min(2).max(80),
  gender: z.enum(['female', 'male']),
  specialty: z.string().trim().min(2).max(120),
  bio: z.string().trim().min(10).max(1000),
  experience_years: z.coerce.number().int().min(0).max(50),
  avatar_url: z.string().trim().min(1),
  hero_image_url: z.string().trim().min(1),
  certifications: z.array(z.string().trim().min(1)).default([]),
});

export const adminExerciseSchema = z.object({
  id: z.string().uuid().optional(),
  workout_id: z.string().uuid(),
  sort_order: z.coerce.number().int().min(1).max(100),
  name: z.string().trim().min(2).max(100),
  instructions: z.string().trim().min(5).max(1000),
  muscle_group: z.string().trim().min(2).max(60),
  sets: z.coerce.number().int().min(1).max(20),
  reps: z.string().trim().min(1).max(40),
  duration_sec: z.coerce.number().int().min(5).max(3600),
  rest_sec: z.coerce.number().int().min(0).max(600),
  video_url: z.string().trim().nullable().optional(),
});

export const adminWorkoutSchema = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().trim().min(2).max(100),
  title: z.string().trim().min(2).max(100),
  subtitle: z.string().trim().min(1).max(60).default('Exercise'),
  description: z.string().trim().min(10).max(1000),
  category: z.enum(['Crossfit', 'Functional', 'Strength', 'HIIT', 'Mobility', 'Cardio']),
  level: z.enum(['beginner', 'intermediate', 'advanced']),
  goal_tag: z.enum(['fat_loss', 'strength', 'endurance', 'mobility']),
  duration_min: z.coerce.number().int().min(1).max(240),
  calories: z.coerce.number().int().min(10).max(3000),
  image_url: z.string().trim().min(1),
  video_url: z.string().trim().nullable().optional(),
  trainer_id: z.string().uuid().nullable().optional(),
  is_featured: z.boolean().default(false),
});

export const adminProgramSchema = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().trim().min(2).max(100),
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().min(10).max(1200),
  weeks_count: z.coerce.number().int().min(1).max(52),
  level: z.enum(['beginner', 'intermediate', 'advanced']),
  goal_tag: z.enum(['fat_loss', 'strength', 'endurance', 'mobility']),
  image_url: z.string().trim().min(1),
  trainer_id: z.string().uuid().nullable().optional(),
});
