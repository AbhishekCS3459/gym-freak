import { computeStreak } from '@/lib/utils/flex';
import type {
  Exercise,
  ExpertTip,
  Profile,
  Program,
  ProgramDay,
  ProgramEnrolment,
  Trainer,
  Workout,
  WorkoutLog,
} from '@/types/database';

const DEMO_STORAGE_KEY = 'flex_ui_demo_state_v1';
const nowIso = new Date().toISOString();

export const DEMO_TRAINERS: Trainer[] = [
  {
    id: '11111111-1111-4111-8111-111111111101',
    slug: 'maya-lin',
    name: 'Maya Lin',
    gender: 'female',
    specialty: 'Crossfit & Conditioning',
    bio: 'Former collegiate sprinter focused on high-output metabolic conditioning and clean barbell mechanics.',
    experience_years: 8,
    avatar_url: '/images/flex/trainer-female.jpg',
    hero_image_url: '/images/flex/workout-crossfit.jpg',
    certifications: ['CF-L2', 'CSCS', 'Precision Nutrition L1'],
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    id: '11111111-1111-4111-8111-111111111102',
    slug: 'elena-vance',
    name: 'Elena Vance',
    gender: 'female',
    specialty: 'Functional & Core',
    bio: 'Functional movement specialist helping athletes build resilient joints, rotational power, and core stability.',
    experience_years: 7,
    avatar_url: '/images/flex/trainer-female.jpg',
    hero_image_url: '/images/flex/workout-functional.jpg',
    certifications: ['NASM-CPT', 'FMS L2', 'StrongFirst'],
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    id: '11111111-1111-4111-8111-111111111103',
    slug: 'aria-patel',
    name: 'Aria Patel',
    gender: 'female',
    specialty: 'Mobility & Pilates Flow',
    bio: 'Blends athletic mobility drills with controlled breathwork to unlock overhead and hip range.',
    experience_years: 6,
    avatar_url: '/images/flex/trainer-female.jpg',
    hero_image_url: '/images/flex/personalise-hero.jpg',
    certifications: ['RYT-500', 'FRCms', 'ACE-CPT'],
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    id: '11111111-1111-4111-8111-111111111104',
    slug: 'marcus-cole',
    name: 'Marcus Cole',
    gender: 'male',
    specialty: 'Strength & Hypertrophy',
    bio: 'Powerbuilding coach specialising in progressive overload, compound lifts, and lean muscle density.',
    experience_years: 10,
    avatar_url: '/images/flex/trainer-male.jpg',
    hero_image_url: '/images/flex/workout-strength.jpg',
    certifications: ['CSCS', 'USAPL Club Coach', 'ISSN-SNS'],
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    id: '11111111-1111-4111-8111-111111111105',
    slug: 'devon-brooks',
    name: 'Devon Brooks',
    gender: 'male',
    specialty: 'HIIT & Athletic Conditioning',
    bio: 'Designs fast-paced interval blocks that elevate VO2 max while preserving explosive lower-body power.',
    experience_years: 9,
    avatar_url: '/images/flex/trainer-male.jpg',
    hero_image_url: '/images/flex/workout-hiit.jpg',
    certifications: ['EXOS-XPS', 'ACSM-EP', 'TRX-FTC'],
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    id: '11111111-1111-4111-8111-111111111106',
    slug: 'liam-okafor',
    name: 'Liam Okafor',
    gender: 'male',
    specialty: 'Endurance & Kettlebells',
    bio: 'Hybrid endurance strategist combining kettlebell complexes with aerobic threshold intervals.',
    experience_years: 8,
    avatar_url: '/images/flex/trainer-male.jpg',
    hero_image_url: '/images/flex/workout-strength.jpg',
    certifications: ['SFG-II', 'UESCA Running', 'NASM-PES'],
    created_at: nowIso,
    updated_at: nowIso,
  },
];

const trainerById = (id: string) =>
  DEMO_TRAINERS.find((t) => t.id === id) ?? null;

