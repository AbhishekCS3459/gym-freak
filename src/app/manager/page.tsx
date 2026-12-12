'use client';

import { ManagerDashboard } from '../../components/ManagerDashboard';
import { usePwaInstall } from '../../hooks/usePwaInstall';

export default function ManagerPage() {
  const pwa = usePwaInstall();
  return <ManagerDashboard pwa={pwa} />;
}
