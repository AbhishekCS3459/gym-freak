'use client';

import { Suspense, lazy, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useGym } from '../../context/GymContext';
import { usePwaInstall } from '../../hooks/usePwaInstall';
import { BrandHeader } from '../../components/BrandHeader';
import { BottomNav } from '../../components/BottomNav';
import { PwaInstallBanner } from '../../components/PwaInstallBanner';
import type { MemberTab } from '../../types/gym';

const MemberHome = lazy(() =>
  import('../../components/MemberHome').then((m) => ({ default: m.MemberHome }))
);
const MemberAttendance = lazy(() =>
  import('../../components/MemberAttendance').then((m) => ({
    default: m.MemberAttendance,
  }))
);
const MemberDiet = lazy(() =>
  import('../../components/MemberDiet').then((m) => ({ default: m.MemberDiet }))
);
const MemberProfile = lazy(() =>
  import('../../components/MemberProfile').then((m) => ({
    default: m.MemberProfile,
  }))
);
const MemberQrPassModal = lazy(() =>
  import('../../components/MemberQrPassModal').then((m) => ({
    default: m.MemberQrPassModal,
  }))
);

function ViewFallback() {
  return (
    <div className="mx-auto max-w-6xl space-y-4 px-4 pt-6 sm:px-6">
      <div className="h-8 w-44 animate-pulse rounded-xl bg-white/[0.06]" />
      <div className="h-44 w-full animate-pulse rounded-2xl bg-white/[0.04]" />
      <div className="h-32 w-full animate-pulse rounded-2xl bg-white/[0.04]" />
    </div>
  );
}

function MemberAppContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { activeTab, activeMember, todayIso, setActiveTab, signOut } = useGym();
  const pwa = usePwaInstall();
  const [showPass, setShowPass] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    const validTabs: MemberTab[] = ['home', 'attendance', 'diet', 'profile'];
    if (tabParam && validTabs.includes(tabParam as MemberTab)) {
      setActiveTab(tabParam as MemberTab);
    }
  }, [searchParams, setActiveTab]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('ng_gomia_theme');
      if (saved === 'light' || saved === 'dark') {
        setTheme(saved);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem('ng_gomia_theme', next);
      } catch {
        // ignore
      }
      return next;
    });
  };

  return (
    <div
      data-theme={theme}
      className="studio-canvas min-h-screen text-[var(--ng-text)] transition-colors duration-200"
    >
      <BrandHeader
        activeTab={activeTab}
        activeMember={activeMember}
        theme={theme}
        onToggleTheme={toggleTheme}
        onChangeTab={setActiveTab}
        onOpenManager={() => router.push('/manager')}
        onOpenWebsite={() => router.push('/')}
        onOpenPass={() => setShowPass(true)}
        onSignOut={signOut}
        pwa={pwa}
      />

      <div className="mx-auto max-w-6xl">
        {/* Keep modal-only so Install App never duplicates in the header + banner */}
        <PwaInstallBanner pwa={pwa} modalOnly />

        <Suspense fallback={<ViewFallback />}>
          <main>
            {activeTab === 'home' && <MemberHome />}
            {activeTab === 'attendance' && <MemberAttendance />}
            {activeTab === 'diet' && <MemberDiet />}
            {activeTab === 'profile' && (
              <MemberProfile pwa={pwa} onOpenPass={() => setShowPass(true)} />
            )}
          </main>

          {showPass && (
            <MemberQrPassModal
              member={activeMember}
              todayIso={todayIso}
              onClose={() => setShowPass(false)}
            />
          )}
        </Suspense>
      </div>

      <BottomNav activeTab={activeTab} onChange={setActiveTab} />
    </div>
  );
}

export default function MemberAppPage() {
  return (
    <Suspense fallback={<ViewFallback />}>
      <MemberAppContent />
    </Suspense>
  );
}
