'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { PillButton } from '@/components/ui/PillButton';
import { SegmentedTabs } from '@/components/ui/SegmentedTabs';
import {
  CardSkeletonGrid,
  EmptyState,
  ErrorState,
} from '@/components/ui/StateViews';
import {
  demoDeleteCatalog,
  demoUpsertCatalog,
} from '@/data/demoStore';
import {
  flexKeys,
  usePrograms,
  useTrainers,
  useWorkoutDetail,
  useWorkouts,
} from '@/lib/queries/flexQueries';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import type {
  Exercise,
  FitnessGoal,
  FitnessLevel,
  Program,
  Trainer,
  TrainerGender,
  Workout,
  WorkoutCategory,
} from '@/types/database';

type AdminTab = 'workouts' | 'exercises' | 'trainers' | 'programs';

const ADMIN_TABS: readonly { id: AdminTab; label: string }[] = [
  { id: 'workouts', label: 'Workouts' },
  { id: 'exercises', label: 'Exercises' },
  { id: 'trainers', label: 'Trainers' },
  { id: 'programs', label: 'Programs' },
];

export default function AdminStudioPage() {
  const qc = useQueryClient();
  const [tab, setTab] = useState<AdminTab>('workouts');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const workoutsQuery = useWorkouts();
  const trainersQuery = useTrainers();
  const programsQuery = usePrograms();

  const workouts = workoutsQuery.data ?? [];
  const trainers = trainersQuery.data ?? [];
  const programs = programsQuery.data ?? [];

  // Workout form state
  const [wId, setWId] = useState<string | undefined>();
  const [wTitle, setWTitle] = useState('');
  const [wSlug, setWSlug] = useState('');
  const [wDesc, setWDesc] = useState('');
  const [wCat, setWCat] = useState<WorkoutCategory>('Crossfit');
  const [wLevel, setWLevel] = useState<FitnessLevel>('intermediate');
  const [wGoal, setWGoal] = useState<FitnessGoal>('strength');
  const [wDur, setWDur] = useState(30);
  const [wCal, setWCal] = useState(350);
  const [wImg, setWImg] = useState('/images/flex/workout-crossfit.jpg');
  const [wTrainer, setWTrainer] = useState('');

  // Exercise form state
  const [selectedWorkoutId, setSelectedWorkoutId] = useState('');
  const activeWorkoutId = selectedWorkoutId || workouts[0]?.id || '';
  const workoutDetailQuery = useWorkoutDetail(activeWorkoutId);
  const exercises = workoutDetailQuery.data?.exercises ?? [];

  const [eId, setEId] = useState<string | undefined>();
  const [eName, setEName] = useState('');
  const [eInst, setEInst] = useState('');
  const [eMuscle, setEMuscle] = useState('Full Body');
  const [eOrder, setEOrder] = useState(1);
  const [eSets, setESets] = useState(3);
  const [eReps, setEReps] = useState('12 reps');
  const [eDur, setEDur] = useState(45);
  const [eRest, setERest] = useState(20);

  // Trainer form state
  const [tId, setTId] = useState<string | undefined>();
  const [tName, setTName] = useState('');
  const [tSlug, setTSlug] = useState('');
  const [tGender, setTGender] = useState<TrainerGender>('female');
  const [tSpec, setTSpec] = useState('');
  const [tBio, setTBio] = useState('');
  const [tExp, setTExp] = useState(5);
  const [tImg, setTImg] = useState('/images/flex/trainer-female.jpg');

  // Program form state
  const [pId, setPId] = useState<string | undefined>();
  const [pTitle, setPTitle] = useState('');
  const [pSlug, setPSlug] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pWeeks, setPWeeks] = useState(4);
  const [pLevel, setPLevel] = useState<FitnessLevel>('intermediate');
  const [pGoal, setPGoal] = useState<FitnessGoal>('strength');
  const [pImg, setPImg] = useState('/images/flex/workout-strength.jpg');

  const upsertMutation = useMutation({
    mutationFn: async ({
      entity,
      data,
    }: {
      entity: 'workout' | 'exercise' | 'trainer' | 'program';
      data: Record<string, unknown>;
    }) => {
      if (!isSupabaseConfigured()) {
        demoUpsertCatalog(entity, data);
        return;
      }
      const res = await fetch('/api/admin/catalog', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entity, data }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error ?? 'Save failed');
    },
    onSuccess: (_d, vars) => {
      setErrorMsg(null);
      setStatusMsg(`Saved ${vars.entity} successfully.`);
      qc.invalidateQueries({ queryKey: flexKeys.workouts });
      qc.invalidateQueries({ queryKey: flexKeys.trainers });
      qc.invalidateQueries({ queryKey: flexKeys.programs });
      if (activeWorkoutId) {
        qc.invalidateQueries({ queryKey: flexKeys.workout(activeWorkoutId) });
      }
    },
    onError: (err: Error) => {
      setStatusMsg(null);
      setErrorMsg(err.message);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async ({
      entity,
      id,
    }: {
      entity: 'workout' | 'exercise' | 'trainer' | 'program';
      id: string;
    }) => {
      if (!isSupabaseConfigured()) {
        demoDeleteCatalog(entity, id);
        return;
      }
      const res = await fetch('/api/admin/catalog', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entity, id }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error ?? 'Delete failed');
    },
    onSuccess: () => {
      setErrorMsg(null);
      setStatusMsg('Deleted entry.');
      qc.invalidateQueries({ queryKey: flexKeys.workouts });
      qc.invalidateQueries({ queryKey: flexKeys.trainers });
      qc.invalidateQueries({ queryKey: flexKeys.programs });
      if (activeWorkoutId) {
        qc.invalidateQueries({ queryKey: flexKeys.workout(activeWorkoutId) });
      }
    },
    onError: (err: Error) => setErrorMsg(err.message),
  });

  const loadWorkoutForEdit = (w: Workout) => {
    setWId(w.id);
    setWTitle(w.title);
    setWSlug(w.slug);
    setWDesc(w.description);
    setWCat(w.category);
    setWLevel(w.level);
    setWGoal(w.goal_tag);
    setWDur(w.duration_min);
    setWCal(w.calories);
    setWImg(w.image_url);
    setWTrainer(w.trainer_id ?? '');
  };

  const loadExerciseForEdit = (e: Exercise) => {
    setEId(e.id);
    setEName(e.name);
    setEInst(e.instructions);
    setEMuscle(e.muscle_group);
    setEOrder(e.sort_order);
    setESets(e.sets);
    setEReps(e.reps);
    setEDur(e.duration_sec);
    setERest(e.rest_sec);
  };

  const loadTrainerForEdit = (t: Trainer) => {
    setTId(t.id);
    setTName(t.name);
    setTSlug(t.slug);
    setTGender(t.gender);
    setTSpec(t.specialty);
    setTBio(t.bio);
    setTExp(t.experience_years);
    setTImg(t.avatar_url);
  };

  const loadProgramForEdit = (p: Program) => {
    setPId(p.id);
    setPTitle(p.title);
    setPSlug(p.slug);
    setPDesc(p.description);
    setPWeeks(p.weeks_count);
    setPLevel(p.level);
    setPGoal(p.goal_tag);
    setPImg(p.image_url);
  };

  return (
    <div className="animate-flex-enter space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#E6197F] uppercase">
            <ShieldCheck className="h-4 w-4" />
            Protected Admin Studio
          </span>
          <h1 className="font-heading mt-1 text-3xl font-extrabold text-white">
            Catalog Management
          </h1>
        </div>
        <SegmentedTabs
          items={ADMIN_TABS}
          value={tab}
          onChange={setTab}
          ariaLabel="Admin sections"
        />
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-2xl border border-[#E6197F]/40 bg-[#E6197F]/15 px-4 py-3 text-xs text-[#FF90C2]"
        >
          {errorMsg}
        </div>
      )}
      {statusMsg && (
        <div
          role="status"
          className="rounded-2xl border border-[#22D3EE]/35 bg-[#22D3EE]/10 px-4 py-3 text-xs text-[#8CEBFF]"
        >
          {statusMsg}
        </div>
      )}

      {/* WORKOUTS TAB */}
      {tab === 'workouts' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              upsertMutation.mutate({
                entity: 'workout',
                data: {
                  id: wId,
                  title: wTitle,
                  slug:
                    wSlug ||
                    wTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                  description: wDesc,
                  category: wCat,
                  level: wLevel,
                  goal_tag: wGoal,
                  duration_min: wDur,
                  calories: wCal,
                  image_url: wImg,
                  trainer_id: wTrainer || null,
                },
              });
            }}
            className="flex-card space-y-3 p-5 lg:col-span-5"
          >
            <h2 className="font-heading text-lg font-bold text-white">
              {wId ? 'Edit Workout' : 'Add Workout'}
            </h2>
            <input
              required
              placeholder="Title (e.g. Crossfit)"
              value={wTitle}
              onChange={(e) => setWTitle(e.target.value)}
              className="h-10 w-full rounded-xl border border-white/10 bg-[#1C1B1D] px-3 text-sm text-white"
            />
            <input
              placeholder="Slug (auto if blank)"
              value={wSlug}
              onChange={(e) => setWSlug(e.target.value)}
              className="h-10 w-full rounded-xl border border-white/10 bg-[#1C1B1D] px-3 text-sm text-white"
            />
            <textarea
              required
              rows={3}
              placeholder="Workout description"
              value={wDesc}
              onChange={(e) => setWDesc(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#1C1B1D] p-3 text-sm text-white"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={wCat}
                onChange={(e) => setWCat(e.target.value as WorkoutCategory)}
                className="h-10 rounded-xl border border-white/10 bg-[#1C1B1D] px-3 text-xs text-white"
              >
                {['Crossfit', 'Functional', 'Strength', 'HIIT', 'Mobility', 'Cardio'].map(
                  (c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  )
                )}
              </select>
              <select
                value={wLevel}
                onChange={(e) => setWLevel(e.target.value as FitnessLevel)}
                className="h-10 rounded-xl border border-white/10 bg-[#1C1B1D] px-3 text-xs text-white"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
              <select
                value={wGoal}
                onChange={(e) => setWGoal(e.target.value as FitnessGoal)}
                className="h-10 rounded-xl border border-white/10 bg-[#1C1B1D] px-3 text-xs text-white"
              >
                <option value="fat_loss">Fat Loss</option>
                <option value="strength">Strength</option>
                <option value="endurance">Endurance</option>
                <option value="mobility">Mobility</option>
              </select>
              <select
                value={wTrainer}
                onChange={(e) => setWTrainer(e.target.value)}
                className="h-10 rounded-xl border border-white/10 bg-[#1C1B1D] px-3 text-xs text-white"
              >
                <option value="">No trainer</option>
                {trainers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={1}
                placeholder="Duration (min)"
                value={wDur}
                onChange={(e) => setWDur(Number(e.target.value))}
                className="h-10 rounded-xl border border-white/10 bg-[#1C1B1D] px-3 text-xs text-white"
              />
              <input
                type="number"
                min={10}
                placeholder="Calories"
                value={wCal}
                onChange={(e) => setWCal(Number(e.target.value))}
                className="h-10 rounded-xl border border-white/10 bg-[#1C1B1D] px-3 text-xs text-white"
              />
            </div>
            <input
              required
              placeholder="Image URL"
              value={wImg}
              onChange={(e) => setWImg(e.target.value)}
              className="h-10 w-full rounded-xl border border-white/10 bg-[#1C1B1D] px-3 text-xs text-white"
            />
            <div className="flex gap-2">
              <PillButton
                type="submit"
                size="sm"
                loading={upsertMutation.isPending}
                className="flex-1"
              >
                <Plus className="h-4 w-4" />
                {wId ? 'Update' : 'Create Workout'}
              </PillButton>
              {wId && (
                <PillButton
                  variant="secondary"
                  size="sm"
                  onClick={() => setWId(undefined)}
                >
                  Clear
                </PillButton>
              )}
            </div>
          </form>

          <div className="space-y-2.5 lg:col-span-7">
            {workoutsQuery.isLoading ? (
              <CardSkeletonGrid count={3} />
            ) : workoutsQuery.isError ? (
              <ErrorState message={workoutsQuery.error.message} />
            ) : workouts.length === 0 ? (
              <EmptyState title="No workouts" description="Create your first workout." />
            ) : (
              workouts.map((w) => (
                <div
                  key={w.id}
                  className="flex-card flex items-center justify-between gap-3 p-4"
                >
                  <div>
                    <p className="font-heading text-sm font-bold text-white">
                      {w.title}
                    </p>
                    <p className="text-xs text-[#A9A8B0]">
                      {w.category} • {w.duration_min} min • {w.calories} Kcal •{' '}
                      {w.exercise_count} exercises
                    </p>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => loadWorkoutForEdit(w)}
                      aria-label={`Edit ${w.title}`}
                      className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1C1B1D] text-[#A9A8B0] hover:text-white"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        deleteMutation.mutate({ entity: 'workout', id: w.id })
                      }
                      aria-label={`Delete ${w.title}`}
                      className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1C1B1D] text-[#FF90C2] hover:bg-[#C9126D]/25"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* EXERCISES TAB */}
      {tab === 'exercises' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!activeWorkoutId) return;
              upsertMutation.mutate({
                entity: 'exercise',
                data: {
                  id: eId,
                  workout_id: activeWorkoutId,
                  sort_order: eOrder,
                  name: eName,
                  instructions: eInst,
                  muscle_group: eMuscle,
                  sets: eSets,
                  reps: eReps,
                  duration_sec: eDur,
                  rest_sec: eRest,
                },
              });
            }}
            className="flex-card space-y-3 p-5 lg:col-span-5"
          >
            <h2 className="font-heading text-lg font-bold text-white">
              {eId ? 'Edit Exercise' : 'Add Exercise'}
            </h2>
            <select
              value={activeWorkoutId}
              onChange={(e) => setSelectedWorkoutId(e.target.value)}
              className="h-10 w-full rounded-xl border border-white/10 bg-[#1C1B1D] px-3 text-xs text-white"
            >
              {workouts.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.title}
                </option>
              ))}
            </select>
            <input
              required
              placeholder="Exercise name"
              value={eName}
              onChange={(e) => setEName(e.target.value)}
              className="h-10 w-full rounded-xl border border-white/10 bg-[#1C1B1D] px-3 text-sm text-white"
            />
            <textarea
              required
              rows={3}
              placeholder="Form instructions"
              value={eInst}
              onChange={(e) => setEInst(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#1C1B1D] p-3 text-sm text-white"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                placeholder="Muscle group"
                value={eMuscle}
                onChange={(e) => setEMuscle(e.target.value)}
                className="h-10 rounded-xl border border-white/10 bg-[#1C1B1D] px-3 text-xs text-white"
              />
              <input
                placeholder="Reps (e.g. 12 reps)"
                value={eReps}
                onChange={(e) => setEReps(e.target.value)}
                className="h-10 rounded-xl border border-white/10 bg-[#1C1B1D] px-3 text-xs text-white"
              />
              <input
                type="number"
                min={1}
                placeholder="Sets"
                value={eSets}
                onChange={(e) => setESets(Number(e.target.value))}
                className="h-10 rounded-xl border border-white/10 bg-[#1C1B1D] px-3 text-xs text-white"
              />
              <input
                type="number"
                min={1}
                placeholder="Order"
                value={eOrder}
                onChange={(e) => setEOrder(Number(e.target.value))}
                className="h-10 rounded-xl border border-white/10 bg-[#1C1B1D] px-3 text-xs text-white"
              />
              <input
                type="number"
                min={5}
                placeholder="Work sec"
                value={eDur}
                onChange={(e) => setEDur(Number(e.target.value))}
                className="h-10 rounded-xl border border-white/10 bg-[#1C1B1D] px-3 text-xs text-white"
              />
              <input
                type="number"
                min={0}
                placeholder="Rest sec"
                value={eRest}
                onChange={(e) => setERest(Number(e.target.value))}
                className="h-10 rounded-xl border border-white/10 bg-[#1C1B1D] px-3 text-xs text-white"
              />
            </div>
            <div className="flex gap-2">
              <PillButton
                type="submit"
                size="sm"
                loading={upsertMutation.isPending}
                className="flex-1"
              >
                {eId ? 'Update' : 'Add Exercise'}
              </PillButton>
              {eId && (
                <PillButton
                  variant="secondary"
                  size="sm"
                  onClick={() => setEId(undefined)}
                >
                  Clear
                </PillButton>
              )}
            </div>
          </form>

          <div className="space-y-2.5 lg:col-span-7">
            {exercises.length === 0 ? (
              <EmptyState
                title="No exercises in this workout"
                description="Select another workout or add an exercise on the left."
              />
            ) : (
              exercises.map((ex) => (
                <div
                  key={ex.id}
                  className="flex-card flex items-center justify-between gap-3 p-4"
                >
                  <div>
                    <p className="font-heading text-sm font-bold text-white">
                      {ex.sort_order}. {ex.name}
                    </p>
                    <p className="text-xs text-[#A9A8B0]">
                      {ex.sets} × {ex.reps} • {ex.duration_sec}s work / {ex.rest_sec}s rest
                    </p>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      aria-label={`Edit ${ex.name}`}
                      onClick={() => loadExerciseForEdit(ex)}
                      className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1C1B1D] text-[#A9A8B0] hover:text-white"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${ex.name}`}
                      onClick={() =>
                        deleteMutation.mutate({ entity: 'exercise', id: ex.id })
                      }
                      className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1C1B1D] text-[#FF90C2] hover:bg-[#C9126D]/25"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TRAINERS TAB */}
      {tab === 'trainers' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              upsertMutation.mutate({
                entity: 'trainer',
                data: {
                  id: tId,
                  name: tName,
                  slug: tSlug || tName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                  gender: tGender,
                  specialty: tSpec,
                  bio: tBio,
                  experience_years: tExp,
                  avatar_url: tImg,
                  hero_image_url: tImg,
                  certifications: ['CSCS'],
                },
              });
            }}
            className="flex-card space-y-3 p-5 lg:col-span-5"
          >
            <h2 className="font-heading text-lg font-bold text-white">
              {tId ? 'Edit Trainer' : 'Add Trainer'}
            </h2>
            <input
              required
              placeholder="Name"
              value={tName}
              onChange={(e) => setTName(e.target.value)}
              className="h-10 w-full rounded-xl border border-white/10 bg-[#1C1B1D] px-3 text-sm text-white"
            />
            <input
              required
              placeholder="Specialty"
              value={tSpec}
              onChange={(e) => setTSpec(e.target.value)}
              className="h-10 w-full rounded-xl border border-white/10 bg-[#1C1B1D] px-3 text-sm text-white"
            />
            <textarea
              required
              rows={3}
              placeholder="Coach bio"
              value={tBio}
              onChange={(e) => setTBio(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#1C1B1D] p-3 text-sm text-white"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={tGender}
                onChange={(e) => setTGender(e.target.value as TrainerGender)}
                className="h-10 rounded-xl border border-white/10 bg-[#1C1B1D] px-3 text-xs text-white"
              >
                <option value="female">Female</option>
                <option value="male">Male</option>
              </select>
              <input
                type="number"
                min={0}
                placeholder="Years exp"
                value={tExp}
                onChange={(e) => setTExp(Number(e.target.value))}
                className="h-10 rounded-xl border border-white/10 bg-[#1C1B1D] px-3 text-xs text-white"
              />
            </div>
            <input
              required
              placeholder="Avatar URL"
              value={tImg}
              onChange={(e) => setTImg(e.target.value)}
              className="h-10 w-full rounded-xl border border-white/10 bg-[#1C1B1D] px-3 text-xs text-white"
            />
            <div className="flex gap-2">
              <PillButton
                type="submit"
                size="sm"
                loading={upsertMutation.isPending}
                className="flex-1"
              >
                {tId ? 'Update' : 'Create Trainer'}
              </PillButton>
              {tId && (
                <PillButton
                  variant="secondary"
                  size="sm"
                  onClick={() => setTId(undefined)}
                >
                  Clear
                </PillButton>
              )}
            </div>
          </form>

          <div className="space-y-2.5 lg:col-span-7">
            {trainers.map((t) => (
              <div
                key={t.id}
                className="flex-card flex items-center justify-between gap-3 p-4"
              >
                <div>
                  <p className="font-heading text-sm font-bold text-white">
                    {t.name}
                  </p>
                  <p className="text-xs text-[#A9A8B0]">
                    {t.specialty} • {t.experience_years} yrs
                  </p>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    aria-label={`Edit ${t.name}`}
                    onClick={() => loadTrainerForEdit(t)}
                    className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1C1B1D] text-[#A9A8B0] hover:text-white"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${t.name}`}
                    onClick={() =>
                      deleteMutation.mutate({ entity: 'trainer', id: t.id })
                    }
                    className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1C1B1D] text-[#FF90C2] hover:bg-[#C9126D]/25"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PROGRAMS TAB */}
      {tab === 'programs' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              upsertMutation.mutate({
                entity: 'program',
                data: {
                  id: pId,
                  title: pTitle,
                  slug: pSlug || pTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                  description: pDesc,
                  weeks_count: pWeeks,
                  level: pLevel,
                  goal_tag: pGoal,
                  image_url: pImg,
                },
              });
            }}
            className="flex-card space-y-3 p-5 lg:col-span-5"
          >
            <h2 className="font-heading text-lg font-bold text-white">
              {pId ? 'Edit Program' : 'Add Program'}
            </h2>
            <input
              required
              placeholder="Program title"
              value={pTitle}
              onChange={(e) => setPTitle(e.target.value)}
              className="h-10 w-full rounded-xl border border-white/10 bg-[#1C1B1D] px-3 text-sm text-white"
            />
            <textarea
              required
              rows={3}
              placeholder="Program description"
              value={pDesc}
              onChange={(e) => setPDesc(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#1C1B1D] p-3 text-sm text-white"
            />
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                min={1}
                placeholder="Weeks"
                value={pWeeks}
                onChange={(e) => setPWeeks(Number(e.target.value))}
                className="h-10 rounded-xl border border-white/10 bg-[#1C1B1D] px-3 text-xs text-white"
              />
              <select
                value={pLevel}
                onChange={(e) => setPLevel(e.target.value as FitnessLevel)}
                className="h-10 rounded-xl border border-white/10 bg-[#1C1B1D] px-3 text-xs text-white"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
              <select
                value={pGoal}
                onChange={(e) => setPGoal(e.target.value as FitnessGoal)}
                className="h-10 rounded-xl border border-white/10 bg-[#1C1B1D] px-3 text-xs text-white"
              >
                <option value="fat_loss">Fat Loss</option>
                <option value="strength">Strength</option>
                <option value="endurance">Endurance</option>
                <option value="mobility">Mobility</option>
              </select>
            </div>
            <input
              required
              placeholder="Image URL"
              value={pImg}
              onChange={(e) => setPImg(e.target.value)}
              className="h-10 w-full rounded-xl border border-white/10 bg-[#1C1B1D] px-3 text-xs text-white"
            />
            <div className="flex gap-2">
              <PillButton
                type="submit"
                size="sm"
                loading={upsertMutation.isPending}
                className="flex-1"
              >
                {pId ? 'Update' : 'Create Program'}
              </PillButton>
              {pId && (
                <PillButton
                  variant="secondary"
                  size="sm"
                  onClick={() => setPId(undefined)}
                >
                  Clear
                </PillButton>
              )}
            </div>
          </form>

          <div className="space-y-2.5 lg:col-span-7">
            {programs.map((p) => (
              <div
                key={p.id}
                className="flex-card flex items-center justify-between gap-3 p-4"
              >
                <div>
                  <p className="font-heading text-sm font-bold text-white">
                    {p.title}
                  </p>
                  <p className="text-xs text-[#A9A8B0]">
                    {p.weeks_count} weeks • {p.level} • {p.goal_tag}
                  </p>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    aria-label={`Edit ${p.title}`}
                    onClick={() => loadProgramForEdit(p)}
                    className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1C1B1D] text-[#A9A8B0] hover:text-white"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${p.title}`}
                    onClick={() =>
                      deleteMutation.mutate({ entity: 'program', id: p.id })
                    }
                    className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1C1B1D] text-[#FF90C2] hover:bg-[#C9126D]/25"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