export const DEMO_WORKOUTS: Workout[] = [
  {
    id: '22222222-2222-4222-8222-222222222201',
    slug: 'crossfit-ignite',
    title: 'Crossfit',
    subtitle: 'Exercise',
    description: 'Explosive battle-rope waves, thruster complexes, and metabolic finishers built to spike output.',
    category: 'Crossfit',
    level: 'intermediate',
    goal_tag: 'fat_loss',
    duration_min: 45,
    calories: 550,
    exercise_count: 12,
    image_url: '/images/flex/workout-crossfit.jpg',
    video_url: null,
    trainer_id: '11111111-1111-4111-8111-111111111101',
    trainer: trainerById('11111111-1111-4111-8111-111111111101'),
    is_featured: true,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    id: '22222222-2222-4222-8222-222222222202',
    slug: 'functional-training',
    title: 'Functional training',
    subtitle: 'Exercise',
    description: 'Multi-planar medicine-ball work, single-leg stability, and core bracing for everyday power.',
    category: 'Functional',
    level: 'beginner',
    goal_tag: 'strength',
    duration_min: 25,
    calories: 300,
    exercise_count: 10,
    image_url: '/images/flex/workout-functional.jpg',
    video_url: null,
    trainer_id: '11111111-1111-4111-8111-111111111102',
    trainer: trainerById('11111111-1111-4111-8111-111111111102'),
    is_featured: true,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    id: '22222222-2222-4222-8222-222222222203',
    slug: 'upper-power-push',
    title: 'Upper Power Push',
    subtitle: 'Strength',
    description: 'Heavy dumbbell presses, incline flyes, and shoulder stability sets for clean upper-body strength.',
    category: 'Strength',
    level: 'intermediate',
    goal_tag: 'strength',
    duration_min: 40,
    calories: 420,
    exercise_count: 8,
    image_url: '/images/flex/workout-strength.jpg',
    video_url: null,
    trainer_id: '11111111-1111-4111-8111-111111111104',
    trainer: trainerById('11111111-1111-4111-8111-111111111104'),
    is_featured: true,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    id: '22222222-2222-4222-8222-222222222204',
    slug: 'neon-hiit-sprint',
    title: 'Neon HIIT Sprint',
    subtitle: 'Conditioning',
    description: 'High-intensity 40/20 intervals pairing kettlebell swings with burpee broad jumps.',
    category: 'HIIT',
    level: 'advanced',
    goal_tag: 'fat_loss',
    duration_min: 30,
    calories: 460,
    exercise_count: 9,
    image_url: '/images/flex/workout-hiit.jpg',
    video_url: null,
    trainer_id: '11111111-1111-4111-8111-111111111105',
    trainer: trainerById('11111111-1111-4111-8111-111111111105'),
    is_featured: true,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    id: '22222222-2222-4222-8222-222222222205',
    slug: 'overhead-barbell-flow',
    title: 'Overhead Barbell Flow',
    subtitle: 'Strength',
    description: 'Clean-to-press technique and thoracic stability drills for confident overhead lifts.',
    category: 'Strength',
    level: 'intermediate',
    goal_tag: 'strength',
    duration_min: 35,
    calories: 380,
    exercise_count: 7,
    image_url: '/images/flex/personalise-hero.jpg',
    video_url: null,
    trainer_id: '11111111-1111-4111-8111-111111111104',
    trainer: trainerById('11111111-1111-4111-8111-111111111104'),
    is_featured: false,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    id: '22222222-2222-4222-8222-222222222206',
    slug: 'deep-core-mobility',
    title: 'Deep Core & Mobility',
    subtitle: 'Recovery',
    description: 'Controlled hip openers, thoracic rotations, and anti-rotation planks for recovery days.',
    category: 'Mobility',
    level: 'beginner',
    goal_tag: 'mobility',
    duration_min: 20,
    calories: 140,
    exercise_count: 6,
    image_url: '/images/flex/onboarding-hero.jpg',
    video_url: null,
    trainer_id: '11111111-1111-4111-8111-111111111103',
    trainer: trainerById('11111111-1111-4111-8111-111111111103'),
    is_featured: false,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    id: '22222222-2222-4222-8222-222222222207',
    slug: 'battle-rope-engine',
    title: 'Battle Rope Engine',
    subtitle: 'Crossfit',
    description: 'Alternating slams, lateral waves, and sled-drive finishers to elevate work capacity.',
    category: 'Crossfit',
    level: 'advanced',
    goal_tag: 'endurance',
    duration_min: 35,
    calories: 490,
    exercise_count: 8,
    image_url: '/images/flex/workout-crossfit.jpg',
    video_url: null,
    trainer_id: '11111111-1111-4111-8111-111111111101',
    trainer: trainerById('11111111-1111-4111-8111-111111111101'),
    is_featured: false,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    id: '22222222-2222-4222-8222-222222222208',
    slug: 'athletic-foundation',
    title: 'Athletic Foundation',
    subtitle: 'Functional',
    description: 'Bodyweight squats, push-up progressions, and dead-bug bracing for newcomers.',
    category: 'Functional',
    level: 'beginner',
    goal_tag: 'endurance',
    duration_min: 25,
    calories: 240,
    exercise_count: 7,
    image_url: '/images/flex/workout-functional.jpg',
    video_url: null,
    trainer_id: '11111111-1111-4111-8111-111111111102',
    trainer: trainerById('11111111-1111-4111-8111-111111111102'),
    is_featured: false,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    id: '22222222-2222-4222-8222-222222222209',
    slug: 'kettlebell-burn',
    title: 'Kettlebell Burn',
    subtitle: 'HIIT',
    description: 'Single-arm swings, goblet squats, and Turkish half-getups in a compact metabolic block.',
    category: 'HIIT',
    level: 'intermediate',
    goal_tag: 'fat_loss',
    duration_min: 28,
    calories: 390,
    exercise_count: 8,
    image_url: '/images/flex/workout-hiit.jpg',
    video_url: null,
    trainer_id: '11111111-1111-4111-8111-111111111106',
    trainer: trainerById('11111111-1111-4111-8111-111111111106'),
    is_featured: false,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    id: '22222222-2222-4222-8222-222222222210',
    slug: 'lower-body-sculpt',
    title: 'Lower Body Sculpt',
    subtitle: 'Strength',
    description: 'Romanian deadlifts, Bulgarian split squats, and glute bridges with controlled tempo.',
    category: 'Strength',
    level: 'intermediate',
    goal_tag: 'strength',
    duration_min: 42,
    calories: 440,
    exercise_count: 8,
    image_url: '/images/flex/personalise-hero.jpg',
    video_url: null,
    trainer_id: '11111111-1111-4111-8111-111111111104',
    trainer: trainerById('11111111-1111-4111-8111-111111111104'),
    is_featured: false,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    id: '22222222-2222-4222-8222-222222222211',
    slug: 'cardio-pulse-30',
    title: 'Cardio Pulse 30',
    subtitle: 'Cardio',
    description: 'Sustained aerobic intervals combining shadowboxing, high knees, and tempo skaters.',
    category: 'Cardio',
    level: 'beginner',
    goal_tag: 'endurance',
    duration_min: 30,
    calories: 340,
    exercise_count: 6,
    image_url: '/images/flex/workout-hiit.jpg',
    video_url: null,
    trainer_id: '11111111-1111-4111-8111-111111111105',
    trainer: trainerById('11111111-1111-4111-8111-111111111105'),
    is_featured: false,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    id: '22222222-2222-4222-8222-222222222212',
    slug: 'spine-hip-reset',
    title: 'Spine & Hip Reset',
    subtitle: 'Mobility',
    description: 'Desk-recovery mobility flow targeting hip flexors, hamstrings, and scapular glide.',
    category: 'Mobility',
    level: 'beginner',
    goal_tag: 'mobility',
    duration_min: 18,
    calories: 110,
    exercise_count: 5,
    image_url: '/images/flex/onboarding-hero.jpg',
    video_url: null,
    trainer_id: '11111111-1111-4111-8111-111111111103',
    trainer: trainerById('11111111-1111-4111-8111-111111111103'),
    is_featured: false,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    id: '22222222-2222-4222-8222-222222222213',
    slug: 'metcon-pyramid',
    title: 'Metcon Pyramid',
    subtitle: 'Crossfit',
    description: 'Ascending-descending rep ladder designed to push mental grit and anaerobic pacing.',
    category: 'Crossfit',
    level: 'advanced',
    goal_tag: 'fat_loss',
    duration_min: 40,
    calories: 560,
    exercise_count: 10,
    image_url: '/images/flex/workout-crossfit.jpg',
    video_url: null,
    trainer_id: '11111111-1111-4111-8111-111111111101',
    trainer: trainerById('11111111-1111-4111-8111-111111111101'),
    is_featured: false,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    id: '22222222-2222-4222-8222-222222222214',
    slug: 'pull-back-armour',
    title: 'Pull & Back Armour',
    subtitle: 'Strength',
    description: 'Bent-over rows, rear-delt raises, and farmer carries for posture and pulling strength.',
    category: 'Strength',
    level: 'intermediate',
    goal_tag: 'strength',
    duration_min: 38,
    calories: 390,
    exercise_count: 7,
    image_url: '/images/flex/workout-strength.jpg',
    video_url: null,
    trainer_id: '11111111-1111-4111-8111-111111111104',
    trainer: trainerById('11111111-1111-4111-8111-111111111104'),
    is_featured: false,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    id: '22222222-2222-4222-8222-222222222215',
    slug: 'medball-rotational-core',
    title: 'Medball Rotational Core',
    subtitle: 'Functional',
    description: 'Explosive rotational slams, plank pass-throughs, and anti-rotation Pallof holds.',
    category: 'Functional',
    level: 'intermediate',
    goal_tag: 'mobility',
    duration_min: 24,
    calories: 270,
    exercise_count: 6,
    image_url: '/images/flex/workout-functional.jpg',
    video_url: null,
    trainer_id: '11111111-1111-4111-8111-111111111102',
    trainer: trainerById('11111111-1111-4111-8111-111111111102'),
    is_featured: false,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    id: '22222222-2222-4222-8222-222222222216',
    slug: 'tabata-torch-20',
    title: 'Tabata Torch 20',
    subtitle: 'HIIT',
    description: 'Four crisp 4-minute Tabata blocks for busy schedules when maximum sweat matters.',
    category: 'HIIT',
    level: 'beginner',
    goal_tag: 'fat_loss',
    duration_min: 20,
    calories: 295,
    exercise_count: 8,
    image_url: '/images/flex/workout-hiit.jpg',
    video_url: null,
    trainer_id: '11111111-1111-4111-8111-111111111105',
    trainer: trainerById('11111111-1111-4111-8111-111111111105'),
    is_featured: false,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    id: '22222222-2222-4222-8222-222222222217',
    slug: 'aerobic-engine-45',
    title: 'Aerobic Engine 45',
    subtitle: 'Cardio',
    description: 'Zone 2-to-4 progressive conditioning circuit to build lasting stamina without burnout.',
    category: 'Cardio',
    level: 'intermediate',
    goal_tag: 'endurance',
    duration_min: 45,
    calories: 510,
    exercise_count: 9,
    image_url: '/images/flex/workout-crossfit.jpg',
    video_url: null,
    trainer_id: '11111111-1111-4111-8111-111111111106',
    trainer: trainerById('11111111-1111-4111-8111-111111111106'),
    is_featured: false,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    id: '22222222-2222-4222-8222-222222222218',
    slug: 'athlete-ankle-shoulder',
    title: 'Athlete Joint Flow',
    subtitle: 'Mobility',
    description: 'End-range joint CARs and eccentric isometric holds for injury-proof training.',
    category: 'Mobility',
    level: 'intermediate',
    goal_tag: 'mobility',
    duration_min: 22,
    calories: 145,
    exercise_count: 6,
    image_url: '/images/flex/personalise-hero.jpg',
    video_url: null,
    trainer_id: '11111111-1111-4111-8111-111111111103',
    trainer: trainerById('11111111-1111-4111-8111-111111111103'),
    is_featured: false,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    id: '22222222-2222-4222-8222-222222222219',
    slug: 'full-body-hypertrophy',
    title: 'Full Body Hypertrophy',
    subtitle: 'Strength',
    description: 'Balanced 6-move compound circuit hitting chest, back, quads, and core.',
    category: 'Strength',
    level: 'advanced',
    goal_tag: 'strength',
    duration_min: 50,
    calories: 520,
    exercise_count: 10,
    image_url: '/images/flex/workout-strength.jpg',
    video_url: null,
    trainer_id: '11111111-1111-4111-8111-111111111104',
    trainer: trainerById('11111111-1111-4111-8111-111111111104'),
    is_featured: false,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    id: '22222222-2222-4222-8222-222222222220',
    slug: 'sprint-endurance-mix',
    title: 'Sprint Endurance Mix',
    subtitle: 'Cardio',
    description: 'Fast footwork intervals paired with core recovery holds to sharpen race-pace stamina.',
    category: 'Cardio',
    level: 'advanced',
    goal_tag: 'endurance',
    duration_min: 32,
    calories: 430,
    exercise_count: 8,
    image_url: '/images/flex/workout-hiit.jpg',
    video_url: null,
    trainer_id: '11111111-1111-4111-8111-111111111106',
    trainer: trainerById('11111111-1111-4111-8111-111111111106'),
    is_featured: false,
    created_at: nowIso,
    updated_at: nowIso,
  },
];

