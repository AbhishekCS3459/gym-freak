-- Flex Seed Data: 6 Trainers, 20 Workouts + Exercises, 3 Programs + Days, 4 Expert Tips
-- Safe to run repeatedly (uses deterministic UUIDs and ON CONFLICT DO NOTHING).

-- 1. Trainers (6)
insert into public.trainers (id, slug, name, gender, specialty, bio, experience_years, avatar_url, hero_image_url, certifications)
values
  ('11111111-1111-4111-8111-111111111101', 'maya-lin', 'Maya Lin', 'female', 'Crossfit & Conditioning', 'Former collegiate sprinter focused on high-output metabolic conditioning and clean barbell mechanics.', 8, '/images/flex/trainer-female.jpg', '/images/flex/workout-crossfit.jpg', array['CF-L2', 'CSCS', 'Precision Nutrition L1']),
  ('11111111-1111-4111-8111-111111111102', 'elena-vance', 'Elena Vance', 'female', 'Functional & Core', 'Functional movement specialist helping athletes build resilient joints, rotational power, and core stability.', 7, '/images/flex/trainer-female.jpg', '/images/flex/workout-functional.jpg', array['NASM-CPT', 'FMS L2', 'Kettlebell StrongFirst']),
  ('11111111-1111-4111-8111-111111111103', 'aria-patel', 'Aria Patel', 'female', 'Mobility & Pilates Flow', 'Blends athletic mobility drills with controlled breathwork to unlock overhead and hip range.', 6, '/images/flex/trainer-female.jpg', '/images/flex/personalise-hero.jpg', array['RYT-500', 'FRCms', 'ACE-CPT']),
  ('11111111-1111-4111-8111-111111111104', 'marcus-cole', 'Marcus Cole', 'male', 'Strength & Hypertrophy', 'Powerbuilding coach specialising in progressive overload, compound lifts, and lean muscle density.', 10, '/images/flex/trainer-male.jpg', '/images/flex/workout-strength.jpg', array['CSCS', 'USAPL Club Coach', 'ISSN-SNS']),
  ('11111111-1111-4111-8111-111111111105', 'devon-brooks', 'Devon Brooks', 'male', 'HIIT & Athletic Conditioning', 'Designs fast-paced interval blocks that elevate VO2 max while preserving explosive lower-body power.', 9, '/images/flex/trainer-male.jpg', '/images/flex/workout-hiit.jpg', array['EXOS-XPS', 'ACSM-EP', 'TRX-FTC']),
  ('11111111-1111-4111-8111-111111111106', 'liam-okafor', 'Liam Okafor', 'male', 'Endurance & Kettlebells', 'Hybrid endurance strategist combining kettlebell complexes with aerobic threshold intervals.', 8, '/images/flex/trainer-male.jpg', '/images/flex/workout-strength.jpg', array['SFG-II', 'UESCA Running', 'NASM-PES'])
on conflict (id) do nothing;

