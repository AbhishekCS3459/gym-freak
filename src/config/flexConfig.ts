import type { FitnessGoal, FitnessLevel, TrainerPreference } from '@/types/database';

export const FLEX_CONFIG = {
  appName: 'Flex',
  tagline: 'Your Ultimate Fitness Companion',
  description:
    "we're here to support and guide you every step of the way toward a healthier, happier you.",
} as const;

export interface OnboardingSlide {
  id: string;
  title: string;
  description: string;
  image: string;
  accent: string;
}

export const ONBOARDING_SLIDES: OnboardingSlide[] = [
  {
    id: 'companion',
    title: 'Your Ultimate Fitness Companion',
    description:
      "we're here to support and guide you every step of the way toward a healthier, happier you.",
    image: '/images/flex/onboarding-hero.jpg',
    accent: 'from-[#D3A6F7]/90 via-[#E6197F]/35 to-[#356BF0]/45',
  },
  {
    id: 'workouts',
    title: 'Studio Workouts Built For You',
    description:
      'Crossfit, functional strength, HIIT, and mobility guided step-by-step with real timers and rest pacing.',
    image: '/images/flex/workout-crossfit.jpg',
    accent: 'from-[#356BF0]/55 via-[#D3A6F7]/45 to-[#E6197F]/40',
  },
  {
    id: 'trainers',
    title: 'Train With Elite Coaches',
    description:
      'Pick your trainer style, follow multi-week programs, and lock in form cues on every single rep.',
    image: '/images/flex/personalise-hero.jpg',
    accent: 'from-[#E6197F]/45 via-[#D3A6F7]/50 to-[#22D3EE]/40',
  },
  {
    id: 'activity',
    title: 'Track Streaks & Real Progress',
    description:
      'Every finished session updates your minutes, calories burned, and daily training streak automatically.',
    image: '/images/flex/workout-hiit.jpg',
    accent: 'from-[#22D3EE]/40 via-[#356BF0]/45 to-[#E6197F]/45',
  },
];

export const TRAINER_PREF_OPTIONS: {
  value: TrainerPreference;
  label: string;
  subtitle: string;
}[] = [
  { value: 'female', label: 'Female', subtitle: 'Female-led coaching & pacing' },
  { value: 'male', label: 'Male', subtitle: 'Male-led coaching & pacing' },
  { value: 'any', label: 'Both', subtitle: 'Best match across all coaches' },
];

export const FITNESS_GOAL_OPTIONS: {
  value: FitnessGoal;
  label: string;
  description: string;
}[] = [
  {
    value: 'fat_loss',
    label: 'Burn Fat & Tone',
    description: 'High-output metabolic conditioning and HIIT circuits',
  },
  {
    value: 'strength',
    label: 'Build Strength',
    description: 'Progressive resistance, barbell & dumbbell power',
  },
  {
    value: 'endurance',
    label: 'Boost Endurance',
    description: 'Sustained aerobic intervals and stamina blocks',
  },
  {
    value: 'mobility',
    label: 'Mobility & Core',
    description: 'Joint resilience, posture, and deep core control',
  },
];

export const FITNESS_LEVEL_OPTIONS: {
  value: FitnessLevel;
  label: string;
  description: string;
}[] = [
  {
    value: 'beginner',
    label: 'Beginner',
    description: '0–2 workouts per week • Focus on clean technique',
  },
  {
    value: 'intermediate',
    label: 'Intermediate',
    description: '3–4 workouts per week • Ready for higher intensity',
  },
  {
    value: 'advanced',
    label: 'Advanced',
    description: '5+ workouts per week • Peak athletic conditioning',
  },
];
