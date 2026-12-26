'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Award } from 'lucide-react';
import {
  CardSkeletonGrid,
  EmptyState,
  ErrorState,
} from '@/components/ui/StateViews';
import { WorkoutCard } from '@/components/workouts/WorkoutCard';
import { useBookmarks, useTrainerDetail } from '@/lib/queries/flexQueries';

export default function TrainerDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id ?? '';

  const detailQuery = useTrainerDetail(id);
  const bookmarksQuery = useBookmarks();
  const bookmarkedIds = new Set(bookmarksQuery.data ?? []);

  if (detailQuery.isLoading) {
    return <CardSkeletonGrid count={3} />;
  }

  if (detailQuery.isError) {
    return (
      <ErrorState
        message={detailQuery.error.message}
        onRetry={() => detailQuery.refetch()}
      />
    );
  }

  const trainer = detailQuery.data?.trainer;
  const workouts = detailQuery.data?.workouts ?? [];

  if (!trainer) {
    return (
      <EmptyState
        title="Trainer not found"
        description="This coach profile could not be found."
      />
    );
  }

  return (
    <div className="animate-flex-enter space-y-7">
      <Link
        href="/trainers"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A9A8B0] hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        All Trainers
      </Link>

      <section className="flex-card overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-12">
          <div className="relative min-h-[260px] md:col-span-4">
            <img
              src={trainer.avatar_url}
              alt={trainer.name}
              className="h-full w-full object-cover object-top"
            />
          </div>
          <div className="flex flex-col justify-center p-6 sm:p-8 md:col-span-8">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#356BF0]/20 px-3 py-1 text-xs font-bold text-[#D3A6F7]">
              <Award className="h-3.5 w-3.5" aria-hidden="true" />
              {trainer.experience_years} years coaching
            </span>
            <h1 className="font-heading mt-3 text-3xl font-extrabold text-white">
              {trainer.name}
            </h1>
            <p className="mt-1 text-sm font-bold text-[#7AA2FF]">
              {trainer.specialty}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#A9A8B0]">
              {trainer.bio}
            </p>

            {trainer.certifications.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {trainer.certifications.map((cert) => (
                  <span
                    key={cert}
                    className="rounded-full bg-[#1C1B1D] px-3 py-1 text-xs font-semibold text-white"
                  >
                    {cert}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-heading text-xl font-extrabold text-white">
          Workouts by {trainer.name} ({workouts.length})
        </h2>
        {workouts.length === 0 ? (
          <EmptyState
            title="No assigned workouts yet"
            description="Assign workouts to this trainer in Admin Studio."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {workouts.map((w) => (
              <WorkoutCard
                key={w.id}
                workout={w}
                isBookmarked={bookmarkedIds.has(w.id)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
