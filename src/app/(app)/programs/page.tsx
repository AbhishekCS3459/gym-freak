'use client';

import Link from 'next/link';
import { CalendarDays, CheckCircle2, Layers } from 'lucide-react';
import { PillButton } from '@/components/ui/PillButton';
import {
  CardSkeletonGrid,
  EmptyState,
  ErrorState,
} from '@/components/ui/StateViews';
import {
  useProgramActions,
  useProgramEnrolments,
  usePrograms,
} from '@/lib/queries/flexQueries';
import { GOAL_LABELS, LEVEL_LABELS } from '@/lib/utils/flex';

export default function ProgramsPage() {
  const programsQuery = usePrograms();
  const enrolmentsQuery = useProgramEnrolments();
  const { enrol } = useProgramActions();

  const programs = programsQuery.data ?? [];
  const enrolments = enrolmentsQuery.data ?? [];

  return (
    <div className="animate-flex-enter space-y-6">
      <div>
        <p className="text-xs font-semibold tracking-wider text-[#D3A6F7] uppercase">
          Structured Training
        </p>
        <h1 className="font-heading mt-1 text-3xl font-extrabold text-white">
          Multi-Week Programs
        </h1>
        <p className="mt-1 text-sm text-[#A9A8B0]">
          Enrol in guided weekly plans and track every completed training day.
        </p>
      </div>

      {programsQuery.isLoading ? (
        <CardSkeletonGrid count={3} />
      ) : programsQuery.isError ? (
        <ErrorState
          message={programsQuery.error.message}
          onRetry={() => programsQuery.refetch()}
        />
      ) : programs.length === 0 ? (
        <EmptyState
          title="No programs available"
          description="Seed the programs table or create a plan in Admin Studio."
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {programs.map((program) => {
            const enrolment = enrolments.find(
              (e) => e.program_id === program.id
            );
            const totalDays = program.program_days?.length ?? 0;
            const completedCount = enrolment?.completed_day_ids.length ?? 0;
            const pct =
              totalDays > 0
                ? Math.min(100, Math.round((completedCount / totalDays) * 100))
                : 0;

            return (
              <div
                key={program.id}
                className="flex-card flex flex-col overflow-hidden"
              >
                <div className="relative h-44 w-full overflow-hidden">
                  <img
                    src={program.image_url}
                    alt={program.title}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#2C2B2F] via-[#1C1B1D]/30 to-transparent" />
                  <div className="absolute top-3 left-3 flex gap-2">
                    <span className="rounded-full bg-[#1C1B1D]/75 px-3 py-1 text-xs font-bold text-white backdrop-blur-md">
                      {program.weeks_count} Weeks
                    </span>
                    <span className="rounded-full bg-[#356BF0]/90 px-3 py-1 text-xs font-bold text-white">
                      {LEVEL_LABELS[program.level]}
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#D3A6F7]">
                      <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                      {GOAL_LABELS[program.goal_tag]}
                    </span>
                    <h2 className="font-heading mt-1 text-xl font-extrabold text-white">
                      {program.title}
                    </h2>
                    <p className="mt-2 line-clamp-2 text-sm text-[#A9A8B0]">
                      {program.description}
                    </p>
                  </div>

                  <div className="mt-5 space-y-3 border-t border-white/[0.06] pt-4">
                    {enrolment ? (
                      <>
                        <div className="flex items-center justify-between text-xs font-semibold">
                          <span className="inline-flex items-center gap-1 text-[#22D3EE]">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Enrolled ({completedCount}/{totalDays} days)
                          </span>
                          <span className="tabular-nums text-white">{pct}%</span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-[#1C1B1D]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#356BF0] to-[#E6197F]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <Link href={`/programs/${program.id}`} className="block">
                          <PillButton className="w-full" size="sm">
                            Continue Program
                          </PillButton>
                        </Link>
                      </>
                    ) : (
                      <div className="flex items-center gap-2">
                        <PillButton
                          size="sm"
                          className="flex-1"
                          loading={enrol.isPending}
                          onClick={() => enrol.mutate(program.id)}
                        >
                          <CalendarDays className="h-3.5 w-3.5" />
                          Enrol
                        </PillButton>
                        <Link href={`/programs/${program.id}`}>
                          <PillButton variant="secondary" size="sm">
                            View Plan
                          </PillButton>
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
