'use client';

import Link from 'next/link';
import { Calendar, Clock, Flame, Trophy } from 'lucide-react';
import { useState } from 'react';
import { ActivityCharts } from '@/components/activity/ActivityCharts';
import { SegmentedTabs } from '@/components/ui/SegmentedTabs';
import {
  CardSkeletonGrid,
  EmptyState,
  ErrorState,
} from '@/components/ui/StateViews';
import { useProfile, useWorkoutLogs } from '@/lib/queries/flexQueries';
import { formatDurationSec } from '@/lib/utils/flex';

const RANGE_TABS = [
  { id: '7', label: '7 Days' },
  { id: '14', label: '14 Days' },
] as const;

export default function ActivityPage() {
  const [range, setRange] = useState<'7' | '14'>('7');
  const profileQuery = useProfile();
  const logsQuery = useWorkoutLogs();

  const logs = logsQuery.data ?? [];
  const profile = profileQuery.data;

  const totalMinutes = Math.round(
    logs.reduce((acc, item) => acc + item.duration_sec, 0) / 60
  );
  const totalCalories = logs.reduce(
    (acc, item) => acc + item.calories_burned,
    0
  );

  return (
    <div className="animate-flex-enter space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[#D3A6F7] uppercase">
            Performance Analytics
          </p>
          <h1 className="font-heading mt-1 text-3xl font-extrabold text-white">
            Your Activity
          </h1>
        </div>

        <SegmentedTabs
          items={RANGE_TABS}
          value={range}
          onChange={setRange}
          ariaLabel="Chart date range"
        />
      </div>

      {/* Summary Metrics */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="flex-card p-4">
          <Clock className="h-4 w-4 text-[#22D3EE]" aria-hidden="true" />
          <p className="font-heading mt-2 text-2xl font-extrabold text-white tabular-nums">
            {totalMinutes}
          </p>
          <p className="text-xs text-[#A9A8B0]">Total Minutes</p>
        </div>

        <div className="flex-card p-4">
          <Flame className="h-4 w-4 text-[#E6197F]" aria-hidden="true" />
          <p className="font-heading mt-2 text-2xl font-extrabold text-white tabular-nums">
            {totalCalories.toLocaleString()}
          </p>
          <p className="text-xs text-[#A9A8B0]">Total Kcal</p>
        </div>

        <div className="flex-card p-4">
          <Calendar className="h-4 w-4 text-[#356BF0]" aria-hidden="true" />
          <p className="font-heading mt-2 text-2xl font-extrabold text-white tabular-nums">
            {logs.length}
          </p>
          <p className="text-xs text-[#A9A8B0]">Workouts Done</p>
        </div>

        <div className="flex-card p-4">
          <Trophy className="h-4 w-4 text-[#D3A6F7]" aria-hidden="true" />
          <p className="font-heading mt-2 text-2xl font-extrabold text-white tabular-nums">
            {profile?.current_streak ?? 0}d
          </p>
          <p className="text-xs text-[#A9A8B0]">
            Best {profile?.longest_streak ?? 0}d Streak
          </p>
        </div>
      </section>

      {logsQuery.isLoading ? (
        <CardSkeletonGrid count={2} />
      ) : logsQuery.isError ? (
        <ErrorState
          message={logsQuery.error.message}
          onRetry={() => logsQuery.refetch()}
        />
      ) : (
        <>
          <ActivityCharts logs={logs} days={range === '14' ? 14 : 7} />

          <section className="space-y-4">
            <h2 className="font-heading text-xl font-extrabold text-white">
              Workout History
            </h2>
            {logs.length === 0 ? (
              <EmptyState
                title="No completed sessions yet"
                description="Finish any workout in the player to record minutes, calories, and build your streak."
              />
            ) : (
              <div className="flex-grouped-list">
                {logs.map((log) => (
                  <div
                    key={log.id}
                    className="flex-list-row flex-wrap gap-3"
                  >
                    <div>
                      <h3 className="font-heading text-base font-bold text-white">
                        {log.workout_title}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#A9A8B0]">
                        {new Date(log.completed_at).toLocaleDateString('en-US', {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                      <span className="rounded-full bg-[#1C1B1D] px-3 py-1 text-[#22D3EE] tabular-nums">
                        {formatDurationSec(log.duration_sec)}
                      </span>
                      <span className="rounded-full bg-[#1C1B1D] px-3 py-1 text-[#FF90C2] tabular-nums">
                        {log.calories_burned} Kcal
                      </span>
                      <span className="rounded-full bg-[#1C1B1D] px-3 py-1 text-[#A9A8B0]">
                        {log.exercises_completed}/{log.total_exercises} exercises
                      </span>
                      {log.workout_id && (
                        <Link
                          href={`/workouts/${log.workout_id}`}
                          className="inline-flex min-h-[36px] items-center rounded-full bg-[#356BF0]/20 px-3.5 py-1 text-[#7AA2FF] hover:bg-[#356BF0] hover:text-white"
                        >
                          Replay
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