-- 2. Workouts (20)
insert into public.workouts (id, slug, title, subtitle, description, category, level, goal_tag, duration_min, calories, image_url, trainer_id, is_featured)
values
  ('22222222-2222-4222-8222-222222222201', 'crossfit-ignite', 'Crossfit', 'Exercise', 'Explosive battle-rope waves, thruster complexes, and metabolic finishers built to spike output.', 'Crossfit', 'intermediate', 'fat_loss', 45, 550, '/images/flex/workout-crossfit.jpg', '11111111-1111-4111-8111-111111111101', true),
  ('22222222-2222-4222-8222-222222222202', 'functional-training', 'Functional training', 'Exercise', 'Multi-planar medicine-ball work, single-leg stability, and core bracing for everyday power.', 'Functional', 'beginner', 'strength', 25, 300, '/images/flex/workout-functional.jpg', '11111111-1111-4111-8111-111111111102', true),
  ('22222222-2222-4222-8222-222222222203', 'upper-power-push', 'Upper Power Push', 'Strength', 'Heavy dumbbell presses, incline flyes, and shoulder stability sets for clean upper-body strength.', 'Strength', 'intermediate', 'strength', 40, 420, '/images/flex/workout-strength.jpg', '11111111-1111-4111-8111-111111111104', true),
  ('22222222-2222-4222-8222-222222222204', 'neon-hiit-sprint', 'Neon HIIT Sprint', 'Conditioning', 'High-intensity 40/20 intervals pairing kettlebell swings with burpee broad jumps.', 'HIIT', 'advanced', 'fat_loss', 30, 460, '/images/flex/workout-hiit.jpg', '11111111-1111-4111-8111-111111111105', true),
  ('22222222-2222-4222-8222-222222222205', 'overhead-barbell-flow', 'Overhead Barbell Flow', 'Strength', 'Clean-to-press technique and thoracic stability drills for confident overhead lifts.', 'Strength', 'intermediate', 'strength', 35, 380, '/images/flex/personalise-hero.jpg', '11111111-1111-4111-8111-111111111104', false),
  ('22222222-2222-4222-8222-222222222206', 'deep-core-mobility', 'Deep Core & Mobility', 'Recovery', 'Controlled hip openers, thoracic rotations, and anti-rotation planks for recovery days.', 'Mobility', 'beginner', 'mobility', 20, 140, '/images/flex/onboarding-hero.jpg', '11111111-1111-4111-8111-111111111103', false),
  ('22222222-2222-4222-8222-222222222207', 'battle-rope-engine', 'Battle Rope Engine', 'Crossfit', 'Alternating slams, lateral waves, and sled-drive finishers to elevate work capacity.', 'Crossfit', 'advanced', 'endurance', 35, 490, '/images/flex/workout-crossfit.jpg', '11111111-1111-4111-8111-111111111101', false),
  ('22222222-2222-4222-8222-222222222208', 'athletic-foundation', 'Athletic Foundation', 'Functional', 'Bodyweight squats, push-up progressions, and dead-bug bracing for newcomers.', 'Functional', 'beginner', 'endurance', 25, 240, '/images/flex/workout-functional.jpg', '11111111-1111-4111-8111-111111111102', false),
  ('22222222-2222-4222-8222-222222222209', 'kettlebell-burn', 'Kettlebell Burn', 'HIIT', 'Single-arm swings, goblet squats, and Turkish half-getups in a compact metabolic block.', 'HIIT', 'intermediate', 'fat_loss', 28, 390, '/images/flex/workout-hiit.jpg', '11111111-1111-4111-8111-111111111106', false),
  ('22222222-2222-4222-8222-222222222210', 'lower-body-sculpt', 'Lower Body Sculpt', 'Strength', 'Romanian deadlifts, Bulgarian split squats, and glute bridges with controlled tempo.', 'Strength', 'intermediate', 'strength', 42, 440, '/images/flex/personalise-hero.jpg', '11111111-1111-4111-8111-111111111104', false),
  ('22222222-2222-4222-8222-222222222211', 'cardio-pulse-30', 'Cardio Pulse 30', 'Cardio', 'Sustained aerobic intervals combining shadowboxing, high knees, and tempo skaters.', 'Cardio', 'beginner', 'endurance', 30, 340, '/images/flex/workout-hiit.jpg', '11111111-1111-4111-8111-111111111105', false),
  ('22222222-2222-4222-8222-222222222212', 'spine-hip-reset', 'Spine & Hip Reset', 'Mobility', 'Desk-recovery mobility flow targeting hip flexors, hamstrings, and scapular glide.', 'Mobility', 'beginner', 'mobility', 18, 110, '/images/flex/onboarding-hero.jpg', '11111111-1111-4111-8111-111111111103', false),
  ('22222222-2222-4222-8222-222222222213', 'metcon-pyramid', 'Metcon Pyramid', 'Crossfit', 'Ascending-descending rep ladder designed to push mental grit and anaerobic pacing.', 'Crossfit', 'advanced', 'fat_loss', 40, 560, '/images/flex/workout-crossfit.jpg', '11111111-1111-4111-8111-111111111101', false),
  ('22222222-2222-4222-8222-222222222214', 'pull-back-armour', 'Pull & Back Armour', 'Strength', 'Bent-over rows, rear-delt raises, and farmer carries for posture and pulling strength.', 'Strength', 'intermediate', 'strength', 38, 390, '/images/flex/workout-strength.jpg', '11111111-1111-4111-8111-111111111104', false),
  ('22222222-2222-4222-8222-222222222215', 'medball-rotational-core', 'Medball Rotational Core', 'Functional', 'Explosive rotational slams, plank pass-throughs, and anti-rotation Pallof holds.', 'Functional', 'intermediate', 'mobility', 24, 270, '/images/flex/workout-functional.jpg', '11111111-1111-4111-8111-111111111102', false),
  ('22222222-2222-4222-8222-222222222216', 'tabata-torch-20', 'Tabata Torch 20', 'HIIT', 'Four crisp 4-minute Tabata blocks for busy schedules when maximum sweat matters.', 'HIIT', 'beginner', 'fat_loss', 20, 295, '/images/flex/workout-hiit.jpg', '11111111-1111-4111-8111-111111111105', false),
  ('22222222-2222-4222-8222-222222222217', 'aerobic-engine-45', 'Aerobic Engine 45', 'Cardio', 'Zone 2-to-4 progressive conditioning circuit to build lasting stamina without burnout.', 'Cardio', 'intermediate', 'endurance', 45, 510, '/images/flex/workout-crossfit.jpg', '11111111-1111-4111-8111-111111111106', false),
  ('22222222-2222-4222-8222-222222222218', 'athlete-ankle-shoulder', 'Athlete Joint Flow', 'Mobility', 'End-range joint CARs and eccentric isometric holds for injury-proof training.', 'Mobility', 'intermediate', 'mobility', 22, 145, '/images/flex/personalise-hero.jpg', '11111111-1111-4111-8111-111111111103', false),
  ('22222222-2222-4222-8222-222222222219', 'full-body-hypertrophy', 'Full Body Hypertrophy', 'Strength', 'Balanced 6-move compound circuit hitting chest, back, quads, and core.', 'Strength', 'advanced', 'strength', 50, 520, '/images/flex/workout-strength.jpg', '11111111-1111-4111-8111-111111111104', false),
  ('22222222-2222-4222-8222-222222222220', 'sprint-endurance-mix', 'Sprint Endurance Mix', 'Cardio', 'Fast footwork intervals paired with core recovery holds to sharpen race-pace stamina.', 'Cardio', 'advanced', 'endurance', 32, 430, '/images/flex/workout-hiit.jpg', '11111111-1111-4111-8111-111111111106', false)
