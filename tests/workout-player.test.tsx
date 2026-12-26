import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WorkoutPlayerEngine } from '@/components/workouts/WorkoutPlayerEngine';
import type { Exercise, Workout } from '@/types/database';

const mockWorkout: Workout = {
  id: 'w-1',
  slug: 'crossfit',
  title: 'Crossfit',
  subtitle: 'Exercise',
  description: 'High intensity battle ropes',
  category: 'Crossfit',
  level: 'intermediate',
  goal_tag: 'fat_loss',
  duration_min: 10,
  calories: 200,
  exercise_count: 1,
  image_url: '/images/flex/workout-crossfit.jpg',
  video_url: null,
  trainer_id: null,
  is_featured: true,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

const mockExercises: Exercise[] = [
  {
    id: 'ex-1',
    workout_id: 'w-1',
    sort_order: 1,
    name: 'Battle Rope Waves',
    instructions: 'Brace core and alternate arms fast.',
    muscle_group: 'Shoulders & Core',
    sets: 2,
    reps: '10 sec',
    duration_sec: 10,
    rest_sec: 5,
    video_url: null,
    created_at: new Date().toISOString(),
  },
];

describe('WorkoutPlayerEngine', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('counts down, supports pause/resume, transitions through rest, and saves summary', async () => {
    const onSaveSession = vi.fn().mockResolvedValue(undefined);
    const onDoneRedirect = vi.fn();

    render(
      <WorkoutPlayerEngine
        workout={mockWorkout}
        exercises={mockExercises}
        onSaveSession={onSaveSession}
        onDoneRedirect={onDoneRedirect}
      />
    );

    expect(screen.getByText('Battle Rope Waves')).toBeInTheDocument();
    expect(screen.getByTestId('player-countdown')).toHaveTextContent('00:10');

    // Advance 2 seconds
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByTestId('player-countdown')).toHaveTextContent('00:08');

    // Pause and verify timer holds
    fireEvent.click(screen.getByRole('button', { name: /pause workout/i }));
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.getByTestId('player-countdown')).toHaveTextContent('00:08');

    // Resume and complete Set 1 -> enters Rest
    fireEvent.click(screen.getByRole('button', { name: /resume workout/i }));
    fireEvent.click(screen.getByRole('button', { name: /complete set/i }));
    expect(screen.getByText('Rest & Breathe')).toBeInTheDocument();
    expect(screen.getByTestId('player-countdown')).toHaveTextContent('00:05');

    // Skip rest -> Set 2 of 2
    fireEvent.click(screen.getByRole('button', { name: /skip rest/i }));
    expect(screen.getByText('Set 2 of 2')).toBeInTheDocument();

    // Complete Set 2 -> Summary screen & persists session
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /complete set/i }));
    });

    expect(screen.getByText('Session Complete')).toBeInTheDocument();
    expect(onSaveSession).toHaveBeenCalledWith(
      expect.objectContaining({
        workout_id: 'w-1',
        workout_title: 'Crossfit',
        exercises_completed: 1,
        total_exercises: 1,
      })
    );
  });
});
