'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { Check, ChevronLeft } from 'lucide-react';
import { useState } from 'react';
import {
  FITNESS_GOAL_OPTIONS,
  FITNESS_LEVEL_OPTIONS,
  TRAINER_PREF_OPTIONS,
} from '@/config/flexConfig';
import { PillButton } from '@/components/ui/PillButton';
import { demoUpdateProfile } from '@/data/demoStore';
import { flexKeys } from '@/lib/queries/flexQueries';
import { createClient } from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { personalisationSchema } from '@/lib/validations/flex';
import type {
  FitnessGoal,
  FitnessLevel,
  TrainerPreference,
} from '@/types/database';

export function PersonaliseWizard() {
  const router = useRouter();
  const qc = useQueryClient();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [trainerPref, setTrainerPref] = useState<TrainerPreference>('female');
  const [fitnessGoal, setFitnessGoal] = useState<FitnessGoal>('strength');
  const [fitnessLevel, setFitnessLevel] = useState<FitnessLevel>('beginner');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const parsed = personalisationSchema.safeParse({
        trainer_preference: trainerPref,
        fitness_goal: fitnessGoal,
        fitness_level: fitnessLevel,
      });
      if (!parsed.success) {
        throw new Error(parsed.error.issues[0]?.message ?? 'Invalid selection');
      }

      if (!isSupabaseConfigured()) {
        demoUpdateProfile({
          ...parsed.data,
          onboarding_completed: true,
        });
        return;
      }

      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error('Please sign in to save your preferences.');

      const { error } = await supabase
        .from('profiles')
        .update({
          ...parsed.data,
          onboarding_completed: true,
        })
        .eq('id', user.id);

      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: flexKeys.profile });
      router.push('/home');
    },
    onError: (err: Error) => {
      setErrorMsg(err.message);
    },
  });

  const handleNext = () => {
    setErrorMsg(null);
    if (step < 3) {
      setStep((s) => (s + 1) as 1 | 2 | 3);
    } else {
      saveMutation.mutate();
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-8rem)] overflow-hidden rounded-[28px] border border-white/10">
      {/* Studio Pink / Blue Athlete Backdrop */}
      <img
        src="/images/flex/personalise-hero.jpg"
        alt="Studio athlete lifting barbell overhead under pink and blue lighting"
        className="absolute inset-0 h-full w-full object-cover object-top"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#1C1B1D] via-[#1C1B1D]/45 to-transparent" />

      <div className="relative z-10 flex min-h-[calc(100vh-8rem)] flex-col justify-end p-5 sm:p-8 lg:items-center lg:justify-center">
        {/* Clear Liquid Glass panel over bright studio photo (liquid-glass.md) */}
        <div className="flex-liquid-glass-clear animate-flex-enter w-full max-w-lg rounded-[26px] p-6 sm:p-8">
          <div className="flex items-center justify-between">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3)}
                className="inline-flex min-h-[44px] items-center gap-1 rounded-full bg-white/15 px-4 text-xs font-semibold text-white transition hover:bg-white/25 active:scale-[0.97]"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Back
              </button>
            ) : (
              <span className="rounded-full bg-[#356BF0]/30 px-3 py-1.5 text-xs font-semibold text-[#D3A6F7]">
                Personalise Flex
              </span>
            )}
            <span className="text-xs font-semibold text-[#A9A8B0]">
              {step} of 3 Questions
            </span>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mt-4 rounded-2xl border border-[#E6197F]/40 bg-[#E6197F]/15 px-4 py-2.5 text-xs text-[#FF90C2]"
            >
              {errorMsg}
            </div>
          )}

          {/* Step 1: Trainer Preference */}
          {step === 1 && (
            <div className="mt-5 text-center sm:text-left">
              <h1 className="font-heading text-2xl font-extrabold text-white">
                Choose a Trainer
              </h1>
              <p className="mt-1 text-sm text-[#A9A8B0]">
                Select the coaching style you prefer for your daily workouts
              </p>

              <div className="mt-6 grid grid-cols-3 gap-2.5">
                {TRAINER_PREF_OPTIONS.map((opt) => {
                  const selected = trainerPref === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setTrainerPref(opt.value)}
                      className={`min-h-[44px] rounded-full px-4 py-3 text-sm font-bold transition-all active:scale-[0.97] ${
                        selected
                          ? 'bg-[#356BF0] text-white shadow-[0_10px_24px_-8px_rgba(53,107,240,0.75)]'
                          : 'bg-[#1C1B1D]/85 text-[#A9A8B0] hover:bg-[#2C2B2F] hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 2: Fitness Goal */}
          {step === 2 && (
            <div className="mt-5">
              <h1 className="font-heading text-2xl font-extrabold text-white">
                Choose Your Goal
              </h1>
              <p className="mt-1 text-sm text-[#A9A8B0]">
                We will prioritise workouts and programs that fit your target
              </p>

              <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {FITNESS_GOAL_OPTIONS.map((opt) => {
                  const selected = fitnessGoal === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setFitnessGoal(opt.value)}
                      className={`flex items-start justify-between rounded-[20px] border p-4 text-left transition-all focus-visible:outline-2 focus-visible:outline-[#356BF0] ${
                        selected
                          ? 'border-[#356BF0] bg-[#356BF0]/25 text-white'
                          : 'border-white/10 bg-[#1C1B1D]/80 text-[#A9A8B0] hover:border-white/25 hover:text-white'
                      }`}
                    >
                      <div>
                        <p className="font-heading text-sm font-bold text-white">
                          {opt.label}
                        </p>
                        <p className="mt-1 text-xs text-[#A9A8B0]">
                          {opt.description}
                        </p>
                      </div>
                      {selected && (
                        <Check className="h-4 w-4 shrink-0 text-[#D3A6F7]" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 3: Fitness Level */}
          {step === 3 && (
            <div className="mt-5">
              <h1 className="font-heading text-2xl font-extrabold text-white">
                Your Fitness Level
              </h1>
              <p className="mt-1 text-sm text-[#A9A8B0]">
                Adjusts intensity, rest timers, and recommended weekly pace
              </p>

              <div className="mt-5 space-y-2.5">
                {FITNESS_LEVEL_OPTIONS.map((opt) => {
                  const selected = fitnessLevel === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setFitnessLevel(opt.value)}
                      className={`flex w-full items-center justify-between rounded-[20px] border px-4 py-3.5 text-left transition-all focus-visible:outline-2 focus-visible:outline-[#356BF0] ${
                        selected
                          ? 'border-[#356BF0] bg-[#356BF0]/25 text-white'
                          : 'border-white/10 bg-[#1C1B1D]/80 text-[#A9A8B0] hover:border-white/25 hover:text-white'
                      }`}
                    >
                      <div>
                        <p className="font-heading text-sm font-bold text-white">
                          {opt.label}
                        </p>
                        <p className="mt-0.5 text-xs text-[#A9A8B0]">
                          {opt.description}
                        </p>
                      </div>
                      {selected && (
                        <Check className="h-4 w-4 shrink-0 text-[#D3A6F7]" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mt-6 flex items-center justify-between gap-4">
            <div className="flex gap-1.5">
              {[1, 2, 3].map((n) => (
                <span
                  key={n}
                  className={`h-1.5 rounded-full transition-all ${
                    n <= step ? 'w-6 bg-[#356BF0]' : 'w-2 bg-white/20'
                  }`}
                />
              ))}
            </div>

            <PillButton
              onClick={handleNext}
              loading={saveMutation.isPending}
              className="px-7"
            >
              {step === 3 ? 'Finish & Start Training' : 'Continue'}
            </PillButton>
          </div>
        </div>
      </div>
    </div>
  );
}
