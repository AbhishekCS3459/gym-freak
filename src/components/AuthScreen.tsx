'use client';

import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  ShieldCheck,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { useGym } from '../context/GymContext';
import type { DietGoal } from '../types/gym';
import { getInitials } from '../utils/memberUtils';

export function AuthScreen() {
  const {
    members,
    setMode,
    signInAsMember,
    signInAsManager,
    registerMember,
    resetDemoData,
  } = useGym();

  const [tab, setTab] = useState<'signin' | 'register'>('signin');
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');

  // New Member Registration state
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regGoal, setRegGoal] = useState<DietGoal>('Maintenance');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim().toLowerCase();
    if (!q) return;

    if (q === 'admin' || q === 'manager') {
      signInAsManager();
      return;
    }

    const match = members.find(
      (m) =>
        m.code.toLowerCase() === q ||
        m.code.toLowerCase() === `ng-${q}` ||
        m.phone === q.replace(/\D/g, '')
    );

    if (!match) {
      setError('Member not found. Try NG-2048, 9876543210, or register below.');
      return;
    }
    setError('');
    signInAsMember(match.id);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regPhone.trim()) return;
    registerMember(regName, regPhone, regGoal);
  };

  return (
    <div className="studio-canvas animate-view-enter flex min-h-screen flex-col items-center justify-center px-4 py-10 text-white">
      <div className="surface-card w-full max-w-md space-y-5 rounded-3xl p-6 shadow-2xl">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D6FF27] font-display text-sm font-extrabold text-[#080A0A] shadow-sm">
              NG
            </div>
            <div>
              <p className="font-display text-xs font-bold tracking-[0.14em] text-[#D6FF27] uppercase">
                National Gym Gomia
              </p>
              <p className="text-xs text-slate-300">Member &amp; Manager Portal</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMode('landing')}
            className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#121922] px-3 py-1.5 text-[11px] font-medium text-slate-200 transition hover:border-white/30 hover:text-white"
          >
            <ArrowLeft className="h-3 w-3" />
            Website
          </button>
        </div>

        {/* Sign In / New Member Switcher */}
        <div className="grid grid-cols-2 gap-1 rounded-xl border border-white/10 bg-[#0e131a] p-1">
          <button
            type="button"
            onClick={() => setTab('signin')}
            className={`rounded-lg py-2 text-xs font-semibold transition ${
              tab === 'signin'
                ? 'bg-[#D6FF27] text-[#080A0A]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setTab('register')}
            className={`rounded-lg py-2 text-xs font-semibold transition ${
              tab === 'register'
                ? 'bg-[#D6FF27] text-[#080A0A]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            New Member
          </button>
        </div>

        {tab === 'signin' ? (
          <>
            <form onSubmit={handleLogin} className="space-y-3">
              <label className="block">
                <span className="text-xs font-medium text-slate-300">
                  Member ID or Mobile Number
                </span>
                <input
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setError('');
                  }}
                  placeholder="e.g. NG-2048 or 9876543210"
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#0e131a] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#D6FF27]"
                />
              </label>

              {error && <p className="text-xs text-rose-400">{error}</p>}

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D6FF27] py-2.5 text-sm font-bold text-[#080A0A] transition hover:brightness-105 active:scale-[0.99]"
              >
                <span>Continue</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="space-y-2.5 border-t border-white/10 pt-4">
              <p className="text-[11px] font-semibold tracking-[0.1em] text-slate-400 uppercase">
                Quick Switch Account
              </p>
              <div className="grid max-h-56 grid-cols-1 gap-2 overflow-y-auto pr-1">
                {members.slice(0, 4).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => signInAsMember(m.id)}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-[#141d27] px-3 py-2.5 text-left transition hover:border-[#D6FF27]/40"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#D6FF27]/15 text-xs font-bold text-[#D6FF27]">
                        {getInitials(m.name)}
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-white">
                          {m.name}
                          {m.role === 'manager' && (
                            <span className="ml-1.5 text-[10px] text-[#D6FF27]">
                              (Staff)
                            </span>
                          )}
                        </p>
                        <p className="tabular-nums text-[11px] text-slate-400">
                          #{m.code} • {m.phone}
                        </p>
                      </div>
                    </div>
                    <UserCheck className="h-4 w-4 text-slate-400" />
                  </button>
                ))}

                <button
                  type="button"
                  onClick={signInAsManager}
                  className="flex items-center justify-between rounded-xl border border-[#D6FF27]/30 bg-[#1d2715] px-3 py-2.5 text-left transition hover:border-[#D6FF27]/60"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#D6FF27] text-[#080A0A]">
                      <ShieldCheck className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">
                        Manager / Admin Dashboard
                      </p>
                      <p className="text-[11px] text-slate-300">
                        Footfall, Enquiries, Dues &amp; Member Desk
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#D6FF27]" />
                </button>
              </div>
            </div>
          </>
        ) : (
          <form onSubmit={handleRegister} className="space-y-3.5">
            <label className="block">
              <span className="text-xs font-medium text-slate-300">
                Full Name
              </span>
              <input
                required
                type="text"
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                placeholder="Enter your name"
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#0e131a] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#D6FF27]"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-300">
                Mobile Number
              </span>
              <input
                required
                type="tel"
                value={regPhone}
                onChange={(e) => setRegPhone(e.target.value)}
                placeholder="10-digit mobile number"
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#0e131a] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#D6FF27]"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-300">
                Fitness Goal
              </span>
              <select
                value={regGoal}
                onChange={(e) => setRegGoal(e.target.value as DietGoal)}
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#0e131a] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#D6FF27]"
              >
                <option value="Maintenance">Maintenance</option>
                <option value="Lean Muscle">Lean Muscle</option>
                <option value="Fat Loss">Fat Loss</option>
              </select>
            </label>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D6FF27] py-2.5 text-sm font-bold text-[#080A0A] transition hover:brightness-105"
            >
              <UserPlus className="h-4 w-4" />
              <span>Create Member Pass</span>
            </button>
          </form>
        )}

        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-400 transition hover:text-white"
          >
            <RotateCcw className="h-3 w-3" />
            Reset demo data
          </button>
        </div>
      </div>
    </div>
  );
}