export const DEMO_EXERCISES: Exercise[] = [
  {
    id: '33333333-3333-4333-8333-333333330101',
    workout_id: '22222222-2222-4222-8222-222222222201',
    sort_order: 1,
    name: 'Battle Rope Alternating Waves',
    instructions: 'Drop into an athletic quarter-squat, brace ribs down, and drive fast alternating waves.',
    muscle_group: 'Shoulders & Core',
    sets: 3,
    reps: '45 sec',
    duration_sec: 45,
    rest_sec: 20,
    video_url: null,
    created_at: nowIso,
  },
  {
    id: '33333333-3333-4333-8333-333333330102',
    workout_id: '22222222-2222-4222-8222-222222222201',
    sort_order: 2,
    name: 'Dumbbell Thrusters',
    instructions: 'Lower into a full front-rack squat and drive explosively overhead.',
    muscle_group: 'Full Body',
    sets: 3,
    reps: '12 reps',
    duration_sec: 45,
    rest_sec: 20,
    video_url: null,
    created_at: nowIso,
  },
  {
    id: '33333333-3333-4333-8333-333333330103',
    workout_id: '22222222-2222-4222-8222-222222222201',
    sort_order: 3,
    name: 'Kettlebell Goblet Squats',
    instructions: 'Hold the bell tight to your collarbone, push knees out, and stand tall.',
    muscle_group: 'Legs & Glutes',
    sets: 3,
    reps: '15 reps',
    duration_sec: 45,
    rest_sec: 20,
    video_url: null,
    created_at: nowIso,
  },
  {
    id: '33333333-3333-4333-8333-333333330201',
    workout_id: '22222222-2222-4222-8222-222222222202',
    sort_order: 1,
    name: 'Medicine Ball Plank Hold',
    instructions: 'Grip the sides of the medicine ball, stack shoulders over wrists, and keep hips level.',
    muscle_group: 'Core & Shoulders',
    sets: 3,
    reps: '40 sec',
    duration_sec: 40,
    rest_sec: 20,
    video_url: null,
    created_at: nowIso,
  },
  {
    id: '33333333-3333-4333-8333-333333330202',
    workout_id: '22222222-2222-4222-8222-222222222202',
    sort_order: 2,
    name: 'Reverse Lunge to Knee Drive',
    instructions: 'Step back softly, drive through the front heel, and lift the rear knee cleanly.',
    muscle_group: 'Legs & Balance',
    sets: 3,
    reps: '12 / side',
    duration_sec: 45,
    rest_sec: 20,
    video_url: null,
    created_at: nowIso,
  },
];

