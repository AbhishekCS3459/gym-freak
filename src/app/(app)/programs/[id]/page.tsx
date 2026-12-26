'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Check, Play } from 'lucide-react';
import { PillButton } from '@/components/ui/PillButton';
import {
  CardSkeletonGrid,
  EmptyState,
  ErrorState,
} from '@/components/ui/StateViews';
import {
  useProgramActions,
  useProgramDetail,
  useProgramEnrolments,
} from '@/lib/queries/flexQueries';
import { GOAL_LABELS, LEVEL_LABELS } from '@/lib/utils/flex';

export default function ProgramDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id ?? '';

  const programQuery = useProgramDetail(id);
  const enrolmentsQuery = useProgramEnrolments();
  const { enrol, toggleDayComplete, unenrol } = useProgramActions();

  if (programQuery.isLoading) {
    return <CardSkeletonGrid count={3} />;
  }

  if (programQuery.isError) {
    return (
      <ErrorState
        message={programQuery.error.message}
        onRetry={() => programQuery.refetch()}
      />
    );
  }

  const program = programQuery.data;
  if (!program) {
    return (
      <EmptyState
        title="Program not found"
        description="This training program may have been removed."
      />
    );
  }

  const days = program.program_days ?? [];
  const enrolment = (enrolmentsQuery.data ?? []).find(
    (e) => e.program_id === program.id
  );
  const completedSet = new Set(enrolment?.completed_day_ids ?? []);
  const pct =
    days.length > 0
      ? Math.min(100, Math.round((completedSet.size / days.length) * 100))
      : 0;

  // Group days by week
  const weeks = Array.from(new Set(days.map((d) => d.week_number))).sort(
    (a, b) => a - b
  );

  return (
    <div className="animate-flex-enter space-y-7">
      <Link
        href="/programs"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A9A8B0] hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Programs
      </Link>

      <section className="flex-card overflow-hidden p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <span className="rounded-full bg-[#356BF0]/20 px-3 py-1 text-xs font-bold text-[#D3A6F7]">
              {program.weeks_count} Weeks • {LEVEL_LABELS[program.level]} •{' '}
              {GOAL_LABELS[program.goal_tag]}
            </span>
            <h1 className="font-heading mt-3 text-3xl font-extrabold text-white">
              {program.title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#A9A8B0]">
              {program.description}
            </p>
          </div>

          <div className="flex shrink-0 flex-col gap-2">
            {enrolment ? (
              <>
                <div className="text-right text-xs font-bold text-[#22D3EE]">
                  {completedSet.size}/{days.length} completed ({pct}%)
                </div>
                <PillButton
                  variant="secondary"
                  size="sm"
                  loading={unenrol.isPending}
                  onClick={() => unenrol.mutate(enrolment.id)}
                >
                  Leave Program
                </PillButton>
              </>
            ) : (
              <PillButton
                loading={enrol.isPending}
                onClick={() => enrol.mutate(program.id)}
              >
                Enrol in Program
              </PillButton>
            )}
          </div>
        </div>
      </section>

      {days.length === 0 ? (
        <EmptyState
          title="No schedule days configured"
          description="Add weekly workouts to this program in Admin Studio."
        />
      ) : (
        <div className="space-y-6">
          {weeks.map((weekNum) => (
            <section key={weekNum} className="space-y-3">
              <h2 className="font-heading text-lg font-extrabold text-white">
                Week {weekNum}
              </h2>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {days
                  .filter((d) => d.week_number === weekNum)
                  .map((day) => {
                    const done = completedSet.has(day.id);
                    return (
                      <div
                        key={day.id}
                        className="flex-card flex items-center justify-between gap-3 p-4"
                      >
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            disabled={!enrolment || toggleDayComplete.isPending}
                            onClick={() =>
                              enrolment &&
                              toggleDayComplete.mutate({
                                enrolment,
                                dayId: day.id,
                                totalDays: days.length,
                              })
                            }
                            aria-label={
                              done
                                ? `Mark ${day.day_title} incomplete`
                                : `Mark ${day.day_title} complete`
                            }
                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition active:scale-95 ${
                              done
                                ? 'border-[#356BF0] bg-[#356BF0] text-white'
                                : 'border-white/20 bg-[#1C1B1D] text-transparent hover:border-[#356BF0]'
                            } disabled:opacity-40`}
                          >
                            <Check className="h-4 w-4" />
                          </button>

                          <div>
                            <p className="font-heading text-sm font-bold text-white">
                              {day.day_title}
                            </p>
                            {day.workout && (
                              <p className="text-xs text-[#A9A8B0]">
                                {day.workout.duration_min} min •{' '}
                                {day.workout.calories} Kcal
                              </p>
                            )}
                          </div>
                        </div>

                        {day.workout_id && (
                          <Link href={`/workouts/${day.workout_id}/play`}>
                            <PillButton size="sm" variant="secondary">
                              <Play className="h-3.5 w-3.5" />
                              Play
                            </PillButton>
                          </Link>
                        )}
                      </div>
                    );
                  })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
