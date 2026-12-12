'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  BellRing,
  CheckCircle2,
  Clock,
  CreditCard,
  Globe,
  MessageSquareText,
  Package,
  QrCode,
  Share2,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import {
  APP_SOLUTIONS_MATRIX,
  DAY_WITH_APP_STEPS,
  FOUR_PROMISES,
} from '../../data/solutionsData';
import type { ManagerSectionView } from '../../types/gym';

interface ManagerSolutionsTabProps {
  onNavigateTab: (tab: ManagerSectionView) => void;
}

type ManagerPillarTab = 'all' | 'operations' | 'revenue' | 'growth';

const ACCENT_BAR: Record<string, string> = {
  lime: 'bg-[#d7f54a]',
  amber: 'bg-amber-400',
  emerald: 'bg-emerald-400',
  sky: 'bg-sky-400',
};

const SOLUTION_ICONS: Record<string, LucideIcon> = {
  'customer-management': Users,
  'membership-management': ShieldCheck,
  attendance: QrCode,
  'payment-management': CreditCard,
  'payment-follow-up': BellRing,
  'no-show-management': UserCheck,
  'whatsapp-automation': MessageSquareText,
  'sales-products': Package,
  'social-media': Share2,
  'online-presence': Globe,
  'business-analytics': BarChart3,
};

export function ManagerSolutionsTab({
  onNavigateTab,
}: ManagerSolutionsTabProps) {
  const [filter, setFilter] = useState<ManagerPillarTab>('all');

  const visibleRows = APP_SOLUTIONS_MATRIX.filter(
    (r) => filter === 'all' || r.category === filter
  );

  return (
    <div className="space-y-6 p-4 sm:p-5">
      {/* Four Promises Banner */}
      <section className="rounded-2xl border border-white/10 bg-[#0d141d] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.16em] text-[#d7f54a] uppercase">
              <ShieldCheck className="h-3.5 w-3.5" />
              Core Commitments
            </p>
            <h3 className="font-display mt-1 text-xl font-bold text-white sm:text-2xl">
              Four promises to you
            </h3>
          </div>
          <span className="text-[11px] text-slate-400">
            Built to eliminate register work &amp; revenue leakage
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FOUR_PROMISES.map((p, idx) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.06 }}
              className="rounded-xl border border-white/[0.08] bg-[#121b26] p-4"
            >
              <div className={`h-1.5 w-full rounded-full ${ACCENT_BAR[p.accent]}`} />
              <div className="mt-3 flex items-baseline justify-between">
                <h4 className="font-display text-lg font-bold text-white">{p.title}</h4>
                <span className="tabular-nums text-[11px] font-bold text-slate-500">
                  {p.number}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                {p.description}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Same Gym. Less Burden. Sculpted Solution Cards */}
      <section className="rounded-2xl border border-white/10 bg-[#0d141d] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-xl font-bold text-white sm:text-2xl">
              Same gym. Less burden.
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              Jump directly to any live operational module from the comparison cards
            </p>
          </div>

          <div className="inline-flex flex-wrap rounded-xl border border-white/10 bg-[#090e14] p-1 text-[11px]">
            {(
              [
                { id: 'all', label: 'All 11' },
                { id: 'operations', label: 'Floor & Members' },
                { id: 'revenue', label: 'Payments & Sales' },
                { id: 'growth', label: 'WhatsApp & Online' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilter(opt.id)}
                className={`rounded-lg px-3 py-1 font-semibold transition ${
                  filter === opt.id
                    ? 'bg-[#d7f54a] text-[#080a0a]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3.5 md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {visibleRows.map((row) => {
              const Icon = SOLUTION_ICONS[row.id] ?? CheckCircle2;
              return (
                <motion.div
                  key={row.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#121b26] p-4 transition hover:border-[#d7f54a]/40"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#d7f54a]/12 text-[#d7f54a]">
                          <Icon className="h-4 w-4" />
                        </div>
                        <h4 className="font-display text-sm font-bold text-white">
                          {row.area}
                        </h4>
                      </div>

                      {row.managerTargetTab && (
                        <button
                          type="button"
                          onClick={() => onNavigateTab(row.managerTargetTab!)}
                          className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-[#0c121a] px-2.5 py-1 text-[11px] font-semibold text-[#d7f54a] transition hover:border-[#d7f54a]/60"
                        >
                          Open
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      )}
                    </div>

                    <div className="mt-3 space-y-2 text-xs">
                      <p className="rounded-lg bg-[#090e14]/70 px-3 py-2 text-slate-400 line-through decoration-slate-600">
                        Now: {row.nowProcess}
                      </p>
                      <p className="flex items-start gap-2 rounded-lg border border-emerald-400/20 bg-emerald-500/[0.07] px-3 py-2 font-medium text-slate-100">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                        <span>{row.afterWithApp}</span>
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </section>

      {/* A Day With the App */}
      <section className="rounded-2xl border border-white/10 bg-[#0d141d] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.16em] text-amber-400 uppercase">
              <Clock className="h-3.5 w-3.5" />
              Daily Workflow
            </p>
            <h3 className="font-display mt-1 text-xl font-bold text-white sm:text-2xl">
              A day with the app
            </h3>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-3">
          {DAY_WITH_APP_STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-xl border border-white/[0.08] bg-[#121b26] p-4"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#d7f54a] text-sm font-extrabold text-[#080a0a]">
                  {item.step}
                </span>
                <div>
                  <h4 className="font-display text-base font-bold text-white">
                    {item.timeOfDay}
                  </h4>
                  <p className="text-[10px] font-semibold text-amber-300">
                    {item.badgeText}
                  </p>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-300">
                {item.summary}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