export const DEMO_EXPERT_TIPS: ExpertTip[] = [
  {
    id: '44444444-4444-4444-8444-444444444401',
    slug: 'progressive-overload-101',
    title: 'Mastering Progressive Overload',
    summary: 'Add 1 rep or 2.5% load each week before increasing total volume.',
    content:
      'Track your top working set every session. Once you hit the top of your target rep range with crisp form and 2 reps in reserve, step up weight by the smallest increment available.',
    category: 'Strength',
    read_time_min: 3,
    image_url: '/images/flex/workout-strength.jpg',
    trainer_id: '11111111-1111-4111-8111-111111111104',
    trainer: trainerById('11111111-1111-4111-8111-111111111104'),
    created_at: nowIso,
  },
  {
    id: '44444444-4444-4444-8444-444444444402',
    slug: 'pacing-crossfit-wods',
    title: 'How to Pace Long Metcons',
    summary: 'Start at 75% intensity during minute one so your output stays high in round four.',
    content:
      'Most athletes redline in the first 90 seconds of a conditioning piece. Use nasal breathing between sets and break reps early before grip fatigue sets in.',
    category: 'Conditioning',
    read_time_min: 4,
    image_url: '/images/flex/workout-crossfit.jpg',
    trainer_id: '11111111-1111-4111-8111-111111111101',
    trainer: trainerById('11111111-1111-4111-8111-111111111101'),
    created_at: nowIso,
  },
  {
    id: '44444444-4444-4444-8444-444444444403',
    slug: 'sleep-and-protein-timing',
    title: 'Recovery Starts After Your Last Rep',
    summary: 'Aim for 1.6-2.0g protein per kg bodyweight and 7+ hours of consistent sleep.',
    content:
      'Training creates the stimulus, while sleep and protein rebuild muscle tissue. Pair post-workout hydration with balanced protein and keep wake times steady.',
    category: 'Recovery',
    read_time_min: 3,
    image_url: '/images/flex/onboarding-hero.jpg',
    trainer_id: '11111111-1111-4111-8111-111111111103',
    trainer: trainerById('11111111-1111-4111-8111-111111111103'),
    created_at: nowIso,
  },
  {
    id: '44444444-4444-4444-8444-444444444404',
    slug: 'bracing-under-load',
    title: '360-Degree Core Bracing',
    summary: 'Expand breath laterally into your obliques before initiating any compound lift.',
    content:
      'Instead of pulling your belly button in, imagine pressurising a belt 360 degrees around your waist. This stabilises your spine and transfers force efficiently.',
    category: 'Technique',
    read_time_min: 2,
    image_url: '/images/flex/workout-functional.jpg',
    trainer_id: '11111111-1111-4111-8111-111111111102',
    trainer: trainerById('11111111-1111-4111-8111-111111111102'),
    created_at: nowIso,
  },
];