on conflict (id) do nothing;

-- 3. Exercises (Detailed sets for featured + all 20 workouts)
insert into public.exercises (id, workout_id, sort_order, name, instructions, muscle_group, sets, reps, duration_sec, rest_sec)
values
  -- Crossfit (2222...01)
  ('33333333-3333-4333-8333-333333330101', '22222222-2222-4222-8222-222222222201', 1, 'Battle Rope Alternating Waves', 'Drop into an athletic quarter-squat, brace your ribs down, and drive alternating waves from the shoulders.', 'Shoulders & Core', 4, '45 sec', 45, 20),
  ('33333333-3333-4333-8333-333333330102', '22222222-2222-4222-8222-222222222201', 2, 'Dumbbell Thrusters', 'Lower into a full front-rack squat and drive explosively through your heels into an overhead press.', 'Full Body', 4, '12 reps', 50, 25),
  ('33333333-3333-4333-8333-333333330103', '22222222-2222-4222-8222-222222222201', 3, 'Burpee Over Bar', 'Drop chest to floor with control, snap feet forward, and clear the bar laterally with soft knees.', 'Conditioning', 3, '10 reps', 45, 25),
  ('33333333-3333-4333-8333-333333330104', '22222222-2222-4222-8222-222222222201', 4, 'Kettlebell Goblet Squats', 'Hold the bell tight to your collarbone, push knees out, and keep chest tall at the bottom.', 'Legs & Glutes', 3, '15 reps', 45, 20),
  ('33333333-3333-4333-8333-333333330105', '22222222-2222-4222-8222-222222222201', 5, 'Hollow Body Hold', 'Press your lower back into the mat while extending arms and heels just above floor height.', 'Core', 3, '35 sec', 35, 15),

  -- Functional training (2222...02)
  ('33333333-3333-4333-8333-333333330201', '22222222-2222-4222-8222-222222222202', 1, 'Medicine Ball Plank Hold', 'Grip the sides of the medicine ball, stack shoulders over wrists, and keep hips level.', 'Core & Shoulders', 3, '40 sec', 40, 20),
  ('33333333-3333-4333-8333-333333330202', '22222222-2222-4222-8222-222222222202', 2, 'Reverse Lunge to Knee Drive', 'Step back softly, keep 80% load on the front heel, and drive the rear knee up with balance.', 'Legs & Balance', 3, '12 / side', 45, 20),
  ('33333333-3333-4333-8333-333333330203', '22222222-2222-4222-8222-222222222202', 3, 'Scapular Push-Ups', 'Keep arms straight and glide shoulder blades together and apart without sagging the lower back.', 'Upper Back', 3, '14 reps', 40, 15),
  ('33333333-3333-4333-8333-333333330204', '22222222-2222-4222-8222-222222222202', 4, 'Dead Bug Cross-Reach', 'Exhale as opposite arm and heel lengthen toward the floor while locking ribs to pelvis.', 'Deep Core', 3, '12 / side', 45, 15),

  -- Remaining workouts (core exercises so every workout opens & plays smoothly)
  ('33333333-3333-4333-8333-333333330301', '22222222-2222-4222-8222-222222222203', 1, 'Seated Dumbbell Shoulder Press', 'Keep wrists stacked over elbows and press overhead without arching the lower spine.', 'Shoulders', 4, '10 reps', 50, 30),
  ('33333333-3333-4333-8333-333333330302', '22222222-2222-4222-8222-222222222203', 2, 'Incline Dumbbell Press', 'Lower dumbbells with a 3-second eccentric to chest line and drive up smoothly.', 'Chest', 4, '10 reps', 50, 30),
  ('33333333-3333-4333-8333-333333330303', '22222222-2222-4222-8222-222222222203', 3, 'Lateral Raise Pause Sets', 'Raise to shoulder height with soft elbows and hold 1 second at the top.', 'Side Delts', 3, '14 reps', 40, 20),

  ('33333333-3333-4333-8333-333333330401', '22222222-2222-4222-8222-222222222204', 1, 'Kettlebell Russian Swings', 'Hinge at the hips and snap glutes forward to float the kettlebell to chest height.', 'Posterior Chain', 4, '40 sec', 40, 20),
  ('33333333-3333-4333-8333-333333330402', '22222222-2222-4222-8222-222222222204', 2, 'Explosive Split Jumps', 'Drop into a clean lunge and switch legs mid-air, landing softly on mid-foot.', 'Legs & Power', 4, '35 sec', 35, 25),
  ('33333333-3333-4333-8333-333333330403', '22222222-2222-4222-8222-222222222204', 3, 'Mountain Climber Sprints', 'Keep shoulders locked over hands and drive knees rapidly without bouncing hips.', 'Core & Cardio', 4, '40 sec', 40, 20),

  ('33333333-3333-4333-8333-333333330501', '22222222-2222-4222-8222-222222222205', 1, 'Barbell Push Press', 'Dip 3 inches vertically with torso upright and drive the bar straight overhead.', 'Shoulders & Legs', 4, '8 reps', 45, 30),
  ('33333333-3333-4333-8333-333333330502', '22222222-2222-4222-8222-222222222205', 2, 'Overhead Barbell Hold', 'Lock elbows out with ears framed by biceps and ribs tucked.', 'Core & Stability', 3, '30 sec', 30, 25),

  ('33333333-3333-4333-8333-333333330601', '22222222-2222-4222-8222-222222222206', 1, '90/90 Hip Switches', 'Rotate both knees smoothly side-to-side while keeping spine tall.', 'Hips', 3, '45 sec', 45, 15),
  ('33333333-3333-4333-8333-333333330602', '22222222-2222-4222-8222-222222222206', 2, 'Thoracic Open Books', 'Pin top knee to floor and sweep top arm open while following with your gaze.', 'Upper Back', 3, '40 sec', 40, 15),

  ('33333333-3333-4333-8333-333333330701', '22222222-2222-4222-8222-222222222207', 1, 'Power Rope Double Slams', 'Extend tall onto balls of feet and slam both ropes with full core engagement.', 'Full Body', 4, '35 sec', 35, 25),
  ('33333333-3333-4333-8333-333333330801', '22222222-2222-4222-8222-222222222208', 1, 'Tempo Bodyweight Squats', 'Descend for 3 seconds, pause 1 second in the hole, and stand tall.', 'Quads & Glutes', 3, '15 reps', 45, 20),
  ('33333333-3333-4333-8333-333333330901', '22222222-2222-4222-8222-222222222209', 1, 'Single-Arm Kettlebell Clean', 'Keep the bell close to your midline and punch through into a clean rack position.', 'Full Body', 4, '10 / side', 45, 20),
  ('33333333-3333-4333-8333-333333331001', '22222222-2222-4222-8222-222222222210', 1, 'Dumbbell Romanian Deadlift', 'Push hips back along an imaginary wall until hamstrings load, then drive tall.', 'Hamstrings & Glutes', 4, '12 reps', 50, 30),
  ('33333333-3333-4333-8333-333333331101', '22222222-2222-4222-8222-222222222211', 1, 'Fast High-Knee Runs', 'Pump arms cleanly from cheek to hip while driving knees to waist level.', 'Cardio', 4, '40 sec', 40, 20),
  ('33333333-3333-4333-8333-333333331201', '22222222-2222-4222-8222-222222222212', 1, 'Worlds Greatest Stretch', 'Step into a deep lunge, drop inside elbow toward ankle, and rotate arm skyward.', 'Hips & Spine', 3, '45 sec', 45, 15),
  ('33333333-3333-4333-8333-333333331301', '22222222-2222-4222-8222-222222222213', 1, 'Devil Press Pyramid', 'Lower into a dumbbell burpee and swing bells overhead in one fluid arc.', 'Full Body', 4, '8 reps', 50, 25),
  ('33333333-3333-4333-8333-333333331401', '22222222-2222-4222-8222-222222222214', 1, 'Chest-Supported Dumbbell Row', 'Pull elbows toward hips and pause briefly at peak contraction.', 'Lats & Mid-Back', 4, '12 reps', 45, 25),
  ('33333333-3333-4333-8333-333333331501', '22222222-2222-4222-8222-222222222215', 1, 'Rotational Medball Slams', 'Pivot back foot and slam the ball outside your front heel with crisp core snap.', 'Obliques', 3, '10 / side', 40, 20),
  ('33333333-3333-4333-8333-333333331601', '22222222-2222-4222-8222-222222222216', 1, 'Tabata Squat Thrusts', '20 seconds all-out effort followed by 10 seconds crisp recovery.', 'Conditioning', 8, '20 sec', 20, 10),
  ('33333333-3333-4333-8333-333333331701', '22222222-2222-4222-8222-222222222217', 1, 'Tempo Skater Bounds', 'Bound laterally across space and stick each landing quietly on one leg.', 'Aerobic Power', 4, '45 sec', 45, 20),
  ('33333333-3333-4333-8333-333333331801', '22222222-2222-4222-8222-222222222218', 1, 'Shoulder Controlled Articular Rotations', 'Sweep arm slowly through full overhead circle while keeping ribcage still.', 'Shoulders', 3, '45 sec', 45, 15),
  ('33333333-3333-4333-8333-333333331901', '22222222-2222-4222-8222-222222222219', 1, 'Barbell Back Squat', 'Brace breath into belly, track knees over toes, and drive out of the bottom.', 'Legs & Core', 4, '8 reps', 55, 35),
  ('33333333-3333-4333-8333-333333332001', '22222222-2222-4222-8222-222222222220', 1, 'Pogo Hops to Sprint', 'Stay bouncy on ankles for 10 hops then accelerate immediately into fast high knees.', 'Speed & Stamina', 4, '40 sec', 40, 20)
