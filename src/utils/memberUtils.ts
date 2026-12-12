import type { Member } from '../types/gym';
import { addDays, diffDays } from '../data/seedData';

export interface MemberStatusInfo {
  label: string;
  tone: 'emerald' | 'amber' | 'rose' | 'neutral';
  daysLeft: number | null;
  isActive: boolean;
  isExpiringSoon: boolean;
  isExpired: boolean;
}

export function getMemberStatus(member: Member, todayIso: string): MemberStatusInfo {
  if (!member.planName || !member.planEndsAt) {
    return {
      label: 'No plan',
      tone: 'neutral',
      daysLeft: null,
      isActive: false,
      isExpiringSoon: false,
      isExpired: false,
    };
  }

  const daysLeft = diffDays(todayIso, member.planEndsAt);

  if (daysLeft < 0) {
    return {
      label: 'Overdue • expired',
      tone: 'rose',
      daysLeft,
      isActive: false,
      isExpiringSoon: false,
      isExpired: true,
    };
  }

  if (daysLeft <= 7) {
    return {
      label: `Expiring in ${daysLeft}d`,
      tone: 'amber',
      daysLeft,
      isActive: true,
      isExpiringSoon: true,
      isExpired: false,
    };
  }

  return {
    label: 'Paid • active',
    tone: 'emerald',
    daysLeft,
    isActive: true,
    isExpiringSoon: false,
    isExpired: false,
  };
}

export function isCheckedInToday(member: Member, todayIso: string): boolean {
  return member.checkIns.some((c) => c.date === todayIso);
}

export function getTodayCheckIn(member: Member, todayIso: string) {
  return member.checkIns.find((c) => c.date === todayIso) ?? null;
}

export function getMemberStreak(member: Member, todayIso: string): number {
  const dates = new Set(member.checkIns.map((c) => c.date));
  const restDates = new Set(member.restDays ?? []);
  if (dates.size === 0) return 0;

  let cursor =
    dates.has(todayIso) || restDates.has(todayIso)
      ? todayIso
      : addDays(todayIso, -1);

  if (!dates.has(cursor) && !restDates.has(cursor)) return 0;

  let streak = 0;
  let guard = 0;
  while ((dates.has(cursor) || restDates.has(cursor)) && guard < 365) {
    if (dates.has(cursor)) {
      streak += 1;
    }
    cursor = addDays(cursor, -1);
    guard += 1;
  }
  return streak;
}

export function formatPhoneDisplay(phone: string): string {
  const clean = phone.replace(/\D/g, '');
  if (clean.length === 10) {
    return `+91 ${clean.slice(0, 5)} ${clean.slice(5)}`;
  }
  return phone;
}

export function formatHumanDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatCheckInLabel(dateStr: string, todayIso: string): string {
  const diff = diffDays(dateStr, todayIso);
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const dayMonth = dt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  if (diff === 0) return `Today, ${dayMonth}`;
  if (diff === 1) return `Yesterday, ${dayMonth}`;
  const weekday = dt.toLocaleDateString('en-US', { weekday: 'short' });
  return `${weekday}, ${dayMonth}`;
}

export function calculateBmi(weightKg: number, heightCm: number): string {
  if (!weightKg || !heightCm) return '—';
  const heightM = heightCm / 100;
  return (weightKg / (heightM * heightM)).toFixed(1);
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export interface CalendarCell {
  day: number | null;
  dateStr: string | null;
  isToday: boolean;
  state: 'empty' | 'present' | 'missed' | 'rest' | 'today-pending' | 'future';
}

export function buildMonthCalendar(
  member: Member,
  todayIso: string,
  targetYear?: number,
  targetMonth?: number
): {
  monthTitle: string;
  year: number;
  month: number;
  cells: CalendarCell[];
} {
  const [ty, tm] = todayIso.split('-').map(Number);
  const y = targetYear ?? ty;
  const m = targetMonth ?? tm;

  const firstOfMonth = new Date(y, m - 1, 1);
  const monthTitle = firstOfMonth
    .toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    .toUpperCase();

  // Monday = 0, ..., Sunday = 6
  const startOffset = (firstOfMonth.getDay() + 6) % 7;
  const daysInMonth = new Date(y, m, 0).getDate();
  const presentDates = new Set(member.checkIns.map((c) => c.date));
  const restDates = new Set(member.restDays ?? []);

  const cells: CalendarCell[] = [];
  for (let i = 0; i < startOffset; i++) {
    cells.push({ day: null, dateStr: null, isToday: false, state: 'empty' });
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${y}-${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const isToday = dateStr === todayIso;
    if (presentDates.has(dateStr)) {
      cells.push({ day, dateStr, isToday, state: 'present' });
    } else if (restDates.has(dateStr)) {
      cells.push({ day, dateStr, isToday, state: 'rest' });
    } else if (isToday) {
      cells.push({ day, dateStr, isToday, state: 'today-pending' });
    } else if (dateStr < todayIso) {
      cells.push({ day, dateStr, isToday, state: 'missed' });
    } else {
      cells.push({ day, dateStr, isToday, state: 'future' });
    }
  }

  return { monthTitle, year: y, month: m, cells };
}