const workoutById = (id: string) =>
  DEMO_WORKOUTS.find((w) => w.id === id) ?? null;

export const DEMO_PROGRAMS: Program[] = [
  {
    id: '55555555-5555-4555-8555-555555555501',
    slug: '4-week-lean-ignite',
    title: '4-Week Lean Ignite',
    description:
      'Four progressive weeks combining Crossfit conditioning, HIIT intervals, and active core mobility to burn fat while protecting lean muscle.',
    weeks_count: 4,
    level: 'intermediate',
    goal_tag: 'fat_loss',
    image_url: '/images/flex/workout-crossfit.jpg',
    trainer_id: '11111111-1111-4111-8111-111111111101',
    trainer: trainerById('11111111-1111-4111-8111-111111111101'),
    created_at: nowIso,
    updated_at: nowIso,
    program_days: [
      {
        id: '66666666-6666-4666-8666-666666660101',
        program_id: '55555555-5555-4555-8555-555555555501',
        week_number: 1,
        day_number: 1,
        day_title: 'Day 1 • Crossfit Metabolic Kickoff',
        workout_id: '22222222-2222-4222-8222-222222222201',
        workout: workoutById('22222222-2222-4222-8222-222222222201'),
      },
      {
        id: '66666666-6666-4666-8666-666666660102',
        program_id: '55555555-5555-4555-8555-555555555501',
        week_number: 1,
        day_number: 2,
        day_title: 'Day 2 • Functional Core & Stability',
        workout_id: '22222222-2222-4222-8222-222222222202',
        workout: workoutById('22222222-2222-4222-8222-222222222202'),
      },
      {
        id: '66666666-6666-4666-8666-666666660103',
        program_id: '55555555-5555-4555-8555-555555555501',
        week_number: 1,
        day_number: 3,
        day_title: 'Day 3 • Neon HIIT Sprint',
        workout_id: '22222222-2222-4222-8222-222222222204',
        workout: workoutById('22222222-2222-4222-8222-222222222204'),
      },
      {
        id: '66666666-6666-4666-8666-666666660104',
        program_id: '55555555-5555-4555-8555-555555555501',
        week_number: 2,
        day_number: 1,
        day_title: 'Day 4 • Battle Rope Engine',
        workout_id: '22222222-2222-4222-8222-222222222207',
        workout: workoutById('22222222-2222-4222-8222-222222222207'),
      },
    ],
  },
  {
    id: '55555555-5555-4555-8555-555555555502',
    slug: '6-week-strength-forge',
    title: '6-Week Strength Forge',
    description:
      'Structured upper/lower hypertrophy and overhead power progression engineered for measurable PRs.',
    weeks_count: 6,
    level: 'intermediate',
    goal_tag: 'strength',
    image_url: '/images/flex/workout-strength.jpg',
    trainer_id: '11111111-1111-4111-8111-111111111104',
    trainer: trainerById('11111111-1111-4111-8111-111111111104'),
    created_at: nowIso,
    updated_at: nowIso,
    program_days: [
      {
        id: '66666666-6666-4666-8666-666666660201',
        program_id: '55555555-5555-4555-8555-555555555502',
        week_number: 1,
        day_number: 1,
        day_title: 'Day 1 • Upper Power Push',
        workout_id: '22222222-2222-4222-8222-222222222203',
        workout: workoutById('22222222-2222-4222-8222-222222222203'),
      },
      {
        id: '66666666-6666-4666-8666-666666660202',
        program_id: '55555555-5555-4555-8555-555555555502',
        week_number: 1,
        day_number: 2,
        day_title: 'Day 2 • Lower Body Sculpt',
        workout_id: '22222222-2222-4222-8222-222222222210',
        workout: workoutById('22222222-2222-4222-8222-222222222210'),
      },
    ],
  },
  {
    id: '55555555-5555-4555-8555-555555555503',
    slug: '3-week-foundation-reset',
    title: '3-Week Foundation Reset',
    description:
      'Approachable beginner-friendly plan blending functional strength, Zone 2 cardio, and joint mobility.',
    weeks_count: 3,
    level: 'beginner',
    goal_tag: 'mobility',
    image_url: '/images/flex/workout-functional.jpg',
    trainer_id: '11111111-1111-4111-8111-111111111102',
    trainer: trainerById('11111111-1111-4111-8111-111111111102'),
    created_at: nowIso,
    updated_at: nowIso,
    program_days: [
      {
        id: '66666666-6666-4666-8666-666666660301',
        program_id: '55555555-5555-4555-8555-555555555503',
        week_number: 1,
        day_number: 1,
        day_title: 'Day 1 • Athletic Foundation',
        workout_id: '22222222-2222-4222-8222-222222222208',
        workout: workoutById('22222222-2222-4222-8222-222222222208'),
      },
      {
        id: '66666666-6666-4666-8666-666666660302',
        program_id: '55555555-5555-4555-8555-555555555503',
        week_number: 1,
        day_number: 2,
        day_title: 'Day 2 • Spine & Hip Reset',
        workout_id: '22222222-2222-4222-8222-222222222212',
        workout: workoutById('22222222-2222-4222-8222-222222222212'),
      },
    ],
  },
];