on conflict (id) do nothing;

-- 4. Expert Tips (4)
insert into public.expert_tips (id, slug, title, summary, content, category, read_time_min, image_url, trainer_id)
values
  ('44444444-4444-4444-8444-444444444401', 'progressive-overload-101', 'Mastering Progressive Overload', 'Add 1 rep or 2.5% load each week before increasing workout volume.', 'Track your top working set every session. Once you hit the top of your target rep range with crisp form and 2 reps in reserve, step up weight by the smallest plate increment available.', 'Strength', 3, '/images/flex/workout-strength.jpg', '11111111-1111-4111-8111-111111111104'),
  ('44444444-4444-4444-8444-444444444402', 'pacing-crossfit-wods', 'How to Pace Long Metcons', 'Start at 75% intensity during minute one so your output stays high in round four.', 'Most athletes redline in the first 90 seconds of a Crossfit conditioning piece. Use nasal breathing between sets and break reps early before grip fatigue sets in.', 'Conditioning', 4, '/images/flex/workout-crossfit.jpg', '11111111-1111-4111-8111-111111111101'),
  ('44444444-4444-4444-8444-444444444403', 'sleep-and-protein-timing', 'Recovery Starts After Your Last Rep', 'Aim for 1.6-2.0g protein per kg bodyweight and 7+ hours of consistent sleep.', 'Training creates the stimulus, but recovery builds the tissue. Pair post-workout hydration with balanced protein and keep wake times steady across weekends.', 'Recovery', 3, '/images/flex/onboarding-hero.jpg', '11111111-1111-4111-8111-111111111103'),
  ('44444444-4444-4444-8444-444444444404', 'bracing-under-load', '360-Degree Core Bracing', 'Expand your breath laterally into your obliques before initiating any compound lift.', 'Instead of sucking your stomach in, imagine pressurising a belt around your waist 360 degrees. This protects your lumbar spine and transfers force directly to the bar.', 'Technique', 2, '/images/flex/workout-functional.jpg', '11111111-1111-4111-8111-111111111102')
