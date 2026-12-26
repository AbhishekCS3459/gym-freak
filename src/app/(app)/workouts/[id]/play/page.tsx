'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import {
  CardSkeletonGrid,
  EmptyState,
  ErrorState,
} from '@/components/ui/StateViews';
import { WorkoutPlayerEngine } from '@/components/workouts/WorkoutPlayerEngine';
import {
  useLogWorkoutSession,
  useWorkoutDetail,
} from '@/lib/queries/flexQueries';

export default function WorkoutPlayPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params?.id ?? '';

  const workoutQuery = useWorkoutDetail(id);
  const logMutation = useLogWorkoutSession();

  if (workoutQuery.isLoading) {
    return <CardSkeletonGrid count={1} />;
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
        description="Unable to load this workout session."
      />
    );
  }

  return (
    <div className="space-y-5">
      <Link
        href={`/workouts/${workout.id}`}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A9A8B0] hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Exit Player
      </Link>

      <WorkoutPlayerEngine
        workout={workout}
        exercises={workout.exercises ?? []}
        onSaveSession={(payload) => logMutation.mutateAsync(payload)}
        onDoneRedirect={() => router.push('/activity')}
      />
    </div>
  );
}
