export type MemberTab = 'home' | 'attendance' | 'diet' | 'profile';
export type AppMode = 'landing' | 'member' | 'manager' | 'auth';
export type DietGoal = 'Lean Muscle' | 'Fat Loss' | 'Maintenance';
export type ManagerFilter = 'all' | 'checked_in' | 'due_pending' | 'expiring_soon';
export type ManagerSectionView =
  | 'members'
  | 'analytics'
  | 'diet'
  | 'solutions'
  | 'enquiries';

export type CheckInMethod = 'gps' | 'qr' | 'manual' | 'offline';
export type GymArea =
  | 'Strength Floor'
  | 'Free Weights'
  | 'Cardio Zone'
  | 'Functional Turf';

export interface CheckInRecord {
  id: string;
  date: string; // YYYY-MM-DD
  timeLabel: string; // e.g., "08:30 AM"
  zone: 'Strength Floor' | 'QR Desk Scan';
  area?: GymArea;
  method?: CheckInMethod;
  checkInTimestamp?: number;
  checkOutTimeLabel?: string;
  durationMinutes?: number;
  pendingSync?: boolean;
  verified: boolean;
}

export interface MealItem {
  id: string;
  time: string;
  slot: string;
  title: string;
  description: string;
  kcal: number;
  protein: number;
  carbs: number;
  fats: number;
}

export interface EnquiryRecord {
  id: string;
  name: string;
  phone: string;
  plan: string;
  goal: string;
  createdAt: string;
}

export interface Member {
  id: string;
  code: string; // e.g. "NG-2048"
  role?: 'member' | 'manager';
  name: string;
  phone: string; // 10-digit string
  memberSince: string;
  planName: string | null; // null => "No plan"
  planEndsAt: string | null; // YYYY-MM-DD
  dueAmount: number;
  weightKg: number;
  heightCm: number;
  dietGoal: DietGoal;
  assignedDietPlan?: AssignedDietPlan;
  checkedMealsByDate: Record<string, string[]>;
  customMealsByDate?: Record<string, MealItem[]>;
  waterByDate?: Record<string, number>;
  quickMealsByDate?: Record<string, number>;
  checkedExercisesByDate?: Record<string, string[]>;
  restDays?: string[];
  longestStreak?: number;
  weeklyGoal?: number;
  reminderEnabled?: boolean;
  reminderTime?: string;
  checkIns: CheckInRecord[];
}

export interface DietPlan {
  goal: DietGoal;
  targetKcal: number;
  proteinTarget: number;
  carbsTarget: number;
  fatsTarget: number;
  meals: MealItem[];
}

export interface AssignedDietPlan extends DietPlan {
  waterTarget: number;
  coachNote?: string;
  updatedAt: string;
}

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  monthlySalary: number;
  paidThisMonth: boolean;
}

export interface RevenueTransaction {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  category: 'Membership' | 'Supplements' | 'PT & Add-ons';
  method: 'UPI' | 'Cash';
  amount: number;
  memberName?: string;
}

export interface SupplementProduct {
  id: string;
  name: string;
  brand: string;
  price: number;
  stock: number;
  soldThisMonth: number;
}

export interface WorkoutExercise {
  id: string;
  name: string;
  setsReps: string;
}

export interface WorkoutFocus {
  title: string;
  exercises: string;
  duration: string;
  items: WorkoutExercise[];
}

export interface FootfallDay {
  dayLabel: string;
  date: string;
  count: number;
  isToday?: boolean;
}
