import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import type { Profile } from '@/types/database';

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  let profile: Profile | null = null;

  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) redirect('/login?redirectTo=/admin');

    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    profile = (data as Profile) ?? null;
    if (profile?.role !== 'admin') {
      redirect('/home');
    }
  }

  return <AppShell profile={profile}>{children}</AppShell>;
}
