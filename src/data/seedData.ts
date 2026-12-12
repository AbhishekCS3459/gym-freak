import type {
  DietGoal,
  DietPlan,
  FootfallDay,
  MealItem,
  Member,
  RevenueTransaction,
  StaffMember,
  SupplementProduct,
  WorkoutFocus,
} from '../types/gym';

export function formatLocalDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return formatLocalDate(dt);
}

export function diffDays(fromDateStr: string, toDateStr: string): number {
  const [y1, m1, d1] = fromDateStr.split('-').map(Number);
  const [y2, m2, d2] = toDateStr.split('-').map(Number);
  const t1 = Date.UTC(y1, m1 - 1, d1);
  const t2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((t2 - t1) / (1000 * 60 * 60 * 24));
}

export function formatTimeNow(date = new Date()): string {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function getTodayIso(): string {
  return formatLocalDate(new Date());
}

export function buildSeedMembers(todayIso: string): Member[] {
  // Build Aarav's 13-day streak ending today so calendar & recent check-ins match live dates
  const aaravTimes = [
    '08:30 AM',
    '06:42 AM',
    '07:05 AM',
    '07:13 AM',
    '07:14 AM',
    '07:15 AM',
    '07:16 AM',
    '07:17 AM',
    '07:18 AM',
    '07:19 AM',
    '07:20 AM',
    '07:21 AM',
    '07:22 AM',
  ];

  const aaravDurations = [undefined, 54, 48, 62, 50, 45, 58, 52, 47, 60, 55, 49, 44];
  const aaravAreas = [
    'Strength Floor',
    'Free Weights',
    'Strength Floor',
    'Cardio Zone',
    'Strength Floor',
    'Free Weights',
    'Functional Turf',
  ] as const;

  const aaravCheckIns = aaravTimes.map((timeLabel, idx) => ({
    id: `ci-aarav-${idx}`,
    date: addDays(todayIso, -idx),
    timeLabel,
    zone: (idx % 2 === 0 ? 'Strength Floor' : 'QR Desk Scan') as 'Strength Floor' | 'QR Desk Scan',
    area: aaravAreas[idx % aaravAreas.length],
    method: (idx % 2 === 0 ? 'gps' : 'qr') as 'gps' | 'qr',
    checkInTimestamp: idx === 0 ? Date.now() - 42 * 60 * 1000 : undefined,
    checkOutTimeLabel: idx === 0 ? undefined : '08:12 AM',
    durationMinutes: aaravDurations[idx],
    verified: true,
  }));

  return [
    {
      id: 'm-2048',
      code: 'NG-2048',
      role: 'manager',
      name: 'Aarav Sharma',
      phone: '9876543210',
      memberSince: 'Jan 2026',
      planName: 'Quarterly Pro Plan',
      planEndsAt: addDays(todayIso, 18),
      dueAmount: 0,
      weightKg: 74.5,
      heightCm: 178,
      dietGoal: 'Maintenance',
      checkedMealsByDate: {},
      restDays: [],
      longestStreak: 19,
      weeklyGoal: 5,
      reminderEnabled: true,
      reminderTime: '07:15 AM',
      checkIns: aaravCheckIns,
    },
    {
      id: 'm-2049',
      code: 'NG-2049',
      name: 'Priya Nair',
      phone: '9876500001',
      memberSince: 'Mar 2026',
      planName: 'Monthly Basic',
      planEndsAt: addDays(todayIso, 5),
      dueAmount: 0,
      weightKg: 58.2,
      heightCm: 164,
      dietGoal: 'Fat Loss',
      checkedMealsByDate: {},
      checkIns: [
        {
          id: 'ci-priya-1',
          date: addDays(todayIso, -1),
          timeLabel: '07:10 AM',
          zone: 'QR Desk Scan',
          verified: true,
        },
        {
          id: 'ci-priya-2',
          date: addDays(todayIso, -2),
          timeLabel: '07:18 AM',
          zone: 'Strength Floor',
          verified: true,
        },
      ],
    },
    {
      id: 'm-2050',
      code: 'NG-2050',
      name: 'Rohit Sharma',
      phone: '9876500002',
      memberSince: 'Jul 2026',
      planName: 'Annual Elite',
      planEndsAt: addDays(todayIso, 200),
      dueAmount: 4000,
      weightKg: 81.0,
      heightCm: 180,
      dietGoal: 'Lean Muscle',
      checkedMealsByDate: {},
      checkIns: [
        {
          id: 'ci-rohit-1',
          date: addDays(todayIso, -1),
          timeLabel: '06:35 PM',
          zone: 'Strength Floor',
          verified: true,
        },
        {
          id: 'ci-rohit-2',
          date: addDays(todayIso, -3),
          timeLabel: '06:50 PM',
          zone: 'QR Desk Scan',
          verified: true,
        },
      ],
    },
    {
      id: 'm-2051',
      code: 'NG-2051',
      name: 'Sneha Iyer',
      phone: '9876500003',
      memberSince: 'Feb 2026',
      planName: 'Quarterly Pro Plan',
      planEndsAt: addDays(todayIso, -4),
      dueAmount: 1500,
      weightKg: 62.4,
      heightCm: 167,
      dietGoal: 'Fat Loss',
      checkedMealsByDate: {},
      checkIns: [
        {
          id: 'ci-sneha-1',
          date: addDays(todayIso, -5),
          timeLabel: '08:05 AM',
          zone: 'QR Desk Scan',
          verified: true,
        },
      ],
    },
    {
      id: 'm-2052',
      code: 'NG-2052',
      name: 'Karthik Rao',
      phone: '9876500004',
      memberSince: 'May 2026',
      planName: 'Monthly Basic',
      planEndsAt: addDays(todayIso, 18),
      dueAmount: 0,
      weightKg: 70.8,
      heightCm: 174,
      dietGoal: 'Lean Muscle',
      checkedMealsByDate: {},
      checkIns: [
        {
          id: 'ci-karthik-1',
          date: addDays(todayIso, -1),
          timeLabel: '05:45 PM',
          zone: 'Strength Floor',
          verified: true,
        },
      ],
    },
    {
      id: 'm-2053',
      code: 'NG-2053',
      name: 'Member',
      phone: '6203390023',
      memberSince: 'Dec 2026',
      planName: null,
      planEndsAt: null,
      dueAmount: 0,
      weightKg: 72.0,
      heightCm: 175,
      dietGoal: 'Maintenance',
      checkedMealsByDate: {},
      checkIns: [],
    },
  ];
}

export const DIET_PLANS: Record<DietGoal, DietPlan> = {
  'Lean Muscle': {
    goal: 'Lean Muscle',
    targetKcal: 2800,
    proteinTarget: 175,
    carbsTarget: 340,
    fatsTarget: 80,
    meals: [
      {
        id: 'lm-1',
        time: '07:30 AM',
        slot: 'Breakfast',
        title: 'Masala Oats & 4 Egg Whites',
        description: 'Rolled oats with milk, chia seeds, 2 whole + 4 egg whites',
        kcal: 620,
        protein: 40,
        carbs: 72,
        fats: 18,
      },
      {
        id: 'lm-2',
        time: '11:00 AM',
        slot: 'Snack',
        title: 'Banana Peanut Butter Shake',
        description: '2 bananas, 1 tbsp peanut butter, 1 scoop whey, 250ml milk',
        kcal: 490,
        protein: 32,
        carbs: 62,
        fats: 14,
      },
      {
        id: 'lm-3',
        time: '02:00 PM',
        slot: 'Lunch',
        title: 'Chicken / Soya Rice Bowl',
        description: '200g grilled chicken or soya chunks, brown rice, dal, salad',
        kcal: 780,
        protein: 48,
        carbs: 102,
        fats: 18,
      },
      {
        id: 'lm-4',
        time: '05:30 PM',
        slot: 'Pre-Workout',
        title: 'Sweet Potato & Black Coffee',
        description: 'Boiled shakarkandi with chaat masala, almonds, black coffee',
        kcal: 340,
        protein: 10,
        carbs: 54,
        fats: 10,
      },
      {
        id: 'lm-5',
        time: '09:00 PM',
        slot: 'Dinner',
        title: 'Paneer Bhurji & 3 Multigrain Rotis',
        description: '150g low-fat paneer bhurji, 3 rotis, cucumber raita',
        kcal: 570,
        protein: 45,
        carbs: 50,
        fats: 20,
      },
    ],
  },
  'Fat Loss': {
    goal: 'Fat Loss',
    targetKcal: 1800,
    proteinTarget: 145,
    carbsTarget: 175,
    fatsTarget: 55,
    meals: [
      {
        id: 'fl-1',
        time: '08:00 AM',
        slot: 'Breakfast',
        title: 'Moong Dal Chilla & Mint Chutney',
        description: '2 protein-rich moong chillas stuffed with grated paneer',
        kcal: 410,
        protein: 30,
        carbs: 42,
        fats: 12,
      },
      {
        id: 'fl-2',
        time: '11:30 AM',
        slot: 'Snack',
        title: 'Sprouts Chaat & Green Tea',
        description: 'Boiled moong & chana sprouts, tomato, onion, lemon',
        kcal: 240,
        protein: 16,
        carbs: 34,
        fats: 4,
      },
      {
        id: 'fl-3',
        time: '02:00 PM',
        slot: 'Lunch',
        title: 'Tandoori Chicken / Tofu & 2 Rotis',
        description: '180g tandoori breast or tofu, 2 phulkas, green salad, chaas',
        kcal: 510,
        protein: 42,
        carbs: 52,
        fats: 14,
      },
      {
        id: 'fl-4',
        time: '05:30 PM',
        slot: 'Snack',
        title: 'Whey Isolate & 10 Almonds',
        description: '1 scoop whey in chilled water + soaked almonds',
        kcal: 210,
        protein: 27,
        carbs: 4,
        fats: 9,
      },
      {
        id: 'fl-5',
        time: '08:30 PM',
        slot: 'Dinner',
        title: 'Stir-Fried Paneer & Veggies',
        description: '120g paneer cubes tossed with broccoli, bell peppers & dal soup',
        kcal: 430,
        protein: 30,
        carbs: 43,
        fats: 16,
      },
    ],
  },
  Maintenance: {
    goal: 'Maintenance',
    targetKcal: 2300,
    proteinTarget: 140,
    carbsTarget: 270,
    fatsTarget: 65,
    meals: [
      {
        id: 'mt-1',
        time: '07:30 AM',
        slot: 'Breakfast',
        title: 'Poha & Boiled Eggs',
        description: 'Veg poha with peanuts, 3 boiled eggs',
        kcal: 520,
        protein: 28,
        carbs: 55,
        fats: 20,
      },
      {
        id: 'mt-2',
        time: '11:00 AM',
        slot: 'Snack',
        title: 'Curd & Walnuts Bowl',
        description: 'Curd, fruit, chia, walnuts',
        kcal: 300,
        protein: 16,
        carbs: 30,
        fats: 14,
      },
      {
        id: 'mt-3',
        time: '02:00 PM',
        slot: 'Lunch',
        title: 'Rajma Rice Combo',
        description: 'Rajma, rice, 2 rotis, salad, curd',
        kcal: 700,
        protein: 32,
        carbs: 105,
        fats: 14,
      },
      {
        id: 'mt-4',
        time: '05:30 PM',
        slot: 'Snack',
        title: 'Whey & Makhana',
        description: 'Whey shake + roasted makhana',
        kcal: 250,
        protein: 28,
        carbs: 20,
        fats: 5,
      },
      {
        id: 'mt-5',
        time: '09:00 PM',
        slot: 'Dinner',
        title: 'Paneer Tikka & Rotis',
        description: '140g grilled paneer tikka, 2 whole wheat rotis, mint chutney',
        kcal: 530,
        protein: 36,
        carbs: 60,
        fats: 12,
      },
    ],
  },
};

export const WORKOUT_SPLIT: WorkoutFocus[] = [
  {
    title: 'Active Recovery & Core',
    exercises: 'Hanging Leg Raises • Planks • Treadmill Incline Walk • Mobility',
    duration: '35–45 mins',
    items: [
      { id: 'ex-0-1', name: 'Hanging Leg Raises', setsReps: '3 × 15 reps' },
      { id: 'ex-0-2', name: 'Weighted Planks', setsReps: '3 × 60 sec' },
      { id: 'ex-0-3', name: 'Treadmill Incline Walk', setsReps: '20 mins @ 8%' },
      { id: 'ex-0-4', name: 'Thoracic & Hip Mobility', setsReps: '10 mins' },
    ],
  },
  {
    title: 'Push Day — Chest, Shoulders & Triceps',
    exercises: 'Incline DB Press • Overhead Press • Lateral Raises • Rope Pushdowns',
    duration: '45–60 mins',
    items: [
      { id: 'ex-1-1', name: 'Incline DB Press', setsReps: '4 × 10 reps' },
      { id: 'ex-1-2', name: 'Overhead Press', setsReps: '4 × 8 reps' },
      { id: 'ex-1-3', name: 'Lateral Raises', setsReps: '3 × 15 reps' },
      { id: 'ex-1-4', name: 'Rope Pushdowns', setsReps: '3 × 12 reps' },
    ],
  },
  {
    title: 'Pull Day — Back, Rear Delts & Biceps',
    exercises: 'Lat Pulldowns • Barbell Rows • Face Pulls • Hammer Curls',
    duration: '50–65 mins',
    items: [
      { id: 'ex-2-1', name: 'Lat Pulldowns', setsReps: '4 × 10 reps' },
      { id: 'ex-2-2', name: 'Barbell Rows', setsReps: '4 × 8 reps' },
      { id: 'ex-2-3', name: 'Face Pulls', setsReps: '3 × 15 reps' },
      { id: 'ex-2-4', name: 'Hammer Curls', setsReps: '3 × 12 reps' },
    ],
  },
  {
    title: 'Leg Day — Quads, Hamstrings & Calves',
    exercises: 'Barbell Squats • Romanian Deadlifts • Leg Press • Seated Calf Raises',
    duration: '55–70 mins',
    items: [
      { id: 'ex-3-1', name: 'Barbell Squats', setsReps: '4 × 8 reps' },
      { id: 'ex-3-2', name: 'Romanian Deadlifts', setsReps: '3 × 10 reps' },
      { id: 'ex-3-3', name: 'Leg Press', setsReps: '3 × 12 reps' },
      { id: 'ex-3-4', name: 'Seated Calf Raises', setsReps: '4 × 15 reps' },
    ],
  },
  {
    title: 'Upper Body Hypertrophy',
    exercises: 'Flat Bench Press • Seated Cable Row • Arnold Press • EZ-Bar Curls',
    duration: '45–60 mins',
    items: [
      { id: 'ex-4-1', name: 'Flat Bench Press', setsReps: '4 × 8 reps' },
      { id: 'ex-4-2', name: 'Seated Cable Row', setsReps: '4 × 10 reps' },
      { id: 'ex-4-3', name: 'Arnold Press', setsReps: '3 × 12 reps' },
      { id: 'ex-4-4', name: 'EZ-Bar Curls', setsReps: '3 × 12 reps' },
    ],
  },
  {
    title: 'Conditioning & Lower Power',
    exercises: 'Goblet Squats • Walking Lunges • Kettlebell Swings • Farmer Carries',
    duration: '45–55 mins',
    items: [
      { id: 'ex-5-1', name: 'Goblet Squats', setsReps: '4 × 12 reps' },
      { id: 'ex-5-2', name: 'Walking Lunges', setsReps: '3 × 20 steps' },
      { id: 'ex-5-3', name: 'Kettlebell Swings', setsReps: '4 × 15 reps' },
      { id: 'ex-5-4', name: 'Farmer Carries', setsReps: '3 × 40m' },
    ],
  },
  {
    title: 'Push Day — Chest, Shoulders & Triceps',
    exercises: 'Incline DB Press • Overhead Press • Lateral Raises • Rope Pushdowns',
    duration: '45–60 mins',
    items: [
      { id: 'ex-6-1', name: 'Incline DB Press', setsReps: '4 × 10 reps' },
      { id: 'ex-6-2', name: 'Overhead Press', setsReps: '4 × 8 reps' },
      { id: 'ex-6-3', name: 'Lateral Raises', setsReps: '3 × 15 reps' },
      { id: 'ex-6-4', name: 'Rope Pushdowns', setsReps: '3 × 12 reps' },
    ],
  },
];

export function getBaselineFootfall(todayIso: string, checkedInTodayCount: number): FootfallDay[] {
  const baselineCounts = [4, 3, 4, 4, 3, 4]; // Previous 6 days matching screenshot (Sun..Fri)
  const result: FootfallDay[] = [];
  for (let offset = -6; offset <= 0; offset++) {
    const dateStr = addDays(todayIso, offset);
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    const dayLabel = dt.toLocaleDateString('en-US', { weekday: 'short' });
    const isToday = offset === 0;
    result.push({
      dayLabel,
      date: dateStr,
      count: isToday ? checkedInTodayCount : baselineCounts[offset + 6],
      isToday,
    });
  }
  return result;
}

export const COACH_MEAL_SWAPS: Omit<MealItem, 'id'>[] = [
  {
    time: '07:30 AM',
    slot: 'Breakfast',
    title: '6 Egg Whites + Oats Chilla',
    description: 'High-protein desi breakfast with oats, spinach & black coffee',
    kcal: 490,
    protein: 38,
    carbs: 48,
    fats: 14,
  },
  {
    time: '11:00 AM',
    slot: 'Mid-Morning',
    title: 'Whey Isolate + Roasted Chana',
    description: '1 scoop whey isolate + 35g roasted chana for sustained energy',
    kcal: 280,
    protein: 31,
    carbs: 26,
    fats: 5,
  },
  {
    time: '02:00 PM',
    slot: 'Lunch',
    title: '200g Grilled Chicken + Jeera Rice',
    description: 'Chicken breast, steamed jeera rice, yellow dal & kachumber salad',
    kcal: 740,
    protein: 52,
    carbs: 88,
    fats: 16,
  },
  {
    time: '02:00 PM',
    slot: 'Lunch',
    title: 'Soya & Paneer Power Thali',
    description: '100g paneer + 40g soya chunks, 2 multigrain rotis, curd & salad',
    kcal: 680,
    protein: 46,
    carbs: 72,
    fats: 20,
  },
  {
    time: '05:30 PM',
    slot: 'Pre-Workout',
    title: 'Boiled Sweet Potato + Black Coffee',
    description: '180g shakarkandi with rock salt + strong black coffee',
    kcal: 240,
    protein: 5,
    carbs: 50,
    fats: 1,
  },
  {
    time: '07:30 PM',
    slot: 'Post-Workout',
    title: 'Whey Shake + 2 Bananas',
    description: 'Fast-absorbing protein + glycogen reload within 30 mins of training',
    kcal: 360,
    protein: 28,
    carbs: 56,
    fats: 3,
  },
  {
    time: '09:00 PM',
    slot: 'Dinner',
    title: 'Low-Oil Paneer Bhurji + 2 Rotis',
    description: '150g paneer bhurji cooked in 1 tsp ghee + 2 phulkas & cucumber',
    kcal: 510,
    protein: 34,
    carbs: 46,
    fats: 19,
  },
];

export const SEED_STAFF_MEMBERS: StaffMember[] = [
  {
    id: 'st-1',
    name: 'Vikram Verma',
    role: 'Head Strength Coach',
    monthlySalary: 16000,
    paidThisMonth: true,
  },
  {
    id: 'st-2',
    name: 'Rohan Kumar',
    role: 'Evening Floor Trainer',
    monthlySalary: 11000,
    paidThisMonth: true,
  },
  {
    id: 'st-3',
    name: 'Ankit Mahto',
    role: 'Front Desk & Operations',
    monthlySalary: 8500,
    paidThisMonth: false,
  },
];

export const SEED_PRODUCTS: SupplementProduct[] = [
  {
    id: 'prd-1',
    name: 'Raw Whey Protein (2 kg)',
    brand: 'National Nutrition Bar',
    price: 3800,
    stock: 9,
    soldThisMonth: 5,
  },
  {
    id: 'prd-2',
    name: 'Micronized Creatine (250g)',
    brand: 'NG Pro Series',
    price: 950,
    stock: 14,
    soldThisMonth: 8,
  },
  {
    id: 'prd-3',
    name: 'Pre-Workout Formula',
    brand: 'Gomia Fuel',
    price: 1450,
    stock: 7,
    soldThisMonth: 4,
  },
];

export function buildSeedTransactions(todayIso: string): RevenueTransaction[] {
  return [
    {
      id: 'tx-1',
      date: addDays(todayIso, -11),
      title: 'Quarterly Pro Plan — Renewal',
      category: 'Membership',
      method: 'UPI',
      amount: 14500,
      memberName: 'Batch Week 1 Renewals',
    },
    {
      id: 'tx-2',
      date: addDays(todayIso, -9),
      title: 'Raw Whey Protein (2 kg) × 3',
      category: 'Supplements',
      method: 'Cash',
      amount: 11400,
    },
    {
      id: 'tx-3',
      date: addDays(todayIso, -6),
      title: 'Annual Elite & Monthly Renewals',
      category: 'Membership',
      method: 'UPI',
      amount: 22500,
      memberName: 'Batch Week 2 Sign-ups',
    },
    {
      id: 'tx-4',
      date: addDays(todayIso, -3),
      title: 'Creatine + Pre-Workout Sales',
      category: 'Supplements',
      method: 'UPI',
      amount: 13400,
    },
    {
      id: 'tx-5',
      date: todayIso,
      title: 'Monthly Basic & Walk-in Collections',
      category: 'Membership',
      method: 'Cash',
      amount: 16800,
    },
  ];
}

export const LAST_MONTH_BASELINE_WEEKS = [
  { label: 'Week 1', lastMonth: 15200 },
  { label: 'Week 2', lastMonth: 17800 },
  { label: 'Week 3', lastMonth: 16400 },
  { label: 'Week 4', lastMonth: 18900 },
];

export const DEFAULT_MONTHLY_OVERHEAD = 14500; // Sample rent, electricity & equipment upkeep

