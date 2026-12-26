'use client';

import Link from 'next/link';
import { Award } from 'lucide-react';
import {
  CardSkeletonGrid,
  EmptyState,
  ErrorState,
} from '@/components/ui/StateViews';
import { useTrainers } from '@/lib/queries/flexQueries';

export default function TrainersPage() {
  const trainersQuery = useTrainers();
  const trainers = trainersQuery.data ?? [];

  return (
    <div className="animate-flex-enter space-y-6">
      <div>
        <p className="text-xs font-semibold tracking-wider text-[#D3A6F7] uppercase">
          Coaching Team
        </p>
        <h1 className="font-heading mt-1 text-3xl font-extrabold text-white">
          Meet Your Trainers
        </h1>
      </div>

      {trainersQuery.isLoading ? (
        <CardSkeletonGrid count={6} />
      ) : trainersQuery.isError ? (
        <ErrorState
          message={trainersQuery.error.message}
          onRetry={() => trainersQuery.refetch()}
        />
      ) : trainers.length === 0 ? (
        <EmptyState
          title="No trainers available"
          description="Seed the trainers table or add coaches via Admin Studio."
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {trainers.map((trainer) => (
            <Link
              key={trainer.id}
              href={`/trainers/${trainer.id}`}
              className="flex-card group overflow-hidden transition hover:border-[#356BF0]/60"
            >
              <div className="relative h-56 w-full overflow-hidden">
                <img
                  src={trainer.avatar_url}
                  alt={trainer.name}
                  loading="lazy"
                  className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#2C2B2F] via-transparent to-transparent" />
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-heading text-xl font-extrabold text-white">
                    {trainer.name}
                  </h2>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#1C1B1D] px-2.5 py-1 text-xs font-semibold text-[#D3A6F7]">
                    <Award className="h-3.5 w-3.5" aria-hidden="true" />
                    {trainer.experience_years} yrs
                  </span>
                </div>
                <p className="mt-1 text-xs font-bold text-[#7AA2FF]">
                  {trainer.specialty}
                </p>
                <p className="mt-2 line-clamp-2 text-sm text-[#A9A8B0]">
                  {trainer.bio}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
