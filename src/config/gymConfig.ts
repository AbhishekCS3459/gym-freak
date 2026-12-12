/**
 * Replaceable brand, location, and contact configuration for National Gym Gomia.
 * Update these fields with verified front-desk details before production launch.
 */
export const GYM_CONFIG = {
  brandName: 'NATIONAL GYM GOMIA',
  shortMark: 'NG',
  tagline: 'BUILT FOR STRENGTH',
  cityRegion: 'Gomia, Jharkhand, India',
  branchLabel: 'Gomia Main Branch',
  /** Replace with exact verified street address / landmark */
  addressLine: 'Gomia, Jharkhand, India',
  /** Replace with verified gym desk timings */
  operatingHours: 'Morning & Evening Sessions (Confirm batch timings at desk)',
  /** Replace with verified 10-digit WhatsApp / desk phone (digits only, e.g. 9198XXXXXXXX) */
  whatsappDigits: '',
  /** Replace with verified display phone number if available */
  displayPhone: 'Available at Front Desk / Enquiry Form',
  /** Official Google Maps search link for National Gym Gomia */
  googleMapsUrl:
    'https://www.google.com/maps/search/?api=1&query=National+Gym+Gomia+Jharkhand',
  /** Set official Instagram URL once verified, or leave empty to hide */
  instagramUrl: '',
} as const;

export interface VerifiedPlanOption {
  id: string;
  name: string;
  durationLabel: string;
  validityDays: number;
  priceLabel: string;
  summary: string;
  highlights: string[];
}

/**
 * Plan names & durations are sourced directly from the existing application's
 * membership schema (Monthly Basic, Quarterly Pro Plan, Annual Elite).
 * Official INR pricing is intentionally kept as "Contact for Pricing".
 */
export const VERIFIED_PLANS: VerifiedPlanOption[] = [
  {
    id: 'monthly-basic',
    name: 'Monthly Basic',
    durationLabel: '30 Days',
    validityDays: 30,
    priceLabel: 'Contact for Pricing',
    summary: 'Flexible month-to-month access to build your routine at National Gym Gomia.',
    highlights: [
      'Full gym floor access',
      '1-tap digital attendance & streak tracking',
      'Coach-curated diet tracker in Member App',
    ],
  },
  {
    id: 'quarterly-pro',
    name: 'Quarterly Pro Plan',
    durationLabel: '90 Days',
    validityDays: 90,
    priceLabel: 'Contact for Pricing',
    summary: 'Three-month commitment built for measurable strength and physique consistency.',
    highlights: [
      '90-day continuous membership access',
      'Attendance calendar & body metrics tracking',
      'Goal-based diet plans (Muscle, Fat Loss, Maintenance)',
    ],
  },
  {
    id: 'annual-elite',
    name: 'Annual Elite',
    durationLabel: '365 Days',
    validityDays: 365,
    priceLabel: 'Contact for Pricing',
    summary: 'Year-round membership for dedicated athletes committed to long-term progress.',
    highlights: [
      '365-day uninterrupted floor access',
      'Digital Member QR Pass & offline PWA access',
      'Long-term streak, BMI & workout split tracking',
    ],
  },
];
