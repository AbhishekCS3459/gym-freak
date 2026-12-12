'use client';

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeftRight,
  Check,
  Droplets,
  Flame,
  Plus,
  Send,
  Sparkles,
  Trash2,
  Utensils,
} from 'lucide-react';
import { useGym } from '../../context/GymContext';
import { COACH_MEAL_SWAPS, DIET_PLANS } from '../../data/seedData';
import type { DietGoal, MealItem } from '../../types/gym';
import { getInitials } from '../../utils/memberUtils';

interface ManagerDietPlannerProps {
  initialMemberId?: string;
}

const GOALS: DietGoal[] = ['Lean Muscle', 'Fat Loss', 'Maintenance'];

export function ManagerDietPlanner({ initialMemberId }: ManagerDietPlannerProps) {
  const { members, todayIso, assignDietPlan, showToast } = useGym();
  const shouldReduceMotion = useReducedMotion();

  const [selectedMemberId, setSelectedMemberId] = useState<string>(
    initialMemberId ?? members[0]?.id ?? 'm-2048'
  );

  useEffect(() => {
    if (initialMemberId) {
      setSelectedMemberId(initialMemberId);
    }
  }, [initialMemberId]);

  const selectedMember = useMemo(
    () => members.find((m) => m.id === selectedMemberId) ?? members[0],
    [members, selectedMemberId]
  );

  // Editable draft state synced whenever selectedMember changes
  const [goal, setGoal] = useState<DietGoal>('Maintenance');
  const [meals, setMeals] = useState<MealItem[]>([]);
  const [waterTarget, setWaterTarget] = useState(8);
  const [coachNote, setCoachNote] = useState('');
  const [swapTargetMealId, setSwapTargetMealId] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  // Quick Add Meal Draft
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTime, setNewTime] = useState('04:30 PM');
  const [newSlot, setNewSlot] = useState('Pre-Workout');
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newKcal, setNewKcal] = useState('320');
  const [newProtein, setNewProtein] = useState('24');
  const [newCarbs, setNewCarbs] = useState('38');
  const [newFats, setNewFats] = useState('8');

  useEffect(() => {
    if (!selectedMember) return;
    const base =
      selectedMember.assignedDietPlan ?? DIET_PLANS[selectedMember.dietGoal];
    setGoal(base.goal);
    setMeals(base.meals.map((m) => ({ ...m })));
    setWaterTarget(selectedMember.assignedDietPlan?.waterTarget ?? 8);
    setCoachNote(
      selectedMember.assignedDietPlan?.coachNote ??
        `Stay consistent around ${base.targetKcal} kcal/day with ${base.proteinTarget}g protein.`
    );
    setSwapTargetMealId(null);
    setJustSaved(false);
  }, [selectedMember?.id]);

  const totals = useMemo(() => {
    return meals.reduce(
      (acc, m) => ({
        kcal: acc.kcal + m.kcal,
        protein: acc.protein + m.protein,
        carbs: acc.carbs + m.carbs,
        fats: acc.fats + m.fats,
      }),
      { kcal: 0, protein: 0, carbs: 0, fats: 0 }
    );
  }, [meals]);

  const templateRef = DIET_PLANS[goal];
  const macroTotalGrams = Math.max(1, totals.protein + totals.carbs + totals.fats);
  const pPct = Math.round((totals.protein / macroTotalGrams) * 100);
  const cPct = Math.round((totals.carbs / macroTotalGrams) * 100);
  const fPct = Math.max(0, 100 - pPct - cPct);

  const ringRadius = 46;
  const ringCirc = 2 * Math.PI * ringRadius;
  const kcalRatio = Math.min(1, totals.kcal / Math.max(1, templateRef.targetKcal));
  const ringOffset = ringCirc - kcalRatio * ringCirc;

  const handleLoadTemplateGoal = (nextGoal: DietGoal) => {
    setGoal(nextGoal);
    const tpl = DIET_PLANS[nextGoal];
    setMeals(
      tpl.meals.map((m, idx) => ({
        ...m,
        id: `${nextGoal.toLowerCase().replace(/\s+/g, '-')}-${idx}-${Date.now()}`,
      }))
    );
    setCoachNote(
      `Stay consistent around ${tpl.targetKcal} kcal/day with ${tpl.proteinTarget}g protein.`
    );
    setSwapTargetMealId(null);
  };

  const handleSwapMeal = (mealId: string, preset: Omit<MealItem, 'id'>) => {
    setMeals((prev) =>
      prev.map((m) =>
        m.id === mealId
          ? {
              ...preset,
              id: m.id,
              time: m.time,
            }
          : m
      )
    );
    setSwapTargetMealId(null);
  };

  const handleRemoveMeal = (mealId: string) => {
    setMeals((prev) => prev.filter((m) => m.id !== mealId));
  };

  const handleAddMeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const item: MealItem = {
      id: `coach-meal-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      time: newTime.trim() || '04:30 PM',
      slot: newSlot.trim() || 'Snack',
      title: newTitle.trim(),
      description: newDesc.trim() || 'Custom coach meal plan item',
      kcal: Math.max(0, Number(newKcal) || 0),
      protein: Math.max(0, Number(newProtein) || 0),
      carbs: Math.max(0, Number(newCarbs) || 0),
      fats: Math.max(0, Number(newFats) || 0),
    };
    setMeals((prev) => [...prev, item]);
    setNewTitle('');
    setNewDesc('');
    setShowAddForm(false);
  };

  const handleSavePlan = () => {
    if (!selectedMember) return;
    assignDietPlan(selectedMember.id, {
      goal,
      targetKcal: totals.kcal || templateRef.targetKcal,
      proteinTarget: totals.protein || templateRef.proteinTarget,
      carbsTarget: totals.carbs || templateRef.carbsTarget,
      fatsTarget: totals.fats || templateRef.fatsTarget,
      meals,
      waterTarget,
      coachNote: coachNote.trim() || undefined,
      updatedAt: todayIso,
    });
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 2600);
  };

  const handleSendWhatsApp = () => {
    if (!selectedMember) return;
    const lines = [
      `Hi ${selectedMember.name} (${selectedMember.code}), here is your personalized ${goal} Diet Plan from National Gym Gomia:`,
      `Target: ${totals.kcal} kcal | P: ${totals.protein}g • C: ${totals.carbs}g • F: ${totals.fats}g | Water: ${waterTarget} glasses`,
      '',
      ...meals.map(
        (m, i) => `${i + 1}. ${m.time} (${m.slot}): ${m.title} — ${m.kcal} kcal`
      ),
      coachNote ? `\nCoach Note: ${coachNote}` : '',
    ];
    const cleanPhone = selectedMember.phone.replace(/\D/g, '');
    const waUrl = `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(
      lines.join('\n')
    )}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
    showToast(`Opened WhatsApp diet plan for ${selectedMember.name}`);
  };

  if (!selectedMember) return null;

  return (
    <div className="space-y-5 p-4 sm:p-5">
      {/* Step 1: Animated Member Picker Strip */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.14em] text-[#d7f54a] uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              Coach Diet Studio
            </p>
            <h3 className="mt-0.5 text-base font-bold text-white">
              Plan &amp; Sync Individual Nutrition Plans
            </h3>
          </div>
          <span className="text-[11px] text-slate-400">
            Changes sync directly to the member&apos;s PWA Diet tab
          </span>
        </div>

        <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
          {members.map((m) => {
            const active = m.id === selectedMember.id;
            const hasCustom = Boolean(m.assignedDietPlan);
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedMemberId(m.id)}
                className={`relative flex shrink-0 items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition ${
                  active
                    ? 'border-[#d7f54a]/70 text-white'
                    : 'border-white/10 bg-[#0d131b] text-slate-300 hover:border-white/25'
                }`}
              >
                {active && (
                  <motion.div
                    layoutId="diet-studio-member-bg"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-xl bg-[#d7f54a]/12"
                  />
                )}
                <div
                  className={`relative flex h-8 w-8 items-center justify-center rounded-lg text-[11px] font-bold ${
                    active
                      ? 'bg-[#d7f54a] text-[#080a0a]'
                      : 'bg-[#1b2430] text-[#d7f54a]'
                  }`}
                >
                  {getInitials(m.name)}
                </div>
                <div className="relative">
                  <p className="text-xs font-bold">{m.name}</p>
                  <p className="tabular-nums text-[10px] text-slate-400">
                    {m.code} • {m.weightKg}kg {hasCustom ? '• Custom ✓' : ''}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Animated 2-Column Studio */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        {/* Left Sticky Macro Visualizer + Goal Presets + Hydration */}
        <div className="space-y-4 lg:col-span-5">
          {/* Animated Goal Segmented Control */}
          <div className="rounded-xl border border-white/10 bg-[#0d131b] p-1.5">
            <div className="grid grid-cols-3 gap-1">
              {GOALS.map((g) => {
                const isGoal = goal === g;
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => handleLoadTemplateGoal(g)}
                    className={`relative rounded-lg py-2 text-xs font-bold transition ${
                      isGoal ? 'text-[#080a0a]' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {isGoal && (
                      <motion.span
                        layoutId="diet-studio-goal-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-lg bg-[#d7f54a]"
                      />
                    )}
                    <span className="relative z-10">{g}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Calorie Ring + Animated Macro Stack */}
          <div className="rounded-2xl border border-white/10 bg-[#0e151f] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="inline-flex items-center gap-1 text-[10px] font-bold tracking-[0.14em] text-[#d7f54a] uppercase">
                  <Flame className="h-3.5 w-3.5" />
                  Daily Plan Totals
                </p>
                <motion.p
                  key={totals.kcal}
                  initial={shouldReduceMotion ? undefined : { scale: 0.94, opacity: 0.7 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                  className="tabular-nums mt-1.5 text-3xl font-bold text-white"
                >
                  {totals.kcal}{' '}
                  <span className="text-sm font-medium text-slate-400">kcal</span>
                </motion.p>
                <p className="mt-1 text-[11px] text-slate-400">
                  {selectedMember.name} • Template benchmark: {templateRef.targetKcal} kcal
                </p>
              </div>

              {/* Animated Radial Ring */}
              <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
                <svg className="h-28 w-28 -rotate-90" viewBox="0 0 112 112">
                  <circle
                    cx="56"
                    cy="56"
                    r={ringRadius}
                    fill="none"
                    stroke="rgba(148,163,184,0.16)"
                    strokeWidth="9"
                  />
                  <motion.circle
                    cx="56"
                    cy="56"
                    r={ringRadius}
                    fill="none"
                    stroke="#d7f54a"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={ringCirc}
                    animate={{ strokeDashoffset: ringOffset }}
                    transition={{ type: 'spring', stiffness: 140, damping: 20 }}
                  />
                </svg>
                <div className="absolute text-center">
                  <span className="tabular-nums text-sm font-bold text-[#d7f54a]">
                    {meals.length}
                  </span>
                  <span className="block text-[9px] font-semibold text-slate-400 uppercase">
                    Meals
                  </span>
                </div>
              </div>
            </div>

            {/* Proportional Animated Macro Composition Bar */}
            <div className="mt-4">
              <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-800/80">
                <motion.div
                  animate={{ width: `${pPct}%` }}
                  transition={{ type: 'spring', stiffness: 220, damping: 26 }}
                  className="bg-emerald-400"
                />
                <motion.div
                  animate={{ width: `${cPct}%` }}
                  transition={{ type: 'spring', stiffness: 220, damping: 26 }}
                  className="bg-sky-400"
                />
                <motion.div
                  animate={{ width: `${fPct}%` }}
                  transition={{ type: 'spring', stiffness: 220, damping: 26 }}
                  className="bg-amber-300"
                />
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2">
                <div className="rounded-xl border border-emerald-400/20 bg-emerald-500/8 px-2.5 py-2 text-center">
                  <p className="text-[10px] font-medium text-emerald-300">Protein</p>
                  <p className="tabular-nums text-sm font-bold text-white">
                    {totals.protein}g
                  </p>
                  <p className="tabular-nums text-[10px] text-slate-400">{pPct}%</p>
                </div>
                <div className="rounded-xl border border-sky-400/20 bg-sky-500/8 px-2.5 py-2 text-center">
                  <p className="text-[10px] font-medium text-sky-300">Carbs</p>
                  <p className="tabular-nums text-sm font-bold text-white">
                    {totals.carbs}g
                  </p>
                  <p className="tabular-nums text-[10px] text-slate-400">{cPct}%</p>
                </div>
                <div className="rounded-xl border border-amber-300/20 bg-amber-400/8 px-2.5 py-2 text-center">
                  <p className="text-[10px] font-medium text-amber-300">Fats</p>
                  <p className="tabular-nums text-sm font-bold text-white">
                    {totals.fats}g
                  </p>
                  <p className="tabular-nums text-[10px] text-slate-400">{fPct}%</p>
                </div>
              </div>
            </div>

            {/* Interactive Hydration Target Bar */}
            <div className="mt-4 rounded-xl border border-white/[0.08] bg-[#0a0f16] p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-sky-300">
                  <Droplets className="h-3.5 w-3.5" />
                  Daily Hydration Target
                </span>
                <span className="tabular-nums font-bold text-white">
                  {waterTarget} glasses
                </span>
              </div>
              <div className="mt-2.5 grid grid-cols-12 gap-1">
                {Array.from({ length: 12 }).map((_, i) => {
                  const num = i + 1;
                  const active = num <= waterTarget;
                  return (
                    <motion.button
                      key={num}
                      type="button"
                      whileTap={{ scale: 0.82 }}
                      animate={{ scale: active ? 1 : 0.9 }}
                      onClick={() => setWaterTarget(num)}
                      aria-label={`Set water target to ${num} glasses`}
                      className={`h-5 rounded-md transition ${
                        active
                          ? 'bg-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.35)]'
                          : 'bg-slate-800 hover:bg-slate-700'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            {/* Coach Note */}
            <label className="mt-4 block">
              <span className="text-[11px] font-semibold text-slate-300">
                Coach Note for {selectedMember.name}
              </span>
              <textarea
                rows={2}
                value={coachNote}
                onChange={(e) => setCoachNote(e.target.value)}
                placeholder="e.g. Have whey + banana within 30 mins after evening pull day..."
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0a0f16] px-3 py-2 text-xs text-white placeholder:text-slate-500 outline-none focus:border-[#d7f54a]/60"
              />
            </label>

            {/* Save & WhatsApp Actions */}
            <div className="mt-4 flex flex-wrap gap-2">
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={handleSavePlan}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#d7f54a] px-4 py-2.5 text-xs font-bold text-[#080a0a] transition hover:brightness-105"
              >
                {justSaved ? (
                  <>
                    <Check className="h-4 w-4" strokeWidth={2.5} />
                    Synced to Member App
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5" />
                    Save &amp; Sync Plan
                  </>
                )}
              </motion.button>

              <button
                type="button"
                onClick={handleSendWhatsApp}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/12 px-3.5 py-2.5 text-xs font-bold text-emerald-300 transition hover:bg-emerald-500/20"
              >
                <Send className="h-3.5 w-3.5" />
                WhatsApp
              </button>
            </div>
          </div>
        </div>

        {/* Right Animated Meal Timeline Builder */}
        <div className="space-y-3 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Utensils className="h-4 w-4 text-[#d7f54a]" />
              <h4 className="text-sm font-bold text-white">
                Animated Meal Schedule ({meals.length})
              </h4>
            </div>

            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="inline-flex items-center gap-1 rounded-xl border border-[#d7f54a]/40 bg-[#d7f54a]/10 px-3 py-1.5 text-xs font-bold text-[#d7f54a] transition hover:bg-[#d7f54a]/20"
            >
              <Plus className="h-3.5 w-3.5" />
              {showAddForm ? 'Close Meal Builder' : 'Add Meal Slot'}
            </button>
          </div>

          <AnimatePresence>
            {showAddForm && (
              <motion.form
                initial={{ opacity: 0, height: 0, y: -8 }}
                animate={{ opacity: 1, height: 'auto', y: 0 }}
                exit={{ opacity: 0, height: 0, y: -8 }}
                onSubmit={handleAddMeal}
                className="overflow-hidden rounded-2xl border border-[#d7f54a]/30 bg-[#0e151f] p-4"
              >
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
                  <input
                    type="text"
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    placeholder="Time (e.g. 04:30 PM)"
                    className="rounded-lg border border-white/10 bg-[#0a0f16] px-2.5 py-1.5 text-xs text-white sm:col-span-4"
                  />
                  <input
                    type="text"
                    value={newSlot}
                    onChange={(e) => setNewSlot(e.target.value)}
                    placeholder="Slot (e.g. Pre-Workout)"
                    className="rounded-lg border border-white/10 bg-[#0a0f16] px-2.5 py-1.5 text-xs text-white sm:col-span-4"
                  />
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Meal title *"
                    className="rounded-lg border border-white/10 bg-[#0a0f16] px-2.5 py-1.5 text-xs text-white sm:col-span-4"
                  />
                  <input
                    type="text"
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    placeholder="Portion details (e.g. 150g paneer, 2 rotis, salad)"
                    className="rounded-lg border border-white/10 bg-[#0a0f16] px-2.5 py-1.5 text-xs text-white sm:col-span-12"
                  />
                  <div className="grid grid-cols-4 gap-2 sm:col-span-9">
                    <input
                      type="number"
                      value={newKcal}
                      onChange={(e) => setNewKcal(e.target.value)}
                      placeholder="kcal"
                      className="tabular-nums rounded-lg border border-white/10 bg-[#0a0f16] px-2 py-1.5 text-xs text-white"
                    />
                    <input
                      type="number"
                      value={newProtein}
                      onChange={(e) => setNewProtein(e.target.value)}
                      placeholder="Protein g"
                      className="tabular-nums rounded-lg border border-white/10 bg-[#0a0f16] px-2 py-1.5 text-xs text-white"
                    />
                    <input
                      type="number"
                      value={newCarbs}
                      onChange={(e) => setNewCarbs(e.target.value)}
                      placeholder="Carbs g"
                      className="tabular-nums rounded-lg border border-white/10 bg-[#0a0f16] px-2 py-1.5 text-xs text-white"
                    />
                    <input
                      type="number"
                      value={newFats}
                      onChange={(e) => setNewFats(e.target.value)}
                      placeholder="Fats g"
                      className="tabular-nums rounded-lg border border-white/10 bg-[#0a0f16] px-2 py-1.5 text-xs text-white"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#d7f54a] px-3 py-1.5 text-xs font-bold text-[#080a0a] sm:col-span-3"
                  >
                    Insert Meal
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          <AnimatePresence mode="popLayout">
            {meals.map((meal, index) => {
              const swapping = swapTargetMealId === meal.id;
              return (
                <motion.div
                  key={meal.id}
                  layout
                  initial={
                    shouldReduceMotion
                      ? undefined
                      : { opacity: 0, y: 14, scale: 0.97 }
                  }
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={
                    shouldReduceMotion
                      ? undefined
                      : { opacity: 0, x: -24, scale: 0.95 }
                  }
                  transition={{
                    type: 'spring',
                    stiffness: 340,
                    damping: 26,
                    delay: index * 0.03,
                  }}
                  className="rounded-2xl border border-white/10 bg-[#0e151f] p-4 transition hover:border-[#d7f54a]/40"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="tabular-nums rounded-md bg-[#d7f54a]/12 px-2 py-0.5 text-[10px] font-bold text-[#d7f54a]">
                          {meal.time}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-300">
                          {meal.slot}
                        </span>
                      </div>

                      <h5 className="mt-1.5 text-sm font-bold text-white">
                        {meal.title}
                      </h5>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {meal.description}
                      </p>

                      <div className="tabular-nums mt-2.5 flex flex-wrap items-center gap-2 text-[11px]">
                        <span className="rounded-md bg-white/5 px-2 py-0.5 font-bold text-white">
                          {meal.kcal} kcal
                        </span>
                        <span className="text-emerald-300">P: {meal.protein}g</span>
                        <span className="text-sky-300">C: {meal.carbs}g</span>
                        <span className="text-amber-300">F: {meal.fats}g</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setSwapTargetMealId(swapping ? null : meal.id)
                        }
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                          swapping
                            ? 'border-[#d7f54a] bg-[#d7f54a] text-[#080a0a]'
                            : 'border-white/15 bg-[#17202c] text-slate-200 hover:border-[#d7f54a]/50 hover:text-[#d7f54a]'
                        }`}
                      >
                        <ArrowLeftRight className="h-3 w-3" />
                        Swap
                      </button>

                      <button
                        type="button"
                        aria-label={`Remove ${meal.title}`}
                        onClick={() => handleRemoveMeal(meal.id)}
                        className="rounded-lg border border-white/10 bg-[#17202c] p-1.5 text-slate-400 transition hover:border-rose-500/40 hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Animated Quick-Swap Preset Drawer */}
                  <AnimatePresence>
                    {swapping && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-3 overflow-hidden border-t border-white/10 pt-3"
                      >
                        <p className="mb-2 text-[10px] font-bold tracking-[0.12em] text-[#d7f54a] uppercase">
                          Quick-Swap Indian Coach Presets
                        </p>
                        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                          {COACH_MEAL_SWAPS.map((preset) => (
                            <button
                              key={preset.title}
                              type="button"
                              onClick={() => handleSwapMeal(meal.id, preset)}
                              className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0a0f16] px-3 py-2 text-left transition hover:border-[#d7f54a]/50 hover:bg-[#d7f54a]/8"
                            >
                              <div className="min-w-0">
                                <p className="truncate text-xs font-semibold text-white">
                                  {preset.title}
                                </p>
                                <p className="tabular-nums text-[10px] text-slate-400">
                                  {preset.kcal} kcal • P:{preset.protein}g
                                </p>
                              </div>
                              <span className="shrink-0 text-[10px] font-bold text-[#d7f54a]">
                                Use
                              </span>
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
