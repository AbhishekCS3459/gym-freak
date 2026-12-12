'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, CheckCircle2, Droplets, Timer, Utensils } from 'lucide-react';
import { useGym } from '../context/GymContext';
import { DIET_PLANS } from '../data/seedData';
import {
  getMemberStatus,
  getMemberStreak,
  isCheckedInToday,
} from '../utils/memberUtils';

export interface Exercise {
  id: string;
  name: string;
  sets: number;
  repsLabel: string;
}

export interface DailyWorkoutState {
  completedSets: Record<string, number>;
}

const PUSH_DAY_EXERCISES: Exercise[] = [
  { id: 'incline-db', name: 'Incline DB Press', sets: 4, repsLabel: '4 × 10 reps' },
  { id: 'overhead-press', name: 'Overhead Press', sets: 4, repsLabel: '4 × 8 reps' },
  { id: 'lateral-raises', name: 'Lateral Raises', sets: 3, repsLabel: '3 × 15 reps' },
  { id: 'rope-pushdowns', name: 'Rope Pushdowns', sets: 3, repsLabel: '3 × 12 reps' },
];

const CROWD_HOURS = [
  { hour: 6, label: '6a', level: 22 },
  { hour: 7, label: '7a', level: 42 },
  { hour: 8, label: '8a', level: 68 },
  { hour: 9, label: '9a', level: 62 },
  { hour: 10, label: '10a', level: 38 },
  { hour: 11, label: '11a', level: 28 },
  { hour: 12, label: '12p', level: 24 },
  { hour: 13, label: '1p', level: 22 },
  { hour: 14, label: '2p', level: 16 },
  { hour: 15, label: '3p', level: 18 },
  { hour: 16, label: '4p', level: 32 },
  { hour: 17, label: '5p', level: 64 },
  { hour: 18, label: '6p', level: 88 },
  { hour: 19, label: '7p', level: 92 },
  { hour: 20, label: '8p', level: 60 },
];

const WEEK_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const TOTAL_PLAN_DAYS = 90;
const TOTAL_WORKOUT_SETS = PUSH_DAY_EXERCISES.reduce((acc, ex) => acc + ex.sets, 0);

