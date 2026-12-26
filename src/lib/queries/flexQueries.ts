'use client';

import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { showFlexToast } from '@/components/ui/FeedbackToast';
import {
  demoEnrolProgram,
  demoLogWorkout,
  demoToggleBookmark,
  demoToggleProgramDay,
  demoUnenrolProgram,
  getDemoExercisesForWorkout,
  getDemoProgramWithDays,
  getDemoState,
} from '@/data/demoStore';
import { createClient } from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { computeStreak } from '@/lib/utils/flex';
import type {
  ExpertTip,
  Profile,
  Program,
  ProgramEnrolment,
  Trainer,
  Workout,
  WorkoutLog,
} from '@/types/database';

export const flexKeys = {
  session: ['flex', 'session'] as const,
  profile: ['flex', 'profile'] as const,
  workouts: ['flex', 'workouts'] as const,
  workout: (id: string) => ['flex', 'workout', id] as const,
  trainers: ['flex', 'trainers'] as const,
  trainer: (id: string) => ['flex', 'trainer', id] as const,
  tips: ['flex', 'tips'] as const,
  bookmarks: ['flex', 'bookmarks'] as const,
  logs: ['flex', 'logs'] as const,
  programs: ['flex', 'programs'] as const,
  program: (id: string) => ['flex', 'program', id] as const,
  enrolments: ['flex', 'enrolments'] as const,
};

export function useProfile() {
  return useQuery<Profile | null>({
    queryKey: flexKeys.profile,
    queryFn: async () => {
      if (!isSupabaseConfigured()) {
        return getDemoState().profile;
      }
      const supabase = createClient();
      const {
        data: { user },
        error: authErr,
      } = await supabase.auth.getUser();
      if (authErr) throw authErr;
      if (!user) return null;

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();
      if (error) throw error;
      return data as Profile;
    },
  });
}

export function useWorkouts() {
  return useQuery<Workout[]>({
    queryKey: flexKeys.workouts,
    queryFn: async () => {
      if (!isSupabaseConfigured()) {
        return getDemoState().workouts;
      }
      const supabase = createClient();
      const { data, error } = await supabase
        .from('workouts')
        .select('*, trainer:trainers(*)')
        .order('is_featured', { ascending: false })
        .order('created_at', { ascending: true });
      if (error) throw error;
      return (data ?? []) as Workout[];
    },
  });
}

export function useWorkoutDetail(id: string) {
  return useQuery<Workout | null>({
    queryKey: flexKeys.workout(id),
    enabled: Boolean(id),
    queryFn: async () => {
      if (!isSupabaseConfigured()) {
        const w = getDemoState().workouts.find((item) => item.id === id);
        if (!w) return null;
        return { ...w, exercises: getDemoExercisesForWorkout(id) };
      }
      const supabase = createClient();
      const { data, error } = await supabase
        .from('workouts')
        .select('*, trainer:trainers(*), exercises(*)')
        .eq('id', id)
        .single();
      if (error) throw error;
      if (!data) return null;
      const workout = data as Workout;
      if (workout.exercises) {
        workout.exercises = [...workout.exercises].sort(
          (a, b) => a.sort_order - b.sort_order
        );
      }
      return workout;
    },
  });
}

export function useTrainers() {
  return useQuery<Trainer[]>({
    queryKey: flexKeys.trainers,
    queryFn: async () => {
      if (!isSupabaseConfigured()) {
        return getDemoState().trainers;
      }
      const supabase = createClient();
      const { data, error } = await supabase
        .from('trainers')
        .select('*')
        .order('name', { ascending: true });
      if (error) throw error;
      return (data ?? []) as Trainer[];
    },
  });
}

export function useTrainerDetail(id: string) {
  return useQuery<{ trainer: Trainer | null; workouts: Workout[] }>({
    queryKey: flexKeys.trainer(id),
    enabled: Boolean(id),
    queryFn: async () => {
      if (!isSupabaseConfigured()) {
        const state = getDemoState();
        return {
          trainer: state.trainers.find((t) => t.id === id) ?? null,
          workouts: state.workouts.filter((w) => w.trainer_id === id),
        };
      }
      const supabase = createClient();
      const [{ data: trainer, error: tErr }, { data: workouts, error: wErr }] =
        await Promise.all([
          supabase.from('trainers').select('*').eq('id', id).single(),
          supabase
            .from('workouts')
            .select('*, trainer:trainers(*)')
            .eq('trainer_id', id)
            .order('created_at', { ascending: true }),
        ]);
      if (tErr) throw tErr;
      if (wErr) throw wErr;
      return {
        trainer: (trainer as Trainer) ?? null,
        workouts: (workouts as Workout[]) ?? [],
      };
    },
  });
}

