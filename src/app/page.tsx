'use client';

import { useRouter } from 'next/navigation';
import { LandingPage } from '../components/landing/LandingPage';
import { usePwaInstall } from '../hooks/usePwaInstall';

export default function HomePage() {
  const router = useRouter();
  const pwa = usePwaInstall();

  return (
    <LandingPage
      onMemberLogin={() => router.push('/login')}
      pwa={pwa}
    />
  );
}
