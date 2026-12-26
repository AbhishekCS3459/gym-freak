export type UserRole = 'member' | 'admin';
export type TrainerGender = 'female' | 'male';
export type TrainerPreference = 'female' | 'male' | 'any';
export type FitnessGoal = 'fat_loss' | 'strength' | 'endurance' | 'mobility';
export type FitnessLevel = 'beginner' | 'intermediate' | 'advanced';
export type UnitSystem = 'metric' | 'imperial';
export type WorkoutCategory =
  | 'Crossfit'
  | 'Functional'
  | 'Strength'
  | 'HIIT'
  | 'Mobility'
  | 'Cardio';

export interface Profile {
  id: string;
  email: string | null;
  full_name: string;
  avatar_url: string | null;
  role: UserRole;
  trainer_preference: TrainerPreference;
  fitness_goal: FitnessGoal;
  fitness_level: FitnessLevel;
  unit_system: UnitSystem;
  weekly_goal_minutes: number;
  onboarding_completed: boolean;
  current_streak: number;
  longest_streak: number;
  created_at: string;
  updated_at: string;
}

export interface Trainer {
  id: string;
  slug: string;
  name: string;
  gender: TrainerGender;
  specialty: string;
  bio: string;
  experience_years: number;
  avatar_url: string;
  hero_image_url: string;
  certifications: string[];
  created_at: string;
  updated_at: string;
}

export interface Exercise {
  id: string;
  workout_id: string;
  sort_order: number;
  name: string;
  instructions: string;
  muscle_group: string;
  sets: number;
  reps: string;
  duration_sec: number;
  rest_sec: number;
  video_url: string | null;
  created_at: string;
}

export interface Workout {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  category: WorkoutCategory;
  level: FitnessLevel;
  goal_tag: FitnessGoal;
  duration_min: number;
  calories: number;
  exercise_count: number;
  image_url: string;
  video_url: string | null;
  trainer_id: string | null;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
  trainer?: Trainer | null;
  exercises?: Exercise[];
}

export interface ExpertTip {
  id: string;
  slug: string;
  title: string;
  summary: string;
  content: string;
  category: string;
  read_time_min: number;
  image_url: string;
  trainer_id: string | null;
  created_at: string;
  trainer?: Trainer | null;
}

export interface ProgramDay {
  id: string;
  program_id: string;
  week_number: number;
  day_number: number;
  day_title: string;
  workout_id: string | null;
  workout?: Workout | null;
}

export interface Program {
  id: string;
  slug: string;
  title: string;
  description: string;
  weeks_count: number;
  level: FitnessLevel;
  goal_tag: FitnessGoal;
  image_url: string;
  trainer_id: string | null;
  created_at: string;
  updated_at: string;
  trainer?: Trainer | null;
  program_days?: ProgramDay[];
}

export interface ProgramEnrolment {
  id: string;
  user_id: string;
  program_id: string;
  completed_day_ids: string[];
  status: 'active' | 'completed' | 'paused';
  started_at: string;
  updated_at: string;
}

export interface WorkoutBookmark {
  user_id: string;
  workout_id: string;
  created_at: string;
}

export interface WorkoutLog {
  id: string;
  user_id: string;
  workout_id: string | null;
  workout_title: string;
  duration_sec: number;
  calories_burned: number;
  exercises_completed: number;
  total_exercises: number;
  completed_at: string;
}