export interface DemoState {
  profile: Profile | null;
  trainers: Trainer[];
  workouts: Workout[];
  exercises: Exercise[];
  tips: ExpertTip[];
  programs: Program[];
  bookmarks: string[];
  logs: WorkoutLog[];
  enrolments: ProgramEnrolment[];
}

function buildInitialDemoState(): DemoState {
  const daysAgo = (n: number) =>
    new Date(Date.now() - n * 86_400_000).toISOString();

  return {
    profile: {
      id: 'demo-user-emma',
      email: 'emma@flex.app',
      full_name: 'Emma Watson',
      avatar_url: '/images/flex/trainer-female.jpg',
      role: 'admin',
      trainer_preference: 'female',
      fitness_goal: 'strength',
      fitness_level: 'intermediate',
      unit_system: 'metric',
      weekly_goal_minutes: 150,
      onboarding_completed: true,
      current_streak: 4,
      longest_streak: 7,
      created_at: daysAgo(30),
      updated_at: nowIso,
    },
    trainers: DEMO_TRAINERS,
    workouts: DEMO_WORKOUTS,
    exercises: DEMO_EXERCISES,
    tips: DEMO_EXPERT_TIPS,
    programs: DEMO_PROGRAMS,
    bookmarks: ['22222222-2222-4222-8222-222222222201'],
    logs: [
      {
        id: 'log-1',
        user_id: 'demo-user-emma',
        workout_id: '22222222-2222-4222-8222-222222222201',
        workout_title: 'Crossfit',
        duration_sec: 2700,
        calories_burned: 550,
        exercises_completed: 5,
        total_exercises: 5,
        completed_at: daysAgo(0),
      },
      {
        id: 'log-2',
        user_id: 'demo-user-emma',
        workout_id: '22222222-2222-4222-8222-222222222202',
        workout_title: 'Functional training',
        duration_sec: 1500,
        calories_burned: 300,
        exercises_completed: 4,
        total_exercises: 4,
        completed_at: daysAgo(1),
      },
      {
        id: 'log-3',
        user_id: 'demo-user-emma',
        workout_id: '22222222-2222-4222-8222-222222222203',
        workout_title: 'Upper Power Push',
        duration_sec: 2400,
        calories_burned: 420,
        exercises_completed: 3,
        total_exercises: 3,
        completed_at: daysAgo(2),
      },
      {
        id: 'log-4',
        user_id: 'demo-user-emma',
        workout_id: '22222222-2222-4222-8222-222222222204',
        workout_title: 'Neon HIIT Sprint',
        duration_sec: 1800,
        calories_burned: 460,
        exercises_completed: 3,
        total_exercises: 3,
        completed_at: daysAgo(3),
      },
    ],
    enrolments: [
      {
        id: 'enrol-1',
        user_id: 'demo-user-emma',
        program_id: '55555555-5555-4555-8555-555555555501',
        completed_day_ids: ['66666666-6666-4666-8666-666666660101'],
        status: 'active',
        started_at: daysAgo(3),
        updated_at: nowIso,
      },
    ],
  };
}

