'use client';

import { useState } from 'react';
import {
  Check,
  Download,
  LogOut,
  Pencil,
  QrCode,
  RefreshCw,
  Smartphone,
  X,
} from 'lucide-react';
import { VERIFIED_PLANS } from '../config/gymConfig';
import { useGym } from '../context/GymContext';
import type { PwaInstallState } from '../hooks/usePwaInstall';
import {
  calculateBmi,
  formatHumanDate,
  formatPhoneDisplay,
  getInitials,
  getMemberStatus,
} from '../utils/memberUtils';

interface MemberProfileProps {
  pwa: PwaInstallState;
  onOpenPass: () => void;
}

export function MemberProfile({ pwa, onOpenPass }: MemberProfileProps) {
  const {
    activeMember,
    todayIso,
    updateBodyMetrics,
    updateMemberDetails,
    assignMemberPlan,
    signOut,
  } = useGym();

  const [editingIdentity, setEditingIdentity] = useState(false);
  const [nameInput, setNameInput] = useState(activeMember.name);
  const [phoneInput, setPhoneInput] = useState(activeMember.phone);

  const [editingMetrics, setEditingMetrics] = useState(false);
  const [weightInput, setWeightInput] = useState(String(activeMember.weightKg));
  const [heightInput, setHeightInput] = useState(String(activeMember.heightCm));

  const [showPlanModal, setShowPlanModal] = useState(false);

  const status = getMemberStatus(activeMember, todayIso);
  const bmiStr = calculateBmi(activeMember.weightKg, activeMember.heightCm);
  const bmiNum = Number.parseFloat(bmiStr);

  const bmiMarkerPct = Number.isFinite(bmiNum)
    ? Math.max(2, Math.min(98, ((bmiNum - 15) / 20) * 100))
    : 50;

  const bmiCategory = !Number.isFinite(bmiNum)
    ? '—'
    : bmiNum < 18.5
    ? 'Underweight'
    : bmiNum < 25
    ? 'Healthy Range'
    : bmiNum < 30
    ? 'Overweight'
    : 'Elevated';

  const handleSaveIdentity = () => {
    if (!nameInput.trim()) return;
    updateMemberDetails(activeMember.id, {
      name: nameInput.trim(),
      phone: phoneInput.replace(/\D/g, '').slice(-10) || activeMember.phone,
    });
    setEditingIdentity(false);
  };

  const handleSaveMetrics = () => {
    const w = parseFloat(weightInput);
    const h = parseFloat(heightInput);
    if (
      Number.isFinite(w) &&
      w > 25 &&
      w < 250 &&
      Number.isFinite(h) &&
      h > 100 &&
      h < 240
    ) {
      updateBodyMetrics(activeMember.id, Number(w.toFixed(1)), Math.round(h));
      setEditingMetrics(false);
    }
  };

  const badgeTone =
    status.tone === 'emerald'
      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
      : status.tone === 'amber'
      ? 'border-amber-500/30 bg-amber-500/10 text-amber-300'
      : status.tone === 'rose'
      ? 'border-rose-500/30 bg-rose-500/10 text-rose-400'
      : 'border-[var(--ng-border)] bg-[var(--ng-surface-2)] text-[var(--ng-text-muted)]';

  return (
    <div className="animate-view-enter space-y-5 px-4 pt-5 pb-28 sm:px-6 min-[760px]:pb-12">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-[24px] font-bold tracking-tight text-[var(--ng-text)] sm:text-3xl">
          Profile
        </h1>
        <button
          type="button"
          onClick={onOpenPass}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#d7f54a]/35 bg-[#d7f54a]/10 px-3 py-1.5 text-xs font-semibold text-[#d7f54a] transition hover:bg-[#d7f54a]/20"
        >
          <QrCode className="h-3.5 w-3.5" />
          View ID Pass
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        {/* Left Identity & Membership Column */}
        <div className="space-y-4 lg:col-span-5">
          {/* Identity Card (Editable) */}
          <section className="rounded-2xl border border-[var(--ng-border)] bg-[var(--ng-surface)] p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-4 min-w-0">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#d7f54a] to-emerald-400 text-lg font-extrabold text-[#080a0a]">
                  {getInitials(activeMember.name)}
                </div>
                {!editingIdentity ? (
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="truncate text-base font-bold text-[var(--ng-text)]">
                        {activeMember.name}
                      </h2>
                      <span className="tabular-nums rounded-md bg-[#d7f54a]/15 px-2 py-0.5 text-[11px] font-semibold text-[#d7f54a]">
                        #{activeMember.code}
                      </span>
                    </div>
                    <p className="tabular-nums mt-0.5 text-xs text-[var(--ng-text-muted)]">
                      {formatPhoneDisplay(activeMember.phone)}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[var(--ng-text-muted)]">
                      Member since {activeMember.memberSince}
                    </p>
                  </div>
                ) : (
                  <div className="flex-1 space-y-2">
                    <input
                      type="text"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      placeholder="Full name"
                      className="w-full rounded-xl border border-[var(--ng-border)] bg-[var(--ng-surface-2)] px-3 py-1.5 text-xs text-[var(--ng-text)] outline-none focus:border-[#d7f54a]"
                    />
                    <input
                      type="tel"
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      placeholder="10-digit phone"
                      className="w-full rounded-xl border border-[var(--ng-border)] bg-[var(--ng-surface-2)] px-3 py-1.5 text-xs text-[var(--ng-text)] outline-none focus:border-[#d7f54a]"
                    />
                  </div>
                )}
              </div>

              {!editingIdentity ? (
                <button
                  type="button"
                  aria-label="Edit profile info"
                  onClick={() => {
                    setNameInput(activeMember.name);
                    setPhoneInput(activeMember.phone);
                    setEditingIdentity(true);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#d7f54a] hover:opacity-80"
                >
                  <Pencil className="h-3 w-3" />
                  Edit
                </button>
              ) : (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleSaveIdentity}
                    className="rounded-lg bg-[#d7f54a] px-2.5 py-1 text-[11px] font-bold text-[#080a0a]"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingIdentity(false)}
                    className="rounded-lg border border-[var(--ng-border)] p-1 text-[var(--ng-text-muted)]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* Membership Plan Card */}
          <section className="rounded-2xl border border-[var(--ng-border)] bg-[var(--ng-surface)] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold tracking-[0.12em] text-[var(--ng-text-muted)] uppercase">
                Membership Plan
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badgeTone}`}
              >
                {status.tone === 'emerald' ? 'Paid • Active' : status.label}
              </span>
            </div>

            <div className="mt-2.5 flex items-center justify-between gap-2">
              <p className="text-base font-bold text-[var(--ng-text)]">
                {activeMember.planName ?? 'No Active Plan'}
              </p>
              <button
                type="button"
                onClick={() => setShowPlanModal(true)}
                className="inline-flex items-center gap-1 rounded-xl border border-[#d7f54a]/35 bg-[#d7f54a]/10 px-2.5 py-1 text-[11px] font-semibold text-[#d7f54a] hover:bg-[#d7f54a]/20"
              >
                <RefreshCw className="h-3 w-3" />
                Change / Renew
              </button>
            </div>

            <div className="mt-3.5 flex items-center justify-between border-t border-[var(--ng-border)] pt-3 text-xs">
              <span className="tabular-nums text-[var(--ng-text-muted)]">
                {activeMember.planEndsAt
                  ? `Valid till: ${formatHumanDate(activeMember.planEndsAt)}`
                  : 'Contact front desk to activate'}
              </span>
              {status.daysLeft !== null && (
                <span
                  className={`tabular-nums font-semibold ${
                    status.daysLeft >= 0 ? 'text-[#d7f54a]' : 'text-rose-400'
                  }`}
                >
                  {status.daysLeft >= 0
                    ? `${status.daysLeft} Days Left`
                    : `Expired ${Math.abs(status.daysLeft)}d ago`}
                </span>
              )}
            </div>
          </section>

          {/* Sign Out Button */}
          <button
            type="button"
            onClick={signOut}
            className="hidden w-full items-center gap-3 rounded-2xl border border-[var(--ng-border)] bg-[var(--ng-surface)] px-4 py-3.5 text-left text-sm font-semibold text-rose-400 transition hover:border-rose-500/30 hover:bg-rose-500/5 lg:flex"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>

        {/* Right Body Metrics & PWA Column */}
        <div className="space-y-4 lg:col-span-7">
          {/* Body Metrics Card */}
          <section className="rounded-2xl border border-[var(--ng-border)] bg-[var(--ng-surface)] p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold tracking-[0.12em] text-[var(--ng-text-muted)] uppercase">
                Body Metrics
              </span>
              {!editingMetrics ? (
                <button
                  type="button"
                  onClick={() => {
                    setWeightInput(String(activeMember.weightKg));
                    setHeightInput(String(activeMember.heightCm));
                    setEditingMetrics(true);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#d7f54a] transition hover:opacity-80"
                >
                  <Pencil className="h-3 w-3" />
                  Edit
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSaveMetrics}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#d7f54a] px-2.5 py-1 text-[11px] font-bold text-[#080a0a]"
                  >
                    <Check className="h-3 w-3" />
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingMetrics(false)}
                    className="inline-flex items-center justify-center rounded-lg border border-[var(--ng-border)] p-1 text-[var(--ng-text-muted)] hover:text-[var(--ng-text)]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>

            {!editingMetrics ? (
              <>
                <div className="mt-3 grid grid-cols-3 gap-2.5">
                  <div className="rounded-xl border border-[var(--ng-border)] bg-[var(--ng-surface-2)] px-3 py-3 text-center">
                    <p className="text-[11px] text-[var(--ng-text-muted)]">Weight</p>
                    <p className="tabular-nums mt-1 text-base font-bold text-[var(--ng-text)]">
                      {activeMember.weightKg} kg
                    </p>
                  </div>
                  <div className="rounded-xl border border-[var(--ng-border)] bg-[var(--ng-surface-2)] px-3 py-3 text-center">
                    <p className="text-[11px] text-[var(--ng-text-muted)]">Height</p>
                    <p className="tabular-nums mt-1 text-base font-bold text-[var(--ng-text)]">
                      {activeMember.heightCm} cm
                    </p>
                  </div>
                  <div className="rounded-xl border border-[var(--ng-border)] bg-[var(--ng-surface-2)] px-3 py-3 text-center">
                    <p className="text-[11px] text-[var(--ng-text-muted)]">BMI</p>
                    <p className="tabular-nums mt-1 text-base font-bold text-[#d7f54a]">
                      {bmiStr}
                    </p>
                  </div>
                </div>

                {/* Visual BMI Spectrum Bar */}
                <div className="mt-4 rounded-xl border border-[var(--ng-border)] bg-[var(--ng-surface-2)] p-3">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[var(--ng-text-muted)]">
                      BMI Index Spectrum
                    </span>
                    <span className="font-semibold text-emerald-400">
                      {bmiCategory}
                    </span>
                  </div>
                  <div className="relative mt-2.5 h-2 w-full rounded-full bg-gradient-to-r from-sky-400 via-emerald-400 via-55% to-rose-400">
                    <span
                      className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#080a0a] bg-white shadow"
                      style={{ left: `${bmiMarkerPct}%` }}
                    />
                  </div>
                  <div className="tabular-nums mt-1.5 flex justify-between text-[10px] text-[var(--ng-text-muted)]">
                    <span>15</span>
                    <span>18.5</span>
                    <span>25</span>
                    <span>30+</span>
                  </div>
                </div>
              </>
            ) : (
              <div className="mt-3 grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-[11px] text-[var(--ng-text-muted)]">
                    Weight (kg)
                  </span>
                  <input
                    type="number"
                    step="0.1"
                    value={weightInput}
                    onChange={(e) => setWeightInput(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[var(--ng-border)] bg-[var(--ng-surface-2)] px-3 py-2 text-sm text-[var(--ng-text)] outline-none focus:border-[#d7f54a]"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] text-[var(--ng-text-muted)]">
                    Height (cm)
                  </span>
                  <input
                    type="number"
                    value={heightInput}
                    onChange={(e) => setHeightInput(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[var(--ng-border)] bg-[var(--ng-surface-2)] px-3 py-2 text-sm text-[var(--ng-text)] outline-none focus:border-[#d7f54a]"
                  />
                </label>
              </div>
            )}
          </section>

          {/* PWA App Install Card */}
          <section className="flex items-center justify-between rounded-2xl border border-[var(--ng-border)] bg-[var(--ng-surface)] p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#d7f54a]/25 bg-[#d7f54a]/10 text-[#d7f54a]">
                <Smartphone className="h-4.5 w-4.5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[var(--ng-text)]">
                  {pwa.isStandalone ? 'Mobile App Mode Active' : 'Install Mobile App'}
                </p>
                <p className="text-[11px] text-[var(--ng-text-muted)]">
                  {pwa.isStandalone
                    ? 'Running offline-ready from Home Screen'
                    : 'Add NG Gomia to your home screen for 1-tap check-in'}
                </p>
              </div>
            </div>
            {!pwa.isStandalone && (
              <button
                type="button"
                onClick={() => void pwa.triggerInstall()}
                className="inline-flex items-center gap-1 rounded-xl bg-[#d7f54a] px-3 py-1.5 text-xs font-bold text-[#080a0a] transition hover:brightness-105 active:scale-95"
              >
                <Download className="h-3.5 w-3.5" />
                Install
              </button>
            )}
          </section>

          {/* Mobile Sign Out Button */}
          <button
            type="button"
            onClick={signOut}
            className="flex w-full items-center gap-3 rounded-2xl border border-[var(--ng-border)] bg-[var(--ng-surface)] px-4 py-3.5 text-left text-sm font-semibold text-rose-400 transition hover:border-rose-500/25 hover:bg-rose-500/5 active:scale-[0.99] lg:hidden"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Renew / Switch Plan Modal */}
      {showPlanModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setShowPlanModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-[var(--ng-border)] bg-[var(--ng-surface)] p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[var(--ng-text)]">
                Select Membership Plan
              </h2>
              <button
                type="button"
                onClick={() => setShowPlanModal(false)}
                className="rounded-lg p-1 text-[var(--ng-text-muted)] hover:text-[var(--ng-text)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5">
              {VERIFIED_PLANS.map((plan) => (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => {
                    assignMemberPlan(activeMember.id, plan.name, plan.validityDays);
                    setShowPlanModal(false);
                  }}
                  className="flex w-full items-center justify-between rounded-xl border border-[var(--ng-border)] bg-[var(--ng-surface-2)] p-3.5 text-left transition hover:border-[#d7f54a]"
                >
                  <div>
                    <p className="text-sm font-bold text-[var(--ng-text)]">
                      {plan.name}
                    </p>
                    <p className="text-[11px] text-[var(--ng-text-muted)]">
                      {plan.durationLabel} • Activate immediately
                    </p>
                  </div>
                  <span className="rounded-lg bg-[#d7f54a] px-2.5 py-1 text-[11px] font-bold text-[#080a0a]">
                    Select
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
