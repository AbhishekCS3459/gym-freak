'use client';

import Link from 'next/link';
import { Award, BookOpen, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { PillButton } from '@/components/ui/PillButton';
import { SegmentedTabs } from '@/components/ui/SegmentedTabs';
import { Sheet } from '@/components/ui/Sheet';
import {
  CardSkeletonGrid,
  EmptyState,
  ErrorState,
} from '@/components/ui/StateViews';
import { WorkoutCard } from '@/components/workouts/WorkoutCard';
import {
  useBookmarks,
  useExpertTips,
  useProfile,
  useTrainers,
  useWorkouts,
} from '@/lib/queries/flexQueries';
import type { WorkoutCategory } from '@/types/database';

type WorkoutTab = 'for_you' | 'browse' | 'tips' | 'trainers';

const WORKOUT_TABS: readonly { id: WorkoutTab; label: string }[] = [
  { id: 'for_you', label: 'For you' },
  { id: 'browse', label: 'Browse' },
  { id: 'tips', label: 'Expert Tips' },
  { id: 'trainers', label: 'Trainers' },
];

const CATEGORIES: readonly ('All' | WorkoutCategory)[] = [
  'All',
  'Crossfit',
  'Functional',
  'Strength',
  'HIIT',
  'Mobility',
  'Cardio',
];

export default function WorkoutsPage() {
  const [tab, setTab] = useState<WorkoutTab>('for_you');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | WorkoutCategory>('All');
  const [selectedTipId, setSelectedTipId] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  // Support "/" keyboard shortcut on desktop to jump to search (keyboards.md)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        setTab('browse');
        window.setTimeout(() => searchRef.current?.focus(), 0);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const profileQuery = useProfile();
  const workoutsQuery = useWorkouts();
  const bookmarksQuery = useBookmarks();
  const tipsQuery = useExpertTips();
  const trainersQuery = useTrainers();

  const profile = profileQuery.data;
  const firstName = (profile?.full_name || 'Emma').split(' ')[0];
  const workouts = workoutsQuery.data ?? [];
  const bookmarkedIds = new Set(bookmarksQuery.data ?? []);

  const forYouWorkouts = useMemo(() => {
    return [...workouts].sort((a, b) => {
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
  }, [workouts, profile]);

  const browsedWorkouts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return workouts.filter((w) => {
      if (category !== 'All' && w.category !== category) return false;
      if (!q) return true;
      return (
        w.title.toLowerCase().includes(q) ||
        w.category.toLowerCase().includes(q) ||
        w.description.toLowerCase().includes(q)
      );
    });
  }, [workouts, category, search]);

  return (
    <div className="animate-flex-enter space-y-6">
      <div>
        <p className="text-base font-medium text-[#A9A8B0]">Hi {firstName},</p>
        <h1 className="font-heading mt-0.5 text-3xl font-extrabold tracking-tight text-white">
          Let&apos;s start training
        </h1>
      </div>

      <SegmentedTabs
        items={WORKOUT_TABS}
        value={tab}
        onChange={setTab}
        ariaLabel="Workout sections"
      />

      {/* Tab 1: For You */}
      {tab === 'for_you' && (
        <>
          {workoutsQuery.isLoading ? (
            <CardSkeletonGrid count={4} />
          ) : workoutsQuery.isError ? (
            <ErrorState
              message={workoutsQuery.error.message}
              onRetry={() => workoutsQuery.refetch()}
            />
          ) : forYouWorkouts.length === 0 ? (
            <EmptyState
              title="No personalised workouts yet"
              description="Seed workouts in Supabase or adjust your personalisation settings."
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {forYouWorkouts.map((workout) => (
                <WorkoutCard
                  key={workout.id}
                  workout={workout}
                  isBookmarked={bookmarkedIds.has(workout.id)}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* Tab 2: Browse */}
      {tab === 'browse' && (
        <div className="space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative max-w-sm flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#A9A8B0]"
                aria-hidden="true"
              />
              <input
                ref={searchRef}
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search workouts, crossfit, HIIT..."
                aria-label="Search workouts"
                className="h-11 w-full rounded-full border border-white/10 bg-[#2C2B2F] pr-11 pl-10 text-sm text-white placeholder:text-[#A9A8B0] focus:border-[#356BF0] focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-1 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-[#A9A8B0] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1">
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`flex-hit-expand min-h-[36px] min-w-[44px] shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'bg-[#356BF0] text-white'
                        : 'bg-[#2C2B2F] text-[#A9A8B0] hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {workoutsQuery.isLoading ? (
            <CardSkeletonGrid count={6} />
          ) : workoutsQuery.isError ? (
            <ErrorState
              message={workoutsQuery.error.message}
              onRetry={() => workoutsQuery.refetch()}
            />
          ) : browsedWorkouts.length === 0 ? (
            <EmptyState
              title="No matching workouts"
              description="Try clearing your search or choosing another category."
              actionLabel="Reset filters"
              onAction={() => {
                setSearch('');
                setCategory('All');
              }}
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {browsedWorkouts.map((workout) => (
                <WorkoutCard
                  key={workout.id}
                  workout={workout}
                  isBookmarked={bookmarkedIds.has(workout.id)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Expert Tips */}
      {tab === 'tips' && (
        <>
          {tipsQuery.isLoading ? (
            <CardSkeletonGrid count={4} />
          ) : tipsQuery.isError ? (
            <ErrorState
              message={tipsQuery.error.message}
              onRetry={() => tipsQuery.refetch()}
            />
          ) : (tipsQuery.data ?? []).length === 0 ? (
            <EmptyState
              title="No expert tips available"
              description="Coaches publish form and recovery guides here once seeded."
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {(tipsQuery.data ?? []).map((tip) => (
                <article
                  key={tip.id}
                  className="flex-card overflow-hidden p-5"
                >
                  <div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#356BF0]/20 px-3 py-1 text-xs font-semibold text-[#D3A6F7]">
                      <BookOpen className="h-3 w-3" aria-hidden="true" />
                      {tip.category} • {tip.read_time_min} min read
                    </span>
                    <h2 className="font-heading mt-3 text-lg font-extrabold text-white">
                      {tip.title}
                    </h2>
                  </div>
                  <p className="mt-2 text-sm text-[#A9A8B0]">{tip.summary}</p>
                  <div className="mt-4 flex items-center justify-between text-xs">
                    <span className="text-[#A9A8B0]">
                      By {tip.trainer?.name ?? 'Flex Coaching Team'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedTipId(tip.id)}
                      className="min-h-[44px] px-2 font-bold text-[#7AA2FF] hover:underline"
                    >
                      Read Full Tip →
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}

      {/* Tab 4: Trainers */}
      {tab === 'trainers' && (
        <>
          {trainersQuery.isLoading ? (
            <CardSkeletonGrid count={6} />
          ) : trainersQuery.isError ? (
            <ErrorState
              message={trainersQuery.error.message}
              onRetry={() => trainersQuery.refetch()}
            />
          ) : (trainersQuery.data ?? []).length === 0 ? (
            <EmptyState
              title="No trainers listed"
              description="Add coaches in Supabase or Admin Studio."
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {(trainersQuery.data ?? []).map((trainer) => (
                <Link
                  key={trainer.id}
                  href={`/trainers/${trainer.id}`}
                  className="flex-card group flex flex-col overflow-hidden transition hover:border-[#356BF0]/60"
                >
                  <div className="relative h-48 w-full overflow-hidden">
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
                      <h2 className="font-heading text-lg font-extrabold text-white">
                        {trainer.name}
                      </h2>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#D3A6F7]">
                        <Award className="h-3.5 w-3.5" aria-hidden="true" />
                        {trainer.experience_years}y
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-[#7AA2FF]">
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
        </>
      )}

      {/* Apple Sheet Reader for Expert Tips */}
      {(() => {
        const activeTip = (tipsQuery.data ?? []).find(
          (t) => t.id === selectedTipId
        );
        return (
          <Sheet
            open={Boolean(activeTip)}
            onClose={() => setSelectedTipId(null)}
            title={activeTip?.title ?? ''}
            subtitle={
              activeTip
                ? `${activeTip.category} • ${activeTip.read_time_min} min read`
                : undefined
            }
            footer={
              <PillButton size="sm" onClick={() => setSelectedTipId(null)}>
                Done
              </PillButton>
            }
          >
            {activeTip && (
              <div className="space-y-4">
                <p className="text-sm font-semibold text-[#D3A6F7]">
                  {activeTip.summary}
                </p>
                <p className="text-sm leading-relaxed text-white/90">
                  {activeTip.content}
                </p>
                <p className="border-t border-white/[0.08] pt-3 text-xs text-[#A9A8B0]">
                  Written by {activeTip.trainer?.name ?? 'Flex Coaching Team'}
                </p>
              </div>
            )}
          </Sheet>
        );
      })()}
    </div>
  );
}
