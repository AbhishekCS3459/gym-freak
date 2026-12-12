'use client';

import { useState } from 'react';
import { Check, Droplets, Minus, Plus, Sparkles, Trash2, X } from 'lucide-react';
import { useGym } from '../context/GymContext';
import { DIET_PLANS } from '../data/seedData';
import type { DietGoal } from '../types/gym';

const GOALS: DietGoal[] = ['Lean Muscle', 'Fat Loss', 'Maintenance'];

export function MemberDiet() {
  const {
    activeMember,
    todayIso,
    setDietGoal,
    toggleMeal,
    adjustWater,
    addCustomMeal,
    removeCustomMeal,
  } = useGym();

  const [showCustomModal, setShowCustomModal] = useState(false);
  const [title, setTitle] = useState('');
  const [slot, setSlot] = useState('Snack');
  const [kcal, setKcal] = useState('320');
  const [protein, setProtein] = useState('22');
  const [carbs, setCarbs] = useState('35');
  const [fats, setFats] = useState('9');

  const assigned = activeMember.assignedDietPlan;
  const usingAssigned = Boolean(assigned && assigned.goal === activeMember.dietGoal);
  const plan = usingAssigned && assigned ? assigned : DIET_PLANS[activeMember.dietGoal];
  const waterGoal = (usingAssigned && assigned?.waterTarget) || 8;
  const customMeals = activeMember.customMealsByDate?.[todayIso] ?? [];
  const allMeals = [...plan.meals, ...customMeals];
  const checkedMealIds = activeMember.checkedMealsByDate[todayIso] ?? [];
  const checkedMeals = allMeals.filter((m) => checkedMealIds.includes(m.id));
  const waterGlasses = activeMember.waterByDate?.[todayIso] ?? 0;

  const consumedKcal = checkedMeals.reduce((sum, m) => sum + m.kcal, 0);
  const consumedProtein = checkedMeals.reduce((sum, m) => sum + m.protein, 0);
  const consumedCarbs = checkedMeals.reduce((sum, m) => sum + m.carbs, 0);
  const consumedFats = checkedMeals.reduce((sum, m) => sum + m.fats, 0);

  const percentDone = Math.min(
    100,
    Math.round((consumedKcal / plan.targetKcal) * 100)
  );

  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentDone / 100) * circumference;

  const macroRows = [
    {
      label: 'Protein',
      consumed: consumedProtein,
      target: plan.proteinTarget,
      textClass: 'text-emerald-400',
      barClass: 'bg-emerald-400',
    },
    {
      label: 'Carbs',
      consumed: consumedCarbs,
      target: plan.carbsTarget,
      textClass: 'text-sky-400',
      barClass: 'bg-sky-400',
    },
    {
      label: 'Fats',
      consumed: consumedFats,
      target: plan.fatsTarget,
      textClass: 'text-[var(--ng-text)]',
      barClass: 'bg-amber-300',
    },
  ];

  const handleAddCustomMeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addCustomMeal(activeMember.id, {
      title: title.trim(),
      slot,
      time: new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }),
      description: 'Custom logged meal',
      kcal: Math.max(0, Number(kcal) || 0),
      protein: Math.max(0, Number(protein) || 0),
      carbs: Math.max(0, Number(carbs) || 0),
      fats: Math.max(0, Number(fats) || 0),
    });
    setTitle('');
    setShowCustomModal(false);
  };

  return (
    <div className="animate-view-enter space-y-5 px-4 pt-5 pb-28 sm:px-6 min-[760px]:pb-12">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h1 className="text-[24px] font-bold tracking-tight text-[var(--ng-text)] sm:text-3xl">
            Your Diet Plan
          </h1>
          <p className="mt-0.5 text-xs text-[var(--ng-text-muted)] sm:text-sm">
            Select your fitness goal &amp; track daily meals
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#d7f54a]/35 bg-[#d7f54a]/10 px-3 py-1 text-[11px] font-semibold text-[#d7f54a]">
            <Sparkles className="h-3 w-3" />
            {usingAssigned ? 'Assigned for You' : 'Coach Curated'}
          </span>
          <button
            type="button"
            onClick={() => setShowCustomModal(true)}
            className="inline-flex items-center gap-1 rounded-full bg-[#d7f54a] px-3 py-1 text-[11px] font-bold text-[#080a0a] transition hover:brightness-105"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
            Add Meal
          </button>
        </div>
      </div>

      {/* Responsive 2-column Bento layout */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        {/* Left Sticky Summary Column */}
        <div className="space-y-4 lg:sticky lg:top-20 lg:col-span-5">
          {/* Goal Switcher */}
          <div className="grid grid-cols-3 gap-1 rounded-2xl border border-[var(--ng-border)] bg-[var(--ng-surface)] p-1">
            {GOALS.map((goal) => {
              const active = activeMember.dietGoal === goal;
              return (
                <button
                  key={goal}
                  type="button"
                  onClick={() => setDietGoal(activeMember.id, goal)}
                  className={`rounded-xl py-2 text-xs font-semibold transition ${
                    active
                      ? 'bg-[#d7f54a] text-[#080a0a] shadow-sm'
                      : 'text-[var(--ng-text-muted)] hover:text-[var(--ng-text)]'
                  }`}
                >
                  {goal}
                </button>
              );
            })}
          </div>

          {/* Daily Calorie & Macro Progress Card */}
          <section className="rounded-2xl border border-[var(--ng-border)] bg-[var(--ng-surface)] p-4 sm:p-5">
            <p className="text-[11px] font-semibold tracking-[0.12em] text-[var(--ng-text-muted)] uppercase">
              Daily Calorie Intake
            </p>

            <div className="mt-4 flex items-center justify-between gap-4">
              <div>
                <div className="flex items-baseline gap-1.5">
                  <span className="tabular-nums text-3xl font-bold text-[var(--ng-text)]">
                    {consumedKcal}
                  </span>
                  <span className="tabular-nums text-xs text-[var(--ng-text-muted)]">
                    / {plan.targetKcal} kcal
                  </span>
                </div>
                <p className="mt-1 text-xs font-medium text-[var(--ng-text-muted)]">
                  {Math.max(0, plan.targetKcal - consumedKcal)} kcal remaining
                </p>
              </div>

              <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
                <svg className="h-24 w-24 -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="none"
                    stroke="var(--ng-border)"
                    strokeWidth="8"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="none"
                    stroke="#d7f54a"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-all duration-500 ease-out"
                  />
                </svg>
                <div className="absolute text-center">
                  <span className="tabular-nums text-sm font-bold text-[#d7f54a]">
                    {percentDone}%
                  </span>
                  <span className="block text-[9px] font-medium text-[var(--ng-text-muted)] uppercase">
                    Done
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[var(--ng-surface-2)]">
              <div
                className="h-full rounded-full bg-[#d7f54a] transition-all duration-300"
                style={{ width: `${percentDone}%` }}
              />
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2.5">
              {macroRows.map((macro) => {
                const pct = Math.min(
                  100,
                  Math.round((macro.consumed / macro.target) * 100)
                );
                return (
                  <div
                    key={macro.label}
                    className="rounded-xl border border-[var(--ng-border)] bg-[var(--ng-surface-2)] px-2.5 py-2.5 text-center"
                  >
                    <p className="text-[11px] text-[var(--ng-text-muted)]">
                      {macro.label}
                    </p>
                    <p className={`tabular-nums mt-0.5 text-sm font-bold ${macro.textClass}`}>
                      {macro.consumed > 0
                        ? `${macro.consumed}/${macro.target}g`
                        : `${macro.target}g`}
                    </p>
                    <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-black/20">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${macro.barClass}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Coach Personalized Note (if assigned by Manager Diet Studio) */}
          {usingAssigned && assigned?.coachNote && (
            <div className="rounded-2xl border border-[#d7f54a]/30 bg-[#d7f54a]/8 px-4 py-3">
              <p className="text-[10px] font-bold tracking-[0.12em] text-[#d7f54a] uppercase">
                Coach Note • Updated {assigned.updatedAt}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--ng-text)]">
                {assigned.coachNote}
              </p>
            </div>
          )}

          {/* Hydration Tracker Card */}
          <section className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--ng-border)] bg-[var(--ng-surface)] p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-400/25 bg-sky-500/10 text-sky-400">
                <Droplets className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[var(--ng-text)]">
                  Daily Water Intake
                </p>
                <p className="tabular-nums text-[11px] text-[var(--ng-text-muted)]">
                  {waterGlasses} / {waterGoal} glasses logged
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Decrease water glass"
                onClick={() => adjustWater(activeMember.id, -1)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--ng-border)] bg-[var(--ng-surface-2)] text-[var(--ng-text)] hover:border-[#d7f54a]/50"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Increase water glass"
                onClick={() => adjustWater(activeMember.id, 1)}
                className="flex h-8 items-center gap-1 rounded-lg bg-[#d7f54a] px-2.5 text-xs font-bold text-[#080a0a]"
              >
                <Plus className="h-3.5 w-3.5" />
                Glass
              </button>
            </div>
          </section>
        </div>

        {/* Right Meal Checklist Column */}
        <section className="space-y-3 lg:col-span-7">
          {allMeals.map((meal) => {
            const checked = checkedMealIds.includes(meal.id);
            const isCustom = meal.id.startsWith('custom-');
            return (
              <div
                key={meal.id}
                className={`flex items-start justify-between gap-3 rounded-2xl border p-4 transition ${
                  checked
                    ? 'border-[#d7f54a]/40 bg-[#d7f54a]/8'
                    : 'border-[var(--ng-border)] bg-[var(--ng-surface)] hover:border-[#d7f54a]/30'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleMeal(activeMember.id, meal.id)}
                  className="min-w-0 flex-1 text-left"
                >
                  <p className="tabular-nums text-[11px] font-semibold text-[#d7f54a]">
                    {meal.time} • {meal.slot}
                  </p>
                  <p
                    className={`mt-1 text-[15px] font-semibold text-[var(--ng-text)] ${
                      checked ? 'opacity-70 line-through' : ''
                    }`}
                  >
                    {meal.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--ng-text-muted)]">
                    {meal.description}
                  </p>
                  <p className="tabular-nums mt-2.5 text-[11px] text-[var(--ng-text-muted)]">
                    <span className="font-semibold text-[var(--ng-text)]">
                      {meal.kcal} kcal
                    </span>
                    <span className="mx-1.5 opacity-40">•</span>
                    <span>
                      P: {meal.protein}g &nbsp; C: {meal.carbs}g &nbsp; F: {meal.fats}g
                    </span>
                  </p>
                </button>

                <div className="flex items-center gap-2 pt-1">
                  {isCustom && (
                    <button
                      type="button"
                      aria-label={`Remove ${meal.title}`}
                      onClick={() => removeCustomMeal(activeMember.id, meal.id)}
                      className="rounded-lg p-1 text-[var(--ng-text-muted)] hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    aria-pressed={checked}
                    aria-label={`Mark ${meal.title} eaten`}
                    onClick={() => toggleMeal(activeMember.id, meal.id)}
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition ${
                      checked
                        ? 'border-[#d7f54a] bg-[#d7f54a] text-[#080a0a]'
                        : 'border-[var(--ng-border)] bg-[var(--ng-surface-2)] text-transparent'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" strokeWidth={3} />
                  </button>
                </div>
              </div>
            );
          })}
        </section>
      </div>

      {/* Add Custom Meal Modal */}
      {showCustomModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setShowCustomModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-[var(--ng-border)] bg-[var(--ng-surface)] p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[var(--ng-text)]">
                Add Custom Meal
              </h2>
              <button
                type="button"
                onClick={() => setShowCustomModal(false)}
                className="rounded-lg p-1 text-[var(--ng-text-muted)] hover:text-[var(--ng-text)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAddCustomMeal} className="mt-4 space-y-3">
              <label className="block">
                <span className="text-xs font-medium text-[var(--ng-text-muted)]">
                  Meal Name
                </span>
                <input
                  required
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Grilled Chicken Wrap"
                  className="mt-1 w-full rounded-xl border border-[var(--ng-border)] bg-[var(--ng-surface-2)] px-3 py-2 text-sm text-[var(--ng-text)] outline-none focus:border-[#d7f54a]"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-medium text-[var(--ng-text-muted)]">
                    Meal Slot
                  </span>
                  <select
                    value={slot}
                    onChange={(e) => setSlot(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[var(--ng-border)] bg-[var(--ng-surface-2)] px-3 py-2 text-sm text-[var(--ng-text)] outline-none focus:border-[#d7f54a]"
                  >
                    <option value="Breakfast">Breakfast</option>
                    <option value="Lunch">Lunch</option>
                    <option value="Snack">Snack</option>
                    <option value="Dinner">Dinner</option>
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-[var(--ng-text-muted)]">
                    Calories (kcal)
                  </span>
                  <input
                    type="number"
                    min="0"
                    value={kcal}
                    onChange={(e) => setKcal(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[var(--ng-border)] bg-[var(--ng-surface-2)] px-3 py-2 text-sm text-[var(--ng-text)] outline-none focus:border-[#d7f54a]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <label className="block">
                  <span className="text-[11px] text-[var(--ng-text-muted)]">
                    Protein (g)
                  </span>
                  <input
                    type="number"
                    min="0"
                    value={protein}
                    onChange={(e) => setProtein(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[var(--ng-border)] bg-[var(--ng-surface-2)] px-3 py-2 text-sm text-[var(--ng-text)] outline-none focus:border-[#d7f54a]"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] text-[var(--ng-text-muted)]">
                    Carbs (g)
                  </span>
                  <input
                    type="number"
                    min="0"
                    value={carbs}
                    onChange={(e) => setCarbs(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[var(--ng-border)] bg-[var(--ng-surface-2)] px-3 py-2 text-sm text-[var(--ng-text)] outline-none focus:border-[#d7f54a]"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] text-[var(--ng-text-muted)]">
                    Fats (g)
                  </span>
                  <input
                    type="number"
                    min="0"
                    value={fats}
                    onChange={(e) => setFats(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[var(--ng-border)] bg-[var(--ng-surface-2)] px-3 py-2 text-sm text-[var(--ng-text)] outline-none focus:border-[#d7f54a]"
                  />
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCustomModal(false)}
                  className="rounded-xl border border-[var(--ng-border)] px-4 py-2 text-xs font-semibold text-[var(--ng-text-muted)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#d7f54a] px-4 py-2 text-xs font-bold text-[#080a0a]"
                >
                  Save Meal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
