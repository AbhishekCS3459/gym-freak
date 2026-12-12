'use client';

import { CalendarCheck2, Home, User, Utensils } from 'lucide-react';
import type { MemberTab } from '../types/gym';

interface BottomNavProps {
  activeTab: MemberTab;
  onChange: (tab: MemberTab) => void;
}

const TABS: { id: MemberTab; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'attendance', label: 'Attendance', icon: CalendarCheck2 },
  { id: 'diet', label: 'Diet', icon: Utensils },
  { id: 'profile', label: 'Profile', icon: User },
];

export function BottomNav({ activeTab, onChange }: BottomNavProps) {
  return (
    <nav
      aria-label="Mobile member navigation"
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-[var(--ng-border)] bg-[var(--ng-bg)]/95 backdrop-blur-xl pb-safe min-[760px]:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-4 px-2 py-1.5">
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              className={`relative flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 transition focus-visible:outline-2 focus-visible:outline-[#d7f54a] ${
                active
                  ? 'text-[#d7f54a]'
                  : 'text-[var(--ng-text-muted)] hover:text-[var(--ng-text)]'
              }`}
            >
              {active && (
                <span className="absolute -top-1.5 h-0.5 w-8 rounded-full bg-[#d7f54a]" />
              )}
              <Icon className="h-[19px] w-[19px]" strokeWidth={active ? 2.3 : 1.75} />
              <span className="text-[11px] font-medium tracking-tight">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