export function useExpertTips() {
  return useQuery<ExpertTip[]>({
    queryKey: flexKeys.tips,
    queryFn: async () => {
      if (!isSupabaseConfigured()) {
        return getDemoState().tips;
      }
      const supabase = createClient();
      const { data, error } = await supabase
        .from('expert_tips')
        .select('*, trainer:trainers(*)')
        .order('created_at', { ascending: true });
      if (error) throw error;
      return (data ?? []) as ExpertTip[];
    },
  });
}

export function useBookmarks() {
  return useQuery<string[]>({
    queryKey: flexKeys.bookmarks,
    queryFn: async () => {
      if (!isSupabaseConfigured()) {
        return getDemoState().bookmarks;
      }
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return [];
      const { data, error } = await supabase
        .from('workout_bookmarks')
        .select('workout_id')
        .eq('user_id', user.id);
      if (error) throw error;
      return (data ?? []).map((row: { workout_id: string }) => row.workout_id);
    },
  });
}

export function useToggleBookmark() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      workoutId,
      currentlyBookmarked,
    }: {
      workoutId: string;
      currentlyBookmarked: boolean;
    }) => {
      if (!isSupabaseConfigured()) {
        demoToggleBookmark(workoutId);
        return;
      }
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error('Sign in to save workouts');

      if (currentlyBookmarked) {
        const { error } = await supabase
          .from('workout_bookmarks')
          .delete()
          .eq('user_id', user.id)
          .eq('workout_id', workoutId);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('workout_bookmarks')
          .insert({ user_id: user.id, workout_id: workoutId });
        if (error) throw error;
      }
    },
    onMutate: async ({ workoutId, currentlyBookmarked }) => {
      await qc.cancelQueries({ queryKey: flexKeys.bookmarks });
      const previous = qc.getQueryData<string[]>(flexKeys.bookmarks) ?? [];
      const next = currentlyBookmarked
        ? previous.filter((id) => id !== workoutId)
        : [...previous, workoutId];
      qc.setQueryData(flexKeys.bookmarks, next);
      return { previous };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) qc.setQueryData(flexKeys.bookmarks, ctx.previous);
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: flexKeys.bookmarks });
    },
    onSuccess: (_d, vars) => {
      showFlexToast(
        vars.currentlyBookmarked ? 'Removed from saved' : 'Saved to workouts'
      );
    },
  });
}

export function useWorkoutLogs() {
  return useQuery<WorkoutLog[]>({
    queryKey: flexKeys.logs,
    queryFn: async () => {
      if (!isSupabaseConfigured()) {
        return getDemoState().logs;
      }
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return [];
      const { data, error } = await supabase
        .from('workout_logs')
        .select('*')
        .eq('user_id', user.id)
        .order('completed_at', { ascending: false });
      if (error) throw error;
      return (data ?? []) as WorkoutLog[];
    },
  });
}

export function useLogWorkoutSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      workout_id: string | null;
      workout_title: string;
      duration_sec: number;
      calories_burned: number;
      exercises_completed: number;
      total_exercises: number;
    }) => {
      if (!isSupabaseConfigured()) {
        demoLogWorkout(input);
        return;
      }
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error('You must be signed in to save a workout log.');

      const { error: insertErr } = await supabase.from('workout_logs').insert({
        user_id: user.id,
        ...input,
      });
      if (insertErr) throw insertErr;

      const { data: allLogs, error: logsErr } = await supabase
        .from('workout_logs')
        .select('completed_at')
        .eq('user_id', user.id)
        .order('completed_at', { ascending: false });
      if (logsErr) throw logsErr;

      const { currentStreak, longestStreak } = computeStreak(
        (allLogs ?? []) as Pick<WorkoutLog, 'completed_at'>[]
      );

      const { error: profileErr } = await supabase
        .from('profiles')
        .update({
          current_streak: currentStreak,
          longest_streak: longestStreak,
        })
        .eq('id', user.id);
      if (profileErr) throw profileErr;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: flexKeys.logs });
      qc.invalidateQueries({ queryKey: flexKeys.profile });
    },
  });
}