on conflict (id) do nothing;

-- 5. Multi-Week Programs (3)
insert into public.programs (id, slug, title, description, weeks_count, level, goal_tag, image_url, trainer_id)
values
  ('55555555-5555-4555-8555-555555555501', '4-week-lean-ignite', '4-Week Lean Ignite', 'Four progressive weeks combining Crossfit conditioning, HIIT intervals, and active core mobility to burn fat while protecting lean muscle.', 4, 'intermediate', 'fat_loss', '/images/flex/workout-crossfit.jpg', '11111111-1111-4111-8111-111111111101'),
  ('55555555-5555-4555-8555-555555555502', '6-week-strength-forge', '6-Week Strength Forge', 'Structured upper/lower hypertrophy and overhead power progression engineered for measurable PRs.', 6, 'intermediate', 'strength', '/images/flex/workout-strength.jpg', '11111111-1111-4111-8111-111111111104'),
  ('55555555-5555-4555-8555-555555555503', '3-week-foundation-reset', '3-Week Foundation Reset', 'Approachable beginner-friendly plan blending functional strength, Zone 2 cardio, and joint mobility.', 3, 'beginner', 'mobility', '/images/flex/workout-functional.jpg', '11111111-1111-4111-8111-111111111102')
on conflict (id) do nothing;

