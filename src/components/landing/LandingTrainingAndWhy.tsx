'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ShieldCheck, Target, TrendingUp, Users } from 'lucide-react';

interface LandingTrainingAndWhyProps {
  onSelectGoal: (goal: string) => void;
}

const TRAINING_CATEGORIES = [
  {
    title: 'Strength & Muscle Building',
    copy: 'Structured compound lifts and progressive resistance work designed to build real strength and lean muscle mass.',
    image: '/images/athlete-cables.jpg',
    cta: 'Start Strength Training',
  },
  {
    title: 'General Fitness',
    copy: 'Balanced training routines to improve daily energy, stamina, posture, and overall athletic capability.',
    image: '/images/athlete-latpulldown.jpg',
    cta: 'Explore General Fitness',
  },
  {
    title: 'Weight Management',
    copy: 'Consistent conditioning paired with our in-app calorie and Indian meal tracker for sustainable body recomposition.',
    image: '/images/athlete-biceps.jpg',
    cta: 'Enquire for Weight Goals',
  },
] as const;

const VALUE_PROPS = [
  {
    icon: ShieldCheck,
    title: 'A Dedicated Training Environment',
    copy: 'Zero distractions. A focused floor built for members who show up with intent.',
  },
  {
    icon: Users,
    title: 'A Community That Keeps You Motivated',
    copy: 'Surround yourself with Gomia locals committed to discipline and steady effort.',
  },
  {
    icon: Target,
    title: 'Training That Fits Your Goals',
    copy: 'Whether building strength, stamina, or consistency, track every session inside the app.',
  },
  {
    icon: TrendingUp,
    title: 'A Focus on Long-Term Progress',
    copy: 'Daily check-in streaks, monthly attendance logs, and sustainable habits over quick fixes.',
  },
] as const;

export function LandingTrainingAndWhy({
  onSelectGoal,
}: LandingTrainingAndWhyProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <>
      {/* Section 7: Training and Fitness */}
      <section className="studio-canvas border-t border-white/[0.09] py-20 sm:py-28 lg:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold tracking-[0.2em] text-[#D6FF27] uppercase">
              TRAIN WITH PURPOSE
            </p>
            <h2 className="font-display mt-3 text-3xl leading-[1.02] font-bold tracking-tight text-[#F5F7F2] uppercase sm:text-5xl">
              YOUR GOAL.
              <br />
              YOUR JOURNEY.
              <br />
              YOUR TRAINING.
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {TRAINING_CATEGORIES.map((item, idx) => (
              <motion.article
                key={item.title}
                initial={shouldReduceMotion ? undefined : { opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.55, delay: idx * 0.08 }}
                className="surface-card-interactive group flex flex-col overflow-hidden rounded-2xl"
              >
                <div className="aspect-[3/4] overflow-hidden bg-[#101310]">
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover object-top brightness-[1.08] contrast-[1.04] transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#F5F7F2]">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#A1A99F]">
                      {item.copy}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectGoal(item.title)}
                    className="mt-6 inline-flex items-center gap-2 text-xs font-bold tracking-[0.08em] text-[#D6FF27] uppercase transition hover:text-[#B9E91B]"
                  >
                    <span>{item.cta}</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* Section 8: Why National Gym Gomia */}
      <section className="border-t border-slate-400/15 bg-[#141c26] py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={shouldReduceMotion ? undefined : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6 }}
            className="max-w-4xl"
          >
            <h2 className="font-display text-4xl leading-[0.98] font-bold tracking-tight text-[#F5F7F2] uppercase sm:text-6xl lg:text-7xl">
              CONSISTENCY
              <br />
              <span className="text-[#D6FF27]">CHANGES EVERYTHING.</span>
            </h2>
          </motion.div>

          <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {VALUE_PROPS.map((prop, idx) => {
              const Icon = prop.icon;
              return (
                <motion.div
                  key={prop.title}
                  initial={shouldReduceMotion ? undefined : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.5, delay: idx * 0.07 }}
                  className="surface-card rounded-2xl p-6"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#D6FF27]/25 bg-[#D6FF27]/10 text-[#D6FF27]">
                    <Icon className="h-5 w-5" strokeWidth={1.8} />
                  </div>
                  <h3 className="font-display mt-5 text-lg font-bold leading-snug text-[#F5F7F2]">
                    {prop.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#A1A99F]">
                    {prop.copy}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
