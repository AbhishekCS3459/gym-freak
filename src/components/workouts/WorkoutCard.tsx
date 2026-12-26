'use client';

import Link from 'next/link';
import { Bookmark, ClipboardList, Clock, Flame } from 'lucide-react';
import { useToggleBookmark } from '@/lib/queries/flexQueries';
import type { Workout } from '@/types/database';

interface WorkoutCardProps {
  workout: Workout;
  isBookmarked?: boolean;
}

export function WorkoutCard({ workout, isBookmarked = false }: WorkoutCardProps) {
  const toggleBookmark = useToggleBookmark();

  const handleBookmark = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleBookmark.mutate({
      workoutId: workout.id,
      currentlyBookmarked: isBookmarked,
    });
  };

  return (
    <Link
      href={`/workouts/${workout.id}`}
      className="group relative flex min-h-[192px] overflow-hidden rounded-[22px] border-[0.5px] border-white/10 bg-[#2C2B2F] transition-[transform,border-color] duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] hover:-translate-y-0.5 hover:border-[#356BF0]/60 active:scale-[0.985]"
    >
      {/* Studio Fitness Image with Left Legibility Scrim */}
      <img
        src={workout.image_url}
        alt={workout.title}
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-105"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#1C1B1D]/95 via-[#1C1B1D]/72 to-transparent"
      />

      {/* Clear Liquid Glass Bookmark Toggle (44x44px minimum target) */}
      <button
        type="button"
        onClick={handleBookmark}
        aria-label={isBookmarked ? `Remove ${workout.title} bookmark` : `Bookmark ${workout.title}`}
        aria-pressed={isBookmarked}
        className={`absolute top-3.5 right-3.5 z-20 flex h-11 w-11 items-center justify-center rounded-full transition-[transform,background-color] duration-150 active:scale-95 ${
          isBookmarked
            ? 'bg-[#356BF0] text-white shadow-[0_8px_20px_-4px_rgba(53,107,240,0.8)]'
            : 'flex-liquid-glass-clear text-white hover:bg-black/65'
        }`}
      >
        <Bookmark
          className="h-4 w-4"
          fill={isBookmarked ? 'currentColor' : 'none'}
          aria-hidden="true"
        />
      </button>

      {/* Left Card Content */}
      <div className="relative z-10 flex flex-1 flex-col justify-between p-5 pr-16">
        <div>
          <span className="text-xs font-medium tracking-wide text-[#D3A6F7]">
            {workout.subtitle}
          </span>
          <h3 className="font-heading mt-0.5 text-xl leading-snug font-extrabold text-white sm:text-2xl">
            {workout.title}
          </h3>
        </div>

        <div className="mt-4 flex flex-col items-start gap-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1C1B1D]/85 px-3 py-1 text-xs font-semibold text-white">
            <ClipboardList className="h-3.5 w-3.5 text-[#D3A6F7]" aria-hidden="true" />
            {workout.exercise_count} tasks
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1C1B1D]/85 px-3 py-1 text-xs font-semibold text-white">
            <Flame className="h-3.5 w-3.5 text-[#FF90C2]" aria-hidden="true" />
            {workout.calories} Kcal
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1C1B1D]/85 px-3 py-1 text-xs font-semibold text-white">
            <Clock className="h-3.5 w-3.5 text-[#22D3EE]" aria-hidden="true" />
            {workout.duration_min} min
          </span>
        </div>
      </div>
    </Link>
  );
}
