'use client';

import {
  CheckCircle2,
  Flame,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Timer,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { PillButton } from '@/components/ui/PillButton';
import { formatDurationSec } from '@/lib/utils/flex';
import type { Exercise, Workout } from '@/types/database';

export interface PlayerSummaryPayload {
  workout_id: string | null;
  workout_title: string;
  duration_sec: number;
  calories_burned: number;
  exercises_completed: number;
  total_exercises: number;
}

interface WorkoutPlayerEngineProps {
  workout: Workout;
  exercises: Exercise[];
  onSaveSession: (payload: PlayerSummaryPayload) => Promise<void>;
  onDoneRedirect: () => void;
}

function playTransitionCue(kind: 'rest' | 'work' | 'complete', enabled: boolean) {
  if (!enabled || typeof window === 'undefined') return;
  try {
    if ('vibrate' in navigator) {
      navigator.vibrate(kind === 'complete' ? [60, 40, 80] : [35, 25, 35]);
    }
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = kind === 'complete' ? 880 : kind === 'work' ? 660 : 520;
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.19);
  } catch {
    // Ignore audio/vibration restrictions
  }
}

export function WorkoutPlayerEngine({
  workout,
  exercises,
  onSaveSession,
  onDoneRedirect,
}: WorkoutPlayerEngineProps) {
  const safeExercises = useMemo<Exercise[]>(
    () =>
      exercises.length > 0
        ? exercises
        : [
            {
              id: 'fallback-ex',
              workout_id: workout.id,
              sort_order: 1,
              name: workout.title,
              instructions: workout.description,
              muscle_group: workout.category,
              sets: 3,
              reps: '45 sec',
              duration_sec: 45,
              rest_sec: 20,
              video_url: workout.video_url,
              created_at: workout.created_at,
            },
          ],
    [exercises, workout]
  );

  const [exIndex, setExIndex] = useState(0);
  const [setNumber, setSetNumber] = useState(1);
  const [mode, setMode] = useState<'work' | 'rest' | 'summary'>('work');
  const [paused, setPaused] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(safeExercises[0].duration_sec);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [completedExercises, setCompletedExercises] = useState(0);
  const [cuesEnabled, setCuesEnabled] = useState(true);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [saveError, setSaveError] = useState<string | null>(null);

  const currentExercise = safeExercises[exIndex];
  const savedOnceRef = useRef(false);

  const totalDurationForMode =
    mode === 'work'
      ? currentExercise.duration_sec
      : Math.max(1, currentExercise.rest_sec);

  const advanceStep = (countAsCompleted: boolean) => {
    if (mode === 'summary') return;

    if (mode === 'work') {
      const hasMoreSets = setNumber < currentExercise.sets;
      const hasMoreExercises = exIndex < safeExercises.length - 1;

      if (!hasMoreSets && countAsCompleted) {
        setCompletedExercises((prev) => prev + 1);
      }

      if ((hasMoreSets || hasMoreExercises) && currentExercise.rest_sec > 0) {
        playTransitionCue('rest', cuesEnabled);
        setMode('rest');
        setSecondsLeft(currentExercise.rest_sec);
        return;
      }

      if (hasMoreSets) {
        playTransitionCue('work', cuesEnabled);
        setSetNumber((s) => s + 1);
        setSecondsLeft(currentExercise.duration_sec);
        return;
      }

      if (hasMoreExercises) {
        playTransitionCue('work', cuesEnabled);
        const nextEx = safeExercises[exIndex + 1];
        setExIndex((i) => i + 1);
        setSetNumber(1);
        setSecondsLeft(nextEx.duration_sec);
        return;
      }

      playTransitionCue('complete', cuesEnabled);
      setMode('summary');
      return;
    }

    // Exiting rest -> next set or next exercise
    if (setNumber < currentExercise.sets) {
      playTransitionCue('work', cuesEnabled);
      setSetNumber((s) => s + 1);
      setMode('work');
      setSecondsLeft(currentExercise.duration_sec);
      return;
    }

    if (exIndex < safeExercises.length - 1) {
      playTransitionCue('work', cuesEnabled);
      const nextEx = safeExercises[exIndex + 1];
      setExIndex((i) => i + 1);
      setSetNumber(1);
      setMode('work');
      setSecondsLeft(nextEx.duration_sec);
      return;
    }

    playTransitionCue('complete', cuesEnabled);
    setMode('summary');
  };

  // Main 1-second workout timer
  useEffect(() => {
    if (paused || mode === 'summary') return;

    const timer = window.setInterval(() => {
      setElapsedSec((e) => e + 1);
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.setTimeout(() => advanceStep(true), 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, mode, exIndex, setNumber]);

  const estimatedCalories = Math.max(
    15,
    Math.round(
      (workout.calories * Math.max(1, completedExercises)) /
        safeExercises.length
    )
  );

  const persistSummary = async () => {
    if (saveState === 'saving' || saveState === 'saved') return;
    setSaveState('saving');
    setSaveError(null);
    try {
      await onSaveSession({
        workout_id: workout.id,
        workout_title: workout.title,
        duration_sec: Math.max(1, elapsedSec),
        calories_burned: estimatedCalories,
        exercises_completed: completedExercises,
        total_exercises: safeExercises.length,
      });
      setSaveState('saved');
    } catch (err) {
      setSaveState('error');
      setSaveError(
        err instanceof Error ? err.message : 'Unable to save workout session.'
      );
    }
  };

  useEffect(() => {
    if (mode === 'summary' && !savedOnceRef.current) {
      savedOnceRef.current = true;
      void persistSummary();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  if (mode === 'summary') {
    return (
      <div className="mx-auto max-w-xl">
        <div className="flex-card animate-flex-enter p-7 text-center sm:p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#D3A6F7] via-[#E6197F] to-[#356BF0] text-white shadow-[0_0_32px_rgba(230,25,127,0.45)]">
            <Trophy className="h-8 w-8" aria-hidden="true" />
          </div>

          <h1 className="font-heading mt-5 text-3xl font-extrabold text-white">
            Session Complete
          </h1>
          <p className="mt-1.5 text-sm text-[#A9A8B0]">
            Great work finishing <span className="font-semibold text-white">{workout.title}</span>
          </p>

          <div className="mt-7 grid grid-cols-3 gap-3">
            <div className="rounded-[20px] bg-[#1C1B1D] p-4">
              <Timer className="mx-auto h-4 w-4 text-[#22D3EE]" aria-hidden="true" />
              <p className="font-heading mt-2 text-xl font-extrabold text-white tabular-nums">
                {formatDurationSec(elapsedSec)}
              </p>
              <p className="text-[11px] text-[#A9A8B0]">Duration</p>
            </div>
            <div className="rounded-[20px] bg-[#1C1B1D] p-4">
              <Flame className="mx-auto h-4 w-4 text-[#E6197F]" aria-hidden="true" />
              <p className="font-heading mt-2 text-xl font-extrabold text-white tabular-nums">
                {estimatedCalories}
              </p>
              <p className="text-[11px] text-[#A9A8B0]">Kcal burned</p>
            </div>
            <div className="rounded-[20px] bg-[#1C1B1D] p-4">
              <CheckCircle2 className="mx-auto h-4 w-4 text-[#356BF0]" aria-hidden="true" />
              <p className="font-heading mt-2 text-xl font-extrabold text-white tabular-nums">
                {completedExercises}/{safeExercises.length}
              </p>
              <p className="text-[11px] text-[#A9A8B0]">Exercises</p>
            </div>
          </div>

          <div className="mt-6">
            {saveState === 'saving' && (
              <p className="text-xs font-semibold text-[#D3A6F7]">
                Saving workout log &amp; updating streak...
              </p>
            )}
            {saveState === 'saved' && (
              <p className="text-xs font-semibold text-[#22D3EE]">
                Logged to your Activity history &amp; streak updated.
              </p>
            )}
            {saveState === 'error' && (
              <div className="space-y-2">
                <p role="alert" className="text-xs text-[#FF90C2]">
                  {saveError}
                </p>
                <PillButton size="sm" variant="secondary" onClick={persistSummary}>
                  <RotateCcw className="h-3.5 w-3.5" />
                  Retry Save
                </PillButton>
              </div>
            )}
          </div>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <PillButton onClick={onDoneRedirect} className="sm:min-w-[180px]">
              View Activity
            </PillButton>
          </div>
        </div>
      </div>
    );
  }

  const ringCircumference = 2 * Math.PI * 86;
  const progressRatio = Math.max(
    0,
    Math.min(1, secondsLeft / Math.max(1, totalDurationForMode))
  );
  const strokeDashoffset = ringCircumference * (1 - progressRatio);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Header Progress & Audio/Haptic Toggle */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[#D3A6F7] uppercase">
            Exercise {exIndex + 1} of {safeExercises.length}
          </p>
          <h1 className="font-heading text-xl font-extrabold text-white sm:text-2xl">
            {workout.title}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCuesEnabled((v) => !v)}
            aria-label={cuesEnabled ? 'Mute audio and haptic cues' : 'Enable audio and haptic cues'}
            aria-pressed={cuesEnabled}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-[#2C2B2F] text-white transition hover:bg-[#38373D] active:scale-95"
          >
            {cuesEnabled ? (
              <Volume2 className="h-4 w-4 text-[#7AA2FF]" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4 text-[#A9A8B0]" aria-hidden="true" />
            )}
          </button>
          <div className="rounded-full bg-[#2C2B2F] px-3.5 py-2 text-xs font-semibold text-[#A9A8B0] tabular-nums">
            Elapsed {formatDurationSec(elapsedSec)}
          </div>
        </div>
      </div>

      {/* Segmented Step Bar */}
      <div
        aria-label="Workout exercise progress"
        className="flex gap-1.5"
      >
        {safeExercises.map((ex, idx) => (
          <span
            key={ex.id}
            className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
              idx < exIndex
                ? 'bg-[#30D158]'
                : idx === exIndex
                ? 'bg-[#356BF0]'
                : 'bg-white/10'
            }`}
          />
        ))}
      </div>

      {/* Main Countdown Card */}
      <div className="flex-card relative overflow-hidden p-6 sm:p-8">
        <div className="flex flex-col items-center text-center">
          <span
            className={`rounded-full px-3.5 py-1 text-xs font-bold tracking-wider uppercase ${
              mode === 'rest'
                ? 'bg-[#D3A6F7]/20 text-[#D3A6F7]'
                : 'bg-[#356BF0]/20 text-[#6B95FF]'
            }`}
          >
            {mode === 'rest' ? 'Rest & Breathe' : `Set ${setNumber} of ${currentExercise.sets}`}
          </span>

          <h2 className="font-heading mt-3 text-2xl font-extrabold text-white sm:text-3xl">
            {mode === 'rest' ? 'Recover Before Next Set' : currentExercise.name}
          </h2>

          <p className="mt-1 text-sm font-semibold text-[#A9A8B0]">
            {mode === 'rest'
              ? `Up next: ${
                  setNumber < currentExercise.sets
                    ? `${currentExercise.name} (Set ${setNumber + 1})`
                    : safeExercises[exIndex + 1]?.name ?? 'Finish'
                }`
              : `Target: ${currentExercise.reps} • ${currentExercise.muscle_group}`}
          </p>

          {/* Circular Timer Ring */}
          <div className="relative my-7 flex h-52 w-52 items-center justify-center">
            <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90">
              <defs>
                <linearGradient id="flexPlayerRing" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor={mode === 'rest' ? '#D3A6F7' : '#356BF0'} />
                  <stop offset="100%" stopColor={mode === 'rest' ? '#22D3EE' : '#E6197F'} />
                </linearGradient>
              </defs>
              <circle
                cx="100"
                cy="100"
                r="86"
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="10"
              />
              <circle
                cx="100"
                cy="100"
                r="86"
                fill="none"
                stroke="url(#flexPlayerRing)"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={strokeDashoffset}
                style={{ transition: 'stroke-dashoffset 250ms linear' }}
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span
                data-testid="player-countdown"
                className="font-heading text-5xl font-extrabold text-white tabular-nums"
              >
                {formatDurationSec(secondsLeft)}
              </span>
              <span className="mt-1 text-xs font-semibold tracking-wider text-[#A9A8B0] uppercase">
                {paused ? 'Paused' : mode === 'rest' ? 'Rest' : 'Active'}
              </span>
            </div>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-[#A9A8B0]">
            {currentExercise.instructions}
          </p>

          {/* Player Controls */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <PillButton
              variant="secondary"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Resume workout' : 'Pause workout'}
            >
              {paused ? (
                <>
                  <Play className="h-4 w-4" aria-hidden="true" />
                  Resume
                </>
              ) : (
                <>
                  <Pause className="h-4 w-4" aria-hidden="true" />
                  Pause
                </>
              )}
            </PillButton>

            <PillButton
              onClick={() => advanceStep(true)}
              aria-label={mode === 'rest' ? 'Skip rest' : 'Complete set'}
            >
              <SkipForward className="h-4 w-4" aria-hidden="true" />
              {mode === 'rest' ? 'Skip Rest' : 'Complete Set'}
            </PillButton>

            <PillButton
              variant="ghost"
              onClick={() => setMode('summary')}
            >
              Finish Early
            </PillButton>
          </div>
        </div>
      </div>
    </div>
  );
}
