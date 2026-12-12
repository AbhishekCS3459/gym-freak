'use client';

import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  BellRing,
  CheckCircle2,
  CreditCard,
  Globe,
  MessageSquareText,
  Package,
  QrCode,
  Share2,
  ShieldCheck,
  Smartphone,
  UserCheck,
  Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import {
  APP_SOLUTIONS_MATRIX,
  DAY_WITH_APP_STEPS,
  FOUR_PROMISES,
} from '../../data/solutionsData';

interface LandingAppSolutionsProps {
  onOpenMemberPortal: () => void;
  onEnquireNow: () => void;
}

type PillarTab = 'operations' | 'revenue' | 'growth' | 'all';

const PILLAR_TABS: { id: PillarTab; label: string; count: number }[] = [
  { id: 'operations', label: 'Floor & Members', count: 4 },
  { id: 'revenue', label: 'Payments & Sales', count: 4 },
  { id: 'growth', label: 'WhatsApp & Online', count: 3 },
  { id: 'all', label: 'View All 11', count: 11 },
];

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

const PROMISE_BAR: Record<string, string> = {
  lime: 'bg-[#D6FF27]',
  amber: 'bg-orange-500',
  emerald: 'bg-emerald-400',
  sky: 'bg-sky-400',
};

export function LandingAppSolutions({
  onOpenMemberPortal,
  onEnquireNow,
}: LandingAppSolutionsProps) {
  const shouldReduceMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState<PillarTab>('operations');

  const visibleSolutions = APP_SOLUTIONS_MATRIX.filter((row) => {
    if (activeTab === 'all') return true;
    return row.category === activeTab;
  });

  return (
    <section
      id="promises"
      className="border-t border-slate-400/15 bg-[#0c1118] py-20 sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Part 1: Four Promises To You */}
        <motion.div
          initial={shouldReduceMotion ? undefined : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.55 }}
          className="max-w-3xl"
        >
          <p className="text-[11px] font-semibold tracking-[0.2em] text-[#D6FF27] uppercase">
            BUILT AROUND REAL GYM WORKFLOWS
          </p>
          <h2 className="font-display mt-3 text-3xl leading-[1.02] font-bold tracking-tight text-[#F5F7F2] uppercase sm:text-5xl">
            FOUR PROMISES TO YOU.
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#A1A99F] sm:text-base">
            National Gym Gomia replaces scattered paper registers with a unified PWA
            built for both members on the floor and gym leadership at the front desk.
          </p>
        </motion.div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FOUR_PROMISES.map((promise, idx) => (
            <motion.div
              key={promise.id}
              initial={shouldReduceMotion ? undefined : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, delay: idx * 0.07 }}
              className="surface-card rounded-2xl p-6"
            >
              <div className={`h-1.5 w-full rounded-full ${PROMISE_BAR[promise.accent]}`} />
              <div className="mt-5 flex items-baseline justify-between">
                <h3 className="font-display text-2xl font-bold text-[#F5F7F2]">
                  {promise.title}
                </h3>
                <span className="tabular-nums text-xs font-bold text-[#747D73]">
                  {promise.number}
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#CBD5E1]">
                {promise.description}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Part 2: Same Gym. Less Burden. — Interactive Editorial Bento Showcase */}
        <div className="mt-24">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.2em] text-orange-400 uppercase">
                HOW THE APP TRANSFORMS OPERATIONS
              </p>
              <h3 className="font-display mt-2 text-3xl leading-[1.02] font-bold tracking-tight text-[#F5F7F2] uppercase sm:text-5xl">
                SAME GYM. <span className="text-[#D6FF27]">LESS BURDEN.</span>
              </h3>
            </div>

            {/* Spring Animated Pillar Tabs */}
            <div className="inline-flex flex-wrap gap-1 rounded-2xl border border-white/10 bg-[#121923] p-1.5">
              {PILLAR_TABS.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                      active ? 'text-[#080A0A]' : 'text-[#A1A99F] hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="landing-solutions-pill"
                        transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-[#D6FF27]"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1.5">
                      <span>{tab.label}</span>
                      <span
                        className={`tabular-nums rounded-md px-1.5 py-0.5 text-[10px] ${
                          active
                            ? 'bg-[#080A0A]/15 text-[#080A0A]'
                            : 'bg-white/5 text-slate-400'
                        }`}
                      >
                        {tab.count}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sculpted Interactive Bento Grid (No dull spreadsheet table) */}
          <motion.div
            layout
            className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2"
          >
            <AnimatePresence mode="popLayout">
              {visibleSolutions.map((item, idx) => {
                const Icon = SOLUTION_ICONS[item.id] ?? CheckCircle2;
                return (
                  <motion.div
                    key={item.id}
                    layout
                    initial={
                      shouldReduceMotion
                        ? undefined
                        : { opacity: 0, y: 14, scale: 0.98 }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={
                      shouldReduceMotion
                        ? undefined
                        : { opacity: 0, scale: 0.97 }
                    }
                    transition={{
                      duration: 0.3,
                      delay: idx * 0.03,
                    }}
                    className="surface-card-interactive group flex flex-col justify-between rounded-2xl p-6"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D6FF27]/25 bg-[#D6FF27]/10 text-[#D6FF27] transition group-hover:bg-[#D6FF27] group-hover:text-[#080A0A]">
                            <Icon className="h-5 w-5" strokeWidth={1.9} />
                          </div>
                          <h4 className="font-display text-lg font-bold text-[#F5F7F2] sm:text-xl">
                            {item.area}
                          </h4>
                        </div>
                        <span className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                          {item.shortArea}
                        </span>
                      </div>

                      {/* Old Way vs Upgraded Reality */}
                      <div className="mt-5 space-y-2.5">
                        <div className="flex items-start gap-2.5 rounded-xl border border-white/[0.05] bg-[#0a0f15]/70 px-3.5 py-2.5">
                          <span className="mt-0.5 shrink-0 rounded bg-white/5 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-slate-400 uppercase">
                            Now
                          </span>
                          <p className="text-xs leading-relaxed text-slate-400 line-through decoration-slate-600/80">
                            {item.nowProcess}
                          </p>
                        </div>

                        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-400/20 bg-emerald-500/[0.06] px-3.5 py-3">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00E5A3]" />
                          <div>
                            <span className="block text-[9px] font-bold tracking-wider text-[#D6FF27] uppercase">
                              After (With App)
                            </span>
                            <p className="mt-0.5 text-sm font-medium leading-snug text-[#F5F7F2]">
                              {item.afterWithApp}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Part 3: A Day With The App */}
        <div className="mt-20 rounded-2xl border border-slate-400/20 bg-[#141c26] p-6 sm:p-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.2em] text-orange-400 uppercase">
                DAILY WORKFLOW
              </p>
              <h3 className="font-display mt-2 text-3xl font-bold tracking-tight text-[#F5F7F2] sm:text-4xl">
                A day with the app
              </h3>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onOpenMemberPortal}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#0e131a] px-5 py-2.5 text-xs font-bold tracking-[0.06em] text-[#F5F7F2] uppercase transition hover:border-[#D6FF27]/60 hover:text-[#D6FF27]"
              >
                <Smartphone className="h-3.5 w-3.5 text-[#D6FF27]" />
                Try App Portal
              </button>
              <button
                type="button"
                onClick={onEnquireNow}
                className="inline-flex items-center gap-2 rounded-full bg-[#D6FF27] px-5 py-2.5 text-xs font-bold tracking-[0.06em] text-[#080A0A] uppercase transition hover:bg-[#B9E91B]"
              >
                Join Today
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {DAY_WITH_APP_STEPS.map((item, idx) => (
              <motion.div
                key={item.step}
                initial={shouldReduceMotion ? undefined : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="rounded-2xl border border-white/[0.08] bg-[#0e141c] p-5"
              >
                <div className="flex items-center gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-orange-500 text-base font-extrabold text-white shadow-[0_0_24px_rgba(249,115,22,0.35)]">
                    {item.step}
                  </span>
                  <div>
                    <h4 className="font-display text-xl font-bold text-[#F5F7F2]">
                      {item.timeOfDay}
                    </h4>
                    <p className="text-[11px] font-semibold text-[#D6FF27]">
                      {item.badgeText}
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-[#CBD5E1]">
                  {item.summary}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
