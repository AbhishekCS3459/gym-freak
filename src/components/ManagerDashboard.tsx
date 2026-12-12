'use client';

import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Download,
  Inbox,
  IndianRupee,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserPlus,
  Users,
  WifiOff,
  X,
} from 'lucide-react';
import { useGym } from '../context/GymContext';
import { addDays, getBaselineFootfall } from '../data/seedData';
import type { PwaInstallState } from '../hooks/usePwaInstall';
import type { ManagerFilter, ManagerSectionView, Member } from '../types/gym';
import {
  getInitials,
  getMemberStatus,
  isCheckedInToday,
} from '../utils/memberUtils';
import { PwaInstallBanner } from './PwaInstallBanner';
import { ManagerAnalyticsTab } from './manager/ManagerAnalyticsTab';
import { ManagerDietPlanner } from './manager/ManagerDietPlanner';
import { ManagerSolutionsTab } from './manager/ManagerSolutionsTab';

interface ManagerDashboardProps {
  pwa: PwaInstallState;
}

const FILTERS: { id: ManagerFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'checked_in', label: 'Checked-In Today' },
  { id: 'due_pending', label: 'Due Pending' },
  { id: 'expiring_soon', label: 'Expiring Soon' },
];

export function ManagerDashboard({ pwa }: ManagerDashboardProps) {
  const {
    members,
    enquiries,
    staff,
    transactions,
    monthlyOverhead,
    todayIso,
    setMode,
    signOut,
    checkInMember,
    settleMemberDue,
    assignMemberPlan,
    updateMemberDetails,
    deleteMember,
    addMember,
    convertEnquiryToMember,
    dismissEnquiry,
    showToast,
  } = useGym();

  const [sectionView, setSectionView] = useState<ManagerSectionView>('members');
  const [dietFocusMemberId, setDietFocusMemberId] = useState<string | undefined>(undefined);
  const [filter, setFilter] = useState<ManagerFilter>('all');
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);

  // Add Member Modal form state
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newRole, setNewRole] = useState<'member' | 'manager'>('member');
  const [newPlan, setNewPlan] = useState<string>('Monthly Basic');
  const [newDue, setNewDue] = useState('0');

  // Edit Member Modal state
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editRole, setEditRole] = useState<'member' | 'manager'>('member');
  const [editPlan, setEditPlan] = useState('Monthly Basic');
  const [editDue, setEditDue] = useState('0');

  const stats = useMemo(() => {
    let activeCount = 0;
    let checkedInTodayCount = 0;
    let totalPendingDues = 0;
    let expiringSoonCount = 0;

    for (const m of members) {
      const st = getMemberStatus(m, todayIso);
      if (st.isActive) activeCount += 1;
      if (isCheckedInToday(m, todayIso)) checkedInTodayCount += 1;
      totalPendingDues += m.dueAmount;
      if (st.isExpiringSoon) expiringSoonCount += 1;
    }

    return {
      activeCount,
      checkedInTodayCount,
      totalPendingDues,
      expiringSoonCount,
    };
  }, [members, todayIso]);

  const footfall = useMemo(
    () => getBaselineFootfall(todayIso, stats.checkedInTodayCount),
    [todayIso, stats.checkedInTodayCount]
  );

  const maxFootfall = Math.max(1, ...footfall.map((f) => f.count));
  const avgFootfall = (
    footfall.reduce((sum, f) => sum + f.count, 0) / footfall.length
  ).toFixed(1);

  const filteredMembers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter((m) => {
      const st = getMemberStatus(m, todayIso);
      const checkedIn = isCheckedInToday(m, todayIso);

      if (filter === 'checked_in' && !checkedIn) return false;
      if (filter === 'due_pending' && m.dueAmount <= 0) return false;
      if (filter === 'expiring_soon' && !st.isExpiringSoon) return false;

      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.phone.toLowerCase().includes(q) ||
        m.code.toLowerCase().includes(q)
      );
    });
  }, [members, todayIso, filter, search]);

  const openDietStudioForMember = (memberId: string) => {
    setDietFocusMemberId(memberId);
    setSectionView('diet');
  };

  const quickNetProfit = useMemo(() => {
    const gross = transactions.reduce((s, t) => s + t.amount, 0);
    const payroll = staff.reduce((s, st) => s + st.monthlySalary, 0);
    return gross - payroll - monthlyOverhead;
  }, [transactions, staff, monthlyOverhead]);

  const handleWhatsAppRemind = (member: Member) => {
    const st = getMemberStatus(member, todayIso);
    let msg = `Hi ${member.name} (${member.code}), greetings from National Gym Gomia!`;
    if (member.dueAmount > 0) {
      msg += ` Friendly reminder: your pending gym fee due is ₹${member.dueAmount.toLocaleString('en-IN')}.`;
    } else if (st.isExpiringSoon && member.planEndsAt) {
      msg += ` Your ${member.planName} expires on ${member.planEndsAt}. Renew soon to keep your streak alive!`;
    } else {
      msg += ` See you on the floor today!`;
    }
    const cleanPhone = member.phone.replace(/\D/g, '');
    const waUrl = `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(msg)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
    showToast(`Opened WhatsApp reminder for ${member.name}`);
  };

  const handleCreateMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim()) return;

    const validityMap: Record<string, number> = {
      'Monthly Basic': 30,
      'Quarterly Pro Plan': 90,
      'Annual Elite': 365,
      'No Plan': 0,
    };

    const planName = newPlan === 'No Plan' ? null : newPlan;
    addMember({
      name: newName,
      phone: newPhone,
      role: newRole,
      planName,
      validityDays: validityMap[newPlan] ?? 30,
      dueAmount: Math.max(0, Number(newDue) || 0),
    });

    setNewName('');
    setNewPhone('');
    setNewRole('member');
    setNewPlan('Monthly Basic');
    setNewDue('0');
    setShowAddModal(false);
  };

  const openEditModal = (m: Member) => {
    setEditingMember(m);
    setEditName(m.name);
    setEditPhone(m.phone);
    setEditRole(m.role ?? 'member');
    setEditPlan(m.planName ?? 'No Plan');
    setEditDue(String(m.dueAmount));
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember || !editName.trim()) return;

    const validityMap: Record<string, number> = {
      'Monthly Basic': 30,
      'Quarterly Pro Plan': 90,
      'Annual Elite': 365,
    };

    const nextPlanName = editPlan === 'No Plan' ? null : editPlan;
    const planChanged = nextPlanName !== editingMember.planName;

    updateMemberDetails(editingMember.id, {
      name: editName.trim(),
      phone: editPhone.replace(/\D/g, '').slice(-10) || editingMember.phone,
      role: editRole,
      planName: nextPlanName,
      planEndsAt:
        nextPlanName === null
          ? null
          : planChanged || !editingMember.planEndsAt
          ? addDays(todayIso, validityMap[editPlan] ?? 30)
          : editingMember.planEndsAt,
      dueAmount: Math.max(0, Number(editDue) || 0),
    });

    setEditingMember(null);
  };

  return (
    <div className="studio-canvas animate-view-enter min-h-screen text-white pb-14">
      <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6">
        {/* Manager Top Header */}
        <header className="flex flex-wrap items-center justify-between gap-3 pb-6 pt-safe">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#d7f54a] text-xs font-extrabold text-[#080a0a] shadow-sm">
              NG
            </div>
            <span className="text-xs font-bold tracking-[0.14em] text-[#d7f54a] uppercase sm:text-sm">
              National Gym Gomia
            </span>
            <span className="rounded-md border border-white/15 bg-[#18212c] px-2 py-0.5 text-[11px] font-medium text-slate-200">
              Admin
            </span>
            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-400 sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Live Sync
            </span>
            {!pwa.isOnline && (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-300">
                <WifiOff className="h-3 w-3" />
                Offline
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!pwa.isStandalone && (
              <button
                type="button"
                onClick={() => void pwa.triggerInstall()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#d7f54a]/35 bg-[#d7f54a]/10 px-3 py-1.5 text-xs font-semibold text-[#d7f54a] transition hover:bg-[#d7f54a]/20"
              >
                <Download className="h-3.5 w-3.5" />
                Install App
              </button>
            )}
            <button
              type="button"
              onClick={() => setMode('landing')}
              className="rounded-lg border border-white/15 bg-[#18212c] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-white/30"
            >
              Website
            </button>
            <button
              type="button"
              onClick={() => setMode('member')}
              className="rounded-lg border border-white/15 bg-[#18212c] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-white/30"
            >
              Member app
            </button>
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-1 rounded-lg bg-[#d7f54a] px-3.5 py-1.5 text-xs font-bold text-[#080a0a] transition hover:brightness-105 active:scale-95"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
              Add Member
            </button>
            <button
              type="button"
              onClick={signOut}
              className="rounded-lg border border-white/15 bg-[#18212c] px-3 py-1.5 text-xs font-medium text-rose-400 transition hover:border-rose-500/35 hover:bg-rose-500/10"
            >
              Sign out
            </button>
          </div>
        </header>

        {/* KPI Cards */}
        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          <div className="surface-card rounded-xl p-4">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-medium text-slate-300">
                Active members
              </p>
              <Users className="h-3.5 w-3.5 text-slate-400" />
            </div>
            <p className="tabular-nums mt-2 text-2xl font-bold text-white">
              {stats.activeCount}
            </p>
            <p className="tabular-nums mt-1 text-[10px] text-slate-400">
              {members.length} total registered
            </p>
          </div>

          <div className="surface-card rounded-xl p-4">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-medium text-slate-300">
                Checked in today
              </p>
              <CheckCircle2 className="h-3.5 w-3.5 text-[#d7f54a]" />
            </div>
            <p className="tabular-nums mt-2 text-2xl font-bold text-[#d7f54a]">
              {stats.checkedInTodayCount}
            </p>
            <p className="mt-1 text-[10px] text-slate-400">Gomia floor live</p>
          </div>

          <div className="surface-card rounded-xl p-4">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-medium text-slate-300">
                Pending dues
              </p>
              <IndianRupee className="h-3.5 w-3.5 text-rose-400" />
            </div>
            <p className="tabular-nums mt-2 text-2xl font-bold text-white">
              ₹{stats.totalPendingDues.toLocaleString('en-IN')}
            </p>
            <p className="mt-1 text-[10px] text-slate-400">
              {members.filter((m) => m.dueAmount > 0).length} accounts with dues
            </p>
          </div>

          <div className="surface-card rounded-xl p-4">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-medium text-slate-300">
                Expiring ≤ 7 days
              </p>
              <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
            </div>
            <p className="tabular-nums mt-2 text-2xl font-bold text-amber-400">
              {stats.expiringSoonCount}
            </p>
            <p className="mt-1 text-[10px] text-slate-400">Needs renewal ping</p>
          </div>
        </section>

        {/* 7-Day Footfall Chart */}
        <section className="surface-card mt-5 rounded-xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-semibold text-white">7-day footfall</h2>
            <span className="tabular-nums text-[11px] text-slate-300">
              Avg {avgFootfall} visits / day
            </span>
          </div>

          <div className="mt-5 grid grid-cols-7 items-end gap-2 sm:gap-4">
            {footfall.map((day) => {
              const barPct = Math.max(8, Math.round((day.count / maxFootfall) * 100));
              return (
                <div key={day.date} className="group flex flex-col items-center">
                  <span className="tabular-nums mb-1.5 text-[11px] font-semibold text-slate-300 transition group-hover:text-white">
                    {day.count}
                  </span>
                  <div className="flex h-20 w-full items-end">
                    <div
                      className={`w-full rounded-t-md transition-all duration-300 ${
                        day.isToday
                          ? 'bg-[#d7f54a] shadow-[0_0_16px_rgba(215,245,74,0.28)]'
                          : 'bg-[#2b3746] group-hover:bg-[#3d4d61]'
                      }`}
                      style={{ height: `${Math.max(6, (barPct / 100) * 72)}px` }}
                    />
                  </div>
                  <div
                    className={`mt-1.5 h-[2px] w-full ${
                      day.isToday ? 'bg-[#d7f54a]' : 'bg-white/10'
                    }`}
                  />
                  <span
                    className={`mt-2 text-[11px] ${
                      day.isToday ? 'font-semibold text-[#d7f54a]' : 'text-slate-400'
                    }`}
                  >
                    {day.dayLabel}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Manager Workspace Switcher + Panel */}
        <section className="surface-card mt-5 rounded-xl">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-3">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => setSectionView('members')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  sectionView === 'members'
                    ? 'bg-[#d7f54a] text-[#080a0a]'
                    : 'text-slate-300 hover:bg-white/5'
                }`}
              >
                <Users className="h-3.5 w-3.5" />
                Members ({members.length})
              </button>
              <button
                type="button"
                onClick={() => setSectionView('analytics')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  sectionView === 'analytics'
                    ? 'bg-[#d7f54a] text-[#080a0a]'
                    : 'text-slate-300 hover:bg-white/5'
                }`}
              >
                <BarChart3 className="h-3.5 w-3.5" />
                Earnings &amp; Profit
                <span
                  className={`tabular-nums rounded px-1.5 py-0.5 text-[10px] font-extrabold ${
                    sectionView === 'analytics'
                      ? 'bg-[#080a0a]/15 text-[#080a0a]'
                      : 'bg-emerald-500/15 text-emerald-300'
                  }`}
                >
                  ₹{Math.round(quickNetProfit / 1000)}k
                </span>
              </button>
              <button
                type="button"
                onClick={() => setSectionView('diet')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  sectionView === 'diet'
                    ? 'bg-[#d7f54a] text-[#080a0a]'
                    : 'text-slate-300 hover:bg-white/5'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                Diet Studio
              </button>
              <button
                type="button"
                onClick={() => setSectionView('solutions')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  sectionView === 'solutions'
                    ? 'bg-[#d7f54a] text-[#080a0a]'
                    : 'text-slate-300 hover:bg-white/5'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Promises &amp; App
              </button>
              <button
                type="button"
                onClick={() => setSectionView('enquiries')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  sectionView === 'enquiries'
                    ? 'bg-[#d7f54a] text-[#080a0a]'
                    : 'text-slate-300 hover:bg-white/5'
                }`}
              >
                <Inbox className="h-3.5 w-3.5" />
                Enquiries ({enquiries.length})
              </button>
            </div>
          </div>

          {sectionView === 'analytics' ? (
            <ManagerAnalyticsTab />
          ) : sectionView === 'diet' ? (
            <ManagerDietPlanner initialMemberId={dietFocusMemberId} />
          ) : sectionView === 'solutions' ? (
            <ManagerSolutionsTab onNavigateTab={setSectionView} />
          ) : sectionView === 'enquiries' ? (
            <div className="divide-y divide-white/10">
              {enquiries.length === 0 ? (
                <div className="px-4 py-10 text-center text-xs text-slate-400">
                  No new website enquiries yet. Enquiries submitted from the Join Now
                  form on the website appear here.
                </div>
              ) : (
                enquiries.map((enq) => (
                  <div
                    key={enq.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-4"
                  >
                    <div>
                      <p className="text-sm font-semibold text-white">{enq.name}</p>
                      <p className="tabular-nums text-xs text-slate-300">
                        {enq.phone} • {enq.plan} • {enq.goal}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => convertEnquiryToMember(enq.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#d7f54a] px-3 py-1.5 text-xs font-bold text-[#080a0a]"
                      >
                        <UserPlus className="h-3.5 w-3.5" />
                        Convert to Member
                      </button>
                      <button
                        type="button"
                        onClick={() => dismissEnquiry(enq.id)}
                        className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <>
              {/* Filter + Search Bar */}
              <div className="flex flex-col justify-between gap-3 border-b border-white/10 p-4 md:flex-row md:items-center">
                <div className="flex flex-wrap items-center gap-1.5">
                  {FILTERS.map((f) => {
                    const active = filter === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setFilter(f.id)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                          active
                            ? 'bg-[#d7f54a] text-[#080a0a]'
                            : 'text-slate-300 hover:bg-white/5 hover:text-white'
                        }`}
                      >
                        {f.label}
                      </button>
                    );
                  })}
                </div>

                <div className="relative w-full md:w-72">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search name, phone or member code"
                    className="w-full rounded-lg border border-white/15 bg-[#0e131a] py-1.5 pl-8 pr-3 text-xs text-white placeholder:text-slate-500 outline-none focus:border-[#d7f54a]/60"
                  />
                </div>
              </div>

              {/* Desktop Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-[11px] font-medium text-slate-300">
                      <th className="px-4 py-3">Member</th>
                      <th className="px-4 py-3">Plan</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Due</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.08]">
                    {filteredMembers.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-4 py-8 text-center text-xs text-slate-400"
                        >
                          No members match your filter.
                        </td>
                      </tr>
                    ) : (
                      filteredMembers.map((m) => {
                        const st = getMemberStatus(m, todayIso);
                        const checkedIn = isCheckedInToday(m, todayIso);

                        const statusBadge =
                          st.tone === 'emerald'
                            ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                            : st.tone === 'amber'
                            ? 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                            : st.tone === 'rose'
                            ? 'border-rose-500/30 bg-rose-500/10 text-rose-400'
                            : 'border-white/15 bg-white/5 text-slate-300';

                        return (
                          <tr
                            key={m.id}
                            className="transition hover:bg-white/[0.03]"
                          >
                            <td className="px-4 py-3.5">
                              <div className="flex items-center gap-3">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#212d3b] text-[11px] font-bold text-[#d7f54a]">
                                  {getInitials(m.name)}
                                </div>
                                <div>
                                  <p className="font-semibold text-white">
                                    {m.name}
                                    {m.role === 'manager' && (
                                      <span className="ml-1.5 rounded bg-[#d7f54a]/15 px-1.5 py-0.5 text-[10px] text-[#d7f54a]">
                                        Staff
                                      </span>
                                    )}
                                  </p>
                                  <p className="tabular-nums mt-0.5 text-[11px] text-slate-400">
                                    {m.code} • {m.phone}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3.5">
                              {m.planName ? (
                                <>
                                  <p className="font-medium text-slate-200">
                                    {m.planName}
                                  </p>
                                  <p className="tabular-nums mt-0.5 text-[11px] text-slate-400">
                                    ends {m.planEndsAt}
                                  </p>
                                </>
                              ) : (
                                <span className="text-slate-500">—</span>
                              )}
                            </td>
                            <td className="px-4 py-3.5">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span
                                  className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${statusBadge}`}
                                >
                                  {st.label}
                                </span>
                                {checkedIn && (
                                  <span className="rounded-md border border-[#d7f54a]/30 bg-[#d7f54a]/12 px-2 py-0.5 text-[11px] font-semibold text-[#d7f54a]">
                                    • In
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="px-4 py-3.5">
                              {m.dueAmount > 0 ? (
                                <span className="tabular-nums rounded-md border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-[11px] font-semibold text-rose-300">
                                  Due ₹{m.dueAmount.toLocaleString('en-IN')}
                                </span>
                              ) : (
                                <span className="text-slate-500">—</span>
                              )}
                            </td>
                            <td className="px-4 py-3.5 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={checkedIn}
                                  onClick={() => checkInMember(m.id, 'QR Desk Scan')}
                                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                                    checkedIn
                                      ? 'cursor-not-allowed border-white/[0.08] bg-white/[0.02] text-slate-500'
                                      : 'border-white/15 bg-[#1b2430] text-white hover:border-[#d7f54a]/50 hover:text-[#d7f54a]'
                                  }`}
                                >
                                  Mark In
                                </button>
                                <button
                                  type="button"
                                  disabled={m.dueAmount <= 0}
                                  onClick={() => settleMemberDue(m.id)}
                                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                                    m.dueAmount <= 0
                                      ? 'cursor-not-allowed border-white/[0.08] bg-white/[0.02] text-slate-500'
                                      : 'border-white/15 bg-[#1b2430] text-white hover:border-emerald-400/50 hover:text-emerald-300'
                                  }`}
                                >
                                  Settle Due
                                </button>
                                {(!m.planName || st.isExpired) && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      assignMemberPlan(m.id, 'Monthly Basic', 30)
                                    }
                                    className="inline-flex items-center gap-1 rounded-lg border border-[#d7f54a]/35 bg-[#d7f54a]/10 px-2.5 py-1 text-[11px] font-semibold text-[#d7f54a] hover:bg-[#d7f54a]/20"
                                  >
                                    <RefreshCw className="h-3 w-3" />
                                    Renew
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => openDietStudioForMember(m.id)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-[#d7f54a]/25 bg-[#d7f54a]/8 px-2.5 py-1 text-[11px] font-semibold text-[#d7f54a] transition hover:bg-[#d7f54a]/18"
                                >
                                  <Sparkles className="h-3 w-3" />
                                  Diet
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleWhatsAppRemind(m)}
                                  className="rounded-lg border border-white/15 bg-[#1b2430] px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-emerald-500/40 hover:text-emerald-300"
                                >
                                  WhatsApp
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Edit ${m.name}`}
                                  onClick={() => openEditModal(m)}
                                  className="rounded-lg border border-white/15 bg-[#1b2430] p-1 text-slate-300 hover:border-[#d7f54a]/50 hover:text-[#d7f54a]"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card List */}
              <div className="divide-y divide-white/10 md:hidden">
                {filteredMembers.length === 0 ? (
                  <p className="px-4 py-8 text-center text-xs text-slate-400">
                    No members match your filter.
                  </p>
                ) : (
                  filteredMembers.map((m) => {
                    const st = getMemberStatus(m, todayIso);
                    const checkedIn = isCheckedInToday(m, todayIso);

                    const statusBadge =
                      st.tone === 'emerald'
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                        : st.tone === 'amber'
                        ? 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                        : st.tone === 'rose'
                        ? 'border-rose-500/30 bg-rose-500/10 text-rose-400'
                        : 'border-white/15 bg-white/5 text-slate-300';

                    return (
                      <div key={m.id} className="space-y-3 p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#212d3b] text-xs font-bold text-[#d7f54a]">
                              {getInitials(m.name)}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-white">
                                {m.name}
                              </p>
                              <p className="tabular-nums text-[11px] text-slate-400">
                                {m.code} • {m.phone}
                              </p>
                              <p className="tabular-nums mt-1 text-xs text-slate-300">
                                {m.planName
                                  ? `${m.planName} (ends ${m.planEndsAt})`
                                  : 'No plan'}
                              </p>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-1">
                            <span
                              className={`rounded-md border px-2 py-0.5 text-[10px] font-medium ${statusBadge}`}
                            >
                              {st.label}
                            </span>
                            {checkedIn && (
                              <span className="rounded-md border border-[#d7f54a]/30 bg-[#d7f54a]/12 px-2 py-0.5 text-[10px] font-semibold text-[#d7f54a]">
                                • In
                              </span>
                            )}
                            {m.dueAmount > 0 && (
                              <span className="tabular-nums rounded-md border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-[10px] font-semibold text-rose-300">
                                Due ₹{m.dueAmount.toLocaleString('en-IN')}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            disabled={checkedIn}
                            onClick={() => checkInMember(m.id, 'QR Desk Scan')}
                            className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold ${
                              checkedIn
                                ? 'border-white/[0.06] bg-white/[0.02] text-slate-500'
                                : 'border-white/15 bg-[#1b2430] text-white'
                            }`}
                          >
                            {checkedIn ? 'Checked In' : 'Mark In'}
                          </button>
                          <button
                            type="button"
                            disabled={m.dueAmount <= 0}
                            onClick={() => settleMemberDue(m.id)}
                            className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold ${
                              m.dueAmount <= 0
                                ? 'border-white/[0.06] bg-white/[0.02] text-slate-500'
                                : 'border-white/15 bg-[#1b2430] text-white'
                            }`}
                          >
                            Settle Due
                          </button>
                          <button
                            type="button"
                            onClick={() => openDietStudioForMember(m.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#d7f54a]/30 bg-[#d7f54a]/10 px-2.5 py-1.5 text-[11px] font-semibold text-[#d7f54a]"
                          >
                            <Sparkles className="h-3 w-3" />
                            Plan Diet
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(m)}
                            className="rounded-lg border border-white/15 bg-[#1b2430] px-2.5 py-1.5 text-[11px] font-semibold text-slate-200"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleWhatsAppRemind(m)}
                            className="rounded-lg border border-white/15 bg-[#1b2430] px-2.5 py-1.5 text-[11px] font-semibold text-slate-200"
                          >
                            WhatsApp
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </>
          )}
        </section>
      </div>

      {/* Add Member Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setShowAddModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-view-enter surface-card w-full max-w-md rounded-2xl p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white">Add New Member</h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-white/5 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateMember} className="mt-4 space-y-3.5">
              <label className="block">
                <span className="text-xs font-medium text-slate-300">
                  Full Name
                </span>
                <input
                  required
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Vikram Singh"
                  className="mt-1 w-full rounded-xl border border-white/15 bg-[#0e131a] px-3 py-2 text-sm text-white outline-none focus:border-[#d7f54a]"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-medium text-slate-300">
                    Phone Number
                  </span>
                  <input
                    required
                    type="tel"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="10-digit mobile"
                    className="mt-1 w-full rounded-xl border border-white/15 bg-[#0e131a] px-3 py-2 text-sm text-white outline-none focus:border-[#d7f54a]"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-slate-300">Role</span>
                  <select
                    value={newRole}
                    onChange={(e) =>
                      setNewRole(e.target.value as 'member' | 'manager')
                    }
                    className="mt-1 w-full rounded-xl border border-white/15 bg-[#0e131a] px-3 py-2 text-sm text-white outline-none focus:border-[#d7f54a]"
                  >
                    <option value="member">Member</option>
                    <option value="manager">Manager / Staff</option>
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-medium text-slate-300">
                    Membership Plan
                  </span>
                  <select
                    value={newPlan}
                    onChange={(e) => setNewPlan(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/15 bg-[#0e131a] px-3 py-2 text-sm text-white outline-none focus:border-[#d7f54a]"
                  >
                    <option value="Monthly Basic">Monthly Basic (30d)</option>
                    <option value="Quarterly Pro Plan">Quarterly Pro (90d)</option>
                    <option value="Annual Elite">Annual Elite (365d)</option>
                    <option value="No Plan">No Plan</option>
                  </select>
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-slate-300">
                    Pending Due (₹)
                  </span>
                  <input
                    type="number"
                    min="0"
                    value={newDue}
                    onChange={(e) => setNewDue(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/15 bg-[#0e131a] px-3 py-2 text-sm text-white outline-none focus:border-[#d7f54a]"
                  />
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#d7f54a] px-4 py-2 text-xs font-bold text-[#080a0a] hover:brightness-105"
                >
                  Create Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Member Modal */}
      {editingMember && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setEditingMember(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-view-enter surface-card w-full max-w-md rounded-2xl p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white">
                Edit {editingMember.name} ({editingMember.code})
              </h2>
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                className="rounded-lg p-1 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-4 space-y-3.5">
              <label className="block">
                <span className="text-xs font-medium text-slate-300">
                  Full Name
                </span>
                <input
                  required
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-[#0e131a] px-3 py-2 text-sm text-white outline-none focus:border-[#d7f54a]"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-medium text-slate-300">
                    Phone Number
                  </span>
                  <input
                    required
                    type="tel"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/15 bg-[#0e131a] px-3 py-2 text-sm text-white outline-none focus:border-[#d7f54a]"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-300">Role</span>
                  <select
                    value={editRole}
                    onChange={(e) =>
                      setEditRole(e.target.value as 'member' | 'manager')
                    }
                    className="mt-1 w-full rounded-xl border border-white/15 bg-[#0e131a] px-3 py-2 text-sm text-white outline-none focus:border-[#d7f54a]"
                  >
                    <option value="member">Member</option>
                    <option value="manager">Manager / Staff</option>
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-medium text-slate-300">Plan</span>
                  <select
                    value={editPlan}
                    onChange={(e) => setEditPlan(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/15 bg-[#0e131a] px-3 py-2 text-sm text-white outline-none focus:border-[#d7f54a]"
                  >
                    <option value="Monthly Basic">Monthly Basic (30d)</option>
                    <option value="Quarterly Pro Plan">Quarterly Pro (90d)</option>
                    <option value="Annual Elite">Annual Elite (365d)</option>
                    <option value="No Plan">No Plan</option>
                  </select>
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-slate-300">
                    Pending Due (₹)
                  </span>
                  <input
                    type="number"
                    min="0"
                    value={editDue}
                    onChange={(e) => setEditDue(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/15 bg-[#0e131a] px-3 py-2 text-sm text-white outline-none focus:border-[#d7f54a]"
                  />
                </label>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => {
                    deleteMember(editingMember.id);
                    setEditingMember(null);
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </button>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingMember(null)}
                    className="rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-slate-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-[#d7f54a] px-4 py-2 text-xs font-bold text-[#080a0a]"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PWA Install Guide Modal */}
      <PwaInstallBanner pwa={pwa} modalOnly />
    </div>
  );
}
