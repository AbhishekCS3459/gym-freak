'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Activity,
  BarChart3,
  CalendarCheck2,
  Dumbbell,
  Home,
  LayoutGrid,
  ShieldCheck,
  User,
  Users,
} from 'lucide-react';
import type { ReactNode } from 'react';
import type { Profile } from '@/types/database';
import { FlexLogo } from '../ui/FlexLogo';

const PRIMARY_NAV = [
  { href: '/home', label: 'Home', icon: Home },
  { href: '/workouts', label: 'Workout', icon: Dumbbell },
  { href: '/activity', label: 'Activity', icon: Activity },
  { href: '/programs', label: 'Programs', icon: CalendarCheck2 },
] as const;

const SECONDARY_NAV = [
  { href: '/trainers', label: 'Trainers', icon: Users },
  { href: '/profile', label: 'Profile', icon: User },
] as const;

interface AppShellProps {
  profile?: Profile | null;
  children: ReactNode;
}

export function AppShell({ profile, children }: AppShellProps) {
  const pathname = usePathname();
  const isAdmin = profile?.role === 'admin';
  const initials = (profile?.full_name || 'FL')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex min-h-screen bg-[#1C1B1D] text-white">
      {/* Tablet & Desktop Left Sidebar (900px+ split per Apple Web Build Track) */}
      <aside className="flex-liquid-glass sticky top-0 hidden h-screen w-[260px] shrink-0 flex-col rounded-none border-t-0 border-b-0 border-l-0 border-r-[0.5px] border-r-[var(--flex-separator)] px-4 py-6 min-[900px]:flex">
        <Link
          href="/home"
          className="inline-flex min-h-[44px] items-center px-2"
        >
          <FlexLogo size="md" />
        </Link>

        <nav aria-label="Main navigation" className="mt-6 flex-1 space-y-1">
          {[...PRIMARY_NAV, ...SECONDARY_NAV].map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-[44px] items-center gap-3 rounded-[12px] px-3 py-2 text-[15px] transition-colors duration-150 ${
                  active
                    ? 'bg-white/[0.12] font-semibold text-[#7AA2FF]'
                    : 'font-normal text-white hover:bg-white/[0.06]'
                }`}
              >
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                <span>{label}</span>
              </Link>
            );
          })}

          {isAdmin && (
            <Link
              href="/admin"
              aria-current={pathname.startsWith('/admin') ? 'page' : undefined}
              className={`mt-4 flex min-h-[44px] items-center gap-3 rounded-[12px] px-3 py-2 text-[15px] font-semibold transition-colors ${
                pathname.startsWith('/admin')
                  ? 'bg-[#C9126D] text-white'
                  : 'border border-white/[0.08] text-[#D3A6F7] hover:bg-white/[0.06]'
              }`}
            >
              <ShieldCheck className="h-[18px] w-[18px]" aria-hidden="true" />
              <span>Admin Studio</span>
            </Link>
          )}
        </nav>

        {/* Sidebar Profile Card */}
        <Link
          href="/profile"
          className="mt-6 flex min-h-[44px] items-center gap-3 rounded-[16px] border border-white/[0.08] bg-[#2C2B2F] p-3 transition hover:border-[#356BF0]/50"
        >
          {profile?.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt={profile.full_name}
              className="h-10 w-10 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#D3A6F7] to-[#356BF0] text-xs font-bold text-white">
              {initials}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-white">
              {profile?.full_name ?? 'Athlete'}
            </p>
            <p className="flex items-center gap-1 text-xs text-[#A9A8B0]">
              <BarChart3 className="h-3 w-3 text-[#7AA2FF]" aria-hidden="true" />
              <span>{profile?.current_streak ?? 0} day streak</span>
            </p>
          </div>
        </Link>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col pb-[calc(env(safe-area-inset-bottom)+96px)] min-[900px]:pb-10">
        {/* Mobile Liquid Glass Sticky Top Toolbar */}
        <header className="flex-liquid-glass sticky top-0 z-30 flex min-h-[52px] items-center justify-between rounded-none border-t-0 border-r-0 border-l-0 border-b-[0.5px] border-b-[var(--flex-separator)] px-4 py-2 pt-safe min-[900px]:hidden">
          <Link
            href="/trainers"
            aria-label="Browse trainers"
            className="flex h-11 w-11 items-center justify-center rounded-full text-white transition hover:bg-white/[0.08] active:scale-[0.97]"
          >
            <LayoutGrid className="h-5 w-5" aria-hidden="true" />
          </Link>

          <Link
            href="/home"
            aria-label="Flex Home"
            className="flex min-h-[44px] items-center px-2"
          >
            <FlexLogo size="sm" />
          </Link>

          <div className="flex items-center gap-1.5">
            {isAdmin && (
              <Link
                href="/admin"
                aria-label="Open Admin Studio"
                className="flex h-11 w-11 items-center justify-center rounded-full text-[#D3A6F7] transition hover:bg-white/[0.08] active:scale-[0.97]"
              >
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </Link>
            )}
            <Link
              href="/profile"
              aria-label="Open profile and settings"
              className="flex h-11 w-11 items-center justify-center rounded-full"
            >
              <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-white/15 bg-gradient-to-br from-[#D3A6F7] to-[#356BF0] text-xs font-bold text-white">
                {profile?.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={profile.full_name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  initials
                )}
              </span>
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-4 sm:px-6 min-[900px]:px-8 min-[900px]:pt-8">
          {children}
        </main>
      </div>

      {/* Mobile Floating Liquid Glass Tab Bar */}
      <nav
        aria-label="Mobile bottom navigation"
        className="flex-liquid-glass fixed bottom-[calc(env(safe-area-inset-bottom)+8px)] left-1/2 z-40 w-[min(92vw,360px)] -translate-x-1/2 rounded-[28px] p-1 min-[900px]:hidden"
      >
        <ul className="grid w-full grid-cols-4 gap-1">
          {PRIMARY_NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-0.5 rounded-[18px] py-1 text-[11px] font-medium transition-colors duration-150 ${
                    active
                      ? 'bg-white/[0.1] text-[#7AA2FF]'
                      : 'text-[#A9A8B0] hover:text-white'
                  }`}
                >
                  <Icon
                    className="h-[19px] w-[19px]"
                    strokeWidth={active ? 2.4 : 1.9}
                    aria-hidden="true"
                  />
                  <span>{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
