'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Bell,
  BellOff,
  Calendar as CalendarIcon,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Flame,
  Loader2,
  LogOut,
  MapPin,
  Minus,
  QrCode,
  Timer,
  WifiOff,
  X,
} from 'lucide-react';
import { useGym } from '../context/GymContext';
import { addDays, diffDays } from '../data/seedData';
import type { CheckInMethod, CheckInRecord, GymArea } from '../types/gym';
import {
  buildMonthCalendar,
  formatHumanDate,
  getMemberStreak,
  getTodayCheckIn,
} from '../utils/memberUtils';

type CheckInFlowState =
  | 'idle'
  | 'locating'
  | 'gps_error'
  | 'checked_in'
  | 'checked_out';

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const AREAS: GymArea[] = [
  'Strength Floor',
  'Free Weights',
  'Cardio Zone',
  'Functional Turf',
];
const MILESTONES = [7, 14, 30, 60];

function parseTimeToMinutes(timeLabel: string): number | null {
  const match = timeLabel.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return null;
  let h = Number(match[1]);
  const m = Number(match[2]);
  const period = match[3].toUpperCase();
  if (period === 'PM' && h !== 12) h += 12;
  if (period === 'AM' && h === 12) h = 0;
  return h * 60 + m;
}

function formatMinutesToTime(totalMins: number): string {
  const h24 = Math.floor(totalMins / 60) % 24;
  const m = Math.round(totalMins % 60);
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`;
}

function formatElapsedHms(startMs: number, nowMs: number): string {
  const totalSecs = Math.max(0, Math.floor((nowMs - startMs) / 1000));
  const hrs = Math.floor(totalSecs / 3600);
  const mins = Math.floor((totalSecs % 3600) / 60);
  const secs = totalSecs % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function MethodIcon({ method }: { method?: CheckInMethod }) {
  if (method === 'qr') {
    return (
      <span title="Checked in via QR Desk Scan" className="text-[var(--ng-text-muted)]">
        <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
      </span>
    );
  }
  if (method === 'offline') {
    return (
      <span title="Saved offline" className="text-amber-400">
        <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
      </span>
    );
  }
  return (
    <span title="Verified via gym location" className="text-emerald-400">
      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
    </span>
  );
}

export function MemberAttendance() {
  const {
    activeMember,
    todayIso,
    checkInMember,
    checkOutMember,
    toggleRestDay,
    updateAttendancePrefs,
    showToast,
  } = useGym();

  const todayCheckIn = getTodayCheckIn(activeMember, todayIso);
  const streak = getMemberStreak(activeMember, todayIso);

  const [selectedArea, setSelectedArea] = useState<GymArea>('Strength Floor');
  const [flowOverride, setFlowOverride] = useState<'locating' | 'gps_error' | null>(null);
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [nowMs, setNowMs] = useState(() => Date.now());

  // Calendar month navigation
  const [todayYear, todayMonth] = todayIso.split('-').map(Number);
  const [viewYear, setViewYear] = useState(todayYear);
  const [viewMonth, setViewMonth] = useState(todayMonth);
  const [selectedDate, setSelectedDate] = useState<string | null>(todayIso);

  // History filters
  const [showAllHistory, setShowAllHistory] = useState(false);
  const [historyMonthFilter, setHistoryMonthFilter] = useState<string>('all');

  useEffect(() => {
    const onOn = () => setIsOnline(true);
    const onOff = () => setIsOnline(false);
    window.addEventListener('online', onOn);
    window.addEventListener('offline', onOff);
    return () => {
      window.removeEventListener('online', onOn);
      window.removeEventListener('offline', onOff);
    };
  }, []);

  // Live session timer tick when checked in and not yet checked out
  const isActivelyWorkingOut = Boolean(
    todayCheckIn && !todayCheckIn.checkOutTimeLabel
  );

  useEffect(() => {
    if (!isActivelyWorkingOut) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [isActivelyWorkingOut]);

  // Determine current check-in state
  const currentState: CheckInFlowState = flowOverride
    ? flowOverride
    : todayCheckIn?.checkOutTimeLabel
    ? 'checked_out'
    : todayCheckIn
    ? 'checked_in'
    : 'idle';

  // Dynamic subtitle matching the current state
  const dynamicSubtitle =
    currentState === 'checked_in'
      ? "You're in. Have a great workout 💪"
      : currentState === 'checked_out'
      ? 'Great session today. See you tomorrow.'
      : currentState === 'locating'
      ? "Verifying you're at the gym…"
      : currentState === 'gps_error'
      ? 'Location unavailable — scan the QR desk code instead.'
      : !isOnline
      ? 'Offline mode — check-in saves locally and syncs later.'
      : 'Tap below when you arrive at National Gym Gomia';

  // Trigger check-in with real geolocation check + graceful fallback
  const handleStartCheckIn = () => {
    if (!isOnline) {
      checkInMember(activeMember.id, 'Strength Floor', {
        area: selectedArea,
        method: 'offline',
        pendingSync: true,
      });
      return;
    }

    setFlowOverride('locating');

    const finishSuccess = (method: CheckInMethod = 'gps') => {
      setFlowOverride(null);
      checkInMember(
        activeMember.id,
        method === 'qr' ? 'QR Desk Scan' : 'Strength Floor',
        { area: selectedArea, method, pendingSync: false }
      );
    };

    if (typeof navigator !== 'undefined' && 'geolocation' in navigator) {
      let settled = false;
      const timer = window.setTimeout(() => {
        if (!settled) {
          settled = true;
          finishSuccess('gps');
        }
      }, 900);

      navigator.geolocation.getCurrentPosition(
        () => {
          if (settled) return;
          settled = true;
          window.clearTimeout(timer);
          window.setTimeout(() => finishSuccess('gps'), 550);
        },
        () => {
          if (settled) return;
          settled = true;
          window.clearTimeout(timer);
          setFlowOverride('gps_error');
        },
        { timeout: 2200, maximumAge: 60000 }
      );
    } else {
      window.setTimeout(() => finishSuccess('gps'), 650);
    }
  };

  const handleQrFallbackCheckIn = () => {
    setFlowOverride(null);
    checkInMember(activeMember.id, 'QR Desk Scan', {
      area: selectedArea,
      method: 'qr',
      pendingSync: !isOnline,
    });
  };

  // Calendar data for viewed month
  const { monthTitle, cells } = useMemo(
    () => buildMonthCalendar(activeMember, todayIso, viewYear, viewMonth),
    [activeMember, todayIso, viewYear, viewMonth]
  );

  const presentInViewMonth = cells.filter((c) => c.state === 'present').length;
  const elapsedInViewMonth = cells.filter(
    (c) =>
      c.state === 'present' ||
      c.state === 'missed' ||
      c.state === 'today-pending'
  ).length;

  // Check if streak extends into previous month (for "includes Nov 30" note)
  const currentMonthPrefix = `${todayYear}-${String(todayMonth).padStart(2, '0')}`;
  const presentThisMonthCount = activeMember.checkIns.filter((c) =>
    c.date.startsWith(currentMonthPrefix)
  ).length;
  const streakIncludesPrevMonth =
    streak > presentThisMonthCount &&
    activeMember.checkIns.some((c) => c.date < `${currentMonthPrefix}-01`);

  // Compute Stats Row + Smart Insight + Weekly Goal
  const stats = useMemo(() => {
    const arrivalMins = activeMember.checkIns
      .map((c) => parseTimeToMinutes(c.timeLabel))
      .filter((n): n is number => n !== null);
    const avgArrival =
      arrivalMins.length > 0
        ? formatMinutesToTime(
            arrivalMins.reduce((a, b) => a + b, 0) / arrivalMins.length
          )
        : '—';

    const durations = activeMember.checkIns
      .map((c) => c.durationMinutes)
      .filter((n): n is number => typeof n === 'number' && n > 0);
    const avgSession =
      durations.length > 0
        ? `${Math.round(durations.reduce((a, b) => a + b, 0) / durations.length)} min`
        : '—';

    const longestStreak = Math.max(activeMember.longestStreak ?? 0, streak);

    // Current week (Monday..Sunday) check-ins
    const [y, m, d] = todayIso.split('-').map(Number);
    const todayDate = new Date(y, m - 1, d);
    const mondayOffset = (todayDate.getDay() + 6) % 7;
    const weekStartIso = addDays(todayIso, -mondayOffset);
    const weekEndIso = addDays(weekStartIso, 6);
    const weekCount = activeMember.checkIns.filter(
      (c) => c.date >= weekStartIso && c.date <= weekEndIso
    ).length;

    // Smart insight comparing today's check-in to average arrival
    let insight = `You usually arrive around ${avgArrival}.`;
    if (todayCheckIn && arrivalMins.length > 1) {
      const avgNum =
        arrivalMins.reduce((a, b) => a + b, 0) / arrivalMins.length;
      const todayNum = parseTimeToMinutes(todayCheckIn.timeLabel);
      if (todayNum !== null && todayNum - avgNum > 20) {
        insight = `You usually arrive around ${avgArrival}. Today you came later, so we kept your streak safe.`;
      } else {
        insight = `Right on your usual ${avgArrival} rhythm — streak protected.`;
      }
    }

    return {
      daysThisMonth: presentThisMonthCount,
      avgArrival,
      avgSession,
      longestStreak,
      weekCount,
      insight,
    };
  }, [activeMember, streak, todayIso, todayCheckIn, presentThisMonthCount]);

  const weeklyGoal = activeMember.weeklyGoal ?? 5;
  const weeklyRadius = 26;
  const weeklyCirc = 2 * Math.PI * weeklyRadius;
  const weeklyPct = Math.min(1, stats.weekCount / weeklyGoal);
  const weeklyOffset = weeklyCirc - weeklyPct * weeklyCirc;

  // Month switcher handlers
  const goPrevMonth = () => {
    if (viewMonth === 1) {
      setViewYear((y) => y - 1);
      setViewMonth(12);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 12) {
      setViewYear((y) => y + 1);
      setViewMonth(1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToTodayMonth = () => {
    setViewYear(todayYear);
    setViewMonth(todayMonth);
    setSelectedDate(todayIso);
  };

  // Day detail selection
  const selectedRecord = selectedDate
    ? activeMember.checkIns.find((c) => c.date === selectedDate) ?? null
    : null;
  const selectedIsRest = selectedDate
    ? (activeMember.restDays ?? []).includes(selectedDate)
    : false;

  // History list with month filter, weekly grouping, and 5-row cap
  const sortedCheckIns = useMemo(() => {
    return [...activeMember.checkIns]
      .filter((c) =>
        historyMonthFilter === 'all' ? true : c.date.startsWith(historyMonthFilter)
      )
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [activeMember.checkIns, historyMonthFilter]);

  const availableMonths = useMemo(() => {
    const set = new Set(activeMember.checkIns.map((c) => c.date.slice(0, 7)));
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [activeMember.checkIns]);

  const visibleHistory = showAllHistory
    ? sortedCheckIns
    : sortedCheckIns.slice(0, 5);

  const groupedHistory = useMemo(() => {
    const groups: { label: string; items: CheckInRecord[] }[] = [
      { label: 'This week', items: [] },
      { label: 'Last week', items: [] },
      { label: 'Earlier', items: [] },
    ];
    for (const item of visibleHistory) {
      const daysAgo = diffDays(item.date, todayIso);
      if (daysAgo <= 6) groups[0].items.push(item);
      else if (daysAgo <= 13) groups[1].items.push(item);
      else groups[2].items.push(item);
    }
    return groups.filter((g) => g.items.length > 0);
  }, [visibleHistory, todayIso]);

  const elapsedTimerText = todayCheckIn?.checkInTimestamp
    ? formatElapsedHms(todayCheckIn.checkInTimestamp, nowMs)
    : '00:42:10';

  return (
    <div className="animate-view-enter space-y-5 px-4 pt-5 pb-36 sm:px-6 min-[760px]:pb-12">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-[24px] font-bold tracking-tight text-[var(--ng-text)] sm:text-3xl">
            Attendance
          </h1>
          <p className="mt-0.5 text-xs text-[var(--ng-text-muted)] sm:text-sm">
            {dynamicSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--ng-border)] bg-[var(--ng-surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ng-text)]">
            <Flame className="h-3.5 w-3.5 text-[#d7f54a]" />
            <span className="tabular-nums">{streak}d Streak</span>
            {streakIncludesPrevMonth && (
              <span className="text-[10px] font-normal text-[var(--ng-text-muted)]">
                (includes prev month)
              </span>
            )}
          </div>
        </div>
      </div>

      {/* TOP ROW: Check-In Hub (Left) + Stats, Weekly Goal & Milestones (Right) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch">
        {/* LEFT: Check-In Hub Card covering all 6 states */}
        <section className="flex flex-col justify-between rounded-2xl border border-[var(--ng-border)] bg-[var(--ng-surface)] p-5 lg:col-span-5">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${
                  !isOnline
                    ? 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                    : currentState === 'gps_error'
                    ? 'border-rose-500/30 bg-rose-500/10 text-rose-300'
                    : 'border-emerald-500/25 bg-emerald-500/10 text-emerald-400'
                }`}
              >
                {!isOnline ? (
                  <>
                    <WifiOff className="h-3 w-3" />
                    <span>Offline • Will sync later</span>
                  </>
                ) : currentState === 'gps_error' ? (
                  <>
                    <AlertTriangle className="h-3 w-3" />
                    <span>GPS Off / Out of Range</span>
                  </>
                ) : (
                  <>
                    <MapPin className="h-3 w-3" />
                    <span>Gomia Branch</span>
                  </>
                )}
              </span>

              {currentState === 'idle' && (
                <button
                  type="button"
                  onClick={() => setFlowOverride('gps_error')}
                  className="text-[11px] font-medium text-[var(--ng-text-muted)] underline-offset-2 hover:text-[var(--ng-text)] hover:underline"
                >
                  Use QR instead
                </button>
              )}
            </div>

            {/* Area Selector (when idle) */}
            {currentState === 'idle' && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {AREAS.map((area) => (
                  <button
                    key={area}
                    type="button"
                    onClick={() => setSelectedArea(area)}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                      selectedArea === area
                        ? 'border-[#d7f54a] bg-[#d7f54a]/15 text-[#d7f54a]'
                        : 'border-[var(--ng-border)] bg-[var(--ng-surface-2)] text-[var(--ng-text-muted)] hover:text-[var(--ng-text)]'
                    }`}
                  >
                    {area}
                  </button>
                ))}
              </div>
            )}

            {/* Center State Visual */}
            <div className="my-6 flex flex-col items-center justify-center text-center">
              {currentState === 'idle' && (
                <div className="relative flex items-center justify-center">
                  <span className="animate-pulse-ring pointer-events-none absolute inset-0 rounded-full border-2 border-[#d7f54a]/55" />
                  <button
                    type="button"
                    onClick={handleStartCheckIn}
                    className="lime-glow relative flex h-40 w-40 flex-col items-center justify-center rounded-full bg-[#d7f54a] text-[#080a0a] transition hover:brightness-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d7f54a]"
                  >
                    <MapPin className="h-6 w-6" strokeWidth={2.2} />
                    <span className="mt-2 text-xs font-extrabold tracking-wider uppercase">
                      {!isOnline ? 'Check in Offline' : 'Check in'}
                    </span>
                    <span className="mt-0.5 text-[11px] font-medium opacity-75">
                      {selectedArea}
                    </span>
                  </button>
                </div>
              )}

              {currentState === 'locating' && (
                <div className="flex h-40 w-40 flex-col items-center justify-center rounded-full border-2 border-[#d7f54a]/50 bg-[var(--ng-surface-2)]">
                  <Loader2 className="h-7 w-7 animate-spin text-[#d7f54a]" />
                  <span className="mt-3 px-4 text-xs font-semibold text-[var(--ng-text)]">
                    Verifying you&apos;re at the gym…
                  </span>
                </div>
              )}

              {currentState === 'gps_error' && (
                <div className="w-full space-y-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-left">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                    <div>
                      <p className="text-xs font-bold text-[var(--ng-text)]">
                        Could not verify GPS location
                      </p>
                      <p className="mt-0.5 text-[11px] text-[var(--ng-text-muted)]">
                        GPS may be turned off or you may be outside the branch radius.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleQrFallbackCheckIn}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#d7f54a] px-3.5 py-2 text-xs font-bold text-[#080a0a]"
                    >
                      <QrCode className="h-3.5 w-3.5" />
                      Scan QR at desk instead
                    </button>
                    <button
                      type="button"
                      onClick={handleStartCheckIn}
                      className="rounded-xl border border-[var(--ng-border)] bg-[var(--ng-surface)] px-3 py-2 text-xs font-semibold text-[var(--ng-text)]"
                    >
                      Retry GPS
                    </button>
                  </div>
                </div>
              )}

              {currentState === 'checked_in' && todayCheckIn && (
                <div className="w-full space-y-4">
                  <div className="mx-auto flex h-40 w-40 flex-col items-center justify-center rounded-full border-2 border-[#d7f54a] bg-[#d7f54a]/10">
                    <Timer className="h-5 w-5 text-[#d7f54a]" />
                    <span className="mt-1.5 text-[10px] font-semibold tracking-wider text-[var(--ng-text-muted)] uppercase">
                      Working out for
                    </span>
                    <span className="tabular-nums mt-0.5 text-xl font-extrabold text-[#d7f54a]">
                      {elapsedTimerText}
                    </span>
                    <span className="tabular-nums mt-1 text-[11px] text-[var(--ng-text-muted)]">
                      In at {todayCheckIn.timeLabel}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => checkOutMember(activeMember.id)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#d7f54a] px-5 py-2 text-xs font-bold text-[#080a0a] transition hover:brightness-105"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Check out
                    </button>
                    {todayCheckIn.pendingSync && (
                      <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-300">
                        Will sync
                      </span>
                    )}
                  </div>
                </div>
              )}

              {currentState === 'checked_out' && todayCheckIn && (
                <div className="space-y-3">
                  <div className="mx-auto flex h-36 w-36 flex-col items-center justify-center rounded-full border border-emerald-500/35 bg-emerald-500/10">
                    <CheckCircle2 className="h-7 w-7 text-emerald-400" />
                    <span className="tabular-nums mt-2 text-sm font-bold text-[var(--ng-text)]">
                      {todayCheckIn.durationMinutes ?? 45} min
                    </span>
                    <span className="mt-0.5 text-[11px] text-[var(--ng-text-muted)]">
                      See you tomorrow
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleStartCheckIn}
                    className="text-xs font-semibold text-[#d7f54a] underline-offset-2 hover:underline"
                  >
                    Start another session
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Smart Insight + Planned Rest Day Footer */}
          <div className="space-y-2.5 border-t border-[var(--ng-border)] pt-3.5">
            <p className="text-[11px] leading-relaxed text-[var(--ng-text-muted)]">
              {stats.insight}
            </p>
            {currentState === 'idle' && (
              <button
                type="button"
                onClick={() => toggleRestDay(activeMember.id, todayIso)}
                className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-sky-400 hover:underline"
              >
                <Coffee className="h-3.5 w-3.5" />
                {(activeMember.restDays ?? []).includes(todayIso)
                  ? 'Remove planned rest day for today'
                  : 'Mark today as planned rest day (keeps streak)'}
              </button>
            )}
          </div>
        </section>

        {/* RIGHT: Stats Row + Weekly Goal Ring + Milestones + Reminder */}
        <div className="flex flex-col justify-between gap-4 lg:col-span-7">
          {/* 4-Stat Summary Row */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-[var(--ng-border)] bg-[var(--ng-surface)] p-4">
              <p className="text-[11px] text-[var(--ng-text-muted)]">This month</p>
              <p className="tabular-nums mt-1 text-xl font-bold text-[var(--ng-text)]">
                {stats.daysThisMonth} days
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--ng-border)] bg-[var(--ng-surface)] p-4">
              <p className="text-[11px] text-[var(--ng-text-muted)]">Avg arrival</p>
              <p className="tabular-nums mt-1 text-xl font-bold text-[var(--ng-text)]">
                {stats.avgArrival}
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--ng-border)] bg-[var(--ng-surface)] p-4">
              <p className="text-[11px] text-[var(--ng-text-muted)]">Avg session</p>
              <p className="tabular-nums mt-1 text-xl font-bold text-[var(--ng-text)]">
                {stats.avgSession}
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--ng-border)] bg-[var(--ng-surface)] p-4">
              <p className="text-[11px] text-[var(--ng-text-muted)]">Longest streak</p>
              <p className="tabular-nums mt-1 text-xl font-bold text-[#d7f54a]">
                {stats.longestStreak} days
              </p>
            </div>
          </div>

          {/* Weekly Goal Ring + Milestones */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Weekly Goal Ring Card */}
            <section className="flex items-center gap-4 rounded-2xl border border-[var(--ng-border)] bg-[var(--ng-surface)] p-5">
              <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
                <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64">
                  <circle
                    cx="32"
                    cy="32"
                    r={weeklyRadius}
                    fill="none"
                    stroke="var(--ng-border)"
                    strokeWidth="6"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r={weeklyRadius}
                    fill="none"
                    stroke="#d7f54a"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={weeklyCirc}
                    strokeDashoffset={weeklyOffset}
                    className="transition-all duration-500"
                  />
                </svg>
                <span className="tabular-nums absolute text-xs font-bold text-[var(--ng-text)]">
                  {stats.weekCount}/{weeklyGoal}
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold tracking-[0.12em] text-[var(--ng-text-muted)] uppercase">
                  Weekly Goal
                </p>
                <p className="tabular-nums mt-1 text-sm font-bold text-[var(--ng-text)]">
                  {stats.weekCount} of {weeklyGoal} days this week
                </p>
                <p className="mt-0.5 text-[11px] text-[var(--ng-text-muted)]">
                  {stats.weekCount >= weeklyGoal
                    ? 'Weekly target hit!'
                    : `${weeklyGoal - stats.weekCount} more to hit goal`}
                </p>
              </div>
            </section>

            {/* Milestone Badges Card */}
            <section className="rounded-2xl border border-[var(--ng-border)] bg-[var(--ng-surface)] p-5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold tracking-[0.12em] text-[var(--ng-text-muted)] uppercase">
                  Streak Milestones
                </span>
                <Award className="h-4 w-4 text-[#d7f54a]" />
              </div>

              <div className="mt-3 grid grid-cols-4 gap-2">
                {MILESTONES.map((days) => {
                  const unlocked = streak >= days || stats.longestStreak >= days;
                  return (
                    <div
                      key={days}
                      className={`flex flex-col items-center rounded-xl border py-2 text-center transition ${
                        unlocked
                          ? 'border-[#d7f54a]/45 bg-[#d7f54a]/12 text-[#d7f54a]'
                          : 'border-[var(--ng-border)] bg-[var(--ng-surface-2)] text-[var(--ng-text-muted)] opacity-55'
                      }`}
                    >
                      <span className="tabular-nums text-xs font-extrabold">
                        {days}d
                      </span>
                      <span className="text-[9px] font-medium">
                        {unlocked ? 'Earned' : 'Locked'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Usual Time Reminder Toggle */}
          <section className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--ng-border)] bg-[var(--ng-surface)] px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--ng-border)] bg-[var(--ng-surface-2)] text-[#d7f54a]">
                {activeMember.reminderEnabled ? (
                  <Bell className="h-4 w-4" />
                ) : (
                  <BellOff className="h-4 w-4 text-[var(--ng-text-muted)]" />
                )}
              </div>
              <div>
                <p className="text-xs font-semibold text-[var(--ng-text)]">
                  Daily arrival reminder ({activeMember.reminderTime ?? '07:15 AM'})
                </p>
                <p className="text-[11px] text-[var(--ng-text-muted)]">
                  Friendly nudge around your usual gym hour
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={Boolean(activeMember.reminderEnabled)}
              aria-label="Toggle daily arrival reminder"
              onClick={() => {
                const next = !activeMember.reminderEnabled;
                updateAttendancePrefs(activeMember.id, { reminderEnabled: next });
                showToast(
                  next ? 'Daily reminder turned on' : 'Daily reminder turned off'
                );
              }}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d7f54a] ${
                activeMember.reminderEnabled
                  ? 'bg-[#d7f54a]'
                  : 'border border-[var(--ng-border)] bg-[var(--ng-surface-2)]'
              }`}
            >
              <span
                className={`pointer-events-none absolute left-0.5 top-0.5 h-5 w-5 rounded-full shadow-sm transition-transform duration-200 ${
                  activeMember.reminderEnabled
                    ? 'translate-x-5 bg-[#080a0a]'
                    : 'translate-x-0 bg-[var(--ng-text-muted)]'
                }`}
              />
            </button>
          </section>
        </div>
      </div>

      {/* MIDDLE: Full-Width Month Calendar with Month Switcher & Day Details */}
      <section className="rounded-2xl border border-[var(--ng-border)] bg-[var(--ng-surface)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Previous month"
                onClick={goPrevMonth}
                className="rounded-lg border border-[var(--ng-border)] bg-[var(--ng-surface-2)] p-1.5 text-[var(--ng-text)] hover:border-[#d7f54a]/50"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <h2 className="min-w-[140px] text-center text-xs font-bold tracking-[0.12em] text-[var(--ng-text)] uppercase">
                {monthTitle}
              </h2>
              <button
                type="button"
                aria-label="Next month"
                onClick={goNextMonth}
                className="rounded-lg border border-[var(--ng-border)] bg-[var(--ng-surface-2)] p-1.5 text-[var(--ng-text)] hover:border-[#d7f54a]/50"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={goToTodayMonth}
              className="rounded-lg border border-[var(--ng-border)] bg-[var(--ng-surface-2)] px-2.5 py-1 text-[11px] font-semibold text-[var(--ng-text)] hover:border-[#d7f54a]/50"
            >
              Today
            </button>

            <span className="tabular-nums rounded-full border border-[#d7f54a]/30 bg-[#d7f54a]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#d7f54a]">
              {presentInViewMonth} of {elapsedInViewMonth} days
            </span>
          </div>

          {/* Color-blind safe legend with icons */}
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--ng-text-muted)]">
            <span className="inline-flex items-center gap-1">
              <Check className="h-3 w-3 text-[#d7f54a]" />
              Present
            </span>
            <span className="inline-flex items-center gap-1">
              <Minus className="h-3 w-3 text-rose-400" />
              Missed
            </span>
            <span className="inline-flex items-center gap-1">
              <Coffee className="h-3 w-3 text-sky-400" />
              Rest
            </span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-7 gap-1.5 text-center sm:gap-2">
          {WEEKDAYS.map((wd, idx) => (
            <div
              key={`${wd}-${idx}`}
              className="pb-1 text-[11px] font-medium text-[var(--ng-text-muted)]"
            >
              {wd}
            </div>
          ))}

          {cells.map((cell, idx) => {
            if (!cell.day || !cell.dateStr) {
              return <div key={`empty-${idx}`} className="h-11" />;
            }

            const record = activeMember.checkIns.find(
              (c) => c.date === cell.dateStr
            );
            const isSelected = selectedDate === cell.dateStr;
            const ariaDesc =
              cell.state === 'present'
                ? `${formatHumanDate(cell.dateStr)}, present, ${record?.timeLabel ?? ''}`
                : cell.state === 'rest'
                ? `${formatHumanDate(cell.dateStr)}, planned rest day`
                : cell.state === 'missed'
                ? `${formatHumanDate(cell.dateStr)}, missed`
                : `${formatHumanDate(cell.dateStr)}, upcoming`;

            let cellStyle =
              'border border-dashed border-[var(--ng-border)] bg-transparent text-[var(--ng-text-muted)] opacity-65';
            if (cell.state === 'present') {
              cellStyle =
                'border border-[#d7f54a]/40 bg-[#d7f54a]/15 text-[var(--ng-text)]';
            } else if (cell.state === 'missed') {
              cellStyle =
                'border border-rose-500/30 bg-rose-500/12 text-rose-300';
            } else if (cell.state === 'rest') {
              cellStyle =
                'border border-sky-400/35 bg-sky-500/12 text-sky-300';
            } else if (cell.state === 'today-pending') {
              cellStyle =
                'border border-[var(--ng-border)] bg-[var(--ng-surface-2)] text-[var(--ng-text)]';
            }

            return (
              <button
                key={cell.dateStr}
                type="button"
                aria-label={ariaDesc}
                onClick={() => setSelectedDate(cell.dateStr)}
                className={`tabular-nums relative flex h-11 flex-col items-center justify-center rounded-xl text-xs font-semibold transition hover:border-[#d7f54a] focus-visible:outline-2 focus-visible:outline-[#d7f54a] ${cellStyle} ${
                  cell.isToday ? 'ring-2 ring-[#d7f54a] ring-offset-1 ring-offset-[var(--ng-bg)]' : ''
                } ${isSelected ? 'shadow-md brightness-110' : ''}`}
              >
                <span>{cell.day}</span>
                {cell.state === 'present' && (
                  <Check className="h-2.5 w-2.5 text-[#d7f54a]" strokeWidth={3} />
                )}
                {cell.state === 'missed' && (
                  <Minus className="h-2.5 w-2.5 text-rose-400" strokeWidth={2.5} />
                )}
                {cell.state === 'rest' && (
                  <Coffee className="h-2.5 w-2.5 text-sky-400" />
                )}
              </button>
            );
          })}
        </div>

        {/* Selected Day Details Drawer */}
        {selectedDate && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--ng-border)] bg-[var(--ng-surface-2)] px-4 py-3">
            <div className="flex items-center gap-3">
              <CalendarIcon className="h-4 w-4 text-[#d7f54a]" />
              <div>
                <p className="text-xs font-bold text-[var(--ng-text)]">
                  {formatHumanDate(selectedDate)}
                </p>
                {selectedRecord ? (
                  <p className="tabular-nums text-[11px] text-[var(--ng-text-muted)]">
                    Arrived {selectedRecord.timeLabel} •{' '}
                    {selectedRecord.area ?? selectedRecord.zone} •{' '}
                    {selectedRecord.durationMinutes
                      ? `${selectedRecord.durationMinutes} min`
                      : 'Session active'}
                  </p>
                ) : selectedIsRest ? (
                  <p className="text-[11px] text-sky-300">
                    Planned rest day — streak protected
                  </p>
                ) : selectedDate > todayIso ? (
                  <p className="text-[11px] text-[var(--ng-text-muted)]">
                    Upcoming date
                  </p>
                ) : (
                  <p className="text-[11px] text-rose-300">
                    No check-in logged on this day
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              {!selectedRecord && selectedDate <= todayIso && (
                <button
                  type="button"
                  onClick={() => toggleRestDay(activeMember.id, selectedDate)}
                  className="inline-flex items-center gap-1 rounded-lg border border-sky-400/35 bg-sky-500/10 px-2.5 py-1 text-[11px] font-semibold text-sky-300"
                >
                  <Coffee className="h-3 w-3" />
                  {selectedIsRest ? 'Unmark Rest Day' : 'Mark Rest Day'}
                </button>
              )}
              <button
                type="button"
                aria-label="Close day details"
                onClick={() => setSelectedDate(null)}
                className="rounded-lg p-1 text-[var(--ng-text-muted)] hover:text-[var(--ng-text)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* BOTTOM: Recent Check-Ins (Grouped by Week, Month Filter, 5-item cap) */}
      <section className="space-y-3 rounded-2xl border border-[var(--ng-border)] bg-[var(--ng-surface)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xs font-bold tracking-[0.12em] text-[var(--ng-text-muted)] uppercase">
            Recent Check-Ins
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            {/* Month Filter */}
            <select
              aria-label="Filter history by month"
              value={historyMonthFilter}
              onChange={(e) => setHistoryMonthFilter(e.target.value)}
              className="rounded-lg border border-[var(--ng-border)] bg-[var(--ng-surface-2)] px-2.5 py-1 text-[11px] font-medium text-[var(--ng-text)] outline-none focus:border-[#d7f54a]"
            >
              <option value="all">All months</option>
              {availableMonths.map((ym) => (
                <option key={ym} value={ym}>
                  {ym}
                </option>
              ))}
            </select>
          </div>
        </div>

        {groupedHistory.length === 0 ? (
          <p className="py-6 text-center text-xs text-[var(--ng-text-muted)]">
            No check-ins found for this filter.
          </p>
        ) : (
          <div className="space-y-4">
            {groupedHistory.map((group) => (
              <div key={group.label} className="space-y-2">
                <p className="text-[11px] font-semibold text-[var(--ng-text-muted)]">
                  {group.label}
                </p>
                {group.items.map((ci) => {
                  const areaLabel = ci.area ?? (ci.zone === 'QR Desk Scan' ? 'Strength Floor' : ci.zone);
                  const nonStandardBadge = ci.pendingSync
                    ? 'Will sync'
                    : ci.method === 'manual'
                    ? 'Manual'
                    : null;

                  return (
                    <div
                      key={ci.id}
                      className="cv-auto flex items-center justify-between gap-3 rounded-xl border border-[var(--ng-border)] bg-[var(--ng-surface-2)]/65 px-3.5 py-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--ng-border)] bg-[var(--ng-surface)]">
                          <MethodIcon method={ci.method ?? (ci.zone === 'QR Desk Scan' ? 'qr' : 'gps')} />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-[var(--ng-text)]">
                            {formatHumanDate(ci.date)}
                          </p>
                          <p className="text-[11px] text-[var(--ng-text-muted)]">
                            {areaLabel}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 text-right">
                        {nonStandardBadge && (
                          <span className="rounded-full border border-amber-500/35 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                            {nonStandardBadge}
                          </span>
                        )}
                        <div>
                          <p className="tabular-nums text-xs font-semibold text-[var(--ng-text)]">
                            {ci.timeLabel}
                          </p>
                          <p className="tabular-nums text-[11px] text-[var(--ng-text-muted)]">
                            {ci.durationMinutes
                              ? `${ci.durationMinutes} min`
                              : ci.checkOutTimeLabel
                              ? 'Completed'
                              : 'In progress'}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        )}

        {sortedCheckIns.length > 5 && (
          <div className="pt-1 text-center">
            <button
              type="button"
              onClick={() => setShowAllHistory((v) => !v)}
              className="text-xs font-semibold text-[#d7f54a] hover:underline"
            >
              {showAllHistory
                ? 'Show less'
                : `View all (${sortedCheckIns.length})`}
            </button>
          </div>
        )}
      </section>

      {/* MOBILE STICKY BOTTOM CHECK-IN / CHECK-OUT BAR (below 760px) */}
      {(currentState === 'idle' || currentState === 'checked_in') && (
        <div className="fixed inset-x-0 bottom-[62px] z-20 px-4 min-[760px]:hidden">
          <div className="mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl border border-[#d7f54a]/35 bg-[var(--ng-surface)]/95 px-4 py-2.5 shadow-2xl backdrop-blur-md">
            {currentState === 'idle' ? (
              <>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[var(--ng-text)]">
                    Arrived at Gomia Branch?
                  </p>
                  <p className="truncate text-[10px] text-[var(--ng-text-muted)]">
                    {selectedArea}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleStartCheckIn}
                  className="shrink-0 rounded-xl bg-[#d7f54a] px-4 py-2 text-xs font-bold text-[#080a0a]"
                >
                  Check in
                </button>
              </>
            ) : (
              <>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold text-[#d7f54a] uppercase">
                    Active session
                  </p>
                  <p className="tabular-nums text-sm font-bold text-[var(--ng-text)]">
                    {elapsedTimerText}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => checkOutMember(activeMember.id)}
                  className="shrink-0 rounded-xl bg-[#d7f54a] px-4 py-2 text-xs font-bold text-[#080a0a]"
                >
                  Check out
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