export function usePrograms() {
  return useQuery<Program[]>({
    queryKey: flexKeys.programs,
    queryFn: async () => {
      if (!isSupabaseConfigured()) {
        return getDemoState().programs;
      }
      const supabase = createClient();
      const { data, error } = await supabase
        .from('programs')
        .select('*, trainer:trainers(*), program_days(*)')
        .order('weeks_count', { ascending: true });
      if (error) throw error;
      return (data ?? []) as Program[];
    },
  });
}

export function useProgramDetail(id: string) {
  return useQuery<Program | null>({
    queryKey: flexKeys.program(id),
    enabled: Boolean(id),
    queryFn: async () => {
      if (!isSupabaseConfigured()) {
        return getDemoProgramWithDays(id);
      }
      const supabase = createClient();
      const { data, error } = await supabase
        .from('programs')
        .select('*, trainer:trainers(*), program_days(*, workout:workouts(*))')
        .eq('id', id)
        .single();
      if (error) throw error;
      if (!data) return null;
      const program = data as Program;
      if (program.program_days) {
        program.program_days = [...program.program_days].sort((a, b) =>
          a.week_number !== b.week_number
            ? a.week_number - b.week_number
            : a.day_number - b.day_number
        );
      }
      return program;
    },
  });
}

export function useProgramEnrolments() {
  return useQuery<ProgramEnrolment[]>({
    queryKey: flexKeys.enrolments,
    queryFn: async () => {
      if (!isSupabaseConfigured()) {
        return getDemoState().enrolments;
      }
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return [];
      const { data, error } = await supabase
        .from('program_enrolments')
        .select('*')
        .eq('user_id', user.id);
      if (error) throw error;
      return (data ?? []) as ProgramEnrolment[];
    },
  });
}

export function useProgramActions() {
  const qc = useQueryClient();

  const enrol = useMutation({
    mutationFn: async (programId: string) => {
      if (!isSupabaseConfigured()) {
        demoEnrolProgram(programId);
        return;
      }
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error('Sign in to enrol in a program');
      const { error } = await supabase.from('program_enrolments').upsert(
        {
          user_id: user.id,
          program_id: programId,
          status: 'active',
        },
        { onConflict: 'user_id,program_id' }
      );
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: flexKeys.enrolments });
      showFlexToast('Enrolled in program');
    },
  });

  const toggleDayComplete = useMutation({
    mutationFn: async ({
      enrolment,
      dayId,
      totalDays,
    }: {
      enrolment: ProgramEnrolment;
      dayId: string;
      totalDays: number;
    }) => {
      if (!isSupabaseConfigured()) {
        demoToggleProgramDay(enrolment.id, dayId, totalDays);
        return;
      }
      const supabase = createClient();
      const exists = enrolment.completed_day_ids.includes(dayId);
      const nextDays = exists
        ? enrolment.completed_day_ids.filter((id) => id !== dayId)
        : [...enrolment.completed_day_ids, dayId];
      const nextStatus =
        totalDays > 0 && nextDays.length >= totalDays ? 'completed' : 'active';

      const { error } = await supabase
        .from('program_enrolments')
        .update({ completed_day_ids: nextDays, status: nextStatus })
        .eq('id', enrolment.id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: flexKeys.enrolments });
      showFlexToast('Enrolled in program');
    },
  });

  const unenrol = useMutation({
    mutationFn: async (enrolmentId: string) => {
      if (!isSupabaseConfigured()) {
        demoUnenrolProgram(enrolmentId);
        return;
      }
      const supabase = createClient();
      const { error } = await supabase
        .from('program_enrolments')
        .delete()
        .eq('id', enrolmentId);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: flexKeys.enrolments });
      showFlexToast('Enrolled in program');
    },
  });

  return { enrol, toggleDayComplete, unenrol };
}
