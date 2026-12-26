'use client';

import type { ReactNode } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { useProfile } from '@/lib/queries/flexQueries';

export default function AuthenticatedAppLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { data: profile } = useProfile();

  return <AppShell profile={profile}>{children}</AppShell>;
}