export function getDemoState(): DemoState {
  if (typeof window === 'undefined') {
    return buildInitialDemoState();
  }
  try {
    const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) {
      const initial = buildInitialDemoState();
      window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw) as DemoState;
  } catch {
    return buildInitialDemoState();
  }
}

export function saveDemoState(state: DemoState): DemoState {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }
  return state;
}

export function demoSignIn(input: { email: string; fullName?: string }): Profile {
  const state = getDemoState();
  const base = state.profile ?? buildInitialDemoState().profile!;
  const nameFromEmail = input.email.split('@')[0] || 'Emma';
  const nextProfile: Profile = {
    ...base,
    email: input.email,
    full_name: input.fullName?.trim() || base.full_name || nameFromEmail,
    updated_at: new Date().toISOString(),
  };
  saveDemoState({ ...state, profile: nextProfile });
  return nextProfile;
}

export function demoSignOut(): void {
  const state = getDemoState();
  saveDemoState({ ...state, profile: null });
}

export function demoUpdateProfile(updates: Partial<Profile>): Profile {
  const state = getDemoState();
  const current = state.profile ?? buildInitialDemoState().profile!;
  const next: Profile = {
    ...current,
    ...updates,
    updated_at: new Date().toISOString(),
  };
  saveDemoState({ ...state, profile: next });
  return next;
}

export function demoToggleBookmark(workoutId: string): string[] {
  const state = getDemoState();
  const exists = state.bookmarks.includes(workoutId);
  const bookmarks = exists
    ? state.bookmarks.filter((id) => id !== workoutId)
    : [...state.bookmarks, workoutId];
  saveDemoState({ ...state, bookmarks });
  return bookmarks;
}

export function demoLogWorkout(input: {
  workout_id: string | null;
  workout_title: string;
  duration_sec: number;
  calories_burned: number;
  exercises_completed: number;
  total_exercises: number;
}): WorkoutLog {
  const state = getDemoState();
  const log: WorkoutLog = {
    id: `log-${Date.now()}`,
    user_id: state.profile?.id ?? 'demo-user-emma',
    ...input,
    completed_at: new Date().toISOString(),
  };
  const nextLogs = [log, ...state.logs];
  const { currentStreak, longestStreak } = computeStreak(nextLogs);
  const nextProfile = state.profile
    ? {
        ...state.profile,
        current_streak: currentStreak,
        longest_streak: Math.max(state.profile.longest_streak, longestStreak),
      }
    : null;
  saveDemoState({ ...state, logs: nextLogs, profile: nextProfile });
  return log;
}

export function demoEnrolProgram(programId: string): ProgramEnrolment {
  const state = getDemoState();
  const existing = state.enrolments.find((e) => e.program_id === programId);
  if (existing) return existing;
  const created: ProgramEnrolment = {
    id: `enrol-${Date.now()}`,
    user_id: state.profile?.id ?? 'demo-user-emma',
    program_id: programId,
    completed_day_ids: [],
    status: 'active',
    started_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  saveDemoState({ ...state, enrolments: [...state.enrolments, created] });
  return created;
}

export function demoToggleProgramDay(
  enrolmentId: string,
  dayId: string,
  totalDays: number
): void {
  const state = getDemoState();
  const enrolments = state.enrolments.map((enrol) => {
    if (enrol.id !== enrolmentId) return enrol;
    const exists = enrol.completed_day_ids.includes(dayId);
    const completed_day_ids = exists
      ? enrol.completed_day_ids.filter((id) => id !== dayId)
      : [...enrol.completed_day_ids, dayId];
    const status: ProgramEnrolment['status'] =
      totalDays > 0 && completed_day_ids.length >= totalDays
        ? 'completed'
        : 'active';
    return {
      ...enrol,
      completed_day_ids,
      status,
      updated_at: new Date().toISOString(),
    };
  });
  saveDemoState({ ...state, enrolments });
}

export function demoUnenrolProgram(enrolmentId: string): void {
  const state = getDemoState();
  saveDemoState({
    ...state,
    enrolments: state.enrolments.filter((e) => e.id !== enrolmentId),
  });
}

export function demoDeleteAccount(): void {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(DEMO_STORAGE_KEY);
  }
}

