'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  Bookmark,
  ClipboardList,
  Clock,
  Flame,
  Play,
  Video,
} from 'lucide-react';
import { useState } from 'react';
import { PillButton } from '@/components/ui/PillButton';
import {
  CardSkeletonGrid,
  EmptyState,
  ErrorState,
} from '@/components/ui/StateViews';
import {
  useBookmarks,
  useToggleBookmark,
  useWorkoutDetail,
} from '@/lib/queries/flexQueries';
import { GOAL_LABELS, LEVEL_LABELS } from '@/lib/utils/flex';

export default function WorkoutDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id ?? '';
  const [previewOpen, setPreviewOpen] = useState(false);

  const workoutQuery = useWorkoutDetail(id);
  const bookmarksQuery = useBookmarks();
  const toggleBookmark = useToggleBookmark();

  if (workoutQuery.isLoading) {
    return <CardSkeletonGrid count={3} />;
  }

  if (workoutQuery.isError) {
    return (
      <ErrorState
        message={workoutQuery.error.message}
        onRetry={() => workoutQuery.refetch()}
      />
    );
  }

  const workout = workoutQuery.data;
  if (!workout) {
    return (
      <EmptyState
        title="Workout not found"
        description="This session may have been removed."
      />
    );
  }

  const exercises = workout.exercises ?? [];
  const isBookmarked = (bookmarksQuery.data ?? []).includes(workout.id);

  return (
    <div className="animate-flex-enter space-y-7">
      <Link
        href="/workouts"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A9A8B0] hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Workouts
      </Link>

      {/* Hero + Video Placeholder */}
      <section className="relative overflow-hidden rounded-[26px] border border-white/10 bg-[#2C2B2F]">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="relative min-h-[240px] lg:col-span-5">
            <img
              src={workout.image_url}
              alt={workout.title}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1C1B1D]/90 via-transparent to-black/30 lg:bg-gradient-to-r lg:from-transparent lg:to-[#2C2B2F]" />
            <button
              type="button"
              onClick={() => setPreviewOpen((v) => !v)}
              aria-label="Toggle workout video preview"
              className="absolute inset-0 m-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#356BF0]/90 text-white shadow-[0_0_30px_rgba(53,107,240,0.7)] backdrop-blur-md transition hover:scale-105"
            >
              <Video className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>

          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-[#356BF0]/20 px-3 py-1 text-xs font-bold text-[#D3A6F7]">
                  {workout.category} • {LEVEL_LABELS[workout.level]}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    toggleBookmark.mutate({
                      workoutId: workout.id,
                      currentlyBookmarked: isBookmarked,
                    })
                  }
                  aria-label={isBookmarked ? 'Remove bookmark' : 'Save workout'}
                  aria-pressed={isBookmarked}
                  className={`flex h-11 w-11 items-center justify-center rounded-full border transition active:scale-95 ${
                    isBookmarked
                      ? 'border-[#356BF0] bg-[#356BF0] text-white'
                      : 'border-white/10 bg-[#1C1B1D] text-white hover:border-[#356BF0]'
                  }`}
                >
                  <Bookmark
                    className="h-4 w-4"
                    fill={isBookmarked ? 'currentColor' : 'none'}
                  />
                </button>
              </div>

              <h1 className="font-heading mt-3 text-3xl font-extrabold text-white">
                {workout.title}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#A9A8B0]">
                {workout.description}
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1C1B1D] px-3 py-1.5 text-xs font-semibold text-white">
                  <ClipboardList className="h-3.5 w-3.5 text-[#D3A6F7]" />
                  {exercises.length || workout.exercise_count} exercises
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1C1B1D] px-3 py-1.5 text-xs font-semibold text-white">
                  <Flame className="h-3.5 w-3.5 text-[#E6197F]" />
                  {workout.calories} Kcal
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1C1B1D] px-3 py-1.5 text-xs font-semibold text-white">
                  <Clock className="h-3.5 w-3.5 text-[#22D3EE]" />
                  {workout.duration_min} min
                </span>
                <span className="inline-flex items-center rounded-full bg-[#1C1B1D] px-3 py-1.5 text-xs font-semibold text-[#A9A8B0]">
                  {GOAL_LABELS[workout.goal_tag]}
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-5">
              {workout.trainer ? (
                <Link
                  href={`/trainers/${workout.trainer.id}`}
                  className="flex items-center gap-3 hover:opacity-90"
                >
                  <img
                    src={workout.trainer.avatar_url}
                    alt={workout.trainer.name}
                    className="h-10 w-10 rounded-full object-cover object-top"
                  />
                  <div>
                    <p className="text-xs text-[#A9A8B0]">Coach</p>
                    <p className="text-sm font-bold text-white">
                      {workout.trainer.name}
                    </p>
                  </div>
                </Link>
              ) : (
                <div />
              )}

              <Link href={`/workouts/${workout.id}/play`}>
                <PillButton size="lg">
                  <Play className="h-4 w-4" aria-hidden="true" />
                  Start Workout
                </PillButton>
              </Link>
            </div>
          </div>
        </div>

        {/* Interactive Video Placeholder Panel */}
        {previewOpen && (
          <div className="border-t border-white/10 bg-[#1C1B1D]/90 p-5">
            {workout.video_url ? (
              <video
                controls
                className="aspect-video w-full rounded-2xl bg-black"
                src={workout.video_url}
              />
            ) : (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#D3A6F7]/30 bg-[#2C2B2F]/60 px-6 py-8 text-center">
                <Video className="h-8 w-8 text-[#D3A6F7]" aria-hidden="true" />
                <p className="font-heading mt-2 text-base font-bold text-white">
                  Studio Form Preview
                </p>
                <p className="mt-1 max-w-md text-xs text-[#A9A8B0]">
                  Video demos can be attached in Admin Studio via Supabase Storage.
                  Follow the step-by-step form cues below or launch the guided player.
                </p>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Exercise List */}
      <section className="space-y-4">
        <h2 className="font-heading text-xl font-extrabold text-white">
          Exercises ({exercises.length})
        </h2>

        {exercises.length === 0 ? (
          <EmptyState
            title="No exercises added yet"
            description="You can still launch the timer player or add exercises in Admin Studio."
          />
        ) : (
          <div className="flex-grouped-list">
            {exercises.map((exercise, idx) => (
              <div
                key={exercise.id}
                className="flex-list-row flex-col items-start gap-2 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#356BF0]/20 text-xs font-extrabold text-[#7AA2FF]">
                    {idx + 1}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-heading text-base font-bold text-white">
                        {exercise.name}
                      </h3>
                      <span className="rounded-full bg-[#1C1B1D] px-2.5 py-0.5 text-[11px] font-semibold text-[#D3A6F7]">
                        {exercise.muscle_group}
                      </span>
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-[#A9A8B0]">
                      {exercise.instructions}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap gap-1.5 pl-10 text-xs font-semibold text-white sm:pl-0">
                  <span className="rounded-full bg-[#1C1B1D] px-3 py-1">
                    {exercise.sets} sets
                  </span>
                  <span className="rounded-full bg-[#1C1B1D] px-3 py-1">
                    {exercise.reps}
                  </span>
                  <span className="rounded-full bg-[#1C1B1D] px-3 py-1 text-[#22D3EE]">
                    {exercise.duration_sec}s / {exercise.rest_sec}s rest
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
