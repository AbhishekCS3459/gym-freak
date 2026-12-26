import { redirect } from 'next/navigation';
import { SwipeableOnboarding } from '@/components/onboarding/SwipeableOnboarding';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export default async function RootEntryPage() {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createServerSupabaseClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('onboarding_completed')
          .eq('id', user.id)
          .single();

        redirect(profile?.onboarding_completed ? '/home' : '/personalise');
      }
    } catch {
      // Fall through to onboarding when unauthenticated
    }
  }

  return <SwipeableOnboarding />;
}
