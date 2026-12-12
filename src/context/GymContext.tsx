'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useRouter } from 'next/navigation';
import {
  addDays,
  buildSeedMembers,
  buildSeedTransactions,
  DEFAULT_MONTHLY_OVERHEAD,
  DIET_PLANS,
  formatTimeNow,
  getTodayIso,
  SEED_PRODUCTS,
  SEED_STAFF_MEMBERS,
} from '../data/seedData';
import type {
  AppMode,
  AssignedDietPlan,
  CheckInMethod,
  DietGoal,
  EnquiryRecord,
  GymArea,
  MealItem,
  Member,
  MemberTab,
  RevenueTransaction,
  StaffMember,
  SupplementProduct,
} from '../types/gym';
import { isCheckedInToday } from '../utils/memberUtils';

const STORAGE_KEY = 'ng_gomia_pwa_state_v2';

export interface NewMemberInput {
  name: string;
  phone: string;
  role?: 'member' | 'manager';
  planName: string | null;
  validityDays: number;
  dueAmount: number;
  weightKg?: number;
  heightCm?: number;
}

interface PersistedState {
  members: Member[];
  enquiries: EnquiryRecord[];
  staff: StaffMember[];
  transactions: RevenueTransaction[];
  products: SupplementProduct[];
  monthlyOverhead: number;
  activeMemberId: string;
  mode: AppMode;
}

interface GymContextValue {
  todayIso: string;
  members: Member[];
  enquiries: EnquiryRecord[];
  staff: StaffMember[];
  transactions: RevenueTransaction[];
  products: SupplementProduct[];
  monthlyOverhead: number;
  activeMember: Member;
  mode: AppMode;
  activeTab: MemberTab;
  toastMessage: string | null;
  setMode: (mode: AppMode) => void;
  setActiveTab: (tab: MemberTab) => void;
  signInAsMember: (memberId: string) => void;
  signInAsManager: () => void;
  signOut: () => void;
  registerMember: (name: string, phone: string, dietGoal: DietGoal) => Member;
  checkInMember: (
    memberId: string,
    zone?: 'Strength Floor' | 'QR Desk Scan',
    options?: { area?: GymArea; method?: CheckInMethod; pendingSync?: boolean }
  ) => void;
  checkOutMember: (memberId: string) => number | null;
  toggleRestDay: (memberId: string, dateStr: string) => void;
  updateAttendancePrefs: (
    memberId: string,
    prefs: { weeklyGoal?: number; reminderEnabled?: boolean; reminderTime?: string }
  ) => void;
  setDietGoal: (memberId: string, goal: DietGoal) => void;
  assignDietPlan: (memberId: string, plan: AssignedDietPlan) => void;
  toggleMeal: (memberId: string, mealId: string) => void;
  logQuickMeal: (memberId: string) => void;
  adjustWater: (memberId: string, delta: number) => void;
  addCustomMeal: (memberId: string, meal: Omit<MealItem, 'id'>) => void;
  removeCustomMeal: (memberId: string, mealId: string) => void;
  toggleExercise: (memberId: string, exerciseId: string) => void;
  updateBodyMetrics: (memberId: string, weightKg: number, heightCm: number) => void;
  updateMemberDetails: (
    memberId: string,
    updates: Partial<Pick<Member, 'name' | 'phone' | 'role' | 'planName' | 'planEndsAt' | 'dueAmount'>>
  ) => void;
  deleteMember: (memberId: string) => void;
  settleMemberDue: (memberId: string) => void;
  assignMemberPlan: (memberId: string, planName: string, validityDays: number) => void;
  addMember: (input: NewMemberInput) => Member;
  addStaffMember: (input: Omit<StaffMember, 'id'>) => void;
  updateStaffMember: (staffId: string, updates: Partial<Omit<StaffMember, 'id'>>) => void;
  removeStaffMember: (staffId: string) => void;
  setMonthlyOverhead: (amount: number) => void;
  addTransaction: (tx: Omit<RevenueTransaction, 'id'>) => void;
  sellProduct: (productId: string, method: 'UPI' | 'Cash') => void;
  addEnquiry: (input: Omit<EnquiryRecord, 'id' | 'createdAt'>) => EnquiryRecord;
  convertEnquiryToMember: (enquiryId: string) => void;
  dismissEnquiry: (enquiryId: string) => void;
  showToast: (msg: string) => void;
  resetDemoData: () => void;
}

