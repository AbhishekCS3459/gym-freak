'use client';

import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  CreditCard,
  IndianRupee,
  Package,
  Plus,
  ShoppingBag,
  Trash2,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import { useGym } from '../../context/GymContext';
import { diffDays, LAST_MONTH_BASELINE_WEEKS } from '../../data/seedData';
import type { RevenueTransaction } from '../../types/gym';

export function ManagerAnalyticsTab() {
  const {
    todayIso,
    staff,
    transactions,
    products,
    monthlyOverhead,
    addStaffMember,
    updateStaffMember,
    removeStaffMember,
    setMonthlyOverhead,
    addTransaction,
    sellProduct,
  } = useGym();

  const [chartView, setChartView] = useState<'bars' | 'curve'>('bars');
  const [hoveredWeekIdx, setHoveredWeekIdx] = useState<number | null>(null);

  // Add Staff form
  const [staffName, setStaffName] = useState('');
  const [staffRole, setStaffRole] = useState('Floor Trainer');
  const [staffSalary, setStaffSalary] = useState('10000');

  // Add Revenue Collection form
  const [txTitle, setTxTitle] = useState('');
  const [txCategory, setTxCategory] = useState<RevenueTransaction['category']>('Membership');
  const [txMethod, setTxMethod] = useState<RevenueTransaction['method']>('UPI');
  const [txAmount, setTxAmount] = useState('2500');

  // Compute weekly earnings for This Month vs Last Month
  const weeklyData = useMemo(() => {
    const thisMonthWeeks = [0, 0, 0, 0];

    for (const tx of transactions) {
      const age = diffDays(tx.date, todayIso); // 0 = today, 11 = 11 days ago
      if (age >= 10) {
        thisMonthWeeks[0] += tx.amount;
      } else if (age >= 7) {
        thisMonthWeeks[1] += tx.amount;
      } else if (age >= 4) {
        thisMonthWeeks[2] += tx.amount;
      } else {
        thisMonthWeeks[3] += tx.amount;
      }
    }

    return LAST_MONTH_BASELINE_WEEKS.map((w, idx) => {
      const currentVal = thisMonthWeeks[idx];
      const deltaPct =
        w.lastMonth > 0
          ? Math.round(((currentVal - w.lastMonth) / w.lastMonth) * 100)
          : 0;
      return {
        label: w.label,
        thisMonth: currentVal,
        lastMonth: w.lastMonth,
        deltaPct,
      };
    });
  }, [transactions, todayIso]);

  const totals = useMemo(() => {
    const thisMonthGross = transactions.reduce((s, t) => s + t.amount, 0);
    const lastMonthGross = LAST_MONTH_BASELINE_WEEKS.reduce(
      (s, w) => s + w.lastMonth,
      0
    );
    const grossDeltaPct =
      lastMonthGross > 0
        ? Math.round(((thisMonthGross - lastMonthGross) / lastMonthGross) * 100)
        : 0;

    const totalSalaries = staff.reduce((s, st) => s + st.monthlySalary, 0);
    const paidSalaries = staff
      .filter((s) => s.paidThisMonth)
      .reduce((s, st) => s + st.monthlySalary, 0);
    const netProfit = thisMonthGross - totalSalaries - monthlyOverhead;
    const profitMargin =
      thisMonthGross > 0 ? Math.round((netProfit / thisMonthGross) * 100) : 0;

    // Last month estimated net profit using same overhead baseline for delta
    const lastMonthNet = lastMonthGross - totalSalaries - monthlyOverhead;
    const netDiff = netProfit - lastMonthNet;

    const upiTotal = transactions
      .filter((t) => t.method === 'UPI')
      .reduce((s, t) => s + t.amount, 0);
    const cashTotal = transactions
      .filter((t) => t.method === 'Cash')
      .reduce((s, t) => s + t.amount, 0);
    const membershipTotal = transactions
      .filter((t) => t.category === 'Membership')
      .reduce((s, t) => s + t.amount, 0);
    const supplementTotal = transactions
      .filter((t) => t.category === 'Supplements')
      .reduce((s, t) => s + t.amount, 0);

    return {
      thisMonthGross,
      lastMonthGross,
      grossDeltaPct,
      totalSalaries,
      paidSalaries,
      netProfit,
      profitMargin,
      netDiff,
      upiTotal,
      cashTotal,
      membershipTotal,
      supplementTotal,
    };
  }, [transactions, staff, monthlyOverhead]);

  const maxBarValue = useMemo(() => {
    const vals = weeklyData.flatMap((w) => [w.thisMonth, w.lastMonth]);
    return Math.max(5000, ...vals);
  }, [weeklyData]);

  // SVG Cumulative Curve points
  const curveGeometry = useMemo(() => {
    let cumThis = 0;
    let cumLast = 0;
    const points = weeklyData.map((w, i) => {
      cumThis += w.thisMonth;
      cumLast += w.lastMonth;
      return {
        label: w.label,
        thisCum: cumThis,
        lastCum: cumLast,
        x: 36 + i * 116,
      };
    });
    const maxCum = Math.max(
      10000,
      ...points.map((p) => Math.max(p.thisCum, p.lastCum))
    );
    const toY = (val: number) => 176 - (val / maxCum) * 144;
    const thisPath = points
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${toY(p.thisCum).toFixed(1)}`)
      .join(' ');
    const lastPath = points
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${toY(p.lastCum).toFixed(1)}`)
      .join(' ');
    const thisArea = `${thisPath} L ${points[points.length - 1].x} 176 L ${points[0].x} 176 Z`;

    return { points, thisPath, lastPath, thisArea, toY };
  }, [weeklyData]);

  const ringRadius = 38;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const clampedMargin = Math.max(0, Math.min(100, totals.profitMargin));
  const ringOffset = ringCircumference - (clampedMargin / 100) * ringCircumference;

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    const salaryNum = Math.max(0, Number(staffSalary) || 0);
    if (!staffName.trim() || salaryNum <= 0) return;
    addStaffMember({
      name: staffName.trim(),
      role: staffRole.trim() || 'Gym Staff',
      monthlySalary: salaryNum,
      paidThisMonth: false,
    });
    setStaffName('');
    setStaffSalary('10000');
  };

  const handleRecordTx = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Math.max(0, Number(txAmount) || 0);
    if (!txTitle.trim() || amt <= 0) return;
    addTransaction({
      date: todayIso,
      title: txTitle.trim(),
      category: txCategory,
      method: txMethod,
      amount: amt,
    });
    setTxTitle('');
    setTxAmount('2500');
  };

  const activeHover = hoveredWeekIdx !== null ? weeklyData[hoveredWeekIdx] : null;

  return (
    <div className="space-y-5 p-4 sm:p-5">
      {/* Top P&L Financial KPI Strip */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        {/* Gross Earnings */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="rounded-xl border border-white/10 bg-[#121923] p-4"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-slate-300">
              This Month Earnings
            </span>
            <span
              className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                totals.grossDeltaPct >= 0
                  ? 'bg-emerald-500/15 text-emerald-400'
                  : 'bg-rose-500/15 text-rose-400'
              }`}
            >
              {totals.grossDeltaPct >= 0 ? (
                <ArrowUpRight className="h-3 w-3" />
              ) : (
                <ArrowDownRight className="h-3 w-3" />
              )}
              {totals.grossDeltaPct >= 0 ? '+' : ''}
              {totals.grossDeltaPct}%
            </span>
          </div>
          <p className="tabular-nums mt-2 text-2xl font-bold text-white">
            ₹{totals.thisMonthGross.toLocaleString('en-IN')}
          </p>
          <p className="tabular-nums mt-1 text-[11px] text-slate-400">
            Last month: ₹{totals.lastMonthGross.toLocaleString('en-IN')}
          </p>
        </motion.div>

        {/* Staff Salaries */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.05 }}
          className="rounded-xl border border-white/10 bg-[#121923] p-4"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-slate-300">
              Staff Payroll ({staff.length})
            </span>
            <Users className="h-3.5 w-3.5 text-amber-400" />
          </div>
          <p className="tabular-nums mt-2 text-2xl font-bold text-amber-300">
            ₹{totals.totalSalaries.toLocaleString('en-IN')}
          </p>
          <p className="tabular-nums mt-1 text-[11px] text-slate-400">
            Paid: ₹{totals.paidSalaries.toLocaleString('en-IN')} • Pending: ₹
            {(totals.totalSalaries - totals.paidSalaries).toLocaleString('en-IN')}
          </p>
        </motion.div>

        {/* Fixed Overhead */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.1 }}
          className="rounded-xl border border-white/10 bg-[#121923] p-4"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-slate-300">
              Rent &amp; Utilities
            </span>
            <Wallet className="h-3.5 w-3.5 text-sky-400" />
          </div>
          <div className="mt-1.5 flex items-center gap-1.5">
            <span className="text-lg font-bold text-slate-400">₹</span>
            <input
              type="number"
              min="0"
              step="500"
              aria-label="Monthly Rent and Utilities Overhead"
              value={monthlyOverhead}
              onChange={(e) => setMonthlyOverhead(Number(e.target.value) || 0)}
              className="tabular-nums w-full rounded-lg border border-white/10 bg-[#0b1016] px-2.5 py-1 text-lg font-bold text-white outline-none focus:border-[#d7f54a]/60"
            />
          </div>
          <p className="mt-1 text-[10px] text-slate-400">
            Editable monthly fixed overhead
          </p>
        </motion.div>

        {/* Net Profit */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.15 }}
          className={`rounded-xl border p-4 ${
            totals.netProfit >= 0
              ? 'border-[#d7f54a]/35 bg-[#d7f54a]/8'
              : 'border-rose-500/35 bg-rose-500/10'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-[0.06em] text-[#d7f54a] uppercase">
              Net Profit (After Salary)
            </span>
            <TrendingUp className="h-3.5 w-3.5 text-[#d7f54a]" />
          </div>
          <p
            className={`tabular-nums mt-2 text-2xl font-bold ${
              totals.netProfit >= 0 ? 'text-[#d7f54a]' : 'text-rose-400'
            }`}
          >
            {totals.netProfit < 0 ? '-' : ''}₹
            {Math.abs(totals.netProfit).toLocaleString('en-IN')}
          </p>
          <p className="tabular-nums mt-1 text-[11px] text-slate-300">
            {totals.profitMargin}% margin •{' '}
            {totals.netDiff >= 0 ? `+₹${totals.netDiff.toLocaleString('en-IN')}` : `-₹${Math.abs(totals.netDiff).toLocaleString('en-IN')}`}{' '}
            vs last month
          </p>
        </motion.div>
      </div>

      {/* Main Chart Row: Earnings Graph (Left 7 cols) + Net Profit Margin & Split (Right 5 cols) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Earnings Comparison Graph: This Month vs Last Month */}
        <section className="rounded-xl border border-white/10 bg-[#121923] p-4 sm:p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white">
                  Total Earnings: This Month vs Last Month
                </h3>
                <span className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[10px] text-slate-400">
                  Demo Ledger
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Includes memberships, renewals, and supplement counter sales
              </p>
            </div>

            <div className="inline-flex rounded-lg border border-white/10 bg-[#0b1016] p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => setChartView('bars')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-semibold transition ${
                  chartView === 'bars'
                    ? 'bg-[#d7f54a] text-[#080a0a]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <BarChart3 className="h-3 w-3" />
                Weekly Bars
              </button>
              <button
                type="button"
                onClick={() => setChartView('curve')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-semibold transition ${
                  chartView === 'curve'
                    ? 'bg-[#d7f54a] text-[#080a0a]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <TrendingUp className="h-3 w-3" />
                Growth Curve
              </button>
            </div>
          </div>

          {/* Legend & Interactive Hover Summary */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/[0.07] bg-[#0d131b] px-3 py-2 text-[11px]">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5 text-slate-200">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#d7f54a]" />
                This Month
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-400">
                <span className="h-2.5 w-2.5 rounded-sm bg-slate-500/70" />
                Last Month
              </span>
            </div>

            <div className="tabular-nums text-slate-200">
              {activeHover ? (
                <span>
                  <strong className="text-[#d7f54a]">{activeHover.label}:</strong> ₹
                  {activeHover.thisMonth.toLocaleString('en-IN')} vs ₹
                  {activeHover.lastMonth.toLocaleString('en-IN')} (
                  {activeHover.deltaPct >= 0 ? '+' : ''}
                  {activeHover.deltaPct}%)
                </span>
              ) : (
                <span className="text-slate-400">Hover any week to inspect</span>
              )}
            </div>
          </div>

          {chartView === 'bars' ? (
            <div className="mt-5 grid grid-cols-4 gap-3 sm:gap-5">
              {weeklyData.map((w, idx) => {
                const thisH = Math.max(10, Math.round((w.thisMonth / maxBarValue) * 140));
                const lastH = Math.max(10, Math.round((w.lastMonth / maxBarValue) * 140));
                return (
                  <div
                    key={w.label}
                    onMouseEnter={() => setHoveredWeekIdx(idx)}
                    onMouseLeave={() => setHoveredWeekIdx(null)}
                    className="group flex flex-col items-center rounded-xl border border-transparent p-2 transition hover:border-white/10 hover:bg-white/[0.02]"
                  >
                    <span
                      className={`tabular-nums mb-2 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        w.deltaPct >= 0
                          ? 'bg-emerald-500/15 text-emerald-400'
                          : 'bg-rose-500/15 text-rose-300'
                      }`}
                    >
                      {w.deltaPct >= 0 ? '+' : ''}
                      {w.deltaPct}%
                    </span>

                    <div className="flex h-36 w-full items-end justify-center gap-2">
                      {/* Last month bar */}
                      <div className="flex flex-col items-center gap-1">
                        <span className="tabular-nums text-[10px] text-slate-400 opacity-0 transition group-hover:opacity-100">
                          ₹{(w.lastMonth / 1000).toFixed(1)}k
                        </span>
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: lastH }}
                          transition={{ duration: 0.55, delay: idx * 0.07 }}
                          className="w-5 rounded-t-md bg-slate-600/75 sm:w-7"
                        />
                      </div>

                      {/* This month bar */}
                      <div className="flex flex-col items-center gap-1">
                        <span className="tabular-nums text-[10px] font-semibold text-[#d7f54a]">
                          ₹{(w.thisMonth / 1000).toFixed(1)}k
                        </span>
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: thisH }}
                          transition={{ duration: 0.65, delay: idx * 0.08 }}
                          className="w-5 rounded-t-md bg-[#d7f54a] shadow-[0_0_20px_rgba(215,245,74,0.22)] sm:w-7"
                        />
                      </div>
                    </div>

                    <div className="mt-2 h-px w-full bg-white/10" />
                    <span className="mt-2 text-xs font-semibold text-slate-200">
                      {w.label}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="mt-5">
              <svg
                viewBox="0 0 420 205"
                className="h-52 w-full overflow-visible"
                role="img"
                aria-label="Cumulative Earnings Comparison This Month vs Last Month"
              >
                <defs>
                  <linearGradient id="ngThisMonthGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#d7f54a" stopOpacity="0.34" />
                    <stop offset="100%" stopColor="#d7f54a" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {[40, 86, 132, 176].map((y) => (
                  <line
                    key={y}
                    x1="20"
                    y1={y}
                    x2="404"
                    y2={y}
                    stroke="rgba(148,163,184,0.14)"
                    strokeDasharray="4 4"
                  />
                ))}

                <motion.path
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.6 }}
                  d={curveGeometry.thisArea}
                  fill="url(#ngThisMonthGrad)"
                />

                <motion.path
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.8 }}
                  d={curveGeometry.lastPath}
                  fill="none"
                  stroke="#64748b"
                  strokeWidth="2.5"
                  strokeDasharray="5 5"
                />

                <motion.path
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.9 }}
                  d={curveGeometry.thisPath}
                  fill="none"
                  stroke="#d7f54a"
                  strokeWidth="3"
                  strokeLinecap="round"
                />

                {curveGeometry.points.map((pt, i) => (
                  <g
                    key={pt.label}
                    onMouseEnter={() => setHoveredWeekIdx(i)}
                    onMouseLeave={() => setHoveredWeekIdx(null)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={pt.x}
                      cy={curveGeometry.toY(pt.lastCum)}
                      r="4"
                      fill="#64748b"
                    />
                    <circle
                      cx={pt.x}
                      cy={curveGeometry.toY(pt.thisCum)}
                      r="5.5"
                      fill="#d7f54a"
                      stroke="#0e131a"
                      strokeWidth="2"
                    />
                    <text
                      x={pt.x}
                      y={curveGeometry.toY(pt.thisCum) - 10}
                      textAnchor="middle"
                      fill="#d7f54a"
                      fontSize="10"
                      fontWeight="700"
                    >
                      ₹{(pt.thisCum / 1000).toFixed(1)}k
                    </text>
                    <text
                      x={pt.x}
                      y="196"
                      textAnchor="middle"
                      fill="#cbd5e1"
                      fontSize="11"
                      fontWeight="600"
                    >
                      {pt.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          )}
        </section>

        {/* Right Column: Net Profit Waterfall Ring + Payment Split */}
        <section className="flex flex-col justify-between gap-4 rounded-xl border border-white/10 bg-[#121923] p-4 sm:p-5 lg:col-span-5">
          <div>
            <h3 className="text-sm font-bold text-white">
              Profit &amp; Collection Breakdown
            </h3>
            <p className="mt-0.5 text-[11px] text-slate-400">
              Revenue minus staff payroll and fixed monthly overhead
            </p>

            <div className="mt-4 flex items-center gap-4 rounded-xl border border-white/[0.08] bg-[#0c1118] p-3.5">
              <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
                <svg className="h-24 w-24 -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r={ringRadius}
                    fill="none"
                    stroke="rgba(148,163,184,0.18)"
                    strokeWidth="8"
                  />
                  <motion.circle
                    cx="50"
                    cy="50"
                    r={ringRadius}
                    fill="none"
                    stroke={totals.netProfit >= 0 ? '#d7f54a' : '#fb7185'}
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    initial={{ strokeDashoffset: ringCircumference }}
                    animate={{ strokeDashoffset: ringOffset }}
                    transition={{ duration: 0.75, ease: 'easeOut' }}
                  />
                </svg>
                <div className="absolute text-center">
                  <span className="tabular-nums text-sm font-bold text-white">
                    {totals.profitMargin}%
                  </span>
                  <span className="block text-[9px] text-slate-400 uppercase">
                    Margin
                  </span>
                </div>
              </div>

              <div className="min-w-0 flex-1 space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">Gross Revenue</span>
                  <span className="tabular-nums font-semibold text-white">
                    ₹{totals.thisMonthGross.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">− Staff Salaries</span>
                  <span className="tabular-nums font-semibold text-amber-300">
                    ₹{totals.totalSalaries.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">− Rent &amp; Utilities</span>
                  <span className="tabular-nums font-semibold text-sky-300">
                    ₹{monthlyOverhead.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="border-t border-white/10 pt-1 flex items-center justify-between font-bold">
                  <span className="text-[#d7f54a]">= Net Profit</span>
                  <span className="tabular-nums text-[#d7f54a]">
                    ₹{totals.netProfit.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Payment Channel & Category Bars */}
          <div className="space-y-3">
            <div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-300">UPI vs Cash Share</span>
                <span className="tabular-nums text-slate-200">
                  UPI ₹{totals.upiTotal.toLocaleString('en-IN')} • Cash ₹
                  {totals.cashTotal.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="mt-1.5 flex h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="bg-emerald-400 transition-all duration-500"
                  style={{
                    width: `${
                      totals.thisMonthGross > 0
                        ? Math.round((totals.upiTotal / totals.thisMonthGross) * 100)
                        : 50
                    }%`,
                  }}
                />
                <div className="flex-1 bg-amber-400" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-300">Memberships vs Supplements</span>
                <span className="tabular-nums text-slate-200">
                  Plans ₹{totals.membershipTotal.toLocaleString('en-IN')} • Counter ₹
                  {totals.supplementTotal.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="mt-1.5 flex h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="bg-[#d7f54a] transition-all duration-500"
                  style={{
                    width: `${
                      totals.thisMonthGross > 0
                        ? Math.round(
                            (totals.membershipTotal / totals.thisMonthGross) * 100
                          )
                        : 50
                    }%`,
                  }}
                />
                <div className="flex-1 bg-sky-400" />
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Staff Salary Payroll + Quick Sales & Supplement POS */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Staff Salary Manager */}
        <section className="rounded-xl border border-white/10 bg-[#121923] p-4 sm:p-5 lg:col-span-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">
                Staff Salaries &amp; Payroll
              </h3>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Add coaches or desk staff and toggle salary payout to update Net Profit live
              </p>
            </div>
            <span className="tabular-nums rounded-lg border border-amber-400/25 bg-amber-400/10 px-2.5 py-1 text-xs font-bold text-amber-300">
              ₹{totals.totalSalaries.toLocaleString('en-IN')}/mo
            </span>
          </div>

          <div className="mt-4 space-y-2.5">
            {staff.map((person) => (
              <div
                key={person.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-[#0c1118] px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white">{person.name}</p>
                  <p className="text-[11px] text-slate-400">{person.role}</p>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="0"
                    step="500"
                    aria-label={`Monthly salary for ${person.name}`}
                    value={person.monthlySalary}
                    onChange={(e) =>
                      updateStaffMember(person.id, {
                        monthlySalary: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="tabular-nums w-24 rounded-lg border border-white/10 bg-[#141c26] px-2 py-1 text-right text-xs font-semibold text-white outline-none focus:border-[#d7f54a]/60"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      updateStaffMember(person.id, {
                        paidThisMonth: !person.paidThisMonth,
                      })
                    }
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                      person.paidThisMonth
                        ? 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300'
                        : 'border-amber-500/35 bg-amber-500/15 text-amber-300'
                    }`}
                  >
                    <CheckCircle2 className="h-3 w-3" />
                    {person.paidThisMonth ? 'Paid' : 'Pending'}
                  </button>

                  <button
                    type="button"
                    aria-label={`Remove ${person.name}`}
                    onClick={() => removeStaffMember(person.id)}
                    className="rounded-lg p-1 text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleAddStaff}
            className="mt-4 grid grid-cols-1 gap-2 rounded-xl border border-dashed border-white/15 bg-[#0c1118]/70 p-3 sm:grid-cols-12"
          >
            <input
              type="text"
              value={staffName}
              onChange={(e) => setStaffName(e.target.value)}
              placeholder="Staff name"
              className="rounded-lg border border-white/10 bg-[#141c26] px-2.5 py-1.5 text-xs text-white placeholder:text-slate-500 outline-none focus:border-[#d7f54a]/60 sm:col-span-4"
            />
            <input
              type="text"
              value={staffRole}
              onChange={(e) => setStaffRole(e.target.value)}
              placeholder="Role (e.g. Coach)"
              className="rounded-lg border border-white/10 bg-[#141c26] px-2.5 py-1.5 text-xs text-white placeholder:text-slate-500 outline-none focus:border-[#d7f54a]/60 sm:col-span-4"
            />
            <input
              type="number"
              min="0"
              step="500"
              value={staffSalary}
              onChange={(e) => setStaffSalary(e.target.value)}
              placeholder="Salary ₹"
              className="tabular-nums rounded-lg border border-white/10 bg-[#141c26] px-2.5 py-1.5 text-xs text-white outline-none focus:border-[#d7f54a]/60 sm:col-span-2"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#d7f54a] px-3 py-1.5 text-xs font-bold text-[#080a0a] transition hover:brightness-105 sm:col-span-2"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
          </form>
        </section>

        {/* Right: Quick Supplement Counter & Record Payment */}
        <section className="space-y-4 rounded-xl border border-white/10 bg-[#121923] p-4 sm:p-5 lg:col-span-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">
                Supplements &amp; Quick Collection
              </h3>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Tap a product or record a payment to update This Month earnings live
              </p>
            </div>
            <ShoppingBag className="h-4 w-4 text-[#d7f54a]" />
          </div>

          <div className="space-y-2">
            {products.map((prod) => (
              <div
                key={prod.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-[#0c1118] px-3.5 py-2.5"
              >
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#19232f] text-[#d7f54a]">
                    <Package className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-white">{prod.name}</p>
                    <p className="tabular-nums text-[11px] text-slate-400">
                      ₹{prod.price.toLocaleString('en-IN')} • Stock: {prod.stock} • Sold:{' '}
                      {prod.soldThisMonth}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={prod.stock <= 0}
                    onClick={() => sellProduct(prod.id, 'UPI')}
                    className="rounded-lg border border-emerald-500/35 bg-emerald-500/12 px-2.5 py-1 text-[11px] font-bold text-emerald-300 transition hover:bg-emerald-500/20 disabled:opacity-40"
                  >
                    + Sell UPI
                  </button>
                  <button
                    type="button"
                    disabled={prod.stock <= 0}
                    onClick={() => sellProduct(prod.id, 'Cash')}
                    className="rounded-lg border border-white/15 bg-[#19232f] px-2.5 py-1 text-[11px] font-semibold text-slate-200 transition hover:border-[#d7f54a]/50 hover:text-[#d7f54a] disabled:opacity-40"
                  >
                    + Cash
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Record Custom Payment Form */}
          <form
            onSubmit={handleRecordTx}
            className="space-y-2.5 rounded-xl border border-white/10 bg-[#0c1118] p-3.5"
          >
            <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
              <CreditCard className="h-3.5 w-3.5 text-[#d7f54a]" />
              Record Fee / Counter Collection
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
              <input
                type="text"
                value={txTitle}
                onChange={(e) => setTxTitle(e.target.value)}
                placeholder="e.g. Monthly Renewal — Priya"
                className="rounded-lg border border-white/10 bg-[#141c26] px-2.5 py-1.5 text-xs text-white placeholder:text-slate-500 outline-none focus:border-[#d7f54a]/60 sm:col-span-5"
              />
              <select
                value={txCategory}
                onChange={(e) =>
                  setTxCategory(e.target.value as RevenueTransaction['category'])
                }
                className="rounded-lg border border-white/10 bg-[#141c26] px-2 py-1.5 text-xs text-white outline-none focus:border-[#d7f54a]/60 sm:col-span-3"
              >
                <option value="Membership">Membership</option>
                <option value="Supplements">Supplements</option>
                <option value="PT & Add-ons">PT &amp; Add-ons</option>
              </select>
              <select
                value={txMethod}
                onChange={(e) =>
                  setTxMethod(e.target.value as RevenueTransaction['method'])
                }
                className="rounded-lg border border-white/10 bg-[#141c26] px-2 py-1.5 text-xs text-white outline-none focus:border-[#d7f54a]/60 sm:col-span-2"
              >
                <option value="UPI">UPI</option>
                <option value="Cash">Cash</option>
              </select>
              <div className="flex items-center gap-1 sm:col-span-2">
                <input
                  type="number"
                  min="1"
                  value={txAmount}
                  onChange={(e) => setTxAmount(e.target.value)}
                  className="tabular-nums w-full rounded-lg border border-white/10 bg-[#141c26] px-2 py-1.5 text-xs text-white outline-none focus:border-[#d7f54a]/60"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-lg bg-[#d7f54a] px-3.5 py-1.5 text-xs font-bold text-[#080a0a] transition hover:brightness-105"
              >
                <IndianRupee className="h-3 w-3" />
                Add to Earnings
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