export function MemberHome() {
  const {
    activeMember,
    todayIso,
    checkInMember,
    assignMemberPlan,
    logQuickMeal,
    adjustWater,
    showToast,
  } = useGym();

  const dailyStorageKey = `ng_gomia_sets_${activeMember.id}_${todayIso}`;

  const [completedSets, setCompletedSets] = useState<Record<string, number>>({});
  const loadedKeyRef = useRef<string | null>(null);
  const [restSeconds, setRestSeconds] = useState<number>(0);

  // Hydrate workout sets safely from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(dailyStorageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<DailyWorkoutState>;
        setCompletedSets(parsed.completedSets ?? {});
      } else {
        setCompletedSets({});
      }
    } catch {
      setCompletedSets({});
    } finally {
      loadedKeyRef.current = dailyStorageKey;
    }
  }, [dailyStorageKey]);

  useEffect(() => {
    if (loadedKeyRef.current !== dailyStorageKey) return;
    try {
      localStorage.setItem(dailyStorageKey, JSON.stringify({ completedSets }));
    } catch {
      // ignore storage quota errors
    }
  }, [completedSets, dailyStorageKey]);

  // 60s Rest timer countdown
  useEffect(() => {
    if (restSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setRestSeconds((prev) => {
        if (prev <= 1) {
          showToast('Rest over — time for your next set!');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [restSeconds, showToast]);

  const firstName = activeMember.name.split(' ')[0] || 'Member';
  const status = getMemberStatus(activeMember, todayIso);
  const streak = getMemberStreak(activeMember, todayIso);
  const checkedIn = isCheckedInToday(activeMember, todayIso);
  const assigned = activeMember.assignedDietPlan;
  const dietPlan =
    assigned && assigned.goal === activeMember.dietGoal
      ? assigned
      : DIET_PLANS[activeMember.dietGoal];
  const customMeals = activeMember.customMealsByDate?.[todayIso] ?? [];
  const allTodayMeals = [...dietPlan.meals, ...customMeals];
  const checkedMealIds = activeMember.checkedMealsByDate[todayIso] ?? [];
  const loggedMeals = allTodayMeals.filter((m) => checkedMealIds.includes(m.id));
  const consumedCalories = loggedMeals.reduce((sum, m) => sum + m.kcal, 0);
  const waterGlasses = activeMember.waterByDate?.[todayIso] ?? 0;

  const daysLeft = Math.max(0, status.daysLeft ?? 0);
  const showRenewNudge = status.daysLeft !== null && daysLeft <= 20;

  // Membership ring geometry
  const memRadius = 30;
  const memCirc = 2 * Math.PI * memRadius;
  const memPct = Math.min(1, daysLeft / TOTAL_PLAN_DAYS);
  const memOffset = memCirc - memPct * memCirc;

  // Calorie ring geometry
  const calRadius = 30;
  const calCirc = 2 * Math.PI * calRadius;
  const calPct = Math.min(1, consumedCalories / dietPlan.targetKcal);
  const calOffset = calCirc - calPct * calCirc;

  // Workout completion
  const doneSetsCount = useMemo(
    () =>
      PUSH_DAY_EXERCISES.reduce(
        (sum, ex) => sum + (completedSets[ex.id] ?? 0),
        0
      ),
    [completedSets]
  );
  const workoutPct = Math.round((doneSetsCount / TOTAL_WORKOUT_SETS) * 100);
  const allSetsDone = doneSetsCount === TOTAL_WORKOUT_SETS;

  // 7-day week dots (Monday = 0 ... Sunday = 6)
  const todayJs = new Date().getDay();
  const todayIndex = (todayJs + 6) % 7;

  // Current hour for crowd chart (clamped into 6..20 if outside gym hours)
  const currentHour = new Date().getHours();
  const highlightedHour =
    currentHour >= 6 && currentHour <= 20 ? currentHour : 9;
  const currentCrowd =
    CROWD_HOURS.find((h) => h.hour === highlightedHour)?.level ?? 45;
  const crowdStatusText =
    currentCrowd >= 70
      ? 'Busy right now'
      : currentCrowd >= 40
      ? 'Moderately busy now'
      : 'Quiet right now';

  const todayFormatted = new Date()
    .toLocaleDateString('en-US', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    })
    .toUpperCase();

  const handleToggleSet = (exerciseId: string, setNumber: number) => {
    const currentCount = completedSets[exerciseId] ?? 0;
    const isDone = setNumber <= currentCount;

    if (isDone) {
      setCompletedSets((prev) => ({ ...prev, [exerciseId]: setNumber - 1 }));
    } else {
      setCompletedSets((prev) => ({ ...prev, [exerciseId]: setNumber }));
      setRestSeconds(60);
    }
  };

  const handleLogMeal = () => {
    logQuickMeal(activeMember.id);
  };

  const handleLogWater = () => {
    adjustWater(activeMember.id, 1);
  };

  return (
    <div className="animate-view-enter space-y-5 px-4 pt-5 pb-28 sm:px-6 min-[760px]:pb-12">
      {/* Greeting */}
      <div>
        <p className="text-[11px] font-semibold tracking-[0.16em] text-[var(--ng-text-muted)] uppercase">
          {todayFormatted} • GOMIA BRANCH
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-[var(--ng-text)]">
          Hey, {firstName} 👋
        </h1>
      </div>

      {/* Main Two-Column Desktop / Single-Column Mobile Layout */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        {/* LEFT COLUMN */}
        <div className="space-y-4 lg:col-span-5">
          {/* 1. Membership Card */}
          <section className="rounded-2xl border border-[var(--ng-border)] bg-[var(--ng-surface)] p-5 transition">
            <div className="flex items-center gap-4">
              {/* Days Left Progress Ring */}
              <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
                <svg className="h-20 w-20 -rotate-90" viewBox="0 0 76 76">
                  <circle
                    cx="38"
                    cy="38"
                    r={memRadius}
                    fill="none"
                    stroke="var(--ng-border)"
                    strokeWidth="6"
                  />
                  <circle
                    cx="38"
                    cy="38"
                    r={memRadius}
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={memCirc}
                    strokeDashoffset={memOffset}
                    className="transition-all duration-500"
                  />
                </svg>
                <div className="absolute text-center leading-tight">
                  <span className="tabular-nums block text-lg font-bold text-[var(--ng-text)]">
                    {daysLeft}
                  </span>
                  <span className="block text-[9px] font-medium text-[var(--ng-text-muted)]">
                    days left
                  </span>
                </div>
              </div>

              {/* Plan Info + Single Attendance Status */}
              <div className="min-w-0 flex-1 space-y-1.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  {status.isActive ? 'Active' : status.label}
                </span>

                <p className="truncate text-xs font-medium text-[var(--ng-text-muted)]">
                  {activeMember.planName ?? 'No active plan'} · #{activeMember.code}
                </p>

                {checkedIn ? (
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ng-text)]">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Checked in today</span>
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={() => checkInMember(activeMember.id, 'Strength Floor')}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#d7f54a] px-3.5 py-1.5 text-xs font-bold text-[#080a0a] transition hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d7f54a]"
                  >
                    Check in
                  </button>
                )}
              </div>
            </div>

            {showRenewNudge && (
              <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-dashed border-amber-400/45 bg-amber-500/5 px-3.5 py-2.5">
                <p className="text-xs leading-relaxed text-[var(--ng-text-muted)]">
                  Your plan ends soon. Renew early to keep your streak and rate.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    assignMemberPlan(
                      activeMember.id,
                      activeMember.planName ?? 'Quarterly Pro Plan',
                      90
                    )
                  }
                  className="shrink-0 rounded-xl bg-[#d7f54a] px-3.5 py-1.5 text-xs font-bold text-[#080a0a] transition hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d7f54a]"
                >
                  Renew
                </button>
              </div>
            )}
          </section>

          {/* 2. Streak Card */}
          <section className="rounded-2xl border border-[var(--ng-border)] bg-[var(--ng-surface)] p-5">
            <p className="text-[11px] font-semibold tracking-[0.12em] text-[var(--ng-text-muted)] uppercase">
              Current Streak
            </p>
            <p className="tabular-nums mt-2 text-2xl font-bold text-[var(--ng-text)]">
              🔥 {streak} days
            </p>

            <div className="mt-4 grid grid-cols-7 gap-2 text-center">
              {WEEK_LETTERS.map((letter, idx) => {
                const isDone = idx <= todayIndex && (idx < todayIndex || checkedIn);
                const isToday = idx === todayIndex;

                return (
                  <div key={`${letter}-${idx}`} className="flex flex-col items-center gap-1.5">
                    <span className="text-[11px] font-medium text-[var(--ng-text-muted)]">
                      {letter}
                    </span>
                    <div
                      aria-label={`${letter} ${isDone ? 'completed' : isToday ? 'today' : 'upcoming'}`}
                      className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition ${
                        isDone
                          ? 'bg-[#d7f54a] text-[#080a0a]'
                          : isToday
                          ? 'border-2 border-[#d7f54a] bg-transparent text-[var(--ng-text)]'
                          : 'border border-[var(--ng-border)] bg-[var(--ng-surface-2)] text-transparent'
                      }`}
                    >
                      {isDone && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 3. Nutrition Card */}
          <section className="rounded-2xl border border-[var(--ng-border)] bg-[var(--ng-surface)] p-5">
            <p className="text-[11px] font-semibold tracking-[0.12em] text-[var(--ng-text-muted)] uppercase">
              Nutrition • {activeMember.dietGoal}
            </p>

            <div className="mt-4 flex items-center gap-4">
              {/* Calorie Ring */}
              <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
                <svg className="h-20 w-20 -rotate-90" viewBox="0 0 76 76">
                  <circle
                    cx="38"
                    cy="38"
                    r={calRadius}
                    fill="none"
                    stroke="var(--ng-border)"
                    strokeWidth="6"
                  />
                  <circle
                    cx="38"
                    cy="38"
                    r={calRadius}
                    fill="none"
                    stroke="#d7f54a"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={calCirc}
                    strokeDashoffset={calOffset}
                    className="transition-all duration-300"
                  />
                </svg>
                <div className="absolute text-center leading-tight">
                  <span className="tabular-nums block text-base font-bold text-[var(--ng-text)]">
                    {consumedCalories}
                  </span>
                  <span className="tabular-nums block text-[9px] text-[var(--ng-text-muted)]">
                    / {dietPlan.targetKcal}
                  </span>
                </div>
              </div>

              <div className="min-w-0 flex-1 space-y-3">
                <p className="tabular-nums text-xs font-medium text-[var(--ng-text)]">
                  <strong>{loggedMeals.length}</strong> / {allTodayMeals.length} meals &nbsp;•&nbsp;{' '}
                  <strong>{waterGlasses}</strong> / 8 glasses
                </p>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleLogMeal}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#d7f54a] px-3.5 py-2 text-xs font-bold text-[#080a0a] transition hover:brightness-105 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d7f54a]"
                  >
                    <Utensils className="h-3.5 w-3.5" />
                    <span>+ Log meal</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleLogWater}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--ng-border)] bg-[var(--ng-surface-2)] px-3.5 py-2 text-xs font-semibold text-[var(--ng-text)] transition hover:border-[#d7f54a]/50 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d7f54a]"
                  >
                    <Droplets className="h-3.5 w-3.5 text-sky-400" />
                    <span>+ Water</span>
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN */}
        <div className="space-y-4 lg:col-span-7">
          {/* 1. Today's Workout Card */}
          <section className="rounded-2xl border border-[var(--ng-border)] bg-[var(--ng-surface)] p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold tracking-[0.12em] text-[#d7f54a] uppercase">
                Today&apos;s Focus
              </span>
              <span className="tabular-nums rounded-full border border-[var(--ng-border)] bg-[var(--ng-surface-2)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--ng-text-muted)]">
                45–60 mins
              </span>
            </div>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[var(--ng-text)] sm:text-xl">
                Push Day — Chest, Shoulders &amp; Triceps
              </h2>
              {allSetsDone && (
                <span className="rounded-full bg-[#d7f54a] px-3 py-1 text-xs font-bold text-[#080a0a]">
                  Push day done! 💪
                </span>
              )}
            </div>

            {/* Progress Bar */}
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--ng-surface-2)]">
              <div
                className="h-full rounded-full bg-[#d7f54a] transition-all duration-300"
                style={{ width: `${workoutPct}%` }}
              />
            </div>

            <div className="mt-2 flex items-center justify-between gap-2">
              <p className="tabular-nums text-xs text-[var(--ng-text-muted)]">
                {doneSetsCount} of {TOTAL_WORKOUT_SETS} sets
              </p>

              {restSeconds > 0 && (
                <div className="inline-flex items-center gap-2 rounded-full border border-[#d7f54a]/40 bg-[#d7f54a]/10 px-3 py-1 text-xs font-semibold text-[#d7f54a]">
                  <Timer className="h-3.5 w-3.5" />
                  <span className="tabular-nums">
                    Rest 0:{String(restSeconds).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={() => setRestSeconds(0)}
                    className="ml-1 rounded-full bg-[#d7f54a] px-2 py-0.5 text-[10px] font-bold text-[#080a0a]"
                  >
                    Skip
                  </button>
                </div>
              )}
            </div>

            {/* Exercise Set Buttons */}
            <div className="mt-4 space-y-3">
              {PUSH_DAY_EXERCISES.map((ex) => {
                const doneCount = completedSets[ex.id] ?? 0;
                const exerciseDone = doneCount === ex.sets;

                return (
                  <div
                    key={ex.id}
                    className={`rounded-2xl border border-[var(--ng-border)] bg-[var(--ng-surface-2)]/70 p-3.5 transition ${
                      allSetsDone ? 'opacity-55' : exerciseDone ? 'opacity-75' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-[var(--ng-text)]">
                          {ex.name}
                        </p>
                        <p className="tabular-nums text-[11px] text-[var(--ng-text-muted)]">
                          {ex.repsLabel}
                        </p>
                      </div>
                      <span className="tabular-nums text-[11px] font-semibold text-[var(--ng-text-muted)]">
                        {doneCount}/{ex.sets}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      {Array.from({ length: ex.sets }, (_, i) => {
                        const setNum = i + 1;
                        const active = setNum <= doneCount;
                        return (
                          <button
                            key={setNum}
                            type="button"
                            aria-pressed={active}
                            aria-label={`${ex.name} set ${setNum}`}
                            onClick={() => handleToggleSet(ex.id, setNum)}
                            className={`tabular-nums flex h-9 w-10 items-center justify-center rounded-xl border text-xs font-bold transition active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d7f54a] ${
                              active
                                ? 'border-[#d7f54a] bg-[#d7f54a] text-[#080a0a]'
                                : 'border-[var(--ng-border)] bg-[var(--ng-surface)] text-[var(--ng-text)] hover:border-[#d7f54a]/50'
                            }`}
                          >
                            {setNum}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 2. Gym Crowd Card */}
          <section className="rounded-2xl border border-[var(--ng-border)] bg-[var(--ng-surface)] p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold tracking-[0.12em] text-[var(--ng-text-muted)] uppercase">
                Gym Crowd
              </span>
              <span className="rounded-full border border-[var(--ng-border)] bg-[var(--ng-surface-2)] px-2.5 py-0.5 text-[10px] font-medium text-[var(--ng-text-muted)]">
                sample data
              </span>
            </div>

            <p className="mt-2 text-xs text-[var(--ng-text-muted)]">
              <strong className="text-[var(--ng-text)]">{crowdStatusText}</strong> ·
              quietest around 2–4 PM
            </p>

            <div className="mt-4 grid grid-cols-15 items-end gap-1.5 pt-2">
              {CROWD_HOURS.map((slot) => {
                const isNow = slot.hour === highlightedHour;
                return (
                  <div
                    key={slot.hour}
                    title={`${slot.label}: ${slot.level}% typical crowd`}
                    className="flex flex-col items-center gap-1"
                  >
                    <div className="flex h-12 w-full items-end">
                      <div
                        className={`w-full rounded-t-sm transition-all ${
                          isNow
                            ? 'bg-[#d7f54a]'
                            : 'bg-[var(--ng-surface-2)] hover:opacity-80'
                        }`}
                        style={{ height: `${Math.max(14, slot.level)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-1.5 flex justify-between text-[10px] text-[var(--ng-text-muted)]">
              <span>6 AM</span>
              <span>12 PM</span>
              <span>8 PM</span>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
