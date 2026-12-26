import type { FitnessGoal, FitnessLevel, UnitSystem, WorkoutLog } from '@/types/database';

export const GOAL_LABELS: Record<FitnessGoal, string> = {
  fat_loss: 'Fat Loss',
  strength: 'Build Strength',
  endurance: 'Endurance',
  mobility: 'Mobility & Core',
};

export const LEVEL_LABELS: Record<FitnessLevel, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

export function formatDurationSec(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatWeight(kg: number, unit: UnitSystem): string {
  if (unit === 'imperial') {
    return `${Math.round(kg * 2.20462)} lbs`;
  }
  return `${kg} kg`;
}

export function formatDistanceKm(km: number, unit: UnitSystem): string {
  if (unit === 'imperial') {
    return `${(km * 0.621371).toFixed(1)} mi`;
  }
  return `${km.toFixed(1)} km`;
}

export function computeStreak(logs: Pick<WorkoutLog, 'completed_at'>[]): {
  currentStreak: number;
  longestStreak: number;
} {
  if (logs.length === 0) return { currentStreak: 0, longestStreak: 0 };

  const uniqueDays = Array.from(
    new Set(
      logs.map((log) => new Date(log.completed_at).toISOString().slice(0, 10))
    )
  ).sort((a, b) => (a > b ? -1 : 1));

  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);

  let currentStreak = 0;
  if (uniqueDays[0] === today || uniqueDays[0] === yesterday) {
    currentStreak = 1;
    for (let i = 1; i < uniqueDays.length; i++) {
      const prev = new Date(uniqueDays[i - 1]).getTime();
      const curr = new Date(uniqueDays[i]).getTime();
      if (Math.round((prev - curr) / 86_400_000) === 1) {
        currentStreak += 1;
      } else {
        break;
      }
    }
  }

  let longestStreak = 1;
  let running = 1;
  for (let i = 1; i < uniqueDays.length; i++) {
    const prev = new Date(uniqueDays[i - 1]).getTime();
    const curr = new Date(uniqueDays[i]).getTime();
    if (Math.round((prev - curr) / 86_400_000) === 1) {
      running += 1;
      longestStreak = Math.max(longestStreak, running);
    } else {
      running = 1;
    }
  }

  return { currentStreak, longestStreak: Math.max(longestStreak, currentStreak) };
}
