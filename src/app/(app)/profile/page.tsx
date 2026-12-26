'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { LogOut, Save, Trash2, Upload } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  FITNESS_GOAL_OPTIONS,
  FITNESS_LEVEL_OPTIONS,
  TRAINER_PREF_OPTIONS,
} from '@/config/flexConfig';
import { PillButton } from '@/components/ui/PillButton';
import { Sheet } from '@/components/ui/Sheet';
import { Switch } from '@/components/ui/Switch';
import {
  CardSkeletonGrid,
  EmptyState,
  ErrorState,
} from '@/components/ui/StateViews';
import { WorkoutCard } from '@/components/workouts/WorkoutCard';
import {
  demoDeleteAccount,
  demoSignOut,
  demoUpdateProfile,
} from '@/data/demoStore';
import {
  flexKeys,
  useBookmarks,
  useProfile,
  useWorkouts,
} from '@/lib/queries/flexQueries';
import { createClient } from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { formatDistanceKm, formatWeight } from '@/lib/utils/flex';
import { profileUpdateSchema } from '@/lib/validations/flex';
import type {
  FitnessGoal,
  FitnessLevel,
  TrainerPreference,
  UnitSystem,
} from '@/types/database';

export default function ProfilePage() {
  const router = useRouter();
  const qc = useQueryClient();

  const profileQuery = useProfile();
  const bookmarksQuery = useBookmarks();
  const workoutsQuery = useWorkouts();

  const profile = profileQuery.data;
  const bookmarkedIds = new Set(bookmarksQuery.data ?? []);
  const savedWorkouts = (workoutsQuery.data ?? []).filter((w) =>
    bookmarkedIds.has(w.id)
  );

  const [fullName, setFullName] = useState('');
  const [unitSystem, setUnitSystem] = useState<UnitSystem>('metric');
  const [weeklyGoal, setWeeklyGoal] = useState(150);
  const [trainerPref, setTrainerPref] = useState<TrainerPreference>('any');
  const [goal, setGoal] = useState<FitnessGoal>('strength');
  const [level, setLevel] = useState<FitnessLevel>('beginner');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setFullName(profile.full_name);
    setUnitSystem(profile.unit_system);
    setWeeklyGoal(profile.weekly_goal_minutes);
    setTrainerPref(profile.trainer_preference);
    setGoal(profile.fitness_goal);
    setLevel(profile.fitness_level);
  }, [profile]);

  const updateMutation = useMutation({
    mutationFn: async () => {
      const parsed = profileUpdateSchema.safeParse({
        full_name: fullName,
        unit_system: unitSystem,
        weekly_goal_minutes: weeklyGoal,
        trainer_preference: trainerPref,
        fitness_goal: goal,
        fitness_level: level,
      });
      if (!parsed.success) {
        throw new Error(parsed.error.issues[0]?.message ?? 'Invalid profile values');
      }
      if (!profile) throw new Error('Sign in to update your profile.');

      if (!isSupabaseConfigured()) {
        demoUpdateProfile(parsed.data);
        return;
      }

      const supabase = createClient();
      const { error } = await supabase
        .from('profiles')
        .update(parsed.data)
        .eq('id', profile.id);
      if (error) throw error;
    },
    onSuccess: () => {
      setErrorMsg(null);
      setFeedback('Settings saved.');
      qc.invalidateQueries({ queryKey: flexKeys.profile });
    },
    onError: (err: Error) => {
      setFeedback(null);
      setErrorMsg(err.message);
    },
  });

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !profile) return;
    setErrorMsg(null);

    if (!isSupabaseConfigured()) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          demoUpdateProfile({ avatar_url: reader.result });
          qc.invalidateQueries({ queryKey: flexKeys.profile });
          setFeedback('Avatar updated.');
        }
      };
      reader.readAsDataURL(file);
      return;
    }

    const supabase = createClient();
    const ext = file.name.split('.').pop() || 'png';
    const path = `${profile.id}/avatar-${Date.now()}.${ext}`;

    const { error: uploadErr } = await supabase.storage
      .from('avatars')
      .upload(path, file, { upsert: true });
    if (uploadErr) {
      setErrorMsg(uploadErr.message);
      return;
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from('avatars').getPublicUrl(path);

    const { error: updateErr } = await supabase
      .from('profiles')
      .update({ avatar_url: publicUrl })
      .eq('id', profile.id);
    if (updateErr) {
      setErrorMsg(updateErr.message);
      return;
    }
    qc.invalidateQueries({ queryKey: flexKeys.profile });
    setFeedback('Avatar updated.');
  };

  const deleteAccountMutation = useMutation({
    mutationFn: async () => {
      if (!isSupabaseConfigured()) {
        demoDeleteAccount();
        return;
      }
      const res = await fetch('/api/account/delete', { method: 'DELETE' });
      const body = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(body.error ?? 'Failed to delete account');
      const supabase = createClient();
      await supabase.auth.signOut();
    },
    onSuccess: () => {
      router.push('/onboarding');
      router.refresh();
    },
    onError: (err: Error) => {
      setErrorMsg(err.message);
    },
  });

  const handleSignOut = async () => {
    if (!isSupabaseConfigured()) {
      demoSignOut();
      qc.invalidateQueries({ queryKey: flexKeys.profile });
      router.push('/login');
      return;
    }
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };

  if (profileQuery.isLoading) {
    return <CardSkeletonGrid count={2} />;
  }

  if (profileQuery.isError) {
    return (
      <ErrorState
        message={profileQuery.error.message}
        onRetry={() => profileQuery.refetch()}
      />
    );
  }

  return (
    <div className="animate-flex-enter space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[#D3A6F7] uppercase">
            Account &amp; Preferences
          </p>
          <h1 className="font-heading mt-1 text-3xl font-extrabold text-white">
            Profile &amp; Settings
          </h1>
        </div>
        <PillButton variant="secondary" size="sm" onClick={handleSignOut}>
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Sign out
        </PillButton>
      </div>

      {/* Profile & Preferences (Apple Grouped Inset Lists) */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          updateMutation.mutate();
        }}
        className="space-y-6"
      >
        {/* Account Header Card */}
        <section className="flex-card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border border-white/15 bg-gradient-to-br from-[#D3A6F7] to-[#356BF0] text-lg font-bold text-white">
                {profile?.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={profile.full_name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  (profile?.full_name || 'FL').slice(0, 2).toUpperCase()
                )}
              </div>
              <div>
                <h2 className="font-heading text-xl font-bold text-white">
                  {profile?.full_name ?? 'Guest Athlete'}
                </h2>
                <p className="text-xs text-[#A9A8B0]">{profile?.email}</p>
              </div>
            </div>

            <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-white/10 bg-[#1C1B1D] px-4 text-xs font-semibold text-white transition hover:border-[#356BF0]">
              <Upload className="h-3.5 w-3.5 text-[#7AA2FF]" aria-hidden="true" />
              Change Photo
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                className="sr-only"
              />
            </label>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mt-4 rounded-2xl border border-[#E6197F]/40 bg-[#E6197F]/15 px-4 py-3 text-xs text-[#FF90C2]"
            >
              {errorMsg}
            </div>
          )}
          {feedback && (
            <div
              role="status"
              className="mt-4 rounded-2xl border border-[#22D3EE]/35 bg-[#22D3EE]/10 px-4 py-3 text-xs text-[#8CEBFF]"
            >
              {feedback}
            </div>
          )}
        </section>

        {/* Grouped List: Profile & Training */}
        <div>
          <p className="px-4 pb-2 text-xs font-semibold tracking-wider text-[#A9A8B0] uppercase">
            Training Profile
          </p>
          <div className="flex-grouped-list">
            <label htmlFor="profile-name" className="flex-list-row">
              <span className="text-sm font-medium text-white">Full Name</span>
              <input
                id="profile-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="min-h-[44px] w-48 rounded-xl bg-[#1C1B1D] px-3 text-right text-sm text-white focus:outline-none sm:w-64"
              />
            </label>

            <label htmlFor="profile-weekly-goal" className="flex-list-row">
              <span className="text-sm font-medium text-white">
                Weekly Goal (min)
              </span>
              <input
                id="profile-weekly-goal"
                type="number"
                min={30}
                max={1200}
                value={weeklyGoal}
                onChange={(e) => setWeeklyGoal(Number(e.target.value))}
                className="min-h-[44px] w-28 rounded-xl bg-[#1C1B1D] px-3 text-right text-sm text-white tabular-nums focus:outline-none"
              />
            </label>

            <label htmlFor="profile-trainer" className="flex-list-row">
              <span className="text-sm font-medium text-white">
                Trainer Preference
              </span>
              <select
                id="profile-trainer"
                value={trainerPref}
                onChange={(e) =>
                  setTrainerPref(e.target.value as TrainerPreference)
                }
                className="min-h-[44px] rounded-xl bg-[#1C1B1D] px-3 text-sm text-[#7AA2FF] focus:outline-none"
              >
                {TRAINER_PREF_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>

            <label htmlFor="profile-goal" className="flex-list-row">
              <span className="text-sm font-medium text-white">Primary Goal</span>
              <select
                id="profile-goal"
                value={goal}
                onChange={(e) => setGoal(e.target.value as FitnessGoal)}
                className="min-h-[44px] rounded-xl bg-[#1C1B1D] px-3 text-sm text-[#7AA2FF] focus:outline-none"
              >
                {FITNESS_GOAL_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>

            <label htmlFor="profile-level" className="flex-list-row">
              <span className="text-sm font-medium text-white">
                Fitness Level
              </span>
              <select
                id="profile-level"
                value={level}
                onChange={(e) => setLevel(e.target.value as FitnessLevel)}
                className="min-h-[44px] rounded-xl bg-[#1C1B1D] px-3 text-sm text-[#7AA2FF] focus:outline-none"
              >
                {FITNESS_LEVEL_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex-list-row">
              <div>
                <p className="text-sm font-medium text-white">Imperial Units</p>
                <p className="text-xs text-[#A9A8B0]">
                  {formatWeight(70, unitSystem)} • {formatDistanceKm(5, unitSystem)}
                </p>
              </div>
              <Switch
                checked={unitSystem === 'imperial'}
                onChange={(checked) =>
                  setUnitSystem(checked ? 'imperial' : 'metric')
                }
                ariaLabel="Toggle Imperial units"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <PillButton type="submit" loading={updateMutation.isPending}>
            <Save className="h-4 w-4" aria-hidden="true" />
            Save Changes
          </PillButton>
        </div>
      </form>

      {/* Saved Workouts */}
      <section className="space-y-4">
        <h2 className="font-heading text-xl font-extrabold text-white">
          Saved Workouts ({savedWorkouts.length})
        </h2>
        {savedWorkouts.length === 0 ? (
          <EmptyState
            title="No saved workouts"
            description="Tap the bookmark icon on any workout card to save it here."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {savedWorkouts.map((w) => (
              <WorkoutCard key={w.id} workout={w} isBookmarked />
            ))}
          </div>
        )}
      </section>

      {/* Danger Zone: Delete Account */}
      <section className="rounded-[24px] border border-[#E6197F]/35 bg-[#E6197F]/10 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-heading text-lg font-bold text-white">
              Delete Account
            </h2>
            <p className="mt-1 text-xs text-[#A9A8B0]">
              Permanently deletes your profile, saved workouts, and workout logs.
            </p>
          </div>

          <PillButton
            variant="danger"
            size="sm"
            onClick={() => setConfirmDelete(true)}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Delete Account
          </PillButton>
        </div>
      </section>

      {/* Confirmation Sheet (sheets.md + feedback.md) */}
      <Sheet
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="Delete Your Account?"
        subtitle="Permanent Action"
        footer={
          <>
            <PillButton
              variant="secondary"
              size="sm"
              onClick={() => setConfirmDelete(false)}
            >
              Cancel
            </PillButton>
            <PillButton
              variant="danger"
              size="sm"
              loading={deleteAccountMutation.isPending}
              onClick={() => deleteAccountMutation.mutate()}
            >
              Delete Account
            </PillButton>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-[#A9A8B0]">
          This removes your profile, workout history, saved bookmarks, and
          program enrolments permanently. This action cannot be undone.
        </p>
      </Sheet>
    </div>
  );
}