-- Program Days
insert into public.program_days (id, program_id, week_number, day_number, day_title, workout_id)
values
  -- 4-Week Lean Ignite (sample Week 1 & Week 2)
  ('66666666-6666-4666-8666-666666660101', '55555555-5555-4555-8555-555555555501', 1, 1, 'Day 1 • Crossfit Metabolic Kickoff', '22222222-2222-4222-8222-222222222201'),
  ('66666666-6666-4666-8666-666666660102', '55555555-5555-4555-8555-555555555501', 1, 2, 'Day 2 • Functional Core & Stability', '22222222-2222-4222-8222-222222222202'),
  ('66666666-6666-4666-8666-666666660103', '55555555-5555-4555-8555-555555555501', 1, 3, 'Day 3 • Neon HIIT Sprint', '22222222-2222-4222-8222-222222222204'),
  ('66666666-6666-4666-8666-666666660104', '55555555-5555-4555-8555-555555555501', 1, 4, 'Day 4 • Deep Core & Mobility Reset', '22222222-2222-4222-8222-222222222206'),
  ('66666666-6666-4666-8666-666666660105', '55555555-5555-4555-8555-555555555501', 2, 1, 'Day 5 • Battle Rope Engine', '22222222-2222-4222-8222-222222222207'),
  ('66666666-6666-4666-8666-666666660106', '55555555-5555-4555-8555-555555555501', 2, 2, 'Day 6 • Kettlebell Burn', '22222222-2222-4222-8222-222222222209'),

  -- 6-Week Strength Forge
  ('66666666-6666-4666-8666-666666660201', '55555555-5555-4555-8555-555555555502', 1, 1, 'Day 1 • Upper Power Push', '22222222-2222-4222-8222-222222222203'),
  ('66666666-6666-4666-8666-666666660202', '55555555-5555-4555-8555-555555555502', 1, 2, 'Day 2 • Lower Body Sculpt', '22222222-2222-4222-8222-222222222210'),
  ('66666666-6666-4666-8666-666666660203', '55555555-5555-4555-8555-555555555502', 1, 3, 'Day 3 • Pull & Back Armour', '22222222-2222-4222-8222-222222222214'),
  ('66666666-6666-4666-8666-666666660204', '55555555-5555-4555-8555-555555555502', 1, 4, 'Day 4 • Overhead Barbell Flow', '22222222-2222-4222-8222-222222222205'),

  -- 3-Week Foundation Reset
  ('66666666-6666-4666-8666-666666660301', '55555555-5555-4555-8555-555555555503', 1, 1, 'Day 1 • Athletic Foundation', '22222222-2222-4222-8222-222222222208'),
  ('66666666-6666-4666-8666-666666660302', '55555555-5555-4555-8555-555555555503', 1, 2, 'Day 2 • Spine & Hip Reset', '22222222-2222-4222-8222-222222222212'),
  ('66666666-6666-4666-8666-666666660303', '55555555-5555-4555-8555-555555555503', 1, 3, 'Day 3 • Cardio Pulse 30', '22222222-2222-4222-8222-222222222211')
on conflict (id) do nothing;
