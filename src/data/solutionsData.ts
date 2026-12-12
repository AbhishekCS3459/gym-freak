import type { ReactNode } from 'react';

export interface PromiseCardItem {
  id: string;
  number: string;
  title: string;
  description: string;
  accent: 'lime' | 'emerald' | 'amber' | 'sky';
}

export interface SolutionComparisonRow {
  id: string;
  area: string;
  shortArea: string;
  nowProcess: string;
  afterWithApp: string;
  conciseNow: string;
  conciseAfter: string;
  coreSix: boolean;
  category: 'operations' | 'revenue' | 'growth';
  managerTargetTab?: 'members' | 'analytics' | 'diet' | 'enquiries';
}

export interface DayTimelineStep {
  step: string;
  timeOfDay: string;
  summary: string;
  badgeText: string;
}

export const FOUR_PROMISES: PromiseCardItem[] = [
  {
    id: 'know',
    number: '01',
    title: 'Know',
    description: 'Every member, plan and visit in one place.',
    accent: 'lime',
  },
  {
    id: 'get-paid',
    number: '02',
    title: 'Get paid',
    description: 'Pending dues tracked. Nothing slips through.',
    accent: 'amber',
  },
  {
    id: 'never-chase',
    number: '03',
    title: 'Never chase',
    description: 'WhatsApp reminders do the asking for you.',
    accent: 'emerald',
  },
  {
    id: 'keep-them',
    number: '04',
    title: 'Keep them',
    description: 'Spot a missing member early and bring him back.',
    accent: 'sky',
  },
];

export const APP_SOLUTIONS_MATRIX: SolutionComparisonRow[] = [
  {
    id: 'customer-management',
    area: 'Customer Management',
    shortArea: 'Members',
    nowProcess: 'Customer details maintained manually in a register',
    afterWithApp: 'Centralised digital customer management',
    conciseNow: 'Names in a register',
    conciseAfter: 'One screen, every member',
    coreSix: true,
    category: 'operations',
    managerTargetTab: 'members',
  },
  {
    id: 'membership-management',
    area: 'Membership Management',
    shortArea: 'Memberships',
    nowProcess: 'Memberships and validity tracked manually',
    afterWithApp: 'Automated membership creation, renewal and expiry tracking',
    conciseNow: 'Expiry tracked by memory',
    conciseAfter: 'Auto renewal and expiry alerts',
    coreSix: true,
    category: 'operations',
    managerTargetTab: 'members',
  },
  {
    id: 'attendance',
    area: 'Attendance',
    shortArea: 'Attendance',
    nowProcess: 'Manual register for tracking customer visits',
    afterWithApp: 'Automated attendance and visit tracking',
    conciseNow: 'Paper sign-in at desk',
    conciseAfter: 'QR & GPS instant check-ins',
    coreSix: false,
    category: 'operations',
    managerTargetTab: 'members',
  },
  {
    id: 'payment-management',
    area: 'Payment Management',
    shortArea: 'Payments',
    nowProcess: 'UPI/Cash payments recorded manually',
    afterWithApp: 'Digital payment tracking with UPI/Cash status',
    conciseNow: 'UPI/cash noted by hand',
    conciseAfter: 'Paid / pending, always clear',
    coreSix: true,
    category: 'revenue',
    managerTargetTab: 'analytics',
  },
  {
    id: 'payment-follow-up',
    area: 'Payment Follow-up',
    shortArea: 'Follow-up',
    nowProcess: 'Customers may leave without paying; payments can be missed',
    afterWithApp: 'Automatic pending-payment tracking and WhatsApp reminders',
    conciseNow: 'You call everyone yourself',
    conciseAfter: 'WhatsApp reminders go out on their own',
    coreSix: true,
    category: 'revenue',
    managerTargetTab: 'members',
  },
  {
    id: 'no-show-management',
    area: 'No-Show Management',
    shortArea: 'No-shows',
    nowProcess: 'No automated handling or analysis of customer no-shows',
    afterWithApp: 'Automated no-show tracking, notifications and analytics',
    conciseNow: 'Nobody notices',
    conciseAfter: 'Instant alert when a member goes missing',
    coreSix: true,
    category: 'operations',
    managerTargetTab: 'members',
  },
  {
    id: 'whatsapp-automation',
    area: 'WhatsApp Automation',
    shortArea: 'WhatsApp',
    nowProcess: 'Owner manually contacts customers for reminders and follow-ups',
    afterWithApp:
      'Automated WhatsApp messages for payment dues, membership expiry, renewals, missed visits and promotional offers',
    conciseNow: 'Manual reminders 1 by 1',
    conciseAfter: '1-tap automated due, expiry & diet pings',
    coreSix: false,
    category: 'growth',
    managerTargetTab: 'members',
  },
  {
    id: 'sales-products',
    area: 'Sales & Products',
    shortArea: 'Products',
    nowProcess:
      'Protein, creatine and other products sold manually and recorded in a single register',
    afterWithApp: 'Digital product catalogue, inventory and sales management',
    conciseNow: 'One shared register',
    conciseAfter: 'Stock, sales and profit tracked',
    coreSix: true,
    category: 'revenue',
    managerTargetTab: 'analytics',
  },
  {
    id: 'social-media',
    area: 'Social Media Management',
    shortArea: 'Social Media',
    nowProcess: 'Instagram presence exists but everything is managed manually',
    afterWithApp: 'Streamlined Instagram management and automated customer enquiry handling',
    conciseNow: 'DMs & posts handled manually',
    conciseAfter: 'Enquiries routed directly to gym desk',
    coreSix: false,
    category: 'growth',
    managerTargetTab: 'enquiries',
  },
  {
    id: 'online-presence',
    area: 'Online Presence',
    shortArea: 'Online Presence',
    nowProcess: 'No website; customers depend on offline interactions',
    afterWithApp: 'Business website with services, memberships and product listings',
    conciseNow: 'Walk-ins only, no online showcase',
    conciseAfter: 'Installable PWA website + member portal',
    coreSix: false,
    category: 'growth',
    managerTargetTab: 'enquiries',
  },
  {
    id: 'business-analytics',
    area: 'Business Analytics',
    shortArea: 'Analytics',
    nowProcess: 'No centralised data or meaningful business insights',
    afterWithApp:
      'Dashboard for revenue, memberships, attendance, sales and customer activity',
    conciseNow: 'Guesswork at month-end',
    conciseAfter: 'Live earnings, staff salary & net profit',
    coreSix: false,
    category: 'revenue',
    managerTargetTab: 'analytics',
  },
];

export const DAY_WITH_APP_STEPS: DayTimelineStep[] = [
  {
    step: '1',
    timeOfDay: 'Morning',
    summary:
      'Open the app. See who is expiring this week and who owes a fee. Reminders already sent.',
    badgeText: '07:00 AM • Floor Ready',
  },
  {
    step: '2',
    timeOfDay: 'Afternoon',
    summary:
      'Members check in with a QR scan. You greet them by name. Supplement sale takes seconds.',
    badgeText: '04:30 PM • Rush Hour Smooth',
  },
  {
    step: '3',
    timeOfDay: 'Night',
    summary:
      'Close the gym. See today’s collection and attendance in one view. Go home on time.',
    badgeText: '09:45 PM • Clean Daily Close',
  },
];

export type { ReactNode };
