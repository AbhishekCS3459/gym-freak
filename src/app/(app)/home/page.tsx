'use client';

import Link from 'next/link';
import { ArrowRight, Flame, Play, Sparkles, Timer, Trophy } from 'lucide-react';
import { ActivityRings } from '@/components/activity/ActivityRings';
import { PillButton } from '@/components/ui/PillButton';
import {
  CardSkeletonGrid,
  EmptyState,
  ErrorState,
} from '@/components/ui/StateViews';
import { WorkoutCard } from '@/components/workouts/WorkoutCard';
import { useBookmarks, useProfile, useWorkoutLogs, useWorkouts } from '@/lib/queries/flexQueries';
import { GOAL_LABELS } from '@/lib/utils/flex';

export default function HomePage() {
  const profileQuery = useProfile();
  const workoutsQuery = useWorkouts();
  const logsQuery = useWorkoutLogs();
  const bookmarksQuery = useBookmarks();

  const profile = profileQuery.data;
  const firstName = (profile?.full_name || 'Emma').split(' ')[0];
  const workouts = workoutsQuery.data ?? [];
  const bookmarkedIds = new Set(bookmarksQuery.data ?? []);
  const logs = logsQuery.data ?? [];

  // Weekly metrics (last 7 days)
  const sevenDaysAgo = Date.now() - 7 * 86_400_000;
  const weeklyLogs = logs.filter(
    (log) => new Date(log.completed_at).getTime() >= sevenDaysAgo
  );
  const weeklyMinutes = Math.round(
    weeklyLogs.reduce((acc, log) => acc + log.duration_sec, 0) / 60
  );
  const weeklyCalories = weeklyLogs.reduce(
    (acc, log) => acc + log.calories_burned,
    0
  );
  const weeklyActiveDays = new Set(
    weeklyLogs.map((l) => new Date(l.completed_at).toISOString().slice(0, 10))
  ).size;
  const weeklyGoal = profile?.weekly_goal_minutes ?? 150;

  // Choose today's workout matching goal & trainer preference
  const personalisedWorkouts = [...workouts].sort((a, b) => {
    const score = (w: typeof a) => {
      let s = 0;
      if (profile && w.goal_tag === profile.fitness_goal) s += 3;
      if (profile && w.level === profile.fitness_level) s += 2;
      if (
        profile &&
        profile.trainer_preference !== 'any' &&
        w.trainer?.gender === profile.trainer_preference
      ) {
        s += 2;
      }
      if (w.is_featured) s += 1;
      return s;
    };
    return score(b) - score(a);
  });

  const todaysWorkout = personalisedWorkouts[0];
  const recommended = personalisedWorkouts.slice(1, 7);

  return (
    <div className="animate-flex-enter space-y-8">
      {/* Greeting */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-base font-medium text-[#A9A8B0]">Hi {firstName},</p>
          <h1 className="font-heading mt-0.5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Let&apos;s start training
          </h1>
        </div>
        {profile && (
          <Link
            href="/personalise"
            className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-full border border-white/10 bg-[#2C2B2F] px-4 py-2 text-xs font-semibold text-[#D3A6F7] transition hover:border-[#356BF0]"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Goal: {GOAL_LABELS[profile.fitness_goal]}
          </Link>
        )}
      </section>

      {/* Today's Workout + Weekly Progress & Streak Grid */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Today's Workout Hero */}
        <div className="lg:col-span-7">
          {workoutsQuery.isLoading ? (
            <div className="h-64 animate-pulse rounded-[24px] bg-[#2C2B2F]" />
          ) : workoutsQuery.isError ? (
            <ErrorState
              message={workoutsQuery.error.message}
              onRetry={() => workoutsQuery.refetch()}
            />
          ) : todaysWorkout ? (
            <div className="relative flex min-h-[250px] flex-col justify-between overflow-hidden rounded-[24px] border border-white/10 bg-[#2C2B2F] p-6">
              <img
                src={todaysWorkout.image_url}
                alt={todaysWorkout.title}
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#1C1B1D]/95 via-[#1C1B1D]/70 to-[#E6197F]/20" />

              <div className="relative z-10 flex items-center justify-between">
                <span className="rounded-full bg-[#356BF0] px-3 py-1 text-xs font-bold text-white">
                  Today&apos;s Workout
                </span>
                <span className="rounded-full bg-black/45 px-3 py-1 text-xs font-semibold text-[#D3A6F7] backdrop-blur-md">
                  {todaysWorkout.duration_min} min • {todaysWorkout.calories} Kcal
                </span>
              </div>

              <div className="relative z-10 mt-10 max-w-md">
                <h2 className="font-heading text-2xl font-extrabold text-white sm:text-3xl">
                  {todaysWorkout.title}
                </h2>
                <p className="mt-1.5 line-clamp-2 text-sm text-[#A9A8B0]">
                  {todaysWorkout.description}
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link href={`/workouts/${todaysWorkout.id}/play`}>
                    <PillButton size="md">
                      <Play className="h-4 w-4" aria-hidden="true" />
                      Start Now
                    </PillButton>
                  </Link>
                  <Link href={`/workouts/${todaysWorkout.id}`}>
                    <PillButton variant="secondary" size="md">
                      Details
                    </PillButton>
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <EmptyState
              title="No workouts loaded yet"
              description="Seed the workouts table in Supabase to unlock your daily training plan."
            />
          )}
        </div>

        {/* Weekly Progress & Streak */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
          <div className="flex-card flex flex-col justify-between p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Timer className="h-4 w-4 text-[#22D3EE]" aria-hidden="true" />
                <h2 className="font-heading text-base font-bold text-white">
                  Weekly Progress
                </h2>
              </div>
              <Link
                href="/activity"
                className="inline-flex min-h-[44px] items-center gap-1 px-1 text-xs font-semibold text-[#7AA2FF] hover:underline"
              >
                History <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            <div className="mt-4">
              <ActivityRings
                minutes={weeklyMinutes}
                minutesGoal={weeklyGoal}
                calories={weeklyCalories}
                activeDays={weeklyActiveDays}
              />
            </div>
          </div>

          <div className="flex-card flex items-center justify-between p-5">
            <div>
              <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#A9A8B0] uppercase">
                <Flame className="h-4 w-4 text-[#E6197F]" aria-hidden="true" />
                Active Streak
              </p>
              <p className="font-heading mt-1.5 text-3xl font-extrabold text-white tabular-nums">
                {profile?.current_streak ?? 0}{' '}
                <span className="text-base font-semibold text-[#A9A8B0]">days</span>
              </p>
              <p className="mt-0.5 text-xs text-[#A9A8B0]">
                Best: {profile?.longest_streak ?? 0} days • {weeklyLogs.length} sessions this week
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#356BF0]/15 text-[#D3A6F7]">
              <Trophy className="h-6 w-6" aria-hidden="true" />
            </div>
          </div>
        </div>
      </section>

      {/* Recommended Workouts */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-xl font-extrabold text-white">
            Picked For You
          </h2>
          <Link
            href="/workouts"
            className="text-xs font-semibold text-[#D3A6F7] hover:text-white"
          >
            Browse all →
          </Link>
        </div>

        {workoutsQuery.isLoading ? (
          <CardSkeletonGrid count={4} />
        ) : workoutsQuery.isError ? (
          <ErrorState
            message={workoutsQuery.error.message}
            onRetry={() => workoutsQuery.refetch()}
          />
        ) : recommended.length === 0 ? (
          <EmptyState
            title="No workouts found"
            description="Complete onboarding or add workouts in Admin Studio."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {recommended.map((workout) => (
              <WorkoutCard
                key={workout.id}
                workout={workout}
                isBookmarked={bookmarkedIds.has(workout.id)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