const GymContext = createContext<GymContextValue | null>(null);

const MODE_ROUTES: Record<AppMode, string> = {
  landing: '/',
  member: '/app',
  manager: '/manager',
  auth: '/login',
};

export function GymProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const todayIso = useMemo(() => getTodayIso(), []);
  const hydratedRef = useRef(false);

  const [state, setState] = useState<PersistedState>(() => ({
    members: buildSeedMembers(todayIso),
    enquiries: [],
    staff: SEED_STAFF_MEMBERS,
    transactions: buildSeedTransactions(todayIso),
    products: SEED_PRODUCTS,
    monthlyOverhead: DEFAULT_MONTHLY_OVERHEAD,
    activeMemberId: 'm-2048',
    mode: 'landing',
  }));

  const [activeTab, setActiveTab] = useState<MemberTab>('home');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('ng_gomia_pwa_state_v1');
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        if (Array.isArray(parsed.members) && parsed.members.length > 0) {
          setState((prev) => ({
            members: parsed.members!,
            enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : prev.enquiries,
            staff: Array.isArray(parsed.staff) && parsed.staff.length > 0 ? parsed.staff : prev.staff,
            transactions:
              Array.isArray(parsed.transactions) && parsed.transactions.length > 0
                ? parsed.transactions
                : prev.transactions,
            products:
              Array.isArray(parsed.products) && parsed.products.length > 0
                ? parsed.products
                : prev.products,
            monthlyOverhead:
              typeof parsed.monthlyOverhead === 'number'
                ? parsed.monthlyOverhead
                : prev.monthlyOverhead,
            activeMemberId: parsed.activeMemberId ?? prev.activeMemberId,
            mode: parsed.mode ?? prev.mode,
          }));
        }
      }
    } catch {
      // Fallback to seed data
    } finally {
      hydratedRef.current = true;
    }
  }, []);

  useEffect(() => {
    if (!hydratedRef.current) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  const activeMember = useMemo(() => {
    return (
      state.members.find((m) => m.id === state.activeMemberId) ?? state.members[0]
    );
  }, [state.members, state.activeMemberId]);

  const setMode = useCallback(
    (mode: AppMode) => {
      setState((prev) => ({ ...prev, mode }));
      router.push(MODE_ROUTES[mode]);
    },
    [router]
  );

  const signInAsMember = useCallback(
    (memberId: string) => {
      setState((prev) => ({ ...prev, activeMemberId: memberId, mode: 'member' }));
      setActiveTab('home');
      router.push('/app');
    },
    [router]
  );

  const signInAsManager = useCallback(() => {
    setState((prev) => ({ ...prev, mode: 'manager' }));
    router.push('/manager');
  }, [router]);

  const signOut = useCallback(() => {
    setState((prev) => ({ ...prev, mode: 'auth' }));
    router.push('/login');
  }, [router]);

  const registerMember = useCallback(
    (name: string, phone: string, dietGoal: DietGoal): Member => {
      const nextNum = 2048 + state.members.length;
      const code = `NG-${nextNum}`;
      const newMember: Member = {
        id: `m-${nextNum}-${Date.now().toString(36)}`,
        code,
        role: 'member',
        name: name.trim() || 'Member',
        phone: phone.replace(/\D/g, '').slice(-10) || '9876500099',
        memberSince: new Date().toLocaleDateString('en-US', {
          month: 'short',
          year: 'numeric',
        }),
        planName: 'Monthly Basic',
        planEndsAt: addDays(todayIso, 30),
        dueAmount: 0,
        weightKg: 70,
        heightCm: 173,
        dietGoal,
        checkedMealsByDate: {},
        checkIns: [],
      };

      setState((prev) => ({
        ...prev,
        members: [...prev.members, newMember],
        activeMemberId: newMember.id,
        mode: 'member',
      }));
      setActiveTab('home');
      showToast(`Welcome ${newMember.name}! ID #${newMember.code}`);
      router.push('/app');
      return newMember;
    },
    [state.members.length, todayIso, showToast, router]
  );

  const checkInMember = useCallback(
    (
      memberId: string,
      zone: 'Strength Floor' | 'QR Desk Scan' = 'Strength Floor',
      options?: { area?: GymArea; method?: CheckInMethod; pendingSync?: boolean }
    ) => {
      const nowLabel = formatTimeNow();
      const method: CheckInMethod =
        options?.method ?? (zone === 'QR Desk Scan' ? 'qr' : 'gps');
      const area: GymArea = options?.area ?? 'Strength Floor';
      const pendingSync = Boolean(options?.pendingSync);

      setState((prev) => ({
        ...prev,
        members: prev.members.map((m) => {
          if (m.id !== memberId) return m;
          const existingToday = m.checkIns.find((c) => c.date === todayIso);
          if (existingToday && !existingToday.checkOutTimeLabel) return m;

          const newRecord = {
            id: `ci-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            date: todayIso,
            timeLabel: nowLabel,
            zone,
            area,
            method,
            checkInTimestamp: Date.now(),
            pendingSync,
            verified: !pendingSync && method !== 'manual',
          };

          const filtered = m.checkIns.filter((c) => c.date !== todayIso);
          return {
            ...m,
            restDays: (m.restDays ?? []).filter((d) => d !== todayIso),
            checkIns: [newRecord, ...filtered],
          };
        }),
      }));

      showToast(
        pendingSync
          ? `Saved offline at ${nowLabel} • Will sync automatically`
          : `Checked in at ${nowLabel} • Have a great workout`
      );
    },
    [todayIso, showToast]
  );

  const checkOutMember = useCallback(
    (memberId: string): number | null => {
      const outLabel = formatTimeNow();
      let computedMins = 45;

      setState((prev) => ({
        ...prev,
        members: prev.members.map((m) => {
          if (m.id !== memberId) return m;
          return {
            ...m,
            checkIns: m.checkIns.map((c) => {
              if (c.date !== todayIso) return c;
              const mins = c.checkInTimestamp
                ? Math.max(1, Math.round((Date.now() - c.checkInTimestamp) / 60000))
                : 45;
              computedMins = mins;
              return {
                ...c,
                checkOutTimeLabel: outLabel,
                durationMinutes: mins,
              };
            }),
          };
        }),
      }));

      showToast(`Checked out at ${outLabel} • ${computedMins} min session`);
      return computedMins;
    },
    [todayIso, showToast]
  );

  const toggleRestDay = useCallback(
    (memberId: string, dateStr: string) => {
      setState((prev) => ({
        ...prev,
        members: prev.members.map((m) => {
          if (m.id !== memberId) return m;
          const restDays = m.restDays ?? [];
          const has = restDays.includes(dateStr);
          const next = has
            ? restDays.filter((d) => d !== dateStr)
            : [...restDays, dateStr];
          return { ...m, restDays: next };
        }),
      }));
      showToast('Updated rest day / streak freeze');
    },
    [showToast]
  );

  const updateAttendancePrefs = useCallback(
    (
      memberId: string,
      prefs: { weeklyGoal?: number; reminderEnabled?: boolean; reminderTime?: string }
    ) => {
      setState((prev) => ({
        ...prev,
        members: prev.members.map((m) =>
          m.id === memberId ? { ...m, ...prefs } : m
        ),
      }));
    },
    []
  );

  const setDietGoal = useCallback((memberId: string, goal: DietGoal) => {
    setState((prev) => ({
      ...prev,
      members: prev.members.map((m) =>
        m.id === memberId ? { ...m, dietGoal: goal } : m
      ),
    }));
  }, []);

  const assignDietPlan = useCallback(
    (memberId: string, plan: AssignedDietPlan) => {
      let targetName = 'Member';
      setState((prev) => ({
        ...prev,
        members: prev.members.map((m) => {
          if (m.id !== memberId) return m;
          targetName = m.name;
          return {
            ...m,
            dietGoal: plan.goal,
            assignedDietPlan: plan,
          };
        }),
      }));
      showToast(`Custom diet plan saved for ${targetName}`);
    },
    [showToast]
  );

  const toggleMeal = useCallback(
    (memberId: string, mealId: string) => {
      setState((prev) => ({
        ...prev,
        members: prev.members.map((m) => {
          if (m.id !== memberId) return m;
          const current = m.checkedMealsByDate[todayIso] ?? [];
          const exists = current.includes(mealId);
          const next = exists
            ? current.filter((id) => id !== mealId)
            : [...current, mealId];
          return {
            ...m,
            checkedMealsByDate: {
              ...m.checkedMealsByDate,
              [todayIso]: next,
            },
          };
        }),
      }));
    },
    [todayIso]
  );

  // Unified quick meal logger: checks the next unchecked plan meal (keeps Home & Diet in sync!)
  const logQuickMeal = useCallback(
    (memberId: string) => {
      let loggedTitle = '';
      let allDone = false;

      setState((prev) => ({
        ...prev,
        members: prev.members.map((m) => {
          if (m.id !== memberId) return m;
          const plan = m.assignedDietPlan ?? DIET_PLANS[m.dietGoal];
          const customMeals = m.customMealsByDate?.[todayIso] ?? [];
          const allMeals = [...plan.meals, ...customMeals];
          const checked = m.checkedMealsByDate[todayIso] ?? [];
          const nextUnchecked = allMeals.find((meal) => !checked.includes(meal.id));

          if (!nextUnchecked) {
            allDone = true;
            return m;
          }

          loggedTitle = nextUnchecked.title;
          return {
            ...m,
            checkedMealsByDate: {
              ...m.checkedMealsByDate,
              [todayIso]: [...checked, nextUnchecked.id],
            },
          };
        }),
      }));

      if (allDone) {
        showToast('All planned meals already logged today!');
      } else if (loggedTitle) {
        showToast(`Logged ${loggedTitle}`);
      }
    },
    [todayIso, showToast]
  );

  const adjustWater = useCallback(
    (memberId: string, delta: number) => {
      let nextVal = 0;
      setState((prev) => ({
        ...prev,
        members: prev.members.map((m) => {
          if (m.id !== memberId) return m;
          const map = m.waterByDate ?? {};
          const cur = map[todayIso] ?? 0;
          nextVal = Math.max(0, Math.min(8, cur + delta));
          return {
            ...m,
            waterByDate: {
              ...map,
              [todayIso]: nextVal,
            },
          };
        }),
      }));
      if (nextVal === 8 && delta > 0) {
        showToast('Daily 8-glass hydration goal complete!');
      }
    },
    [todayIso, showToast]
  );

  const addCustomMeal = useCallback(
    (memberId: string, meal: Omit<MealItem, 'id'>) => {
      const id = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setState((prev) => ({
        ...prev,
        members: prev.members.map((m) => {
          if (m.id !== memberId) return m;
          const customMap = m.customMealsByDate ?? {};
          const existingCustom = customMap[todayIso] ?? [];
          const checked = m.checkedMealsByDate[todayIso] ?? [];
          return {
            ...m,
            customMealsByDate: {
              ...customMap,
              [todayIso]: [...existingCustom, { ...meal, id }],
            },
            checkedMealsByDate: {
              ...m.checkedMealsByDate,
              [todayIso]: [...checked, id],
            },
          };
        }),
      }));
      showToast(`Added & logged ${meal.title}`);
    },
    [todayIso, showToast]
  );

  const removeCustomMeal = useCallback(
    (memberId: string, mealId: string) => {
      setState((prev) => ({
        ...prev,
        members: prev.members.map((m) => {
          if (m.id !== memberId) return m;
          const customMap = m.customMealsByDate ?? {};
          const existingCustom = customMap[todayIso] ?? [];
          const checked = m.checkedMealsByDate[todayIso] ?? [];
          return {
            ...m,
            customMealsByDate: {
              ...customMap,
              [todayIso]: existingCustom.filter((item) => item.id !== mealId),
            },
            checkedMealsByDate: {
              ...m.checkedMealsByDate,
              [todayIso]: checked.filter((id) => id !== mealId),
            },
          };
        }),
      }));
    },
    [todayIso]
  );

  const toggleExercise = useCallback(
    (memberId: string, exerciseId: string) => {
      setState((prev) => ({
        ...prev,
        members: prev.members.map((m) => {
          if (m.id !== memberId) return m;
          const map = m.checkedExercisesByDate ?? {};
          const current = map[todayIso] ?? [];
          const exists = current.includes(exerciseId);
          const next = exists
            ? current.filter((id) => id !== exerciseId)
            : [...current, exerciseId];
          return {
            ...m,
            checkedExercisesByDate: {
              ...map,
              [todayIso]: next,
            },
          };
        }),
      }));
    },
    [todayIso]
  );

  const updateBodyMetrics = useCallback(
    (memberId: string, weightKg: number, heightCm: number) => {
      setState((prev) => ({
        ...prev,
        members: prev.members.map((m) =>
          m.id === memberId ? { ...m, weightKg, heightCm } : m
        ),
      }));
      showToast('Body metrics updated');
    },
    [showToast]
  );

  const updateMemberDetails = useCallback(
    (
      memberId: string,
      updates: Partial<
        Pick<
          Member,
          'name' | 'phone' | 'role' | 'planName' | 'planEndsAt' | 'dueAmount'
        >
      >
    ) => {
      setState((prev) => ({
        ...prev,
        members: prev.members.map((m) =>
          m.id === memberId ? { ...m, ...updates } : m
        ),
      }));
      showToast('Member details saved');
    },
    [showToast]
  );

  const deleteMember = useCallback(
    (memberId: string) => {
      setState((prev) => {
        if (prev.members.length <= 1) return prev;
        const remaining = prev.members.filter((m) => m.id !== memberId);
        return {
          ...prev,
          members: remaining,
          activeMemberId:
            prev.activeMemberId === memberId
              ? remaining[0].id
              : prev.activeMemberId,
        };
      });
      showToast('Member removed from roster');
    },
    [showToast]
  );

  const settleMemberDue = useCallback(
    (memberId: string) => {
      setState((prev) => ({
        ...prev,
        members: prev.members.map((m) => {
          if (m.id !== memberId) return m;
          const wasExpired = m.planEndsAt && m.planEndsAt < todayIso;
          return {
            ...m,
            dueAmount: 0,
            planEndsAt: wasExpired ? addDays(todayIso, 30) : m.planEndsAt,
          };
        }),
      }));
      showToast('Pending due settled & membership updated');
    },
    [todayIso, showToast]
  );

  const assignMemberPlan = useCallback(
    (memberId: string, planName: string, validityDays: number) => {
      setState((prev) => ({
        ...prev,
        members: prev.members.map((m) =>
          m.id === memberId
            ? {
                ...m,
                planName,
                planEndsAt: addDays(todayIso, validityDays),
                dueAmount: 0,
              }
            : m
        ),
      }));
      showToast(`Assigned ${planName} (${validityDays}d)`);
    },
    [todayIso, showToast]
  );

  const addMember = useCallback(
    (input: NewMemberInput): Member => {
      const nextNum = 2048 + state.members.length;
      const code = `NG-${nextNum}`;
      const newMember: Member = {
        id: `m-${nextNum}-${Date.now().toString(36)}`,
        code,
        role: input.role ?? 'member',
        name: input.name.trim() || 'Member',
        phone: input.phone.replace(/\D/g, '').slice(-10) || '9876500099',
        memberSince: new Date().toLocaleDateString('en-US', {
          month: 'short',
          year: 'numeric',
        }),
        planName: input.planName,
        planEndsAt: input.planName ? addDays(todayIso, input.validityDays) : null,
        dueAmount: input.dueAmount,
        weightKg: input.weightKg ?? 72,
        heightCm: input.heightCm ?? 175,
        dietGoal: 'Maintenance',
        checkedMealsByDate: {},
        checkIns: [],
      };

      setState((prev) => ({
        ...prev,
        members: [...prev.members, newMember],
      }));
      showToast(`Added ${newMember.name} (${newMember.code})`);
      return newMember;
    },
    [state.members.length, todayIso, showToast]
  );

  const addEnquiry = useCallback(
    (input: Omit<EnquiryRecord, 'id' | 'createdAt'>): EnquiryRecord => {
      const record: EnquiryRecord = {
        ...input,
        id: `enq-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        enquiries: [record, ...prev.enquiries],
      }));
      return record;
    },
    []
  );

  const convertEnquiryToMember = useCallback(
    (enquiryId: string) => {
      const target = state.enquiries.find((e) => e.id === enquiryId);
      if (!target) return;
      const validityMap: Record<string, number> = {
        'Monthly Basic': 30,
        'Quarterly Pro Plan': 90,
        'Annual Elite': 365,
      };
      addMember({
        name: target.name,
        phone: target.phone,
        planName: target.plan || 'Monthly Basic',
        validityDays: validityMap[target.plan] ?? 30,
        dueAmount: 0,
      });
      setState((prev) => ({
        ...prev,
        enquiries: prev.enquiries.filter((e) => e.id !== enquiryId),
      }));
    },
    [state.enquiries, addMember]
  );

  const dismissEnquiry = useCallback(
    (enquiryId: string) => {
      setState((prev) => ({
        ...prev,
        enquiries: prev.enquiries.filter((e) => e.id !== enquiryId),
      }));
      showToast('Enquiry archived');
    },
    [showToast]
  );

  const addStaffMember = useCallback(
    (input: Omit<StaffMember, 'id'>) => {
      const record: StaffMember = {
        ...input,
        id: `st-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      };
      setState((prev) => ({ ...prev, staff: [...prev.staff, record] }));
      showToast(`Added ${record.name} to payroll`);
    },
    [showToast]
  );

  const updateStaffMember = useCallback(
    (staffId: string, updates: Partial<Omit<StaffMember, 'id'>>) => {
      setState((prev) => ({
        ...prev,
        staff: prev.staff.map((s) => (s.id === staffId ? { ...s, ...updates } : s)),
      }));
    },
    []
  );

  const removeStaffMember = useCallback(
    (staffId: string) => {
      setState((prev) => ({
        ...prev,
        staff: prev.staff.filter((s) => s.id !== staffId),
      }));
      showToast('Removed staff member from payroll');
    },
    [showToast]
  );

  const setMonthlyOverhead = useCallback((amount: number) => {
    setState((prev) => ({
      ...prev,
      monthlyOverhead: Math.max(0, amount),
    }));
  }, []);

  const addTransaction = useCallback(
    (tx: Omit<RevenueTransaction, 'id'>) => {
      const record: RevenueTransaction = {
        ...tx,
        id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      };
      setState((prev) => ({
        ...prev,
        transactions: [record, ...prev.transactions],
      }));
      showToast(`Recorded ₹${record.amount.toLocaleString('en-IN')} (${record.method})`);
    },
    [showToast]
  );

  const sellProduct = useCallback(
    (productId: string, method: 'UPI' | 'Cash') => {
      const prod = state.products.find((p) => p.id === productId);
      if (!prod || prod.stock <= 0) {
        showToast('Product out of stock');
        return;
      }
      const tx: RevenueTransaction = {
        id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        date: todayIso,
        title: `${prod.name} (Quick Sale)`,
        category: 'Supplements',
        method,
        amount: prod.price,
      };
      setState((prev) => ({
        ...prev,
        products: prev.products.map((p) =>
          p.id === productId
            ? { ...p, stock: Math.max(0, p.stock - 1), soldThisMonth: p.soldThisMonth + 1 }
            : p
        ),
        transactions: [tx, ...prev.transactions],
      }));
      showToast(`Sold ${prod.name} • ₹${prod.price.toLocaleString('en-IN')} (${method})`);
    },
    [state.products, todayIso, showToast]
  );

  const resetDemoData = useCallback(() => {
    const fresh: PersistedState = {
      members: buildSeedMembers(todayIso),
      enquiries: [],
      staff: SEED_STAFF_MEMBERS,
      transactions: buildSeedTransactions(todayIso),
      products: SEED_PRODUCTS,
      monthlyOverhead: DEFAULT_MONTHLY_OVERHEAD,
      activeMemberId: 'm-2048',
      mode: 'member',
    };
    setState(fresh);
    setActiveTab('home');
    showToast('Demo data restored');
    router.push('/app');
  }, [todayIso, showToast, router]);

  const value: GymContextValue = {
    todayIso,
    members: state.members,
    enquiries: state.enquiries,
    staff: state.staff,
    transactions: state.transactions,
    products: state.products,
    monthlyOverhead: state.monthlyOverhead,
    activeMember,
    mode: state.mode,
    activeTab,
    toastMessage,
    setMode,
    setActiveTab,
    signInAsMember,
    signInAsManager,
    signOut,
    registerMember,
    checkInMember,
    checkOutMember,
    toggleRestDay,
    updateAttendancePrefs,
    setDietGoal,
    assignDietPlan,
    toggleMeal,
    logQuickMeal,
    adjustWater,
    addCustomMeal,
    removeCustomMeal,
    toggleExercise,
    updateBodyMetrics,
    updateMemberDetails,
    deleteMember,
    settleMemberDue,
    assignMemberPlan,
    addMember,
    addStaffMember,
    updateStaffMember,
    removeStaffMember,
    setMonthlyOverhead,
    addTransaction,
    sellProduct,
    addEnquiry,
    convertEnquiryToMember,
    dismissEnquiry,
    showToast,
    resetDemoData,
  };

  return <GymContext.Provider value={value}>{children}</GymContext.Provider>;
}

export function useGym() {
  const ctx = useContext(GymContext);
  if (!ctx) throw new Error('useGym must be used within GymProvider');
  return ctx;
}