export function demoUpsertCatalog(
  entity: 'workout' | 'exercise' | 'trainer' | 'program',
  data: Record<string, unknown>
): void {
  const state = getDemoState();
  const id =
    typeof data.id === 'string' && data.id ? data.id : `${entity}-${Date.now()}`;
  const now = new Date().toISOString();

  if (entity === 'workout') {
    const trainerId = (data.trainer_id as string | null) ?? null;
    const trainer = trainerId
      ? state.trainers.find((t) => t.id === trainerId) ?? null
      : null;
    const existingIdx = state.workouts.findIndex((w) => w.id === id);
    const record: Workout = {
      ...(existingIdx >= 0 ? state.workouts[existingIdx] : {}),
      ...(data as unknown as Workout),
      id,
      subtitle: (data.subtitle as string) || 'Exercise',
      exercise_count:
        existingIdx >= 0
          ? state.workouts[existingIdx].exercise_count
          : state.exercises.filter((e) => e.workout_id === id).length,
      trainer,
      is_featured: Boolean(data.is_featured),
      created_at:
        existingIdx >= 0 ? state.workouts[existingIdx].created_at : now,
      updated_at: now,
    };
    const workouts =
      existingIdx >= 0
        ? state.workouts.map((w) => (w.id === id ? record : w))
        : [record, ...state.workouts];
    saveDemoState({ ...state, workouts });
    return;
  }

  if (entity === 'exercise') {
    const existingIdx = state.exercises.findIndex((e) => e.id === id);
    const record: Exercise = {
      ...(existingIdx >= 0 ? state.exercises[existingIdx] : {}),
      ...(data as unknown as Exercise),
      id,
      video_url: (data.video_url as string | null) ?? null,
      created_at:
        existingIdx >= 0 ? state.exercises[existingIdx].created_at : now,
    };
    const exercises =
      existingIdx >= 0
        ? state.exercises.map((e) => (e.id === id ? record : e))
        : [...state.exercises, record];
    const workouts = state.workouts.map((w) =>
      w.id === record.workout_id
        ? {
            ...w,
            exercise_count: exercises.filter((e) => e.workout_id === w.id).length,
          }
        : w
    );
    saveDemoState({ ...state, exercises, workouts });
    return;
  }

  if (entity === 'trainer') {
    const existingIdx = state.trainers.findIndex((t) => t.id === id);
    const record: Trainer = {
      ...(existingIdx >= 0 ? state.trainers[existingIdx] : {}),
      ...(data as unknown as Trainer),
      id,
      created_at:
        existingIdx >= 0 ? state.trainers[existingIdx].created_at : now,
      updated_at: now,
    };
    const trainers =
      existingIdx >= 0
        ? state.trainers.map((t) => (t.id === id ? record : t))
        : [...state.trainers, record];
    saveDemoState({ ...state, trainers });
    return;
  }

  if (entity === 'program') {
    const existingIdx = state.programs.findIndex((p) => p.id === id);
    const record: Program = {
      ...(existingIdx >= 0 ? state.programs[existingIdx] : {}),
      ...(data as unknown as Program),
      id,
      created_at:
        existingIdx >= 0 ? state.programs[existingIdx].created_at : now,
      updated_at: now,
    };
    const programs =
      existingIdx >= 0
        ? state.programs.map((p) => (p.id === id ? record : p))
        : [...state.programs, record];
    saveDemoState({ ...state, programs });
  }
}

export function demoDeleteCatalog(
  entity: 'workout' | 'exercise' | 'trainer' | 'program',
  id: string
): void {
  const state = getDemoState();
  if (entity === 'workout') {
    saveDemoState({
      ...state,
      workouts: state.workouts.filter((w) => w.id !== id),
      exercises: state.exercises.filter((e) => e.workout_id !== id),
    });
  } else if (entity === 'exercise') {
    const exercises = state.exercises.filter((e) => e.id !== id);
    saveDemoState({ ...state, exercises });
  } else if (entity === 'trainer') {
    saveDemoState({
      ...state,
      trainers: state.trainers.filter((t) => t.id !== id),
    });
  } else if (entity === 'program') {
    saveDemoState({
      ...state,
      programs: state.programs.filter((p) => p.id !== id),
    });
  }
}

export function getDemoExercisesForWorkout(workoutId: string): Exercise[] {
  const state = getDemoState();
  const specific = state.exercises
    .filter((e) => e.workout_id === workoutId)
    .sort((a, b) => a.sort_order - b.sort_order);

  if (specific.length > 0) return specific;

  // Provide crisp fallback exercises for seeded workouts 3..20 so every workout plays smoothly
  const w = state.workouts.find((item) => item.id === workoutId);
  if (!w) return [];
  return [
    {
      id: `${workoutId}-ex-1`,
      workout_id: workoutId,
      sort_order: 1,
      name: `${w.title} Warm-Up Flow`,
      instructions: 'Move smoothly through full range of motion with controlled breathing.',
      muscle_group: w.category,
      sets: 2,
      reps: '40 sec',
      duration_sec: 40,
      rest_sec: 15,
      video_url: null,
      created_at: nowIso,
    },
    {
      id: `${workoutId}-ex-2`,
      workout_id: workoutId,
      sort_order: 2,
      name: `${w.title} Primary Circuit`,
      instructions: w.description,
      muscle_group: 'Full Body',
      sets: 3,
      reps: '12 reps',
      duration_sec: 45,
      rest_sec: 20,
      video_url: null,
      created_at: nowIso,
    },
    {
      id: `${workoutId}-ex-3`,
      workout_id: workoutId,
      sort_order: 3,
      name: `${w.title} Core Finisher`,
      instructions: 'Keep ribs stacked over pelvis and maintain steady tempo until the bell.',
      muscle_group: 'Core',
      sets: 3,
      reps: '35 sec',
      duration_sec: 35,
      rest_sec: 15,
      video_url: null,
      created_at: nowIso,
    },
  ];
}

export function getDemoProgramWithDays(programId: string): Program | null {
  const state = getDemoState();
  const program = state.programs.find((p) => p.id === programId);
  if (!program) return null;
  const days: ProgramDay[] = (program.program_days ?? []).map((d) => ({
    ...d,
    workout: d.workout_id
      ? state.workouts.find((w) => w.id === d.workout_id) ?? d.workout ?? null
      : null,
  }));
  return { ...program, program_days: days };
}
