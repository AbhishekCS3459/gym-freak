'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CalendarCheck2,
  Download,
  Home,
  LogOut,
  Moon,
  QrCode,
  ShieldCheck,
  Sun,
  User,
  Utensils,
  WifiOff,
} from 'lucide-react';
import type { PwaInstallState } from '../hooks/usePwaInstall';
import type { Member, MemberTab } from '../types/gym';
import { getInitials } from '../utils/memberUtils';

interface BrandHeaderProps {
  activeTab: MemberTab;
  activeMember: Member;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onChangeTab: (tab: MemberTab) => void;
  onOpenManager: () => void;
  onOpenWebsite: () => void;
  onOpenPass: () => void;
  onSignOut: () => void;
  pwa: PwaInstallState;
}

const DESKTOP_TABS: { id: MemberTab; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'attendance', label: 'Attendance', icon: CalendarCheck2 },
  { id: 'diet', label: 'Diet Plan', icon: Utensils },
  { id: 'profile', label: 'Profile', icon: User },
];

export function BrandHeader({
  activeTab,
  activeMember,
  theme,
  onToggleTheme,
  onChangeTab,
  onOpenManager,
  onOpenWebsite,
  onOpenPass,
  onSignOut,
  pwa,
}: BrandHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    const onClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('mousedown', onClickOutside);
    };
  }, [menuOpen]);

  const isManager = activeMember.role === 'manager';

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--ng-border)] bg-[var(--ng-bg)]/90 backdrop-blur-xl pt-safe">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Left Brand */}
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={() => onChangeTab('home')}
            className="flex items-center gap-2.5 rounded-lg text-left transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d7f54a]"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#d7f54a] text-xs font-extrabold tracking-tight text-[#080a0a]">
              NG
            </div>
            <div className="min-w-0">
              <span className="block truncate text-[11px] font-bold tracking-[0.14em] text-[var(--ng-text)] uppercase sm:text-xs">
                National Gym Gomia
              </span>
              <span className="hidden text-[10px] font-medium text-[var(--ng-text-muted)] sm:block">
                Member Portal • Gomia Branch
              </span>
            </div>
          </button>

          {!pwa.isOnline && (
            <span
              title="Running offline from cached PWA"
              className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-300"
            >
              <WifiOff className="h-3 w-3" />
              Offline
            </span>
          )}
        </div>

        {/* Center Nav Tabs (hidden below 760px) */}
        <nav
          aria-label="Primary member navigation"
          className="hidden items-center gap-1 rounded-full border border-[var(--ng-border)] bg-[var(--ng-surface)] p-1 min-[760px]:flex"
        >
          {DESKTOP_TABS.map(({ id, label }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onChangeTab(id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d7f54a] ${
                  active
                    ? 'bg-[#d7f54a] text-[#080a0a]'
                    : 'text-[var(--ng-text-muted)] hover:text-[var(--ng-text)]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </nav>

        {/* Right: Single ID Pass Button + Avatar Dropdown */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenPass}
            aria-label="Open ID Pass QR modal"
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--ng-border)] bg-[var(--ng-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--ng-text)] transition hover:border-[#d7f54a]/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d7f54a]"
          >
            <QrCode className="h-3.5 w-3.5 text-[#d7f54a]" />
            <span>ID Pass</span>
          </button>

          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Open account menu"
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#d7f54a] to-emerald-400 text-[11px] font-extrabold text-[#080a0a] transition hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d7f54a]"
            >
              {getInitials(activeMember.name)}
            </button>

            {menuOpen && (
              <div
                role="menu"
                aria-label="Member options"
                className="animate-view-enter absolute right-0 mt-2 w-56 origin-top-right rounded-2xl border border-[var(--ng-border)] bg-[var(--ng-surface)] p-1.5 shadow-2xl"
              >
                <div className="border-b border-[var(--ng-border)] px-3 py-2">
                  <p className="truncate text-xs font-bold text-[var(--ng-text)]">
                    {activeMember.name}
                  </p>
                  <p className="tabular-nums text-[11px] text-[var(--ng-text-muted)]">
                    #{activeMember.code}
                  </p>
                </div>

                {!pwa.isStandalone && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      void pwa.triggerInstall();
                    }}
                    className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-[var(--ng-text)] transition hover:bg-[var(--ng-surface-2)]"
                  >
                    <Download className="h-3.5 w-3.5 text-[#d7f54a]" />
                    <span>Install App</span>
                  </button>
                )}

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onChangeTab('profile');
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-[var(--ng-text)] transition hover:bg-[var(--ng-surface-2)]"
                >
                  <User className="h-3.5 w-3.5 text-[var(--ng-text-muted)]" />
                  <span>Profile &amp; membership</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onToggleTheme();
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-[var(--ng-text)] transition hover:bg-[var(--ng-surface-2)]"
                >
                  {theme === 'dark' ? (
                    <Sun className="h-3.5 w-3.5 text-[#d7f54a]" />
                  ) : (
                    <Moon className="h-3.5 w-3.5 text-[var(--ng-text-muted)]" />
                  )}
                  <span>{theme === 'dark' ? 'Light theme' : 'Dark theme'}</span>
                </button>

                {isManager && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenManager();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#d7f54a] transition hover:bg-[var(--ng-surface-2)]"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Manager View</span>
                  </button>
                )}

                <div className="my-1 border-t border-[var(--ng-border)]" />

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenWebsite();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-[var(--ng-text-muted)] transition hover:bg-[var(--ng-surface-2)] hover:text-[var(--ng-text)]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Back to Website</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onSignOut();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-rose-400 transition hover:bg-rose-500/10"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
